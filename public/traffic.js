import {upcomingTurn,movingIndex,followingBuffer} from './trafficFlow.js';
import {regionalCircuits} from './cityCircuits.js';
import {roadBraking,roadAt,inCityCrossing,approachingLine,roadPhase} from './roadControls.js';
// Cars follow right-hand offsets of mapped city streets. The timer and
// speed choices apply to this game only, not live signal or traffic data.
import {carBodyGap,carContact,hazardAhead,streetActor} from './impact.js';
import {signalClock,westEndCrossings} from './pedestrianLights.js';
import {avenues} from './trafficData.js';
import {rows} from './trafficBays.js';
import {bridgeUV} from './peabodyFrame.js';
import {floorOf} from './bridge.js';
import {distanceFrom,collides,paved} from './geography.js';
import {stripes} from './pavements.js';
import {vehicleMeshes} from './trafficModels.js';
import {roads} from './campusData.js';
const {sin,cos,abs,max,min,hypot,sqrt,ceil,PI}=Math;
const paths=avenues();
let active;
const empty={distance:Infinity,speed:0,signal:null,road:'',limit:20,horn:false,stop:false,reason:null};
function closestStreet(x,z){
 let radius=121,road='';
 for(const r of roads){
  if(!r.name)continue;
  const a=r.points;
  for(let i=1;i<a.length;i++){
   let [m,n]=a[i-1],[p,q]=a[i];
   if(x<min(m,p)-11||x>max(m,p)+11||z<min(n,q)-11||z>max(n,q)+11)continue;
   p-=m;q-=n;
   const t=min(1,max(0,((x-m)*p+(z-n)*q)/(p*p+q*q||1)));
   const dist=(x-m-t*p)**2+(z-n-t*q)**2;
   if(dist<radius){radius=dist;road=r.name}
  }
 }
 const mapped=roadAt(x,z);
 return {road:road||mapped?.name||'',limit:mapped?.mph||(/21st|West End|Broadway/.test(road)?25:20)}
}
export function phaseAt(t,side=false){
 return signalClock(t,side).vehicle
}
function light(x,z,t){
 if(abs(x+50)<38&&abs(z+480)<30)return phaseAt(t);
 if(abs(x-375)>69||abs(z-44)>68){
  const r=roadAt(x,z);if(!r)return null;
  const hit=approachingLine(x,z,r.dx,r.dz)||approachingLine(x,z,-r.dx,-r.dz);return hit?.l.kind===1?roadPhase(hit.l,t).vehicle:null
 }
 const [u,v]=bridgeUV(x,z);
 return abs(u)<10?phaseAt(t):u>10&&v>-21&&v< -5?phaseAt(t,true):null
}
function lineStop(x,z,vx,vz,t,half,speed){
 if(abs(x+50)<66&&abs(z+480)<58){
  const phase=phaseAt(t);let nearest=Infinity;
  if(phase!=='green')for(const zone of westEndCrossings){
   const hit=passAt({x,z,vx,vz},zone,half);
   if(hit?.distance!=null&&(phase==='red'||hit.distance>=speed*speed/10))nearest=min(nearest,max(0,hit.distance-.5))
  }
  return nearest
 }
 if(abs(x-375)>66||abs(z-44)>65)return Infinity;
 const [u,v]=bridgeUV(x,z);
 const side=vx<-.77&&v< -8&&v> -20&&u>=16;
 if(!side&&(abs(u)>8||abs(vz)<.73))return Infinity;
 const signal=phaseAt(t,side);
 const d=(side?u-16:vz<0?v+1.2:-27.55-v)-half;
 // A vehicle already committed to the junction clears it before the
 // conflicting phase. No emergency stops in the middle on amber.
 if(signal==='green'||d<-.14||signal==='yellow'&&d<speed*speed/10)return Infinity;
 return max(0,d)
}
// A requested pedestrian crossing reserves all intersecting lanes. A vehicle
// already over the stripes clears them first. The player waits at the curb.
let reserved=null;
export function reserveCrosswalk(zone){reserved=zone}
function passAt(p,zone,half=p.half??2.36){
 const x=p.x-zone.x,z=p.z-zone.z;
 if(abs(x)>zone.length+42||abs(z)>zone.length+42)return;
 const vx=p.vx??sin(p.yaw),vz=p.vz??-cos(p.yaw);
 const u=x*zone.ux+z*zone.uz,v=z*zone.ux-x*zone.uz;
 const along=vx*zone.ux+vz*zone.uz,across=vz*zone.ux-vx*zone.uz;
 const width=p.width??.99;
 const sideReach=half*abs(across)+width*abs(along)+1.45;
 const endReach=half*abs(along)+width*abs(across);
 if(abs(v)<sideReach-.02&&u>-endReach&&u<zone.length+endReach)return {occupied:true,side:v};
 if(abs(across)<.24||v*across>=0)return;
 const at=u-v/across*along;
 if(at<-.6||at>zone.length+.6)return;
 return {distance:(abs(v)-sideReach)/abs(across),side:v}
}
export function crosswalkTraffic(zone){
 const result={blocked:false,waiting:0,left:'clear',right:'clear'};
 if(!active)return result;
 for(const p of [...active.cars,...active.buses]){
  const hit=passAt(p,zone);
  if(!hit||hit.distance>30)continue;
  const side=hit.side<0?'left':'right';
  if(hit.occupied||p.speed>.35&&hit.distance<max(7,p.speed*2.3)){
   result.blocked=true;result[side]='moving'
  }else if(p.speed<=.35&&hit.distance<8){
   result.waiting++;
   if(result[side]==='clear')result[side]='stopped'
  }
 }
 return result
}
// Distance to a stopped vehicle along this lane, using both vehicles' axes.
// A bus waiting diagonally at a junction leaves the adjacent lanes usable.
function stoppedGap(a,b,vx,vz,ux,uz,half,width,otherHalf,otherWidth){
 let enter=0,exit=Infinity;
 for(const [x,z] of [[vx,vz],[-vz,vx],[ux,uz],[-uz,ux]]){
  const separation=a*x+b*z,rate=vx*x+vz*z;
  const reach=half*abs(rate)+width*abs(vx*z-vz*x)+otherHalf*abs(ux*x+uz*z)+otherWidth*abs(ux*z-uz*x)+.055;
  if(abs(rate)<.00001){if(abs(separation)>=reach)return Infinity;continue}
  const l=(separation-reach)/rate,r=(separation+reach)/rate;
  enter=max(enter,min(l,r));exit=min(exit,max(l,r));
  if(exit<=enter)return Infinity
 }
 return enter
}
// Reserve the part of the crossing the ambulance is approaching. A driver
// whose bumper is already over that line must clear it before the next enters.
export function responseCrossing(c,van){
 if(!van?.siren)return null;
 const fx=sin(van.yaw),fz=-cos(van.yaw),rx=-fz,rz=fx;
 // Drivers already inside the upcoming turn must leave the swept path.
 // Test the curve as well as the current heading so a red queue cannot
 // settle across the reserved exit while the ambulance brakes for it.
 if(van.corridor&&van.corridor.some(q=>{
  const x=c.x-q.x,z=c.z-q.z,fx=sin(q.yaw),fz=-cos(q.yaw);
  const side=abs(x*(-fz)+z*fx),ahead=abs(x*fx+z*fz);
  const cross=abs(c.vx*(-fz)+c.vz*fx),align=abs(c.vx*fx+c.vz*fz);
  return align>.73&&side<1.48+2.35*cross+.99*align&&ahead<3.2+2.35*align+.99*cross
 }))return {clearing:true,remaining:Infinity};
 const lateral=c.vx*rx+c.vz*rz;
 if(abs(lateral)<.78)return null;
 const dx=c.x-van.x,dz=c.z-van.z,side=dx*rx+dz*rz;
 const until=-side/lateral,forward=dx*fx+dz*fz+until*(c.vx*fx+c.vz*fz);
 if(forward< -3||forward>32||until>30)return null;
 const reach=(c.half??2.35)+1.62/abs(lateral);
 if(until < -reach-.45)return null;
 if(until <= reach+(van.corridor?-.72:.15))return {clearing:true,remaining:Infinity};
 return {clearing:false,remaining:Math.max(0,until-reach-(van.corridor?2.4:.50))};
}
function detect(c,state,walkers,vehicles,half=2.35,crossing=null){
 const {x,z,vx,vz,speed}=c;
 let remaining=lineStop(x,z,vx,vz,state.time,half+.34,speed);
 let reason=Number.isFinite(remaining)?'red':null;
 const mapped=roadBraking(c,state.time,vehicles,walkers,half+.27);
 if(mapped&&mapped.remaining<remaining){remaining=mapped.remaining;reason=mapped.reason}
 // Signals gate entry. A car inside the conflict area does not queue there
 // for another phase. Pedestrians and occupied space still take precedence.
 if(crossing?.clearing){remaining=Infinity;reason=null}
 function limit(d,kind){
   if(d<remaining){remaining=max(0,d);reason=kind}
 }
 if(crossing&&!crossing.clearing)limit(crossing.remaining,'emergency');
 if(reserved){
   const hit=passAt(c,reserved,half);
   if(hit&&!hit.occupied&&hit.distance<=38)limit(hit.distance-1.15,'walker');
 }
 for(const p of walkers){
   if(p===c||abs(p.x-x)>35||abs(p.z-z)>35||p.y>1.7||floorOf(p)>1)continue;
   const a=p.x-x,b=p.z-z,along=a*vx+b*vz,side=a*vz-b*vx;
   if(along<0)continue;
   const lateral=(sin(p.yaw)*vz+cos(p.yaw)*vx)*(p.speed||0);
   // Outside a marked crossing, react to a pedestrian entering this lane.
   const prediction=p.offCrossing?0:1.25;
   const next=side+lateral*min(prediction,along/max(1,speed));
   if(abs(side)<1.67||abs(next)<1.65||side*next<0)limit(along-half-1.55,'walker');
 }
 for(const p of vehicles){
   if(p===c||abs(p.x-x)>36||abs(p.z-z)>36)continue;
   const a=p.x-x,b=p.z-z,along=a*vx+b*vz,side=a*vz-b*vx;
   if(p.emergency||crossing?.clearing){
    const tx=p.vx??sin(p.yaw),tz=p.vz??-cos(p.yaw);
    if(along<=0)continue;
    // At a stopped junction use the real body clearance, including diagonal
    // buses, rather than predicting a conflict with the waiting ambulance.
    limit(stoppedGap(a,b,vx,vz,tx,tz,half,c.width??.99,p.half??2.36,p.width??.99),'vehicle');
    continue;
   }
   if(p.turn&&p.priority&&!c.priority){
    const dx=p.turn.x-p.x,dz=p.turn.z-p.z,den=vx*dz-vz*dx;
    if(abs(den)>2){
     const until=(a*dz-b*dx)/den,fraction=(a*vz-b*vx)/den;
     if(fraction>=0&&fraction<=1&&until>half+2&&until<35)
      limit(until-half-4.5,'vehicle')
    }
   }
   if(along<=.02)continue;
   const len=p.half??2.36,v=p.vx??sin(p.face??p.yaw),w=p.vz??-cos(p.face??p.yaw);
   const align=abs(v*vx+w*vz),cross=abs(v*vz-w*vx);
   if((cross>.38||v*vx+w*vz<-.5)&&(p.speed??0)<.35){
    limit(stoppedGap(a,b,vx,vz,v,w,half,c.width??.99,len,p.width??.99),'vehicle');continue
   }
   const width=1.2+(p.width||.96)*align+len*cross;
   if(abs(side)>width){
    if(cross<.45||along>22)continue;
    const meet=(side)/(w*vx-v*vz);
    if(meet<0||meet>max(4,p.speed||0)*1.4||!p.priority&&meet>along)continue;
   }
   const buffer=align>.9&&!crossing&&!state.emergency?followingBuffer(speed,p.speed||0,state.wet):1.5;
   limit(along-half-len*align-cross-buffer,'vehicle');
 }
 return {reason,remaining}
}
function occupied(c,x,z,r){
 const a=x-c.x,b=z-c.z;
 if(abs(a)>=r+2.7||abs(b)>=r+2.7)return false;
 return carBodyGap(a*c.vx+b*c.vz,a*c.vz-b*c.vx)<r
}
export const trafficBlocked=(x,z,r=.4)=>!!active?.blocked(x,z,r);
// Check the proposed walking substep before trafficBlocked cancels it. Cars
// keep their ordinary braking and yielding rules, even outside crossings.
function protectedStep(x,z){
 if(reserved){
  const a=x-reserved.x,b=z-reserved.z,u=a*reserved.ux+b*reserved.uz;
  if(u>=-.46&&u<=reserved.length+1&&abs(b*reserved.ux-a*reserved.uz)<=2.9)return true
 }
 return inCityCrossing(x,z)||distanceFrom(x,z,stripes)<=1.83
}
export function roadImpact(s,x,z,cars,protectedLane=false){
 if(!streetActor(s))return;
 const candidates=cars||active?.nearby(x,z,false)||[];
 for(const c of candidates){
  const event=carContact(s,x,z,c);
  if(!event)continue;
  if(!event.blocked&&s.mode==='walk'&&s.offCrossing&&c.speed>.35)event.fault=true;
  if(s.againstSignal&&!event.blocked)event.fault=true;
  else if(protectedLane||s.mode==='walk'&&protectedStep(x,z))event.fault=false;
  return event
 }
}
export function warningAhead(s,dx,dz){
 return active&&streetActor(s)&&hazardAhead(s,dx,dz,active.nearby(s.x,s.z,true))
}
export function takeImpact(){
 const hit=active?.incoming;
 if(active)active.incoming=null;
 return hit
}
export function trafficAt(x,z){
 if(!active)return {...empty,...closestStreet(x,z)};
 let distance=Infinity,nearest;
 for(const p of active.cars){
   const d=(x-p.x)**2+(z-p.z)**2;
   if(d<distance){distance=d;nearest=p}
 }
 const signal=light(x,z,active.time);
 return {...closestStreet(x,z),distance:sqrt(distance),signal,horn:active.time<active.beepUntil,
   speed:nearest?.speed||0,stop:signal==='red',reason:nearest?.reason||null}
}
export const currentTraffic=()=>active?[...active.cars,...active.buses]:[];
const guidedCar={};
export function trafficRule(x,z,yaw,people,speed=0){
 const o=closestStreet(x,z);
 if(!active)return {...o,remaining:Infinity,reason:null};
 return {...o,...detect(Object.assign(guidedCar,{x,z,vx:sin(yaw),vz:-cos(yaw),speed}),active,people||active.people,
  [...active.cars,...active.buses],1.85)}
}
const shuttleDrivers=new WeakMap();
export function shuttleRoom(bus,player){
 if(!active)return Infinity;
 const u=active.people;
 const people=player&&!player.room&&!player.onBus&&!player.drone&&player.mode!=='cart'?[...u,player]:u;
 const vehicles=player?.mode==='cart'?[...active.cars,player]:active.cars;
 let driver=shuttleDrivers.get(bus);
 if(!driver){driver={};shuttleDrivers.set(bus,driver)}
 Object.assign(driver,bus,{vx:sin(bus.yaw),vz:-cos(bus.yaw)});
 return detect(driver,active,people,vehicles,4).remaining
}
export function parkingSpots(){
 const result=[];
 for(const [lot,x,z,yaw,...status] of rows){
   for(let i=0;i<status.length;i++){
    const a=-yaw+(i%4===1?PI:0);
    const px=x+cos(yaw)*i*2.95,pz=z-sin(yaw)*i*2.95;
     if(collides(px,pz,2.65))continue;
     result.push({x:px,z:pz,lot,yaw:a,vx:sin(a),vz:-cos(a),
     color:(status[i]-1)%13,kind:Math.floor((status[i]-1)/13),occupied:status[i]>0})
   }
 }
 return result
}
export function emergencyYield(car,ambulance){
 if(!ambulance?.siren)return false;
 const dx=ambulance.x-car.x,dz=ambulance.z-car.z,range=Math.hypot(dx,dz);
 if(range>44)return false;
 const heading=ambulance.yaw||0,along=(car.x-ambulance.x)*Math.sin(heading)-(car.z-ambulance.z)*Math.cos(heading);
 return along>-13&&range<44;
}
function yieldPosition(c,target,dt,vehicles){
 const offset=c.pullOffset||0;if(!target&&!offset)return;
 const baseX=c.x-Math.cos(c.yaw)*offset,baseZ=c.z-Math.sin(c.yaw)*offset;
 let goal=target?2.45:0;
 // Move smoothly to the right while respecting the road edge and other
 // stopped vehicles; if the shoulder is unavailable, hold and brake.
 const d=Math.max(-dt*1.5,Math.min(dt*1.5,goal-offset)),next=offset+d;
 const x=baseX+Math.cos(c.yaw)*next,z=baseZ+Math.sin(c.yaw)*next;
 if((!d||paved(x,z)&&!collides(x,z,1.12))&&!vehicles.some(p=>{
  if(p===c)return false;
  if(p.emergency){
   const oldGap=Math.hypot(p.x-c.x,p.z-c.z),newGap=Math.hypot(p.x-x,p.z-z);
   return newGap<oldGap&&stoppedGap(p.x-x,p.z-z,c.vx,c.vz,p.vx,p.vz,2.35,.99,3,1.2)===0;
  }
  return Math.hypot(p.x-x,p.z-z)<2.4&&Math.abs((p.x-x)*c.vz-(p.z-z)*c.vx)<2.0;
 }))c.pullOffset=next;
}
// Resolve bumper-to-bumper gridlock when two stopped vehicles at a turn
// each need the other's space. The crossing queue creates a small gap,
// starting with the last car that actually has pavement free behind it.
function releaseBlockedTurn(van,cars,walkers,otherVehicles,t,dt){
 if(!van?.siren||van.speed>.85)return;
 const near=cars.filter(c=>c.route&&Math.hypot(c.x-van.x,c.z-van.z)<29);
 const align=c=>Math.abs(c.vx*Math.sin(van.yaw)-c.vz*Math.cos(van.yaw));
 function gap(c,o,reverse=false){
  const k=reverse?-1:1,a=o.x-c.x,b=o.z-c.z,vx=c.vx*k,vz=c.vz*k;
  if(a*vx+b*vz<0)return Infinity;
  return stoppedGap(a,b,vx,vz,o.vx??Math.sin(o.yaw||0),o.vz??-Math.cos(o.yaw||0),2.35,.99,o.half??2.36,o.width??.99)
 }
 const waiting=new Set();
 for(const c of near){
  if(c.roomAhead>.15||c.speed>.35||align(c)>.8)continue;
  if(near.some(o=>o!==c&&align(o)>align(c)+.3&&o.roomAhead<.15&&gap(c,o)<.15&&gap(o,c)<.15)){
   waiting.add(c);
   for(const f of near){
    const x=c.x-f.x,z=c.z-f.z;
    if(x*c.vx+z*c.vz>0&&Math.abs(x*c.vz-z*c.vx)<1.25&&c.vx*f.vx+c.vz*f.vz>.9&&f.speed<.45)waiting.add(f);
   }
  }
 }
 const emergency={...van,half:3,width:1.2};
 for(const c of waiting){
  if(!(c.reverseUntil>t)){c.reverseGoal=Math.max(0,c.d-.95);c.reverseUntil=t+3}
  const obstacles=[...near.filter(o=>o!==c),...otherVehicles,emergency,...walkers.filter(w=>Math.hypot(c.x-w.x,c.z-w.z)<7).map(w=>({...w,half:.44,width:.44}))];
  const room=obstacles.reduce((d,o)=>Math.min(d,gap(c,o,true)),Infinity);
  const back=Math.min(dt*.78,room,Math.max(0,c.d-c.reverseGoal));
  if(back>0)c.d-=back;
 }
}
export function simulateTraffic(register=false){
 let serial=0;
 const cars=[],parked=parkingSpots();
 for(const route of [...paths,...regionalCircuits]){
   const gap=route.regional?245:route.mph===25?71:95,n=route.regional?Math.min(5,ceil(route.total/gap)):ceil(route.total/gap);
   const bias=(serial*.283+.27)%1;
   for(let i=0;i<n;i++){
     const car={id:serial,route,d:(i+bias)/n*route.total,color:(7*serial)%13,kind:serial%3,speed:6,cruise:route.mph*.445*(.8+.034*(serial%6))};
     route.place(car);
     if(route.regional&&cars.some(c=>Math.hypot(car.x-c.x,car.z-c.z)<12))continue;
     cars.push(car);serial++
   }
 }
 const grids=new Map(),key=(x,z)=>Math.floor(x/18)*1e4+Math.floor(z/18);
 for(const p of parked)if(p.occupied)for(const a of [-4,4])for(const b of [-4,4]){
   const k=key(p.x+a,p.z+b);
   if(!grids.has(k))grids.set(k,[]);
   const row=grids.get(k);
   if(!row.includes(p))row.push(p);
 }
 const moving=movingIndex(cars);
 const ctx={cars,parked,time:0,incoming:null,
 nearby(x,z,wide){
  const list=cars.filter(c=>abs(c.x-x)<(wide?18:4.5)&&abs(c.z-z)<(wide?18:4.5));
  if(wide){
   for(const a of [-18,0,18])for(const b of [-18,0,18])list.push(...(grids.get(key(x+a,z+b))||[]))
  }else list.push(...(grids.get(key(x,z))||[]));
  return list
 },people:[],buses:[],beepUntil:-1,blocked(x,z,r=.4){
   return moving.hits(x,z,r+4,c=>occupied(c,x,z,r))||!!grids.get(key(x,z))?.some(c=>occupied(c,x,z,r))
 }};
 let last=null,lastBeep=-12;
 function tick(s,people=[],t=0){
  if(s.responseTrafficAdvanced){last=t;return}
  advance(s,people,t,last===null?.016:min(.12,max(0,t-last)));
 }
 function advance(s,people,t,dt){
  last=t;
  ctx.time=t;ctx.people=people;
  const stoppedCar=s.incident?.car;
  const vulnerable=s.safetyEnabled&&streetActor(s);
  if(!vulnerable)ctx.incoming=null;
  const focus=s.tourShot||s;
  const riding=s.mode==='cart'||s.mode==='vandy'||s.mode==='busTour';
  const walkers=!s.boardSeated&&!riding&&!s.onBus&&!s.drone?[...people,s]:people;
  ctx.buses=(s.fleet||[]).map(b=>({...b,half:4.1,width:1.26,priority:true}));
  const priority=[...ctx.buses];
  if(s.ambulance){const a=s.ambulance;priority.push({...a,vx:sin(a.yaw),vz:-cos(a.yaw),half:3,width:1.2,priority:true,emergency:true,speed:a.speed||0})}
  if(s.rescueDeparture){
   const a=s.rescueDeparture;
   priority.push({...a,vx:sin(a.yaw),vz:-cos(a.yaw),half:3.12,width:1.21,priority:true,emergency:true,speed:0});
  }
  if(riding)priority.push({...s,priority:true,width:1.29,half:2.6});
  if(s.tourParked)priority.push({...s.tourParked,priority:true,width:1.29,half:2.6});
  const near=cars.filter(c=>abs(c.x-focus.x)<375&&abs(c.z-focus.z)<375);
  const vehicles=[...priority,...near];
  const wet=s.climate?.weather==='rain'||s.climate?.weather==='snow';ctx.wet=wet;ctx.emergency=!!s.ambulance?.siren;
  for(const c of cars){
   if(c===stoppedCar){c.speed=0;c.brake=true;continue}
   const local=abs(c.x-focus.x)<340&&abs(c.z-focus.z)<340;
   const crossing=local?responseCrossing(c,s.ambulance):null;
   const rule=local?detect(c,ctx,walkers,vehicles,2.35,crossing):null;
   const d=rule?.remaining??Infinity;
   c.reason=rule?.reason;
   const posted=local&&c.route.regional?roadAt(c.x,c.z,c.vx,c.vz)?.mph:0;
   const yielding=emergencyYield(c,s.ambulance);
   if(local&&(!(c.nextIndicator>t)||c.nextIndicator>t+.4)){
    c.indicator=upcomingTurn(c);c.nextIndicator=t+.25;
   }
   const previousOffset=c.pullOffset||0;
   c.yielding=yielding;yieldPosition(c,yielding&&(!crossing||crossing.clearing&&Math.abs(c.vx*Math.sin(s.ambulance.yaw)-c.vz*Math.cos(s.ambulance.yaw))>.72),dt,vehicles);
   c.blinkSide=Math.abs((c.pullOffset||0)-previousOffset)>.002?Math.sign((c.pullOffset||0)-previousOffset):c.indicator||0;
   c.blinkOn=!!c.blinkSide&&(t+c.id*.071)%1<.50;
   const sideSpeed=dt?((c.pullOffset||0)-previousOffset)/dt:0;
   const steer=Math.max(-.36,Math.min(.36,Math.atan2(sideSpeed,Math.max(2.2,c.speed))));
   c.avoidAngle=(c.avoidAngle||0)+(steer-(c.avoidAngle||0))*(1-Math.exp(-dt*6));
   // A car already ahead on a narrow stretch can creep to a wider spot
   // rather than trap the emergency vehicle behind an immovable obstacle.
   const aVan=s.ambulance,align=aVan?c.vx*Math.sin(aVan.yaw)-c.vz*Math.cos(aVan.yaw):0;
   const side=aVan?Math.abs((c.x-aVan.x)*Math.cos(aVan.yaw)+(c.z-aVan.z)*Math.sin(aVan.yaw)):Infinity;
   // Once the paths have lateral clearance both streams can roll. A crossing
   // driver already committed to the junction clears it before the ambulance enters.
   const along=aVan?(c.x-aVan.x)*Math.sin(aVan.yaw)-(c.z-aVan.z)*Math.cos(aVan.yaw):0;
   let clearance=Infinity;
   if(yielding&&along>=-4){
    clearance=crossing?.clearing?Math.min(c.cruise,5.1):side>3.05?Math.min(c.cruise,5.1):Math.abs(align)<.52||align>.55?2.7:1.15;
   }
   const desired=min(c.cruise*(wet?.7:1),posted?posted*.44704:Infinity,sqrt(9*d),clearance);
   if(yielding)c.reason='emergency';
   c.brake=c.speed>desired+.15||d<1.2;
   // When the player steps immediately in front of a car at speed,
   // preserve stopping distance. Otherwise keep normal yielding.
   const dx=s.x-c.x,dz=s.z-c.z,a=dx*c.vx+dz*c.vz;
   const unsafeEntry=s.offCrossing||s.againstSignal;
   const late=vulnerable&&c.reason==='walker'&&c.speed>.35&&a>0&&
    a<c.speed*c.speed/14+5&&abs(dz*c.vx-dx*c.vz)<1.8&&
    (s.againstSignal||!protectedStep(s.x,s.z))&&(unsafeEntry||d<1);
   // A late pedestrian may be inside the braking distance. Advance by the
   // decelerating speed while still yielding to signals and every other actor.
   c.roomAhead=late?detect(c,ctx,walkers.filter(p=>p!==s),vehicles).remaining:d;
   c.speed=min(dt&&!late?d/dt:Infinity,c.speed+dt*2.75,max(c.speed-dt*7,desired));
   if(local&&!s.ambulance?.siren&&c.reason==='vehicle'&&c.speed<1&&t-lastBeep>19&&hypot(s.x-c.x,s.z-c.z)<51){
     ctx.beepUntil=t+.3;lastBeep=t;
   }
  }
  releaseBlockedTurn(s.ambulance,near,walkers,ctx.buses,t,dt);
  for(const c of cars){
   if(c===stoppedCar)continue;
   if(c.reverseUntil>t&&s.ambulance?.siren){c.speed=0;c.brake=true}
   const x0=c.x,z0=c.z;
   c.d+=min(dt*c.speed,c.roomAhead??Infinity);
   if(c.route.regional&&c.d>=c.route.total)c.d%=c.route.total;
   if(c.d>c.route.total){
     const [x,z]=c.route.point(0);
     if(vehicles.some(p=>p!==c&&abs(p.x-x)<6&&abs(p.z-z)<6)||walkers.some(p=>abs(p.x-x)<4&&abs(p.z-z)<4)){
       c.d=c.route.total;c.speed=0
     }else c.d-=c.route.total
   }
   c.route.place(c);
   if(c.pullOffset){c.x+=Math.cos(c.yaw)*c.pullOffset;c.z+=Math.sin(c.yaw)*c.pullOffset}
   if(vulnerable&&!ctx.incoming&&c.speed>.35&&abs(c.x-s.x)<4.5&&abs(c.z-s.z)<4.5){
    const event=carContact(s,s.x,s.z,c,{x:x0,z:z0});
    if(event&&!event.blocked){if(s.mode==='walk')event.fault=!!s.againstSignal||!!s.offCrossing&&!protectedStep(s.x,s.z);ctx.incoming=event;c.brake=true;c.speed=0}
   }
  }
  moving.reset();
 }
 ctx.tick=tick;ctx.advance=advance;if(register)active=ctx;
 return ctx
}
export function advanceResponseTraffic(view,people,t,dt){active?.advance(view,people,t,dt)}
export function createTraffic(scene,T,quality){
 const model=simulateTraffic(),paint=vehicleMeshes(scene,T,quality,model.parked);
 active=model;
 return {blocked:model.blocked,tick(s,npcs,t){
   model.tick(s,npcs,t);paint(s.tourShot||s,model.cars,phaseAt(t),phaseAt(t,true),s.climate,t)
 }}
}
