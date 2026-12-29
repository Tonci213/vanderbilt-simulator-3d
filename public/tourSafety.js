// Physical clearance includes a walking person's shoulders and both bumpers.
// The route samples are measured along the road, including the inside of a bend.
import {floorOf} from './bridge.js';
const {abs,max,min,sin,cos,hypot,sqrt}=Math;
export const halfWidth=1.21,halfLength=2.44;
export function gap(p,x,z,face){
 const a=cos(face),b=sin(face),dx=p.x-x,dz=p.z-z;
 return max(abs(dx*a+dz*b)-halfWidth,abs(dx*b-dz*a)-halfLength)
}
const walker=p=>!p.family&&!p.partner&&floorOf(p)<1;
export function intrusion(s,x,z,face,people){
 for(const p of people||[]){
  if(abs(p.x-x)>3||abs(p.z-z)>3||!walker(p))continue;
  const next=gap(p,x,z,face);
  if(next<0&&(!s||next<gap(p,s.x,s.z,s.face)-.000001))return p
 }
}
// A blocked corner needs a slightly wider berth than the straight approaches.
export function holdFor(s,p){
 s.tourYield=true;
 s.tourPass={p,x:s.x,z:s.z,ux:sin(s.face),uz:-cos(s.face),corner:true}
}
export function speedFor(s,people,speed,wanted,route,position=0,sign=1){
 s.tourYield=false;s.tourPass=null;
 const watch=s.tourWatch??=new Map();
 watch.clear();
 if(!people?.length||!wanted)return wanted;
 const reach=max(9.8,5.2+speed*.65+speed*speed/11);
 const end=route?min(route.length-position+2.55,reach):reach;
 const near=people.filter(p=>abs(p.x-s.x)<reach+2&&abs(p.z-s.z)<reach+2&&walker(p));
 if(!near.length)return wanted;
 let x=s.x,z=s.z,limit=wanted;
 const ahead=route?route.angle(position,1):s.face;
 let ux=sin(ahead)*sign,uz=-cos(ahead)*sign;
 for(let d=0;d<end;){
  let step=min(1.6,end-d);
  if(route&&position+d<route.length-.001){
   step=min(step,route.length-position-d);
   const [a,b]=route.sample(position+d+step),len=hypot(a-x,b-z);
   if(len>.001){ux=(a-x)/len;uz=(b-z)/len}
  }
  for(const p of near){
   const dx=p.x-x,dz=p.z-z;
   const along=dx*ux+dz*uz;
   if(along<-.08||along>step+.08)continue;
   const at=d+along,across=dx*(-uz)+dz*ux;
   // Look for walkers crossing the route before they reach the path.
   const lateral=p.speed?(sin(p.yaw)*(-uz)-cos(p.yaw)*ux)*p.speed:0;
   const projected=across+lateral*min(1.4,max(0,at-2.6)/max(1.5,speed));
   if(abs(across)>1.5&&abs(projected)>1.45&&projected*across>0)continue;
   // The closest person limits speed. Let the rest of a walking group
   // notice the same bend in advance, before the first person has cleared it.
   if(at<min(15,9+speed*.5)&&abs(across)<1.8&&!watch.has(p))watch.set(p,{p,x,z,ux,uz});
   const cap=sqrt(10*max(0,at-3.38));
   if(cap<limit){
    limit=cap;
    s.tourPass={p,x,z,ux,uz};
    s.tourYield=true
   }
  }
  if(!limit)break;
  x+=ux*step;z+=uz*step;d+=step
 }
 return limit
}
