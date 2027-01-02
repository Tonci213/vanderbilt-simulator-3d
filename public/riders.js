import {decks,deckId} from './skate.js';
import {cartBody,trolleyBody,cartOccupants,seats,tires,guardPanels,boardingPose} from './tourCart.js';
import {createTapPose} from './tapPose.js';
import {student} from './studentModel.js';
import {familyLook} from './looks.js';
import * as THREE from './three.module.min.js';

// The student, bike and shuttle share a right-handed, -Z forward frame.
// Bake the colored primitives of each rigid part together to keep crowds inexpensive.
const {sin, cos, atan2, acos, hypot, sqrt, PI} = Math;
const TAU=PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const dark=0x1c2029, ink=0x10141a, rubber=0x26292e, gold=0xf3b231,
      ivory=0xfff2d4, white=0xf7f8f2, steel=0x778493, chrome=0xc6d1d6, glass=0x304e61;
const matte = new THREE.MeshLambertMaterial({vertexColors:true, flatShading:true});
const basic = new Map();
const geo = (key, create) => {
  if(!basic.has(key)) basic.set(key,create().toNonIndexed());
  return basic.get(key);
};
const node=(parent,x=0,y=0,z=0)=>{
  const out=new THREE.Group();
  out.position.set(x,y,z);
  parent.add(out);
  return out;
};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const up=V(0,1,0);
function parts(parent) {
  const pos=[],rgb=[];
  const mat=new THREE.Matrix4(),v=new THREE.Vector3(),color=new THREE.Color();
  function stamp(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    color.set(c);
    const q=rx?.isQuaternion ? rx : new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz));
    mat.compose(V(x,y,z),q,V(w,h,d));
    const a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(mat);
      pos.push(v.x,v.y,v.z);
      rgb.push(color.r,color.g,color.b);
    }
  }
  const box=(c,...p)=>stamp(geo('box',()=>new THREE.BoxGeometry()),c,...p);
  const oval=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=9)=>
    stamp(geo('o'+n,()=>new THREE.SphereGeometry(1,n,Math.ceil(n*.66))),c,x,y,z,w,h,d,rx,ry,rz);
  const cyl=(c,x,y,z,r,length,rx=0,ry=0,rz=0,n=12)=>
    stamp(geo('c'+n,()=>new THREE.CylinderGeometry(1,1,1,n)),c,x,y,z,r,length,r,rx,ry,rz);
  const ring=(c,x,y,z,r,t,rx=0,ry=0,rz=0,n=24)=>
    stamp(geo('r'+[r,t,n],()=>new THREE.TorusGeometry(r,t,6,n)),c,x,y,z,1,1,1,rx,ry,rz);
  function beam(c,a,b,r,n=7){
    const aa=V(...a),bb=V(...b);
    const mid=aa.clone().lerp(bb,.5),len=bb.distanceTo(aa);
    cyl(c,...mid.toArray(),r,len,new THREE.Quaternion().setFromUnitVectors(up,bb.sub(aa).normalize()),0,0,n);
  }
  // Stacked rounded outlines. Rings run from low to high along the y axis.
  function loft(c,x,y,z,rows,n=10,pow=.74) {
    const shape=t=>Math.sign(t)*Math.pow(Math.abs(t),pow);
    color.set(c);
    const face=(a,b,d)=>{pos.push(...a,...b,...d);for(let i=0;i<3;i++) rgb.push(color.r,color.g,color.b)};
    const rings=rows.map(([dy,rx,rz,dz=0,dx=0])=>Array.from({length:n},(_,i)=>{
      const a=(i+.5)*TAU/n;
      return [x+dx+rx*shape(cos(a)),y+dy,z+dz+rz*shape(sin(a))];
    }));
    for(let k=1;k<rows.length;k++){
      const l=rings[k-1],u=rings[k];
      for(let i=0;i<n;i++){const j=(i+1)%n; face(l[i],u[i],u[j]);face(l[i],u[j],l[j]);}
    }
    const b=rings[0],t=rings[rows.length-1];
    for(let i=2;i<n;i++){face(b[0],b[i-1],b[i]);face(t[0],t[i],t[i-1]);}
  }
  function panel(c,a,b,d,e){
    color.set(c);
    pos.push(...a,...b,...d,...a,...d,...e);
    for(let i=0;i<6;i++)rgb.push(color.r,color.g,color.b)
  }
  function build(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,matte);
    m.castShadow=m.receiveShadow=true;
    parent.add(m);
    return m;
  }
  return {box,oval,cyl,ring,beam,loft,panel,build};
}

