import {presence} from './worker/presence.ts';
import {floors} from './public/floorCatalog.js';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_nappy_raider.sql','utf8'));
db.exec(readFileSync('drizzle/0001_superb_synch.sql','utf8'));
db.exec(readFileSync('drizzle/0002_typical_dreaming_celestial.sql','utf8'));
const binding={prepare(sql){
 const stmt=db.prepare(sql);
 return {bind(...args){return {run(){return stmt.run(...args)},all(){return {results:stmt.all(...args)}}}}}
},batch(ss){return ss.map(s=>s.all())}};
let time=Date.now();Date.now=()=>time;
const base={op:'join',space:'campus',x:31,z:4,yaw:1.01,below:false,wave:false};
async function test(body,status=200,origin='https://game.test'){
 const r=await presence(new Request('https://game.test/api/presence',{method:'POST',headers:{'Content-Type':'application/json',origin},body:JSON.stringify(body)}),binding);
 assert.equal(r.status,status);return r.json()
}
function roster(body,...expected) {
 const names=expected.map(([{sid},nickname=''])=>({sid,nickname}));
 const byId=(a,b)=>a.sid.localeCompare(b.sid);
 assert.deepEqual(body.roster.slice().sort(byId),names.sort(byId));
 assert(body.roster.some(p=>p.sid===body.sid),'Each session sees itself');
}
const a=await test({...base,nickname:'Rafael'}),b=await test({...base,x:33});
roster(a,[a,'Rafael']);roster(b,[a,'Rafael'],[b]);
assert.equal(a.peers.length,0);assert.equal(b.peers[0].sid,a.sid);
assert.equal(b.peers[0].nickname,'Rafael');
assert.ok(!JSON.stringify(b).includes(a.ticket));assert.notEqual(a.ticket,b.ticket);
const far=await test({...base,x:300,nickname:'E\u0301lodie'});
assert.equal(far.peers.length,0);roster(far,[a,'Rafael'],[b],[far,'Élodie']);
const move=(who,args={},status=200)=>test({...base,op:'move',ticket:who.ticket,...args},status);
await move(a,{nickname:'Wrong'},409);
time+=1700;const wave=await move(a,{nickname:'Rafael',wave:true});assert.ok(wave.wave);
assert.equal(wave.peers.length,1);assert.equal(wave.peers[0].nickname,'');
roster(wave,[a,'Rafael'],[b],[far,'Élodie']);
assert.ok((await move(b)).peers[0].wave);
time+=3800;
const muted=await move(a,{wave:true});
assert.ok(!muted.wave);roster(muted,[a],[b],[far,'Élodie']);
const next={space:'peabodylib',x:1,z:2};
assert.equal((await move(b,next)).peers.length,0);
time+=1700;
const again=await move(a,{...next,nickname:'Ana-María'});
assert.equal(again.peers.length,1);roster(again,[a,'Ana-María'],[b],[far,'Élodie']);
const away=await test({...base,x:0,z:0,space:'rand'});assert.equal(away.peers.length,0);
roster(away,[a,'Ana-María'],[b],[far,'Élodie'],[away]);
for(const nickname of [null,{},[],42,'1','a'.repeat(21),'Rafael Smith','<script>','@rafael','a.b','https://example.com','-', '-a','a-','a--b','\u0301','a\n','a\u202eb']){
 await test({...base,nickname},400);
 await move(a,{nickname},400);
}
for(const nickname of ['','A','Zoë','宁','สุชา','a'.repeat(20)]){
 const temp=await test({...base,nickname});roster(temp,[a,'Ana-María'],[b],[far,'Élodie'],[away],[temp,nickname]);
 await test({op:'leave',ticket:temp.ticket})
}
for(const space of ['wellness','wellness/private','hank/hank-dorm','library/peabodylib-desk','peabodylib/anything'])await test({...base,x:0,z:0,space},400);
await test({...base,name:'skip'},400);await test({...base,message:'skip'},400);
await test({...base,space:'peabodylib',x:18},400);await test(base,403,'https://elsewhere.test');
await test({op:'leave',ticket:a.ticket});time+=1700;
const alone=await move(b,next);assert.equal(alone.peers.length,0);roster(alone,[b],[far,'Élodie'],[away]);
time+=14000;await move(a,{},409);
const fresh=await test(base);roster(fresh,[fresh]);assert.equal(fresh.peers.length,0);assert.equal(db.prepare('SELECT count(*) as n FROM visitors').get().n,1);
for(const [id,rooms] of Object.entries(floors))for(const {key} of rooms){
 time+=1000;const client=await move(fresh,{x:0,z:0,space:id+'/'+key});roster(client,[fresh])
}
await test({op:'leave',ticket:fresh.ticket});
assert.equal(db.prepare('SELECT count(*) as n FROM visitors').get().n,0);
console.log('Passed: consented name, anonymity, global roster, no hidden positions, proximity, wave, cooldown, public floors, room isolation, validation, leave and expiry');

