import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {landmark} from './public/architecture.js';
import {buildings} from './public/campusData.js';
import {byId,canAdvance,collides,localToWorld,toLocal} from './public/geography.js';
import {portal} from './public/doors.js';
import {stairHeight} from './public/terrain.js';

// Sample each of the five surveyed front edges independently of the fitted model.
const p=byId.library;
const outline=buildings.find(b=>b.num==='20').rings[0].map(v=>toLocal(p,...v));
function fence(u){
 let v=-Infinity;
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length];
  if((x>u)!==(a>u))v=Math.max(v,z+(b-z)*(u-x)/(a-x))
 }
 return v
}
const ctx=new Proxy({measureText:s=>({width:s.length*10})},{get:(o,k)=>o[k]??(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const model=landmark('library',50,25);
model.scale.set(p.w/50,1,p.d/25);
model.updateMatrixWorld(true);
const ray=new T.Raycaster();
for(const u of [-22,-13,-4,13,22]){
 const face=fence(u);
 assert(collides(...localToWorld(p,u,face-.15),.04));
 assert(!collides(...localToWorld(p,u,face+.15),.04));
 ray.set(new T.Vector3(u,6,31),new T.Vector3(0,0,-1));
 const hit=ray.intersectObject(model).find(h=>h.object.material.name.startsWith('brick'));
 assert(hit&&Math.abs(hit.point.z-face)<.1,'brick alignment at u='+u)
}
const door=portal(p);
assert(stairHeight(door.x,door.z)>.6);
for(const u of [0,-15.5,16.4]){
 const start=localToWorld(p,u,29),goal=u?localToWorld(p,u,19):door.spot;
 const walker={x:start[0],z:start[1],mode:'walk'};
 for(let i=1;i<=70;i++){
  const [x,z]=start.map((a,j)=>a+(goal[j]-a)*i/70);
  assert(canAdvance(walker,x,z,.48),'library approach at u='+u);
  walker.x=x;walker.z=z
 }
}
console.log('Five Library fronts matched building 20. Three walkway approaches passed.');
