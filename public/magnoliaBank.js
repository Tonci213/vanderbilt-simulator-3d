// Local heights relative to the simulator's road datum. FIS supplies the plan.
// The March 2026 bridge panorama looks down into the court, across to FIS 161.
import {bridgeXY,bridgeUV} from './peabodyFrame.js';
export const deckLevel=5.78;
export const playCourtLevel=2.65;
const clamp=t=>Math.min(1,Math.max(0,t));
const ramp=(x,a,b)=>clamp((x-a)/(b-a));
function bank(u,v){
 // Magnolia Circle's west curb is near u=70, Edgehill's south curb near v=-6.
 // Confine the raised surfaces to their parcel. Continue the upper walk south
 // to grade beside the building, keeping its front doors and the drive clear.
 const north=ramp(v,-6,-3),east=1-ramp(u,65.5,69);
 const landing=deckLevel*ramp(u,50,58.2)*(1-ramp(v,3,58));
 const garden=playCourtLevel*ramp(u,18,30)*(1-ramp(v,42,46));
 const abutment=deckLevel*ramp(u,18,48)*(1-ramp(v,3,12));
 return north*east*Math.max(landing,garden,abutment);
}
export function magnoliaBankHeight(x,z){
 if(x<380||x>446||z<49||z>126)return 0;
 return bank(...bridgeUV(x,z));
}
export function magnoliaBankFaces(quad){
 const us=[18,21,24,27,30,31,36,42,48,50,52,54,56,58.2,62,65.5,67,68,69];
 const vs=[-6,-4.5,-3,-1.7,0,1.7,3,5,7,9,12,13.1,17,22,26,30.5,34,38,42,44,46,50,54,58];
 const point=(u,v)=>{const [x,z]=bridgeXY(u,v);return [x,bank(u,v),z]};
 for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
  const a=us[i-1],b=us[i],c=vs[j-1],d=vs[j];
  const pts=[point(a,c),point(a,d),point(b,d),point(b,c)];
  if(pts.some(p=>p[1]>.001))quad(pts);
 }
}
