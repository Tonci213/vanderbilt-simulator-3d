// West End frontage of the Old Gym parking court. The west wall bends at
// the end of the bay row. Vanderbilt FIS Site Amenities 691 and 5833.
// West End / Admissions drive panoramas TuSnZZ-IDGJXjJfD-DVx2A, 3hsBIMS-EcshbRDHWS0zlw.
export const oldGymBoundary={id:'oldGymGate',x:-43.25,z:-467.11,a:Math.PI+.54,w:35,d:1,h:3.35};
const along=(u,v)=>[oldGymBoundary.x+Math.cos(oldGymBoundary.a)*u+Math.sin(oldGymBoundary.a)*v,
 oldGymBoundary.z-Math.sin(oldGymBoundary.a)*u+Math.cos(oldGymBoundary.a)*v];
export const courtFront=[along(17.5,0),[-125.95,-418.01],[-124.8,-414.26],[-119.04,-412.87]];
export const courtFences=courtFront.slice(1).map(([x,z],i)=>{
 const [a,b]=courtFront[i],dx=x-a,dz=z-b;
 return {x:(a+x)/2,z:(b+z)/2,w:Math.hypot(dx,dz),d:.27,a:-Math.atan2(dz,dx),h:1.48};
});
export function parkingEnclosure(segment,lite=false){
 for(const [i,f] of courtFences.entries()){
  const start=courtFront[i],end=courtFront[i+1];
  const pos=(t,y)=>[start[0]+(end[0]-start[0])*t,y,start[1]+(end[1]-start[1])*t];
  const color='#393b38',bays=Math.ceil(f.w/4.85);
  for(let n=0;n<bays;n++){
   const a=n/bays,b=(n+1)/bays;
   segment('#935c48',pos(a,.22),pos(b,.22),.44,.32);
   segment('#baa88c',pos(a,.46),pos(b,.46),.071,.38);
   for(const h of [.58,1.39])segment(color,pos(a,h),pos(b,h),.05,.055);
   const post=(t,h,size,col,base=0)=>{const x=pos(t,base+h/2);segment(col,[x[0]-.5*size,x[1],x[2]],[x[0]+.5*size,x[1],x[2]],h,size)};
   post(a,1.56,.37,'#975e49');post(a,.09,.41,'#c5b298',1.56);
   const bars=Math.ceil(f.w/bays/(lite?.32:.165));
   for(let j=1;j<bars;j++)post(a+(b-a)*j/bars,1.00,.034,color,.46);
  }
 }
}
