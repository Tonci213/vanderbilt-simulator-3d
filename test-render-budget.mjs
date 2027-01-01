import assert from 'node:assert/strict';
import {compactRenderer,renderBudget,pixelRatio,adaptiveResolution,geometryCell,streamSlice,nearestFirst,foliageTier,visibleActor,shadowWarmup} from './public/renderResolution.js';
assert(compactRenderer({matchMedia:()=>({matches:true})}));
assert(compactRenderer({navigator:{deviceMemory:4}}));
assert(!compactRenderer({navigator:{deviceMemory:8},matchMedia:()=>({matches:false})}));
for(const [w,h,d] of [[393,852,3],[852,393,3],[1024,1366,2],[3840,2160,2]]){
 for(const compact of [true,false]){
  const r=pixelRatio(w,h,d,2,1,compact);
  assert(r*r*w*h<=renderBudget(2,compact).pixels+.01);
  assert(r>=pixelRatio(w,h,d,1,1,compact));
 }
}
assert(renderBudget(2,true).foliage===2);
assert(renderBudget(2,true).nearFoliage<renderBudget(2,false).nearFoliage);
assert(renderBudget(2,true).shadowSize===1024);
assert(renderBudget(2,true).terrainSize>renderBudget(1,true).terrainSize);
assert(renderBudget(2,false).foliage===2);
const resolution=adaptiveResolution(true);
assert(!resolution.sample(0));
assert(!resolution.sample(1100)); // one interruption, not gradual degradation
assert.equal(resolution.scale,1);
for(let t=1155;t<=2200;t+=55)resolution.sample(t);
assert(resolution.scale<1);
for(let t=2220;t<=30000;t+=33)resolution.sample(t);
assert.equal(resolution.scale,1);
assert.equal(geometryCell(-.01,0),'-1:0');
assert.equal(geometryCell(159.99,159.99),'0:0');
assert.equal(geometryCell(160,160),'1:1');
console.log('Phone and desktop High framebuffer, texture and vegetation budgets, recoverable adaptive scaling, and static spatial grouping validated.');

const warm=adaptiveResolution(true,.68);
assert.equal(warm.scale,.68);
for(let t=0;t<20000;t+=33)warm.sample(t);
assert.equal(warm.scale,1);
let now=0;
const jobs=[0,1,2,3,4],loaded=[];
assert.equal(streamSlice(jobs,j=>{loaded.push(j);now+=10},{jobs:2,ms:7,now:()=>now}),1);
assert.deepEqual(loaded,[0]);
assert.equal(streamSlice(jobs,j=>{loaded.push(j);now+=2},{jobs:2,ms:7,now:()=>now}),2);
assert.deepEqual(loaded,[0,1,2]);
assert(nearestFirst({i:0,j:0},{i:4,j:4},0,0,100)<0);
assert.equal(foliageTier(15,0,2,0,42),1);
assert.equal(foliageTier(62,-30,2,0,42),0);
assert.equal(foliageTier(0,150,2,0,42),-1);
assert(visibleActor(10,10,0,true)); // nearby pedestrian may be behind the camera
assert(!visibleActor(0,50,0,true)); // distant and offscreen
assert(visibleActor(0,-50,0,true));
const ready=shadowWarmup();
assert(!ready(0));for(let t=33;t<1000;t+=33)assert(!ready(t));
assert(!ready(1050));let did=false;for(let t=1083;t<1600;t+=33)did=ready(t)||did;assert(did);
console.log('Nearest-first streaming budgets, genuine two-level foliage, initial High quality ramp and deferred shadow readiness validated.');