// Solve in the sagittal plane. The foot has independent pitch to plant on the ground.
function leg(side,dy,dz,pitch=0){
  const a=.425,b=.412,d=clamp(hypot(dy,dz),.02,a+b-.00001);
  side.thigh.rotation.x=atan2(-dz,-dy)+acos(clamp((a*a+d*d-b*b)/(2*d*a),-1,1));
  side.calf.rotation.x=-acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
  side.shoe.rotation.x=pitch-side.thigh.rotation.x-side.calf.rotation.x;
}
function reach(side,pitch,y,z,spread){
  const dy=y-.437*cos(pitch),dz=z-.437*sin(pitch);
  const a=.291,b=.29,d=clamp(hypot(dy,dz),.025,a+b-.0001);
  side.shoulder.rotation.x=atan2(-dz,-dy)-acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1))-pitch;
  side.arm.rotation.x=acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
  side.shoulder.rotation.z=side.s*spread;
}
// Seasonal extras are rigid and attached to existing animated bones. Each
// accessory is constructed once, then toggled as the simulated weather shifts.
function umbrellaMesh(torso,variant){
  const p=parts(torso);
  const fabric=[gold,0xa23739,0x285472,0x198481,0xdd843d,0x56375c][variant%6];
  const top=[.176,1.47,-.042];
  p.beam(chrome,[.253,.202,-.253],top,.009);
  p.beam(dark,[.256,.151,-.261],[.241,.40,-.223],.018);
  p.cyl(ink,top[0],1.485,top[2],.018,.075);
  p.loft(fabric,.176,.13,-.042,[
    [1.085,.543,.543],[1.228,.424,.424],[1.315,.195,.195],[1.34,.039,.039]
  ],10,1);
  // A low-contrast edge hem and ribs follow the ten panels.
  for(let i=0;i<10;i++){
    const point=(r,y,k)=>[top[0]+r*cos(k*TAU/10),y+.13,top[2]+r*sin(k*TAU/10)];
    const k=i+.5;
    p.beam(dark,point(.543,1.085,k),point(.543,1.085,k+1),.008,5);
    p.beam(fabric,point(.544,1.085,k),point(.427,1.23,k),.004,5);
  }
  return p.build();
}
// Only replace the affected guest when the party changes. The character
// meshes own their skeleton and geometry, but share materials with the crowd.
export function releaseGuest(group){
  group.removeFromParent();
  group.traverse(o=>{o.skeleton?.dispose();o.geometry?.dispose()})
}
function sizeGuest(group,rig,look){
  if(!look?.role)return;
  Object.assign(group.userData,{familyRole:look.role,familySkin:look.skin,age:look.age});
  rig.hips.scale.setScalar(look.scale);
  if(look.age==='young')rig.head.scale.multiplyScalar(1.052)
}
function pedestrian(root,variant,profile,onRig){
  const rig=student(root,variant,'walk',profile);
  const {hips,torso,head,sides,pose,gender}=rig;
  if(!variant)onRig?.({hips,head,sides});
  let tapPose;
  const offset=variant*2.317;
  if(variant&&!profile){
   const breadth=[.96,1.08,.92,1.02,1.13,1,.97][variant%7];
   torso.scale.x*=breadth;
   head.scale.x/=Math.sqrt(breadth);
  }
  const stature=gender==='female'?.967:1;
  if(variant&&profile?.role)sizeGuest(root,rig,profile);
  else hips.scale.setScalar(stature*(variant?.918+(variant*7%11)*.014:1));
  let cycle=offset,blend=0,umbrella;
  let lastX,lastZ,lastYaw,turn=0,motion=0;
  let attend=0,voice=0,started=0,wasSpeaking=false,gaze=0;
  const pulse=(x,width)=>Math.abs(x)>=width?0:.5+.5*cos(PI*x/width);
  return (t,speed,steer,dt,climate,person,entry)=>{
    const chat=!!person?.talking,engaged=!!person?.conversation||chat;
    if(chat!==wasSpeaking){started=t;wasSpeaking=chat}
    const lag=t-started,phase=t+offset;
    attend+=((engaged?1:0)-attend)*(1-Math.exp(-dt*12));
    voice+=((chat?1:0)-voice)*(1-Math.exp(-dt*8));
    gaze+=((person?.gaze||0)-gaze)*(1-Math.exp(-dt*15));
    const listen=attend*(1-voice),rest=1-blend;
    const shift=.72*sin(1.19*phase)+.28*cos(.7*phase);
    const accent=pulse((lag%3.76)-.79,.55)+.69*pulse((lag%3.76)-2.26,.34);
    const beat=pulse((lag%4.84)-1.28,.91)+.47*pulse((lag%4.84)-2.12,.38);
    const nod=listen*(pulse((phase%4.56)-1.46,.244)+.54*pulse((phase%4.56)-1.91,.2)
                     +.56*pulse(lag-.38,.26));
    const aside=attend*pulse(((t+1.89*variant)%5.81)-3.21,chat?.69:.36);
    const rain=!entry&&!person?.boarding&&climate?.weather==='rain'&&(!variant||variant%3!==0);
    pose(t,climate,person,speed);
    if(rain&&!umbrella)umbrella=umbrellaMesh(torso,variant);
    if(umbrella)umbrella.visible=!!rain;

    const {x,z}=root.position,yaw=root.rotation.y;
    const distance=lastX===undefined?0:Math.hypot(x-lastX,z-lastZ);
    const travel=dt>0&&distance<1.25?Math.min(distance,speed*dt*1.3):0;
    const yawDelta=lastYaw===undefined?0:Math.atan2(sin(yaw-lastYaw),cos(yaw-lastYaw));
    turn+=((Math.abs(yawDelta)<.9&&dt>0?clamp(yawDelta/dt,-2.7,2.7):0)-turn)*(1-Math.exp(-dt*8));
    motion+=((dt>0?travel/dt:0)-motion)*(1-Math.exp(-dt*14));
    lastX=x;lastZ=z;lastYaw=yaw;
    blend+=(clamp(motion/.95)-blend)*(1-Math.exp(-dt*19));
    const run=clamp((speed-2)/2.9),swing=.17+.099*clamp(speed/2)+.066*run;
    const breath=.77*sin(t*1.89+offset)+.23*cos(t*3.24+offset);
    cycle=(cycle+TAU*Math.min(travel/(4*swing+run*.94),dt*2.12))%TAU;
    let base=.905+.003*breath*(1-blend)+blend*(-.021-.033*run-(.027+.021*run)*cos(cycle*2));
    hips.position.x=.022*sin(cycle)*blend+.021*rest*shift;
    torso.rotation.set(-.022-blend*(.053+.16*run)+.008*breath,
      .13*blend*cos(cycle)-.1*steer,-.042*sin(cycle)*blend-.096*steer);
    head.rotation.set(-torso.rotation.x*.72+.013*breath,
      -.55*torso.rotation.y-.18*steer+sin(t*.86+offset)*(.125-.11*attend)*(1-blend),-torso.rotation.z*.65+.019*cos(t*1.83+offset)*(1-blend));
    if(!engaged){
      torso.rotation.z+=turn*.040*blend;head.rotation.y+=turn*.073;
      head.rotation.z-=turn*.022*blend;
    }
    if(person?.companion&&!chat){
      // Partners occasionally glance at each other, with independent gait.
      head.rotation.y-=person.companion*.54*Math.pow(Math.max(0,cos(t*1.5+offset)),3);
    }
    if(person?.waving){
      head.rotation.z+=.11+.024*sin(t*2.1);
      torso.rotation.y+=.06;
    }
    // Keep the feet and midline placed while moving the weight. The chest
    // follows the partner slightly and the eyes and neck take up the rest.
    const lean=(profile?.age==='senior'?.048:0)+rest*(.022*attend+.046*listen*nod+.026*beat*voice);
    torso.rotation.x-=lean;
    torso.rotation.z+=rest*(.035*shift+.026*voice*sin(phase*2.12));
    torso.rotation.y+=rest*(gaze*.19+.041*shift);
    head.rotation.y+=rest*(gaze*.68-.038*shift)-Math.sign(gaze)*aside*.108;
    head.rotation.z+=rest*(-.029*shift+.08*listen*cos(phase*1.4)+.047*voice*accent);
    head.rotation.x+=.68*lean-.104*nod-.059*aside+voice*(.028*sin(t*3.4+offset)-.045*accent);
    // Sample the heel and toe separately. Lower the pelvis when a planted
    // leg reaches down to the next tread, before solving the two knees.
    const support=root.userData.feet,scale=hips.scale.y;
    for(const side of sides){
      const s=side.s;
      const f=(cycle/TAU+(s===1?.5:0))%1,stance=.5-.103*run;
      const a=clamp((f-stance)/(1-stance)),lift=Math.max(0,sin(a*PI));
      const dz=(f<stance ? 2*f/stance-1 : cos(a*PI))*swing*blend+.023*s*(1-blend);
      const u=s*.097*scale;
      const rise=support?Math.max(support(u,(dz-.155)*scale),support(u,(dz+.055)*scale))/scale:0;
      side.targetZ=dz;
      side.targetY=.089+rise+lift*blend*(.111+run*(.22+.108*cos(a*PI)));
      const contact=f<stance?f/stance:0;
      const heel=f<stance?Math.max(0,1-contact/.22):0;
      const toe=f<stance?Math.max(0,(contact-.72)/.28):0;
      side.pitch=blend*(lift*(-.32-.59*run+.36*a)+.16*heel-.27*toe);
      side.targetY+=blend*(.016*heel+.024*toe);
      if(rise<0)base=Math.min(base,Math.max(.706,side.targetY+sqrt(.836**2-dz*dz)));
    }
    hips.position.y=base*scale;
    for(const side of sides){
      const {s,shoulder,arm,wrist}=side;
      leg(side,side.targetY-base,side.targetZ,side.pitch);
      side.thigh.rotation.z=-hips.position.x/.83;
      side.shoe.rotation.z=-side.thigh.rotation.z;
      side.shoe.rotation.y=-s*.107*rest;
      wrist.rotation.set(.067*rest,0,-s*.06);
      shoulder.rotation.y=arm.rotation.y=0;
      shoulder.rotation.x=-.16+(.46+.28*run)*blend*s*cos(cycle)-.35*run;
      shoulder.rotation.z=s*(.064+.065*blend+.018*breath);
      arm.rotation.x=.26+blend*(.21+.88*run+.12*cos(cycle)*s)+.024*breath;
      arm.rotation.z=0;
      if(rain&&s===1){
        reach(side,0,.283,-.241,.083);
      }else if(person?.waving&&s===-1){
        shoulder.rotation.x=.51;
        shoulder.rotation.z=-1.45+.11*sin(t*3);
        arm.rotation.x=1.12;
        arm.rotation.z=-1.37+.44*cos(t*6.6);
      }else if(attend>.001){
        const main=s===(rain?-1:variant%2?1:-1);
        const gesture=voice*(main?beat:.53*accent);
        const open=voice*(main?accent:.49*beat);
        const lift=voice*(main?.58:.18)+.19*listen;
        shoulder.rotation.x+=.19*gesture+.078*open;
        shoulder.rotation.z+=s*(.046*attend+.15*gesture+.05*open);
        arm.rotation.x+=lift+gesture*.76+.34*open;
        arm.rotation.z-=s*(.071*attend+.21*gesture-.15*open);
        wrist.rotation.x+=.16*open-.13*gesture;
        wrist.rotation.y=-s*(.73*gesture+.44*open);
        wrist.rotation.z+=s*.16*open;
      }
    }
    // Lower the centre of mass first, then absorb the fall with bent
    // knees and a forearm. Keep the feet clear of the road at rest.
    const fall=person?.fall||0;
    hips.rotation.z=fall*1.45;
    if(fall){
      hips.position.x-=.65*fall;
      hips.position.y=base*scale*Math.cos(fall*1.45)+.204*fall;
      torso.rotation.x-=.21*fall;
      head.rotation.z-=.17*fall;
      for(const side of sides){
        side.thigh.rotation.x+=fall*(side.s>0?.63:1.03);
        side.calf.rotation.x-=fall*(side.s>0?.88:1.39);
        side.shoulder.rotation.x+=fall*1.06;
        side.shoulder.rotation.z+=side.s*(.65*sin(PI*fall)+.08*fall);
        side.arm.rotation.x+=fall*.52
      }
    }
    if(entry?.tap&&!tapPose)tapPose=createTapPose(root,profile,rig);
    if(tapPose)tapPose(entry,climate);
  };
}

