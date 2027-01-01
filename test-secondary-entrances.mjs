import assert from 'node:assert/strict';
import {buildings,building,portal} from './public/doors.js';
import {secondaryEntranceData} from './public/secondaryEntranceData.js';
import {calculateSecondaryEntrances} from './public/secondaryEntrances.js';
import {approaching,leaving,startEntry,sampleEntry,startExit,landing} from './public/entryMotion.js';
import {collides,canAdvance} from './public/geography.js';
import {createInterior} from './public/interiors.js';
import {routeTo} from './public/walking.js';

assert.deepEqual(secondaryEntranceData,JSON.parse(JSON.stringify(calculateSecondaryEntrances())),'Regenerate secondary entrance data after map geometry changes.');
assert.equal(new Set(secondaryEntranceData.map(p=>p.id)).size,secondaryEntranceData.length);
let normal=0,locked=0,sideways=0,hidden=0;
for(const p of secondaryEntranceData){
 const q=portal(building(p.id)),{nx,nz}=p.facade;
 assert(!collides(q.x,q.z,.42));
 assert(canAdvance({x:p.spawn[0],z:p.spawn[1],mode:'walk'},q.x,q.z,.42));
 const s={x:q.x+nx*.8,z:q.z+nz*.8,y:0,mode:'walk',yaw:p.yaw};
 const target=approaching(s,1);
 if(target?.id!==p.id){hidden++;console.log('masked by another entrance:',p.id,p.name,target?.id);continue}
 assert.equal(approaching(s,0),null);
 assert.equal(approaching(s,-1),null);
 assert.equal(approaching(s,1,true),null);
 assert.equal(approaching({...s,yaw:s.yaw+Math.PI/2},0,false,-1)?.id,p.id,'sideways joystick should approach');
 assert.equal(approaching({...s,yaw:s.yaw+Math.PI/2},1),null);
 const room=createInterior(p.id,p.name,{season:'spring',weather:'clear',period:'day'});
 room.setEntranceOpen(true);
 const e=startEntry(s,q,room,[]);
 for(let t=0;t<e.duration;t+=.1){sampleEntry(e,t,true);if(e.block){assert.equal(e.open,0);assert(e.actor.z>11.7)}else if(e.actor.z<11.7){assert.equal(e.open,1);if(e.actor.z<=11.29)assert(room.clear(e.actor.x,e.actor.z,.42),p.id)}}
 sampleEntry(e,e.duration,true);
 if(p.restricted){assert.equal(e.block,'blue');locked++}
 else{
  assert.equal(e.block,null);assert.equal(e.light,'green');assert.equal(e.actor.z,landing.z);
  const out={...s,room,x:0,z:9.1,yaw:Math.PI/2,pitch:0};room.outside=[s.x,s.z,s.yaw];
  assert(leaving(out,0,false,1));
  const exit=startExit(out,q,[]);sampleEntry(exit,exit.duration,true);
  assert.equal(exit.open,0);
  assert(canAdvance({x:q.x,z:q.z,mode:'walk'},exit.goal.x,exit.goal.z,.42));
  normal++
 }
 room.dispose();sideways++
}
assert.equal(hidden,0,'Secondary entrances should be reachable without being intercepted.');
assert(normal>40&&locked>40);
console.log(normal+' additional walk-in entrances, '+locked+' restricted reader animations, '+sideways+' mobile side approaches and safe egress checked.');
for(const p of buildings){
 const q=portal(p),s={x:p.spawn[0],z:p.spawn[1],y:0,mode:'walk',yaw:p.yaw};
 let found=false;
 follow:for(const [x,z] of routeTo(s,q.spot)){
  const n=Math.ceil(Math.hypot(x-s.x,z-s.z)/.16);
  for(let j=n;j>0;j--){
   // A mobile player swipes/looks aside and strafes toward the door.
   s.yaw=Math.atan2(x-s.x,s.z-z)+Math.PI/2;
   s.x+=(x-s.x)/j;s.z+=(z-s.z)/j;
   if(approaching(s,0,false,-1)?.id===q.id){found=true;break follow}
  }
 }
 assert(found,'mobile route not recognized for '+q.id);
}
console.log('All '+buildings.length+' authored approach routes also work with a lateral mobile joystick.');
