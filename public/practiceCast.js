// The same articulated campus characters are posed in WebGL and Canvas.
import * as T from './three.module.min.js';
import {stretcher,wheelchair} from './mobilityEquipment.js';
import {portraits} from './practicePortraitData.js';
import {student} from './studentModel.js';
import {lawnDatum} from './lawnRelief.js';

const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const down=v(0,-1,0),pi=Math.PI,mix=T.MathUtils.lerp;
const portraitCache=new Map();
function portraitMesh(data,index,key){
 if(!portraitCache.has(key)){
  const unpack=(str,Type)=>new Type(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(Array.from(unpack(data.p,Int16Array),n=>n/10000),3));
  const channel=n=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
  geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from(unpack(data.c[index],Uint8Array),channel),3));
  geometry.setIndex(new T.BufferAttribute(unpack(data.i,Uint16Array),1));geometry.computeVertexNormals();
  portraitCache.set(key,geometry)
 }
 const m=new T.Mesh(portraitCache.get(key),new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}));
 m.castShadow=m.receiveShadow=true;return m
}
function addPortrait(head,id){
 const n=id-1;head.scale.setScalar(id===2?1.0:1.045);
 head.add(portraitMesh(portraits[0],n,'face'+n),portraitMesh(portraits[id],0,'hair'+n));
 const eyes=[];
 for(const side of [-1,1]){
  const eye=new T.Group();head.add(eye);eye.position.set(side*.034,.152,-.115);
  const sclera=mesh(eye,new T.SphereGeometry(.0124,16,12),0xc3b6a9,0,0,0);
  sclera.scale.set(1,.96,1);
  const iris=mesh(eye,new T.SphereGeometry(.0058,12,8),0x513a2b,0,0,-.011);
  iris.scale.z=.3;eyes.push(eye)
 }
 return eyes
}
function character(group,id,gender,skin,hair,top,color,detail){
 const model=new T.Group(),wardrobe={};
 for(const season of ['winter','spring','summer','fall'])wardrobe[season]={top,bottom:'pants',color,bottomColor:0};
 const actor=student(model,id,id===1?'practice-patient':'practice-staff',{gender,skin,hair,hairColor:1,beard:0,smile:0,bag:false,shoe:id===1?1:0,wardrobe},detail);
 model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});
 const eyes=addPortrait(actor.head,id);
 group.add(model);
 return {...actor,model,eyes}
}

function mesh(parent,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.78}));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
}
function box(parent,color,x,y,z,w,h,d){return mesh(parent,new T.BoxGeometry(w,h,d),color,x,y,z)}
function cable(parent,points,color,r){
 const curve=new T.CatmullRomCurve3(points.map(a=>v(...a)));
 return mesh(parent,new T.TubeGeometry(curve,20,r,6,false),color,0,0,0)
}
function lettering(parent){
 if(typeof document==='undefined')return;
 const c=document.createElement('canvas');c.width=256;c.height=128;
 const g=c.getContext('2d');if(!g)return;
 g.fillStyle='#143c43';g.fillRect(0,0,256,128);
 g.fillStyle='#f8fff9';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText('AED',128,64);
 g.strokeStyle='#82e8ad';g.lineWidth=6;g.beginPath();
 for(const [i,[x,y]] of [[26,95],[77,95],[89,78],[105,109],[120,89],[138,95],[228,95]].entries())i?g.lineTo(x,y):g.moveTo(x,y);
 g.stroke();const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const label=new T.Mesh(new T.PlaneGeometry(.231,.118),new T.MeshBasicMaterial({map}));
 label.rotation.x=-pi/2;label.position.set(0,.102,-.045);parent.add(label)
}
function defibrillator(group,patient){
 const unit=new T.Group(),leads=new T.Group(),pads=new T.Group();
 group.add(unit,leads);patient.torso.add(pads);unit.position.set(.51,0,-.66);
 const dark=0x253a40,yellow=0xf3b72c;
 box(unit,dark,0,.028,0,.33,.054,.35);
 box(unit,yellow,0,.072,0,.326,.052,.345);
 box(unit,dark,0,.095,-.025,.264,.012,.239);
 for(const x of [-.104,.104])box(unit,dark,x,.060,.194,.026,.032,.065);
 box(unit,dark,0,.06,.222,.235,.032,.026);
 lettering(unit);
 for(const [x,c] of [[-.072,0x74bc63],[.075,0xff782d]])mesh(unit,new T.CylinderGeometry(.025,.027,.012,16),c,x,.108,.060);
 for(const [x,y,z,angle] of [[.093,.398,-.116,-.29],[-.155,.223,-.060,.98]]){
  const pad=box(pads,0xe6e8dd,x,y,z,.080,.110,.014);
  pad.rotation.y=angle;
  const mark=box(pad,0x528b90,0,.025,-.008,.042,.009,.005);
  mark.castShadow=false;
 }
 for(const points of [
  [[.385,.057,-.56],[.29,.015,-.68],[.105,.019,-.72],[-.18,.025,-.57],[-.13,.173,-.46],[-.093,.266,-.423]],
  [[.385,.050,-.54],[.36,.013,-.41],[.315,.012,-.24],[.215,.033,-.18],[.16,.201,-.235]]
 ])cable(leads,points,0x465257,.006);
 return {unit,leads,pads}
}

