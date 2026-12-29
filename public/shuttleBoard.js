// All poses are in metres in the shuttle frame. +X is the passenger
// side, -Z faces the windshield. Boarding and alighting use the same
// steps and aisle as the physical shuttle, including the three treads.
import {busPoint,driveAt,driveMark,nearCurb} from './service.js';
const {sin,cos,atan2,hypot,max,min,PI}=Math;
export const chairs=[[.392,.19],[-.895,1.245],[.895,2.30]];
const local=(b,x,z)=>[(x-b.x)*cos(b.yaw)+(z-b.z)*sin(b.yaw),(z-b.z)*cos(b.yaw)-(x-b.x)*sin(b.yaw)];
const clamp=t=>max(0,min(1,t)),smooth=t=>t*t*(3-2*t);
const heading=(x,z)=>atan2(x,-z),angle=a=>atan2(sin(a),cos(a));
const landing=-1.6;
const plate=1.62;
const deck=.724;
const door=-PI/2;
const bays=new Map();

// Only a pedestrian waiting on this side of the road is a passenger.
// The larger nearCurb radius is for finding the stop and displaying directions.
export function waitingAt(p,st){
 if(!nearCurb(p,st)||p.mode!=='walk'||p.drone||p.entry||p.liftRide||p.y>.025)return false;
 if(!bays.has(st))bays.set(st,driveAt(driveMark(st)));
 const [x,z]=local(bays.get(st),p.x,p.z);
 return x>=2.26&&hypot(p.x-st.x,p.z-st.z)<=3.5&&Math.abs(z)<=3.4
}

function transition(ride,dt){
 const leg=ride.steps[0];
 if(!leg)return;
 const a=leg.from,b=leg.to;
 leg.t=min(leg.duration,leg.t+dt);
 const t=leg.t/leg.duration;
 const u=leg.turn?smooth(t):t;
 const lerp=k=>a[k]+(b[k]-a[k])*u;
 const p=ride.pose;
 p.x=lerp('x');p.z=lerp('z');p.y=lerp('y');
 p.yaw=a.yaw+angle(b.yaw-a.yaw)*smooth(min(1,t*leg.duration/.33));
 p.sit=lerp('sit');
 p.phase=leg.phase;
 p.speed=leg.turn?0:hypot(b.x-a.x,b.z-a.z)/leg.duration;
 p.tap=leg.phase==='tap'?t:0;
 p.inside=leg.inside;
 if(t===1)ride.steps.shift();
}
function path(ride){
 const legs=ride.steps;
 return (duration,phase,x,y,z,yaw,turn=false,sit=0)=>{
  const from=legs.at(-1)?.to||{...ride.pose};
  const to={x,y,z,yaw,sit};
  legs.push({duration,from,to,phase,t:0,turn,inside:phase==='aisle'||phase==='seat'})
 }
}

