import assert from 'node:assert/strict';
import {tourFamily,guestVariants} from './public/party.js';
import {oldGymVehicleStop} from './public/oldGymCourt.js';
import {ridingSurface} from './public/bikeSafety.js';
import {admissionsDrive,admissionsCircle,canAdvance,collides} from './public/geography.js';
import {bridgeWest,bridgeEast,bridgeTrail,bridgeXY,floorOf} from './public/bridge.js';
import {createCrowd} from './public/crowd.js';
import {familyLook,familyRoles} from './public/looks.js';
import {makeRider} from './public/riders.js';
import {speedFor} from './public/tourSafety.js';
const {sin,cos,hypot,min,max,abs,atan2}=Math;
for(const [i,role] of familyRoles.entries()){
 const guest=familyLook(role,{skin:2});
 const rider=makeRider('bike',guestVariants[i%4],guest);
 rider.update(.3,4,.4,{weather:'rain',season:'winter'},{rentalColor:'#338ecc'});
 assert.equal(rider.group.userData.familyRole,role);
 assert.equal(rider.group.scale.y,guest.scale);
 assert.equal(rider.group.getObjectByProperty('isSkinnedMesh',true).userData.outfit,'rain')
}
const paths=[
 [oldGymVehicleStop,admissionsDrive[1],admissionsDrive[2],...admissionsCircle.slice(31),...admissionsCircle.slice(1,31)],
 [bridgeWest.spawn,bridgeEast.spawn],
 [bridgeXY(-97.5,-106),...bridgeTrail.slice(1,-1),bridgeXY(50,0)],
 [oldGymVehicleStop,admissionsDrive[1],oldGymVehicleStop]
];
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
let frames=0;
for(const [start,...path] of paths){
 const [x,z]=start,yaw=atan2(path[0][0]-x,z-path[0][1]);
 const s={mode:'walk',familyMode:'tour',x,z,yaw,face:yaw,speed:0,y:0,avatar:{skin:2},
  familyRoles:['grandfather','mother','brother','wife'],familySize:4,climate:{weather:'clear',period:'day',season:'fall',hour:12}};
 const crowd=createCrowd(),dt=.07;
 let t=0;
 crowd.update(s,0,0);
 const walkers=tourFamily(s,.02,true,crowd.people);
 assert.equal(walkers.length,4);
 s.mode='bike';
 let riders=tourFamily(s,0,true,crowd.people);
 // On a narrow entrance sidewalk, a companion on the verge must first walk to a paved mounting spot.
 for(let steps=0;steps<100&&riders.some(g=>g.mode!=='bike');steps++)riders=tourFamily(s,dt,true,crowd.people);
 assert.deepEqual(riders.map(g=>g.familyRole),s.familyRoles);
 assert(riders.every(g=>g.mode==='bike'));
 assert.equal(new Set(riders.map(g=>g.rentalColor)).size,4);
 for(const [nx,nz] of path){
  let r=hypot(nx-s.x,nz-s.z);
  s.yaw=s.face=atan2(nx-s.x,s.z-nz);
  while(r>.0001){
   const d=min(r,7.4*s.familyPace*dt),x=s.x+d*sin(s.yaw),z=s.z-d*cos(s.yaw);
   assert(ridingSurface(s,x,z)&&canAdvance(s,x,z,.42));
   s.x=x;s.z=z;r-=d;s.speed=d/dt;t+=dt;frames++;
   const previous=riders.map(o=>({...o}));
   crowd.update(s,t,dt);
   riders=tourFamily(s,dt,true,crowd.people);
   assert.equal(riders.length,4);
   for(const [i,p] of riders.entries()){
    assert.equal(p.mode,'bike');
    assert.equal(p.familyLook.role,s.familyRoles[i]);
    assert.equal(p.variant,guestVariants[i]);
    assert(!collides(p.x,p.z,.31)&&ridingSurface(p,p.x,p.z));
    assert(distance(s,p)<7.5&&distance(s,p)>.62);
    assert(distance(previous[i],p)<=10.4*dt+.001);
    assert(riders.every(q=>q===p||distance(q,p)>.61));
    assert(crowd.people.every(q=>abs(floorOf(q)-floorOf(p))>.72||distance(q,p)>.59))
   }
  }
 }
 const end=riders.map(o=>({...o}));
 s.mode='walk';s.speed=0;
 const party=tourFamily(s,dt,true,crowd.people);
 assert.equal(s.familyPace,1);
 assert.equal(party.length,4);
 assert(party.every((p,i)=>p.mode==='walk'&&p.familyRole===s.familyRoles[i]&&distance(p,end[i])<1));
 s.mode='bike';s.familyMode='game';
 assert.equal(tourFamily(s,dt,true,crowd.people).length,0);
 assert.equal(s.familyBikes,null)
}
// The whole approaching group, including someone farther down the
// same lane, can react before the driver has to stop.
const bus={x:0,z:0,face:0,mode:'vandy'};
const first={x:0,z:-5},second={x:.5,z:-8};
assert(speedFor(bus,[first,second],6,8)<6);
assert.equal(bus.tourPass.p,first);
assert.equal(bus.tourWatch.size,2);
speedFor(bus,[],0,6);
assert.equal(bus.tourWatch.size,0);
console.log('All eight family cycling profiles, rain gear, four-person routes, turns, bridge, nearby walkers, dismount and group yielding passed over '+frames+' frames.');