function bicycle(root,variant,profile){
  if(variant&&profile?.role){
    root.scale.setScalar(profile.scale);
    Object.assign(root.userData,{familyRole:profile.role,familySkin:profile.skin,age:profile.age})
  }
  const frame=node(root);
  const {hips,torso,head,sides,pose}=student(frame,variant,'bike',profile);
  hips.position.set(0,1.054,.176);
  const fork=node(frame,0,.345,-.556),wheels=[node(frame,0,.345,.56),node(fork)];
  for(const wheel of wheels){
    const p=parts(wheel);
    p.ring(rubber,0,0,0,.319,.026,0,PI/2,0,30);
    p.ring(chrome,0,0,0,.291,.01,0,PI/2,0,30);
    p.cyl(dark,0,0,0,.033,.141,0,0,PI/2);
    for(let i=0;i<14;i++){
      const a=i*TAU/14;
      p.beam(steel,[(i%2-.5)*.076,0,0],[0,.288*cos(a),.288*sin(a)],.0035,4);
    }
    p.box(gold,0,.222,0,.016,.023,.058);
    p.build();
  }
  let p=parts(frame);
  const crank=[0,.332,.036],seat=[0,.837,.153],front=[0,.815,-.391];
  p.beam(gold,crank,seat,.035);
  p.beam(gold,crank,[0,.692,-.434],.035);
  p.beam(gold,seat,front,.026);
  p.beam(dark,[0,.652,-.45],[0,.916,-.365],.041);
  p.beam(dark,seat,[0,.953,.184],.025);
  p.oval(ink,0,.958,.15,.108,.036,.167);
  p.cyl(dark,...crank,.094,.062,0,0,PI/2);
  for(const s of [-1,1]){
    p.beam(gold,[s*.068,.345,.56],crank,.02);
    p.beam(gold,[s*.068,.345,.56],seat,.017);
    p.beam(ink,[-.075,.345+s*.039,.56],[-.075,.332+s*.08,.036],.009);
  }
  // Rounded rear battery housing with a low fender and a white reflector.
  p.loft(gold,0,.613,.562,[[-.091,.054,.134],[.009,.062,.212],[.109,.063,.184],[.137,.05,.151]],10,.53);
  p.box(0xd14437,0,.677,.758,.095,.047,.009);
  p.box(ivory,0,.641,.765,.088,.013,.01);
  const paint=[p.build()];
  p=parts(fork);
  for(const s of [-1,1]){
    p.beam(ink,[s*.07,0,0],[s*.038,.343,.119],.02);
    p.beam(dark,[0,.708,.139],[s*.233,.739,.151],.016);
    p.cyl(ink,.237*s,.739,.151,.025,.119,0,0,PI/2);
  }
  p.beam(dark,[0,.344,.119],[0,.708,.19],.023);
  p.beam(dark,[0,.706,.19],[0,.708,.117],.02);
  // Small open basket and matching front plate keep rental colors readable
  // at pedestrian height. The basket and light turn with the fork.
  p.box(ink,0,.48,-.018,.355,.018,.239);
  for(const s of [-1,1]){
   p.beam(steel,[0,.45,.15],[s*.138,.485,.081],.011);
   p.beam(ink,[s*.19,.684,.104],[s*.19,.684,-.164],.011);
   p.beam(ink,[-.19,.684,.134*s-.03],[.19,.684,.134*s-.03],.011);
   for(let i=0;i<=4;i++)p.beam(dark,[s*.173,.48,.1-.058*i],[s*.19,.684,.104-.067*i],.006,5);
  }
  for(let k=-3;k<=3;k++)p.beam(ink,[.045*k,.48,-.139],[.049*k,.684,-.164],.006,5);
  p.box(gold,0,.581,-.158,.261,.084,.021,.12);
  p.box(ivory,0,.582,-.171,.112,.032,.006,.12);
  p.box(dark,0,.739,.111,.069,.045,.095,.26);
  p.box(glass,0,.761,.111,.059,.009,.073,.26);
  paint.push(p.build());
  const rentalRGB=new THREE.Color(gold);
  const accents=paint.map(mesh=>{
   const attr=mesh.geometry.attributes.color;
   const indices=[];
   for(let i=0;i<attr.count;i++)if(Math.abs(attr.getX(i)-rentalRGB.r)+Math.abs(attr.getY(i)-rentalRGB.g)+Math.abs(attr.getZ(i)-rentalRGB.b)<.00001)indices.push(i);
   return {indices,attr};
  });
  let applied=gold;
  const chain=node(frame,...crank),pedals=[];
  p=parts(chain);
  for(const s of [-1,1]){
    p.beam(chrome,[s*.083,0,0],[s*.083,-s*.17,0],.015);
    const pedal=node(chain,s*.117,-s*.17,0);
    pedals.push(pedal);
    const pp=parts(pedal);
    pp.box(rubber,0,0,0,.103,.024,.086);
    pp.box(gold,0,0,.044,.073,.013,.006);
    pp.build();
  }
  p.build();
  let angle=.17,bank=0,handle=0;
  return (t,speed,steer,dt,climate,person)=>{
    pose(t,climate,person,speed);
    const next=person?.rentalColor||gold;
    if(next!==applied){
     rentalRGB.set(next);
     for(const {attr,indices} of accents){
      for(const i of indices)attr.setXYZ(i,rentalRGB.r,rentalRGB.g,rentalRGB.b);
      attr.needsUpdate=true;
     }
     applied=next;
    }
    const lean=clamp(speed/4);
    bank+=(-steer*.151*lean-bank)*(1-Math.exp(-dt*5.4));
    handle+=(-steer*.295-handle)*(1-Math.exp(-dt*11));
    frame.rotation.z=bank;
    fork.rotation.y=handle;
    for(const wheel of wheels)wheel.rotation.x=(wheel.rotation.x-dt*speed/.345)%TAU;
    angle=(angle-dt*clamp(speed/.764,0,11.1))%TAU;
    chain.rotation.x=angle;
    pedals.forEach(a=>a.rotation.x=-angle);
    torso.rotation.x=-.377+.013*sin(t*3)+.023*lean*cos(2*angle);
    torso.rotation.z=lean*.042*sin(angle);
    head.rotation.set(.31-.014*lean*cos(angle*2),handle*.79,-frame.rotation.z*.5);
    torso.rotation.y=.028*lean*sin(angle);
    for(const side of sides){
      leg(side,.332-.17*side.s*cos(angle)+.104-hips.position.y,.036-.17*side.s*sin(angle)+.048-hips.position.z,-.085);
      reach(side,torso.rotation.x,1.084-hips.position.y,-.405-hips.position.z+side.s*sin(-fork.rotation.y)*.233,.058);
    }
  };
}

