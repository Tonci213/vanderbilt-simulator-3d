import assert from 'node:assert/strict';
import {workZones} from './public/campusWorks.js';
import {collides,obstacles,inside,walks,streets} from './public/geography.js';

for(const site of workZones){
 const hull=obstacles.find(o=>o.id===site.id);
 assert(hull&&inside(hull,site.x,site.z)&&collides(site.x,site.z),site.name);
 for(const line of [...walks,...streets])for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i];
   if(Math.min(x,u)>site.x+hull.radius+1||Math.max(x,u)<site.x-hull.radius-1||
      Math.min(z,v)>site.z+hull.radius+1||Math.max(z,v)<site.z-hull.radius-1)continue;
   const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.5));
   for(let j=0;j<=steps;j++){
     const t=j/steps;
     assert(!inside(hull,x+t*(u-x),z+t*(v-z),.75),site.name+' blocks a path');
   }
 }
}
console.log(workZones.length+' construction sites, all clear of mapped paths and streets');
