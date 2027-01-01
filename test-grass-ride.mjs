import assert from 'node:assert/strict';
import {campusGrass,canAdvance,collides,byId} from './public/geography.js';
import {rideGround,ridingSurface,rollingStep} from './public/bikeSafety.js';
import {nursingPoint,nursingSteps} from './public/nursingWalk.js';
import {createRideSafety} from './public/rideSafety.js';

const path=[7.5,-380],lawn=[7,-380];
assert(!campusGrass(...path));assert(campusGrass(...lawn));
assert(!collides(...lawn,.42));
const stairs=nursingPoint(299,0);
assert(nursingSteps(...stairs));
for(const mode of ['bike','scooter','skate','walk','cart','vandy']){
 const player={mode,x:path[0],z:path[1],y:0};
 assert.equal(ridingSurface(player,...lawn),false);
 assert.equal(rideGround(player,...path),'path');
 assert.equal(rideGround(player,...lawn),['bike','scooter'].includes(mode)?'grass':null);
 assert.equal(rideGround(player,...stairs),null);
}
assert.equal(rideGround({mode:'scooter',room:{}},...lawn),null);
assert.equal(rideGround({mode:'bike',belowBridge:true},...lawn),null);

for(const mode of ['bike','scooter']){
 const s={mode,x:path[0],z:path[1],y:0,speed:0};
 let now=0,grass=0,edges=0,collisions=0;
 const step=(dx,dz,{move=(x,z)=>canAdvance(s,x,z,.42),permit=()=>true,road=()=>false,people=[]}={})=>
  rollingStep(s,dx,dz,people,move,permit,()=>edges++,()=>collisions++,road,()=>grass++,()=>now);
 assert(!step(-.5,0,{move:()=>false}));assert.equal(grass,0);
 assert(!step(-.5,0,{road:()=>true}));assert.equal(grass,0);
 if(mode==='scooter'){assert(!step(-.5,0,{permit:()=>false}));assert.equal(grass,0)}
 assert(step(-.5,0));assert.equal(grass,1);assert.deepEqual([s.x,s.z],lawn);
 // Repeated frame substeps, and leaving/re-entering the same edge,
 // never repeatedly penalize until the 15-second cooldown is over.
 for(let n=0;n<8;n++){now+=100;assert(step(.002,0));assert(step(-.002,0))}
 assert.equal(grass,1);
 assert(step(.5,0));assert(step(-.5,0));assert.equal(grass,1);
 now=14999;assert(step(.001,0));assert.equal(grass,1);
 now=15000;assert(step(-.001,0));assert.equal(grass,2);
 now=35000;assert(step(0,0));assert.equal(grass,2,'No penalty when stationary');
 s.rentalLocked=true;assert(!step(-.02,0));assert.equal(grass,2);
 assert.equal(edges,0);assert.equal(collisions,0);
 // Existing physical obstacle sweep cannot be bypassed by grass access.
 assert(collides(byId.library.x,byId.library.z,.42));
 assert(!canAdvance(s,byId.library.x,byId.library.z,.42));
}
// Student Life pays at most two simulation energy points per warned ride;
// tours, practice profiles and other transport modes have no penalty.
for(let lang=0;lang<3;lang++){
 const s={mode:'bike',speed:2,x:lawn[0],z:lawn[1]},g={values:[3,52,61,100]};
 let saved=0,messages=[];
 const life={active:true,sample:false,state:()=>g,saveGame:()=>saved++};
 const safety=createRideSafety({s,life,care:{},tr:(...a)=>a[lang],notice:a=>messages.push(a),$:(id)=>({}),enabled:()=>true,time:()=>0});
 safety.grass();
 assert.deepEqual(g.values,[1,52,61,100]);assert.match(messages.at(-1),/−2/);assert.equal(g.safetyLog[0].key,'grass');
 safety.grass();assert.equal(g.values[0],0);assert.match(messages.at(-1),/−1/);
 safety.grass();assert.equal(g.values[0],0);assert.doesNotMatch(messages.at(-1),/−/);assert.equal(saved,3);
 life.active=false;g.values[0]=78;safety.grass();
 assert.equal(g.values[0],78);assert.equal(saved,3);assert.doesNotMatch(messages.at(-1),/−/);
 life.active=true;life.sample=true;safety.grass();assert.equal(g.values[0],78);
 s.mode='walk';const count=messages.length;safety.grass();assert.equal(messages.length,count);
 s.mode='skate';safety.grass();assert.equal(messages.length,count)
}
console.log('Bike and scooter crossing, physical restrictions, nonspam warning, capped Student Life energy cost, three languages, other modes and practice unchanged verified.');
