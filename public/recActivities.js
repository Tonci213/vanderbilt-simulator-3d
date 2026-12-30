// Rec Center sessions. All movement, ball flight and scoring use elapsed seconds.
import * as T from './three.module.min.js';
import {student} from './studentModel.js';
import {normalizeLook,skinColors,hairColors} from './looks.js';

const {PI,sin,cos,min,max,abs}=Math;
const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const ids=['basketball','swim','gym'];
const attempts={basketball:5,swim:25,gym:6};
const descent={basketball:1.23,gym:1.63};
const targets={basketball:[.61,.72,.57,.76,.68],gym:[.64,.72,.69,.57,.78,.7]};
const durations={basketball:1.7,gym:1.06};
const handoff=.17;

// Each accepted stroke advances the avatar once, even when the browser fires a
// synthetic click after a touch. Missing the timing window costs that attempt.
export function recRound(id){
 if(!ids.includes(id))throw new RangeError(id);
 const r={id,time:0,limit:attempts[id],count:0,score:0,power:0,elapsed:0,phase:'ready',
  message:'',turn:0,combo:0,strokeAt:-5,side:0,progress:0,distance:0,delta:0,hit:false};
 function next(){
  r.phase='ready';r.power=0;r.elapsed=0;
  r.target=targets[id]?.[r.count]??0;
  r.window=(id==='gym'?.144:.13)-r.count*.008;
 }
 function finish(){r.phase='done';r.message='done'}
 function release(){
  if(r.phase!=='charging')return false;
  r.delta=r.power-r.target;
  r.hit=abs(r.delta)<=r.window+1e-10;
  r.elapsed=0;r.phase='motion';return true
 }
 function press(side=0){
  if(r.phase!=='ready')return false;
  if(id==='swim'){
   const gap=r.time-r.strokeAt;
   if(gap<.24)return false;
   if(side!==r.side){r.message='switch';return false}
   r.strokeAt=r.time;r.side=1-r.side;
   r.combo=gap<=1.15?r.combo+1:1;
   r.score+=r.combo>=3?2:1;r.count++;
   r.distance=min(r.limit,r.distance+(r.combo>=3?1.84:1.46));
   r.message=r.combo>=3?'flow':'';
   if(r.distance>=r.limit)r.phase='glide';
  }else{r.phase='charging';r.elapsed=0;r.message=''}
  return true
 }
 function update(dt){
  if(!Number.isFinite(dt)||dt<=0||r.phase==='done')return;
  r.time+=dt;r.elapsed+=dt;
  if(id==='swim'){
   r.turn=min(r.count,r.turn+dt*max(1.75,(r.count-r.turn)*3.7));
   r.progress+=(r.distance-r.progress)*(1-Math.exp(-5.4*dt));
   if(r.phase==='glide'&&r.progress>=r.limit-.052){r.progress=r.limit;finish()}
   return
  }
  if(r.phase==='charging'){
   r.power=clamp(r.elapsed/descent[id]);
   if(r.power===1)release()
  }else if(r.phase==='motion'){
   if(r.elapsed>=(id==='gym'?.63:1.04)&&!r.message){
    r.message=r.hit?'hit':r.delta<0?'short':'long';
    if(r.hit)r.score++;
   }
   if(r.elapsed>=durations[id]){
    r.count++;if(r.count===r.limit)finish();else next()
   }
  }
 }
 next();return Object.assign(r,{update,press,release})
}

// The trajectory descends through the rim only for a cleanly timed shot.
// For misses, the landing point moves beyond a ball radius on either side.
export function recBall(r){
 const flight=clamp((r.elapsed-handoff)/.91,0,1.68),t=.91*flight;
 const error=r.hit?.065*r.delta/r.window:Math.sign(r.delta)*(.43+max(0,abs(r.delta)-r.window)*1.85);
 const z=-.188-(4.312+error)*flight;
 const x=error>0?.55*flight:0;
 const v=(3.05-2.068)/.91+4.905*.91;
 const ground=(v+Math.sqrt(v*v+19.62*(2.068-.126)))/9.81;
 const d=max(0,t-ground);
 const y=d>0?.126+3.17*d-4.905*d*d:2.068+v*t-4.905*t*t;
 // Reverse horizontal travel after the backboard on overpowered shots.
 return [x,y,z< -4.72?-4.72+(-4.72-z)*.68:z]
}
function motion(r){
 const flying=r.phase==='motion',p=r.power;
 const jump=flying?sin(PI*clamp(r.elapsed/.44)):0;
 const release=flying?ease(r.elapsed/handoff)*(1-ease((r.elapsed-.54)/.59)):0;
 const curl=(flying?p*(1-ease(r.elapsed/.61)):p);
 const raise=clamp(curl*1.24,0,1.12);
 const w=ease(r.turn%1);
 const stroke=Math.floor(r.turn)%2?-1:1;
 return {jump,release,curl,raise,w,stroke}
}

