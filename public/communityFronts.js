// The four sites already have Campus Viewer polygons. Fit the public approach
// to an edge of that same polygon, using the paths to select the entrance.
// Edge numbers and proportions are model choices, not surveyed door locations.
import {background} from './campusData.js';

const entries={
 zerfoss:[18],          // north, Stevenson Center Lane
 bcm:[8],               // south, Vanderbilt Place
 schulman:[11],         // recessed bay on the northwest side
 clinic:[35,.31]        // east, opposite the garage on Medical Center Drive
};
export function communityFront(id,num,name){
 const {rings:[ring],h}=background.find(b=>b.num===num);
 const winding=Math.sign(ring.reduce((a,[x,z],i)=>a+x*ring[(i+1)%ring.length][1]-z*ring[(i+1)%ring.length][0],0));
 function edge(i,f=.5){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const len=Math.hypot(u-x,v-z);
  return {x:x+(u-x)*f,z:z+(v-z)*f,nx:winding*(v-z)/len,nz:winding*(x-u)/len,len}
 }
 const front=edge(...entries[id]);
 return {...front,name,id,edge,h,height:3.56,width:Math.min(2.8,front.len*.88)}
}
