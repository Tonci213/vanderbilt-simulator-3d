import assert from 'node:assert/strict';
import {isPlayerOrbit,orbitFrame,cameraDistance,safeOrbitPitch,angles,movementDelta,keepPlayerInBounds,mapPlayerPoint} from './public/playerCamera.js';
import {bridgeXY} from './public/peabodyFrame.js';
import {magnoliaBankHeight,deckLevel,playCourtLevel} from './public/magnoliaBank.js';
import {bridgeParts,landingWallStart,landingWallEnd,landingWallSide} from './public/bridge.js';
import {canAdvance} from './public/geography.js';

const actor={x:0,z:0,y:0,yaw:0,face:0,pitch:-.2,mode:'walk',first:false};
assert(isPlayerOrbit(actor));for(const flag of ['first','entry','meeting','boardCamera','drone','onBus','viewPreset','incident'])assert(!isPlayerOrbit({...actor,[flag]:true}),flag);
for(const yaw of [...Object.values(angles),Math.PI*.27,Math.PI*1.8]){
 const f=orbitFrame({...actor,yaw},()=>false);assert.equal(f.yaw,yaw);assert.equal(f.back,4.16);assert(f.pitch<0&&f.lift>=.85);
 assert(Math.abs(Math.hypot(f.x,f.z)-f.back)<1e-8);
 const obstructed=orbitFrame({...actor,yaw},(x,z)=>Math.abs(x)<1&&z>.6);
 assert(!(Math.abs(obstructed.x)<1&&obstructed.z>.6));assert(obstructed.back>=.82);
}
assert.equal(cameraDistance(-50),2.65);assert.equal(cameraDistance(99),7.5);assert.equal(cameraDistance(NaN),4.16);assert.equal(safeOrbitPitch(4),.35);assert.equal(movementDelta(1.5,true),.18);assert.equal(movementDelta(1.5,false),.85);
const last={},p={...actor,x:12,z:3,y:1};assert(keepPlayerInBounds(p,[-200,200,-200,200],last));p.x=Infinity;p.y=NaN;assert(!keepPlayerInBounds(p,[-200,200,-200,200],last));assert.deepEqual([p.x,p.z,p.y],[12,3,0]);
for(const [x,y] of [[0,0],[150,150],[-400,60],[400,-50],[400,500]]){const a=mapPlayerPoint(x,y,160,160,16);assert(a.x>=16&&a.x<=144&&a.y>=16&&a.y<=144)}
assert.deepEqual(mapPlayerPoint(80,95,160,160,16),{x:80,y:95,offscreen:false,bearing:Math.PI});
assert(mapPlayerPoint(400,0,160,160,16).offscreen);assert.equal(mapPlayerPoint(NaN,0,160,160,16),null);
// The bridge landing stays on the deck datum, the court sits below it,
// and the road ribbon and curb on each side stay on the street datum.
assert(playCourtLevel<deckLevel-2);
for(let u=58.2;u<=65.5;u+=1)for(let v=-3;v<=3;v+=1)assert(Math.abs(magnoliaBankHeight(...bridgeXY(u,v))-deckLevel)<1e-6);
for(let v=-12;v<110;v++)for(let u=70;u<=81;u++)assert.equal(magnoliaBankHeight(...bridgeXY(u,v)),0);
for(let u=0;u<100;u++)for(let v=-18;v<=-7;v++)assert.equal(magnoliaBankHeight(...bridgeXY(u,v)),0);
for(const u of [31,42.5,54])for(const v of [13.1,22,30.5])assert(Math.abs(magnoliaBankHeight(...bridgeXY(u,v))-playCourtLevel)<1e-6,`play court ${u},${v}`);
assert.equal(magnoliaBankHeight(...bridgeXY(0,0)),0);
assert(!canAdvance({x:bridgeXY(42.5,12.2)[0],z:bridgeXY(42.5,12.2)[1],mode:'walk'},...bridgeXY(42.5,13.5),.42),'playground fence blocks access');
for(const lite of [true,false]){
 let wall=0,pickets=0,exposedRails=0;
 bridgeParts((color,[a,y,v],[b,h,z],height,depth)=>{
  if(a>=landingWallStart-1e-5&&b<=landingWallEnd+1e-5&&Math.abs(v-landingWallSide)<.0001&&Math.abs(v-z)<.0001&&a!==b&&y>=deckLevel){
   if(color==='#935d50'||color==='#c1b9a8')wall++;
   if(color==='#25262a')pickets++;
  }
  if(a>34&&b<58.2&&v< -1.2&&v> -1.8&&Math.abs(v-z)<.0001&&a!==b&&color==='#25262a'&&height<.09)exposedRails++;
 },()=>{},lite);
 assert(wall>=16);assert.equal(pickets,0,'no black railing over masonry landing wall');
 assert(exposedRails>10,'keep safety railing on exposed steel span');

}
console.log('Camera orbit and collision fallback, map marker, mobile frame recovery, flat playground/landing and left wall passed.');
