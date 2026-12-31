// West End frontage of the Old Gym parking court. The west wall bends at
// the end of the bay row. Vanderbilt FIS Site Amenities 691 and 5833.
// West End / Admissions drive panoramas TuSnZZ-IDGJXjJfD-DVx2A, 3hsBIMS-EcshbRDHWS0zlw.
export const oldGymBoundary={id:'oldGymGate',x:-43.25,z:-467.11,a:Math.PI+.54,w:35,d:1,h:3.35};
// Separate world positions for pedestrians, vehicles and fixtures. The gate
// panorama was taken in the roadway, several metres from the sidewalk.
export const oldGymArrival=[-37.5,-449.4];
export const oldGymVehicleStop=[-41.8,-464.8];
export const admissionsSign={x:-46.1,z:-458.48,a:2.37,w:1.04,d:.09,h:1.51};
export const oldGymLamps=[[-33.46,-429.1],[-14.45,-480.77]];
export const courtFront=[[-51.5,-463.85],[-125.95,-418.01],[-124.8,-414.26],[-119.04,-412.87]];
// FIS wall 691 and fence 6069 round the two corners to the entrance.
const returns=[
 [[-47.56,-461.48],[-47.48,-462.9],[-48.35,-463.91],[-49.63,-464.22],[-50.7,-464.1],courtFront[0]],
 [[-34.98,-470.45],[-35.43,-471.51],[-35.46,-472.42],[-35.06,-473.47],[-34.41,-474.42]]
];
export const gatePiers=returns.map(line=>line[0]);
function panels(points,turn=false){
 return points.slice(1).map((end,i)=>{
  const start=points[i],[x,z]=start,dx=end[0]-x,dz=end[1]-z;
  return {start,end,turn,x:x+dx/2,z:z+dz/2,w:Math.hypot(dx,dz),d:turn?.16:.27,a:-Math.atan2(dz,dx),h:turn?1.75:1.48};
 });
}
export const courtFences=[...panels(courtFront),...returns.flatMap(line=>panels(line,true))];
export function parkingEnclosure(segment,lite=false){
 for(const [x,z] of gatePiers){
  segment('#925644',[x-.33,1.12,z],[x+.33,1.12,z],2.24,.66);
  segment('#baaa92',[x-.38,2.30,z],[x+.38,2.30,z],.12,.76);
 }
 for(const f of courtFences){
  const {start,end}=f;
  const pos=(t,y)=>[start[0]+(end[0]-start[0])*t,y,start[1]+(end[1]-start[1])*t];
  const color='#393b38',bays=Math.ceil(f.w/4.85);
  for(let n=0;n<bays;n++){
   const a=n/bays,b=(n+1)/bays;
   if(f.turn){
    for(const h of [.16,1.47,1.65])segment(color,pos(a,h),pos(b,h),.047,.052);
    const count=Math.ceil(f.w/(lite?.26:.14));
    for(let j=0;j<count;j++){
     const [x,y,z]=pos(j/count,.91);
     segment(color,[x-.02,y,z],[x+.02,y,z],1.67,.04);
    }
    continue;
   }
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
