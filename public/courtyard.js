// A revolving title panorama, composed from the in-game landmark models.
// This display scene is separate from the playable geographic model.
import * as T from './three.module.min.js';
import {landmark} from './architecture.js';
import {entrance} from './entrance.js';
import {courtyardLife,panoramaBreeze} from './courtyardLife.js';
const {sin,cos,PI}=Math;
const views=[0,-.85,1.45,-2.55];

// Bake detail meshes per landmark so each one is culled independently and
// its hundreds of windows and trims take only a few draw calls.
function bake(scene,root){
 const batches=new Map(),v=new T.Vector3(),nm=new T.Matrix3();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,map=m.map,key=map||null;
  if(!batches.has(key))batches.set(key,{mat:map?m:new T.MeshLambertMaterial({vertexColors:true}),p:[],n:[],color:[],uv:[],idx:[]});
  const b=batches.get(key),a=o.geometry.attributes,index=o.geometry.index,base=b.p.length/3;
  nm.getNormalMatrix(o.matrixWorld);
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);b.p.push(v.x,v.y,v.z);
   if(a.normal)v.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);else v.set(0,1,0);
   b.n.push(v.x,v.y,v.z);
   if(map)b.uv.push(a.uv?.getX(i)||0,a.uv?.getY(i)||0);
   else b.color.push(m.color.r,m.color.g,m.color.b);
  }
  for(let i=0;i<(index?.count||a.position.count);i++)b.idx.push(base+(index?index.getX(i):i))
 });
 for(const b of batches.values()){
  const geo=new T.BufferGeometry();
  for(const [key,data,size] of [['position',b.p,3],['normal',b.n,3],['color',b.color,3],['uv',b.uv,2]]){
   if(data.length)geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  }
  geo.setIndex(b.idx);scene.add(new T.Mesh(geo,b.mat))
 }
}
function sky(){
 const c=document.createElement('canvas');c.width=32;c.height=512;
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512);
 for(const [y,col] of [[0,'#208ddd'],[.20,'#64c5fc'],[.39,'#a7e3f8'],[.55,'#fff0bb'],[1,'#669847']])g.addColorStop(y,col);
 ctx.fillStyle=g;ctx.fillRect(0,0,32,512);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function populate(scene){
 scene.background=sky();
 scene.fog=new T.FogExp2(0xffebca,.0051);
 scene.add(new T.HemisphereLight(0xfff6ee,0xd9d6ff,2.14));
 const sun=new T.DirectionalLight(0xffedb9,2.15);sun.position.set(-36,46,37);scene.add(sun);
 let seed=227;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,9),rock=new T.IcosahedronGeometry(1),bush=new T.IcosahedronGeometry(1,1);
 const materials=new Map();
 function node(g,shape,c,x,y,z,w,h,d){
  if(!c?.isMaterial&&!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(shape,c?.isMaterial?c:materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
 }
 const box=(g,c,...args)=>node(g,cube,c,...args);
 const post=(g,c,x,y,z,r,h)=>node(g,pole,c,x,y,z,r,h,r);
 function group(g,x,z,a=0){const m=new T.Group();m.position.set(x,0,z);m.rotation.y=a;g.add(m);return m}
 function place(m,a,r,offset=0){m.position.set(sin(a)*r,0,-cos(a)*r);m.rotation.y=-a+offset;return m}
 const kit=new T.Group();
 entrance(kit,box,post,node,group);
 const [gate,statue,gym]=kit.children;
 for(const [model,a,r,turn] of [
  [gym,.56,42,-.54],[gate,.51,21,-.12],[statue,-1.24,21,0],
  [landmark('kirkland',45,23),-.41,76,.20],
  [landmark('library',50,25),1.89,58,-.15],
  [landmark('wyatt',44,24),-2.11,62,.06]
 ])bake(scene,place(model,a,r,turn));
 const lawn=new T.Group();
 post(lawn,0x8fb754,0,-.11,0,135,.2).geometry=new T.CylinderGeometry(1,1,1,64);
 // Two concentric bands of clay pavers with a thin light stone edge.
 for(const [r0,r1,color] of [[8.94,9,0xffedce],[9,9.19,0xc07f57],[9.19,12.8,0xf5d6b3],[12.8,13,0xc07f57],[13,13.06,0xffedce]]){
  node(lawn,new T.RingGeometry(r0,r1,112),color,0,.012,0,1,1,1).rotation.x=-PI/2;
 }
 for(let i=0;i<54;i++){
  const t=group(lawn,0,0,i*2*PI/54);
  box(t,0xcead91,0,.013,-11,.018,.002,3.62);
 }
 for(const [a,r] of [[-.46,55],[.51,39],[-1.24,39],[1.89,48],[-2.11,53],[2.99,51]]){
  const g=place(group(lawn,0,0),a,0);
  box(g,0xf2d0aa,0,0,-r/2,4,.015,r);
  for(let i=4;i<r;i+=1.6)box(g,0xbba47d,0,.009,-i,4,.002,.02);
  for(let k of [-1,1])for(let i=14;i<r-3;i+=16){
   const x=k*3;
   post(g,0x1b3232,x,1.86,-i,.095,3.7);post(g,0x253c3e,x,.4,-i,.19,.8);
   post(g,0x22343c,x,3.65,-i,.32,.14);post(g,0x22343c,x,4.5,-i,.38,.13);
   node(g,new T.ConeGeometry(1,1,8),0x1d3839,x,4.8,-i,.39,.5,.39);
   post(g,0xffde94,x,4.06,-i,.26,.75);
  }
 }
 // Dormitories and a belt of tall shade trees complete the full circle.
 for(let a=-3.1;a<3.1;a+=.48){
  const h=9+rnd()*9,g=place(group(lawn,0,0),a,89);
  box(g,rnd()<.5?0xae654d:0xc8a98b,0,h*.5,0,40,h,9);
  box(g,0xe7d8bf,0,h,0,41,.8,10);
  box(g,0x344555,0,h+1,0,40,1.3,9);
  for(let y=3;y<h-1;y+=3.3)for(let x=-18;x<19;x+=3.6)box(g,rnd()<.15?0xffcd88:0x394655,x,y,4.51,1.7,2,.1);
 }
 const leaf=[0xa7cd41,0xf9af2f,0xd54e29,0xef852c,0xffca4d,0x37976b,0x70b445];
 const shadow=new T.CircleGeometry(1,12);
 function tree(a,r,h){
  const t=place(group(lawn,0,0),a,r);
  node(t,shadow,0x68a04b,1,.004,0,h*.54,h*.33,1).rotation.x=-PI/2;
  post(t,0x704436,0,h*.3,0,h*.021,h*.6);
  const tint=new T.Color(leaf[Math.floor(rnd()*leaf.length)]);
  // Short forked branches support each cluster, keeping the lower
  // boughs clear of the lawn and paths.
  if(r<55)for(const sign of [-1,1]){
   const m=post(t,0x704436,h*.063*sign,h*.447,0,h*.014,h*.295);
   m.rotation.z=-.46*sign
  }
  for(let j=0;j<6;j++){
   const b=j*2*PI/5,dx=j===5?0:h*.16*sin(b),dz=j===5?0:h*.16*cos(b);
   const col=tint.clone().multiplyScalar(.71+j*.076);
   node(t,j===5||r<55?bush:rock,col,dx,h*(j===5?.84:.57+rnd()*.16),dz,h*.20,h*.235,h*.20).rotation.y=rnd()*4;
   if(r<55&&j<5)node(t,rock,col.clone().lerp(new T.Color(0xffd976),.18),dx*1.52,h*(.695+j*.023),dz*1.52,h*.087,h*.092,h*.085);
  }
  node(t,rock,0x617536,0,h*.04,0,h*.15,h*.082,h*.115)
 }
 for(let i=0;i<110;i++){
  const a=i*.057;
  if([-.41,.56,1.89,-2.11].every(b=>cos(a-b)<.945))tree(a,64+rnd()*12,11+rnd()*15)
 }
 for(let a of [-3,-2.82,-2.69,-2.57,-1.63,-1.51,-1.02,-.84,-.1,.03,.15,1.12,1.28,2.47,2.6,2.72])tree(a,26+rnd()*10,10+rnd()*6);
 // A foreground border of bright daylilies around the inside of the walk.
 for(let j=0;j<136;j++){
  const a=j*2*PI/136,r=8.29+.25*rnd();
  if([-.46,.51,-1.24,1.89,-2.11,2.99].some(b=>cos(a-b)>.955))continue;
  const root=place(group(lawn,0,0),a,r);
  node(root,rock,j%2?0x679939:0x72ab49,0,.18,0,.48,.26,.4);
  for(const sign of [-1,1]){
   const color=[0xffbb27,0xfff4dd,0xf97757][j%3];
   node(root,rock,color,.17*sign,.39,0,.112,.106,.1);
   node(root,rock,0xffba13,.17*sign,.427,.053,.056,.064,.053);
  }
 }
 for(let j=0;j<170;j++){
  const a=rnd()*PI*2,r=13+rnd()*27,s=.4+rnd()*.6;
  if([-.46,.51,-1.24,1.89,-2.11,2.99].some(v=>Math.cos(PI-a-v)>0&&Math.abs(r*sin(PI-a-v))<3.15))continue;
  node(lawn,rock,rnd()<.6?0x657939:0x879542,r*sin(a),s*.29,r*cos(a),s*1.23,s*.58,s);
 }
 bake(scene,lawn);
 const clouds=new T.Group(),fluff=new T.SphereGeometry(1,10,7);
 for(let j=0;j<20;j++){
  const t=place(group(clouds,0,0),j*PI/10+rnd()*.19,118),y=31+rnd()*31;
  const size=.7+rnd()*.54;
  for(const [x,h,r] of [[-10,1,4],[-5,2.2,5.5],[0,3,7],[7,1.7,5],[11,1,3]]){
   node(t,fluff,0xfffaf1,x*size,y+h*size,0,(r+1)*size,r*.8*size,r*size)
  }
 }
 const horizon=new T.Group();
 bake(horizon,clouds);scene.add(horizon);
 const day=courtyardLife(scene);
 return (time,angle,camera)=>{
  horizon.rotation.y=-.006*time;
  day(time,angle,camera)
 }
}

export function createCourt(canvas,start,forceStill=false){
 const gl=!forceStill&&!(navigator.deviceMemory<=2)&&canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
 // The fallback is a seamless equirectangular render of the same geometry.
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true}):null;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.25,170);
 const still=gl?null:new Image(),ctx=gl?null:canvas.getContext('2d');
 let updateDay;
 if(gl)updateDay=populate(scene);
 else{
  if(!ctx)return null;
  still.onload=()=>{if(active)draw()};
  still.src='campus-panorama.webp'
 }
 let time=0,angle=views[start+1],target=angle,active=false,play=false,frame=0,last=0;
 function draw(){
  if(still){
   if(!still.naturalWidth)return;
   const w=canvas.width,h=canvas.height,span=h*still.naturalWidth/still.naturalHeight;
   const left=(w-span)/2-angle*span/(2*PI);
   for(let x=left-Math.ceil(left/span)*span;x<w;x+=span)ctx.drawImage(still,x,0,span+1,h);
   panoramaBreeze(ctx,w,h,time,angle);
   return
  }
  const x=sin(angle),z=-cos(angle);
  const high=camera.aspect<1?3.47:2.94;
  camera.position.set(x*.72,high,z*.72);camera.lookAt(x*52,high+3.74,z*52);
  updateDay(time,angle,camera);
  renderer.render(scene,camera)
 }
 function resize(){
  if(!active)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(window.devicePixelRatio||1,1700/w,1100/h,1.45);
  if(still){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);draw();return}
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
  camera.aspect=w/h;camera.fov=w<h?64:51;camera.updateProjectionMatrix();draw()
 }
 function animate(now){
  if(!active||!play)return;
  frame=requestAnimationFrame(animate);
  const elapsed=now-last;
  if(elapsed<39)return;
  last=now;
  const dt=Math.min(elapsed/1000,.1);
  time+=dt;target+=dt*.041;
  angle+=(target-angle)*(1-Math.exp(-3.4*dt));draw()
 }
 return {
  resize,
  focus(id){
   const a=views[id+1]-angle;
   target=angle+Math.atan2(sin(a),cos(a));
   if(!play){angle=target;if(active)draw()}
  },
  setActive(show,moving){
   cancelAnimationFrame(frame);active=show;play=moving;
   if(!active)return;
   resize();last=performance.now();
   if(play)frame=requestAnimationFrame(animate)
  }
 }
}
