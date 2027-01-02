import {supportPose,scoopEnd,cotEnd,gripWidth} from './transferMotion.js';
import * as T from './three.module.min.js';
const frame=0xaeb8b8,grip=0x293940,gold=0xd79924;
const vec=(...p)=>new T.Vector3(...p);
function part(root,geo,color,x=0,y=0,z=0){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.72}));
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;root.add(m);return m
}
function box(root,c,x,y,z,w,h,d){return part(root,new T.BoxGeometry(w,h,d),c,x,y,z)}
function rod(root,c,a,b,r=.018){
 const m=part(root,new T.CylinderGeometry(r,r,1,10),c);
 const from=vec(...a),to=vec(...b),d=to.clone().sub(from);
 m.position.copy(from).lerp(to,.5);m.scale.y=d.length();m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return m
}
// Flat webbing follows the padded shoulders, torso and thighs. A single
// strip per belt avoids both hovering crossbars and extra draw calls.
function webbing(root,color,points,width,axis){
 const pos=[],index=[];
 for(const [j,p] of points.entries()){
  const a=vec(...p),w=axis.clone().multiplyScalar(width/2);
  pos.push(...a.clone().sub(w).toArray(),...a.add(w).toArray());
  if(j){const k=2*j;index.push(k-2,k-1,k,k,k-1,k+1)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setIndex(index);geo.computeVertexNormals();const belt=part(root,geo,color);belt.material.side=T.DoubleSide;
}
function beltAcross(group,color,z,section,width){
 const path=[...section.slice(1).reverse().map(([x,y])=>[-x,y,z]),...section.map(([x,y])=>[x,y,z])];
 webbing(group,color,path,width,vec(0,0,1));
}
function wheel(root,x,y,z,r){
 const hub=new T.Group();hub.position.set(x,y,z);root.add(hub);
 const tyre=part(hub,new T.TorusGeometry(r,.018,8,32),grip);tyre.rotation.y=Math.PI/2;
 for(let i=0;i<6;i++){
  const a=Math.PI*i/6,dy=Math.sin(a)*r,dz=Math.cos(a)*r;
  rod(hub,frame,[0,-dy,-dz],[0,dy,dz],r>.2?.004:.008)
 }
 return hub
}
// Two split shells nest on the mattress. Each end has a pair of exposed
// cross-grips, at the same coordinates the responders' hands follow.
function scoopStretcher(parent){
 const halves=[];
 for(const side of [-1,1]){
  const half=new T.Group();parent.add(half);halves.push(half);
  const color=0xd2b254;
  const sections=[[-.93,.115],[-.72,.21],[-.39,.247],[.19,.247],[.66,.18],[.93,.115]];
  const points=[],indices=[];
  for(const [z,width] of sections){
   points.push(side*.016,.010,z,side*width,.031,z,side*width,.050,z,side*.016,.034,z);
  }
  for(let j=0;j<sections.length-1;j++)for(let k=0;k<4;k++){
   const a=j*4+k,b=j*4+(k+1)%4;indices.push(a,b,b+4,a,b+4,a+4)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
  const shell=part(half,geo,color);shell.material.side=T.DoubleSide;
  for(const end of [-1,1]){
   rod(half,color,[side*.109,.035,end*.91],[side*.106,.058,end*scoopEnd],.015);
   rod(half,color,[side*.145,.029,end*.84],[side*.247,.058,end*scoopEnd],.015);
   rod(half,grip,[side*.104,.058,end*scoopEnd],[side*.252,.058,end*scoopEnd],.016)
  }
 }
 const belts=new T.Group();parent.add(belts);
 for(const [z,section] of [
  [-.315,[[0,.264],[.09,.257],[.14,.230],[.161,.205],[.185,.047]]],
  [.11,[[0,.232],[.105,.241],[.145,.233],[.17,.201],[.21,.041]]],
  [.55,[[0,.211],[.138,.216],[.177,.190],[.209,.047]]]
 ])beltAcross(belts,0x435f65,z,section,.033);
 return function update(p,deck){
  const pose=supportPose(p,deck);
  halves.forEach((half,i)=>half.position.set(pose.x+(i?1:-1)*pose.open,pose.y,pose.z));
  belts.position.set(pose.x,pose.y,pose.z);
  belts.visible=p.stage>=4||!!(p.motion?.scoopBelt>.15);
  belts.scale.y=p.stage>=4?1:Math.max(.15,p.motion?.scoopBelt||0);
 }
}
export function stretcher(root){
 const group=new T.Group(),deck=new T.Group(),under=new T.Group();
 root.add(group);group.add(deck,under);
 const scoop=new T.Group();root.add(scoop);const poseScoop=scoopStretcher(scoop);
 const rails=[];
 box(deck,grip,0,-.021,0,.66,.053,1.93);
 box(deck,0x91c1b9,0,.035,0,.62,.083,1.88);
 box(deck,0xe4e9df,0,.09,-.69,.42,.072,.32);
 const straps=[];
 for(const [z,section] of [
  [-.4,[[0,.352],[.085,.347],[.136,.327],[.161,.308],[.18,.154],[.28,.077]]],
  [.17,[[0,.316],[.10,.320],[.15,.312],[.174,.286],[.20,.148],[.28,.076]]],
  [.61,[[0,.287],[.133,.290],[.165,.282],[.19,.249],[.221,.114],[.28,.077]]]
 ]){
  const belt=new T.Group();deck.add(belt);
  beltAcross(belt,0x364b55,z,section,.045);
  if(z<0)for(const s of [-1,1])webbing(belt,0x364b55,[
   [s*.115,.151,-.52],[s*.113,.271,-.482],[s*.098,.326,-.45],[s*.08,.346,z]
  ],.043,vec(1,0,0));
  box(belt,0x9aa4a5,.025,section[0][1]+.004,z,.039,.008,.054);straps.push(belt)
 }
 for(const x of [-.343,.343]){
  rod(deck,frame,[x,-.01,-1.02],[x,-.01,1.02],.027);
  const rail=new T.Group();deck.add(rail);rails.push(rail);
  for(const z of [-.45,.44])rod(rail,gold,[x,.0,z],[x,.16,z],.019);
  rod(rail,gold,[x,.16,-.45],[x,.16,.44],.022);
 }
 for(const end of [-1,1]){
  rod(deck,frame,[-.343,-.01,end*cotEnd],[.343,-.01,end*cotEnd],.018);
  for(const s of [-1,1])rod(deck,grip,[s*(gripWidth-.051),-.01,end*cotEnd],[s*(gripWidth+.051),-.01,end*cotEnd],.024);
 }
 const struts=[],wheels=[];
 for(const x of [-.28,.28])for(const s of [-1,1]){
  struts.push(rod(under,frame,[x,0,0],[x,.50,0],.024));
  wheels.push(wheel(under,x,.09,s*.59,.069));
 }
 function update(p,rel){
  group.visible=!!p.cot;scoop.visible=group.visible;if(!p.cot)return;
  group.position.copy(rel(p.cot));deck.position.y=p.lift;poseScoop(p,group.position);
  for(const rail of rails)rail.position.y=-.149*(1-(p.stage>=4?1:p.secured||0));
  const bottom=T.MathUtils.lerp(.086,p.lift-.13,p.fold||0);
  struts.forEach((m,i)=>{
   const x=i<2?-.28:.28,sign=i%2?1:-1;
   const a=vec(x,p.lift-.041,-sign*.49),b=vec(x,bottom,sign*.59),delta=b.clone().sub(a);
   m.position.copy(a).lerp(b,.5);m.scale.y=delta.length();m.quaternion.setFromUnitVectors(vec(0,1,0),delta.normalize());
   wheels[i].position.y=bottom
  });
  for(const [i,strap] of straps.entries()){
   const fastened=T.MathUtils.smoothstep((p.secured||0)*2.0-i*.48,0,1);
   strap.visible=fastened>0;strap.scale.y=.18+.82*fastened;
  }
 }
 return {group,scoop,update}
}
export function wheelchair(root){
 const group=new T.Group();root.add(group);
 box(group,0x34495c,0,.49,0,.45,.055,.42);
 box(group,0x354b60,0,.693,.201,.45,.41,.041).rotation.x=.09;
 const wheels=[],rests=[];
 for(const side of [-1,1]){
  const x=side*.245;
  rod(group,frame,[x,.12,-.19],[x,.46,.21]);rod(group,frame,[x,.15,.19],[x,.47,-.19]);
  rod(group,frame,[x,.17,.20],[x,.96,.23]);rod(group,grip,[x,.96,.23],[x,.96,.36],.022);
  rod(group,frame,[x,.47,.16],[x,.68,.16]);rod(group,grip,[x,.68,.16],[x,.68,-.15],.022);
  wheels.push(wheel(group,side*.28,.306,.096,.285),wheel(group,x,.101,-.249,.083));
  const rest=new T.Group();group.add(rest);rest.position.set(x,.38,-.18);
  rod(rest,frame,[0,0,0],[0,-.25,-.18]);box(rest,grip,-side*.071,-.25,-.21,.14,.023,.14);rests.push(rest)
 }
 return {group,update(x,z,fold,travel){
  group.position.set(x,0,z);for(const [i,r] of rests.entries())r.rotation.y=(i?1:-1)*fold*1.16;
  wheels.forEach((r,i)=>r.rotation.x=travel/(i%2?.083:.285))
 }}
}
