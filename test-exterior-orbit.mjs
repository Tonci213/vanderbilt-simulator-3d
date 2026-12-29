import assert from 'node:assert/strict';
import {createTourDrive} from './public/tourDrive.js';
import {edges,inside,obstacles} from './public/geography.js';
import {exteriorShot,stopShot,setTourTrees} from './public/visitFraming.js';

const {stops}=createTourDrive({});
const lookup=id=>stops.find(s=>s.id===id);
const sharedFrontages=new Set(['usn','sgs','gate']);
const subjects={vu1:'statue',vu2:'admissions',vu8:'benson',vu16:'science',vu21:'bookstore',vu22:'studio',vu24:'westrow'};
let turns=0;
for(const stop of stops){
 const {id}=stop;
 const start=stopShot(stop);
 assert.deepEqual(exteriorShot(stop,0),start,id);
 assert.deepEqual(exteriorShot(stop,1),start,id);
 const [east,,south]=exteriorShot(stop,.5).target;
 const near=obstacles.filter(o=>o.h>1 && Math.hypot(o[0]-east,o[1]-south)<190+o.radius);
 const subject=subjects[id]||stop.place?.id||id;
 const own=new Set(near.filter(o=>o.id===subject||o.id===id||inside(o,east,south,1.45)||inside(o,start.target[0],start.target[2],1.5)));
 let prev=start,turn=0,arc=0;
 for(let i=1;i<=360;i++){
  const frame=exteriorShot(stop,i/360);
  const {x,y,z,yaw,pitch,zoom,target:[a,b,c]}=frame;
  const label=id+' at frame '+i;
  assert.ok([x,y,z,yaw,pitch,zoom,a,b,c].every(Number.isFinite),label);
  assert.ok(y>1 && zoom>0 && !edges(x,z),label);
  const sight=((a-x)*Math.sin(yaw)-(c-z)*Math.cos(yaw))*Math.cos(pitch)+(b-y)*Math.sin(pitch);
  assert.ok(Math.abs(sight-Math.hypot(a-x,b-y,c-z))<1e-7,label);
  assert.ok(!near.some(o=>o.h+1>y && inside(o,x,z,.45)),label+' crossed a wall');
  for(let t=.05;t<=.9;t+=.05){
   const hit=near.find(o=>o.h>y+t*(b-y)&&inside(o,x+t*(a-x),z+t*(c-z),.2));
   if(!hit)continue;
   assert.ok(own.has(hit),label+' hidden by '+hit.id);
   break;
  }
  const delta=Math.atan2(Math.sin(yaw-prev.yaw),Math.cos(yaw-prev.yaw));
  assert.ok(Math.abs(delta)<.05,label+' panned too fast');
  arc+=Math.abs(delta);
  turn+=delta;
  prev=frame;
 }
 if(sharedFrontages.has(id))assert.ok(arc>.5&&arc<2.5,id);
 else {assert.ok(Math.abs(Math.abs(turn)-2*Math.PI)<1e-6,id);turns++}
}

for(const [id,x,z] of [['alumni',59,-383],['vu3',9,-332],['vu4',34,-439],['vu15',-404,454],['vu22',-123.23,79.94],['bridge',373,57.6]]){
 const [a,,b]=exteriorShot(lookup(id),.5).target;
 assert.deepEqual([a,b],[x,z],id);
}
// Both renderers supply trees. Rebuilding them must invalidate a cached orbit.
const alumni=lookup('alumni');
const before=exteriorShot(alumni,.5),[east,,south]=before.target;
const tree={x:east+(before.x-east)*.75,z:south+(before.z-south)*.75};
setTourTrees([{...tree,h:42}]);
const raised=exteriorShot(alumni,.5);
assert.ok(raised.y>before.y+5);
setTourTrees([{...tree,size:42}]);
assert.deepEqual(exteriorShot(alumni,.5),raised);
setTourTrees([]);
assert.deepEqual(exteriorShot(alumni,.5),before);
console.log('Verified '+turns+' exterior orbits and '+sharedFrontages.size+' entrance arcs at 360 samples each.');
