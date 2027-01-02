import assert from 'node:assert/strict';
import {test} from 'node:test';
import {safeWings,roofFallbacks,roofFits} from './public/roofSafety.js';
import {fitMarker} from './public/labelSafeArea.js';
import {lampLens,lampGround,lensHeight} from './public/pathLamp.js';
import {bridgeXY} from './public/bridge.js';
const square=(x,z,w)=>[[x,z],[x+w,z],[x+w,z+w],[x,z+w]];
const shape=(num,rings,hip,h=12)=>({num,h,rings,hip});
const footprint=square(0,0,12),court=square(4,4,4);
test('normalize rings, preserve courtyards and use a parapet for an invalid ridge',()=>{
 const bad=shape('court',[footprint.concat([footprint[0]]),court],[[[2,2,0],[6,6,90],[9,2,0]],[[0,1,2]]]);
 const [out]=safeWings([bad]);assert.equal(out.flatParapet,true);assert.equal(out.hip,undefined);
 assert.deepEqual(out.rings.map(r=>r.length),[4,4]);assert(roofFallbacks.has('court@0,0'));
 assert.equal(roofFits(out.rings,0,12,0,12),false);
 const [plain]=safeWings([shape('closed',[footprint.concat([footprint[0]])])]);assert.equal(plain.rings[0].length,4);
});
test('same-level overlaps clip once, elevated wings survive and a crossed ring splits',()=>{
 const out=safeWings([shape('one',[footprint]),shape('copy',[footprint]),shape('partial',[square(8,0,12)]),shape('tower',[footprint],null,28)]);
 assert.deepEqual(out.map(o=>o.num),['one','partial','tower']);assert.equal(Math.min(...out[1].rings[0].map(p=>p[0])),12);
 const pieces=safeWings([shape('bow',[[[0,0],[12,12],[0,12],[12,0]]])]);
 assert.equal(pieces.length,2);assert(pieces.every(p=>p.flatParapet));
});
test('HUD markers clear both mission cards and the hotbar or hide',()=>{
 const blocks=[{left:0,top:30,right:175,bottom:240},{left:0,top:530,right:390,bottom:640}];
 for(const [x,y] of [[90,100],[140,580]]){const [u,v]=fitMarker(x,y,130,28,390,640,blocks);assert(blocks.every(b=>u-65>=b.right+8||u+65<=b.left-8||v-28>=b.bottom+8||v<=b.top-8))}
 assert.equal(fitMarker(40,80,310,18,300,400,[]),null)
});
test('lamps share surveyed grade at the emitter and the light pool',()=>{
 const point=bridgeXY(34.5,-3.35);assert(Math.abs(lampLens(...point)-lampGround(...point)-lensHeight)<1e-10)
});
