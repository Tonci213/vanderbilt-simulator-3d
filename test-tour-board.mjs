import assert from 'node:assert/strict';
import {beginBoard,isPickupArea} from './public/tourBoard.js';
import {gateStart,collides,canAdvance,obstacles} from './public/geography.js';
import {pickupCart} from './public/cartStop.js';
import {tourFamily,guestVariants} from './public/party.js';
import {createTourDrive,tourLane} from './public/tourDrive.js';
import {makeRider} from './public/riders.js';
import {paintCart,boardingPose,cartOccupants,seats} from './public/tourCart.js';
import {stops} from './public/tourRoute.js';
import {plantGardens} from './public/streetscape.js';
import {vandyStops} from './public/rideRoute.js';

const roles=['mother','grandfather','sister','wife'];
const gate=(size,mode='walk')=>({x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,
 yaw:gateStart.yaw,face:gateStart.yaw,mode,speed:0,avatar:{skin:4},
 climate:{season:'winter',period:'day',weather:'rain'},familySize:size,familyRoles:roles.slice(0,size)});
const {hypot,abs,sin,cos}=Math;
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const shrub=(x,z)=>obstacles.push([x,z,.66,.66]);
plantGardens(shrub,shrub);
for(const p of vandyStops)obstacles.push([p.x,p.z,.28,.28]);
let frames=0,walked=0;
for(const kind of ['vandy','busTour','manual'])for(const n of [0,1,2,3,4]){
 const s=gate(n,n===3?'bike':'walk');
 const party=tourFamily(s,.03,true);
 const actors=[s,...party],original=actors.map(p=>({...p}));
 assert.equal(isPickupArea(s),true);
 const board=beginBoard(s,kind,party),v=board.vehicle;
 assert.equal(board.total,n+1);assert.equal(board.people.length,n);
 assert.equal(distance(s,original[0]),0);
 for(const p of board.people)assert.equal(distance(p,original[guestVariants.indexOf(p.variant)+1]),0);
 assert.equal(distance(v,pickupCart),0);
 assert.equal(board.seated,0);
 const steps=v.boarding.poses,skin=n===4?makeRider(v.tourVehicle,0,s.avatar):null;
 let time=0,settled=-1,prev=original;
 for(let i=0;!board.tick(.05);i++){
  assert(i<360);frames++;time+=.05;
  assert.equal(v.speed,0);assert.equal(s.mode,'walk');assert.equal(s.tourParked,v);
  assert.equal(distance(v,pickupCart),0);assert.equal(v.face,pickupCart.face);
  const {x,y,z,yaw,pitch,zoom}=s.boardCamera;
  assert(Number.isFinite(x+y+z+yaw+pitch+zoom));
  assert(steps.filter(t=>t>=0&&t<1).length<=1);
  assert(board.seated>=settled&&board.seated<=settled+1);
  assert.equal(board.seated,steps.filter(t=>t>=1).length);
  if(kind==='vandy')assert(board.seated<board.total,'no idle frame after the final cart rider sits');
  else if(board.seated===n+1&&settled<n+1)assert(v.boarding.open>.9);
  settled=board.seated;
  assert.equal(board.people.length+Number(!s.boardSeated)+steps.filter(t=>t>=0).length,n+1);
  const now=[s.boardSeated?null:s,...guestVariants.slice(0,n).map(id=>board.people.find(p=>p.variant===id))];
  if(skin&&i%2===0){
   skin.update(time,0,0,s.climate,v);
   const visible=[];
   skin.group.traverse(o=>{if(o.visible&&o.userData.seat!==undefined)visible.push(o)});
   assert.equal(visible.length,steps.filter(t=>t>=0).length);
   const seatsNow=cartOccupants(n,s.familyRoles);
   for(const p of visible){
    const j=seatsNow.findIndex(t=>t.seat===p.userData.seat);
    assert(steps[j]>=0);
    const scale=p.children.find(q=>q.isBone).scale.y;
    const pose=boardingPose(p.userData.seat,v.boarding.side,steps[j],scale);
    assert(hypot(p.position.x-pose.x,p.position.y-pose.y,p.position.z-pose.z)<.00001);
    if(j)assert.equal(p.userData.familyRole,roles[j-1]);
    if(steps[j]===1)assert(abs(p.position.y-.81)<.0001&&abs(p.position.x-seats[p.userData.seat][0])<.0001)
   }
   if(i%6===0){
    const polygons=[];
    paintCart(v,()=>null,pts=>polygons.push(pts),null,v.x+4,3,v.z+5);
    assert(polygons.length>170);
    for(const poly of polygons)for(const pt of poly)assert(pt.every(Number.isFinite))
   }
  }
  for(const [j,p] of now.entries())if(p){
   assert(!collides(p.x,p.z,.31));
   assert(distance(p,prev[j])<.113);
   assert(canAdvance({...prev[j]},p.x,p.z,.31));
   if(distance(p,original[j])>1)walked++;
   for(const q of now.slice(j+1))if(q)assert(distance(p,q)>.58);
   // Framing includes every walker's feet and head on the way to the step.
   const dx=p.x-x,dz=p.z-z,h=dx*cos(yaw)+dz*sin(yaw),d=dx*sin(yaw)-dz*cos(yaw);
   for(const rise of [-y,1.83-y]){
    const depth=d*cos(pitch)+rise*sin(pitch),height=rise*cos(pitch)-d*sin(pitch);
    assert(depth>0&&abs(h)*zoom<depth*.97&&abs(height)*zoom<depth*.7)
   }
  }
  prev=now.map(p=>p&&{...p})
 }
 assert.equal(board.seated,n+1);assert.equal(v.boarding.open,0);
 assert.equal(distance(s,v),0);assert.equal(s.face,v.face);assert.equal(s.speed,0);
 assert(!s.tourParked&&!s.boardCamera&&!s.boardSeated);
 assert.equal(s.mode,'vandy');
 assert.equal(board.tick(.1),true);
 if(kind==='manual')continue;
 const drive=createTourDrive(s,kind,v);
 assert.equal(distance(v,s),0);assert.equal(v.face,s.face);
 drive.advance();
 let seconds=0;
 while(drive.moving){
  const before={...s};
  drive.tick(.033);
  seconds+=.033;
  assert(seconds<20);
  if(seconds===.033)assert(s.speed>0&&distance(s,v)>0);
  assert(distance(s,before)<.463);
  assert(tourLane(s.x,s.z));assert(!collides(s.x,s.z,2.245))
 }
 if(kind==='vandy')assert(seconds>9.29&&seconds<13,'the Old Gym welcome fits the first leg');
 else assert(seconds<8,'normal bus speed');
 assert.equal(drive.current.id,'vu2');
 drive.dispose()
}
assert(walked>500);
for(const mode of ['walk','bike']){
 const s=gate(4,mode),board=beginBoard(s,'busTour');
 board.tick(5);board.cancel();
 assert(!s.tourParked&&!s.boardCamera&&!s.boardSeated);assert.equal(s.mode,mode);
 assert.deepEqual([s.x,s.z],gateStart.spawn);
 assert.equal(beginBoard({...s,room:{}},'vandy'),null);
 assert.equal(beginBoard({...s,mode:'vandy'},'vandy'),null);
 const place=stops.find(p=>p.name==='Alumni Lawn');
 const [x,z]=place.point;
 const local={...s,x,z,yaw:place.yaw,face:place.yaw};
 assert.equal(isPickupArea(local),false);
 assert.equal(beginBoard(local,'busTour'),null);
 assert.deepEqual([local.x,local.z],[x,z]);
 const manual=beginBoard(local,'manual');assert(manual);
 assert(distance(local,manual.vehicle)>2);
 assert(manual.tick(80));assert.equal(distance(local,manual.vehicle),0)
}
console.log('Verified sequential boarding, visible occupants, seats, camera, cancellation, manual pickup and both Old Gym departures over '+frames+' frames.');
