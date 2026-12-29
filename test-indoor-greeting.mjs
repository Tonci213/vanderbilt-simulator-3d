import assert from 'node:assert/strict';
import {greetIndoors,settleGreeting} from './public/indoorGreeting.js';
import {createInterior} from './public/interiors.js';
import {buildings,roomKey} from './public/doors.js';
import {approachTracker,canMeet} from './public/meeting.js';
import {landing} from './public/entryMotion.js';
const canvas=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>canvas)});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const base={mode:'walk',y:0,speed:0,steer:0,...landing};
const mission={x:500,z:-100,yaw:2,seq:3,host:true,variant:4,speed:0,name:'Maya'};
let slowest=0,checked=0;
for(const p of buildings){
 const id=roomKey(p),r=createInterior(id,id),[x,z]=r.host;
 r.id=id;r.readers=[{x:3,z:3},{x:-3,z:-2}];
 const newHost=()=>({...mission,inside:id,x,z,yaw:Math.PI});
 for(const dt of [1/60,.15]){
  const host=newHost(),temporary=newHost(),s={...base,entry:{light:'yellow',room:r,npcs:[temporary]}};
  const check=(person,action)=>{
   const u=person.x,v=person.z;
   action();
   assert(Math.hypot(person.x-u,person.z-v)<=2.63*dt+.001,'jump '+id);
   assert(r.clear(person.x,person.z,.4),'furniture '+id);
   assert(!r.readers.some(p=>Math.hypot(p.x-person.x,p.z-person.z)<.82),'passerby '+id)
  };
  greetIndoors(s,mission,.20);assert.equal(temporary.z,z);
  s.entry.light='green';
  for(let t=0;t<2.82;t+=dt)check(temporary,()=>greetIndoors(s,mission,dt));
  assert(temporary.z>1.5,id+' still waiting at the back');
  assert.equal(mission.x,500);assert.equal(mission.z,-100);assert(!temporary.indoorReady);
  s.entry=null;s.room=r;
  greetIndoors(s,host,0);assert.equal(host.z,temporary.z);assert.equal(host.x,temporary.x);
  const greetings=approachTracker();let elapsed=0;
  while(!host.indoorReady&&elapsed<4){
   check(host,()=>greetIndoors(s,host,dt));elapsed+=dt;
  }
  assert(host.indoorReady,'stationary visitor '+id);
  assert(canMeet(s,host)&&Math.hypot(s.x-host.x,s.z-host.z)>1.6,id);
  assert.equal(host.speed,0);
  const next=greetings.find(s,host,[],5,false,null);
  assert.equal(next,host,id+' auto greeting');
  greetings.record(next,5);settleGreeting(host);
  assert(!host.indoorReady&&!host.waving&&host.indoorMet);
  const before=[host.x,host.z];
  for(let i=0;i<200;i++)greetIndoors(s,host,dt);
  assert.deepEqual([host.x,host.z],before);
  assert(!host.indoorReady&&!greetings.find(s,host,[],8,false,null));
  s.entry={room:r,npcs:[newHost()],exit:true};
  greetIndoors(s,host,dt);
  assert.equal(s.entry.npcs[0].z,host.z);
  slowest=Math.max(slowest,elapsed);checked++
 }
 r.dispose()
}
const room={clear:(x,z)=>Math.abs(x)<=8&&Math.abs(z)<=11.6,readers:[],id:'test'};
const s={...base,room};
const person={...mission,inside:'test',x:0,z:-3,yaw:Math.PI};
for(const other of [{...s,room:null},{...s,room:{...room,level:'upper'}},{...s,room:{...room,id:'else'}},{...s,liftRide:{}},{...s,meeting:{}},{...s,entry:{room,light:'green',block:'red',npcs:[person]}}]){
 greetIndoors(other,person,.22);assert.equal(person.z,-3)
}
greetIndoors(s,null,.1);
s.yaw=Math.PI;
for(let i=0;i<300;i++)greetIndoors(s,person,.03);
assert(!person.indoorReady);
s.yaw=0;s.speed=3.9;
for(let i=0;i<30;i++)greetIndoors(s,person,.03);
assert(!person.indoorReady);
s.speed=0;
for(let i=0;i<30;i++)greetIndoors(s,person,.03);
assert(person.indoorReady);
const blocked={...mission,inside:'test',x:0,z:-3,yaw:Math.PI};
room.clear=(x,z,r)=>Math.abs(z)>r+.4;
for(let i=0;i<400;i++)greetIndoors(s,blocked,.03);
assert(!blocked.indoorReady&&blocked.z<0);
console.log(checked,'automatic indoor greetings passed. Slowest post-entry time',slowest.toFixed(2),'seconds. Deferred, blocked, turned and non-mission cases passed.');

// Run the practice storyline, crossing the door with the exact same actor
// replacement as indoors.js and no keypress between crossing and the chat.
const {createLife}=await import('./public/campusLife.js');
const {sampleEntry,startEntry,frameStep}=await import('./public/entryMotion.js');
const {portal,building}=await import('./public/doors.js');
const noop=()=>{},els=new Map(),el=k=>{
 if(!els.has(k))els.set(k,{classList:{toggle:noop},querySelector:el});return els.get(k)
};
globalThis.window={addEventListener:noop};
Object.assign(document,{querySelector:el,querySelectorAll:()=>[],getElementById:k=>el('#'+k)});
const player={...base,avatar:{}},messages=[];
const life=createLife({s:player,get:()=>null,save:()=>assert.fail('Practice is temporary'),show:noop,close:noop,start:async()=>true,tr:(_,b)=>b,lang:()=>1,back:noop,fx:noop,refresh:noop,settings:noop,conversation:{open:o=>messages.push(o)},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop});
life.rehearse();el('#beginEli').onclick();await new Promise(done=>setImmediate(done));
const id=life.targetRoom();assert.equal(id,'peabodylib');
const q=portal(building(id)),r=createInterior(id,q.name),[x,z]=r.host;
Object.assign(player,{x:q.x,z:q.z});Object.assign(r,{id,name:q.name,readers:[],outside:[q.x,q.z,0]});
const arrival=startEntry(player,q,r,[{...life.partner(),x,z,yaw:Math.PI}]);player.entry=arrival;
const elapsed=frameStep(.08);
while(arrival.time<arrival.duration){
 greetIndoors(player,life.partner(),elapsed);sampleEntry(arrival,arrival.time+elapsed)
}
Object.assign(player,{entry:null,room:r,...landing});
const greeter=life.partner(),tracker=approachTracker();assert.notEqual(greeter,arrival.npcs[0]);
for(let t=0;t<5;t+=.04){
 greetIndoors(player,greeter,.04);
 const next=tracker.find(player,greeter,[],t,false,null);
 if(next?.indoorReady&&life.arrived()){
  tracker.record(next,t);settleGreeting(next);life.activity()
 }
}
assert.equal(messages.length,1);assert.equal(messages[0].person.name,'Eli');
life.suspend();r.dispose();
console.log('Peabody Library practice crossed the door and automatically opened one conversation with Eli.');
