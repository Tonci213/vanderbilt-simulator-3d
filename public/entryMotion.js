import {doorNear} from './doors.js';
import {floorOf} from './bridge.js';
import {canAdvance} from './geography.js';
const {min,max,hypot,cos,sin,atan2,PI,abs}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(x,lo,hi){
 const f=clamp((x-lo)/(hi-lo));
 return f*f*(3-2*f)
}
const angleMix=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
const busy=s=>s.entry||s.mode!=='walk'||s.y>.025||s.meeting||s.drone||s.onBus||s.belowBridge;
// Intent matters on a busy footpath. Crossing the pavement or standing
// still must never start a second entry.
export function approaching(s,forward,touring=false,strafe=0){
 if(!Math.hypot(forward,strafe)||touring||s.room||busy(s))return null;
 const q=doorNear(s,2.62);
 if(!q)return null;
 // Walk the library stairs before switching to the reader animation.
 if(q.id==='library'&&floorOf(s)+.025<floorOf(q))return null;
 const dx=q.x-s.x,dz=q.z-s.z,d=hypot(dx,dz);
 // The phone joystick and camera can face different directions. Use the
 // actual movement vector instead of the camera direction alone.
 const v=hypot(forward,strafe),vx=(forward*sin(s.yaw)+strafe*cos(s.yaw))/v,
  vz=(-forward*cos(s.yaw)+strafe*sin(s.yaw))/v;
 const toward=dx*vx+dz*vz,correctHeading=q.p.yaw||0;
 const front=vx*sin(correctHeading)-vz*cos(correctHeading);
 // Approximate façade readers must not capture a passing pedestrian.
 if(q.p.secondary){
  const normal=(s.x-q.p.front[0])*q.p.facade.nx+(s.z-q.p.front[1])*q.p.facade.nz;
  const sideways=Math.abs((s.x-q.p.front[0])*q.p.facade.nz-(s.z-q.p.front[1])*q.p.facade.nx);
  return d<1.35&&normal>.60&&sideways<.9&&front>.8&&(d<.23||toward>.57*d)?q:null
 }
 const facing=d>.12&&toward>.47*d&&front>.24;
 return facing||(d<.82&&front>.58&&toward>=-.05)?q:null
}
export function leaving(s,forward,touring=false,strafe=0){
 if(!s.room||!hypot(forward,strafe)||touring||busy(s))return false;
 const dx=s.room.exit[0]-s.x,dz=s.room.exit[1]-s.z;
 if(abs(dx)>1.36||dz>2.32||dz<-.18)return false;
 const v=hypot(forward,strafe),vx=(forward*sin(s.yaw)+strafe*cos(s.yaw))/v,
  vz=(-forward*cos(s.yaw)+strafe*sin(s.yaw))/v;
 return vz>.30&&(dx*vx+dz*vz>.48*hypot(dx,dz)||abs(dx)<.93)
}
export function frameStep(dt){return clamp(dt,0,.225)}
export const landing={x:0,z:7.2,yaw:0};
export const thresholdZ=11.70;
// Reader backplate is flush with the right-hand jamb. The contact plane
// projects 12.5 cm beyond its local origin.
export const readerFace=Object.freeze({x:1.682,y:1.265,z:thresholdZ+.413});
const tapX=readerFace.x-.365,tapZ=readerFace.z+.550;
const walkAt=2.06,walkFor=2.34,accel=.135;
export function startEntry(s,q,room,npcs){
 const a=q.heading??q.p.yaw??0,dx=s.x-q.x,dz=s.z-q.z;
 const block=q.afterHours?'blue':s.tryRestricted||q.restricted?'blue':s.tryDenied?'red':null;
 return sampleEntry({
  id:q.id,name:q.name,local:true,room,npcs,portal:q,block,
  reader:readerFace,time:0,duration:block?3.05:walkAt+walkFor,
  startX:clamp(dx*cos(a)+dz*sin(a),-1.17,1.18),
  startZ:thresholdZ+clamp(dz*cos(a)-dx*sin(a),1.68,2.85)
 },0)
}
function stride(f){
 return (f<accel?f*f/(2*accel):f>1-accel?1-accel-(1-f)**2/(2*accel):f-accel/2)/(1-accel)
}
export function sampleEntry(e,seconds,portrait=false){
 if(e.exit)return sampleExit(e,seconds);
 const t=e.time=clamp(seconds,0,e.duration);
 const read=t>=1.445,allowed=read&&!e.block;
 e.tap=clamp((t-.77)/1.315);
 e.light=read?(e.block||'green'):'yellow';
 e.open=allowed?smooth(t,1.46,2.16):0;
 e.phase=t<.77?'approach':e.block&&read?e.block:!allowed?'scan':t<1.55?'granted':t<walkAt?'open':'enter';
 e.state=t<.77?'APPROACH':!read?'TAP_CARD':e.portal.afterHours?'AFTER_HOURS_LOCKED':e.block?'ACCESS_DENIED':'ENTERING';
 if(e.state==='AFTER_HOURS_LOCKED')e.phase='afterHours';
 e.blend=smooth(t,0,.39)*(e.block?1-smooth(t,2.6,e.duration):1);
 e.finish=e.block?0:smooth(t,e.duration-.55,e.duration);
 const u=clamp(t/.815),ease=1-(1-u)**2;
 const f=allowed?clamp((t-walkAt)/walkFor):0;
 const distance=(tapZ-landing.z)*stride(f);
 const angle=atan2(tapX-e.startX,e.startZ-tapZ);
 const step=allowed?smooth(t,1.97,2.80):0;
 const x=mix(e.startX,tapX,ease)*(1-step),z=mix(e.startZ,tapZ,ease)-distance;
 const yaw=angle*(1-smooth(u,.33,.96))-(allowed?.80*smooth(t,1.85,2.14)*(1-smooth(t,2.41,2.93)):0);
 const lateral=allowed?clamp((t-1.97)/.83):0;
 const speed=hypot(tapX-e.startX,e.startZ-tapZ)*2*(1-u)/.815+
   hypot((tapZ-landing.z)*clamp(min(f,1-f)/accel)/((1-accel)*walkFor),6*lateral*(1-lateral)*tapX/.83);
 e.actor={x,y:0,z,yaw,speed};
 const close=smooth(t,.05,1.05)*(1-smooth(t,1.59,2.21));
 const pull=smooth(t,.5,1.13),through=smooth(distance,0,tapZ-landing.z-.12);
 const cx=mix(mix(e.startX,.52,pull)*(1-through),tapX+.84,close);
 const cy=mix(mix(1.8+sin(.115)*4.16,1.86,pull*(1-through)),1.61,close);
 const cz=mix(z+mix(4.16,2.9,pull*(1-through)),tapZ+.85,close);
 const aimX=mix(cx,tapX+.215,close),aimY=mix(cy-Math.tan(.115)*2,1.235,close),aimZ=mix(cz-2,tapZ-.265,close);
 e.camera={x:cx,y:cy,z:cz,yaw:atan2(aimX-cx,cz-aimZ),pitch:atan2(aimY-cy,hypot(aimX-cx,cz-aimZ)),zoom:mix(1,portrait?1.06:1.49,close)};
 return e
}

