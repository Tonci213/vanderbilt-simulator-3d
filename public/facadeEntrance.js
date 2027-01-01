import {distanceFrom,walks,streets,collides} from './geography.js';
import {communityStops} from './communityStops.js';

// The same wall bay supplies the painted exterior and the playable reader.
// Do not invent a doorway through a party wall, road, or inaccessible recess.
export function pickStreetDoor(b,entry=null){
 if(b.num==='131'||b.base||b.works||b.undercroft||b.key||b.h<3)return;
 const ring=b.rings[0];
 const area=ring.reduce((a,[x,z],i)=>a+x*ring[(i+1)%ring.length][1]-z*ring[(i+1)%ring.length][0],0);
 if(Math.abs(area)<(b.num?32:42))return;
 const stop=communityStops.find(p=>p.num===b.num);
 if(stop)return stop.facade;
 let winner,score=Infinity;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[a,d]=ring[(i+1)%ring.length],len=Math.hypot(x-a,z-d);
  if(len<(entry?1.18:3.4))continue;
  const nx=Math.sign(area)*(d-z)/len,nz=Math.sign(area)*(x-a)/len;
  const count=len>13?3:1;
  for(let j=0;j<count;j++){
   const f=(j+.5)/count,u=x+(a-x)*f,v=z+(d-z)*f;
   const near=distanceFrom(u,v,walks),road=distanceFrom(u,v,streets);
   const cost=entry?Math.hypot(entry.x-u,entry.z-v)+2*(1+nx*Math.sin(entry.heading)-nz*Math.cos(entry.heading)):
     Math.min(14,near,.65*road+3.5)+3*Math.abs(.5-f)-Math.min(2,len*.155);
   if(cost>=score||road<2.95||collides(u+nx*1.2,v+nz*1.2,.41))continue;
   score=cost;
   winner={x:u,z:v,nx,nz,len,width:Math.min(2.8,(len-.04)*.9),name:b.num?b.name:null,height:Math.min(3.56,b.h-.1)}
  }
 }
 return winner
}
