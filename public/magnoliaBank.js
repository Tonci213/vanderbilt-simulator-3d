// March 2026 panorama va7Ka_dykf6U7kf3dlmVwQ: parked cars are level with
// the Magnolia sidewalk. The grade difference belongs at the 21st Ave crossing.
import {bridgeXY,bridgeUV,c,s,cx,cz} from './peabodyFrame.js';
export const deckLevel=5.78;
const courtLevel=deckLevel-.56;
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
// A shared district datum carries surfacing, wheels, feet and buildings.
// The small terrace inside the fence is flat. Grades are visual estimates.
export function magnoliaLevel(u,v){
 if(u<=16||u>=293||v<=-130||v>=229)return 0;
 const road=deckLevel*smooth(16,82,u);
 const landing=deckLevel*smooth(16,58.2,u);
 const yard=courtLevel*smooth(16,31,u)+(deckLevel-courtLevel)*smooth(54,65,u);
 const court=smooth(4,13,v)*(1-smooth(42,56,v));
 const frontage=smooth(-20,-3.2,v);
 const grade=mix(road,mix(landing,yard,court),frontage);
 return grade*(1-smooth(164,293,u))*smooth(-130,-45,v)*(1-smooth(128,229,v));
}
export function magnoliaDatum(x,z){
 if(x<360||x>681||z< -71||z>320)return 0;
 return magnoliaLevel(...bridgeUV(x,z));
}
export const magnoliaShader=`
float magnoliaDatum(vec2 p){
 if(p.x<360.0||p.x>681.0||p.y< -71.0||p.y>320.0)return 0.0;
 vec2 d=p-vec2(${cx},${cz});
 float u=dot(d,vec2(${c},${s})),v=dot(d,vec2(-${s},${c}));
 if(u<=16.0||u>=293.0||v<=-130.0||v>=229.0)return 0.0;
 float road=${deckLevel}*smoothstep(16.0,82.0,u);
 float landing=${deckLevel}*smoothstep(16.0,58.2,u);
 float yard=${courtLevel}*smoothstep(16.0,31.0,u)+${deckLevel-courtLevel}*smoothstep(54.0,65.0,u);
 float court=smoothstep(4.0,13.0,v)*(1.0-smoothstep(42.0,56.0,v));
 return mix(road,mix(landing,yard,court),smoothstep(-20.0,-3.2,v))*
  (1.0-smoothstep(164.0,293.0,u))*smoothstep(-130.0,-45.0,v)*(1.0-smoothstep(128.0,229.0,v));
}`;
export function magnoliaBaseFaces(quad){
 const us=[16,18,21,24,27,29,31,35,40,45,50,54,56,58.2,60,63,65,70,76,82,108,145,164,177,192,207,222,237,252,267,282,293];
 const vs=[-130,-118,-105,-92,-80,-68,-55,-45,-28,-20,-16,-12,-8,-5,-3.2,0,4,5,6,7,8,9,10,11,12,13,23,34,42,43.5,45,46.5,48,50,52,53.5,55,56,79,106,128,143,158,173,188,203,218,229];
 const point=(u,v)=>{const [x,z]=bridgeXY(u,v);return [x,0,z]};
 for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
  const a=us[i-1],b=us[i],d=vs[j-1],e=vs[j];
  quad([point(a,d),point(a,e),point(b,e),point(b,d)]);
 }
}
