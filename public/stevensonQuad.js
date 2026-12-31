import {wingDatum,lawnDatum} from './lawnRelief.js';
import {nursingGrade} from './nursingWalk.js';
// Geometry in the long axis of the Math wing. FIS SC1–SC7 supplies the plan;
// the 2022 Davidson County building returns separate the overlapping roofs.
// HGA's Chemistry section places the upper lab over the lecture halls, with
// its supports to either side. The library courtyard is open at this level.
// https://hga.com/projects/vanderbilt-university-chemistry-building/
// https://cdn.library.vanderbilt.edu/wp-content/uploads/2023/08/science_tn_2018.pdf
const c=1/Math.hypot(1,.102),s=.102*c;
export const sciencePoint=(u,v)=>[197.2+c*u-s*v,-97.2+s*u+c*v];
function rect(u,v,e,n){
 return [[sciencePoint(u,v),sciencePoint(u,n),sciencePoint(e,n),sciencePoint(e,v)]];
}
// Lower brick wings flank the public east-west opening; the upper storeys
// cross it. March 2026, pano pcgaan56Nab8YUHNn3VMyw, facing 279 degrees.
export const biologySoffit=9.30; // metres above the common road datum
const biologyLower=[[[[257.9,-81.5],[255.9,-61.12],[272.01,-58.57],[274.1,-79.9]]],[[[252.3,-24.3],[268.5,-22.7],[269.0,-28.4],[270.3,-28.2],[270.2,-27.1],[273.5,-26.8],[274.1,-32.8],[270.8,-33.1],[270.6,-31.9],[269.4,-32.0],[271.09,-49.2],[254.99,-51.75]]]];
export function scienceWings(record){
 if(record.key!=='stevenson')return [record];
 const wing=(rings,h,base=0)=>({...record,rings,h,base,scienceShell:true,hip:undefined,plant:undefined});
 switch(record.num){
  case 'SC1':{
   // The north facade is recessed behind a rhythm of exposed concrete piers.
   const wings=[wing(rect(.2,3.45,52.5,16.15),11.38),wing(rect(.1,.05,52.8,16.3),8.68,3.65),
    wing(rect(.1,.05,52.8,16.3),11.5,11.17),
    wing(rect(52.5,10.2,65.4,17.0),11.3)];
   for(let u=.65;u<53;u+=5.75)wings.push(wing(rect(u,.35,u+.46,.91),3.65));
   return wings;
  }
  case 'SC2':return [...biologyLower.map(rings=>({...wing(rings,biologySoffit-wingDatum(rings[0])),passageBase:true})),
   wing(record.rings,24.8,biologySoffit-wingDatum(record.rings[0])),wing(rect(66,25.2,74.8,62.6),29.0,24.75)];
  case 'SC3':return []; // The circulation terrace is the roof of the library.
  case 'SC4':return [wing(record.rings,5.35)];
  case 'SC5':return [wing(record.rings,28.85)];
  case 'SC7':return [
   wing(record.rings,24.2),wing(rect(-3.45,27,33.5,59.15),31.25,7.4),
   wing(rect(-2.3,27.75,31.8,49.5),36.45,31.22),wing(rect(25.5,28.15,31.65,55.8),42.75,31.22),
   wing(rect(-3.16,28.2,-2.47,29.05),7.4),wing(rect(-3.16,42.3,-2.47,43.15),7.4),
   wing(rect(-3.16,56.8,-2.47,57.65),7.4)];
  default:return [record];
 }
}

// North elevation, checked from the public walk (3qfvcsn42gJEUFrWGjQ88g).
// Brick spandrels, a continuous band of glazing, exposed concrete bays,
// and the setback on the top floor flank the pedestrian arcade below.
export function mathFront(beam){
 const axis=279*Math.PI/180,dx=Math.sin(axis),dz=-Math.cos(axis);
 const gallery=(d,l,y,absolute=false)=>{
  const x=277.24+dx*d-dz*l,z=-53.59+dz*d+dx*l;
  return [x,absolute?y-lawnDatum(x,z):y+nursingGrade(x,z),z];
 };
 // Set the opening in a common elevation datum. The camera stands on the
 // raised court, several metres above the surrounding building's foundation.
 beam('#b6afa4',gallery(6.4,-.6,biologySoffit,true),gallery(22.28,-.6,biologySoffit,true),.18,9.35);
 beam('#b4aca2',gallery(6.20,-5.34,biologySoffit+.39,true),gallery(6.20,4.12,biologySoffit+.39,true),.86,.25);
 for(let i=0;i<8;i++){
  const d=6.4+i*1.99;
  beam('#a79b8a',gallery(d,-.6,.043),gallery(d+2,-.6,.043),.074,2.05);
  for(const l of [-3.44,2.28])beam('#8e8c83',gallery(d,l,.031),gallery(d+2,l,.031),.061,3.57);
 }
 const point=(u,v,y)=>{const [x,z]=sciencePoint(u,v);return [x,y,z]};
 const span=(color,l,r,v,y,h,d)=>beam(color,point(l,v,y),point(r,v,y),h,d);
 const brick='#926356',stone='#b6b3a5',frame='#4a4a46',glass='#536a73';
 const end=52.8,bay=5.75;
 span(brick,.12,end,.016,4.20,1.08,.15);
 span(frame,.12,end,-.034,5.47,1.44,.14);
 span(brick,.12,end,.016,7.38,2.32,.15);
 for(const y of [3.60,4.74,6.23,8.62,11.29])
  span(stone,.05,end,-.065,y,.19,.24);
 for(let a=.42;a<end-.32;a+=bay){
  const right=Math.min(end-.12,a+bay);
  span(stone,a-.14,a+.14,-.105,6.15,5,.28);
  span(stone,a-.18,a+.18,.29,9.94,2.61,.56);
  const width=(right-a)/4;
  for(let k=0;k<4;k++){
   const l=a+k*width+.16,r=a+(k+1)*width-.055;
   if(r>l)span(glass,l,r,-.126,5.47,1.23,.045);
  }
 }
 const mid=19.2;
 span('#424a48',mid-2.15,mid+2.15,3.35,1.48,2.96,.13);
 for(let i=0;i<4;i++)span(glass,mid-2+.99*i,mid-1.07+.99*i,3.265,1.47,2.56,.047);
 // Wrought-iron fence 14184 follows the ramp beside the north approach.
 const a=[207.6,-96.4],d=[206.3,-107.6];
 const along=(f,h)=>[a[0]+f*(d[0]-a[0]),h,a[1]+f*(d[1]-a[1])];
 for(const h of [.17,.88])beam('#373c37',along(0,h),along(1,h),.052,.055);
 for(let k=0;k<=46;k++){
  const p=along(k/46,.46);
  beam('#393c36',[p[0]-.024,p[1],p[2]],[p[0]+.024,p[1],p[2]],.92,.044);
 }
}