// A low deck commuter scooter. The helmet and rainwear reuse the bicycle rig.
// Pivots are measured from the tire contact plane, in metres.
function scooter(root,variant,profile){
  const frame=node(root),radius=.136;
  const {hips,torso,head,sides,pose,gender}=student(frame,variant,'bike',profile);
  const axle=node(frame,0,radius,-.519),wheels=[node(axle),node(frame,0,radius,.491)];
  const enamel=0x26c7ab,marker=0xff633e;
  for(const [i,w] of wheels.entries()){
    const q=parts(w);
    q.cyl(rubber,0,0,0,radius,.081,0,0,PI/2,24);
    for(const s of [-1,1]){
      q.cyl(steel,s*.043,0,0,.101,.008,0,0,PI/2,18);
      q.cyl(ink,s*.05,0,0,.085,.009,0,0,PI/2,18);
      for(let j=0;j<6;j++)q.box(chrome,s*.056,.048*cos(j*PI/3),.048*sin(j*PI/3),.008,.044,.01,j*PI/3);
      q.cyl(dark,s*.061,0,0,.031,.009,0,0,PI/2);
      q.box(i?gold:white,s*.056,.085,0,.008,.012,.038);
    }
    q.build()
  }
  const accents=[];
  let p=parts(frame);
  p.loft(ink,0,0,.016,[[.071,.098,.315],[.096,.129,.356],[.162,.129,.356],[.172,.102,.346]],16,.29);
  p.loft(enamel,0,0,.016,[[.091,.129,.347],[.128,.132,.35]],16,.29);
  for(let i=-3;i<=3;i++)p.box(rubber,i*.03,.174,.013,.017,.009,.581);
  p.box(steel,0,.129,-.327,.20,.099,.098);
  p.beam(enamel,[0,.123,-.313],[0,.305,-.497],.052);
  p.beam(ink,[0,.285,-.475],[0,.364,-.494],.061);
  for(const s of [-1,1]){
    p.beam(dark,[s*.092,.119,.243],[s*.074,.136,.491],.026);
    p.box(marker,s*.094,.149,.431,.014,.024,.077)
  }
  for(let j=0;j<9;j++){
    const angle=(j-5)*.242;
    p.box(dark,0,radius+.158*cos(angle),.491+.158*sin(angle),.129,.023,.048,angle)
  }
  p.box(enamel,0,.271,.539,.14,.039,.078,.46);
  p.box(0xdc3034,0,.256,.584,.109,.039,.019,.35);
  p.box(0xff7f59,0,.257,.597,.077,.018,.012,.36);
  accents.push(p.build());
  p=parts(axle);
  for(const s of [-1,1]){
    p.beam(ink,[s*.073,0,0],[s*.057,.185,.017],.023);
    p.box(gold,s*.081,.092,.01,.012,.079,.028,.095);
    p.beam(steel,[s*.238,1.066,.119],[s*.273,1.044,.049],.009);
    p.beam(steel,[s*.273,1.044,.049],[s*.169,1.037,.04],.009);
    p.cyl(rubber,s*.235,1.064,.118,.024,.142,0,0,PI/2);
    p.cyl(enamel,s*.297,1.064,.118,.026,.012,0,0,PI/2)
  }
  p.box(dark,0,.196,.021,.147,.069,.067);
  p.beam(ink,[0,.221,.026],[0,1.072,.118],.03);
  p.beam(enamel,[0,.30,.034],[0,.928,.104],.042);
  p.beam(white,[0,.493,-.001],[0,.798,.031],.012);
  p.beam(dark,[-.203,1.064,.118],[.203,1.064,.118],.018);
  p.box(ink,0,1.075,.111,.089,.069,.142,.23);
  p.box(0x8fcfd9,0,1.116,.113,.071,.014,.092,.23);
  p.box(white,0,1.103,.168,.034,.016,.005,.23);
  p.cyl(ink,0,1.021,.071,.053,.072,PI/2);
  p.cyl(0xffefc2,0,1.021,.032,.042,.012,PI/2);
  p.beam(ink,[.172,1.042,.072],[.089,.791,-.038],.008);
  p.beam(ink,[.089,.791,-.038],[.024,.605,.063],.008);
  accents.push(p.build());
  const color=new THREE.Color(enamel);
  const tints=accents.map(m=>{
    const rgb=m.geometry.attributes.color,indices=[];
    for(let i=0;i<rgb.count;i++)if(Math.abs(rgb.getX(i)-color.r)+Math.abs(rgb.getY(i)-color.g)+Math.abs(rgb.getZ(i)-color.b)<.0001)indices.push(i);
    return {rgb,indices}
  });
  let active=enamel,turn=0;
  return (t,speed,steer,dt,climate,person)=>{
    pose(t,climate,person,speed);
    const paint=person?.rentalColor||enamel;
    if(active!==paint){
      active=paint;color.set(paint);
      for(const {indices,rgb} of tints){
        for(const i of indices)rgb.setXYZ(i,color.r,color.g,color.b);
        rgb.needsUpdate=true
      }
    }
    turn+=(steer-turn)*(1-Math.exp(-11*dt));
    const moving=clamp(speed/3.6),lean=turn*moving;
    frame.rotation.z=-.109*lean;axle.rotation.y=-.231*turn;
    for(const w of wheels)w.rotation.x=(w.rotation.x-dt*speed/radius)%TAU;
    const flex=.012*moving*sin(11*t);
    hips.position.set(0,1.041-.016*moving+flex,.04);
    torso.rotation.x=-.091-.073*moving+flex*.4;
    head.rotation.set(-.78*torso.rotation.x,-.312*turn,-.63*frame.rotation.z);
    for(const side of sides){
      leg(side,.263-hips.position.y,.163*side.s,.016);
      side.thigh.rotation.z=-side.s*.046;
      side.shoe.rotation.z=-side.thigh.rotation.z;
      side.shoe.rotation.y=-side.s*.16;
      reach(side,torso.rotation.x,1.20-hips.position.y,-.401-hips.position.z+.231*side.s*sin(-axle.rotation.y),gender==='female'?.156:.068)
    }
  }
}

