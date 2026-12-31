import {shuttleRoom} from './traffic.js';
import {vandyLine,vandyStops,vumcLine} from './rideRoute.js';
const {hypot,atan2,sin,cos,min,max}=Math;
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
export const closestStop=p=>vandyStops.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b);
export const nextStop=stop=>vandyStops[(vandyStops.indexOf(stop)+1)%vandyStops.length];
const route=points=>{
 const segments=points.map(([x,z],i)=>{
  const [a,b]=points[(i+1)%points.length];
  return {x,z,dx:a-x,dz:b-z,len:hypot(a-x,b-z),yaw:atan2(a-x,z-b)}
 });
 let length=0;
 for(const seg of segments){seg.start=length;length+=seg.len}
 return {segments,length};
};
const campus=route(vandyLine),med=route(vumcLine);
const wrap=(n,L)=>(n%L+L)%L;
const mark=stop=>campus.segments[stop.at].start;
export const stopDistance=(a,b)=>wrap(mark(b)-mark(a),campus.length);
function at(path,m){
 const p=wrap(m,path.length),e=path.segments.findLast(q=>q.start<=p)||path.segments[0],u=(p-e.start)/e.len;
 return {x:e.x+e.dx*u,z:e.z+e.dz*u}
}
function place(bus){
 const path=bus.kind==='vandy'?campus:med;
 bus.m=wrap(bus.m,path.length);
 const a=at(path,bus.m-2.9),b=at(path,bus.m+2.9);
 Object.assign(bus,at(path,bus.m),{yaw:atan2(b.x-a.x,a.z-b.z)});
 const entry=at(path,bus.m+5),exit=at(path,bus.m+15);
 const turn=Math.atan2(exit.x-entry.x,entry.z-exit.z)-bus.yaw;
 bus.turn=Math.abs(Math.sin(turn))>.25?exit:null;
 return bus
}
export function nextFor(bus){
 return vandyStops.find(st=>mark(st)>bus.m+.001)||vandyStops[0]
}
function create(m,kind='vandy'){return place({m,kind,door:0,stop:null,pause:0,speed:11})}
export const nearCurb=(p,st)=>!!st&&distance(st,p)<=6.7&&p.y<.21&&!p.belowBridge&&!p.room;
export function service(){
 const fleet=[create(mark(vandyStops[0])-55),create(campus.length*.39),create(campus.length*.7),create(5,'vumc'),create(med.length*.5,'vumc')];
 // One on-demand shuttle supplements the regular loop. Repeated requests
 // (including one per frame from the curb prompt) never grow the fleet.
 const find=st=>st&&fleet.find(b=>b.kind==='vandy'&&b.stop===st);
 function request(st){
  if(!st||find(st))return;
  if(fleet.some(b=>b.kind==='vandy'&&(b.extra||wrap(mark(st)-b.m,campus.length)<81)))return;
  const bus=create(mark(st)-64);
  bus.extra=true;
  bus.pickup=st;
  fleet.push(bus)
 }
 function step(dt,p,ride){
  for(const b of [...fleet]){
   const aboard=ride?.bus===b;
   if(b.kind==='vumc'){
     const free=shuttleRoom(b,ride?null:p);
     b.speed=min(9,b.speed+dt*3.4,Math.sqrt(11*free),free/dt);
     b.m+=dt*b.speed;place(b);continue
   }
   // Retire a relief bus only after drop-off or a missed pickup, out of view.
   if(b.extra&&!b.pickup&&!aboard&&distance(ride?.bus||p,b)>200){
    fleet.splice(fleet.indexOf(b),1);
    continue
   }
   if(b.stop){
    const wait=aboard?(ride.arrived||ride.progress<1):!ride&&p.skipPickup!==b.stop&&nearCurb(p,b.stop);
    if(!wait)b.pause=max(0,b.pause-dt);
    else b.pause=max(.65,b.pause);
    b.door=min(1,max(0,b.door+dt*(b.pause>.5?3:-3)));
    if(b.pause>0)continue;
    b.stop=null;b.door=0;b.speed=0
   }
   const dest=nextFor(b),d=wrap(mark(dest)-b.m,campus.length);
   // Brake for the tail of a queue as well as for the next stop. Use
   // distance along the loop so the rule also works across the first stop.
   let room=min(campus.length,shuttleRoom(b,ride?null:p));
   for(const front of fleet)if(front!==b&&front.kind==='vandy'){
    room=min(room,max(0,wrap(front.m-b.m,campus.length)-11))
   }
   b.speed=min(b.speed+dt*5.4,aboard?16:13,Math.sqrt(14*min(d,room))+.5,room/dt);
   if(room>=d&&b.speed*dt+.01>=d){
    b.m=mark(dest);b.stop=dest;b.pause=aboard?2.5:5;b.speed=0;
    if(b.pickup===dest)b.pickup=null;
    if(aboard&&dest===ride.destination)ride.arrived=true
   }else b.m+=dt*b.speed;
   place(b)
  }
 }
 function tick(dt,p,ride){
  if(!(dt>0&&Number.isFinite(dt)))return;
  // 3× advances the whole traffic simulation. Keep boarding and arrival
  // animations at normal speed and avoid stepping over stops on slow frames.
  const frames=ride?.fast&&ride.progress>=1&&!ride.arrived?3:1;
  const steps=Math.ceil(dt/.05);
  for(let i=0;i<frames;i++){
   for(let j=0;j<steps;j++)step(dt/steps,p,ride);
   if(ride?.arrived)break;
  }
 }
 return {fleet,find,request,tick}
}
export function busPoint(b,[x,y,z]){
 return [b.x+cos(b.yaw)*x-sin(b.yaw)*z,y,b.z+sin(b.yaw)*x+cos(b.yaw)*z]
}
export function routeRemaining(bus,st){return st===bus.stop?0:Math.round(wrap(mark(st)-bus.m,campus.length))}

// Drive only on the simulated street loop. Keep a separate course for the
// shared scooter, limited to the West End edge between Zeppos and Ingram.
export const driveAt=m=>place({kind:'vandy',m});
export const driveMark=mark;
export const courseLength=campus.length;
