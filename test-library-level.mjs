import assert from 'node:assert/strict';
import {architecturalY,lawnDatum} from './public/lawnRelief.js';
import {byId,localToWorld,canAdvance} from './public/geography.js';
import {portal} from './public/doors.js';
import {stairHeight} from './public/terrain.js';
import {libraryEntries} from './public/libraryFrame.js';

const p=byId.library;
// The full building, including its frontage towers and player-facing lawn,
// rests on the same zero datum. Architectural points are not bent into it.
for(let u=-30;u<=30;u+=2)for(let v=-26;v<=95;v+=1){
 const [x,z]=localToWorld(p,u,v);
 assert(Math.abs(lawnDatum(x,z))<1e-7,`terrace level at ${u},${v}`);
 for(const y of [0,.8,3.7,19])assert(Math.abs(architecturalY(x,y,z,lawnDatum(p.x,p.z))-y)<1e-7);
}
const door=portal(p),walker={x:p.spawn[0],z:p.spawn[1],mode:'walk'};
const start=[walker.x,walker.z];
for(let i=1;i<=100;i++){
 const [x,z]=start.map((a,j)=>a+(door.spot[j]-a)*i/100);
 assert(Math.abs(lawnDatum(x,z))<1e-7,'main path must not climb the artificial lawn');
 assert(canAdvance(walker,x,z,.48),'walk to the main entrance');
 walker.x=x;walker.z=z;
}
assert(stairHeight(door.x,door.z)>.6,'real entry stair retained');
for(const e of libraryEntries){
 const [x,z]=localToWorld(p,e.x,e.z+e.landing+.1);
 assert(lawnDatum(x,z)<1e-7);assert(stairHeight(x,z)>.5,'side entrance stairs retained');
}
// Transition away from the library does not introduce a cliff.
for(let u=-80;u<=80;u+=2)for(let v=95;v<=145;v+=2){
 const a=localToWorld(p,u,v),b=localToWorld(p,u,v+1);
 assert(Math.abs(lawnDatum(...a)-lawnDatum(...b))<.5,'smooth lawn transition');
}
assert(lawnDatum(120,-200)>0,'unrelated lawn relief retained');
console.log('Central Library level terrace, main and side entry stairs, collision, and surrounding transition verified.');
