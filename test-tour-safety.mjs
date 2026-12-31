import {oldGymVehicleStop} from './public/oldGymCourt.js';
import assert from 'node:assert/strict';
import {createTourDrive} from './public/tourDrive.js';
import {createCrowd} from './public/crowd.js';
import {steerCart} from './public/party.js';
import {gateStart} from './public/geography.js';
import {floorOf} from './public/bridge.js';

const {abs,sin,cos}=Math;
const local=(s,forward,side=0)=>({
 x:s.x+forward*sin(s.face)+side*cos(s.face),
 z:s.z-forward*cos(s.face)+side*sin(s.face)
});
function clear(s,p){
 const x=p.x-s.x,z=p.z-s.z;
 if(abs(x)>3||abs(z)>3||floorOf(p)>1)return;
 assert(abs(x*cos(s.face)+z*sin(s.face))>=1.2099||
        abs(x*sin(s.face)-z*cos(s.face))>=2.4399,'Pedestrian inside a vehicle')
}
// The vehicle brakes on approach without teleporting a stationary walker.
// Crossing the lane releases the brake without pressing any controls.
for(const kind of ['vandy','busTour','manual']){
 const s={},drive=createTourDrive(s,kind);
 const manual=kind==='manual';
 if(!manual)drive.advance();
 const p=local(s,8),original={...p};
 s.outdoorCrowd=[p];
 let braked=false;
 function tick(){
  const prev=s.speed;
  if(manual)steerCart(s,.02,1,0);else drive.tick(.02);
  if(s.tourYield&&prev>s.speed)braked=true;
  assert(prev-s.speed<.15,'anticipatory braking');
  clear(s,p)
 }
 for(let i=0;i<200;i++)tick();
 assert(braked);assert.equal(s.speed,0);assert(s.tourYield);
 assert.deepEqual(p,original);
 const paused={...s};
 for(let i=1;i<100;i++){
  p.x=original.x+cos(paused.face)*i*.04;
  p.z=original.z+sin(paused.face)*i*.04;
  tick()
 }
 assert(!s.tourYield&&s.speed>1);
 drive.dispose()
}
// Full circuits include paired walkers, people chatting and curved turns.
// Gate waits exercise stationary hull clearance before every departure.
for(const [kind,weather,dt] of [['busTour','clear',.063],['vandy','rain',.05]]){
 const s={climate:{hour:12,season:'fall',period:'day',weather}};
 const crowd=createCrowd(),drive=createTourDrive(s,kind);
 s.outdoorCrowd=crowd.people;
 let t=0,wait=0,yielded=false;
 function frame(){
  drive.tick(dt);t+=dt;
  for(const p of crowd.people)clear(s,p);
  crowd.update(s,t,dt);
  for(const p of crowd.people)clear(s,p);
  if(s.tourYield)yielded=true;
  wait=drive.moving&&s.speed<.06?wait+dt:0;
  assert(wait<8&&t<2200,'Vehicle failed to resume near '+drive.current.id)
 }
 for(const stop of drive.stops){
  for(let i=0;i<30;i++)frame();
  assert(drive.advance());
  while(drive.moving)frame();
  assert.equal(s.tourYield,false)
 }
 assert(yielded);assert.deepEqual([s.x,s.z],oldGymVehicleStop);
 drive.dispose()
}
console.log('Braking, pedestrian clearance and automatic restart passed for manual cart, guided cart and bus.');
