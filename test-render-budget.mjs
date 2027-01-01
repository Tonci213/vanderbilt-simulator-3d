import assert from 'node:assert/strict';
import {compactRenderer,renderBudget,pixelRatio,adaptiveResolution,geometryCell} from './public/renderResolution.js';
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
assert(renderBudget(2,true).foliage===1);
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
