import assert from 'node:assert/strict';
import {isPlayerOrbit,orbitFrame,cameraDistance,safeOrbitPitch,angles,movementDelta,keepPlayerInBounds,mapPlayerPoint} from './public/playerCamera.js';
import {parkingSpots} from './public/traffic.js';
import {bridgeXY,bridgeUV} from './public/peabodyFrame.js';
import {magnoliaDatum,deckLevel,magnoliaBaseFaces} from './public/magnoliaBank.js';
import {bridgeHeight,floorOf,bridgeParts,landingWallStart,landingWallEnd,landingWallSide} from './public/bridge.js';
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
// Use final world elevations, as seen by the camera and a car on the public street.
const grade=(u,v)=>magnoliaDatum(...bridgeXY(u,v));
const top=(u,v)=>grade(u,v)+bridgeHeight(...bridgeXY(u,v));
for(let u=17;u<=68.4;u+=.25)assert(Math.abs(top(u,0)-deckLevel)<.001,'bridge to public sidewalk');
for(const v of [-3,0,3,6,14,22,30,42,58,73,100]){
 for(let u=59;u<84;u+=.25){
  assert(Math.abs(grade(u+.25,v)-grade(u,v))/.25<.08,'no grass escarpment along Magnolia Circle');
 }
}
for(let v=4;v<104;v++){
 assert(Math.abs(grade(67,v)-grade(76,v))<.05,'sidewalk, parking and roadway share a grade');
}
const court=grade(42,22);
for(const u of [31,42.5,54])for(const v of [13.1,22,30.5,42])assert(Math.abs(grade(u,v)-court)<.001);
assert(court<deckLevel&&court>deckLevel-1);
for(let v=-100;v<100;v++)assert.equal(grade(0,v),0,'21st Avenue stays at the underpass level');
assert(top(0,0)>6&&floorOf({x:bridgeXY(0)[0],z:bridgeXY(0)[1],belowBridge:true})===0);
const magnoliaCars=parkingSpots().filter(p=>{
 const [u,v]=bridgeUV(p.x,p.z);return p.occupied&&u>64&&u<72&&v>7&&v<49;
});
assert(magnoliaCars.length>=2,'parked cars along the Magnolia sidewalk');
for(const car of magnoliaCars){
 const y=grade(...bridgeUV(car.x,car.z));
 for(const side of [-.86,.86])for(const axle of [-1.33,1.33]){
  const x=car.x+side*car.vz+axle*car.vx,z=car.z-side*car.vx+axle*car.vz;
  assert(Math.abs(magnoliaDatum(x,z)-y)<.03,'level ground at each parked wheel');
 }
}
let maxError=0;
magnoliaBaseFaces(quad=>{
 const u=quad.reduce((n,p)=>n+p[0]/4,0),v=quad.reduce((n,p)=>n+p[2]/4,0);
 assert(quad.every(p=>p[1]===0),'the ground mesh receives the common terrain projection only once');
 const projected=(magnoliaDatum(quad[0][0],quad[0][2])+magnoliaDatum(quad[2][0],quad[2][2]))/2;
 maxError=Math.max(maxError,Math.abs(projected-magnoliaDatum(u,v)));
});
assert(maxError<.15,'rendered surface must follow walking elevations: '+maxError);
assert(!canAdvance({x:bridgeXY(42.5,12.2)[0],z:bridgeXY(42.5,12.2)[1],mode:'walk'},...bridgeXY(42.5,13.5),.42),'playground fence blocks access');
for(const lite of [true,false]){
 let wall=0,pickets=0,exposedRails=0;
 bridgeParts((color,[a,y,v],[b,h,z],height,depth)=>{
  if(a>=landingWallStart-1e-5&&b<=landingWallEnd+1e-5&&Math.abs(v-landingWallSide)<.0001&&Math.abs(v-z)<.0001&&a!==b&&y>=0){
   if(color==='#935d50'||color==='#c1b9a8')wall++;
   if(color==='#25262a')pickets++;
  }
  if(a>34&&b<58.2&&v< -1.2&&v> -1.8&&Math.abs(v-z)<.0001&&a!==b&&color==='#25262a'&&height<.09)exposedRails++;
 },()=>{},lite);
 assert(wall>=16);assert.equal(pickets,0,'no black railing over masonry landing wall');
 assert(exposedRails>10,'keep safety railing on exposed steel span');

}
console.log('Camera orbit and collision fallback, map marker, mobile frame recovery, flat playground/landing and left wall passed.');
