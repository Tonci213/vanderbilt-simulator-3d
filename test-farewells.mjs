import assert from 'node:assert/strict';
import {createFarewells,greeting,sayHello} from './public/farewells.js';
import {opening} from './public/exchanges.js';
import {createInterior} from './public/interiors.js';
import {buildings,roomKey} from './public/doors.js';
import {landing} from './public/entryMotion.js';
import {features,collides} from './public/geography.js';
import {findHost} from './public/meeting.js';
import {greetIndoors,settleGreeting} from './public/indoorGreeting.js';
const canvas=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>canvas)});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const base={mode:'walk',speed:0,y:0,steer:0,...landing};
const friend={name:'Maya',variant:1,seq:1,host:true,yaw:Math.PI,speed:0};
let checks=0,least=Infinity;
function walk(s,host,dt,others=[]){
 const before=[s.x,s.z,s.yaw],original={...host},spoken=[],notice=[];
 const f=createFarewells({s,tr:(en,id)=>id,now:()=>30,notice:t=>notice.push(t),conversation:{greet:(p,t,options)=>{spoken.push([options?.me?'Kamu':p.name,t]);options?.done('muted')}}});
 const people=[...others,{name:host.name,variant:host.variant,x:s.x+3,z:s.z+5}];
 f.leave(host);
 const p=f.cast(people,0).find(a=>a.departing);
 assert(p&&!p.host&&p.waving);assert.equal(dist(p,host),0);
 assert.equal(notice.length,0);
 let moved=false;
 for(let t=0;t<9;t+=dt){
  const start={x:p.x,z:p.z},list=f.cast(people,dt);
  assert.equal(list.filter(a=>a.variant===host.variant).length,1);
  assert.equal(list.find(a=>a.departing),p);
  assert.ok(dist(p,start)<=dt*1.64+.0001,'frame jump');
  if(t<.75)assert(p.waving&&dist(host,p)<1e-4);
  if(t<1)assert.equal(spoken.length,1);
  if(t>1.5)assert.equal(spoken.length,2);
  if(t>2.75)assert(!p.waving);
  if(s.room)assert(s.room.clear(p.x,p.z,.4),'interior collision');
  else assert(!collides(p.x,p.z,.37),'outdoor collision');
  assert(dist(s,p)>.81,'approached the player');
  for(const q of others)assert(dist(q,p)>.79,'walked into bystander');
  if(p.speed>0)moved=true
 }
 assert(moved&&dist(host,p)>1.6,(s.room?.id||'campus')+' distance '+dist(host,p));
 least=Math.min(least,dist(host,p));checks++;
 assert.deepEqual(host,original);assert.deepEqual([s.x,s.z,s.yaw],before);
 assert.equal(spoken.length,2);assert.equal(notice.length,2);assert(s.waveUntil>31);
 assert.equal(notice[0],'Kamu · '+spoken[0][1]);assert.equal(notice[1],host.name+' · '+spoken[1][1]);
 const returning={...host,host:true};assert.deepEqual(f.cast([returning],dt),[returning]);assert.equal(f.cast([],dt).length,0);
 f.leave(host);f.reset();assert.deepEqual(f.cast([],dt),[]);
 f.leave(host);s.room={};assert.equal(f.cast([],dt).length,0)
}
for(const building of buildings){
 const id=roomKey(building),room=createInterior(id,id);
 room.id=id;room.readers=[{x:3,z:3,variant:15},{x:-3,z:-2,variant:22}];
 for(const dt of [1/60,.15]){
  const s={...base,room},host={...friend,x:room.host[0],z:room.host[1],inside:id};
  for(let elapsed=0;elapsed<8&&!host.indoorReady;elapsed+=dt)greetIndoors(s,host,dt);
  assert(host.indoorReady,id);settleGreeting(host);
  walk(s,host,dt,room.readers)
 }
 room.dispose()
}
const gate=findHost(0,features.admissions);
walk({...base,x:gate.spot[0],z:gate.spot[1],yaw:gate.angle}, {...gate,seq:0},.05);
// A casual friend departs continuously. A deferred objective must still be
// available after acknowledging the player, without duplicating the actor.
walk({...base,x:gate.spot[0],z:gate.spot[1],yaw:gate.angle},{...gate,host:false},.05);
{
 const s={...base,x:gate.spot[0],z:gate.spot[1],yaw:gate.angle,avatar:{name:'Ana'}};
 const host={...gate,seq:0},notes=[];
 const f=createFarewells({s,tr:en=>en,notice:v=>notes.push(v),conversation:{greet:(_,t,opts)=>opts?.done()}});
 f.leave(host,{later:true});s.meeting={};
 f.cast([host],.1);assert.equal(notes.length,0);
 s.meeting=null;
 for(let i=0;i<42;i++){
  const actors=f.cast([host],.1);assert.equal(actors.length,1);assert.equal(actors[0],host);
  if(i<10)assert(host.waving);
 }
 assert.deepEqual([host.x,host.z],[gate.x,gate.z]);assert(!host.waving);
 assert.equal(notes.length,2);assert.match(notes[0],/^Ana · Thanks. See you later!/);assert.match(notes[1],/^Maya · Sure/);
}
const lawn=findHost(15,{spawn:[9,-332],yaw:Math.atan2(46,43)});
walk({...base,x:lawn.spot[0],z:lawn.spot[1],yaw:lawn.angle},{...lawn,seq:15},.1);
for(const lang of [0,1,2]){
 assert(!greeting(friend,0,lang).includes('Maya'));
 assert(greeting(friend,1,lang).includes('Maya'));
 for(let step=0;step<16;step++){
  const lines=opening(step,lang);
  const withHello=sayHello(lines,friend,step,lang,'Ana');
  assert(withHello[0][0]&&!withHello[1][0]);
  assert.deepEqual(withHello.slice(-lines.length),lines);
  assert.match(withHello[1][1],/^[¡¿]?(hey|hai|hola|hei|hi|oye)/i);
 }
 const greeted=['Hi there!','Hei!','¡Hola!'][lang];
 assert.equal(sayHello([[false,greeted]],friend,null,lang).length,2);
 assert.equal(sayHello([[false,'...']],friend,null,lang).length,3);
 assert.equal(sayHello([[false,'...']],friend,null,lang,'',true).length,2)
}
console.log(checks,'wave and walk-away sequences passed. Shortest departure',least.toFixed(1),'m.');
