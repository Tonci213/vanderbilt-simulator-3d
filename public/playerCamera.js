// A third-person orbit is a camera, not the player's position or facing.
// Let a clear alternative side of the actor win when a building blocks the
// preferred view. Even in a narrow passage keep a close overhead view.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const safeOrbitPitch=p=>clamp(Number.isFinite(p)?p:-.16,-.90,.35);
export const cameraDistance=d=>clamp(Number.isFinite(d)?d:4.16,2.65,7.5);
export const angles={back:0,left:-Math.PI/2,front:Math.PI,right:Math.PI/2};
export function isPlayerOrbit(s){return !s.first&&s.mode==='walk'&&!s.entry&&!s.meeting&&!s.boardCamera&&!s.tourShot&&!s.drone&&!s.onBus&&!s.viewPreset&&!s.incident}
export function orbitFrame(s,blocked){
 const distance=cameraDistance(s.cameraDistance),yaw=Number.isFinite(s.yaw)?s.yaw:0;
 const point=(a,d)=>[s.x-Math.sin(a)*d,s.z+Math.cos(a)*d];
 const look=safeOrbitPitch(s.pitch);
 const liftFor=d=>Math.max(.85,d*Math.tan(clamp(.24-look,.12,1.04)));
 const clear=(a,d)=>{
  for(let r=.30;r<=d+.0001;r+=.30){const [x,z]=point(a,Math.min(r,d));if(blocked(x,z,1.04+liftFor(d)*r/d))return false}
  return !blocked(...point(a,d),1.04+liftFor(d))
 };
 let best=null;
 // Prefer the user's exact angle, then an adjacent side if an obstacle
 // would otherwise force the camera inside the avatar.
 const distances=[...new Set([distance,Math.min(distance,3.2),2.5,1.75,1.15,.82])];
 // Keep the requested street-view direction when a wall only requires a
 // shorter boom. Swing around the visitor when that direction is obstructed.
 search:for(const angles of [[0],[Math.PI/6,-Math.PI/6],[Math.PI/3,-Math.PI/3,Math.PI/2,-Math.PI/2,Math.PI]]){
  for(const d of distances){
   if(d<1.75&&angles.length<3)continue;
   for(const a of angles)if(clear(yaw+a,d)){
    best={yaw:yaw+a,back:d};break search;
   }
  }
 }
 best??={yaw,back:.48,score:0};
 const [x,z]=point(best.yaw,best.back);
 const lift=liftFor(best.back);
 return {x,z,yaw:best.yaw,back:best.back,lift,target:1.04,pitch:-Math.atan2(lift,best.back)};
}
// The collision hulls do not change while a stationary player is viewing
// the same angle. Avoid repeating collision sweeps on every mobile frame.
export function orbitResolver(){
 let key=null,frame=null;
 return (s,blocked)=>{const k=[s.x,s.z,s.yaw,s.pitch,s.cameraDistance,s.room?.id,s.room?.floor].join('|');
  if(k!==key){key=k;frame=orbitFrame(s,blocked)}return frame
 }
}
// Mobile Safari pauses requestAnimationFrame during tab or UI transitions.
// Do not apply a long stale frame as one burst of user movement.
export function movementDelta(seconds,phone){return clamp(Number.isFinite(seconds)?seconds:0,0,phone?.18:.85)}
// World location recovery is only for invalid numeric/out-of-map state, not
// for valid jumps, slopes, roads, or interior coordinates.
export function keepPlayerInBounds(s,bounds,last){
 if(s.room||s.onBus||s.entry||s.liftRide||s.drone)return true;
 const [xmin,xmax,zmin,zmax]=bounds;
 const valid=Number.isFinite(s.x)&&Number.isFinite(s.z)&&Number.isFinite(s.y)&&s.x>=xmin&&s.x<=xmax&&s.z>=zmin&&s.z<=zmax;
 if(valid){if(!Number.isFinite(s.yaw))s.yaw=Number.isFinite(last.yaw)?last.yaw:0;if(!Number.isFinite(s.face))s.face=s.yaw;last.x=s.x;last.z=s.z;last.yaw=s.yaw;return true}
 if(Number.isFinite(last.x)&&Number.isFinite(last.z)){s.x=last.x;s.z=last.z;s.y=0;s.yaw=last.yaw;s.face=last.yaw;s.speed=0;s.steer=0;s.belowBridge=false;return false}
 return false
}
export function mapPlayerPoint(x,y,w,h,pad){
 if(!Number.isFinite(x)||!Number.isFinite(y))return null;
 const dx=x-w/2,dy=y-h/2,ratio=Math.min(1,(w/2-pad)/Math.max(Math.abs(dx),.001),(h/2-pad)/Math.max(Math.abs(dy),.001));
 return {x:w/2+dx*ratio,y:h/2+dy*ratio,offscreen:ratio<.999999,bearing:Math.atan2(dx,-dy)}
}
