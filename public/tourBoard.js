// The visitor shuttle and the manual cart share the same curbside approach.
// Compute the paths once, before moving the visitor. An unusable pickup must
// leave the player and their companions where they were.
import {collides,canAdvance,paved} from './geography.js';
import {floorOf} from './bridge.js';
import {cartFits,tourFamily,guestVariants,guestCount} from './party.js';
import {pickupCart} from './cartStop.js';
import {cartOccupants,doorstep} from './tourCart.js';

const {PI,sin,cos,atan2,hypot,min,max,abs}=Math;
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
const wrap=x=>atan2(sin(x),cos(x));
const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const yaw=(a,b)=>atan2(b.x-a.x,a.z-b.z);
function world(v,x,z){
 return {x:v.x+x*cos(v.face)-z*sin(v.face),z:v.z+x*sin(v.face)+z*cos(v.face)}
}
function local(v,p){
 return {x:(p.x-v.x)*cos(v.face)+(p.z-v.z)*sin(v.face),z:(p.z-v.z)*cos(v.face)-(p.x-v.x)*sin(v.face)}
}
export const isPickupArea=s=>dist(s,pickupCart)<=14;
function* choices(s,manual){
 if(!manual||dist(s,pickupCart)<8)yield pickupCart;
 if(!manual)return;
 // Try the closest paved strips first. Several of the scenic starting
 // points deliberately stand back from the paths, on the edge of a lawn.
 for(const d of [4.7,3.6,6.2,7.8,9.4,11,12.6,14.2]){
  const n=Math.ceil(2*PI*d/1.26);
  for(let i=0;i<n;i++){
   const a=s.yaw-.95+i*2*PI/n;
   const x=s.x+d*sin(a),z=s.z-d*cos(a);
   if(!paved(x,z,'ride'))continue;
   for(const angle of [0,PI/2,PI/4,-PI/4,.39,-.39,1.18,-1.18]){
    const face=s.yaw+angle;
    const dx=1.47*sin(face),dz=1.47*cos(face);
    if(!paved(x+dx,z-dz,'ride')||!paved(x-dx,z+dz,'ride'))continue;
    yield {x,z,y:0,face,yaw:face}
   }
  }
 }
}
// Straight, unobstructed approaches are the common case. When someone
// stands behind the vehicle, route around a bumper rather than through it.
function route(v,from,to,waiting){
 const start=local(v,from),goal=local(v,to);
 const people=waiting.map(p=>local(v,p));
 const outside=p=>abs(p.x)>=1.115||abs(p.z)>=2.34;
 const clear=(a,b)=>{
  const n=max(1,Math.ceil(dist(a,b)/.105));
  for(let j=1;j<=n;j++){
   const p=lerp(a,b,j/n);
   if(!outside(p)||people.some(q=>dist(p,q)<.62))return false
  }
  const first=world(v,a.x,a.z),last=world(v,b.x,b.z);
  return canAdvance(first,last.x,last.z,.31)&&floorOf(last)<.04
 };
 if(!outside(start)||people.some(q=>dist(goal,q)<.62)||collides(to.x,to.z,.31))return null;
 if(clear(start,goal))return [from,to];
 const nodes=[start,goal];
 for(const x of [-1.34,1.34])for(const z of [-2.53,2.53])nodes.push({x,z});
 for(const p of people)for(let i=0;i<8;i++){
  const q={x:p.x+sin(i*PI/4)*.78,z:p.z+cos(i*PI/4)*.78};
  if(outside(q)&&!people.some(a=>dist(q,a)<.65))nodes.push(q)
 }
 const cost=nodes.map(()=>Infinity),prev=[],done=new Set();
 cost[0]=0;
 while(true){
  let i=-1,best=Infinity;
  for(let n=0;n<nodes.length;n++){
   const k=cost[n]+dist(nodes[n],goal);
   if(!done.has(n)&&k<best){best=k;i=n}
  }
  if(i===-1)return null;
  if(i===1){
   const path=[to];
   for(let j=prev[i];j>0;j=prev[j])path.unshift(world(v,nodes[j].x,nodes[j].z));
   return [from,...path]
  }
  done.add(i);
  for(let n=1;n<nodes.length;n++){
   if(done.has(n))continue;
   const candidate=cost[i]+dist(nodes[i],nodes[n]);
   if(candidate<cost[n]&&clear(nodes[i],nodes[n])){
    prev[n]=i;cost[n]=candidate
   }
  }
 }
}
function pathAt(p,time){
 const phase=min(1,max(0,(time-p.begin)/p.walk));
 // A short acceleration and braking zone, with a steady stride between.
 const t=phase<.12?phase*phase/.24:phase>.88?.88-(1-phase)**2/.24:phase-.06;
 let remaining=p.length*t/.88;
 for(let j=1;j<p.points.length;j++){
  const a=p.points[j-1],b=p.points[j],d=dist(a,b);
  if(d>=remaining)return lerp(a,b,remaining/max(.001,d));
  remaining-=d
 }
 return p.points.at(-1)
}
function overlap(p,other){
 for(let t=p.begin;t<=min(p.enter,other.enter+.24);t+=.06){
  if(dist(pathAt(p,t),pathAt(other,t))<.635)return true
 }
 return false
}
function queue(v,walkers,seats,side){
 // The farther seat on each bench fills first. Two members can walk toward
 // their doors together, but only one can be stepping up at any time.
 const order=side>0?[0,1,3,2,4]:[1,0,2,3,4];
 const waiting=new Set(walkers),plans=[];
 let next=0;
 for(const index of order){
  if(index>=walkers.length)continue;
  const actor=walkers[index],seat=seats[index].seat;
  const {x,z}=doorstep(seat,side);
  const goal=world(v,x,z);
  waiting.delete(actor);
  const points=route(v,{x:actor.x,z:actor.z},goal,Array.from(waiting));
  if(!points)return null;
  const length=points.slice(1).reduce((d,p,j)=>d+dist(p,points[j]),0);
  const slower=actor.familyLook?.age==='senior',walk=max(.34,length/(slower?1.47:1.89));
  const duration=(seat===0||seat===4?1.47:1.22)+(slower?.16:0);
  const plan={actor,index,points,length,walk,begin:max(.15+plans.length*.135,next-walk)};
  plan.enter=plan.begin+walk;
  while(plans.some(p=>overlap(plan,p))){
   plan.begin+=.115;plan.enter+=.115
  }
  plan.end=plan.enter+duration;
  next=plan.end+.105;
  plans.push(plan)
 }
 return plans
}
function choose(s,manual,walkers){
 const seats=cartOccupants(s.familySize,s.familyRoles);
 let checks=0;
 for(const c of choices(s,manual)){
  const v={...c,mode:'vandy',parked:true,first:false,speed:0,steer:0,size:2.1,reverse:false};
  if(!cartFits(v,s.outdoorCrowd))continue;
  if(walkers.some(p=>dist(p,v)>21))continue;
  if(manual&&!canAdvance({...s},v.x,v.z,.36))continue;
  if(++checks>8)break;
  const near=local(v,s).x>=0?1:-1;
  for(const side of [near,-near]){
   const plans=queue(v,walkers,seats,side);
   if(plans)return {v,side,plans}
  }
 }
 return null
}
// Keep both bumpers and every approaching passenger in frame. A common
// direction for the wide and close shots avoids cutting across the roof.
function camera(v,side,walkers,angle){
 const aspect=(globalThis.innerWidth||1366)/(globalThis.innerHeight||900);
 const a=v.face-angle*side,tilt=-.28;
 const points=[];
 for(const x of [-.94,.94])for(const z of [-2.09,2.09])points.push(world(v,x,z));
 for(const p of walkers){
  for(const x of [-.32,.32])for(const z of [-.32,.32])points.push({x:p.x+x,z:p.z+z})
 }
 let left=Infinity,right=-Infinity;
 for(const p of points){
  const u=(p.x-v.x)*cos(a)+(p.z-v.z)*sin(a);
  left=min(left,u);right=max(right,u)
 }
 const u=(left+right)/2;
 const target={x:v.x+u*cos(a),y:.63,z:v.z+u*sin(a)};
 const zoom=aspect<1?.95:1.22;
 const f=zoom/(2*Math.tan(PI*(aspect<1?80:71)/360));
 let radius=3.75;
 for(const p of points){
  const dx=p.x-target.x,dz=p.z-target.z;
  const x=dx*cos(a)+dz*sin(a),z=dx*sin(a)-dz*cos(a);
  for(const y of [-target.y,2.38-target.y]){
   const depth=z*cos(tilt)+y*sin(tilt),height=y*cos(tilt)-z*sin(tilt);
   radius=max(radius,abs(x)*f/(aspect*.406)-depth,height*f/.387-depth,-height*f/.257-depth)
  }
 }
 let clear=true;
 for(let d=0;d<radius;d+=.31){
  if(collides(target.x-d*sin(a)*cos(tilt),target.z+d*cos(a)*cos(tilt),.13)){clear=false;break}
 }
 return {x:target.x-radius*sin(a)*cos(tilt),z:target.z+radius*cos(a)*cos(tilt),
  y:target.y-radius*sin(tilt),yaw:a,pitch:tilt,zoom,clear}
}
function frame(v,side,walkers){
 for(const a of [2.24,1.93,1.62,2.51,1.31,1.04,.57,-1.74]){
  const view=camera(v,side,walkers,a),close=camera(v,side,[],a);
  if(view.clear&&close.clear)return {view,close}
 }
 const view=camera(v,side,walkers,2.24);
 return {view,close:view}
}
export function beginBoard(s,kind,companions=[]){
 const manual=kind==='manual';
 if(!manual&&(!['vandy','busTour'].includes(kind)||!isPickupArea(s)))return null;
 if(s.room||s.entry||s.liftRide||s.onBus||s.drone||s.y>.05||floorOf(s)>.05||
    !['walk','bike'].includes(s.mode))return null;
 const count=guestCount(s.familySize);
 const known=companions.filter(p=>p.family);
 const party=known.length===count?known:tourFamily(s,0,true,companions);
 const guests=guestVariants.slice(0,count).map(id=>party.find(p=>p.variant===id));
 if(guests.some(p=>!p||floorOf(p)>.05))return null;
 const people=guests.map(p=>({...p,mode:'walk',speed:0,boarding:true}));
 const walkers=[s,...people];
 const result=choose(s,manual,walkers);
 if(!result)return null;
 const {v,side,plans}=result;
 const total=walkers.length;
 const poses=Array(total).fill(-1);
 const vehicle=Object.assign(v,{tourVehicle:kind==='busTour'?'busTour':'vandy',
  top:kind==='busTour'?2.36:2.08,familySize:count,familyRoles:s.familyRoles,
  avatar:s.avatar,climate:s.climate,passengers:people,boarding:{side,poses,open:0}});
 const original={x:s.x,z:s.z,y:s.y,face:s.face,yaw:s.yaw,pitch:s.pitch,mode:s.mode,first:s.first,zoom:s.zoom};
 // On the automatic cart the rail closes as the last rider settles onto
 // the bench. Handoff to the driver happens on that same seated frame.
 const duration=plans.at(-1).end+(kind==='vandy'?0:.61),{view,close}=frame(vehicle,side,walkers);
 // Only tighten the crop as the last person actually approaches. A relative
 // still waiting several metres away must remain visible to the player.
 const shrinkAt=max(...plans.map(p=>p.begin));
 const closeAt=max(...plans.map(p=>p.enter));
 let elapsed=0,finished=false,seated=0;
 Object.assign(s,{mode:'walk',speed:0,steer:0,first:false,gateCart:null,boardCamera:view,
  familyPace:1,familyBikes:null,tourParked:vehicle,boardSeated:false,tourVehicle:null,
  viewPreset:null,reverse:false,tourYield:false,tourPass:null});
 function move(p){
  const {index,actor,begin,enter,end}=p;
  if(elapsed>=enter){
   poses[index]=min(1,(elapsed-enter)/(end-enter));
   if(poses[index]>=1)seated++;
   if(!index)s.boardSeated=true;
   return
  }
  const a=pathAt(p,elapsed),b=pathAt(p,elapsed+.05);
  const key=index?'yaw':'face';
  if(!Number.isFinite(actor[key]))actor[key]=s.yaw;
  const close=ease(1-(enter-elapsed)/.28);
  const target=yaw(a,dist(a,b)>.0001?b:pathAt(p,elapsed+.32));
  const inward=vehicle.face-side*PI/2;
  const heading=target+wrap(inward-target)*close;
  const dt=max(0,min(elapsed-begin+.3,elapsed-(p.seen??0)));
  p.seen=elapsed;
  actor[key]+=wrap(heading-actor[key])*min(1,dt*11);
  Object.assign(actor,a,{speed:dist(a,b)/.05});
  if(index)people.push(actor)
 }
 function clear(){
  finished=true;
  s.tourParked=null;s.boardCamera=null;s.boardSeated=false;
  tourFamily(s,0,false)
 }
 function cancel(){
  if(finished)return;
  clear();Object.assign(s,original,{speed:0,steer:0})
 }
 function tick(dt){
  if(finished)return true;
  elapsed=min(duration,elapsed+max(0,Number.isFinite(dt)?dt:0));
  seated=0;people.length=0;
  vehicle.boarding.open=ease(elapsed/.42)*ease((duration-elapsed)/.53);
  for(const p of plans)move(p);
  const k=ease((elapsed-shrinkAt)/max(1,closeAt-shrinkAt+.41));
  const cameraYaw=view.yaw+wrap(close.yaw-view.yaw)*k;
  s.boardCamera={...lerp(view,close,k),yaw:cameraYaw,pitch:view.pitch+(close.pitch-view.pitch)*k,
   y:view.y+(close.y-view.y)*k,zoom:view.zoom+(close.zoom-view.zoom)*k};
  if(elapsed<duration)return false;
  clear();
  Object.assign(s,{mode:'vandy',x:v.x,z:v.z,face:v.face,yaw:v.face,pitch:-.15,zoom:1,
   speed:0,steer:0,y:0,belowBridge:false});
  return true
 }
 tick(0);
 return {vehicle,people,tick,cancel,get seated(){return seated},total}
}
