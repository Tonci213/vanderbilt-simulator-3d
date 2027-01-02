import {transferMotion,supportHeight} from './transferMotion.js';
import {createPracticeCast} from './practiceCast.js';
// One joint and equipment pose is consumed by the GPU and Canvas renderers.
const mix=(a,b,k)=>a+(b-a)*k;
export const ease=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
const phase=(n,a,b)=>ease((n-a)/(b-a));
export function rescuePose(stage,f,patient,rear,inside,van,apron,target){
 const point=(a,b,k)=>({x:mix(a.x,b.x,k),z:mix(a.z,b.z,k)});
 const side={x:patient.x+.92*Math.cos(van.yaw),z:patient.z+.92*Math.sin(van.yaw)};
 const arrival=phase(f,.04,.52);
 // Stay alongside the vehicle until the full cot and the head-end
 // responder have cleared its back corner, then line up with the doors.
 const forward={x:-Math.sin(van.yaw),z:Math.cos(van.yaw)};
 const rearClear={x:rear.x+.98*forward.x,z:rear.z+.98*forward.z};
 const dz=(rearClear.x-side.x)*forward.x+(rearClear.z-side.z)*forward.z;
 const corner={x:side.x+dz*forward.x,z:side.z+dz*forward.z};
 function besideVan(k){
  const path=[side,corner,rearClear,rear];
  const lengths=path.slice(1).map((q,i)=>Math.hypot(q.x-path[i].x,q.z-path[i].z));
  const d=k*lengths.reduce((a,b)=>a+b,0);
  let start=0;
  for(let i=0;i<lengths.length;i++){
   const length=lengths[i],next=start+length;
   if(i<lengths.length-1){
    const r=Math.min(.48,length*.45,lengths[i+1]*.45);
    if(r>.0001&&Math.abs(d-next)<=r){
     const a=point(path[i],path[i+1],1-r/length),b=point(path[i+1],path[i+2],r/lengths[i+1]);
     const u=(d-next+r)/(2*r);
     return point(point(a,path[i+1],u),point(path[i+1],b,u),u);
    }
   }
   if(d<=next&&length>.0001)return point(path[i],path[i+1],(d-start)/length);
   start=next;
  }
  return rear;
 }
 let motion,cot,body,responders,lift=.23,hPatient=.12,secured=0,checking=0,walk=0,yaw=van.yaw,fold=0;
 if(stage===1){
  cot=besideVan(1-arrival);body=patient;responders=point(rear,patient,arrival);
  checking=phase(f,.51,.82);walk=1-arrival;lift=.23+.57*(1-phase(f,.49,.62));
 }else if(stage===2){
  motion=transferMotion(f);
  const {cross,raise,roll,load,cotBelt}=motion;
  cot=point(besideVan(roll),inside,load);lift=.23+.68*raise;
  body=cross<1?point(patient,side,cross):cot;
  hPatient=supportHeight(motion,lift);responders=body;secured=cotBelt;
  checking=1-raise;walk=roll>0&&load<1?1:0;fold=load;
 }else{
  const out=phase(f,.09,.32),park=phase(f,.32,.76),arrive=phase(f,.76,1);
  cot=point(point(point(inside,rear,out),apron,park),target,arrive);
  body=responders=cot;lift=.91;hPatient=lift+.18;secured=1;walk=out>0?1:0;fold=1-out;
 }
 const travel=stage===1?[rear,patient]:stage===2?[side,rear]:[apron,target];
 const travelYaw=Math.atan2(travel[1].x-travel[0].x,travel[0].z-travel[1].z);
 return {stage,progress:f,motion,cot,body,responders,lift,hPatient,secured,checking,walk,yaw,travelYaw,fold,inside:stage===2&&f>.998||stage===4&&f<.10};
}
const uniform='#217984', navy='#243849', trim='#e8c96c', metal='#acbfc1', skin='#a87353',purple='#766997';
export function rescueParts(p,t,emit){
 if(!p||p.inside)return;
 const yaw=p.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
 let posingBody=false;
 const local=(o,x,y,z)=>{
  if(posingBody&&p.collapse!=null&&p.collapse<1){
   const a=(1-p.collapse)*Math.PI*.5,foot=.83;
   const bend=Math.sin(p.collapse*Math.PI)*Math.max(0,.48-Math.abs(z-.34))*.42;
   const dy=y-.055,dz=z-foot;
   y=.055+dy*Math.cos(a)-dz*Math.sin(a)-bend;
   z=foot+dy*Math.sin(a)+dz*Math.cos(a)+bend;
  }
  return [o.x+c*x-s*z,y,o.z+s*x+c*z];
 };
 const bone=(o,col,a,b,r,d=r)=>emit(col,local(o,...a),local(o,...b),r,d);
 const ball=(o,col,x,y,z,r)=>bone(o,col,[x,y-r*.10,z],[x,y+r*.10,z],r,r);
 function cot(o){
  const h=p.lift;
  bone(o,'#d9dfda',[0,h,-.84],[0,h,.84],.34,.070);
  bone(o,'#eff3ef',[0,h+.075,-.72],[0,h+.075,-.53],.28,.07);
  for(const side of [-1,1]){
   const x=side*.34;
   bone(o,metal,[x,h-.07,-1.0],[x,h-.07,1.0],.035);
   bone(o,trim,[x,h+.095,-.48],[x,h+.095,.49],.026);
   for(const sign of [-1,1]){
    const bottom=mix(.13,h-.12,p.fold||0);
    bone(o,metal,[x,h-.07,sign*.48],[x,bottom,-sign*.53],.023);
    ball(o,'#30393d',x,bottom,-sign*.55,.082);
   }
  }
 }
 if(p.cot)cot(p.cot);
 const h=p.hPatient,body=p.body,press=p.compress||0;
 // Head and feet stay on the same support throughout the transfer.
 posingBody=true;ball(body,skin,0,h+.11,-.69,.124);
 bone(body,p.aed?skin:purple,[0,h+.12,-.46],[0,h+.12-.055*press,-.12],.205,.136);
 bone(body,navy,[0,h+.09,-.10],[0,h+.09,.19],.178,.115);
 for(const k of [-1,1]){
  bone(body,navy,[k*.09,h+.09,.17],[k*.10,h+.07,.50],.081);
  bone(body,navy,[k*.10,h+.07,.49],[k*.09,h+.045,.78],.061);
  bone(body,'#474543',[k*.09,h+.05,.76],[k*.09,h+.13,.84],.062);
  bone(body,purple,[k*.16,h+.12,-.43],[k*.23,h+.07,-.20],.062);
  bone(body,skin,[k*.23,h+.07,-.20],[k*.18,h+.07,.02],.043);
 }
 if(p.secured>.5)for(const z of [-.13,.24,.58])bone(body,'#405567',[-.18,h+.212,z],[.18,h+.212,z],.023,.018);
 posingBody=false;
 function attendant(k){
  const o=p.responders,stride=p.walk*Math.sin(t*6.3+k)*.17;
  const single=p.practice&&k===-1;
  const kneel=p.standClear?0:single?1:p.checking;
  const x=k*(p.standClear?1.16:single?.47:.60),z=single?-.26:k*.34;
  const hip=.93-.39*kneel,shoulder=hip+.43-.075*kneel;
  const tilt=x-k*.12*kneel;
  const suit=single?'#497eae':uniform;
  bone(o,suit,[x,hip,z],[tilt,shoulder-.042*press,z],.174,.12);
  bone(o,trim,[x,hip+.21,z],[x,hip+.241,z],.175,.124);
  ball(o,skin,tilt-k*.04*kneel,shoulder+.13-.04*press,z,.106);
  for(const j of [-1,1]){
   const legX=x+j*.085,kneeZ=z+stride*j-.16*kneel;
   bone(o,navy,[legX,hip,z],[legX,.46-.28*kneel,kneeZ],.086);
   bone(o,navy,[legX,.46-.28*kneel,kneeZ],[legX,.10,z-stride*j+.18*kneel],.066);
   bone(o,'#253238',[legX,.077,z-stride*j+.16*kneel],[legX,.077,z-stride*j+.01*kneel],.073);
   const palmX=p.standClear?x:single?(p.assess?-.18:-.025):k*(kneel>.4?.17:.35);
   const palmY=p.standClear?.89:single?h+.25-.055*press:(kneel>.4?h+.20:(p.lift??.64)+.11);
   const palmZ=single?(p.assess?-.51:-.30)+j*.015:z+j*.12;
   const elbow=[mix(tilt,palmX,.5)-k*.04, mix(shoulder,palmY,.53)+(single?0:.04),mix(z+j*.12,palmZ,.5)];
   bone(o,suit,[tilt,shoulder-.04*press,z+j*.12],elbow,.058);
   bone(o,skin,elbow,[palmX,palmY,palmZ],.045);ball(o,skin,palmX,palmY,palmZ,.047);
  }
 }
 if(p.responders){attendant(-1);if(!p.practice||p.padAssist)attendant(1)}
 if(p.aed){
  bone(body,'#dcaa41',[.51,.12,-.74],[.51,.12,-.48],.148,.075);
  if(p.pads)for(const [x,z] of [[-.092,-.40],[.14,-.17]])bone(body,'#e7e9e6',[x,h+.25,z-.032],[x,h+.25,z+.032],.041,.018);
 }
}
export function crewRenderer(T,scene){
 const group=new T.Group(),shape=new T.SphereGeometry(1,10,8),up=new T.Vector3(0,1,0),dir=new T.Vector3(),meshes=[],mats=new Map();
 group.name='Emergency care team';scene.add(group);
 let practice;
 return (pose,t,stage=scene)=>{
  if(pose?.body&&pose.responders){
   practice??=createPracticeCast();
   if(practice.group.parent!==stage)stage.add(practice.group);
   practice.group.visible=true;group.visible=false;practice.update(pose,t);return
  }
  if(practice)practice.group.visible=false;
  group.visible=!!pose;if(!pose)return;
  if(group.parent!==stage)stage.add(group);
  let i=0;
  rescueParts(pose,t,(color,a,b,r,d)=>{
   if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
   const m=meshes[i]??new T.Mesh(shape,mats.get(color));
   if(!meshes[i]){meshes.push(m);group.add(m)}
   i++;m.visible=true;m.material=mats.get(color);
   dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();
   m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
   // Roll flat pads to keep their broad axis horizontal.
   if(d!==r&&Math.hypot(dir.x,dir.z)>.001){
    const right=new T.Vector3(dir.z,0,-dir.x).normalize();dir.normalize();
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,dir,right.clone().cross(dir)));
   }else m.quaternion.setFromUnitVectors(up,dir.normalize());
   m.scale.set(r,len*.5+Math.min(r,d)*.72,d);
  });
  for(;i<meshes.length;i++)meshes[i].visible=false;
 };
}
export function crewCanvas(pose,t,project,g){
 if(!pose)return;
 const parts=[];
 rescueParts(pose,t,(color,a,b,r,d)=>{
  const j=project(...a),k=project(...b),side=project(a[0],a[1]+Math.max(.1,Math.min(r,d)),a[2]);
  if(j&&k&&side)parts.push({j,k,color,width:Math.max(1,Math.abs(side.y-j.y)*2*r/Math.max(.1,Math.min(r,d))),order:-(j.depth+k.depth)*.5});
 });
 g.save();g.globalAlpha=1;g.lineCap='round';
 for(const {j,k,color,width} of parts.sort((a,b)=>a.order-b.order)){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(j.x,j.y);g.lineTo(k.x,k.y+.01);g.stroke();
 }
 g.restore();
}

