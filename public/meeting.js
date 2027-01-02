import {floorOf} from './bridge.js';
import {collides,gateStart} from './geography.js';
import {names} from './crowd.js';
const {hypot,sin,cos,atan2,PI,max,min}=Math;
export const cast=[1,1,2,3,5,4,6,1,2,5,6,3,4,5,2,1,2,6,7,8,9];
export const friendName=step=>names[cast[step]-1];
function pathOpen(x,z,fx,fz,r=.2,room){
 const count=Math.ceil(hypot(fx-x,fz-z)/.23);
 for(let i=1;i<=count;i++)if(room?!room.clear(x+(fx-x)*i/count,z+(fz-z)*i/count,r):collides(x+(fx-x)*i/count,z+(fz-z)*i/count,r))return false;
 return true
}
export function canMeet(s,person,reach=2.85){
 if(!person||!s.room&&Math.abs(floorOf(s)-floorOf(person))>1||s.y>.38)return false;
 const d=hypot(s.x-person.x,s.z-person.z);
 return d<=reach&&pathOpen(s.x,s.z,person.x,person.z,.14,s.room);
}
export function findHost(step,p,character){
 if(!p)return null;
 const variant=character||cast[step],name=names[variant-1];
 const [sx,sz]=p.spawn;
 let angle=p.yaw,x,z,spot=p.spawn;
 // The first meeting is a straight walk through the gate from West End.
 if(!step){
  angle=gateStart.yaw;
  x=gateStart.spawn[0]+sin(angle)*36.6+cos(angle)*1.03;
  z=gateStart.spawn[1]-cos(angle)*36.6+sin(angle)*1.03;
  spot=[x-sin(angle)*2.18-cos(angle)*1.03,z+cos(angle)*2.18-sin(angle)*1.03]
 }else{
  outer:for(const dir of [.50,-.50,.38,-.38,.62,-.62,0,.9,-.9,1.5,-1.5,2,-2,PI]){
   for(const d of [2.08,1.6,1.12]){
    const a=p.yaw+dir,tx=sx+sin(a)*d,tz=sz-cos(a)*d;
    if(pathOpen(sx,sz,tx,tz,.52)){x=tx;z=tz;angle=a;break outer}
   }
  }
 }
 if(!Number.isFinite(x+z)){x=sx;z=sz;spot=[x-sin(angle)*1.16,z+cos(angle)*1.16]}
 return {x,z,name,host:true,variant,speed:0,yaw:angle+PI,spot,angle,approach:step?p.yaw:gateStart.yaw};
}
// Use the characters' actual world positions for a two-shot. Prefer the side
// with a clear view and leave the other half of a narrow screen for dialogue.
export function frameMeeting(s,person){
 const dx=person.x-s.x,dz=person.z-s.z,d=hypot(dx,dz),bearing=atan2(dx,-dz);
 const midX=s.x+dx*.5,midZ=s.z+dz*.5;
 let best=null;
 for(const turn of [1.28,-1.28,1.55,-1.55,1.04,-1.04,.79,-.79,1.96,-1.96,2.3,-2.3]){
  const yaw=bearing+turn;
  for(let distance of [3.5,2.85,2.3,1.8,1.28]){
   const x=midX-distance*sin(yaw),z=midZ+distance*cos(yaw);
   if(!pathOpen(s.x,s.z,x,z,.21,s.room)||!pathOpen(person.x,person.z,x,z,.21,s.room))continue;
   const rank=distance-.65*Math.abs(Math.abs(turn)-1.29);
   if(!best||rank>best.rank)best={x,z,rank,distance,yaw};
   break;
  }
 }
 if(!best)best={x:s.x,z:s.z,yaw:bearing,distance:1};
 const turn=atan2(sin(best.yaw-bearing),cos(best.yaw-bearing));
 const facing=bearing-Math.sign(turn)*.44;
 const other=bearing+PI+Math.sign(turn)*.45;
 return {...best,bearing,facing,other,midX,midZ,d,person,head:1.44,pitch:atan2(1.03-1.44,best.distance)}
}
export function meetingLens(cam,w,h){
 const short=h<530;
 const cut=short?Math.min(158,h*.45):w<700?Math.min(h*.43,336):Math.min(h*.35,266);
 const sw=w,sh=h-cut;
 const focal=min(sw/(cam.d+1.32),sh/2.73)*cam.distance;
 return {centerX:sw*.5,centerY:sh*.48,focal,width:sw,height:sh}
}
export function followDistance(s){
 if(s.first)return 0;
 if(s.mode==='cart')return 8.65;
 if(s.mode==='bike')return s.familySize?7.7:5.45;
 return 4.16;
}

// A meeting starts once per approach. The mission host may face the player
// as they arrive. A seated reader can look up from a book.
export function approachTracker(){
 let waiting=null,origin=null,until=0;
 function reset(){waiting=null;origin=null;until=0}
 function record(person,t){
  origin={person,x:person.x,z:person.z};waiting=null;until=t+1.35
 }
 function look(s,p,host){
  if(!p)return false;
  const dx=p.x-s.x,dz=p.z-s.z,d=hypot(dx,dz);
  if(d<.34||d>(host?2.8:2.85))return false;
  if((dx*sin(s.yaw)-dz*cos(s.yaw))<(host ? .64 : .4)*d)return false;
  return (host||p.reader||(-dx*sin(p.yaw)+dz*cos(p.yaw))>-.12*d)&&canMeet(s,p);
 }
 function find(s,host,crowd,t,walked,marked){
  if(origin&&hypot(s.x-origin.x,s.z-origin.z)>4.35)origin=null;
  if(s.y>.22||s.viewPreset||marked?.rental){waiting=null;return}
  if(host&&hypot(s.x-host.x,s.z-host.z)<6){
   if(origin?.person!==host&&(s.mode==='walk'||s.speed<.1)&&look(s,host,true))return host;
   if(!s.room){waiting=null;return}
  }
  if(s.mode!=='walk'||(origin&&!s.room)||!walked||t<until||s.speed>5.2){waiting=null;return}
  const p=crowd.find(p=>!p.host&&!p.partner&&p!==origin?.person&&look(s,p,false));
  if(!p){waiting=null;return}
  if(waiting?.person!==p)waiting={person:p,start:t};
  if(t-waiting.start>=(s.speed>.4 ? .08 : .06))return p;
 }
 return {find,record,reset}
}

// Looking toward a mission partner while walking past is not an invitation.
// The proximity and sight-line checks are handled by approachTracker first.
export function meetingPause(){
 let focus=null;
 function reset(){focus=null}
 function ready(person,speed,t,walked,turning=false){
  if(!walked||turning||!person?.host||speed>.42){reset();return false}
  if(focus?.person!==person||t<focus.start){focus={person,start:t};return false}
  if(t-focus.start<.55)return false;
  reset();return true
 }
 return {ready,reset}
}
