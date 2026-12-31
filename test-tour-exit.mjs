import {oldGymVehicleStop} from './public/oldGymCourt.js';
import assert from 'node:assert/strict';
import {createTourDrive} from './public/tourDrive.js';
import {beginAlight} from './public/tourExit.js';
import {cartOccupants} from './public/tourCart.js';
import {guestVariants,tourFamily} from './public/party.js';
import {collides,obstacles,gateStart,canAdvance} from './public/geography.js';
import {floorOf} from './public/bridge.js';
import {plantGardens} from './public/streetscape.js';
import {vandyStops} from './public/rideRoute.js';

const shrub=(x,z)=>obstacles.push([x,z,.66,.66]);
plantGardens(shrub,shrub);
for(const p of vandyStops)obstacles.push([p.x,p.z,.28,.28]);

const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
let atStop=0,inMotion=0;
function verify(source,kind,guests,id,gate=false){
 let disconnected=0;
 const s={...source,tourVehicle:kind,familySize:guests,tourPanel:{observer:{disconnect(){disconnected++}}}};
 const exit=beginAlight(s),car=exit.vehicle;
 assert.equal(disconnected,1);
 assert.equal(s.tourVehicle,null);
 assert.equal(s.tourPanel,null);
 assert.equal(s.mode,'walk');
 assert(car&&car.parked,id+' has a parked vehicle');
 assert.equal(car.tourVehicle,kind);assert.equal(car.mode,'vandy');
 assert.equal(car.speed,0);
 assert.deepEqual(cartOccupants(car.familySize),[]);
 assert.equal(gap(car,source),0);
 const step=.073;
 let prev=new Map(),frames=0,done=false;
 while(!done){
  done=exit.tick(step);
  assert(++frames<40);
  const people=[s,...exit.people];
  assert(Number.isFinite(s.pitch+s.face+s.zoom+s.yaw+s.y+s.speed));
  for(const [i,p] of people.entries()){
   assert(!collides(p.x,p.z,.42),id+' obstruction');
   assert.equal(floorOf(p),0,id+' incorrect ground height');
   for(const q of people.slice(i+1))assert(gap(p,q)>.64,id+' overlapping travellers');
   const side=(p.x-car.x)*Math.cos(car.face)+(p.z-car.z)*Math.sin(car.face);
   assert(Math.abs(side)>.95,id+' intersects vehicle');
   if(prev.has(p)){
    const old=prev.get(p);
    assert(gap(p,old)<=step*2.5,id+' discontinuous exit');
    assert(canAdvance(old,p.x,p.z,.42),id+' invalid exit trajectory')
   }
   prev.set(p,{x:p.x,z:p.z,belowBridge:p.belowBridge});
  }
 }
 assert.equal(exit.people.length,guests,id+' guests getting off');
 assert.deepEqual(exit.people.map(g=>g.variant),guestVariants.slice(0,guests));
 assert.equal(s.speed,0);assert.equal(s.y,0);
 assert.equal(s.mode,'walk');assert.equal(s.familySize,guests);
 assert(Math.abs(Math.sin(s.face-s.yaw))<.00001);
 if(gate)assert(Math.cos(s.yaw-gateStart.yaw)>.9);
 const stayed={...s};
 assert.equal(exit.tick(10),true);assert.equal(gap(stayed,s),0);
 const family=tourFamily(s,.016,true,[]);
 assert.equal(family.length,guests,id+' family returns to walk');
 for(const p of exit.people){
  const same=family.find(q=>q.variant===p.variant);
  assert(same&&gap(p,same)<.14,id+' party transition')
 }
}
for(const kind of ['vandy','busTour']){
 const s={},drive=createTourDrive(s,kind);
 for(const start of drive.stops){
  assert.equal(drive.current,start);
  verify(s,kind,kind==='vandy'?0:4,start.id,start.id==='gate');
  atStop++;
  drive.advance();
  while(drive.progress<.5&&drive.moving)drive.tick(.06);
  if(drive.moving){
   verify(s,kind,inMotion%5,start.id+' en route');
   inMotion++
  }
  drive.tick(200)
 }
 assert.deepEqual([s.x,s.z],oldGymVehicleStop);
 verify(s,kind,4,'full loop to gate',true);
 drive.dispose()
}
console.log('Tour exits passed for',atStop,'stops and',inMotion,'mid-route requests. Cart, bus, groups, bridge level, continuous foot motion and gate return verified.');
