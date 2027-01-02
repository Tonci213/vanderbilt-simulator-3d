import assert from 'node:assert/strict';
import {junctionPickupTrack} from './public/junctionResponse.js';
import {bridgeXY,bridgeUV} from './public/peabodyFrame.js';
import {safeRescueTrack,streetRoute,responseDrive,rescueFootprintClear} from './public/rescueRoute.js';
import {simulateTraffic} from './public/traffic.js';

// Reproduce the original gridlock: opposing queues with almost no room
// between bumpers and a further queue waiting inside the right turn.
const route=safeRescueTrack(streetRoute(bridgeXY(36,-14.55),[233,317]));
const approach={...route,length:75.8};
const intersection=bridgeXY(1,-14);
const traffic=simulateTraffic();
for(const lane of new Set(traffic.cars.map(car=>car.route))){
 let nearest=Infinity,position=0;
 for(let distance=0;distance<lane.total;distance+=2){
  const [x,z]=lane.point(distance);
  const separation=Math.hypot(x-intersection[0],z-intersection[1]);
  if(separation<nearest){nearest=separation;position=distance}
 }
 if(nearest>6.6)continue;
 const queue=traffic.cars.filter(car=>car.route===lane).slice(0,3);
 queue.forEach((car,index)=>{
  car.d=(position-8-index*8+lane.total)%lane.total;
  car.speed=2.8;car.pullOffset=0;lane.place(car)
 });
}

const yielded=new Set(),resumed=new Set(),dt=1/16;
let state={meters:0,speed:0,offset:0},stationary=0,longestStop=0;
for(let tick=0;tick<1500;tick++){
 const pose=approach.pose(state.meters,state.offset);
 const corridor=[3,6,9,12,15,18].map(d=>approach.pose(Math.min(approach.length,state.meters+d),state.offset));
 const van={...pose,speed:state.speed,siren:true,corridor};
 traffic.advance({...pose,ambulance:van,mode:'walk',boardSeated:true,climate:{}},[],tick*dt,dt);
 for(const car of traffic.cars){
  if(car.yielding&&car.pullOffset>.4)yielded.add(car.id);
  if(yielded.has(car.id)&&!car.yielding&&car.speed>1.5)resumed.add(car.id)
 }
 const before=state.meters;
 state=responseDrive(approach,state,dt,traffic.cars);
 stationary=state.meters-before<.0005?stationary+dt:0;
 longestStop=Math.max(stationary,longestStop);
 if(state.meters>=approach.length-.025)break
}
assert(state.meters>=approach.length-.025,'ambulance clears the congested turn');
assert(yielded.size>=3&&resumed.size>=3,'individual cars move aside and subsequently rejoin traffic');
assert(longestStop<15,'no permanent right-of-way deadlock');
console.log('21st Avenue pickup reached. Cars observed yielding and subsequently resuming:',resumed.size);

// The dispatch case must stay on the paved carriageway through the bend
// and finish in the right-hand southbound lane beside the patient.
const pickup=junctionPickupTrack();
for(let m=0;m<pickup.length;m+=.4)assert(rescueFootprintClear(pickup.pose(m)));
const end=pickup.pose(pickup.length-2.2);
const [across,along]=bridgeUV(end.x,end.z);
assert(across<0&&Math.abs(along-26)<2);

// The two fixed training routes must still match the live road network after
// map edits, including yaw at bends and the last point with vehicle clearance.
const {fromPickup,fromBridge}=await import('./public/junctionHospitalRoute.js');
for(const [path,distance,withApproach] of [[fromPickup,pickup.length-2.2,false],[fromBridge,pickup.length,true]]){
 const {x,z}=pickup.pose(distance);
 const attach=points=>withApproach?[...pickup.points,...points]:points;
 const planned=safeRescueTrack(attach(streetRoute([x,z],[233,317])));
 const stored=safeRescueTrack(attach(path));
 assert(Math.abs(planned.length-stored.length)<.001,'fixed drive has the same clearance endpoint');
 for(let m=0;m<=planned.length;m+=2){
  const a=planned.pose(m),b=stored.pose(m);
  assert(Math.hypot(a.x-b.x,a.z-b.z)<.001&&Math.cos(a.yaw-b.yaw)>.99999,'fixed drive follows the live lane');
 }
}
