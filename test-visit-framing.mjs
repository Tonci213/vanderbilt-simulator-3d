import assert from 'node:assert/strict';
import { createTourDrive } from './public/tourDrive.js';
import { stopShot } from './public/visitFraming.js';
import { edges, inside, obstacles } from './public/geography.js';

const {stops}=createTourDrive({});
assert.equal(stops.length,58);
assert.equal(stops.filter(s=>/^vu\d+$/.test(s.id)).length,25);
const byId=new Map();
for(const stop of stops){
 const {id,p}=stop;
 const shot=stopShot(stop);
 const {x,y,z,yaw,pitch,zoom,target:[a,b,c]}=shot;
 assert.ok([x,y,z,yaw,pitch,zoom,a,b,c].every(Number.isFinite),id);
 assert.ok(y>1 && zoom>0 && !edges(x,z) && !edges(a,c),id);
 // Every target must project onto the optical axis before the HUD offset.
 const d=Math.hypot(a-x,b-y,c-z);
 assert.ok(d>6,id);
 const dot=((a-x)*Math.sin(yaw)-(c-z)*Math.cos(yaw))*Math.cos(pitch)+(b-y)*Math.sin(pitch);
 assert.ok(Math.abs(dot-d)<1e-7,id);
 // Allow for the college's courtyard inside its own footprint.
 for(let t=0;t<=.5;t+=.1){
  const hit=obstacles.find(o=>!(id==='rothschild'&&o.id===id) &&
   o.h>y+(b-y)*t && inside(o,x+(a-x)*t,z+(c-z)*t,.1));
  assert.ok(!hit,id+' camera blocked by '+hit?.id);
 }
 const [tx,tz]=p.aim||p.front;
 const error=Math.min(Math.hypot(tx-a,tz-c),Math.hypot(p.x-a,p.z-c));
 assert.ok(error<17,id+' does not frame the mapped subject');
 byId.set(id,shot);
}
for(const [first,second] of [['gate','vu2'],['alumni','vu3'],['vu12','hank']]){
 assert.notDeepEqual(byId.get(first).target,byId.get(second).target);
}
console.log('Verified camera alignment and subject locations at all 58 stops.');
