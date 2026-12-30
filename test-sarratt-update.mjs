import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {secondary} from './public/secondary.js';
import {terraceLite} from './public/sarratt.js';
import {byId,toLocal} from './public/geography.js';

// Test the survey-scaled 3D meshes, not just the dimensions in the builder.
const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const p=byId.rand,scene=secondary('rand',53,25);
scene.scale.set(p.w/53,1,p.d/25);
scene.updateMatrixWorld(true);
const ray=new T.Raycaster();
function front(x,y){
 ray.set(new T.Vector3(x,y,30),new T.Vector3(0,0,-1));
 return ray.intersectObject(scene)[0];
}
const left=front(-14,6.2),upper=front(-14,11.43),link=front(0,7),right=front(10,7);
assert.equal(left.object.material.name,'masonry');
assert.equal(upper.object.material.name,'glass');
assert.equal(front(-8.8,6).object.material.name,'sign');
assert.equal(right.object.material.name,'glass');
assert(upper.point.z<left.point.z-1,'clerestory must be set back from the brick sign wall');
assert(link.point.z<right.point.z-2,'upper connector should recede behind the dining wing');
assert.equal(front(0,10),undefined,'the low glass link must break the roof line');
for(const x of [-1.18,0,1.18]){
 // Look from the landing, excluding handrails and patio furniture.
 ray.set(new T.Vector3(x,2.54,18),new T.Vector3(0,0,-1));
 const door=ray.intersectObject(scene)[0];
 assert.equal(door.object.material.name,'glass');
 assert(Math.abs(door.point.z-17)<.21);
}

const lite=[];
terraceLite(p,lite,()=>{});
const core=lite.filter(o=>o.footprint.d>27);
const faces=core.map(o=>o.faces.find(f=>f.list));
const glass=faces.flatMap(f=>f.list.filter(([c])=>c==='light').map(([,pts])=>pts));
function depth(x,y){
 // The last painted glass panel is the visible one on the doorway.
 for(const pts of glass.toReversed()){
  const [[x0,z],[x1]]=pts.map(([u,,v])=>toLocal(p,u,v));
  if(x0<=x&&x<=x1&&pts[0][1]<=y&&y<=pts[2][1])return z;
 }
}
assert.equal(faces.flatMap(f=>f.list).filter(([c])=>c==='label').length,2);
assert.equal(depth(-14,6.2),undefined);
for(const [x,y,hit] of [[-14,11.43,upper],[.5,7,link],[10,7,right]]){
 assert(Math.abs(depth(x,y)-hit.point.z)<.01,'Lite and WebGL disagree at '+x+','+y);
}
for(const x of [-1.18,0,1.18])assert(Math.abs(depth(x,2.54)-17)<.21);
console.log('Sarratt stepped profile, sign, three glazed doors and recessed window banks agree in WebGL and Lite.');
