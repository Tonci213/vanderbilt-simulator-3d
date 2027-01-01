import {nursingPoint,nursingGrade,nursingSteps,lawnBaseFaces} from './public/nursingWalk.js';
import {ridingSurface} from './public/bikeSafety.js';
import assert from 'node:assert/strict';
import {architecturalY,lawnDatum} from './public/lawnRelief.js';
import {byId,localToWorld,canAdvance} from './public/geography.js';
import {portal} from './public/doors.js';
import {stairHeight} from './public/terrain.js';
import {libraryEntries} from './public/libraryFrame.js';

const p=byId.library;
// The roof and upper floors remain level on the shared elevated terrace;
// real lower approach elevations may differ and foundations meet the grade.
const anchor=lawnDatum(p.x,p.z);assert(Math.abs(anchor-8.3)<.001);
for(let u=-30;u<=30;u+=2)for(let v=-26;v<=95;v+=1){
 const [x,z]=localToWorld(p,u,v);
 for(const y of [3.7,19])assert(Math.abs(architecturalY(x,y,z,anchor)+lawnDatum(x,z)-(y+anchor))<1e-7,`horizontal upper floor ${u},${v}`);
 assert.equal(architecturalY(x,0,z,anchor),0);
}
const door=portal(p),walker={x:p.spawn[0],z:p.spawn[1],mode:'walk'};
const start=[walker.x,walker.z];
for(let i=1;i<=100;i++){
 const [x,z]=start.map((a,j)=>a+(door.spot[j]-a)*i/100);
 assert(Math.abs(lawnDatum(x,z)-anchor)<1e-7,'main path is flat at the upper level');
 assert(canAdvance(walker,x,z,.48),'walk to the main entrance');
 walker.x=x;walker.z=z;
}
assert(stairHeight(door.x,door.z)>.6,'real entry stair retained');
for(const e of libraryEntries){
 const [x,z]=localToWorld(p,e.x,e.z+e.landing+.1);
 assert(Number.isFinite(lawnDatum(x,z)));assert(stairHeight(x,z)>.5,'side entrance stairs retained');
}
// Transition away from the library does not introduce a cliff.
for(let u=-80;u<=80;u+=2)for(let v=95;v<=145;v+=2){
 const a=localToWorld(p,u,v),b=localToWorld(p,u,v+1);
 assert(Math.abs(lawnDatum(...a)-lawnDatum(...b))<.5,'smooth lawn transition');
}
assert(lawnDatum(120,-200)>0,'unrelated lawn relief retained');
console.log('Central Library level terrace, main and side entry stairs, collision, and surrounding transition verified.');

// Actual screenshot: the upper fence and courtyard approach are one surface,
// not a 6–8 metre mound beside a zero-datum building.
const h=(u,v)=>{const p=nursingPoint(u,v);return lawnDatum(...p)+nursingGrade(...p)};
for(let u=285;u<=295;u+=.25)for(let v=-20;v<=0;v+=.25){assert(Math.abs(h(u,v)-8.3)<.05);assert(Math.abs(h(u+.1,v)-h(u,v))<.025);assert(Math.abs(h(u,v+.1)-h(u,v))<.025)}
const stair=nursingPoint(299,0);assert(nursingSteps(...stair));assert(!ridingSurface({mode:'bike'},...stair));
let faces=0;lawnBaseFaces(quad=>{assert(quad.flat().every(Number.isFinite));faces++});assert(faces>1000);
console.log('Library-Nursing shared grade, upper fence, surveyed stairs, and cycle safety verified.');
