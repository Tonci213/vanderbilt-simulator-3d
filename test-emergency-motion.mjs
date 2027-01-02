import assert from 'node:assert/strict';
import {track,responseDrive,vehicleOverlap} from './public/rescueRoute.js';
import {rescuePose,rescueParts} from './public/rescueTeam.js';
import {simulateTraffic} from './public/traffic.js';
const route=track([[110,160],[110,80]]),car={x:110,z:125,yaw:Math.PI,half:2.2,width:1};
let state={meters:0,speed:0,offset:0},shift=0;
for(let i=0;i<700&&state.meters<79.98;i++){
 state=responseDrive(route,state,.1,[car],p=>Math.abs(p.x-110)<4.1);
 const van=route.pose(state.meters,state.offset);
 assert(!vehicleOverlap(van,car,0),'passes the waiting oncoming vehicle with body clearance');
 shift=Math.max(shift,Math.abs(state.offset));
}
assert(shift>2&&state.meters>79,'ambiguous head-on encounter has an exit');
let stopped={meters:0,speed:0,offset:0};
for(let i=0;i<140;i++)stopped=responseDrive(route,stopped,.1,[car],p=>Math.abs(p.x-110)<.4);
assert(stopped.meters<35&&stopped.speed<.2,'narrow lane waits when occupied');
for(let i=0;i<180;i++)stopped=responseDrive(route,stopped,.1,[],p=>Math.abs(p.x-110)<.4);
assert(stopped.meters>70,'accelerates after the obstacle clears');
const traffic=simulateTraffic(),moving=traffic.cars.find(c=>c.speed>0),start=moving.d;
const van={x:moving.x+Math.cos(moving.yaw)*7,z:moving.z+Math.sin(moving.yaw)*7,yaw:moving.yaw,siren:true,speed:2.4};
traffic.cars.splice(0,traffic.cars.length,moving);
for(let i=0;i<30;i++)traffic.tick({...van,ambulance:van,boardSeated:true,mode:'walk',climate:{}},[],i*.1);
assert(moving.d>start+.3,'a car that already has clearance continues advancing');
const patient={x:2,z:1},rear={x:7,z:1},inside={x:7,z:0},v={yaw:0},apron={x:2,z:7},door={x:4,z:7};
for(const stage of [1,2,4]){
 let previous=null;
 for(let j=0;j<=100;j++){
  const p=rescuePose(stage,j/100,patient,rear,inside,v,apron,door);
  rescueParts(p,j*.1,(_,a,b,r,d)=>assert([...a,...b,r,d].every(Number.isFinite)));
  if(previous)assert(Math.hypot(previous.body.x-p.body.x,previous.body.z-p.body.z)<.55);
  previous=p;
 }
}
const loaded=rescuePose(2,.80,patient,rear,inside,v,apron,door);
assert(loaded.secured>.99&&loaded.lift>.87&&loaded.body===loaded.cot);
console.log('Opposing traffic, stop/restart, parallel travel and supported stretcher transfer pass.');

// A crossing driver already within the reserved space keeps moving while
// waiting drivers remain behind the entry line, irrespective of frame rate.
const {responseCrossing}=await import('./public/traffic.js');
const priority={x:0,z:0,yaw:0,siren:true};
assert(responseCrossing({x:-.9,z:-7,vx:1,vz:0},priority).clearing);
assert(responseCrossing({x:-9,z:-7,vx:1,vz:0},priority).remaining>4);
assert.equal(responseCrossing({x:12,z:-7,vx:1,vz:0},priority),null);
assert.equal(responseCrossing({x:0,z:-8,vx:0,vz:-1},priority),null);

// The old 3.55 m offset stopped beside two cars, even though a further
// half-metre of paved width was available. Keep both bumpers clear.
const queue=[10,16,22,28].map(d=>({x:111.6,z:154-d,yaw:0,half:2.35,width:.99}));
let squeezed={meters:7,speed:0,offset:3.9,goal:3.9};
for(let i=0;i<420&&squeezed.meters<75;i++){
 squeezed=responseDrive(route,squeezed,.1,queue,p=>Math.abs(p.x-110)<5.1);
 assert(!queue.some(c=>vehicleOverlap(route.pose(squeezed.meters,squeezed.offset),c,.03)));
}
assert(squeezed.meters>75,'can clear the queue on the paved outer edge');

// A car stopped against the rear bumper at pickup must not lock departure.
const bumper={x:110.6,z:164.55,yaw:0,half:2.35,width:.99};
let departure={meters:0,speed:0,offset:0};
assert(vehicleOverlap(route.pose(0),bumper,0));
for(let i=0;i<100;i++)departure=responseDrive(route,departure,.1,[bumper],()=>true);
assert(departure.meters>30&&!vehicleOverlap(route.pose(departure.meters,departure.offset),bumper));