// Keep the treatment area on the camera side of the ambulance. Once the
// patient reaches the rear doors, look through the opening from the apron.
export function treatmentCamera(subject,van,blocked=()=>false){
 const right=[Math.cos(van.yaw),Math.sin(van.yaw)],rear=[-right[1],right[0]];
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 const delta=[subject.x-van.x,subject.z-van.z];
 let sx=subject.x,sz=subject.z;
 if(Math.abs(dot(delta,right))<1.7&&dot(delta,rear)>.5&&dot(delta,rear)<3.6){
  sx=van.x+rear[0]*3.56;sz=van.z+rear[1]*3.56;
 }
 const dx=sx-van.x,dz=sz-van.z;
 const az=Math.atan2(dz,dx);
 for(const distance of [3.65,2.7,1.85]){
  for(const turn of [.27,-.27,.64,-.64,1.05,-1.05,0,1.50,-1.50]){
   const vx=Math.cos(az+turn),vz=Math.sin(az+turn);
   let safe=true;
   for(let j=1;j<=9;j++){
    const x=sx+vx*distance*j/9,z=sz+vz*distance*j/9,p=[x-van.x,z-van.z];
    if((Math.abs(dot(p,right))<1.5&&Math.abs(dot(p,rear))<3.32)||blocked(x,z)){
     safe=false;break;
    }
   }
   if(safe){
    const x=sx+vx*distance,z=sz+vz*distance;
    return {x,z,y:2.05,yaw:Math.atan2(sx-x,z-sz),pitch:Math.atan2(.61-2.05,distance),zoom:1};
   }
  }
 }
 return {x:sx+rear[0]*1.8,z:sz+rear[1]*1.8,y:4.3,yaw:Math.atan2(-rear[0],rear[1]),pitch:-1.11,zoom:1};
}
