import assert from 'node:assert/strict';
import test from 'node:test';
import {cityRoutes,restoreTrip,terminalMove,door,atDoor} from './public/cityRoute.js';
import {clipFor} from './public/speaker.js';
import {rescueCast,helperLook,rescueSets,rescueWords} from './public/rescueCast.js';
import {existsSync} from 'node:fs';

test('WeGo saves distinguish arriving from stepping off and preserve walking position',()=>{
 const trip=restoreTrip({phase:'out',started:Date.now()-9000});
 assert.equal(trip.phase,'outArrived');assert.equal(trip.meters,cityRoutes.out.total);
 const walking=restoreTrip({phase:'terminal'});assert.ok(atDoor(walking.person));
 const person={x:7,z:0,yaw:0};terminalMove(person,.5,0);assert.equal(person.x,7);
 for(let i=0;i<80;i++)terminalMove(walking.person,0,-.16);
 assert.ok(!atDoor(walking.person));assert.deepEqual(restoreTrip(structuredClone(walking)),walking);
 const start=cityRoutes.back.sample(0),end=cityRoutes.out.sample(cityRoutes.out.total);
 assert.ok(Math.hypot(start.x-end.x,start.z-end.z)<2);assert.ok(atDoor(door));
});

test('Every adult roadside look has its own recorded voice and both avatars have independent replies',()=>{
 assert.ok(rescueCast.every(c=>c.age>18&&helperLook(c).gender===c.gender));
 for(const lang of [0,1,2])for(const speaker of [
  ...rescueCast.map(c=>({bank:'helper-'+c.name,gender:c.gender})),
  ...['male','female'].flatMap(gender=>['staff','patient'].map(role=>({bank:role+'-'+gender,gender})))
 ]){
  let offset=0;for(const key of rescueSets[speaker.bank.split('-')[0]]){
   const [file,at,duration]=clipFor({lang,gender:speaker.gender,text:rescueWords[key][lang],castBank:speaker.bank,castKey:key});
   assert.equal(at,offset);offset+=duration;
   assert.ok(existsSync(new URL('./public/voices/'+file+'.mp3',import.meta.url)))
  }
 }
});
