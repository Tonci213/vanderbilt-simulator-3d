import assert from 'node:assert/strict';
import {byId,localToWorld,canAdvance,collides} from './public/geography.js';
import {stairHeight} from './public/terrain.js';
import {alumniHall} from './public/alumni.js';
import {alumniLite} from './public/alumniLite.js';

const site=byId.alumni;
const point=(u,v)=>localToWorld(site,u,v);
function trace(from,to,limit){
 const [x,z]=point(...from),[a,b]=point(...to);
 assert(canAdvance({x,z},a,b),`Blocked route from ${from} to ${to}`);
 assert(canAdvance({x:a,z:b},x,z),`Blocked return from ${to} to ${from}`);
 let prev=stairHeight(x,z),risers=0;
 const samples=Math.ceil(Math.hypot(a-x,b-z)/.04);
 for(let i=1;i<=samples;i++){
  const h=stairHeight(x+(a-x)*i/samples,z+(b-z)*i/samples);
  assert(Math.abs(h-prev)<=limit,`Unexpected height change ${h-prev} at ${from} to ${to}`);
  if(h-prev>.12)risers++;
  prev=h;
 }
 assert(Math.abs(prev-1.024)<.001,'Reached terrace height');
 return risers;
}
for(const u of [-12.55,0,12.55]){
 for(const offset of [-.48,0,.48])assert.equal(trace([u+offset,16],[u+offset,7.8],.19),6);
 if(!u)continue;
 // Step around the tables to reach the central door.
 const corner=Math.sign(u)*3.6;
 trace([u,7.8],[u,5.7],.001);
 trace([u,5.7],[corner,5.7],.001);
 trace([corner,5.7],[corner,6.45],.001);
 trace([corner,6.45],[0,6.45],.001);
 assert(collides(...point(u-Math.sign(u)*1.25,10.7),.42));
}
for(const v of [11.72,12.18,12.64])assert.equal(trace([27.45,v],[12.55,v],.004),0);
for(const v of [11.15,13.21])assert(collides(...point(20,v),.42));
const scene=[];
alumniLite(site,scene,()=>{});
for(const u of [-12.55,12.55]){
 const [x,z]=point(u,11.22);
 assert(scene.some(o=>Math.hypot(o.x-x,o.z-z)<.01&&o.H===1.024));
}
// Collect the same geometry commands that Three.js receives, without a GPU.
const dummy=()=>({rotation:{set(){}},geometry:{attributes:{uv:{count:0}}}});
const mesh=[],wedges=[];
let frame=[];
alumniHall({
 side(x,z,yaw,draw){const parent=frame;frame=[x,z,yaw];draw();frame=parent},
 box:dummy,wall:dummy,surface:dummy,col:dummy,arch:dummy,globe:dummy,plate:dummy,put:dummy,
 stairs(w,h,z,run,count,rails){if(frame[2]===0)mesh.push([...frame,w,h,z,run,count,rails])},
 faceShape(shape,m,x,y,z,d){if(!frame.length)wedges.push({shape,x,y,z,d});return dummy()}
});
assert.equal(mesh.length,3);
for(const [u,v,,w,h,z,run,count,rails] of mesh){
 assert(rails&&count===6);
 for(let j=0;j<count;j++){
  const floor=stairHeight(...point(u+w/4,v+z+run*(j+.5)/count));
  assert(Math.abs(floor-h*(1-j/count)-.015)<1e-5,'Shoe height matches limestone tread');
 }
}
const slope=wedges.find(q=>q.d===2.06);
assert(slope);
for(const pos of slope.shape.getPoints()){
 if(!pos.x&&!pos.y)continue;
 assert(Math.abs(stairHeight(...point(slope.x+pos.x+.001,slope.z+slope.d/2))-pos.y)<.001);
}
console.log('Alumni Hall: three walkable flights, two corner landings and a continuous guarded slope');
