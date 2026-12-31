import {oldGymVehicleStop} from './public/oldGymCourt.js';
import assert from 'node:assert/strict';
import {createTourDrive,tourLane,tourLens} from './public/tourDrive.js';
import {makeRider} from './public/riders.js';
import {visitPoints} from './public/visitPoints.js';
import {stops} from './public/tourRoute.js';
import {collides,obstacles} from './public/geography.js';
import {floorOf} from './public/bridge.js';
import {plantGardens} from './public/streetscape.js';
import {vandyStops} from './public/rideRoute.js';

const shrub=(x,z)=>obstacles.push([x,z,.66,.66]);
plantGardens(shrub,shrub);
for(const p of vandyStops)obstacles.push([p.x,p.z,.28,.28]);

const s={},drive=createTourDrive(s,'busTour');
assert.deepEqual([s.x,s.z],oldGymVehicleStop);
assert.equal(drive.current.id,'gate');
for(const p of visitPoints)assert.ok(drive.stops.some(q=>q.place.id===p.id),p.name);
for(const p of stops)assert.ok(drive.stops.some(q=>q.p.id===p.id),p.name);
assert.equal(s.tourVehicle,'busTour');
// A phone sheet and a desktop side panel should both leave the shuttle visible.
let size={width:400,height:448},resize,watching=false;
globalThis.document={querySelector:()=>({getBoundingClientRect:()=>size})};
globalThis.ResizeObserver=class{
 constructor(callback){resize=callback}
 observe(){watching=true}
 disconnect(){watching=false}
};
const mobile=tourLens(s,400,800);
assert.ok(mobile.y>.27&&mobile.x===0&&mobile.zoom<.6);
size={width:376,height:615};resize();
const desktop=tourLens(s,1100,650);
assert.ok(desktop.x>.17&&desktop.y===0&&desktop.zoom>.8);
assert.equal(watching,true);
delete globalThis.document;
delete globalThis.ResizeObserver;
let time=0,steered=false;
for(const start of drive.stops){
 assert.equal(drive.current,start);
 assert.ok(tourLane(s.x,s.z));
 assert.ok(drive.advance());
 assert.equal(drive.advance(),false);
 const end=drive.current;
 let last=0;
 assert.ok(end.distance>0);
 while(drive.moving){
  const {x,z}=s;
  const reached=drive.tick(.10);
  time+=.10;
  if(Math.abs(s.steer)>.5)steered=true;
  assert.ok(time<1600);
  assert.equal(reached,!drive.moving);
  assert.ok(drive.progress>=last);
  last=drive.progress;
  assert.ok(Math.hypot(s.x-x,s.z-z)<=1.40001,end.name);
  assert.equal(collides(s.x,s.z,2.245),false,end.name);
  assert.equal(floorOf(s),0,end.name)
 }
 assert.deepEqual([s.x,s.z],end.point);
 const {face}=s;
 drive.tick(4,Math.PI/2);
 assert.ok(Math.abs(Math.sin(s.yaw-end.aimYaw)-1)<.001);
 assert.equal(s.face,face)
}
assert.deepEqual([s.x,s.z],oldGymVehicleStop);
drive.dispose();
assert.ok(steered);
assert.equal(watching,false);
assert.equal(tourLens(s,1100,650),null);
assert.equal(s.tourVehicle,null);
assert.equal(drive.advance(),false);
for(const kind of ['vandy','busTour']){
 const {group,update}=makeRider(kind);
 assert.ok(group.children.length);
 const d=createTourDrive(s,kind);
 d.advance();d.tick(.25);update(.25,s.speed,s.steer);
 assert.equal(s.tourVehicle,kind);
 assert.ok(s.speed>0);
 d.dispose();
 assert.equal(s.mode,'walk');
 assert.equal(s.speed,0)
}
console.log('Visitor route passed · '+drive.stops.length+' stops, both vehicles, gate return, yaw and clearance.');
