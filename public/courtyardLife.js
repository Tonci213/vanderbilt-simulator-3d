// Life on the circular promenade. All distances are local to the home scene.
// Keep pedestrians and cyclists on separate lanes on the same stone path.
import * as T from './three.module.min.js';
import {makeRider} from './riders.js';
const {cos,sin,PI,abs}=Math,tau=PI*2;
const mild={season:'fall',weather:'clear',period:'day'};
// With a common angular speed the two members of each pair stay together.
// A third, outer lane keeps the bicycle clear during every pass.
const stride=.116;
const travellers=[
 [-.49,10.07,stride,4,-1],[-.45,11.08,stride,1,1],
 [.47,12.25,-.255,2,0,'bike'],
 [.77,10.07,stride,10,-1],[.78,11.08,stride,6,1],
 [1.95,10.07,stride,5,0],
 [3.05,10.07,stride,8,-1],[3.08,11.08,stride,14,1],
 [4.02,11.08,stride,12,0],
 [5.03,10.07,stride,2,-1],[5.06,11.08,stride,7,1],
 [3.59,12.25,-.255,11,0,'bike']
];
const leafPalette=['#ffbf30','#f97932','#e34e27','#ffdb6d','#b0cf39'];
function leaf(i,time){
 const phase=i*2.39996,age=(i*.618+time*(.066+.004*(i%7)))%1;
 const cross=sin(phase+age*11);
 return {
  age,angle:phase+.42*age+.024*cross,r:5.6+i%14+.43*cos(phase+age*12),
  height:Math.max(.05,(1-age)*(7+i%4)+cross*.17),turn:phase+age*15,
  size:(.12+.019*(i%5))*Math.min(1,age*15,(1-age)*12)
 }
}
function autumn(scene){
 // A creased blade with pointed tips. One instanced draw call animates all
 // leaves, using the sun direction to reveal each side when it tumbles.
 const blade=new T.BufferGeometry();
 blade.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.86,.33,.03,-.26,.35,.07,.17,0,0,.8,-.35,.07,.17,-.33,.03,-.26,0,.15,0
 ],3));
 blade.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);blade.computeVertexNormals();
 const count=89;
 const leaves=new T.InstancedMesh(blade,new T.MeshLambertMaterial({side:T.DoubleSide}),count);
 const dummy=new T.Object3D();
 leaves.frustumCulled=false;
 leaves.name='Ginkgo leaves';
 leaves.instanceMatrix.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<count;i++)leaves.setColorAt(i,new T.Color(leafPalette[i%leafPalette.length]));
 scene.add(leaves);
 return time=>{
  for(let i=0;i<count;i++){
   const {angle,r,height,size,turn}=leaf(i,time);
   dummy.position.set(sin(angle)*r,height,-cos(angle)*r);
   dummy.rotation.set(turn*.67,turn,turn*1.44);dummy.scale.setScalar(size);dummy.updateMatrix();
   leaves.setMatrixAt(i,dummy.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }
}

function flight(i,time){
 const wing=(i%7)-3,bank=Math.floor(i/7);
 const ph=(bank?3.9:-.12)+.125*time;
 return {
  angle:ph-.042*abs(wing),height:12.9+wing*.44+bank*2+.51*sin(time*.77+i),
  radius:34+wing*1.86,flap:sin(time*9+i*7.34)
 }
}
function swifts(scene){
 // The birds are silhouettes with articulated wings, in a single batch.
 const geo=new T.BufferGeometry(),count=14;
 const pos=new T.BufferAttribute(new Float32Array(count*9*3),3);
 pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);
 const idx=[];
 for(let i=0;i<count;i++){
  const a=i*9;
  for(const b of [a+3,a+6])idx.push(a,b,a+2,a+2,b,b+1,b+1,b,b+2);
  idx.push(a,a+2,a+1);
 }
 geo.setIndex(idx);
 const birds=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x314964}));
 birds.frustumCulled=false;birds.name='Swifts';scene.add(birds);
 return time=>{
  for(let i=0;i<count;i++){
   const {angle,height,radius,flap}=flight(i,time);
   const x=sin(angle),z=-cos(angle);
   const point=(k,u,y,v)=>pos.setXYZ(9*i+k,x*(radius+v)-z*u,height+y,z*(radius+v)+x*u);
   point(0,.31,0,0);point(1,-.36,.036,0);point(2,-.16,-.055,0);
   for(const k of [3,6]){
    const sign=k===3?-1:1;
    point(k,.105,.13+flap*.17,.31*sign);
    point(k+1,-.15,.1+flap*.17,.26*sign);
    point(k+2,-.211,.06+flap*.47,(.73-.16*abs(flap))*sign)
   }
  }
  pos.needsUpdate=true;
 }
}

