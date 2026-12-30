import assert from 'node:assert/strict';
import {vergeSamples,installVerge,jointShader} from './public/walkFinish.js';
import * as T from './public/three.module.min.js';
const sample=[{rings:[[[0,-6],[0,6]]],color:'#ff0000'}],at=x=>x<0?1:0;
for(const quality of [0,1,2]){
 const geometry=()=>{
  const edges=[],tips=[];
  vergeSamples(sample,0,0,at,quality,(...a)=>edges.push(a),(...a)=>tips.push(a));
  return {edges,tips}
 };
 const {edges,tips}=geometry();
 assert(edges.length&&tips.length>20);
 assert(tips.every(([x,z,h])=>x>.2&&h>=.05&&h<.16));
 assert.deepEqual({edges,tips},geometry());
 vergeSamples(sample,0,0,x=>x<0?1:2,quality,assert.fail,assert.fail);
}
// Fake a uniform patch for Node. No browser/canvas dependency in the suite.
let rasterized=0;
const ctx={setTransform(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},fillRect(){},closePath(){},
 getImageData(x,y,w,h){rasterized++;return {data:new Uint8Array(w*h*4)}}};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),land={frost:{value:0}},move=installVerge(T,scene,0,land);
move({x:0,y:2,z:-310},true);
move({x:1,y:2,z:-310},true);
assert.equal(rasterized,1);
move({x:18,y:42,z:-310},true);
assert.equal(rasterized,1);
move({x:18,y:2,z:-310},true);
assert.equal(rasterized,2);
assert(land.walkMask.value.isTexture&&land.walkCenter.value.x===18);
assert(jointShader.includes('fwidth')&&jointShader.includes('floor(units.y)'));
console.log('Walkway edge relief, grass placement, surface exclusion and local mask refresh passed at all three quality levels.');