export function startBoarding(ride,s){
 const [x,z]=local(ride.bus,s.x,s.z);
 const [post]=local(ride.bus,ride.departure.x,ride.departure.z);
 ride.pose={x,y:0,z,yaw:s.face-ride.bus.yaw,sit:0,speed:0,phase:'walk'};
 ride.steps=[];
 const leg=path(ride);
 let a=x,b=z;
 const to=(u,v)=>{
  const d=hypot(u-a,v-b);
  if(d>.03)leg(d/1.52,'walk',u,0,v,heading(u-a,v-b));
  a=u;b=v
 };
 // Pass in front of the stop pole, never straight through its base.
 if(b>-.7&&a>post-.65){
  if(b>.7)to(post-.78,b);
  else to(a,-.78)
 }
 to(2.26,landing);
 to(plate,landing);
 leg(1.32,'tap',plate,0,landing,door,true);
 leg(.38,'stairs',1.31,0,landing,door);
 leg(.36,'stairs',1.08,.31,landing,door);
 leg(.32,'stairs',.826,.512,landing,door);
 leg(.32,'stairs',.57,deck,landing,door);
 leg(.44,'stairs',0,deck,landing,door);
 leg(.43,'aisle',0,deck,landing,-PI,true);
 ride.timeToSeat=ride.steps.reduce((n,l)=>n+l.duration,0);
 ride.progress=0;
}
function toSeat(ride){
 const leg=path(ride);
 const [x,z]=chairs[ride.seat];
 leg((z-.48-landing)/1.22,'aisle',0,deck,z-.48,PI);
 leg(Math.abs(x)/.91,'aisle',x,deck,z-.48,Math.sign(x)*PI/2);
 leg(.44,'seat',x,deck,z-.36,0,true);
 leg(.62,'seat',x,deck,z,0,true,1)
}
export function startAlighting(ride,st,[worldX,worldZ]){
 const [x,z]=chairs[ride.seat];
 ride.pose={x,y:deck,z,yaw:0,sit:1,phase:'seat',inside:true,speed:0};
 ride.exiting=st;
 ride.exterior=false;
 ride.arrived=true;
 ride.steps=[];
 const leg=path(ride);
 leg(.65,'seat',x,deck,z-.48,0,true);
 leg(Math.abs(x)/.91,'aisle',0,deck,z-.48,-Math.sign(x)*PI/2);
 leg((z-.48-landing)/1.22,'aisle',0,deck,landing,0);
 leg(.39,'aisle',0,deck,landing,PI/2,true);
 leg(.48,'stairs',.57,deck,landing,PI/2);
 leg(.32,'stairs',.826,.512,landing,PI/2);
 leg(.32,'stairs',1.08,.31,landing,PI/2);
 leg(.36,'stairs',1.31,0,landing,PI/2);
 const [a,b]=local(ride.bus,worldX,worldZ);
 leg(hypot(a-1.31,b-landing)/1.52,'walk',a,0,b,heading(a-1.31,b-landing));
}

// Caller holds the door until the last footstep. The card touches once
// even if the renderer drops frames, and never on the way back out.
export function advanceBoarding(ride,dt,fx){
 if(!ride.pose||ride.bus.door<.98)return false;
 transition(ride,dt);
 if(ride.pose.tap>=.53&&ride.bus.light!=='green'){
  ride.bus.light='green';fx?.('tap')
 }
 if(!ride.exiting){
  ride.timeToSeat=max(0,ride.timeToSeat-dt);
  if(!ride.steps.length&&!ride.lockSeat){
   ride.lockSeat=true;
   toSeat(ride)
  }
 }
 if(ride.steps.length)return false;
 ride.bus.light='yellow';
 ride.pose=null;ride.progress=1;
 return true
}

export function boardingView(s){
 const ride=s.onBus,{pose:p,bus:b}=ride;
 const [x,y,z]=busPoint(b,[p.x,p.y,p.z]);
 // Three-quarter curb view, close reader detail, then an unobstructed
 // view down the aisle. Keep the camera outside the actor's backpack.
 let eye,target,zoom=1;
 if(p.inside){
  const entering=p.z<-.82;
  eye=entering?[.04,2.42,.55]:[0,2.52,max(-2.01,p.z-1.39)];
  target=[p.x*.92,1.7,p.z];zoom=entering?1.07:.95
 }else if(p.phase==='tap'){
  eye=[2.25,1.58,-1.987];target=[1.19,1.31,-1.82];zoom=1.25
 }else if(p.phase==='stairs'){
  eye=[3.55,1.47,-1.62];target=[.75,1.23,-1.60];zoom=.93
 }else{
  eye=[max(4.4,p.x+1.35),1.99,p.z-3.48];target=[p.x*.75+.32,1.12,p.z*.68-.53];zoom=1.13
 }
 const [u,v,w]=busPoint(b,eye),[a,h,c]=busPoint(b,target);
 const boardCamera={x:u,y:v,z:w,yaw:heading(a-u,c-w),pitch:atan2(h-v,hypot(u-a,w-c)),zoom};
 return {...s,x,y,z,face:b.yaw+p.yaw,mode:'walk',first:false,speed:p.speed,steer:0,
  waveUntil:0,meeting:null,viewPreset:null,belowBridge:true,boardCamera,boardSeated:p.sit>0,
  busTap:p.tap?{tap:p.tap,tapTarget:[.39,1.30,-.523]}:null}
}