// Wire two independent copies of the shipped client to the real handler.
const {createPeers}=await import('./public/peers.js');
const timers=[];
const blank=()=>({
 style:{},dataset:{},setAttribute(name,value){this[name]=value},
 classList:{toggle(){},add(){},remove(){}},querySelector(){return this},replaceChildren(){},append(){},remove(){},addEventListener(){}
});
globalThis.addEventListener=()=>{};
globalThis.setInterval=cb=>timers.push(cb);
globalThis.innerWidth=1200;
const responses=[];
globalThis.fetch=async(url,opts)=>{
 assert(!opts.body.includes('Private name'),'The local profile never goes on the wire');
 const res=await presence(new Request(new URL(url,'https://game.test'),opts),binding);
 responses.push(await res.clone().json());
 return res
};
function player(x,publicName=''){
 const els={};
 globalThis.document={getElementById:id=>els[id]??=blank(),addEventListener(){},createElement:blank};
 const s={x,z:5,yaw:0,room:{id:'peabodylib',clear:()=>true},avatar:{name:'Private name',publicName}};
 const client=createPeers({s,active:()=>true,tr:(_,id)=>id,notice(){},close(){},show(html){els.panel=html},now:()=>time/1000});
 assert.equal(client.isEnabled(),false);els.online.onclick();return {s,els,client}
}
const settle=()=>new Promise(done=>setImmediate(done));
const one=player(1,'Rafael');await settle();
const two=player(4);await settle();
const outside=await test({...base,x:400,nickname:'Uma'});

const tick=async(dt=1800)=>{time+=dt;for(const timer of timers)await timer()};
await tick();
const see=player=>player.client.cast([],time/1000);
assert.equal(see(one).length,1);assert.equal(see(two).length,1);
assert(!see(one)[0].name.includes('Private name'));assert(see(one)[0].online);
const current=()=>responses.at(-1).roster;
assert.equal(current().length,3);
assert.match(see(one)[0].name,/^Tamu · [a-f0-9]{5}$/);
assert.equal(see(two)[0].name,'Rafael');
assert.equal(one.els.online.textContent,'3 orang online');
assert.equal(two.els.online.dataset.short,'3 online');
assert.equal(current().filter(p=>p.nickname==='Rafael').length,1);
assert.equal(current().filter(p=>p.nickname==='').length,1);
// The second player's document is currently active. Mount its roster and
// check that nearby and distant visitors appear under the right labels.
two.els.visitors24.isConnected=true;
two.els.online.onclick();
assert.equal(two.els.count24.textContent,'3');
assert.equal((two.els.visitors24.innerHTML.match(/<li/g)||[]).length,3);
assert.match(two.els.visitors24.innerHTML,/Tamu · [a-f0-9]{5}<\/strong><small>Kamu/);
assert.match(two.els.visitors24.innerHTML,/Rafael<\/strong><small>Di dekatmu/);
assert.match(two.els.visitors24.innerHTML,/Uma<\/strong><small>Online/);
assert(!two.els.visitors24.innerHTML.includes('Private name'));
two.els.visitors24.isConnected=false;
assert.equal(current().find(p=>p.sid===outside.sid).nickname,'Uma');
const fakeNPC={name:'Campus guide',online:false};
assert.equal(one.client.cast([fakeNPC],time/1000).filter(p=>p.online).length,1);
assert(!JSON.stringify(responses).includes(fakeNPC.name));
one.client.paint({project:()=>({x:100,y:105})});
assert.equal(one.els.wave.hidden,false);time+=750;one.els.wave.onclick();await settle();await tick();
assert(see(two)[0].waving);
one.s.meeting={};await tick();assert(!see(two).length);
assert.equal(current().length,2,'A private conversation hides its player from the roster');
assert(!current().some(p=>p.nickname==='Rafael'));
one.s.meeting=null;await tick();assert.equal(see(two).length,1);
two.s.room.id='wellness';two.client.changed();await settle();await tick();assert(!see(one).length);assert(!see(two).length);
two.s.room.id='alumni';two.client.changed();await tick();assert(!see(one).length);
two.s.room.id='peabodylib';two.s.room.level='peabodylib-lab';two.client.changed();await tick();assert(!see(two).length);
one.s.room.level='peabodylib-lab';one.client.changed();await tick();assert.equal(see(one).length,1);
one.s.avatar.publicName='';one.client.changed();await settle();await tick();
assert.match(see(two)[0].name,/^Tamu · [a-f0-9]{5}$/);
assert(!current().some(p=>p.nickname==='Rafael'));
one.s.room.dormKey='mock';one.client.changed();await settle();await tick();assert(!see(two).length);
one.client.leave();two.client.leave();await settle();
await test({op:'leave',ticket:outside.ticket});
assert.equal(db.prepare('SELECT count(*) as n FROM visitors').get().n,0);
console.log('Passed two session client test: approaching, greeting, pause on conversation, private space, distinct rooms, signing out.');