function hall(canvas,id,look){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
 if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.05,75);
 const vector=(...p)=>new T.Vector3(...p);
 const navy=0x152937,gold=0xedb952,cream=0xfff2d0,steel=0x6a8491;
 const swim=id==='swim',basket=id==='basketball';
 scene.background=new T.Color(0xf4e4c8);
 scene.fog=new T.Fog(0xd9e6eb,14,38);
 scene.add(new T.HemisphereLight(0xfffaf3,0xe2cba8,1.97));
 const key=new T.DirectionalLight(0xfff5d8,1.84);
 key.position.set(4,8,6);scene.add(key);
 const mats=new Map(),unit=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,18,14);
 function material(color){
  if(typeof color==='object')return color;
  if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
  return mats.get(color)
 }
 function obj(g,c,x,y,z,p=scene){
  const o=new T.Mesh(g,material(c));o.position.set(x,y,z);p.add(o);return o
 }
 function box(c,x,y,z,w,h,d,p){
  const o=obj(unit,c,x,y,z,p);o.scale.set(w,h,d);return o
 }
 function ell(c,x,y,z,w,h,d,p){
  const o=obj(sphere,c,x,y,z,p);o.scale.set(w,h,d);return o
 }
 function hoop(c,x,y,z,r,th,p){
  const o=obj(new T.TorusGeometry(r,th,6,48),c,x,y,z,p);o.rotation.x=PI/2;return o
 }
 function line(c,points,parent=scene){
  const o=new T.Line(new T.BufferGeometry().setFromPoints(points.map(q=>vector(...q))),new T.LineBasicMaterial({color:c}));parent.add(o);return o
 }
 function banner(text,x,y,z,w,h,color='#172c3a'){
  const paper=document.createElement('canvas');paper.width=1024;paper.height=192;
  const g=paper.getContext('2d');g.fillStyle=color;g.fillRect(0,0,1024,192);
  g.fillStyle='#f8d286';g.font='bold 102px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,99,946);
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;
  return obj(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 }
 const end=swim?-27:-8.3;
 box(swim?0xb4cfd4:0xf0e3cb,0,4,end,28,10,.23);
 box(navy,0,1.18,end+.14,28,2.36,.14);
 box(gold,0,2.36,end+.24,28,.11,.08);
 for(const side of [-1,1]){
  box(0xeddfbe,side*9.2,4,-8,.2,10,44);
  box(navy,side*9.1,1,-7,.17,2.4,44);
  for(let j=end+2;j<8;j+=3.9){
   box(0x9ddae5,side*9,4.69,j,.1,3.25,3.57);
   box(steel,side*8.86,4.69,j,.12,3.29,.08);
   box(steel,side*8.84,4.56,j,.13,.08,3.57);
   box(0x394855,0,7.67,j,18.5,.21,.18);
   box(new T.MeshBasicMaterial({color:0xfffcee}),side*3.8,7.52,j,4.6,.1,.26)
  }
  for(let j=1;j<5;j++){
   const x=side*(j*1.86+1.12);
   box(0x87c2d6,x,4.83,end+.16,1.69,3.38,.09);
   box(0x4a7182,x,4.83,end+.24,.058,3.38,.08);
   box(0x4a7182,x,4.68,end+.24,1.69,.071,.08)
  }
 }
 box(0xbdbaa9,0,7.99,-9,22,.2,45);
 const actor=new T.Group();scene.add(actor);
 const kit={top:'summer',bottom:'shorts',color:swim?2:look.outfit,bottomColor:0};
 const rig=student(actor,0,'walk',{...look,wardrobe:{summer:kit},gear:{},shoe:0,bag:false,glasses:swim?false:look.glasses});
 const {hips,torso,head,sides}=rig;
 const gymProfile={season:'summer',weather:'clear'};
 const shadow=ell(new T.MeshBasicMaterial({color:0x0b1e2e,opacity:.26,transparent:true,depthWrite:false}),0,.015,0,.57,.005,.31);
 let ball,net,ballShadow,water,weight=[],spray=[];
 if(swim){
  shadow.visible=false;
  // Use the swimmer's skin tone for bare feet and ankles on this local rig.
  rig.pose(0,gymProfile,null,0);
  const mesh=actor.children.find(o=>o.isSkinnedMesh),skin=new T.Color(skinColors[look.skin]);
  const {color,position,skinIndex}=mesh.geometry.attributes;
  for(let i=0;i<position.count;i++){
   const joint=mesh.skeleton.bones[skinIndex.getX(i)];
   if(sides.some(side=>joint===side.shoe||joint===side.calf&&position.getY(i)<-.68)){
    color.setXYZ(i,skin.r,skin.g,skin.b)
   }
  }
  for(const side of sides)side.shoe.scale.set(.81,.79,.91);

  banner('VANDERBILT',0,5.15,end+.29,4.16,.86);
  box(0x8de0e7,0,-.63,-11,18,.14,34);
  for(let i=-3;i<=3;i++){
   const x=i*2.3;
   box(0x285869,x,-.55,-11,.175,.014,29);
   box(0x285869,x,-.55,-24.82,1.25,.014,.18);
   box(0xe4f2f1,x,.119,-26,.82,.33,.58);
   box(navy,x,.307,-26,.84,.071,.64);
   banner(String(i+4),x,.97,end+.24,.98,.47)
  }
  for(let i=-3;i<=2;i++){
   const x=(i+.5)*2.3;
   box(0xf7e7c9,x,0,-11,.065,.066,31);
   const geo=new T.CylinderGeometry(.058,.058,.243,9);
   const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),118);
   const matrix=new T.Matrix4().makeRotationX(PI/2);
   for(let j=0;j<118;j++){
    const z=4-j*.255;
    m.setMatrixAt(j,matrix.setPosition(x,.02,z));
    m.setColorAt(j,new T.Color((z>-.5||z< -21)?0xf26143:j%4<2?0x176cb5:0xfff4d5))
   }scene.add(m)
  }
  const grid=new T.PlaneGeometry(18,31,50,100);
  grid.rotateX(-PI/2);
  water=obj(grid,new T.MeshPhongMaterial({color:0x189fd0,transparent:true,opacity:.66,shininess:98,specular:0xb9feff,depthWrite:false}),0,0,-10.58);
  for(let j=0;j<28;j++)spray.push(ell(0xcdf4ff,0,0,0,.02,.018,.018));
  for(const z of [0,-5,-10,-15,-20,-25]){
   box(0xfbfdff,0,-.55,z,1.94,.019,.047);
   for(const s of [-1,1])box(gold,s*1.15,.03,z,.18,.15,.16)
  }
 }else if(basket){
  for(let i=0;i<63;i++)box([0xd79e59,0xe3b171,0xd6a460,0xe0ad66,0xdbaa6b][i%5],0,-.035,-8.2+i*.26,18.3,.07,.259);
  box(0x123345,0,.005,-3.76,4.39,.009,5.65);
  box(cream,0,.012,-.935,4.51,.012,.056);
  for(const k of [-1,1]){
   box(cream,2.2*k,.012,-3.76,.061,.014,5.7);
   box(cream,7.23*k,.014,-.5,.05,.014,12);
   box(0x303c46,k*5,1.09,-7.87,6.39,2.19,.51);
   banner('VANDERBILT',k*4.74,1.44,-7.57,4.9,.94);
   for(let j=0;j<5;j++)box(cream,k*2.29,.016,-2.12-.756*j,.2,.013,.054);
  }
  hoop(cream,0,.013,-.94,1.80,.024);
  hoop(cream,0,.013,-4.5,6.74,.03);
  box(cream,0,.009,-6.6,14.45,.014,.063);
  box(navy,0,1.76,-5.81,.34,3.52,.35);
  box(navy,0,3.37,-5.31,.25,.17,.91);
  box(0xf0f5ea,0,3.453,-4.91,1.86,1.14,.083);
  for(let k of [-1,1]){
   box(navy,.884*k,3.453,-4.857,.046,1.10,.022);
   box(navy,0,3.453+.514*k,-4.857,1.77,.049,.022);
   box(0xdc442b,.298*k,3.305,-4.848,.035,.455,.016);
   box(0xdc442b,0,3.305+.214*k,-4.848,.624,.036,.016);
  }
  box(0xe55018,0,3.04,-4.80,.134,.049,.19);
  hoop(0xf05d23,0,3.05,-4.5,.23,.018);
  net=new T.Group();net.position.set(0,3.04,-4.5);scene.add(net);
  for(let j=0;j<14;j++)for(const sign of [-1,1]){
   let pts=[];
   for(let i=0;i<5;i++){
    let a=2*PI*(j+sign*i*.5)/14,rad=.228-.0175*i;
    pts.push([sin(a)*rad,-i*.093,cos(a)*rad])
   }
   line(0xfffcea,pts,net)
  }
  ball=ell(0xe06a21,0,0,0,.122,.122,.122);
  for(let j=0;j<3;j++){const seam=hoop(0x321f13,0,0,0,1,.032,ball);seam.rotation.set(j?0:PI/2,j===1?PI/2:0,0)}
  ballShadow=ell(new T.MeshBasicMaterial({color:0x0a1520,opacity:.27,transparent:true}),0,.03,0,.15,.008,.14);
 }else{
  box(0x495864,0,-.079,0,21,.15,18);
  for(let j=-8;j<9;j++){
   box(0x384955,j,0,0,.016,.005,18);
   box(0x384955,0,0,j,18,.005,.016)
  }
  banner('VANDERBILT',0,2.87,-5.88,3.46,.73);
  for(const sign of [-1,1]){
   box(0xb78347,sign*1.46,0,.1,.095,.029,2.94);
   for(let i=0;i<4;i++){
    const x=(2.4+i*1.58)*sign;
    box(navy,x,.667,-3.46,1.41,1.39,.5);
    for(let j=0;j<3;j++){
     box(steel,x,.23+j*.48,-3.186,1.414,.09,.31);
     for(let h of [-1,0,1]){
      box(cream,x+h*.44,.41+j*.48,-3.17,.287,.05,.05);
      for(const p of [-1,1])box(j===1?0x225f76:navy,x+h*.44+p*.136,.41+j*.48,-3.17,.113,.25,.239)
     }
    }
    box(navy,x,2.58,-6,.13,5.19,.13);
   }
   box(0xcfe1db,sign*4.6,2.62,-6.41,8.52,4.76,.113);
   const bar=new T.Group();scene.add(bar);
   box(0xc4ccd0,0,0,0,.31,.039,.039,bar);
   for(const k of [-1,1]){
    const head=obj(new T.CylinderGeometry(.103,.103,.093,8),navy,k*.139,0,0,bar);head.rotation.z=PI/2;
    const tip=obj(new T.CylinderGeometry(.064,.064,.01,8),gold,k*.191,0,0,bar);tip.rotation.z=PI/2
   }
   weight.push(bar)
  }
  box(0x163143,0,.005,0,2.15,.012,2.42);
  box(gold,0,.015,1.076,1.91,.009,.053);
  actor.rotation.y=PI;
 }
 let previousW=0,previousH=0;
 function draw(r,w,h){
  if(w!==previousW||h!==previousH){
   previousW=w;previousH=h;
   renderer.setPixelRatio(min(globalThis.devicePixelRatio||1,1.65,Math.sqrt(1220000/(w*h))));
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  const {jump,release,curl,raise,w:wave,stroke}=motion(r);
  const phase=r.time;
  rig.pose(phase,gymProfile,null,0);
  hips.position.y=.9;torso.rotation.x=0;head.rotation.x=0;
  if(swim){
   actor.rotation.x=-PI/2;
   actor.position.set(.056*sin(r.progress*2.1),-.033,-r.progress+.90);
   actor.rotation.z=.22*sin(PI*wave)*stroke;
   head.rotation.x=.17+.21*sin(PI*wave);
   torso.rotation.x=.044;
   const pos=water.geometry.attributes.position;
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),z=pos.getZ(j);
    pos.setY(j,.016*sin(z*4.1+phase*3+x*2)+.01*cos(x*5.9-phase*4.3-z*1.71))
   }
   pos.needsUpdate=true;water.geometry.computeVertexNormals();
   for(const side of sides){
    const recovery=side.s===stroke;
    const angle=recovery?.11-(2*PI-2.95)*wave:.11+2.95*(1-wave);
    side.shoulder.rotation.set(angle,0,side.s*(.15+sin(PI*wave)*.64));
    side.arm.rotation.x=(recovery?.86:.24)*sin(wave*PI);
    side.thigh.rotation.x=.14*side.s*sin(phase*11);side.calf.rotation.x=-.22+.12*sin(phase*11+side.s);
    side.shoe.rotation.x=-1.11
   }
   spray.forEach((p,j)=>{
    const f=(j*.185+phase*1.78)%1;
    p.position.set((.14+.26*f)*(j%2?1:-1),.024+.16*sin(PI*f)*sin(PI*wave),-r.progress+.52+f*1.19);
    p.visible=r.count>0&&wave>0;p.scale.setScalar(.033-.019*f)
   });
   const pad=max(0,1-camera.aspect);
   camera.position.set(1.24,2.22+pad*.61,2.87-r.progress);
   camera.lookAt(0,-.055,-.37-r.progress)
  }else if(basket){
   const bend=.18+curl*.37-release*.139;
   hips.position.y=.089+.837*cos(bend)+.144*jump;
   const lift=(1.10+.644*curl)*(1-release)+2.86*release;
   head.rotation.x=.185;
   for(const side of sides){
    side.thigh.rotation.x=bend;side.calf.rotation.x=-2*bend;side.shoe.rotation.x=bend;
    side.shoulder.rotation.set(lift,0,-side.s*.14);
    side.arm.rotation.x=(1-release)*(1.08+.185*curl);
    side.wrist.rotation.x=.15-release*.67
   }
   const launch=r.phase==='motion'&&r.elapsed>handoff;
   if(launch){
    const [x,y,z]=recBall(r);ball.position.set(x,y,z);
    ball.rotation.x=-r.elapsed*8.1;
   }else{
    let y=hips.position.y+.437-.291*cos(lift)-.33*cos(lift+sides[0].arm.rotation.x);
    let z=-.291*sin(lift)-.33*sin(lift+sides[0].arm.rotation.x);
    ball.position.set(0,y+.025,z-.016);
   }
   net.scale.y=1+(r.hit&&launch?.44*sin(PI*clamp((r.elapsed-1.075)/.37)):0);
   ballShadow.position.z=ball.position.z;
   const pitch=clamp((camera.aspect-.68)*.28);
   camera.position.set(.96+pitch*2.25,2.07,4.71);
   camera.lookAt(0,1.815,-2.66)
  }else{
   torso.rotation.x=.015+.009*sin(phase*2);
   head.rotation.y=.055*sin(phase*1.13);
   for(let i=0;i<2;i++){
    const side=sides[i];
    side.shoulder.rotation.set(.085+.13*raise,0,side.s*.319);
    side.arm.rotation.x=.24+2.11*raise;
    side.thigh.rotation.z=side.s*.12;
    side.wrist.updateWorldMatrix(true,false);
    weight[i].position.set(0,-.058,-.014).applyMatrix4(side.wrist.matrixWorld);
    weight[i].quaternion.setFromRotationMatrix(side.wrist.matrixWorld)
   }
   camera.position.set(1.63,1.24,2.91);camera.lookAt(0,.921,0)
  }
  renderer.render(scene,camera)
 }
 return {draw,dispose(){
  const geometry=new Set(),materials=new Set();
  scene.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material&&!o.isSkinnedMesh)materials.add(o.material);o.skeleton?.dispose()});
  geometry.forEach(g=>g.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose()});
  renderer.dispose();renderer.forceContextLoss()
 }}
}