// Pick a walkable path off the landing even on a curved or recessed
// approach. Use the same swept collision test as normal outdoor walking.
function runway(room,q){
 const a=q.heading??q.p.yaw??0,origin={x:q.x,z:q.z,mode:'walk'};
 // Descend the full flight before returning control. A regular follow
 // camera needs a clear sightline above the last 4.16 m behind the walker.
 if(floorOf(origin)>0){
  for(let k=0;k<36;k++){
   const d=5.6+k*.2,yaw=a+PI;
   const pos=t=>({x:q.x+sin(yaw)*t,z:q.z-cos(yaw)*t});
   const goal=pos(d);
   if(!floorOf(goal)&&!floorOf(pos(d-1.95))&&floorOf(pos(d-4.16))<.94&&canAdvance({...origin},goal.x,goal.z,.42))return {...goal,yaw};
  }
 }
 for(const d of [5.6,5.05,4.55,4.18,3.8,3.2,2.6,2.1]){
  for(const off of [0,.16,-.16,.26,-.26,.38,-.38,.57,-.57,.8,-.8,.94,-.94]){
   const yaw=a+off+PI,x=q.x+sin(yaw)*d,z=q.z-cos(yaw)*d;
   if(canAdvance({...origin},x,z,.42))return {x,z,yaw}
  }
 }
 const [x,z,angle]=room.outside;
 return {x,z,yaw:angle+PI}
}
export function startExit(s,q,npcs){
 const room=s.room,goal=runway(room,q);
 const len=hypot(goal.x-q.x,goal.z-q.z);
 const walkIn=max(.52,(thresholdZ-.49-s.z)/2.45);
 // Sample the stair profile once. The shoes stay on individual treads
 // while the camera follows the continuous slope of the whole flight.
 const heights=Array.from({length:181},(_,i)=>floorOf({x:mix(q.x,goal.x,i/180),z:mix(q.z,goal.z,i/180)}));
 const profile=heights.map((_,i)=>{
  let y=0;for(let j=-9;j<=9;j++)y+=heights[clamp(i+j,0,180)]*(10-abs(j));
  return y/100;
 });
 // Match gait to the spacing of the actual treads, slowing before
 // the first riser and resuming a regular stride on the lower pavement.
 const stairs=[];
 for(let i=1;i<=180;i++)if(heights[i-1]-heights[i]>.045)stairs.push((i-.5)*len/180);
 const firstStep=stairs[0],lastStep=stairs.at(-1),pacing=[0];
 if(stairs.length){
  const stepSpeed=clamp((lastStep-firstStep)/max(1,stairs.length-1)*3,.58,1.25);
  const interval=(len+.49)/360;
  for(let i=1;i<=360;i++){
   const d=interval*(i-.5)-.49;
   const onSteps=smooth(d,firstStep-.83,firstStep-.18)*(1-smooth(d,lastStep+.05,lastStep+.75));
   pacing.push(pacing[i-1]+interval/mix(2.08,stepSpeed,onSteps))
  }
 }
 const walkOut=walkIn+(stairs.length?pacing.at(-1)+.2:(len+.49)/2.56);
 const face=atan2(-s.x, s.z-thresholdZ);
 const front=cos(s.yaw)<-.1&&!s.first;
 return sampleExit({
  id:q.id,name:q.name,local:true,exit:true,room,npcs,portal:q,reader:readerFace,
  startX:s.x,startZ:s.z,front,face,initialYaw:s.yaw,initialPitch:s.pitch||-.115,
  first:s.first,goal,len,profile,heights,stairs,firstStep,lastStep,pacing,walkIn,walkOut,time:0,duration:walkOut+(stairs.length?.42:.85)
 },0)
}
function sampleExit(e,seconds){
 const t=e.time=clamp(seconds,0,e.duration);
 const u=clamp(t/e.walkIn),travel=t-e.walkIn;
 const doorway=thresholdZ-.49;
 // Approach the exit without stepping into the swing path. On egress
 // leaves swing away from the avatar, never back into their face.
 const depth=mix(e.startZ,doorway,u);
 const f=clamp(travel/(e.walkOut-e.walkIn));
 let dist=(e.len+.49)*(f<=.85?f:1-.15/2-(1-f)**2/.30)/.925;
 const flight=e.stairs.length>0;
 let speed=u<1?hypot(e.startX,e.startZ-doorway)/e.walkIn:2.56/.925*clamp((1-f)/.15);
 if(flight&&travel>=0){
  const brake=clamp((e.walkOut-t)/.4);
  const elapsed=brake===1?travel:e.pacing[360]-.2*brake*brake;
  let i=1;
  while(i<360&&e.pacing[i]<elapsed)i++;
  const dt=e.pacing[i]-e.pacing[i-1];
  dist=(e.len+.49)*(i-1+clamp((elapsed-e.pacing[i-1])/dt))/360;
  speed=brake*(e.len+.49)/(dt*360)
 }
 const x=e.startX*(1-smooth(u,0,1)),z=depth+dist,d=z-thresholdZ,p=clamp(d/e.len);
 const ground=flight&&d>0?floorOf({x:mix(e.portal.x,e.goal.x,p),z:mix(e.portal.z,e.goal.z,p)}):e.heights[0];
 e.tread=e.stairs.filter(a=>d>=a).length;
 e.actor={x,y:ground-e.heights[0],z,yaw:angleMix(e.face,PI,smooth(u,.06,.92)),speed};
 e.state=travel<=0?'APPROACH':'EXITING';
 e.light='yellow';e.tap=0;e.finish=0;
 const closed=flight?smooth(d,2.62,3.86):smooth(travel,1.74,2.35);
 e.open=smooth(u,.035,.945)*(1-closed);
 e.phase=travel<=0?'out':flight&&d>=e.firstStep-.22&&d<=e.lastStep+.07?'descend':closed===0?'leaving':closed<1?'closing':'outside';
 e.blend=smooth(t,0,e.front?.27:.46);
 e.handoff=smooth(t,e.walkOut+.06,e.duration);
 // Keep looking out of the building. The camera moves through the gap
 // before the doors close, then returns to the regular follow distance.
 const establish=smooth(u,0,.89),follow=smooth(dist,2.63,e.len+.49);
 // Keep the feet and the nosings in frame until both shoes are
 // off the stairs. Resume the usual lens on the flat path only.
 const restore=flight?smooth(d,e.lastStep,e.len):follow;
 const near=flight?2.15+.78*smooth(d,2.45,4.4):1.91;
 const wanted=mix(mix(4.16,near,smooth(u,.03,.88)),4.16,restore);
 const back=flight&&d>0?min(wanted,max(2.15,d-.46)):wanted;
 const cx=mix(e.front?e.startX-4.16*sin(e.initialYaw):x,0,establish);
 const cz=mix(e.front?e.startZ+4.16*cos(e.initialYaw):z-4.16,z-back,establish);
 const idx=min(179,Math.floor(p*180));
 const baseline=mix(e.profile[idx],e.profile[idx+1],180*p-idx);
 const drop=(e.heights[0]-baseline)*(1-smooth(d,1.55,4.55));
 const flightY=2.42+1.10*smooth(d,2.06,3.69)+drop;
 const nearPitch=flight?-atan2(flightY-.9,back):-.133;
 const pitch=mix(mix(e.front?e.initialPitch:-.115,nearPitch,establish),-.09,restore);
 const cy=mix(mix(1.8+max(0,-sin(e.initialPitch)*4.16),flight?flightY:1.97,establish),1.8+sin(.09)*4.16,restore);
 const yaw=angleMix(e.front?e.initialYaw:PI,PI,establish);
 e.camera={x:cx,y:cy+baseline-e.heights[0],z:cz,yaw,pitch,zoom:1};
 return e
}

