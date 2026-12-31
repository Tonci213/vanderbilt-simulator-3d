import assert from 'node:assert/strict';
import {simulateTraffic,trafficBlocked,roadImpact,reserveCrosswalk} from './public/traffic.js';
import {bridgeXY,floorOf} from './public/bridge.js';
import {stripes} from './public/pavements.js';
import {canAdvance,distanceFrom} from './public/geography.js';
import {createCrosswalk} from './public/crosswalk.js';

const car={x:0,z:0,vx:1,vz:0,speed:5};
const walker={mode:'walk',x:2.83,z:0,y:0};
const front=(s=walker,c=car)=>roadImpact(s,2.73,0,[c]);
assert.equal(front()?.car,car);
assert.equal(roadImpact({...walker,x:0,z:1.5},0,1.34,[car])?.car,car);
assert.equal(roadImpact({...walker,x:0,z:-1.5},0,-1.34,[car])?.car,car);
assert.equal(roadImpact({...walker,x:0,z:2.83},0,2.73,[{...car,vx:0,vz:1}])?.car.speed,5);
assert.equal(roadImpact(walker,2.8,0,[car]),undefined,'no physical contact');
assert.equal(roadImpact({...walker,x:2.8,z:1.38},2.68,1.34,[car]),undefined,'clear of rounded corner');
assert.equal(roadImpact({...walker,x:-2.81},-2.69,0,[car])?.car,car,'rear bumper');
assert.equal(roadImpact({...walker,x:2.62},2.71,0,[car]),undefined,'walking away');
assert.equal(roadImpact({...walker,x:2.7},2.7,0,[car]),undefined,'no step');
assert.equal(front({...walker,x:2.76,incident:true}),undefined,'no repeats during contact');
for(const patch of [{speed:0},{speed:.1},{parked:true},{lot:0}]){
 assert.equal(front(walker,{...car,...patch})?.blocked,true,'ordinary walk into a stationary car');
}
for(const patch of [{bus:true},{kind:'bus'},{priority:true}]){
 assert.equal(front(walker,{...car,...patch}),undefined);
}
for(const mode of ['bike','scooter','skate']){
 const event=front({...walker,mode,speed:4});
 assert.equal(event?.car,car);assert.equal(event.fault,true);
}
for(const patch of [{mode:'cart'},{room:{}},{onBus:{}},{entry:{}},
                    {liftRide:true},{meeting:{}},{drone:true},{y:2}]){
 assert.equal(front({...walker,...patch}),undefined);
}
reserveCrosswalk({x:-4,z:0,length:9,ux:1,uz:0});
assert.equal(front({...walker,speed:7})?.fault,false,'reserved crossing');
reserveCrosswalk(null);
assert.equal(front({...walker,speed:7})?.fault,true,'crossing released');
function at(x,z,belowBridge=false){
 const c={...car,x:x-2.73,z};
 return roadImpact({...walker,speed:7,x:x+.1,z,belowBridge},x,z,[c]);
}
const [[ax,az],[bx,bz]]=stripes[42];
assert.equal(at((ax+bx)/2,(az+bz)/2)?.fault,false,'painted crossing');
const [x,z]=bridgeXY(0,0);
assert(floorOf({x,z})>1);
assert.equal(at(x,z),undefined,'upper deck');
assert(at(x,z,true),'street below the bridge');

function scene(){
 const sim=simulateTraffic(true);
 const c=sim.cars.find(o=>o.route.name==='25th Ave S'&&o.z>325&&o.z<360&&o.vz<-.9);
 assert(c,'northbound car on 25th Ave S');
 return {sim,c};
}
// A pedestrian already visible in the lane must still make cars brake.
{
 const {sim,c}=scene();
 const s={...walker,x:c.x+c.vx*17,z:c.z+c.vz*17,speed:0,yaw:0};
 for(let i=0;i<240;i++){
  sim.tick(s,[],i/60);
  assert(!roadImpact(s,s.x-c.vx*.06,s.z-c.vz*.06));
 }
 assert(c.speed<.1&&c.reason==='walker'&&c.brake);
 assert(!trafficBlocked(s.x,s.z,.42));
}
// Approach the side of a moving car from the curb. Tick real traffic,
// including its pedestrian detection, before each normal walking substep.
{
 const {sim,c}=scene();
 const {vx,vz}=c;
 const s={...walker,x:c.x-vz*3.5+vx*2,z:c.z+vx*3.5+vz*2,speed:0,yaw:Math.atan2(vz,vx)};
 const coach=createCrosswalk({s,tr:x=>x,notice:()=>{},now:()=>0});
 let hit;
 for(let i=0;i<60;i++){
  sim.tick(s,[],i/60);
  const x=s.x+vz*3.9/60,z=s.z-vx*3.9/60;
  assert(coach.allow(x,z)&&!coach.protected);
  assert(canAdvance({...s},x,z,.42));
  hit=roadImpact(s,x,z);
  if(hit){
   assert(hit.car===c&&!hit.blocked&&c.speed>.35);
   assert(trafficBlocked(x,z,.42)&&!trafficBlocked(s.x,s.z,.42));
   assert(distanceFrom(x,z,stripes)>1.83);
   console.log('Walking contact on 25th Ave S at frame',i);
   break;
  }
  assert(!trafficBlocked(x,z,.42));
  s.x=x;s.z=z;s.speed=3.9;
 }
 assert(hit,'a sudden step into moving traffic should register');
}

// A roadside scene holds the involved vehicle, while other lanes stay live.
{
 const {sim,c}=scene(),other=sim.cars.find(p=>p!==c&&Math.hypot(p.x-c.x,p.z-c.z)>400);
 const s={...walker,x:c.x,z:c.z,incident:{car:c}},held=c.d,initial=other.d;
 for(let i=0;i<60;i++)sim.tick(s,[],i/30);
 assert.equal(c.d,held);assert.notEqual(other.d,initial);
 s.incident=null;s.x+=35;
 for(let i=60;i<140;i++)sim.tick(s,[],i/30);
 assert.notEqual(c.d,held,'the released car must move again');
}