// The same game state drives a lightweight canvas view on devices where
// WebGL is unavailable or the main scene already owns all GPU contexts.
function courtLite(canvas,id,look){
 const g=canvas.getContext('2d');
 const skin=skinColors[look.skin],hair=hairColors[look.hairColor],ink='#172635',sun='#ffca51';
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
 const line=(x,y,x2,y2,width,c)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()};
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 return {draw(r,w,h){
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const u=min(h/312,w/351);
  g.setTransform(u,0,0,u,w/2,h/2);
  g.lineCap='round';
  const {jump,release,raise,w:wave,stroke}=motion(r);
  if(id==='swim'){
   rect(-1500,-900,3000,1800,'#159ecc');
   rect(-8,-740,16,1420,'#176389');
   for(let j=-15;j<=15;j++){
    const y=(j+r.progress%1)*45;
    for(const k of [-1,1]){
     rect(k*115-4,y,8,47,'white');rect(k*115-4,y,8,25,'#233b79');
     line(50*k,y,68*k,y+3,2,'#78cfe0')
    }
   }
   rect(-155,-150-45*(25-r.progress),310,18,sun);
   const swing=cos(PI*wave)*stroke;
   for(const side of [-1,1]){
    line(side*9,28,side*(12+6*sin(r.time*8)),85,15,ink);
    line(side*21,-27,side*36+side*19*sin(wave*PI),-25+side*62*swing,12,skin);
    for(let j=0;j<9;j++)circle(side*22+7*cos(j*2),86+((r.time+j*.1)%1)*55,2,'#d5f7ff')
   }
   line(0,-28,0,33,43,sun);circle(0,-55,20,hair);
   return
  }
  rect(-1500,-1000,3000,1012,'#dbdbcb');rect(-1500,-45,3000,67,ink);
  rect(-1500,21,3000,1400,id==='gym'?'#51687a':'#daa665');
  for(let j=-14;j<=14;j++)line(j*48,23,j*80,255,1,'#0003');
  const shot=id==='basketball',x=shot?-96:0,y=shot?15-jump*24:-16;
  if(shot){
   rect(91,-121,10,165,ink);rect(65,-115,39,58,'#fffce5');
   for(let j=0;j<5;j++)line(52+j*9,-64,56+j*7,-39,2,'#f6fafb');
   line(51,-64,89,-64,4,'#f16926')
  }else{
   for(const k of [-1,1])for(let j=0;j<4;j++){
    rect(121*k-36,j*20-57,72,21,ink);rect(k*121-23,j*20-52,46,10,'#627b82')
   }
  }
  for(const side of [-1,1]){
   line(x+side*9,y+58,x+side*20,y+119,16,ink);
   line(x+side*18,y+119,x+side*27,y+119,10,'white');
   const armX=x+side*(shot?17:49);
   const liftY=shot?y+18-53*release:y+62-72*raise;
   line(x+side*17,y+7,armX,y+32,13,skin);
   line(armX,y+32,shot?x+30:armX,liftY,12,skin);
   if(!shot){
    line(armX-17,liftY,armX+17,liftY,6,'#abb8bc');
    for(const k of [-1,1])rect(armX+15*k-6,liftY-11,12,22,ink)
   }
  }
  line(x,y+11,x,y+57,41,sun);circle(x,y-25,21,skin);circle(x,y-39,18,hair);
  if(shot){
   const [bx,by,bz]=recBall(r),air=r.phase==='motion'&&r.elapsed>handoff;
   const tx=air?-65-bz*30+bx*38:x+30,ty=air?-64+(3.05-by)*56:y+17-release*48;
   circle(tx,ty,11,'#ad4a1b');circle(tx,ty,9,'#ff892d');line(tx-9,ty,tx+9,ty,1,ink)
  }
 },dispose(){}}
}

