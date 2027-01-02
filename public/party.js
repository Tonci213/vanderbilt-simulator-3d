// Family companions never have an account, display name, or chat history.
// Keep their drawing slots between the last crowd variant and the online pool.
import {canAdvance,collides} from './geography.js';
import {bridgeHeight,floorOf} from './bridge.js';
import {stairHeight} from './terrain.js';
import {familyLook} from './looks.js';
import {ridingSurface} from './bikeSafety.js';
const {sin,cos,atan2,hypot,abs,max,min}=Math;
const wrap=a=>atan2(sin(a),cos(a));
export const guestVariants=[39,40,37,38];
export const guestCount=n=>Number.isInteger(n)?min(4,max(0,n)):0;
const parties=new WeakMap();
// Continue using the exact positions occupied by the passengers at the
// end of the disembarkation animation. Never snap them back into formation.
export function restoreParty(s,people){
 const here={x:s.x,z:s.z,yaw:s.yaw,belowBridge:!!s.belowBridge};
 parties.set(s,{n:people.length,trail:[here],guests:people.map(p=>({...p}))})
}
const span=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function stepFrom(p,x,z,r=.31){
 const q={x:p.x,z:p.z,belowBridge:!!p.belowBridge};
 if(!canAdvance(q,x,z,r))return null;
 q.x=x;q.z=z;return q
}
const move=(p,d,lateral,angle)=>stepFrom(p,p.x+d*sin(angle)+lateral*cos(angle),p.z-d*cos(angle)+lateral*sin(angle));
function along(trail,distance){
 for(let i=1;i<trail.length;i++){
  const here=trail[i-1],prev=trail[i],len=span(here,prev);
  if(distance<=len){
   const ratio=distance/len;
   return {...here,x:here.x+(prev.x-here.x)*ratio,z:here.z+(prev.z-here.z)*ratio}
  }
  distance-=len;
 }
 return trail.at(-1)
}
// Stay abreast on lawns, then fall into single file on a stair or narrow path.
// Check each side step, including the approach from the last safe footprint.
function target(trail,i,others,nearby){
 const side=i%2?1:-1,row=i>>1;
 const free=p=>p&&span(p,trail[0])>.7&&others.every(q=>span(p,q)>.69)&&!nearby.some(q=>closeTo(q,p));
 const center=along(trail,row*1.12+.18);
 for(const w of [1.07,.78,1.77]){
  const p=move(center,0,side*(w+.13*row),center.yaw);
  if(free(p))return p
 }
 for(const d of [.92,1.82,2.72,3.62,4.52]){
  const q=along(trail,d);
  if(free(q))return q;
  for(const w of [side*.53,side*1.14,0,-side*.8]){
   const p=move(trail[0],-d,w,trail[0].yaw);
   if(free(p))return p
  }
 }
 return null
}
// Leave room for the classmate hosting a mission, a second player and
// passers-by. Never give companions conversation names or host status.
const gapTo=q=>q.host?1.19:q.partner ? .88 : .68;
const closeTo=(q,p)=>span(q,p)<gapTo(q);
const colors=['#8bd8ce','#e69c43','#7eafe4','#e6a0b3'];
function dress(s,g,i){
 const role=s.familyRoles?.[i];
 if(g.familyRole!==role||g.familySkin!==s.avatar?.skin){
  g.familyRole=role;g.familySkin=s.avatar?.skin;
  g.familyLook=familyLook(role,s.avatar)
 }
}
// Riders follow the player's actual route instead of aiming at the player
// through a corner. Before enough distance has been travelled, allow the
// second row to line up behind the starting point.
function cyclePoint(trail,distance){
 for(let j=1;j<trail.length;j++){
  const a=trail[j-1],b=trail[j],length=span(a,b);
  if(distance<=length)return {...a,x:a.x+(b.x-a.x)*distance/length,z:a.z+(b.z-a.z)*distance/length};
  distance-=length
 }
 const end=trail.at(-1);
 return {...end,x:end.x-distance*sin(end.yaw),z:end.z+distance*cos(end.yaw)}
}
function cycleStep(a,x,z){
 if(!ridingSurface(a,x,z))return null;
 const d=span(a,{x,z});
 for(let t=.22;t<d;t+=.22)if(!ridingSurface(a,a.x+(x-a.x)*t/d,a.z+(z-a.z)*t/d))return null;
 return stepFrom(a,x,z,.325)
}
// Allow bicycles to ride side by side, with room for wheels front to back.
function bikeGap(other,p){
 const x=p.x-other.x,z=p.z-other.z,c=cos(other.yaw),v=sin(other.yaw);
 return hypot((x*c+z*v)/.85,(x*v-z*c)/1.91)
}
function cycleSlot(trail,s,i,occupied,people){
 const sign=i%2?1:-1,row=i>>1;
 const open=p=>p&&bikeGap(s,p)>=1&&occupied.every(o=>bikeGap(o,p)>=1)&&
  !people.some(o=>span(o,p)<.8)&&ridingSurface(p,p.x,p.z)&&!collides(p.x,p.z,.33);
 // At shared paths, move in toward the centre line, then switch to single
 // file. Widen on the paved apron without allowing bikes onto lawns.
 for(const d of [row*2.22+.54,row*2.22+1.69,(i+1)*2.05,2.16,4.32,6.48,8.64]){
  const q=cyclePoint(trail,d);
  for(const w of [1.12,.86,.58,.36,0,-.62,-1.16]){
   const x=q.x+w*sign*cos(q.yaw),z=q.z+w*sign*sin(q.yaw);
   const p={x,z,belowBridge:q.belowBridge,yaw:q.yaw};
   if(open(p)&&canAdvance({...q},x,z,.325))return p
  }
 }
 return null
}
// Some walkers stand on the grass when the lead bicycle is on a path.
// Let each guest take the shortest clear step to the pavement before riding.
function mountingPoint(origin,s,others,people){
 const heading=atan2(s.x-origin.x,origin.z-s.z);
 for(const r of [.24,.52,.81,1.11,1.42,1.84,2.24,2.7,3.2,3.84,4.54]){
  for(const delta of [0,.52,-.52,1.05,-1.05,1.57,-1.57,2.09,-2.09,2.62,-2.62,Math.PI]){
   const a=heading+delta,x=origin.x+r*sin(a),z=origin.z-r*cos(a);
   const pt={x,z,yaw:s.yaw,belowBridge:origin.belowBridge};
   if(bikeGap(s,pt)<.9||others.some(b=>bikeGap(b,pt)<.9)||people.some(o=>span(o,pt)<.75))continue;
   if(!ridingSurface(pt,x,z)||collides(x,z,.33)||!cycleStep(s,x,z))continue;
   const to=stepFrom(origin,x,z,.325);
   if(to)return {...to,yaw:s.yaw}
  }
 }
 return null
}
function cycleFamily(s,group,dt,people){
 const {trail,guests,n}=group;
 const mounting=!group.riding;
 group.riding=true;
 if(mounting)trail.splice(0,trail.length,{x:s.x,z:s.z,yaw:s.yaw,belowBridge:!!s.belowBridge});
 const visible=[];
 let far=0;
 for(let i=0;i<n;i++){
  let guest=guests[i];
  const others=visible.concat(guests.slice(i+1).filter(Boolean));
  let goal=cycleSlot(trail,s,i,others,people);
  if(!guest){
   // Check beside and ahead of the leader too, since a nearby wall
   // may leave no space behind the group when a guest is added.
   const slot=goal||mountingPoint(s,s,others,people)||mountingPoint(s,s,others,[])||
    target(trail,i,others,people)||target(trail,i,others,[]);
   if(!slot)continue;
   guest=guests[i]={...slot,yaw:s.yaw,mode:'walk',variant:guestVariants[i],family:true,companion:i%2?-1:1,speed:0};
  }
  dress(s,guest,i);
  if(guest.mode!=='bike'&&(!ridingSurface(guest,guest.x,guest.z)||guest.mount||mounting&&!cycleStep(s,guest.x,guest.z))){
   const to=guest.mount??=mountingPoint(guest,s,others,people)||goal;
   if(to){
    const d=span(to,guest),h=min(d,dt*3.4),yaw=atan2(to.x-guest.x,guest.z-to.z);
    const p=move(guest,h,0,yaw);
    if(p){Object.assign(guest,p);guest.yaw=yaw;guest.speed=h/max(.001,dt)}
    if(!p||d<=h+.0001)delete guest.mount
   }
   if(guest.mount||!ridingSurface(guest,guest.x,guest.z)){
    visible.push(guest);far=max(far,6);continue
   }
  }
  if(guest.mode!=='bike'){
   delete guest.mount;guest.yaw=s.yaw;guest.mode='bike';guest.rentalColor=colors[i];
   guest.steer=guest.speed=0
  }
  const before={...guest},distance=span(s,guest);
  if(distance>4.1&&trail.length>1){
   // Retrace a known safe route to the group before the next turn.
   let best=Infinity,index=0,total=0;
   for(let j=0;j<trail.length;j++){
    if(j)total+=span(trail[j],trail[j-1]);
    if(total>distance*1.9+1)break;
    const d=span(guest,trail[j])+total*.1;
    if(d<best){best=d;index=j}
   }
   if(index>3)goal=trail[max(0,index-6)]
  }
  // A blocked rider can wait in place. Keep the same visible rider while
  // the group reforms, even on a sidewalk with no spare slot.
  if(goal&&dt>0){
   const d=span(guest,goal);
   const step=min(d,dt*min(10.4,(s.speed||0)+d*2.35));
   const valid=p=>p&&span(p,s)>=min(.7,span(s,guest))&&bikeGap(s,p)>=min(.87,bikeGap(s,guest))&&
    others.every(o=>span(p,o)>=min(.7,span(o,guest))&&bikeGap(o,p)>=min(.86,bikeGap(o,guest)))&&
    people.every(o=>span(o,p)>=min(.71,span(o,guest)));
   if(step>.002){
    const bearing=atan2(goal.x-guest.x,guest.z-goal.z);
    let to=null;
    // Look for the closest clear steering arc when the pavement curves.
    for(const delta of [0,.42,-.42,.88,-.88,1.31,-1.31]){
     const a=bearing+delta;
     const p=cycleStep(guest,guest.x+step*sin(a),guest.z-step*cos(a));
     if(valid(p)){to=p;break}
    }
    if(to)Object.assign(guest,to)
   }
  }
  guest.speed=span(before,guest)/max(dt,.001);
  const yaw=guest.speed>1?atan2(guest.x-before.x,before.z-guest.z):goal?.yaw??guest.yaw;
  const turn=wrap(yaw-guest.yaw);
  guest.steer=max(-1,min(1,turn));
  guest.yaw+=turn*min(1,dt*8.5);
  visible.push(guest);
  far=max(far,span(s,guest))
 }
 // A player who has made a sharp turn will ease off while the last rider
 // catches up. Coasting still lets the leader clear a bottleneck.
 s.familyPace=max(0,min(1,(7.05-far)*.55,1-(far-4.1)*.23));
 s.familyBikes=visible;
 return visible
}
export function tourFamily(s,dt,touring,bystanders=[]){
 s.familyPace=1;s.familyBikes=null;
 const bike=s.mode==='bike';
 const n=guestCount(s.familySize);
 if(!touring||s.familyMode==='game'||!n||(!bike&&s.mode!=='walk')||s.onBus||s.drone||s.entry||s.room||s.liftRide||s.meeting){
  parties.delete(s);return []
 }
 const here={x:s.x,z:s.z,belowBridge:!!s.belowBridge,yaw:s.yaw};
 let group=parties.get(s);
 if(!group||group.n!==n||span(here,group.trail[0])>(dt?8:.3)){
  group={n,trail:[here],guests:[]};
  parties.set(s,group);
 }
 const {trail,guests}=group;
 if(span(here,trail[0])>.17){
  const dx=s.x-trail[0].x,dz=s.z-trail[0].z;
  here.yaw=atan2(dx,-dz);
  trail.unshift(here);
  if(trail.length>(bike?84:44))trail.pop();
 }
 const visible=[],nearby=[];
 const level=floorOf(s),reach=bike?12:6;
 for(const p of bystanders){
  if(!p.family&&abs(p.x-s.x)<reach&&abs(p.z-s.z)<reach&&abs(level-floorOf(p))<1.2)nearby.push(p)
 }
 if(bike)return cycleFamily(s,group,dt,nearby);
 if(group.riding){
  group.riding=false;
  for(const g of guests)if(g){g.mode='walk';g.steer=g.speed=0;delete g.rentalColor;delete g.mount}
 }
 const moving=s.speed>.18;
 for(let i=0;i<n;i++){
  let g=guests[i];
  if(!g||moving||span(s,g)>2.65||span(s,g)<.66||nearby.some(p=>closeTo(p,g))||visible.some(a=>span(a,g)<.61)){
   // Keep the last step of the next walkers in reserve so the first
   // one cannot turn through them on corners or stairs.
   const occupied=visible.concat(guests.slice(i+1));
   const q=target(trail,i,occupied,nearby);
   if(!q){if(g){g.speed=0;dress(s,g,i);visible.push(g)}continue}
   if(!g||span(s,g)>13){
    g=guests[i]={...q,mode:'walk',variant:guestVariants[i],family:true,companion:i%2?-1:1,yaw:s.yaw,speed:0};
   }else{
    const d=span(g,q),h=min(d,max(dt,0)*min(8.4,1.15+s.speed+1.85*d));
    let to=null;
    if(h>.001){
     const bearing=atan2(q.x-g.x,g.z-q.z);
     for(const a of [0,.52,-.52,1.05,-1.05,1.5,-1.5]){
      const candidate=move(g,h,0,bearing+a);
      if(!candidate||span(candidate,s)<min(.66,span(s,g))||
          occupied.some(other=>span(other,candidate)<min(.6,span(other,g)))||
          nearby.some(p=>span(p,candidate)<min(gapTo(p),span(p,g))))continue;
      to=candidate;break
     }
    }
    if(to){
     const turn=atan2(to.x-g.x,g.z-to.z);
     g.yaw+=wrap(turn-g.yaw)*min(1,dt*9);
     Object.assign(g,to);
    }
    g.speed=to?h/max(.001,dt):0;
   }
  }else{
   g.speed=0;
   g.yaw+=wrap(atan2(s.x-g.x,g.z-s.z)-g.yaw)*min(1,dt*3)
  }
  dress(s,g,i);
  visible.push(g)
 }
 return visible
}

