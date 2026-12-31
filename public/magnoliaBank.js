// At the Magnolia Circle end, the steel deck meets the upper sidewalk;
// the ground beneath it rises away from 21st Avenue. The blend outside
// the mapped landing joins the simulator's surrounding terrain.
// Street View ApG6oFz01e268gQ0PTrCaQ (36.1439274, -86.7992779), looking along the span.
import {bridgeXY,bridgeUV} from './peabodyFrame.js';
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const deckLevel=5.78;
function bank(u,v){
 const height=deckLevel*ease((u-16.8)/41.4)*(1-ease((u-63)/20));
 return height*ease((v+13)/10)*(1-ease((v-4.2)/24));
}
export function magnoliaBankHeight(x,z){
 if(x<382||x>459||z<44||z>99)return 0;
 return bank(...bridgeUV(x,z));
}
export function magnoliaBankFaces(quad){
 const us=[16.8,20,25,30,35,40,45,50,54,57,58.2,60,63,66,70,75,79,83];
 const vs=[-13,-11,-8,-5,-3,-1.7,0,1.7,4.2,8,12,17,22,26,28.2];
 const point=(u,v)=>{const [x,z]=bridgeXY(u,v);return [x,bank(u,v),z]};
 for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
  const a=us[i-1],b=us[i],c=vs[j-1],d=vs[j];
  quad([point(a,c),point(a,d),point(b,d),point(b,c)])
 }
}