// Project the indoor camera into the actual street. While the lens is still
// in the room, keep the outdoor pass just beyond the opaque facade. Once
// both feet and lens clear the jamb, use only the campus renderer. The final
// pose matches the same third-person camera used by normal walking.
export function exteriorFrame(state,e){
 const {goal,portal:q,actor,camera}=e;
 const dx=goal.x-q.x,dz=goal.z-q.z,len=hypot(dx,dz);
 const p=clamp((actor.z-thresholdZ)/len);
 const x=mix(q.x,goal.x,p),z=mix(q.z,goal.z,p);
 const yaw=goal.yaw;
 const at={x,z,belowBridge:false};
 const progress=clamp((camera.z-thresholdZ)/len,.24/len,1);
 const cx=q.x+dx*progress,cz=q.z+dz*progress;
 const slope=f=>{
  const i=min(179,Math.floor(f*180));return mix(e.profile[i],e.profile[i+1],180*f-i);
 };
 const height=e.heights[0];
 const outside=camera.z>thresholdZ+(e.stairs.length?.18:.72);
 const ground=slope(progress);
 // When looking down a long flight of steps, avoid putting the lens
 // inside a tread. The selected runway clears this guard at its end.
 const clearance=max(0,ground+1.06-height-camera.y);
 const view={x:cx,z:cz,y:height+camera.y+clearance,yaw,pitch:camera.pitch-Math.atan2(clearance,3.75),zoom:1};
 return {outside,camera:view,state:{...state,...at,entry:null,room:null,face:yaw,yaw,
  pitch:camera.pitch,first:!outside,mode:'walk',speed:actor.speed,
  zoom:1,steer:0,meeting:null,compare:false,y:0,partner:null,viewPreset:null}};
}
