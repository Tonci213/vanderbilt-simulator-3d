import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {multiplayer} from './worker/multiplayer.ts';
import {analyticsDashboard} from './worker/analyticsDashboard.ts';
import {gameDay,shiftDay} from './worker/analytics.ts';
import {newAnalyticsDay,applyAnalyticsTick,sanitizeProgress,analyticsAllowed} from './public/privateVisits.js';

assert.equal(analyticsAllowed(null,{}),true);assert.equal(analyticsAllowed('yes',{}),true);assert.equal(analyticsAllowed('no',{}),false);assert.equal(analyticsAllowed(null,{globalPrivacyControl:true}),false);assert.equal(analyticsAllowed('yes',{doNotTrack:'1'}),false);
const sql=new DatabaseSync(':memory:');
for(const file of readdirSync('./drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('./drizzle/'+file,'utf8'));
const db={prepare(q){const stmt=sql.prepare(q);return {bind(...args){return {run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})}}}}};
const orig='https://tonci213.github.io', server='https://sim.test';
const b=crypto.randomUUID(),b2=crypto.randomUUID(),s1=crypto.randomUUID(),s2=crypto.randomUUID();
const day=gameDay(Date.now());
assert.equal(shiftDay('2027-03-15',-1),'2027-03-14');assert.equal(shiftDay('2027-11-08',-1),'2027-11-07');
const payload={version:2,browser:b,sid:s1,day,clicks:4,starts:1,tourStarts:0,studentStarts:1,tourSeconds:0,studentSeconds:120,missionCompletions:2,
 profileSaved:1,profileNew:1,sample:5,played:1,mode:'student',language:'id',level:2,stage:'master',year:1,mission:2,limit:15};
