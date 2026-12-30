import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {secondary} from './public/secondary.js';
import {terraceLite} from './public/sarratt.js';
import {byId,toLocal,localToWorld,canAdvance,collides,distanceToBuilding} from './public/geography.js';
import {buildings} from './public/campusData.js';
import {stairHeight} from './public/terrain.js';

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
const core=lite.filter(o=>o.sarrattCore);
assert(core.length>0);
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

// Compare the ground shell to both Campus Viewer polygons, not their
// bounding box. The shared game vestibule and covered walk are estimates.
const site=buildings.filter(b=>b.num==='121'||b.num==='1');
assert.deepEqual(site.map(b=>b.name).sort(),['Rand Hall','Sarratt Student Center']);
function onPlan(x,z){
 return site.some(({rings})=>rings.some(ring=>{
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j];
   if((z>b)!==(z>d)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit;
  }
  return hit
 }));
}
let mismatch=0;
const world=(u,v)=>localToWorld(p,u,v);
for(let u=-25.875;u<26;u+=.25)for(let v=-16.875;v<17;v+=.25){
 const inModel=distanceToBuilding(p,...world(u,v))<.0001;
 if(inModel!==onPlan(...world(u,v)))mismatch+=.25**2;
}
assert(mismatch<35,'core plan mismatch in square metres: '+mismatch);
assert(Math.abs(left.point.z+8.49)<.02);
assert(Math.abs(front(-8.8,6).point.z+.36)<.09);
assert(Math.abs(right.point.z-19)<.1);
assert(Math.abs(front(22.55,7).point.z-21.35)<.1);
assert(Math.abs(depth(22.55,7)-front(22.55,7).point.z)<.01);
const down=new T.Vector3(0,-1,0);
for(const [u,v] of [[-21,-4],[-18,5],[-6,9],[.3,4],[-4.6,12]]){
 const pt=world(u,v);
 assert(!collides(...pt,.48)&&!onPlan(...pt));
 ray.set(new T.Vector3(u,21,v),down);
 assert(!ray.intersectObject(scene).length,'closed courtyard '+[u,v]);
 assert(!core.some(({footprint:f})=>{
  const [x,z]=toLocal(f,...pt);
  return Math.abs(x)<f.w/2&&Math.abs(z)<f.d/2
 }));
}
for(const [u,v] of [[-21,-12],[-8,-5],[5,9],[21,20],[-34,-22],[39,-36]]){
 const pt=world(u,v);
 assert(onPlan(...pt)&&collides(...pt,.4),'missing wall '+[u,v]);
}
const routes=[[[-38,-5.5],[-13.6,-5.5]], [[-31,1],[.5,1]], [[-8,4],[-8,18.55]], [[-8,18.55],[0,18.55]]];
for(const route of routes)for(const [a,b] of [route,route.toReversed()]){
 const [x,z]=world(...a);
 assert(canAdvance({x,z,mode:'walk'},...world(...b),.48),a+' ➝ '+b);
}
for(let i=0;i<=84;i++){
 const v=14.58+.037*i;
 ray.set(new T.Vector3(-8,3,v),down);
 const height=ray.intersectObject(scene)[0]?.point.y;
 assert(Math.abs(height-stairHeight(...world(-8,v)))<.012,'court stair '+v);
}
console.log('Sarratt and Rand courtyard, mapped rear wings and both directions of the stair/access paths verified.');
