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
function wheel(root,x,y,z,r){
 const hub=new T.Group();hub.position.set(x,y,z);root.add(hub);
 const tyre=part(hub,new T.TorusGeometry(r,.018,8,32),grip);tyre.rotation.y=Math.PI/2;
 for(let i=0;i<6;i++){
  const a=Math.PI*i/6,dy=Math.sin(a)*r,dz=Math.cos(a)*r;
  rod(hub,frame,[0,-dy,-dz],[0,dy,dz],r>.2?.004:.008)
 }
 return hub
}
export function stretcher(root){
 const group=new T.Group(),deck=new T.Group(),under=new T.Group();
 root.add(group);group.add(deck,under);
 box(deck,grip,0,-.021,0,.66,.053,1.93);
 box(deck,0x91c1b9,0,.035,0,.62,.083,1.88);
 box(deck,0xe4e9df,0,.09,-.69,.42,.072,.32);
 const straps=[];
 for(const z of [-.21,.24,.56]){
  const belt=new T.Group();deck.add(belt);
  for(const s of [-1,1])rod(belt,0x364b55,[s*.28,.072,z],[s*.137,.235,z],.019);
  rod(belt,0x364b55,[-.137,.235,z],[.137,.235,z],.018);straps.push(belt)
 }
 for(const x of [-.343,.343]){
  rod(deck,frame,[x,-.01,-1.02],[x,-.01,1.02],.027);
  for(const z of [-.45,.44])rod(deck,gold,[x,.0,z],[x,.16,z],.019);
  rod(deck,gold,[x,.16,-.45],[x,.16,.44],.022);
 }
 const struts=[],wheels=[];
 for(const x of [-.28,.28])for(const s of [-1,1]){
  struts.push(rod(under,frame,[x,0,0],[x,.50,0],.024));
  wheels.push(wheel(under,x,.09,s*.59,.069));
 }
 function update(p,rel){
  group.visible=!!p.cot;if(!p.cot)return;
  group.position.copy(rel(p.cot));deck.position.y=p.lift;
  const bottom=T.MathUtils.lerp(.086,p.lift-.13,p.fold||0);
  struts.forEach((m,i)=>{
   const x=i<2?-.28:.28,sign=i%2?1:-1;
   const a=vec(x,p.lift-.041,-sign*.49),b=vec(x,bottom,sign*.59),delta=b.clone().sub(a);
   m.position.copy(a).lerp(b,.5);m.scale.y=delta.length();m.quaternion.setFromUnitVectors(vec(0,1,0),delta.normalize());
   wheels[i].position.y=bottom
  });
  for(const strap of straps)strap.visible=p.secured>.5
 }
 return {group,update}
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
