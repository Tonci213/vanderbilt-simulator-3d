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
