// Speeds and severity bands here are gameplay settings, in metres per second.
// Test both ends of a step in the car's frame, including the leading wheel.
import {floorOf} from './bridge.js';
const {abs,min,max,hypot,sin,cos}=Math;
// Signed clearance from the car body in its local frame. A circular footprint
// rounds the bumper corners for both movement blocking and incident reporting.
export function carBodyGap(along,across){
 const end=abs(along)-2.36,side=abs(across)-.99;
 return end>0&&side>0?hypot(end,side):max(end,side)
}
export function streetActor(s){
 return s&&!s.room&&!s.entry&&!s.liftRide&&!s.onBus&&!s.drone&&!s.meeting&&!s.incident&&
  ['bike','scooter','skate','walk'].includes(s.mode)&&!(s.y>.95)&&floorOf(s)<.55
}
export function carContact(s,x,z,c,prev=c,protectedLane=false){
 if(!c||c.occupied===false||c.bus||c.kind==='bus'||c.priority||abs(x-c.x)>4.4||abs(z-c.z)>4.4)return;
 const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz),cx=c.x-prev.x,cz=c.z-prev.z;
 const incoming=hypot(cx,cz);
 if(d+incoming<.000001||incoming>2.5)return;
 const vx=c.vx??sin(c.yaw),vz=c.vz??-cos(c.yaw);
 const wheel=s.mode==='bike'?.68:s.mode==='scooter'?.45:s.mode==='skate'?.39:0;
 const wx=wheel*(d?dx/d:sin(s.face??s.yaw)),wz=wheel*(d?dz/d:-cos(s.face??s.yaw));
 const parked=c.parked||c.lot!=null;
 const speed=parked?0:(c.speed||0);
 for(const offset of wheel?[1,0]:[0]){
  const px=x+wx*offset-c.x,pz=z+wz*offset-c.z;
  const a=px*vx+pz*vz,b=pz*vx-px*vz;
  const gap=carBodyGap(a,b);
  if(gap>=.42)continue;
  const pa=a+(cx-dx)*vx+(cz-dz)*vz,pb=b+(cz-dz)*vx-(cx-dx)*vz;
  if(gap>=carBodyGap(pa,pb)-.000001)continue;
  // An approaching vehicle can hit a stationary player. A vehicle driving
  // away or alongside cannot be counted as hitting them.
  const incomingHit=incoming>0&&speed>.35;
  const playerSpeed=d?s.speed||0:0;
  if(!incomingHit&&!wheel&&playerSpeed<5&&speed<=.35)return {blocked:true,car:c};
  const front=a>2.1;
  const closing=front?max(0,-(dx*vx+dz*vz)/(d||1)):0;
  const severe=playerSpeed>=6.05||front&&speed+closing*playerSpeed>=7.3||incomingHit&&speed>=5.8;
  const injury=severe?'severe':playerSpeed>=3.3||speed>=2.3?'minor':'none';
  const fault=!incomingHit&&!protectedLane&&(!!wheel||playerSpeed>5);
  return {car:c,driver:!parked,fault,severity:injury,mode:s.mode,kind:parked?'parked':'car'}
 }
}
// Only flag a vehicle within the projected braking corridor.
export function hazardAhead(s,dx,dz,cars){
 const d=hypot(dx,dz);
 if(d<.001||s.speed<2)return false;
 const u=dx/d,v=dz/d;
 for(const p of cars){
  const a=p.x-s.x,b=p.z-s.z;
  if(abs(a)>18||abs(b)>18||p.occupied===false)continue;
  const along=a*u+b*v,side=a*v-b*u;
  const forward=u*p.vx+v*p.vz,cross=p.vx*v-p.vz*u;
  const approach=s.speed-(p.speed||0)*forward;
  const gap=along-2.36*abs(forward)-abs(cross);
  if(along<0||approach<.3||gap>min(14,1.45+approach*1.1))continue;
  const sweep=side+cross*(p.speed||0)*min(1,max(0,gap/approach));
  const width=1.55*abs(forward)+2.95*abs(cross);
  if(abs(side)<width||abs(sweep)<width||side*sweep<0)return true
 }
 return false
}