const marks=[
 '<circle cx="20" cy="20" r="16"/><path d="M4 20h32M20 4v32M9 8c11 7 11 17 0 24m22 0c-11-7-11-17 0-24"/>',
 '<path d="M3 26q4 4 8 0t8 0 9 0 9 0M3 33q4 4 8 0t8 0 9 0 9 0M7 22l13-8-8-5 7-5"/><circle cx="29" cy="14" r="5"/>',
 '<path d="M3 16v8M37 16v8M6 12h5v16H6zM29 12h5v16h-5zM11 18h18v4H11z"/>'
];
const pictogram=i=>'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+marks[i]+'</svg>';

export function createRecActivities({s,tr,show,close,fx=()=>{},onFinish=()=>{}}){
 let current=null;
 const recordKey=id=>'vu3d_rec_'+id;
 function high(id){
  try{return clamp(Number(localStorage.getItem(recordKey(id)))||0,0,id==='swim'?36:attempts[id])}catch{return 0}
 }
 function names(){return [tr('Basketball','Basket','Baloncesto'),tr('Swim','Renang','Natación'),tr('Strength','Latihan beban','Fuerza')]}
 const best=()=>tr('Personal best','Rekor pribadi','Récord personal');
 const menuName=()=>tr('Activities','Kegiatan','Actividades');
 function stop(){
  if(!current)return;
  current.clean();current=null
 }
 function open(preselect){
  stop();
  if(s.room?.id!=='rec'||s.entry||s.liftRide)return false;
  if(ids.includes(preselect)){start(preselect);return true}
  const labels=names();
  const details=[tr('5 free throws','5 lemparan bebas','5 tiros libres'),tr('25 m freestyle','25 m gaya bebas','25 m estilo libre'),tr('6 dumbbell curls','6 repetisi dengan dumbel','6 flexiones con mancuernas')];
  show('<div class="eyebrow">Rec Center</div><h3>'+tr('Take a break','Yuk, olahraga','Tómate un descanso')+'</h3>'+
   '<div class="recOptions">'+ids.map((id,i)=>'<button data-rec-game="'+id+'">'+
    pictogram(i)+'<span><strong>'+labels[i]+'</strong><small>'+details[i]+'</small></span>'+
    (high(id)?'<em>'+best()+'<b>'+high(id)+'</b></em>':'')+'<b aria-hidden="true">›</b></button>').join('')+'</div>','recMenu');
  document.querySelectorAll('#inside [data-rec-game]').forEach(b=>b.onclick=()=>start(b.dataset.recGame));
  return true
 }
 function start(id){
  stop();
  const r=recRound(id),swim=id==='swim',basket=id==='basketball',title=names()[ids.indexOf(id)];
  const modal=document.getElementById('modal');
  const ready=basket?tr('Hold to shoot','Tahan untuk menembak','Mantén para lanzar'):tr('Hold to lift','Tahan untuk angkat','Mantén para levantar');
  const cue=swim?tr('Alternate left and right to swim. Keep a steady rhythm for bonus points.','Tekan kiri dan kanan bergantian. Jaga irama untuk poin tambahan.','Alterna izquierda y derecha. Mantén el ritmo para sumar más puntos.'):
   basket?tr('Hold the button or Space. Release in the green zone to shoot.','Tahan tombol atau spasi. Lepas di area hijau untuk menembak.','Mantén el botón o la barra espaciadora. Suelta en la zona verde para lanzar.'):
   tr('Hold to curl the weights. Release in green to complete a rep.','Tahan untuk mengangkat beban. Lepas di area hijau agar repetisi dihitung.','Mantén para levantar las pesas. Suelta en verde para completar una repetición.');
  const actions=swim?'<button data-rec-do="0">← '+tr('Left','Kiri','Izquierda')+'</button><button data-rec-do="1">'+tr('Right','Kanan','Derecha')+' →</button>':'<button data-rec-do="0">'+ready+'</button>';
  show('<section class="recArena" aria-label="'+title+'">'+
   '<div class="recHeading"><button data-rec-menu>‹ '+menuName()+'</button><b>'+title+'</b><span data-rec-count></span></div>'+
   '<div class="recView"><canvas role="img" aria-label="'+title+'"></canvas><div class="recPoints">'+tr('Points','Poin','Puntos')+' <b>0</b></div>'+
   '<output aria-live="polite"></output></div><div class="recFoot"><div class="recBar" aria-hidden="true"><span></span><b></b></div>'+
   '<div class="recCue">'+cue+'</div><div class="recButtons">'+actions+'</div></div></section>','recSession');
  const root=document.querySelector('#inside .recArena'),el=sel=>root.querySelector(sel),view=el('.recView');
  const count=el('[data-rec-count]'),points=el('.recPoints b'),note=el('output');
  const bar=el('.recBar'),green=el('.recBar span'),indicator=el('.recBar b');
  const buttons=[...root.querySelectorAll('[data-rec-do]')];
  const life=new AbortController(),options={signal:life.signal};
  let panel,frame,then=performance.now(),dismissed=false,last='',pointer=null,held=false;
  const look=normalizeLook(s.avatar);
  let canvas=el('canvas');
  try{panel=hall(canvas,id,look)}catch{}
  if(!panel){
   const spare=canvas.cloneNode();canvas.replaceWith(spare);canvas=spare;
   panel=courtLite(canvas,id,look)
  }
  const valid=()=>modal.open&&root.isConnected&&s.room?.id==='rec';
  const clean=()=>{
   if(dismissed)return;
   if(current?.clean===clean)current=null;
   dismissed=true;cancelAnimationFrame(frame);life.abort();observer.disconnect();panel.dispose()
  };
  current={clean};
  const observer=new MutationObserver(()=>{if(!valid())clean()});
  observer.observe(document.getElementById('inside'),{childList:true});
  observer.observe(modal,{attributes:true,attributeFilter:['open']});
  el('[data-rec-menu]').onclick=()=>open();
  function done(){
   stop();
   const record=max(r.score,high(id));
   try{localStorage.setItem(recordKey(id),String(record))}catch{}
   onFinish({id,score:r.score,record});fx('bell');
   const titleLine=swim?tr('25 m complete','25 m selesai','25 m completados'):
    basket?tr('Free throws made','Lemparan masuk','Canastas anotadas'):
    tr('Reps on target','Repetisi berhasil','Repeticiones logradas');
   show('<div class="eyebrow">Rec Center · '+title+'</div><h3>'+titleLine+'</h3>'+
    '<div class="recSummary">'+pictogram(ids.indexOf(id))+'<strong>'+r.score+(swim?' '+tr('pts','poin','pts'):' / '+r.limit)+'</strong>'+
    '<span>'+best()+' · '+record+'</span></div>'+
    '<div class="recReplay"><button class="primary" data-rec-replay>'+tr('Try again','Main lagi','Repetir')+'</button>'+
    '<button class="neutral" data-rec-select>'+menuName()+'</button>'+
    '<button class="neutral" data-close>'+tr('Back to campus','Kembali','Volver')+'</button></div>','recMenu');
   document.querySelector('[data-rec-replay]').onclick=()=>start(id);
   document.querySelector('[data-rec-select]').onclick=()=>open()
  }
  function paint(){
   if(dismissed)return;
   const label=swim?Math.floor(r.progress)+' / 25 m':(r.count+1)+' / '+r.limit;
   if(count.textContent!==label)count.textContent=label;
   points.textContent=r.score;
   if(swim){
    indicator.style.width=r.progress/25*100+'%';green.hidden=true;
    buttons.forEach((b,i)=>b.classList.toggle('ready',i===r.side))
   }else{
    green.style.left=100*(r.target-r.window)+'%';green.style.width=200*r.window+'%';
    indicator.style.left=r.power*100+'%';
    buttons[0].classList.toggle('charging',r.phase==='charging');
    buttons[0].setAttribute('aria-disabled',String(r.phase==='motion'));
    const text=r.phase==='charging'?tr('Release in green','Lepas di hijau','Suelta en verde'):r.phase==='motion'?'···':ready;
    if(buttons[0].textContent!==text)buttons[0].textContent=text
   }
   if(last!==r.message){
    last=r.message;
    note.textContent=({hit:basket?tr('Basket!','Masuk!','¡Canasta!'):tr('Good rep!','Bagus!','¡Muy bien!'),
     short:tr('Hold a little longer','Tahan sedikit lebih lama','Mantén un poco más'),
     long:tr('Release a little sooner','Lepas sedikit lebih cepat','Suelta un poco antes'),
     switch:r.side?tr('Right arm next','Sekarang kanan','Ahora la derecha'):tr('Left arm next','Sekarang kiri','Ahora la izquierda'),
     flow:tr('Steady rhythm! +2','Irama pas! +2','¡Buen ritmo! +2')})[last]||'';
    if(last==='hit')fx('tap')
   }
  }
  bar.classList.toggle('distance',swim);
  function advance(){
   const now=performance.now();
   if(!document.hidden)r.update(clamp((now-then)/1000,0,.7));
   then=now
  }
  function draw(){
   if(dismissed||!valid()){clean();return}
   advance();
   if(r.phase==='done'){done();return}
   paint();
   if(view.clientWidth&&view.clientHeight)panel.draw(r,view.clientWidth,view.clientHeight);
   frame=requestAnimationFrame(draw)
  }
  function press(i){
   if(!valid()||dismissed)return;
   advance();if(r.press(i)&&swim)fx('step');paint()
  }
  function release(){
   if(!valid()||dismissed)return;
   advance();if(r.release())fx('step');paint()
  }
  for(const [i,b] of buttons.entries()){
   b.oncontextmenu=e=>e.preventDefault();
   b.onpointerdown=e=>{
    if(e.button!==0||pointer!==null&&!swim)return;
    e.preventDefault();
    if(!swim){pointer=e.pointerId;b.setPointerCapture(pointer)}
    press(i)
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    if(e.pointerId!==pointer)return;pointer=null;release()
   };
   b.onclick=e=>{
    if(e.detail)return;
    if(swim||r.phase!=='charging')press(i);else release()
   }
  }
  window.addEventListener('keydown',e=>{
   if(!valid()||e.altKey||e.metaKey||e.ctrlKey)return;
   const i=['ArrowLeft','KeyA'].includes(e.code)?0:['ArrowRight','KeyD'].includes(e.code)?1:-1;
   if(swim?i<0:e.code!=='Space'||e.target.closest?.('button:not([data-rec-do])'))return;
   e.preventDefault();e.stopPropagation();
   if(!e.repeat){held=true;press(swim?i:0)}
  },{...options,capture:true});
  window.addEventListener('keyup',e=>{
   if(!swim&&e.code==='Space'&&held){held=false;e.preventDefault();e.stopPropagation();release()}
  },{...options,capture:true});
  window.addEventListener('blur',()=>{pointer=null;held=false;release()},options);
  document.addEventListener('visibilitychange',()=>{then=performance.now()},options);
  buttons[0].focus({preventScroll:true});then=performance.now();draw()
 }
 return {open,stop,get active(){return !!current}}
}