import {speedFor,intrusion,holdFor} from './tourSafety.js';
// The five seat tour cart and the player's personal car are separate vehicles.
// Check an oriented capsule, including both bumpers and room for mirrors.
const stations=[-1.75,-.875,0,.875,1.75],radius=.947;
import {trafficBlocked} from './traffic.js';
function clearHull(x,z,a,walkers,prev){
 const u=sin(a),v=cos(a);
 const check=collides(x,z,2.75);
 for(const d of stations){
  const px=x+u*d,pz=z-v*d;
  if(trafficBlocked(px,pz,radius)||check&&collides(px,pz,radius))return false;
  for(const offset of [0,-.73,.73]){
   const X=px+v*offset,Z=pz+u*offset;
   if(bridgeHeight(X,Z)>0||stairHeight(X,Z)>.01)return false
  }
 }
 const conflict=intrusion(prev,x,z,a,walkers);
 if(conflict&&prev)holdFor(prev,conflict);
 return !conflict
}
export function cartFits(s,walkers=[]){
 return !s.room&&!s.entry&&!s.onBus&&!s.drone&&!s.liftRide&&!s.belowBridge&&!(s.y>.04)&&
   Number.isFinite(s.x+s.z+s.yaw)&&clearHull(s.x,s.z,s.yaw,walkers)
}
export function steerCart(s,dt,forward,side,walkers=s.outdoorCrowd||[]){
 if(s.mode!=='vandy'||s.room||s.entry||s.onBus||s.drone||s.liftRide||!(dt>0)||!Number.isFinite(dt))return false;
 const steps=Math.ceil(dt/.02),tick=dt/steps;
 let speed=(s.reverse?-1:1)*(s.speed||0);
 let clear=true;
 s.steer=side;
 for(let j=0;j<steps;j++){
  const sign=forward<0?-1:1;
  const target=sign*speedFor(s,walkers,abs(speed),forward>0?5.7:forward<0?2.65:0,null,0,sign);
  const rate=(!forward||target*speed<0?12:5.65)*tick;
  speed+=max(-rate,min(rate,target-speed));
  if(!side&&!speed)break;
  const face=s.face+side*tick*(1.27-.045*abs(speed)),mid=(face+s.face)*.5;
  const x=s.x+sin(mid)*speed*tick,z=s.z-cos(mid)*speed*tick;
  if(!clearHull(x,z,face,walkers,s)){
   clear=false;speed=0;break
  }
  s.yaw+=face-s.face;
  Object.assign(s,{face,x,z});
  if(forward)s.yaw+=wrap(face-s.yaw)*min(1,tick*2.3)
 }
 s.reverse=speed<0;
 s.speed=abs(speed);
 return clear
}