// Kicktail cruiser. Trucks steer in opposite directions, independently of deck roll.
function skateboard(root,variant,profile){
  const radius=.034,d=decks[0],deck=node(root,0,.105),plank=parts(deck),trucks=[],wheels=[];
  deck.name='Skate deck';
  // Sections of a curved pressed wood deck: [distance from center, half-width, rise].
  const tip=[[.303,.13,0],[.358,.129,.003],[.409,.119,.021],[.444,.096,.035],[.466,.054,.043],[.472,.001,.046]];
  const outline=[...tip.slice().reverse().map(([z,x,h])=>[-z,x,h]),...tip];
  for(let i=1;i<outline.length;i++){
    const [a,w,y]=outline[i-1],[b,u,h]=outline[i];
    plank.panel(d.grip,[-w,y,a],[-u,h,b],[u,h,b],[w,y,a]);
    plank.panel(d.base,[-w,y-.018,a],[w,y-.018,a],[u,h-.018,b],[-u,h-.018,b]);
    for(const k of [-1,1]){
      const left=k===1?[w,y,a]:[-u,h,b],right=k===1?[u,h,b]:[-w,y,a];
      const down=([x,v,z],off)=>[x,v-off,z];
      for(const [c,start,end] of [[d.edge,0,.006],[0xc68951,.006,.012],[d.base,.012,.018]])
        plank.panel(c,down(left,start),down(right,start),down(right,end),down(left,end))
    }
  }
  for(const k of [-1,1]){
    plank.beam(d.edge,[k*.069,.001,-.064],[0,.001,.063],.011);
    plank.beam(d.stripe,[k*.042,.001,-.062],[0,.001,.016],.003);
    plank.beam(d.edge,[k*.069,-.019,-.064],[0,-.019,.063],.012);
    plank.box(d.edge,0,.001,k*.322,.248,.002,.029,0,.139);
    plank.box(d.stripe,0,.001,k*.35,.23,.002,.006,0,.139);
    plank.box(d.edge,0,-.019,k*.195,.251,.002,.051,0,.32);
    plank.box(d.stripe,0,-.019,k*.147,.251,.002,.009,0,.32);
    for(const x of [-.043,.043])for(const z of [-.025,.025])plank.cyl(chrome,x,.002,k*.277+z,.006,.004);
    const truck=node(root,0,radius,k*.277),hardware=parts(truck);
    truck.name='Skate truck';trucks.push(truck);
    hardware.box(steel,0,.045,0,.105,.014,.083);
    hardware.beam(chrome,[0,.039,-k*.026],[0,0,.009],.022);
    hardware.cyl(rubber,0,.021,k*.02,.017,.031,-k*.38);
    hardware.cyl(chrome,0,0,0,.012,.225,0,0,PI/2);
    hardware.build();
    for(const x of [-1,1]){
      const wheel=node(truck,x*.11),p=parts(wheel);
      wheel.name='Skate wheel';wheels.push(wheel);
      p.cyl(d.wheel,0,0,0,radius,.042,0,0,PI/2,16);
      p.cyl(ink,x*.021,0,0,.018,.004,0,0,PI/2);
      p.cyl(chrome,x*.024,0,0,.01,.008,0,0,PI/2,6);
      p.box(d.base,x*.022,.025,0,.003,.007,.008);
      p.build()
    }
  }
  plank.build();
  // Keep the existing mesh and bone graph when changing a finish mid-ride.
  const channels=['grip','edge','stripe','base','wheel'],swatches=decks.map(f=>channels.map(c=>new THREE.Color(f[c])));
  const paints=[],sample=new THREE.Color();
  for(const part of [deck,...wheels]){
    const rgb=part.children[0].geometry.attributes.color,slots=new Map();
    for(let i=0;i<rgb.count;i++){
      sample.fromBufferAttribute(rgb,i);
      const slot=swatches[0].findIndex(c=>
        Math.abs(sample.r-c.r)+Math.abs(sample.g-c.g)+Math.abs(sample.b-c.b)<.0001);
      if(slot===-1)continue;
      if(!slots.has(slot))slots.set(slot,[]);
      slots.get(slot).push(i)
    }
    paints.push({rgb,slots})
  }
  const {hips,torso,head,sides,pose}=student(root,variant,'bike',profile);
  const shoeYaw=new THREE.Quaternion();
  for(const side of sides){
    side.thigh.rotation.order='ZXY';
    side.shoe.name=side.s>0?'Lead ankle':'Push ankle'
  }
  let phase=0,turn=0,finish=0;
  const ease=(x)=>{const n=clamp(x);return n*n*(3-2*n)};
  return (t,speed,steer,dt,climate,person)=>{
    pose(t,climate,person,speed);
    const next=deckId(person?.skateFinish);
    if(next!==finish){
      finish=next;
      for(const {rgb,slots} of paints){
        for(const [slot,indices] of slots){
          const {r,g,b}=swatches[finish][slot];
          for(const i of indices)rgb.setXYZ(i,r,g,b)
        }
        rgb.needsUpdate=true
      }
    }
    turn+=(steer-turn)*(1-Math.exp(-9*dt));
    const moving=ease(speed/2.6),lean=turn*moving;
    for(const w of wheels)w.rotation.x=(w.rotation.x-dt*speed/radius)%TAU;
    for(const axle of trucks)axle.rotation.y=Math.sign(axle.position.z)*.16*lean;
    deck.rotation.z=-.07*lean;
    // Finish a push after the key is released, then glide with both feet planted.
    if(phase>0||speed>.08&&person?.skatePush!==false)phase+=dt*(.855+.047*speed);
    if(phase>=1)phase=0;
    const off=ease(phase/.18)*(1-ease((phase-.51)/.18));
    const press=ease((phase-.11)/.15)*(1-ease((phase-.43)/.15));
    const back=ease((phase-.215)/.29);
    const yaw=1.09-.55*off,shift=.034+.012*off+.042*lean;
    hips.rotation.y=yaw;
    hips.position.set(shift,.962-.038*moving-.103*press-.021*off+.003*sin(t*3),-.048*off);
    torso.rotation.set(-.055-.139*moving-.077*press,-.48+.29*off,-.183*lean-.08*press);
    head.rotation.set(.026+.119*moving,-yaw-torso.rotation.y-.18*turn,.074*lean);
    for(const side of sides){
      // Resolve each ankle in pelvis space. The rear foot steps out alongside
      // the deck, sweeps against the pavement, then comes back over the tail.
      const front=side.s===1;
      const angle=front?.53-.34*off:1.37*(1-off);
      const x=front?.032:.055+.175*off;
      const z=front?-.183:.229+off*(-.334+.443*back);
      const y=front?.194:.194+.059*off-.164*press;
      const rx=x-hips.position.x,rz=z-hips.position.z;
      const dx=cos(yaw)*rx-sin(yaw)*rz-side.s*.097,dz=sin(yaw)*rx+cos(yaw)*rz;
      const rise=hips.position.y-y;
      leg(side,-hypot(rise,dx),dz);
      side.thigh.rotation.z=atan2(dx,rise);
      side.shoe.quaternion.copy(hips.quaternion).multiply(side.thigh.quaternion)
        .multiply(side.calf.quaternion).invert().multiply(shoeYaw.setFromAxisAngle(up,angle));
      side.shoulder.rotation.set(-.145+side.s*off*(.29-.72*back),0,side.s*(.153+.401*moving+.18*press)-.17*lean);
      side.arm.rotation.x=.324+.156*press+.08*moving
    }
  }
}