async function send(body,status=204,origin=orig,method='POST'){
 const r=await multiplayer(new Request(server+'/api/game-analytics',{method,headers:{'Origin':origin,'Content-Type':'text/plain;charset=UTF-8'},body:method==='POST'?JSON.stringify(body):undefined}),db);
 assert.equal(r.status,status);assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin===orig?orig:null);
 assert.equal(r.headers.get('Access-Control-Allow-Credentials'),null);
}
await send(payload);
await send(payload); // repeated heartbeat doesn't add duplicate clicks or seconds
await send({...payload,clicks:7,studentSeconds:155,mission:3,missionCompletions:3,sample:6});
await send({...payload,sample:4}); // old sample shouldn't regress progress
await send({...payload,sid:s2,browser:b2,clicks:1,starts:1,studentStarts:0,tourStarts:1,studentSeconds:0,tourSeconds:35,missionCompletions:0,profileSaved:0,profileNew:0,mode:'tour',language:'en',level:0,stage:'',year:0,mission:0,limit:0});
let rows=sql.prepare('SELECT browser_id,session_day_id,clicks,student_seconds,mission,profile_new FROM game_analytics_sessions ORDER BY clicks DESC').all();
assert.equal(rows.length,2);assert.equal(rows[0].clicks,7);assert.equal(rows[0].student_seconds,155);assert.equal(rows[0].mission,3);assert.equal(rows[0].profile_new,1);assert(!rows.some(r=>[r.browser_id,r.session_day_id].includes(b)||[r.browser_id,r.session_day_id].includes(s1)));
await send({...payload,name:'not collected'},400);
await send({...payload,day:'2015-01-01'},400);
await send({...payload,level:66},400);
await send({...payload,studentSeconds:1000000},400);
await send(payload,403,'https://unauthorized.test');
await send(payload,403,orig,'GET');
// Existing cached clients are acknowledged but nothing private is collected.
const res=await multiplayer(new Request(server+'/api/visitor-record',{method:'POST',headers:{Origin:orig,'Content-Type':'text/plain'},body:JSON.stringify({op:'visit',key:b})}),db);
assert.equal(res.status,204);assert.equal(sql.prepare('SELECT COUNT(*) n FROM private_game_visitors').get().n,0);
sql.prepare('INSERT INTO private_game_totals VALUES(1,30,7)').run(); // synthetic test only
const secret='owner@example.test';
let r=await analyticsDashboard(new Request(server+'/analytics'),db,secret);assert.equal(r.status,302);assert.match(r.headers.get('Location'),/^\/signin-with-chatgpt/);assert.equal(await r.text(),'');
r=await analyticsDashboard(new Request(server+'/analytics',{headers:{'oai-authenticated-user-id':'other','oai-authenticated-user-email':'other@example.test'}}),db,secret);assert.equal(r.status,403);assert.doesNotMatch(await r.text(),/Historical tracking/);
r=await analyticsDashboard(new Request(server+'/analytics',{headers:{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':secret}}),db,undefined);assert.equal(r.status,503);
r=await analyticsDashboard(new Request(server+'/analytics?days=1',{headers:{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'OWNER@example.test'}}),db,secret);
assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/no-store/);assert.equal(r.headers.get('Access-Control-Allow-Origin'),null);
const html=await r.text();assert.match(html,/Game activity dashboard/);assert.match(html,/Historical tracking \(separate\): 30 unique browser IDs · 7 saved avatar profiles/);assert.match(html,/Level 2/);assert.match(html,/3\/15/);assert.match(html,/2m 35s/);assert.doesNotMatch(html,/owner@example.test/);assert(!html.includes(b)&&!html.includes(s1));
const r0=newAnalyticsDay(day,s1),g={profile:{year:1},stage:'master',step:2,limit:15,completedLevels:[{}]};
assert.deepEqual(sanitizeProgress(g),{level:2,stage:'master',year:1,mission:2,limit:15});
let p=applyAnalyticsTick(r0,{now:5000,previous:0,lastInteraction:0,running:true,student:true,hidden:false,lang:1,game:g},{running:false,progress:null});
assert.equal(r0.studentSeconds,5);assert.equal(r0.starts,1);assert.equal(r0.missionCompletions,0);
p=applyAnalyticsTick(r0,{now:10000,previous:5000,lastInteraction:5000,running:true,student:true,hidden:false,lang:1,game:{...g,step:3}},p);
assert.equal(r0.studentSeconds,10);assert.equal(r0.missionCompletions,1);
p=applyAnalyticsTick(r0,{now:15000,previous:10000,lastInteraction:5000,running:true,student:true,hidden:true,lang:1,game:{...g,step:3}},p);
p=applyAnalyticsTick(r0,{now:80000,previous:75000,lastInteraction:5000,running:true,student:true,hidden:false,lang:1,game:{...g,step:3}},p);
assert.equal(r0.studentSeconds,10);assert.equal(r0.starts,1);
p=applyAnalyticsTick(r0,{now:85000,previous:80000,lastInteraction:85000,running:true,student:true,hidden:false,lang:1,game:{...g,step:4}},p);assert.equal(r0.missionCompletions,2);assert.equal(r0.studentSeconds,15);
p=applyAnalyticsTick(r0,{now:90000,previous:85000,lastInteraction:89000,running:true,student:true,hidden:false,paused:true,lang:1,game:{...g,step:4}},p);assert.equal(r0.studentSeconds,15);
console.log('Passed anonymous session/day idempotence, private legacy freeze, owner dashboard auth, aggregate + per-player progress, and idle/hidden-duration behavior.');
sql.close();


// Exercise the actual client start path in isolated browser-like mocks. No network.
async function checkAutomaticAnalytics(choice,privacy,expected){
 const storage=new Map(choice? [['vu-analytics-choice-v2',choice]]:[]);
 const sent=[],handlers={},intervals=[],buttons=[];
 const savedGlobals={fetch:globalThis.fetch,window:globalThis.window,document:globalThis.document,localStorage:globalThis.localStorage,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator'),setInterval:globalThis.setInterval,clearInterval:globalThis.clearInterval};
 const mockElement=tag=>({tag,id:'',dataset:{},className:'',textContent:'',append(...kids){this.kids=kids;for(const k of kids)if(k.tag==='button')buttons.push(k)},setAttribute(){},querySelector(){return this}});
 const home=mockElement('main');
 try{
  globalThis.fetch=async(url,init)=>{sent.push(JSON.parse(init.body));return {status:204}};
  globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  Object.defineProperty(globalThis,'navigator',{value:privacy,configurable:true});
  globalThis.document={hidden:false,getElementById:id=>id==='home'?home:null,createElement:mockElement,addEventListener:(e,fn)=>handlers[e]=fn};
  globalThis.window={addEventListener:(e,fn)=>handlers[e]=fn};
  globalThis.setInterval=(fn)=>{intervals.push(fn);return intervals.length};globalThis.clearInterval=()=>{};
  const {startVisits}=await import('./public/privateVisits.js?test='+crypto.randomUUID());
  startVisits({lang:()=>0,snapshot:()=>({running:false,student:false})});
  await Promise.resolve();await Promise.resolve();
  assert.equal(sent.length,expected?1:0);
  assert.equal(storage.has('vu-analytics-browser-v2'),expected);
  assert.equal(storage.get('vu-analytics-choice-v2')??null,choice);
  assert.equal(buttons.length,1);
  if(expected){
   assert.match(buttons[0].textContent,/Turn off/);buttons[0].onclick();
   assert.equal(storage.get('vu-analytics-choice-v2'),'no');assert.equal(storage.has('vu-analytics-browser-v2'),false);
   for(const fn of intervals)await fn();handlers.pagehide?.();
   assert.equal(sent.length,1); // opt-out stops future requests
  }
 }finally{
  for(const k of ['fetch','window','document','localStorage','setInterval','clearInterval']){if(savedGlobals[k]===undefined)delete globalThis[k];else globalThis[k]=savedGlobals[k]}
  if(savedGlobals.navigator)Object.defineProperty(globalThis,'navigator',savedGlobals.navigator);else delete globalThis.navigator
 }
}
await checkAutomaticAnalytics(null,{},true);
await checkAutomaticAnalytics('no',{},false);
await checkAutomaticAnalytics(null,{globalPrivacyControl:true},false);
await checkAutomaticAnalytics('yes',{doNotTrack:'1'},false);
console.log('Passed actual client automatic first visit, preserved explicit opt-out, privacy signals, and stop sharing without more requests.');