export function courtyardLife(scene){
 const shade=new T.CircleGeometry(1,18),shadow=new T.MeshBasicMaterial({transparent:true,opacity:.2,depthWrite:false,color:0x543359});
 const students=travellers.map(([start,r,rate,variant,companion,mode='walk'])=>{
  const platform=new T.Group();
  const contact=new T.Mesh(shade,shadow),cycle=mode==='bike';
  contact.rotation.x=-PI*.5;
  contact.scale.set(cycle?.31:.345,cycle?1.03:.51,1);
  contact.position.set(.05,.004,0);
  platform.add(contact);platform.visible=false;scene.add(platform);
  return {start,r,rate,variant,mode,platform,person:{companion},rider:null}
 });
 const gust=autumn(scene),flock=swifts(scene);
 return (time,heading,camera)=>{
  gust(time);flock(time);
  const side=Math.atan(Math.tan(camera.fov*PI/360)*camera.aspect);
  // Construct students when they first approach the camera. During
  // rotation we only update the actors that could actually be visible.
  for(const row of students){
   const {start,r,rate,variant,mode,platform,person}=row;
   const a=start+rate*time;
   platform.visible=cos(a-heading)>cos(side+.137);
   if(!platform.visible)continue;
   if(!row.rider){
    row.rider=makeRider(mode,variant);
    platform.add(row.rider.group)
   }
   platform.position.set(r*sin(a),.014,-r*cos(a));
   platform.rotation.y=-a-Math.sign(rate)*PI/2;
   row.rider.update(time,abs(rate)*r,mode==='bike'?-.18:0,mild,person)
  }
 }
}

// Small animated accents over the low-memory panorama. They use the same
// time source as the camera so the pause button stops absolutely all motion.
export function panoramaBreeze(ctx,w,h,time,angle){
 ctx.save();
 ctx.fillStyle='#324861';
 const span=h*5.28/tau;
 for(let i=0;i<14;i++){
  const a=flight(i,time);
  const x=w*.5+span*Math.atan2(sin(a.angle-angle),cos(a.angle-angle));
  if(x< -40||x>w+40)continue;
  const y=h*(.145+.016*(i%7)+.009*sin(time+i));
  const flap=h*.009*a.flap,r=h*.012;
  ctx.beginPath();ctx.moveTo(x-r,y-flap);
  ctx.quadraticCurveTo(x-r*.5,y-r*.7,x,y);
  ctx.quadraticCurveTo(x+r*.5,y-r*.7,x+r,y-flap);
  ctx.quadraticCurveTo(x+r*.5,y-r*.45,x,y+r*.24);
  ctx.quadraticCurveTo(x-r*.5,y-r*.45,x-r,y-flap);ctx.fill()
 }
 for(let i=0;i<70;i++){
  const a=leaf(i,time);
  const x=w*.5+span*Math.atan2(sin(a.angle-angle),cos(a.angle-angle));
  if(x< -40||x>w+40)continue;
  const y=h*(.54+(3.15-a.height)/a.r);
  const scale=Math.max(.001,h*a.size/a.r);
  ctx.fillStyle=leafPalette[i%leafPalette.length];
  ctx.beginPath();ctx.ellipse(x,y,scale*.3,scale*(.28+.44*abs(sin(a.turn))),a.turn*.8,0,tau);ctx.fill()
 }
 ctx.restore()
}
