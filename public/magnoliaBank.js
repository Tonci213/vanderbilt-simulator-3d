// The upper sidewalk east of the Peabody span is a continuous level plaza.
// Keep the 21st Avenue underpass below the bridge and do not raise the
// existing One Magnolia Circle building. The upper playground and its
// fence share the same datum as the adjoining walk.
import {bridgeXY,bridgeUV} from './peabodyFrame.js';
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const deckLevel=5.78;
export const playCourtLevel=deckLevel;
function bank(u,v){
 // Retain the east abutment, then blend across a broad, flat landing
 // rather than dropping the walker off a narrow artificial hill.
 const arrival=deckLevel*ease((u-16.8)/23.2)*(1-ease((u-78)/24));
 const approach=arrival*ease((v+14)/10)*(1-ease((v-31)/15));
 // A full level terrace under the actual playground fence and paving.
 const court=playCourtLevel*ease((u-24)/7)*(1-ease((u-56)/10))*ease((v-6)/6)*(1-ease((v-31)/15));
 return Math.max(approach,court);
}
export function magnoliaBankHeight(x,z){
 if(x<382||x>480||z<40||z>119)return 0;
 return bank(...bridgeUV(x,z));
}
export function magnoliaBankFaces(quad){
 const us=[16.8,20,24,25,30,31,35,40,45,50,54,56,57,58.2,60,63,66,70,75,78,82,86,90,94,98,102];
 const vs=[-14,-11,-8,-5,-4,-3,-1.7,0,1.7,4.2,7,8,11,12,13.1,17,22,26,28.2,30.5,31,34,38,42,46];
 const point=(u,v)=>{const [x,z]=bridgeXY(u,v);return [x,bank(u,v),z]};
 for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
  const a=us[i-1],b=us[i],c=vs[j-1],d=vs[j];
  quad([point(a,c),point(a,d),point(b,d),point(b,c)])
 }
}
