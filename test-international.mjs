import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createArrival,cursor} from './public/arrival.js';
import {arrivalSteps,hiringSteps,cardSteps,tracks} from './public/intlSteps.js';
import {jobs} from './public/campusJobs.js';
import {createLife,restorePosition} from './public/campusLife.js';
import {building,portal} from './public/doors.js';
import {gateStart} from './public/geography.js';
import {normalizeLook} from './public/looks.js';
import {workWeek,finishWork} from './public/workWeek.js';
import {account} from './public/pocket.js';

const noop=()=>{};
let elements,html,ui;
function show(markup){
 for(const el of Object.values(elements))el.isConnected=false;
 elements={};html=markup;assert(!/undefined|\[object Object\]/.test(html),html.slice(0,100));
 for(const m of html.matchAll(/id="([^"]+)"/g))get(m[1]);
}
function get(id){
 return elements[id]??={focus:noop,style:{},dataset:{},classList:{toggle:noop},querySelector:get,querySelectorAll:()=>[],append:noop,setAttribute:noop,isConnected:true};
}
function env(){
 elements={};globalThis.window={addEventListener:noop};
 globalThis.document={getElementById:get,querySelector:q=>get(q.slice(1)),querySelectorAll:()=>[],createElement:get};
}
function attempt(){
 const first=elements.caseChoice0;
 assert(first?.onclick);
 const docs=Object.keys(elements).filter(k=>/^doc\d+$/.test(k));
 if(docs.length){
  first.onclick();if(first.disabled)elements.caseChoice1.onclick();
  assert(elements.caseFeedback.textContent);
  assert.equal(first,elements.caseChoice0);
  docs.forEach((id,j)=>elements[id].checked=j!==1&&j!==docs.length-2)
 }
 first.onclick();
 if(first.disabled){assert(elements.caseFeedback.textContent);elements.caseChoice1.onclick()}
}
function complete(){
 let n=0;
 while(elements.caseChoice0){attempt();assert(++n<50)}
 return n;
}
test('all immigration and campus hiring tracks have ordered localized content and official links',()=>{
 for(let i=0;i<3;i++)for(const path of Object.keys(tracks)){
  const steps=arrivalSteps(path,i);
  assert.equal(steps.length,15);
  assert.equal(cursor(steps,['sponsor','fee']),1);
  for(const job of Object.values(jobs)){
   const seq=hiringSteps(path,i,job,'fws');
   assert.match(seq[0].good,/Institutional Employment/);
   assert(seq.findIndex(x=>x.id==='offer')<seq.findIndex(x=>x.id==='approval'));
   assert(seq.findIndex(x=>x.id==='approval')<seq.findIndex(x=>x.id==='applySSA'));
   assert(!hiringSteps(path,i,job,'ie',true).some(q=>q.id==='applySSA'));
   for(const q of [...steps,...seq,...cardSteps(i)]){
    assert(/^https:\/\//.test(q.url));
    for(const text of [q.scene,q.title,q.good,q.bad])assert(text&&!text.includes('|')&&!text.includes('undefined'),q.id);
    assert.notEqual(q.good,q.bad);
   }
  }
 }
});
test('no skipping, repeated clicks or reissued SSN even across reloads and job changes',()=>{
 for(let i=0;i<3;i++)for(const path of Object.keys(tracks)){
  env();
  let g={},saved,finished=0;
  const init=()=>createArrival({state:()=>g,lang:()=>i,tr:(...a)=>a[i],show,active:()=>false,play:noop,save:()=>saved=JSON.stringify(g)});
  ui=init();ui.choose(noop,()=>ui.start(noop,()=>ui.start(noop,()=>show(""))));elements['route'+path].onclick();assert(ui.pending());attempt();
  const previous=elements.caseChoice0;
  g=JSON.parse(saved);ui=init();ui.start(noop,()=>ui.start(noop,()=>show("")));
  previous.onclick();assert.equal(g.arrival.steps.length,1);assert(!ui.ready('library'));
  assert.equal(complete(),14);assert(!ui.pending());
  ui.apply('library',()=>finished++,noop);
  for(let k=0;k<5;k++)attempt();
  g=JSON.parse(saved);ui=init();assert(!ui.ready('library'));ui.apply('library',()=>finished++,noop);
  assert.equal(complete(),path==='j'?11:10);assert(ui.ready('library'));elements.casePlay.onclick();
  assert.equal(finished,1);ui.worked();assert(ui.needsCard());assert(!ui.ready('library'));
  ui.apply('rec',()=>finished++,noop);
  assert(html.includes('Registrar'));attempt();attempt();assert(!ui.needsCard());
  assert.equal(complete(),path==='j'?8:7);elements.casePlay.onclick();assert.equal(finished,2);
  assert(ui.ready('rec'));assert(ui.ready('library'));assert(!ui.ready('rand'));
 }
});
function load(store){
 env();const s={x:gateStart.spawn[0],z:gateStart.spawn[1],yaw:0,y:0,avatar:normalizeLook({}),mode:'walk',bookstoreShift:noop};
 const seen={};
 const life=createLife({s,get:(k,d)=>store[k]??d,save:(k,v)=>store[k]=v,show,close:()=>show(""),lang:()=>1,tr:(...a)=>a[1],
 start:async()=>{life.saveGame();return true},back:noop,fx:noop,refresh:noop,settings:noop,conversation:{open:x=>seen.meeting=x},
 support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop,restoreRoom:r=>seen.interior=r});
 return {s,life,seen}
}
test('all twelve posts lead to the right building and repeat bookings cannot duplicate pay',async()=>{
 for(const [idx,key] of Object.keys(jobs).entries()){
  const store={};const {life,s}=load(store);await life.play();await elements.routelocal.onclick();
  life.phone.jobs();assert(elements.accept11);
  if(idx%2)elements.useFWS.onclick();
  elements['accept'+idx].onclick();assert.equal(life.state().job,null);
  assert.equal(complete(),6);
  elements.casePlay.onclick();assert.equal(life.state().job,key);
  assert.equal(life.targetRoom(),key);
  assert(life.checkpoint()?.door);
  assert(life.destination().includes(jobs[key].office));
  if(['library','rec','bookstore'].includes(key))continue;
  const d=portal(building(key));s.room={id:key,level:0,host:[1,-4],outside:[d.x,d.z,d.yaw??0],exit:[0,11],clear:()=>true,readers:[]};
  s.x=1;s.z=-2;life.activity();
  for(let j=0;j<3;j++){
   const goals=Array.from(html.matchAll(/id="goal\d">([\d]+)/g),a=>+a[1]);
   assert.equal(goals.length,3);
   goals.forEach((qty,i)=>{while(qty-->0)elements['more'+i].onclick()});
   const b=elements.dutySend;b.onclick();b.onclick()
  }
  const g=life.state();assert.equal(g.values[3],25+jobs[key].pay);
  assert.equal(g.job,null);assert.equal(g.shifts.length,1);life.suspend();
  const res=load(store);await res.life.play();assert.equal(res.seen.interior.id,key);
  assert.equal(res.life.state().values[3],25+jobs[key].pay);
  res.life.phone.jobs();elements['accept'+idx].onclick();assert.equal(res.life.state().job,null)
 }
});
test('launch resumes exact funds, job, path, and direction after a cold boot, preserving arrival gates',async()=>{
 const store={};let {life,s}=load(store);
 await life.play();elements.routeext.onclick();attempt();await life.play();
 assert(!life.active);assert.equal(life.state().arrival.steps.length,1);
 complete();await new Promise(r=>setImmediate(r));assert(life.active);
 assert(account(life.state(),-25,'Test'));Object.assign(s,{x:15,z:-330,yaw:1.03});life.saveGame();
 const cold=load(store);await cold.life.play();
 assert.equal(cold.life.state().values[3],0);
 assert.deepEqual([cold.s.x,cold.s.z,cold.s.yaw],[15,-330,1.03]);
 assert.equal(cold.life.arrival.track(),'ext');
 assert(!restorePosition({}, {position:[0,0,NaN]}));
 assert(!restorePosition({}, {position:[Number.MAX_VALUE,1,1]}));
});
test('combine all campus roles in one teaching week and protect story shifts',()=>{
 const g={arrival:{track:'j'},step:0};
 for(let i=0;i<35;i++)finishWork(g,'2026-12-30');
 assert(workWeek(g,'2027-01-01').full);
 g.step=3;finishWork(g,'2027-01-01');assert.equal(workWeek(g,'2027-01-03').count,36);
 assert(workWeek(g,'2027-01-03').full);
 assert(!workWeek(g,'2027-01-04').full);
 assert.equal(workWeek(g,'2027-01-04').count,0)
});

test('one Student Life save connects Maya, online check-in, Rand, hiring, the first payslip and card updates',async()=>{
 for(const path of ['f','j','ext','local']){
  const store={};
  let {life,s,seen}=load(store);
  await life.play();
  assert(!life.active);assert(elements.routelocal&&elements.routef&&elements.routej&&elements.routeext);
  await elements['route'+path].onclick();
  if(path!=='local'){
   assert(!life.active);assert.equal(complete(),10);await new Promise(r=>setImmediate(r));
   assert(life.arrival.pending());assert.equal(life.arrival.count(),10);
  }
  assert(life.active);life.agenda();
  if(path!=='local')assert.match(html,/ISSS/);
  const meet=room=>{
   if(room){
    const d=portal(building(room));
    s.room={id:room,level:0,host:[1,-4],outside:[d.x,d.z,d.yaw??0],exit:[0,11],clear:()=>true,readers:[]};
   }
   const p=life.partner();[s.x,s.z]=p.spot;s.yaw=p.angle;
   seen.meeting=null;life.activity();assert(seen.meeting);
   return seen.meeting
  };
  const maya=meet();
  assert.equal(maya.person.name,'Maya');
  maya.buttons(0)[0].act();
  if(path!=='local'){
   assert.equal(life.state().step,0);
   attempt();attempt();
   assert.equal(life.arrival.count(),12);life.suspend();
   ({life,s,seen}=load(store));await life.play();
   assert.equal(life.state().mayaPlan,0);
   assert.equal(complete(),3);assert(!life.arrival.pending());
   assert.equal(life.state().mayaPlan,undefined)
  }
  assert.equal(life.state().step,1);
  elements.nextWalk.onclick();
  meet('rand').buttons(1)[0].act();
  assert.equal(life.state().values[3],18);
  assert.equal(life.state().step,2);
  assert.match(html,/Central Library/);assert.match(html,/Lamar pekerjaan ini/);
  elements.nextWalk.onclick();attempt();attempt();
  life.suspend();
  ({life,s,seen}=load(store));await life.play();
  assert.equal(life.state().values[3],18);
  assert.equal(life.arrival.progress('library'),2);
  assert.equal(complete(),path==='local'?4:path==='j'?14:13);
  elements.casePlay.onclick();
  assert(life.arrival.ready('library'));
  assert.equal(life.state().job,null);
  assert.equal(life.targetRoom(),'library');
  const responses=[{},{}];document.querySelectorAll=q=>q==='[data-response]'?responses:[];
  meet('library').buttons(0)[0].act();responses[0].onclick();
  assert.equal(life.state().step,3);
  assert.equal(life.state().values[3],25);
  if(path!=='local'){
   assert(life.arrival.needsCard());assert.match(html,/SSN/);
   elements.nextWalk.onclick();attempt();life.suspend();
   ({life,s,seen}=load(store));await life.play();
   assert.equal(complete(),1);assert(!life.arrival.needsCard());
   assert.equal(life.state().values[3],25);
   assert.equal(life.state().step,3);
   life.agenda();assert.match(html,/SEVIS check-in/);assert.match(html,/International Tax Office/);
  }
  life.suspend()
 }
});
test('legacy saves keep their story, equipment, grades and empty wallet while selecting a profile once',async()=>{
 const store={campusLife1:JSON.stringify({step:6,log:[1,0,0,0,1,0],values:[73,34,12,0],kit:{skate:true},grades:[3,null,null,null]})};
 const {life}=load(store);await life.play();assert(!life.active);
 await elements.routelocal.onclick();life.suspend();
 const resumed=load(store);await resumed.life.play();
 assert(resumed.life.active);
 const g=resumed.life.state();
 assert.equal(g.step,6);assert.equal(g.values[3],0);assert.equal(g.grades[0],3);
 assert(g.kit.skate);assert.equal(resumed.life.arrival.pending(),false);
 resumed.life.agenda();assert(elements.storyTask);elements.storyTask.onclick();
 assert.equal(complete(),6);assert(resumed.life.arrival.ready('rec'));
 resumed.life.suspend()
});
