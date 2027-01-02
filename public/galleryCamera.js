import {bridgeUV} from './peabodyFrame.js';

// Camera headroom above the north walkway and the adjoining covered gallery.
// Measure the boom relative to the elevated walkway, including on a bicycle.
export function galleryCamera(s, blocked){
  if(s.first||s.room||s.belowBridge||s.entry||s.meeting||s.boardCamera||s.tourShot||s.drone||s.onBus||s.incident)return null;
  if(!['walk','bike','scooter','skate'].includes(s.mode))return null;
  const [u,v]=bridgeUV(s.x,s.z);
  const north=u>=-105&&u<=-30&&Math.abs(v+71.5)<2.5;
  const east=Math.abs(u+27.35)<3.2&&v>=-64&&v<=-35;
  if(!north&&!east)return null;
  const yaw=s.yaw, target=s.mode==='bike'?1.10:1.17;
  const lift=.82, desired=Math.min(3.65,s.cameraDistance||3.65);
  const dx=-Math.sin(yaw),dz=Math.cos(yaw);
  let back=desired;
  for(let d=.27;d<=desired+.2;d+=.22){
    const r=Math.min(d,desired);
    if(blocked(s.x+dx*r,s.z+dz*r,target+lift*r/desired)){
      back=Math.max(.45,r-.23);break;
    }
  }
  const rise=Math.max(.28, lift*back/desired);
  return {x:s.x+dx*back,z:s.z+dz*back,yaw,back,lift:rise,target,pitch:-Math.atan2(rise,back)};
}
