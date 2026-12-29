// FIS 293 (N Walkway). U runs from Stevenson to Peabody, V towards VUMC.
// Campus-kernel units are metres. Use this frame for architecture, collision
// and the walking surface so a step cannot drift away from its building.
export const angle=Math.atan2(2.3,19.4),c=Math.cos(angle),s=Math.sin(angle),cx=372.9,cz=57.60;
export const bridgeXY=(u,v=0)=>[cx+c*u-s*v,cz+s*u+c*v];
export const bridgeUV=(x,z)=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s];
export const schoolFront=[122.57,-40.1];
export const magnoliaFront=[59.63,83.73,Math.PI/2+.00638];
export const columnCenters=Array.from({length:8},(_,i)=>(i-3.5)*2.62);
export const usnSteps={landing:3.52,width:7.3,run:3.2,count:10,height:1.55};
export const magnoliaSteps={landing:2.18,width:23.88,run:2.79,count:9,height:1.35};
