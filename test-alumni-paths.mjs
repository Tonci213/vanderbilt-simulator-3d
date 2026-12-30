import assert from 'node:assert/strict';
import {byId,localToWorld,canAdvance,collides} from './public/geography.js';
import {alumniApproach,alumniTurns,stairHeight} from './public/terrain.js';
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
const {edge,x:wing,land,rampWidth,run}=alumniApproach;
for(const offset of [-.48,0,.48])assert.equal(trace([offset,16],[offset,7.8],.19),6);
for(const {s,outside,mid,end} of alumniTurns){
 for(const offset of [-.32,0,.32])assert.equal(trace([outside+s*(run+1),mid+offset],[s*wing,mid+offset],.19),6);
 trace([s*wing,mid],[s*wing,5.7],.02);
 trace([s*wing,5.7],[s*3.6,5.7],.001);
 trace([s*3.6,5.7],[s*3.6,6.45],.001);
 trace([s*3.6,6.45],[0,6.45],.001);
 assert(collides(...point(s*wing,end),.42));
}
const rampEnd=edge+land;
for(const offset of [-.46,0,.46]){
 const v=rampEnd-rampWidth/2+offset;
 assert.equal(trace([27.45,v],[wing,v],.004),0);
}
for(const v of [rampEnd-rampWidth,rampEnd])assert(collides(...point(20,v),.42));
const scene=[];
alumniLite(site,scene,()=>{});
for(const {s,end} of alumniTurns){
 const [x,z]=point(s*wing,(edge+end)/2);
 assert(scene.some(o=>Math.hypot(o.x-x,o.z-z)<.01&&o.H===1.024));
}
// Collect the same geometry commands that Three.js receives, without a GPU.
const dummy=()=>({rotation:{set(){}},geometry:{attributes:{uv:{count:0}}}});
const mesh=[],wedges=[];
let frame=[];
alumniHall({
 side(x,z,yaw,draw){const parent=frame;frame=[x,z,yaw];draw();frame=parent},
 box:dummy,wall:dummy,surface:dummy,col:dummy,arch:dummy,globe:dummy,plate:dummy,put:dummy,
 stairs(w,h,z,run,count,rails){
  const central=frame[0]===0&&frame[1]===edge;
  const lateral=alumniTurns.some(t=>frame[0]===t.outside&&frame[1]===t.mid);
  if(central||lateral)mesh.push([...frame,w,h,z,run,count,rails])
 },
 faceShape(shape,m,x,y,z,d){if(!frame.length)wedges.push({shape,x,y,z,d});return dummy()}
});
assert.equal(mesh.length,3);
for(const [u,v,yaw,w,h,z,run,count,rails] of mesh){
 assert(rails&&count===6);
 for(let j=0;j<count;j++){
  const along=z+run*(j+.5)/count;
  const floor=stairHeight(...point(u+w/4*Math.cos(yaw)+along*Math.sin(yaw),v-w/4*Math.sin(yaw)+along*Math.cos(yaw)));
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