// Two-seat campus runabout with a short wheelbase, floating roof and
// a glazed cabin. Separate front knuckles keep steering and wheel spin independent.
const vehicleGlass=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide});
function compactCar(root,variant,profile){
  const body=node(root),wheelTurns=[],wheels=[];
  const {hips,torso,head,sides,pose}=student(body,variant,'cart',profile);
  hips.position.set(-.274,.662,.166);
  let p=parts(body);
  const paint=0xd49b37,highlight=0xf1bd5c,trim=0x30333a,light=0xfff3cf;
  p.loft(ink,0,0,0,[[.148,.538,.935],[.236,.644,1.109],[.382,.665,1.124]],24,.38);
  p.loft(paint,0,0,0,[[.31,.665,1.111],[.4,.673,1.123]],24,.38);
  for(const side of [-1,1]){
    p.loft(paint,side*.606,0,0,[[.345,.069,.961],[.585,.075,.983],[.84,.054,.801,.044]],20,.45);
    p.box(paint,side*.619,.778,.087,.071,.171,1.534)
  }
  p.loft(paint,0,0,.827,[[.343,.665,.288],[.548,.668,.305],[.759,.621,.255]],20,.38);
  p.loft(paint,0,0,-.82,[[.347,.663,.288],[.615,.651,.292]],20,.381);
  // Hollow cabin. A sill at each side leaves space for the driver and knees.
  p.box(dark,0,.354,.026,1.211,.084,1.53);
  p.loft(highlight,0,0,-.799,[[.61,.637,.329],[.754,.634,.276],[.861,.595,.197,.084]],20,.4);
  p.loft(highlight,0,0,.845,[[.637,.629,.267],[.836,.622,.253,-.011],[.904,.583,.218,-.023]],20,.39);
  p.box(dark,0,.859,-.575,1.158,.134,.208,-.23);
  p.box(ink,0,.923,-.568,1.121,.047,.086,-.21);
  p.box(ink,0,.444,-1.127,.731,.126,.037);
  for(let k=-4;k<=4;k++)p.box(steel,.074*k,.451,-1.148,.013,.084,.012);
  p.box(chrome,0,.317,-1.117,.973,.028,.047);
  p.box(dark,0,.56,1.123,.518,.196,.029);
  p.box(ivory,0,.566,1.142,.403,.128,.019);
  for(let j=-3;j<=3;j++)p.box(dark,j*.046,.563,1.156,.016,.058,.007);
  p.box(rubber,0,.286,1.106,1.109,.103,.067);
  p.box(chrome,0,.315,1.147,.711,.022,.012);
  p.box(ink,0,.885,1.024,1.121,.047,.047);
  p.beam(ink,[0,.947,.973],[.386,1.017,.911],.014);
  // Pillars enclose the front, rear and side windows.
  for(const s of [-1,1]){
    p.box(ink,s*.551,.626,-1.016,.165,.159,.113,0,-s*.38);
    p.oval(light,s*.489,.659,-1.091,.114,.081,.037,0,-s*.33);
    p.oval(white,s*.489,.657,-1.124,.075,.039,.014,0,-s*.33);
    p.box(0xff8229,s*.574,.565,-1.093,.082,.039,.031,0,-s*.33);
    p.box(0x802f30,s*.503,.658,1.086,.197,.205,.083,0,s*.301);
    p.box(0xf14742,s*.503,.697,1.127,.166,.071,.036,0,s*.301);
    p.box(0xffb678,s*.505,.613,1.131,.15,.034,.03,0,s*.301);
    p.box(chrome,s*.684,.36,.018,.028,.045,.941);
    p.box(trim,s*.651,.713,.29,.036,.043,.227);
    p.box(chrome,s*.674,.713,.29,.023,.028,.158);
    p.box(ink,s*.638,.865,.102,.054,.076,1.565);
    p.beam(ink,[s*.577,.861,-.727],[s*.631,.864,-.566],.039);
    p.box(paint,s*.582,.819,.822,.074,.088,.166);
    p.beam(ink,[s*.602,.862,.769],[s*.523,.898,1.014],.038);
    p.beam(ink,[s*.584,.857,-.733],[s*.541,1.654,-.372],.048);
    p.beam(trim,[s*.623,.84,.78],[s*.544,1.651,.529],.09);
    p.beam(ink,[s*.532,.909,1.017],[s*.49,1.642,.648],.051);
    p.beam(ink,[s*.637,.845,.438],[s*.56,1.66,.431],.039);
    p.beam(ink,[s*.615,.879,-.442],[s*.745,1.012,-.455],.026);
    p.oval(ivory,s*.706,1.017,-.434,.074,.064,.056);
    p.oval(glass,s*.706,1.018,-.398,.063,.045,.033);
    p.box(rubber,s*.278,.555,.213,.497,.149,.436);
    p.box(dark,s*.278,.918,.398,.489,.691,.128,.117);
    p.box(0x596068,s*.278,.953,.454,.339,.556,.073,.117);
    p.box(ink,s*.278,1.276,.454,.303,.214,.139,.117);
    p.box(0x424951,s*.278,1.298,.516,.236,.135,.041,.117)
  }
  p.loft(ink,0,0,.091,[[1.605,.561,.548],[1.638,.608,.619],[1.65,.582,.554]],24,.37);
  p.loft(ivory,0,0,.091,[[1.649,.624,.641],[1.708,.605,.617],[1.761,.482,.486],[1.781,.287,.293]],24,.462);
  p.box(0xcb3137,0,1.627,.72,.392,.044,.024);
  p.beam(ink,[-.274,.742,-.509],[-.274,.925,-.298],.038);
  p.build();
  // The blue tint is subtle enough to see the avatar, even from behind.
  p=parts(body);
  p.panel(0x528198,[-.584,.857,-.733],[.584,.857,-.733],[.541,1.654,-.372],[-.541,1.654,-.372]);
  p.panel(0x44667d,[-.532,.909,1.017],[.532,.909,1.017],[.49,1.642,.648],[-.49,1.642,.648]);
  for(const s of [-1,1]){
    p.panel(0x42647f,[s*.584,.857,-.733],[s*.623,.857,.78],[s*.544,1.651,.529],[s*.541,1.654,-.372]);
    p.panel(0x42647f,[s*.623,.857,.78],[s*.532,.909,1.017],[s*.49,1.642,.648],[s*.544,1.651,.529])
  }
  const windows=p.build();
  windows.material=vehicleGlass;
  const column=node(body,-.274,.925,-.298);
  column.rotation.x=-.61;
  const wheel=node(column);
  p=parts(wheel);p.ring(rubber,0,0,0,.156,.019);
  p.cyl(ink,0,0,0,.056,.052,PI/2);
  p.box(dark,0,0,0,.301,.028,.029);
  p.box(dark,0,-.086,0,.028,.155,.029);p.build();
  for(const s of [-1,1])for(const front of [false,true]){
    const turn=node(root,s*.625,.249,front?-.739:.739),tire=node(turn);
    if(front)wheelTurns.push(turn);
    wheels.push(tire);
    p=parts(tire);
    p.cyl(rubber,0,0,0,.249,.164,0,0,PI/2,22);
    p.cyl(dark,s*.087,0,0,.19,.022,0,0,PI/2,22);
    p.cyl(steel,s*.094,0,0,.158,.022,0,0,PI/2,18);
    p.cyl(ink,s*.109,0,0,.129,.012,0,0,PI/2,18);
    for(let i=0;i<3;i++)p.box(chrome,s*.117,0,0,.022,.257,.028,i*PI/3);
    p.cyl(dark,s*.127,0,0,.052,.019,0,0,PI/2,8);
    p.cyl(gold,s*.138,0,0,.025,.017,0,0,PI/2,8);
    p.build()
  }
  let turn=0;
  return (t,speed,steer,dt,climate,person)=>{
    pose(t,climate,person,speed);
    turn+=(steer-turn)*(1-Math.exp(-9*dt));
    const moving=clamp(speed/4);
    body.rotation.z=.021*turn*moving;
    body.position.y=.004*moving*sin(t*14);
    wheelTurns.forEach(o=>o.rotation.y=-turn*.343);
    wheels.forEach(o=>o.rotation.x=(o.rotation.x-speed*dt/.249)%TAU);
    wheel.rotation.z=-turn*.71;
    head.rotation.y=-turn*.314+.02*sin(t*2);
    torso.rotation.z=-turn*.057;
    for(const side of sides){
      leg(side,-.286,-.505,.21);
      const dy=-.066*side.s*turn;
      reach(side,0,.263+dy,-.462-dy,-.067)
    }
  }
}