function aim(bone,from,to){
 const local=to.clone().sub(from).normalize().applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
 bone.quaternion.setFromUnitVectors(down,local)
}
function reach(side,target,pole){
 const shoulder=side.shoulder.getWorldPosition(v()),dir=target.clone().sub(shoulder);
 const dist=T.MathUtils.clamp(dir.length(),.075,.528);dir.normalize();
 const bend=pole.clone().sub(shoulder);bend.addScaledVector(dir,-bend.dot(dir)).normalize();
 const axial=(.291**2-.238**2+dist**2)/(2*dist);
 const elbow=shoulder.clone().addScaledVector(dir,axial).addScaledVector(bend,Math.sqrt(Math.max(0,.291**2-axial**2)));
 aim(side.shoulder,shoulder,elbow);
 aim(side.arm,elbow,shoulder.clone().addScaledVector(dir,dist));
}
function helper(actor,kneel,work,press,side,step,t){
 const {model,hips,torso,head,sides}=actor;
 model.position.set(side*mix(.88,.48,kneel),0,side<0?-.30:-.37);
 model.rotation.y=side*pi/2;
 hips.position.y=mix(.909,.446,kneel)-.030*press;
 torso.rotation.x=mix(-.045,-.53-.61*work,kneel)-.05*press;
 head.rotation.x=mix(-.33,.40,kneel);
 const workOrigin=model.parent;
 for(const limb of sides){
  const s=limb.s;
  limb.thigh.rotation.set(.52*kneel,0,s*(.075+.065*kneel));
  limb.calf.rotation.set(-2.04*kneel,0,0);
  limb.shoe.rotation.x=1.02*kneel;
  limb.shoulder.rotation.set(.03*kneel,0,s*.11);
  limb.arm.rotation.set(.26+.55*(1-kneel),0,0);
  limb.wrist.rotation.set(0,0,0);
  if(kneel>.01){
   const goal=workOrigin.localToWorld(v(side*mix(.25,.04,work),mix(.39,.309,work)+s*.018-.048*press,-.30+s*(.125-.104*work)));
   if(step==='check'&&s<0)goal.copy(workOrigin.localToWorld(v(-.17,.30,-.43)));
   const pole=workOrigin.localToWorld(v(side*.75,.56,-.33+s*.40));
   reach(limb,goal,pole);
   if(work>.7)limb.wrist.rotation.x=-.65;
  }
 }
 actor.pose(t,{season:'summer'},{},0)
}
function groundShadow(group,x,z,width,length,texture){
 const shadow=new T.Mesh(new T.PlaneGeometry(width,length),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 shadow.rotation.x=-pi/2;shadow.position.set(x,.005,z);group.add(shadow);return shadow
}
export function createPracticeCast(detail=true){
 const group=new T.Group();group.name='Campus CPR practice';
 const patient=character(group,1,'male',2,1,'summer',4,detail);
 const primary=character(group,2,'female',3,7,'polo',2,detail);
 const partner=character(group,3,'male',1,3,'shirt',1,detail);
 const {unit,leads,pads}=defibrillator(group,patient);
 const cot=stretcher(group),chair=wheelchair(group),bench=new T.Group();group.add(bench);
 box(bench,0x976d4c,-.61,.465,0,.64,.074,.40);
 for(const x of [-.83,-.40])box(bench,0x404c50,x,.229,0,.043,.45,.33);
 let shadows=[];
 if(detail&&typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const grad=g.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'rgba(32,28,26,.42)');grad.addColorStop(1,'rgba(32,28,26,0)');
  g.fillStyle=grad;g.fillRect(0,0,64,64);const tex=new T.CanvasTexture(c);
  shadows=[groundShadow(group,0,0,.68,2.12,tex),groundShadow(group,0,0,.83,.55,tex),groundShadow(group,0,0,.83,.55,tex)];
 }
 let previous,when=0,levels=[0,0];
 function update(p,t){
  const dt=Math.min(.1,Math.max(0,t-when));when=t;
  cot.group.visible=chair.group.visible=bench.visible=false;group.rotation.y=0;
  patient.model.position.set(0,0,0);patient.model.rotation.y=0;patient.model.visible=true;
  primary.model.visible=true;
  for(const mesh of shadows)mesh.visible=p.practice&&!p.mobility;
  if(!p.practice||p.mobility){
   unit.visible=leads.visible=pads.visible=false;group.visible=!p.inside;
   if(p.inside)return;
   group.position.set(p.body.x,p.interior?0:lawnDatum(p.body.x,p.body.z)+.065,p.body.z);
   group.rotation.y=-(p.yaw||0);
   const c=Math.cos(p.yaw||0),sn=Math.sin(p.yaw||0);
   const rel=q=>v((q.x-p.body.x)*c+(q.z-p.body.z)*sn,0,-(q.x-p.body.x)*sn+(q.z-p.body.z)*c);
   const {hips,torso,head,sides}=patient;
   const seated=!!p.mobility;
   patient.pose(t,{season:'summer'},{},0);torso.scale.set(1,1,1);torso.rotation.set(0,0,0);head.rotation.set(0,0,0);
   for(const eye of patient.eyes)eye.scale.y=1;
   const a=seated?p.rise||0:0,slide=p.slide||0,travel=p.travel||0;
   if(seated){
    chair.group.visible=bench.visible=true;chair.update(.26,-travel,p.foldFoot||0,travel);
    patient.model.position.set(mix(-.61,.26,slide),0,-travel);
    hips.rotation.set(0,-.16*Math.sin(pi*slide),0,'YXZ');hips.position.set(0,mix(.58,.91,a),.02);
    torso.rotation.x=-.18*Math.sin(a*pi);head.rotation.y=-.31*(1-slide);head.rotation.x=.022*Math.sin(t*2);
   }else{
    cot.update(p,rel);hips.position.set(0,p.hPatient+.041,0);hips.rotation.set(pi/2,pi,0,'YXZ');
   }
   for(const limb of sides){
    const {s}=limb;limb.thigh.rotation.set(seated?mix(1.53,.06,a):.015,0,s*.055);
    limb.calf.rotation.set(seated?mix(-1.52,-.12,a):-.032,0,0);limb.shoe.rotation.x=seated?.08:.14;
    limb.shoulder.rotation.set(seated?.18:.027,0,s*(seated?.11:.15));limb.arm.rotation.set(seated?1.08:.09,0,0);limb.wrist.rotation.set(0,0,0)
   }
   const off=seated?v():rel(p.responders);partner.model.visible=!seated;
   for(const [i,actor] of [primary,partner].entries()){
    if(!actor.model.visible)continue;
    const side=i?1:-1,walking=seated?(travel>0?1:0):p.walk||0,k=seated?(p.step==='mobilityCheck'?.76*p.examKneel:0):p.checking||0;
    helper(actor,k,0,0,side,'check',t);
    let x=seated?mix(-1.07,.26,slide):off.x+side*mix(.54,.46,k);
    let z=seated?mix(-.13,.58,slide)-travel:off.z+side*.40;
    // Approach on the outsides of the rails. To examine the head, the
    // second responder walks around the end before moving in laterally.
    const fromHead=!seated&&i===1?k:0;
    if(!seated){
     const deck=rel(p.cot);
     if(i===0)x=Math.min(x,deck.x-.64);
     else{
      const outside=Math.max(x,deck.x+.66),besideHead=off.x+.13;
      const roundEnd=T.MathUtils.smoothstep(fromHead,0,.53);
      const comeInside=T.MathUtils.smoothstep(fromHead,.55,1);
      z=mix(z,Math.min(off.z-.98,deck.z-1.30),roundEnd);
      x=mix(outside,besideHead,comeInside);
     }
    }
    actor.model.position.set(x,0,z);actor.model.rotation.y=seated?mix(-pi*.4,0,slide):mix(side*pi/2,pi-.22,fromHead);
    if(!seated&&walking>.1&&Number.isFinite(p.travelYaw)){
     const turn=p.travelYaw-(p.yaw||0),forward=-turn;
     const base=side*pi/2,delta=Math.atan2(Math.sin(forward-base),Math.cos(forward-base));
     actor.model.rotation.y=base+delta*walking;
    }
    actor.hips.position.y-=walking*.016*(1-Math.cos(t*8));
    if(!seated)actor.torso.rotation.x-=.23*k;
    for(const limb of actor.sides){
     const stride=Math.sin(t*7+limb.s*1.57+i);
     if(walking){limb.thigh.rotation.x+=.32*walking*stride;limb.calf.rotation.x-=.37*walking*Math.max(0,stride);limb.shoe.rotation.x+=.12*walking*stride}
     let target;
     if(seated){
      if(slide>.82)target=v(.26+limb.s*.245,.965,.33-travel);
      else target=v(patient.model.position.x-.17,.83+a*.21,limb.s*.09-travel)
     }else if(k>.2){
      const approach=rel(p.responders);
      target=fromHead>.3?v(approach.x+limb.s*.11,p.hPatient+.20,approach.z-.57):
       v(approach.x+side*.17,p.hPatient+.19,approach.z+side*.31+limb.s*.07)
     }else{
      const deck=rel(p.cot);target=v(deck.x+side*.34,p.lift+.17,deck.z+side*.34+limb.s*.10)
     }
     reach(limb,group.localToWorld(target),group.localToWorld(v(x+side*.31,1.06,z+limb.s*.33)))
    }
   }
   previous=undefined;return
  }
  group.visible=true;
  const {step,collapse,compress}=p,late=p.aed&&step!=='pads',exposed=late;
  group.position.set(p.body.x,lawnDatum(p.body.x,p.body.z)+.077,p.body.z);
  const {hips,torso,head,sides}=patient;
  hips.rotation.order='YXZ';hips.rotation.set(collapse*pi/2,pi,0,'YXZ');
  hips.position.set(0,mix(.91,.151,collapse),.84*(1-collapse));
  torso.rotation.x=-.095*Math.sin(collapse*pi);
  torso.scale.z=1-.22*compress;
  head.rotation.y=.065*collapse;
  for(const l of sides){
   l.shoulder.rotation.set(.02,0,l.s*(.12+.13*collapse));l.arm.rotation.x=.08;
   l.thigh.rotation.set(.02*collapse,0,l.s*.047);l.calf.rotation.x=-.044*collapse;l.shoe.rotation.x=.12*collapse
  }
  for(const eye of patient.eyes)eye.scale.y=collapse>.86?.2:1;
  patient.pose(t,{season:'summer',cprExposure:exposed},{eyesClosed:collapse>.85},0);
  const secondCompress=step==='pads'||step==='handoff';
  const firstCompress=step==='compress'||step==='resume';
  const targets=[p.standClear?0:1,secondCompress?1:0];
  partner.model.visible=p.aed||step==='stable';
  unit.visible=p.aed;pads.visible=leads.visible=p.pads;
  for(let i=0;i<2;i++){
   if(previous===undefined||p.elapsed<.05&&previous===step)levels[i]=targets[i];
   else levels[i]=mix(levels[i],targets[i],1-Math.exp(-dt*11));
   if(Math.abs(levels[i]-targets[i])<.004)levels[i]=targets[i];
  }
  // Withdraw immediately on an AED clear cue. Nobody touches the patient
  // during rhythm analysis or shock delivery.
  if(['clear','analyse','shock'].includes(step))levels=[0,0];
  helper(primary,levels[0],firstCompress?1:0,firstCompress?compress:0,-1,step,t);
  if(partner.model.visible)helper(partner,levels[1],secondCompress?1:0,secondCompress?compress:0,1,step,t);
  if(shadows.length){
   for(const [i,a] of [primary,partner].entries()){shadows[i+1].position.x=a.model.position.x;shadows[i+1].position.z=a.model.position.z;shadows[i+1].visible=a.model.visible}
  }
  previous=step
 }
 return {group,update}
}
