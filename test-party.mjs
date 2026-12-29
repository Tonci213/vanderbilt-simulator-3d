import assert from 'node:assert/strict';
import {gateStart,byId,canAdvance,collides,obstacles} from './public/geography.js';
import {tourFamily,cartFits,steerCart} from './public/party.js';
import {cartOccupants} from './public/tourCart.js';
import {makeRider} from './public/riders.js';
import {stops} from './public/tourRoute.js';
import {routeTo} from './public/walking.js';
import {bridgeWest,bridgeEast} from './public/bridge.js';

const first={x:gateStart.spawn[0],z:gateStart.spawn[1],yaw:gateStart.yaw,face:gateStart.yaw,y:0,mode:'walk',speed:0,familySize:4};
for(const stop of [gateStart,...stops]){
 const [x,z]=stop.point||stop.spawn,s={...first,x,z,yaw:stop.yaw};
 assert.equal(tourFamily(s,0,true).length,4,stop.name);
 assert.equal(tourFamily(s,0,false).length,0);
 assert.equal(cartFits(s),true,stop.name);
}
for(const [start,end] of [[gateStart.spawn,byId.alumni.spawn],[bridgeWest.spawn,bridgeEast.spawn]]){
 const s={...first,x:start[0],z:start[1],speed:4};
 const path=routeTo(s,end);assert(path.length>1);
 for(const [x,z] of path){
  const n=Math.ceil(Math.hypot(x-s.x,z-s.z)/.35),a=s.x,b=s.z;
  for(let j=1;j<=n;j++){
   s.yaw=Math.atan2(x-a,b-z);const X=a+(x-a)*j/n,Z=b+(z-b)*j/n;
   assert(canAdvance(s,X,Z,.42));s.x=X;s.z=Z;
   const party=tourFamily(s,.0875,true);
   assert.equal(party.length,4);
   for(const g of party){assert(!collides(g.x,g.z,.31));assert(Math.hypot(g.x-s.x,g.z-s.z)<6)}
  }
 }
}
for(const n of [0,1,2,3,4])assert.equal(cartOccupants(n).length,n+1);
const d={...first,mode:'vandy'};
assert.equal(tourFamily(d,0,true).length,0);
assert(!cartFits(d,[first]));
assert(!cartFits({...d,room:{}}));
const obstacle=[d.x+5*Math.sin(d.face),d.z-5*Math.cos(d.face),.1,.1,0];
obstacles.push(Object.assign(obstacle,{radius:.1,c:1,s:0,h:2}));
try{
 assert.equal(steerCart(d,2,1,0),false);
 assert.equal(d.speed,0);
 assert(Math.hypot(d.x-first.x,d.z-first.z)<2.5);
 assert(steerCart(d,.4,-1,0));assert(d.reverse);
}finally{obstacles.pop()}
for(const k of ['bike','scooter','vandy']){
 const r=makeRider(k);r.update(.1,1,0,{season:'winter',weather:'rain'},{familySize:4});
 const riders=[];r.group.traverse(o=>{if(o.isSkinnedMesh)riders.push(o)});
 assert.equal(riders.length,k==='vandy'?5:1);
 for(const actor of riders)assert.equal(actor.userData.outfit,'rain');
}
console.log('Tour companions, portal and bridge approaches, cart seating, swept collision, and rainy outfits verified.');
