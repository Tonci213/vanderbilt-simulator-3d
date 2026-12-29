import assert from 'node:assert/strict';
import {buildings,portal} from './public/doors.js';
import {routeTo} from './public/walking.js';
import {approaching,leaving,frameStep,landing} from './public/entryMotion.js';
import {canAdvance} from './public/geography.js';
import {indoorUI} from './public/indoors.js';
import {followDistance} from './public/meeting.js';

const ctx=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>ctx)});
const elements=new Map();
function getElementById(id){
 if(!elements.has(id))elements.set(id,{hidden:true,dataset:{},focus(){},classList:{toggle(){},remove(){}}});
 return elements.get(id)
}
globalThis.document={getElementById,createElement:()=>({getContext:()=>ctx})};
globalThis.innerWidth=1364;globalThis.innerHeight=936;
const s={climate:{season:'winter',weather:'rain',period:'day',hour:10}};
const sounds=[];
const life={active:false,targetRoom:()=>null};
const ui=indoorUI({s,life,reset(){},clear(){},notice(){},tr:x=>x,lang:()=>0,fx:id=>sounds.push(id)});
let count=0;
for(const p of buildings){
 const q=portal(p);
 Object.assign(s,{mode:'walk',x:p.spawn[0],z:p.spawn[1],y:0,yaw:p.yaw,tryDenied:false});
 follow:for(const [x,z] of routeTo(s,q.spot)){
  const n=Math.ceil(Math.hypot(x-s.x,z-s.z)/.16);
  for(let j=n;j>0;j--){
   s.yaw=Math.atan2(x-s.x,s.z-z);
   s.x+=(x-s.x)/j;s.z+=(z-s.z)/j;
   if(approaching(s,1))break follow
  }
 }
 assert.equal(approaching(s,1)?.id,q.id);
 assert.equal(approaching(s,-1),null);
 assert.equal(approaching(s,0),null);
 assert.equal(approaching(s,1,true),null);
 for(const condition of [{mode:'bike'},{entry:{}},{meeting:{}},{onBus:{}},{room:{}},{drone:{}},{belowBridge:true},{y:.5},{yaw:p.yaw+Math.PI/2}]){
  assert.equal(approaching({...s,...condition},1),null,q.id)
 }
 const outside=[s.x,s.z];
 const dt=frameStep([.85,1/60,1/25,.16][count%4]);
 if(count%3!==0){
  const color=count%3===1?'blue':'red';
  s.tryDenied=color==='red';s.tryRestricted=color==='blue';
  ui.approach(1,false);
  const denied=s.entry;
  while(s.entry){
   assert.equal(s.entry.open,0);
   assert.equal(s.entry.actor.z>11.7,true);
   ui.tick(dt)
  }
  assert.equal(denied.light,color);
  assert(!s.room && !s.tryRestricted && !s.tryDenied);
  assert.deepEqual([s.x,s.z],outside)
 }
 sounds.length=0;
 assert.equal(ui.activate(),false);
 ui.approach(1,false);
 const e=s.entry;
 assert.equal(e.id,q.id);
 assert.equal(e.light,'yellow');
 assert.equal(e.open,0);
 assert.equal(getElementById('hud').inert,true);
 let granted=false,open=false,touch=false;
 for(let i=0;s.entry&&i<700;i++){
  assert(!s.room);
  assert.deepEqual([s.x,s.z],outside);
  if(e.light==='green'){
   granted=true;
   if(e.tap>=.48&&e.tap<=.78)touch=true
  }else assert.equal(e.open,0);
  if(e.open===1)open=true;
  if(e.actor.z<11.70)assert(granted&&open&&touch);
  ui.tick(dt)
 }
 assert.equal(s.room.id,q.id);
 assert.equal(s.room,e.room);
 assert.equal(s.x,landing.x);assert.equal(s.z,landing.z);
 assert.equal(s.yaw,landing.yaw);
 assert(Math.abs(e.camera.z-s.z-followDistance(s))<1e-6);
 assert(Math.abs(e.camera.y-1.8+Math.sin(s.pitch)*followDistance(s))<1e-6);
 assert.equal(getElementById('hud').inert,false);
 assert.equal(getElementById('entryStatus').hidden,true);
 assert.deepEqual(sounds.filter(k=>k!=='step'),['tap']);
 assert.equal(ui.activate(),false);
 assert.equal(leaving(s,-1),false);
 const fw=count%2===1?1:-1;
 Object.assign(s,{yaw:fw>0?Math.PI:0,x:count%3-.97,z:9.01});
 assert.equal(leaving(s,0),false);
 assert.equal(leaving(s,-fw),false);
 assert.equal(leaving(s,fw),true);
 assert.equal(leaving({...s,x:3},fw),false);
 assert.equal(leaving({...s,yaw:1.57},fw),false);
 assert.equal(leaving({...s,meeting:{}},fw),false);
 assert.equal(ui.activate(),false);
 ui.approach(fw,false);
 const out=s.entry;
 assert(out.exit);
 assert.equal(out.room,e.room);
 let walked=false,closed=false;
 for(let i=0;s.entry&&i<700;i++){
  assert(s.room);
  assert.equal(out.tap,0);
  if(out.actor.z>11.71&&out.actor.z<13.65){
   assert.equal(out.open,1);walked=true
  }
  if(walked&&out.open===0)closed=true;
  if(out.handoff>0)assert(closed);
  ui.tick(dt)
 }
 assert(walked&&closed);
 assert.equal(out.handoff,1);
 assert(!s.room);
 assert(canAdvance({x:q.x,z:q.z,mode:'walk'},s.x,s.z,.42));
 assert.equal(approaching(s,1),null);
 assert.deepEqual([s.x,s.z,s.yaw],[out.goal.x,out.goal.z,out.goal.yaw]);
 count++
}
console.log('Automatic entry and exit verified for '+count+' walking routes, including rejected/restricted cards and long frames.');