// Low-speed, open-sided campus tour cart. All passengers use the same rig,
// wardrobe and variant as their walking counterparts, with seated legs.
function tourCart(root,variant,profile,bus=false){
 const body=node(root),wheels=[],front=[],seated=[];
 const hull=parts(body);
 (bus?trolleyBody:cartBody)(hull.box,false);
 const guards=[];
 if(bus)for(const side of [-1,1]){
  const panel=node(body),trim=parts(panel);
  guardPanels(trim.box,side);
  trim.build();guards.push({side,panel})
 }
 hull.beam(ink,[-.317,.828,-1.45],[-.317,1.074,-1.235],.024);
 for(const k of [-1,1]){
  if(!bus)hull.beam(gold,[k*.07,.63,-1.976],[0,.488,-1.976],.014);
  hull.beam(ink,[k*.64,.96,.58],[k*.64,1.21,.54],.024);
 }
 hull.build();
 const glassPane=parts(body);
 if(!bus)glassPane.panel(0x9ac3cb,[-.623,.91,-1.519],[.623,.91,-1.519],[.623,1.665,-1.519],[-.623,1.665,-1.519]);
 if(bus){
  for(const sign of [-1,1]){
   const z=sign*1.853;
   glassPane.panel(0x9ac3cb,[-.708,1.06,z],[.708,1.06,z],[.708,1.83,z],[-.708,1.83,z]);
  }
 }
 glassPane.build().material=vehicleGlass;
 if(typeof document!=='undefined'){
  const sign=document.createElement('canvas');sign.width=512;sign.height=96;
  const brush=sign.getContext('2d');
  if(brush){
   brush.fillStyle='#192630';brush.fillRect(0,0,512,96);
   brush.fillStyle='#f7c56f';brush.textAlign='center';brush.textBaseline='middle';
   brush.font='bold 66px Georgia';brush.fillText(bus?'CAMPUS TOUR':'VANDY CART',256,51,466);
   const map=new THREE.CanvasTexture(sign);map.colorSpace=THREE.SRGBColorSpace;
   const label=new THREE.Mesh(new THREE.PlaneGeometry(.76,.147),new THREE.MeshBasicMaterial({map}));
   label.name='Visitor cart sign';label.position.set(0,.837,1.927);
   if(bus){
    label.scale.set(1.56,1.117,1);
    label.position.set(0,1.95,1.95);
    const front=label.clone();
    front.position.z=-1.95;front.rotation.y=PI;front.name='Front route board';body.add(front)
   }
   body.add(label)
  }
 }
 const column=node(body,-.317,1.079,-1.235),wheel=node(column);
 column.rotation.x=-.54;
 const steering=parts(wheel);
 steering.ring(rubber,0,0,0,.145,.017);
 steering.box(dark,0,0,0,.29,.029,.026);
 steering.box(dark,0,-.066,0,.03,.14,.024);
 steering.cyl(gold,0,0,0,.047,.038,PI/2);steering.build();
 for(const [x,z] of tires){
  const axle=node(root,x,.244,z),rotor=node(axle),p=parts(rotor),sign=Math.sign(x);
  wheels.push(rotor);
  if(z<0)front.push(axle);
  p.cyl(rubber,0,0,0,.244,.176,0,0,PI/2,24);
  p.cyl(steel,sign*.089,0,0,.168,.018,0,0,PI/2,20);
  p.cyl(ink,sign*.098,0,0,.139,.018,0,0,PI/2,20);
  for(let k=0;k<4;k++)p.box(chrome,sign*.112,0,0,.018,.268,.023,k*PI/4);
  p.cyl(gold,sign*.125,0,0,.055,.024,0,0,PI/2);
  p.build()
 }
 function seatRider({seat,variant,role}){
  const group=new THREE.Group(),[x,z,turn]=seats[seat],driver=!seat;
  const look=driver?profile:familyLook(role,profile);
  const rig=student(group,variant,'cart',look);
  if(!driver)sizeGuest(group,rig,look);
  group.name=driver?'Cart driver':'Tour guest '+variant;group.userData.seat=seat;
  group.position.set(x,.81,z);group.rotation.y=turn;body.add(group);
  for(const side of rig.sides){
   // Heel planes meet the passenger deck. The rear step is lower.
   leg(side,((turn?.276:.35)-.81)/rig.hips.scale.y+.089,-.477,.01);
   side.thigh.rotation.z=side.s*.035;
   if(!driver){
    side.shoulder.rotation.x=.24;
    side.shoulder.rotation.z=.115*side.s;
    side.arm.rotation.x=1.15;
    side.arm.rotation.z=-.34*side.s
   }
  }
  return {...rig,group,driver,variant,role}
 }
 let steer=0;
 return (t,speed,dir,dt,climate,person)=>{
  const board=person?.boarding;
  for(const {side,panel} of guards){
   const open=board?.side===side?board.open:0;
   panel.scale.y=1-.995*open;
   panel.position.y=.32*open
  }
  const list=cartOccupants(person?.familySize,person?.familyRoles);
  for(let i=0;i<seated.length;i++)seated[i].group.visible=i<list.length;
  steer+=(dir-steer)*(1-Math.exp(-11*dt));
  const moving=clamp(speed/3);
  body.rotation.z=steer*.016*moving;
  body.position.y=.004*moving*sin(t*11);
  for(const axle of front)axle.rotation.y=-steer*.385;
  for(const rotor of wheels)rotor.rotation.x=(rotor.rotation.x-(person?.reverse?-1:1)*speed*dt/.244)%TAU;
  wheel.rotation.z=-steer*.86;
  for(let i=0;i<list.length;i++){
   if(seated[i]&&seated[i].role!==list[i].role){
    releaseGuest(seated[i].group);seated[i]=null
   }
   const rider=seated[i]??(seated[i]=seatRider(list[i]));
   const progress=board?.poses?.[i]??1;
   rider.group.visible=progress>=0;
   if(progress<0)continue;
   rider.pose(t,climate,null,0);
   if(progress<1||rider.stepping){
    // Keep the walker in the same world position as the parked-vehicle
    // skeleton takes over. Step up with each foot, pivot, and lower the
    // hips onto the assigned seat before reaching for the steering wheel.
    const seat=list[i].seat,scale=rider.hips.scale.y;
    const pose=boardingPose(seat,board?.side??1,progress,scale);
    const {x,y,z,angle,sit,duck,step1,step2}=pose;
    const deck=seats[seat][2]?.276:.35;
    rider.group.position.set(x,y,z);
    rider.group.rotation.y=angle;
    rider.head.rotation.set(.17*duck,0,0);
    rider.torso.rotation.x=-.3*duck;
    for(const side of rider.sides){
     const lead=side.s<0;
     const phase=lead?step1:step2;
     const lift=sin(phase*PI)*.116;
     const shift=(lead?1:-1)*duck*.135;
     const rise=deck*phase;
     leg(side,(rise+lift-y)/scale+.089,-.477*sit-shift,.01);
     side.thigh.rotation.z=side.s*.035;
     side.shoulder.rotation.x=.12+duck*.43+.12*sit;
     side.shoulder.rotation.z=.115*side.s;
     side.arm.rotation.x=.26+.89*sit+.6*duck;
     side.arm.rotation.z=(rider.driver?0:-.34*side.s)*sit
    }
    rider.stepping=progress<1;
    if(rider.stepping)continue
   }
   const a=t+2.27*rider.variant;
   rider.head.rotation.set(.023*sin(a),rider.driver?-steer*.29:.12*sin(.7*a)+.16*(i%2?-1:1),.03*cos(a));
   rider.torso.rotation.x=rider.driver?-.056:.01+.018*cos(a*.61);
   if(rider.driver)for(const side of rider.sides){
    const dy=-side.s*.091*steer;
    reach(side,rider.torso.rotation.x,.269+dy,-.446-.52*dy,-.09)
   }
  }
 }
}


export function makeRider(mode,variant=0,profile=null){
  const group=new THREE.Group();
  group.name='Rider '+mode+' '+variant;
  let walkBones;
  const animate=mode==='busTour'?tourCart(group,variant,profile,true):({walk:pedestrian,bike:bicycle,cart:compactCar,vandy:tourCart,scooter,skate:skateboard}[mode]||pedestrian)(group,variant,profile,mode==='walk'?rig=>{walkBones=rig}:undefined);
  let last;
  function update(t,speed=0,steer=0,climate,person,entry){
    const dt=last===undefined?1/60:clamp(t-last,0,.09);
    last=t;
    animate(t,Math.max(0,speed),clamp(steer,-1,1),dt,climate,person,entry);
  }
  update(0);
  return {group,update,walkBones};
}
