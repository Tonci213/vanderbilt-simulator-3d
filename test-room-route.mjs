import assert from 'node:assert/strict';
import {roomWalker} from './public/roomRoute.js';
import {createInterior} from './public/interiors.js';
import {buildings,roomKey} from './public/doors.js';
import {leaving} from './public/entryMotion.js';
import {floors} from './public/floorCatalog.js';
import {dormFloors} from './public/dormTours.js';
const canvas=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>canvas)});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
let tested=0,detours=0;
for(const p of buildings){
 const id=roomKey(p);
 for(const section of [null,...(floors[id]||dormFloors[id]||[])]){
  const room=createInterior(id,id,undefined,section?.key);
  const s={x:0,z:7.2,yaw:0,y:0,room,mode:'walk',speed:0};
  const other=[{x:0,z:8.55}];
  let done=false;
  const name=id+' '+section?.key;
  const walker=roomWalker({s,actors:()=>other,clear(){},tr:e=>e,
   notice:message=>assert.fail(name+' '+message),
   open:()=>{assert(room.level);assert(Math.hypot(s.x-room.lift[0],s.z-room.lift[1])<1.2);done=true},
   approach:()=>{if(leaving(s,1)){s.entry=true;done=true}}
  });
  walker.start();
  let offAxis=false;
  for(let j=0;j<560&&walker.active;j++){
   const ox=s.x,oz=s.z;walker.advance(.021);
   assert(Math.hypot(s.x-ox,s.z-oz)<.08);
   assert(room.clear(s.x,s.z,.42));
   assert(Math.hypot(s.x,s.z-8.55)>.77);
   if(Math.abs(s.x)>.5)offAxis=true
  }
  assert(done,name);assert(!walker.active);
  if(!section&&offAxis)detours++;
  tested++;room.dispose()
 }
}
assert.equal(detours,buildings.length);
console.log(tested,'rooms reached the exit or elevator without jumping or crossing a reader.',detours,'ground floor detours.');

