// Loops follow connected directed streets. Sampling wraps across the same point
// and tangent, including when the car at the end of a block enters the next one.
import paths from './nashvilleCircuits.json' with {type:'json'};
export const regionalCircuits=paths.map(points=>{
 let total=0;const segments=[];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[a,b]=points[i],len=Math.hypot(a-x,b-z);if(!len)continue;
  segments.push({x,z,length:len,at:total,dx:(a-x)/len,dz:(b-z)/len});total+=len
 }
 function point(d){
  d=((d%total)+total)%total;let lo=0,hi=segments.length;
  while(lo+1<hi){const m=(lo+hi)>>1;if(segments[m].at>d)hi=m;else lo=m}
  const seg=segments[lo],s=d-seg.at;return [seg.x+seg.dx*s,seg.z+seg.dz*s]
 }
 return {total,regional:true,mph:25,point,place(p){
  [p.x,p.z]=point(p.d);const [x,z]=point(p.d-1.0),[a,b]=point(p.d+1.0);
  p.yaw=Math.atan2(a-x,z-b);p.vx=Math.sin(p.yaw);p.vz=-Math.cos(p.yaw)
 }}
});
