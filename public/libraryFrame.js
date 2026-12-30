import {cores} from './campusData.js';

// Campus Viewer building 20, in metres from the library core. The reading
// room faces +v. The rear stacks are already in the background layer.
// Across each bay, average the small survey skew of the parallel edges.
const {w,d}=cores.library;
export function libraryFrame(width=w,depth=d){
 const sx=width/w,sz=depth/d;
 const span=(left,right,rear,face)=>({
  x:(left+right)*sx/2,z:(rear+face)*sz/2,
  w:(right-left)*sx,d:(face-rear)*sz,front:face*sz
 });
 return {
  hall:span(-26.84,26.84,-d/2,17.30),
  bays:[span(-17.92,-11.2,17.30,18.23),span(8.81,18.17,17.30,18.18)],
  towers:[span(-26.84,-17.92,7.8,23.30),span(18.17,26.84,7.8,22.99)]
 }
}

// The brick walk terminates at the main entrance. The paved approaches
// flank it beneath the two stair towers. Measurements for these side
// entries are gameplay estimates, not an architectural survey.
// https://admissions.vanderbilt.edu/insidedores/2012/09/central-library-shenanigans/central-library/
export const libraryEntries=libraryFrame().towers.map(({x,front})=>({
 x:x+Math.sign(x)*2.08,z:front,landing:1.58,run:1.63,count:5,
 width:2.58,top:.8,rail:1.12,reader:.76
}));

// In metric coordinates, +v points out to the lawn. The same toeholds,
// level extensions and sloping handrails appear in both renderers.
export function libraryRails(entry,line){
 const {x,z,landing,rail,top,count,run}=entry;
 const edge=z+landing;
 for(const side of [-1,1]){
  const u=x+side*rail;
  const segment=(v0,y0,v1,y1,r)=>line([u,y0,v0],[u,y1,v1],r);
  for(const h of [.58,.94]){
   segment(z+.08,top+h,edge,top+h,.031);
   segment(edge,top+h,edge+run,h,.031);
   segment(edge+run,h,edge+run+.22,h,.031)
  }
  for(const v of [z+.18,edge-.76,edge])segment(v,top,v,top+.94,.041);
  for(let i=1;i<=count;i++){
   const v=edge+i*run/count,b=top*(1-i/count);
   segment(v,b,v,b+.94,i===count?.041:.021)
  }
  segment(edge+run+.22,.58,edge+run+.22,.94,.031)
 }
}
