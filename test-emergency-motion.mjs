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
