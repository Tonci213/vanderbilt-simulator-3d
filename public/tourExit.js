// Disembark at the stopped vehicle's actual position, even when the visitor
// chooses to finish between two stops. All distances use campus metres.
import {canAdvance,collides,paved,gateStart,walks,distanceFrom} from './geography.js';
import {guestCount,guestVariants,tourFamily,restoreParty} from './party.js';
import {familyLook} from './looks.js';
import {floorOf} from './bridge.js';
import {vacantCart} from './tourCart.js';

const {PI,atan2,sin,cos,abs,hypot,min,max}=Math;
const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
const wrap=x=>atan2(sin(x),cos(x));
const separation=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const local=(v,side,front)=>({
 x:v.x+side*cos(v.face)+front*sin(v.face),
 z:v.z+side*sin(v.face)-front*cos(v.face)
});
function legal(a,b){
 const probe={x:a.x,z:a.z,belowBridge:!!a.belowBridge};
 if(!canAdvance(probe,b.x,b.z,.425))return false;
 b.belowBridge=!!probe.belowBridge;
 return floorOf(b)<.01
}
function pathScore(p){
 return paved(p.x,p.z,'park')?4:paved(p.x,p.z,'ride')?3:
  distanceFrom(p.x,p.z,walks)<1?2:0
}
function plan(vehicle,n,nearby){
 // An outer and an inner row can use the same open side in sequence.
 // In narrow spaces put the last pair on the opposite side instead.
 const options=[];
 for(const side of [1,-1])for(const width of [2.66,2.28,1.86,1.55,1.38]){
  const paired=width>=2.28;
  const lanes=[];
  let score=0;
  for(let i=0;i<=n;i++){
   const second=i>=3,lane=i%3;
   const sign=second&&!paired?-side:side;
   const front=.86-.89*lane;
   const start=local(vehicle,sign*.99,front);
   const finish=local(vehicle,sign*(second&&paired?1.44:width),front+(paired?.12:.35));
   if(collides(finish.x,finish.z,.425))break;
   const grade=pathScore(finish);
   score+=(grade+width*.33)*(i===0?2:1);
   for(const p of nearby){
    if(separation(finish,p)<.86)score-=18;
    if(separation(start,p)<.78)score-=9;
    if(p.speed&&Number.isFinite(p.yaw)){
     for(const t of [.65,1.35,2]){
      const k=smooth((t-(second&&paired?.89:0))/(second&&paired?.79:1.39));
      const dx=p.x+sin(p.yaw)*p.speed*t-start.x-(finish.x-start.x)*k;
      const dz=p.z-cos(p.yaw)*p.speed*t-start.z-(finish.z-start.z)*k;
      if(hypot(dx,dz)<.84)score-=7
     }
    }
   }
   lanes.push({start,finish,delay:second&&paired?.89:.055*lane,heading:atan2(finish.x-start.x,start.z-finish.z)})
  }
  if(lanes.length===n+1)options.push({score,lanes,side})
 }
 // Validate the whole stride against walls, stairs and the two separate
 // navigation surfaces at the Peabody bridge. Never use the elevated deck.
 return options.sort((a,b)=>b.score-a.score).find(({lanes})=>lanes.every(({start,finish})=>
  legal(vehicle,start)&&legal(start,finish)))
}
function angleFor(vehicle,start,goal,face,side){
 const orient=cos(face-vehicle.face)>0?1:-1;
 for(const diff of [.79,.42,1.24,.14,1.62,2.18,2.78]){
  const angle=face-side*orient*diff;
  let clear=true;
  for(const p of [start,goal]){
   for(let d=.36;d<4.19;d+=.28){
    if(collides(p.x-d*sin(angle),p.z+d*cos(angle),.21)){clear=false;break}
   }
   if(!clear)break
  }
  if(clear)return angle
 }
 return face-side*orient*.65
}
export function beginAlight(s){
 const vehicle={...s,y:0,mode:'vandy',parked:true,steer:0,speed:0,reverse:false,
  familySize:vacantCart,top:s.tourVehicle==='busTour'?2.36:2.08,size:2.1,
  gateCart:null,tourPanel:null};
 const people=vehicle.passengers=[];
 const near=(s.outdoorCrowd||[]).filter(p=>separation(vehicle,p)<6&&floorOf(p)<.4);
 const count=guestCount(s.familySize);
 const target=hypot(vehicle.x-gateStart.spawn[0],vehicle.z-gateStart.spawn[1])<3?gateStart.yaw:vehicle.yaw;
 const face=vehicle.face+(cos(vehicle.face-target)<0?PI:0);
 const planA=plan(vehicle,count,near)||plan(vehicle,0,near);
 s.tourPanel?.observer?.disconnect();
 Object.assign(s,{mode:'walk',tourVehicle:null,tourPanel:null,gateCart:null,first:false,steer:0,
  speed:0,tourYield:false,tourPass:null,y:0,zoom:1,reverse:false,viewPreset:null});
 // If a dynamic obstacle has enclosed the entire pickup, keep the player
 // on the clearance-tested centerline and remove the vehicle immediately.
 if(!planA){s.face=s.yaw=face;s.pitch=-.11;return {vehicle:null,people,tick:()=>true}}
 const {lanes,side}=planA,first=lanes[0];
 const angle=angleFor(vehicle,first.start,first.finish,face,side);
 const length=lanes.some(l=>l.delay>.5)?2.18:1.96;
 let elapsed=0,finished=false;
 tourFamily(s,0,false);
 const actors=lanes.map((lane,i)=>i?{variant:guestVariants[i-1],
  familyRole:s.familyRoles?.[i-1],familyLook:familyLook(s.familyRoles?.[i-1],s.avatar),mode:'walk',family:true,companion:i%2?1:-1}:s);
 function tick(dt){
  if(finished)return true;
  elapsed=min(length,elapsed+max(0,Number.isFinite(dt)?dt:0));
  const t=elapsed/length,turn=smooth((t-.69)/.31);
  people.length=0;
  for(let i=0;i<lanes.length;i++){
   const {start,finish,delay,heading}=lanes[i],p=actors[i];
   if(i&&elapsed<delay)continue;
   const duration=delay>.5?.79:1.39;
   const u=min(1,max(0,(elapsed-delay)/duration)),k=smooth(u);
   const x=start.x+(finish.x-start.x)*k,z=start.z+(finish.z-start.z)*k;
   p.x=x;p.z=z;p.belowBridge=k<.5?start.belowBridge:finish.belowBridge;
   p.speed=separation(start,finish)*6*u*(1-u)/duration;
   const look=heading+wrap(face-heading)*turn;
   if(i){p.yaw=look;people.push(p)}
   else{
    s.face=look;s.y=.17*(1-smooth(elapsed/.36));
    s.yaw=angle+wrap(face-angle)*turn;
    s.pitch=-.27+.16*turn;s.zoom=.94+.06*turn
   }
  }
  if(elapsed<length)return false;
  finished=true;
  // Seed the ordinary walking party with the same positions and variants
  // so the first player-controlled frame does not recreate the family.
  restoreParty(s,people);
  return true
 }
 tick(0);
 return {vehicle,people,tick}
}
