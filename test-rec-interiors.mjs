import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {createInterior} from './public/interiors.js';
import {floors} from './public/floorCatalog.js';
import {roomRoute} from './public/roomRoute.js';
const spots={
 court:[[-16.6,-10],[0,-7],[16.6,-16],[16.6,-5],[29,-29]],
 track:[[28,-10],[-28,-10],[0,-29.8],[0,8]],
 swim:[[19.5,-10],[0,-23],[-19.5,-10],[0,3.4]],
 lockers:[[4.31,.8],[-4.31,.8],[5.45,-4],[-5.45,-4]],
 staff:[[-4.31,-.9],[4.31,-.9]],squash:[[3.91,-4],[-3.91,-4]],
 badminton:[[0,-6],[0,1]],quiet:[[0,-4]],gym:[[0,1]],movement:[[0,1]],weights:[[0,1]]
};
function firstBelow(room,x,z,y){
 const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,-1,0));
 return ray.intersectObjects(room.scene.children,false)[0]?.point.y;
}
for(const row of floors.rec){
 const r=createInterior('rec','Rec Center',{},row.key);
 r.scene.updateMatrixWorld(true);
 assert.equal(row.label.length,3);
 assert.equal(r.level,row.key);
 for(const [x,z] of spots[row.kind]){
  assert(r.clear(x,z,.42),[row.key,x,z].join(' '));
  const route=roomRoute({room:r,x,z});
  assert(route.length,[row.key,x,z,'path missing'].join(' '));
  const end=route.at(-1);
  assert(Math.hypot(end.x-r.lift[0],end.z-r.lift[1])<.4);
  assert(Math.abs(firstBelow(r,x,z,.85))<.15,[row.key,x,z,'floor missing'].join(' '));
 }
 if(row.kind==='court'){
  assert(!r.clear(16.6,-10.5,.42));
  assert.equal(row.level,1);
  assert(Math.abs(firstBelow(r,28,-12,6)-4.8)<.02);
 }
 if(row.kind==='track'){
  assert.equal(row.level,2);
  assert(!r.clear(0,-10,.4));
  assert(firstBelow(r,0,-8,.8)<-4.65,'true open sightline to courts below');
 }
 if(row.kind==='swim'){
  assert(!r.clear(0,-10,.42));
  assert(firstBelow(r,1,-8,.8)<-.1,'water below the pool deck');
 }
 if(row.kind==='badminton')assert(!r.clear(1,-2.4,.42));
 r.dispose();
 assert(!r.scene.children.some(o=>o.isInstancedMesh));
}
console.log('Rec rooms: 11 destinations, walkable routes to each lift, pool depth, shared 3D court and track opening verified.');

// Walk a complete lap, including every curved corner. Simulate returning to
// the lift from the far side of the hall in very small movement steps.
const loop=createInterior('rec','Rec Center',{},'rec-track');
for(const radius of [5.72,6.75,7.84]){
 for(const sign of [-1,1]){
  for(let x=-22.6;x<=22.6;x+=.1)assert(loop.clear(x,-10.5+sign*(12.6+radius),.43));
  for(let z=-23.1;z<=2.1;z+=.1)assert(loop.clear(sign*(22.6+radius),z,.43));
  for(const q of [-1,1])for(let i=0;i<=80;i++){
   const a=i*Math.PI/160;
   assert(loop.clear(sign*(22.6+radius*Math.cos(a)),-10.5+q*(12.6+radius*Math.sin(a)),.43))
  }
 }
}
const center={x:0,z:-29.1,room:loop};
let atLift=false;
const {roomWalker}=await import('./public/roomRoute.js');
const walk=roomWalker({s:Object.assign(center,{yaw:0,y:0}),actors:()=>[],open:()=>{atLift=true},clear(){},tr:s=>s,notice:msg=>assert.fail(msg)});
walk.start();
for(let i=0;i<4000&&walk.active;i++){
 walk.advance(.03);
 assert(loop.clear(center.x,center.z,.42));
}
assert(atLift);
loop.dispose();
console.log('Three continuous track lanes and auto-walk back to the lift passed.');

const {indoorUI}=await import('./public/indoors.js');
const {createLevels}=await import('./public/levels.js');
const {building,portal}=await import('./public/doors.js');
const elements=new Map(),el=id=>{
 if(!elements.has(id))elements.set(id,{style:{},getContext:()=>ctx,querySelector:el});
 return elements.get(id)
};
const ctx=new Proxy({measureText:t=>({width:t.length*8})},{get:(o,k)=>o[k]||(()=>ctx)});
const prevDoc=globalThis.document;
globalThis.document={createElement:()=>({getContext:()=>ctx}),getElementById:el,querySelectorAll:()=>[]};
for(let l=0;l<3;l++){
 const s={mode:'walk',x:1,z:8,y:0,yaw:0},tr=(...words)=>words[l];
 let panel='';
 const state={s,shop:{open(){},label(){return ''}},life:{targetRoom:()=>null},tr,show:html=>{panel=html},lang:()=>l};
 const levels=createLevels(state),inside=indoorUI({...state,levels}),q=portal(building('rec'));
 for(const row of [{key:''},...floors.rec]){
  const room=s.room=inside.makeRoom(q,{level:row.key});
  if(row.key==='rec-track'){
   panel='';Object.assign(s,{x:-3.1,z:9.94,yaw:Math.PI/2,speed:2});
   levels.hud();assert.equal(panel,'','running past the lift should not interrupt a lap');
   s.yaw=Math.PI;levels.hud();assert(panel.includes('data-level='));
   Object.assign(s,{x:1,z:8,yaw:0,speed:0})
  }
  inside.details();
  assert.equal(panel.match(/id="planRoom"/g)?.length,1);
  assert(panel.includes('id="recDirectory"')&&!panel.includes('undefined'));
  el('recDirectory').onclick();
  assert.equal(panel.match(/data-level="/g).length,12);
  assert.equal(panel.match(/class="recStorey"/g).length,2);
  room.dispose()
 }
}
globalThis.document=prevDoc;
console.log('36 room maps open the correct 2-floor Rec directory in EN, ID and ES.');
