import assert from 'node:assert/strict';
import {pitches,track,lawnOutline,lawnTrees,keepOpen,groundPolygons,fieldProps,groundsFaces,courts} from './public/grounds21.js';
import {byId,collides,inside,obstacles,paved,canAdvance,localToWorld} from './public/geography.js';
import {stairHeight} from './public/terrain.js';
import {plantGardens} from './public/streetscape.js';
import {gardenBeds} from './public/pavements.js';

const ringArea=r=>Math.abs(r.reduce((sum,[x,z],i)=>sum+x*r[(i+1)%r.length][1]-z*r[(i+1)%r.length][0],0))/2;
assert(ringArea(lawnOutline)>5000);
for(const p of lawnOutline)assert(keepOpen(...p));
for(const [x,z,h] of lawnTrees){
 assert(Math.hypot(x-9,z+332)>19);
 assert(h>10);
}
function clear(x,z){
 if(x>230)return;
 for(let i=0;i<8;i++){
  const u=x+.4*Math.cos(i*Math.PI/4),v=z+.4*Math.sin(i*Math.PI/4);
  assert(!paved(u,v)&&!collides(u,v,.22)&&!stairHeight(u,v),`Path or stair at ${x},${z}`);
 }
}
plantGardens(clear,clear);
gardenBeds(r=>r.forEach(p=>clear(...p)));
for(const side of [-1,1]){
 clear(...localToWorld(byId.alumni,side*8.55,15.53));
 for(const u of [17.43,18.64,19.85])clear(...localToWorld(byId.alumni,side*u,17.55));
}
const [soccer,east,west]=pitches,rec=byId.rec;
assert(track.x<rec.x&&soccer.z<rec.z&&east.z>rec.z&&west.z>rec.z&&west.x<east.x);
assert(courts.length===12);
for(const f of [...pitches,...courts]){
 for(const u of [-.5,-.25,0,.25,.5])for(const v of [-.5,-.25,0,.25,.5]){
  const p=f.point((f.width||10.97)*u,(f.length||23.77)*v);
  assert(keepOpen(...p)&&!paved(...p),String(p));
  if(f.id&&Math.abs(u)<.5&&Math.abs(v)<.5)assert(!collides(...p));
 }
}
const [x,z]=rec.spawn;
assert(z>soccer.z+soccer.length/2&&!collides(x,z,.5));
assert(canAdvance({x,z},...rec.door,.45));
const blocks=obstacles.filter(o=>o.id==='recFixtures');
for(const {x,z,floor} of fieldProps){
 if(!floor)continue;
 assert(blocks.some(o=>inside(o,x,z)));
 assert(!paved(x,z),`Fixture on pavement ${x},${z}`);
 assert(!obstacles.some(o=>o.id!=='recFixtures'&&inside(o,x,z,.13)));
}
let polygons=0,faces=0;
groundPolygons((r,color,hole)=>{
 for(const p of [r,hole].filter(Boolean))assert(p.flat().every(Number.isFinite));
 polygons++;
});
groundsFaces(r=>{assert(r.flat().every(Number.isFinite));faces++});
assert(faces>200&&polygons>160);
console.log('Alumni Lawn, Rec approach, outdoor track, three pitches, 12 tennis courts, planting clearance and both renderers passed.');
