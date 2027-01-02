// Coordinates here are metres in the patient's frame, with the head at -Z.
// The same contact solver drives the low-detail cast on phones.
import * as T from './three.module.min.js';
import {blend,ramp,scoopEnd,cotEnd,gripWidth,supportPose} from './transferMotion.js';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const down=v(0,-1,0),up=v(0,1,0),pi=Math.PI;
const yawQuat=a=>new T.Quaternion().setFromAxisAngle(up,a);
function aim(bone,to){
 const direction=bone.parent.worldToLocal(to.clone()).sub(bone.position).normalize();
 bone.quaternion.setFromUnitVectors(down,direction);
}
function twoBones(first,second,target,pole){
 const start=first.getWorldPosition(v()),dir=target.clone().sub(start);
 const lenA=second.position.length(),lenB=second.children[0].position.length();
 const d=T.MathUtils.clamp(dir.length(),Math.abs(lenA-lenB)+.001,lenA+lenB-.0001);
 dir.normalize();const bend=pole.clone().sub(start);
 bend.addScaledVector(dir,-bend.dot(dir)).normalize();
 const axial=(lenA*lenA-lenB*lenB+d*d)/(2*d);
 const middle=start.clone().addScaledVector(dir,axial).addScaledVector(bend,Math.sqrt(Math.max(0,lenA*lenA-axial*axial)));
 aim(first,middle);aim(second,target);
}
function setWorldRotation(bone,world){
 bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world))
}
function contact(group,limb,position,angle,closed,pole){
 const orientation=group.getWorldQuaternion(new T.Quaternion()).multiply(yawQuat(angle));
 // Align the centre of the closed hand with the cylinder, accounting for
 // the offset from the wrist joint to the fingers wrapped beneath it.
 const offset=v(-limb.s*.024,-.071,-.006).applyQuaternion(orientation);
 const wrist=group.localToWorld(position.clone()).sub(offset);
 twoBones(limb.shoulder,limb.arm,wrist,group.localToWorld(pole));
 setWorldRotation(limb.wrist,orientation);
 limb.grip.rotation.z=-limb.s*1.09*closed;
 limb.fingertips.rotation.z=-limb.s*1.18*closed;
}
function groundFeet(group,actor,x,z,angle,stance,clock,moving,cross){
 const orientation=group.getWorldQuaternion(new T.Quaternion()).multiply(yawQuat(angle));
 for(const limb of actor.sides){
  const side=limb.s,beat=clock+side*pi/2;
  const step=Math.sin(beat)*moving,air=Math.max(0,Math.cos(beat))*moving;
  const carrying=cross>0&&cross<1;
  const local=v(side*(.14+.035*stance),.089+(carrying?0:.048*air),side*.053+(carrying?0:step*.16));
  local.applyAxisAngle(up,angle);local.x+=x;local.z+=z;
  if(carrying){
   // Two short side steps per foot across the 92 cm gap. During the
   // other foot's swing this sole is stationary in pavement coordinates.
   const first=side<0?0:.25;
   const a=ramp(cross,first,first+.25),b=ramp(cross,first+.5,first+.75);
   local.x+=.46*(a+b)-.92*cross;
   local.y+=.048*(Math.sin(pi*a)+Math.sin(pi*b));
  }
  const knee=v(side*.184,.35,-.71).applyAxisAngle(up,angle);knee.x+=x;knee.z+=z;
  twoBones(limb.thigh,limb.calf,group.localToWorld(local),group.localToWorld(knee));
  setWorldRotation(limb.shoe,orientation);
 }
}
export function poseTransferCrew(group,actor,i,p,deck,t){
 const end=i?1:-1,m=p.motion,baseAngle=i?0:pi;
 const hold=supportPose(p,deck),f=p.progress||0;
 const exam=p.stage===1?p.checking:m?1-m.take:0;
 const strap=m?Math.max(m.buckle,m.cotBuckle):0;
 const onCot=m?ramp(f,.66,.765):1;
 const workingScoop=m?1-onCot:0;
 const workX=blend(deck.x,hold.x,workingScoop),workZ=blend(deck.z,hold.z,workingScoop);
 const endZ=workZ+end*blend(cotEnd,scoopEnd,workingScoop);
 const anchorY=blend(p.lift-.01,hold.y+.058,workingScoop);
 // Walk around the end of the equipment to inspect or secure the patient.
 // The lead works at the shoulder, the partner at the hips and legs.
 const beside=Math.max(exam,strap),around=ramp(beside,0,.49),along=ramp(beside,.46,1);
 const sideZ=i?.32:-.45;
 let x=blend(workX,-.48,around);
 let z=blend(endZ+end*.235,sideZ,along);
 const angle=baseAngle+(i?-1:1)*pi*.5*around;
 const focusY=blend(anchorY,exam>.01?.265:p.hPatient+.105,beside);
 const walk=p.stage===1?(1-ramp(f,.43,.52)):p.stage===2?(4*m.cross*(1-m.cross)+4*m.roll*(1-m.roll)+3*m.load*(1-m.load)):p.walk||0;
 const reposition=4*beside*(1-beside);
 const moving=Math.min(1,walk+reposition);
 const deep=1-ramp(focusY,.12,.9);
 const bob=.012*moving*Math.cos(t*7.1+i);
 actor.model.position.set(x,0,z);actor.model.rotation.set(0,angle,0);
 actor.hips.position.set(0,blend(.89,.37,deep)+bob,0);actor.hips.rotation.set(0,0,0);
 actor.torso.rotation.set(-blend(.12,1.04,deep)+.016*Math.sin(t*2+i),0,0);
 actor.head.rotation.set(.22*deep-.12+.027*Math.sin(t*1.9+i),.06*Math.sin(t*1.35+i),0);
 groundFeet(group,actor,x,z,angle,deep,t*6.2+i,moving,m?.cross||0);
 for(const limb of actor.sides){
  // Anatomical left/right changes with which end the responder faces.
  const k=limb.s*(i?1:-1);
  const handle=v(workX+k*(gripWidth+workingScoop*hold.open),anchorY,endZ);
  const checkTarget=i?v(-.17,p.hPatient+.13,.33+limb.s*.16):
   v(-.14,p.hPatient+.153,-.40+limb.s*.106);
  const nearHand=i?limb.s>0:limb.s<0;
  if(!nearHand&&exam>.01)checkTarget.x=-.34;
  const beltTarget=v(-.20,p.hPatient+.16,(i?.32:-.32)+limb.s*.08);
  const task=exam>strap?checkTarget:beltTarget;
  // Hands release before changing stations. Keep arms in reach of the
  // moving torso, then settle the palms at their new target.
  const rest=v(limb.s*.17,.46,-.22).applyAxisAngle(up,angle);
  rest.x+=x;rest.z+=z;
  const position=handle.lerp(rest,ramp(beside,0,.24)).lerp(task,ramp(beside,.62,1));
  const handYaw=angle+limb.s*pi*.5;
  const pole=v(limb.s*.42,.48,.02).applyAxisAngle(up,angle);pole.x+=x;pole.z+=z;
  contact(group,limb,position,handYaw,blend(1,.18,beside),pole);
 }
 actor.pose(t,{season:'spring'},{},0);
}
