import * as T from './three.module.min.js';
import {bounds} from './geography.js';
import {icon} from './icons.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createFlight({s,tr,life,clear,refresh,stop}){
 const hud=document.getElementById('flyReadout'),game=document.getElementById('game');
 let state=null,rise=0;
 function land(){
  if(!state)return;
  clear();Object.assign(s,state.original);s.drone=null;state=null;rise=0;
  hud.hidden=true;game.classList.remove('flyFree');refresh()
 }
 function start(type){
  if(life.active||s.room||s.onBus||s.entry)return;
  if(state?.type===type)return land();
  if(!state){
   stop();clear();
   state={original:{yaw:s.yaw,pitch:s.pitch,first:s.first,zoom:s.zoom},height:105,x:s.x,z:s.z};
   s.pitch=-.57;s.zoom=1;
   s.drone={}
  }
  state.type=type;
  hud.hidden=false;game.classList.add('flyFree');
  hud.innerHTML='<button id="flightDown" aria-label="'+tr('Descend','Turun','Descender')+'">−</button><strong></strong><button id="flightUp" aria-label="'+tr('Climb','Naik','Ascender')+'">+</button><button id="returnFlight">'+icon('walk')+tr('Land','Mendarat','Aterrizar')+'</button>';
  for(const [id,dir] of [['flightDown',-1],['flightUp',1]]){
   const b=document.getElementById(id);
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);rise=dir};
   b.onpointercancel=b.onlostpointercapture=b.onpointerup=()=>rise=0;
   b.onclick=()=>state.height=clamp(state.height+dir*6,55,225)
  }
  document.getElementById('returnFlight').onclick=land;
  move(0,0,0,0);refresh()
 }
 function move(dt,fw,side,dz){
  if(!state)return;
  const f=state,turn=f.type==='heli'?.88:1.18;
  s.yaw+=side*dt*turn;s.pitch=clamp(s.pitch,-1.48,-.08);
  const speed=(f.type==='heli'?48:26)*dt*fw;
  f.x=clamp(f.x+Math.sin(s.yaw)*speed,bounds[0]+8,bounds[1]-8);
  f.z=clamp(f.z-Math.cos(s.yaw)*speed,bounds[2]+8,bounds[3]-8);
  f.height=clamp(f.height+dt*36*(rise+dz),55,225);
  Object.assign(s.drone,{vehicle:f.type,x:f.x,z:f.z,y:f.height-1.69,yaw:s.yaw,pitch:s.pitch,steer:side,forward:fw});
  const display=hud.querySelector('strong'),txt=Math.round(f.height)+' m';
  if(display.textContent!==txt)display.textContent=txt
 }
 return {land,start,move,get active(){return !!state},get type(){return state?.type}}
}
// The aircraft is framed in the lower third of the chase camera. Its actual
// position and heading travel with the camera, separate from the walker.
export function aircraft(){
 const base=new T.Group(),cabin=new T.Group(),drone=new T.Group(),rotors=[];
 base.name='Air tour';base.add(cabin,drone);
 function piece(g,c,x,y,z,w,h,d,round=false){
  const obj=new T.Mesh(round?new T.SphereGeometry(.5,18,11):new T.BoxGeometry(),new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.22}));
  obj.scale.set(w,h,d);obj.position.set(x,y,z);g.add(obj);return obj
 }
 const dark=0x172330,gold=0xf4b345,white=0xf6f3ea,blue=0x2e5669;
 piece(cabin,gold,0,0,-.44,1.72,1.53,3.02,true);
 piece(cabin,blue,0,.17,-.84,1.74,1.39,2.44,true);
 piece(cabin,white,0,.14,.18,1.67,1.46,1.91,true);
 piece(cabin,dark,0,.21,1.33,.27,.27,2.98).rotation.x=-.12;
 piece(cabin,gold,0,.37,2.69,.15,.95,.46).rotation.x=.3;
 piece(cabin,white,0,.29,2.29,1.33,.082,.31);
 piece(cabin,dark,0,.89,0,.14,.51,.14);
 for(const side of [-1,1]){
  piece(cabin,dark,side*.66,-.97,-.24,.096,.088,2.48);
  for(const z of [-.91,.24])piece(cabin,dark,side*.54,-.71,z,.056,.55,.082).rotation.z=.43*side;
  piece(cabin,side===1?0x19ff7c:0xff5845,side*.65,.34,2.29,.09,.076,.25)
 }
 function spin(g,x,y,z,r,tail=false){
  const a=new T.Group();a.position.set(x,y,z);g.add(a);rotors.push({a,tail});
  for(const sign of [-1,1]){
   piece(a,dark,0,0,r*.48*sign,r*.067,.048,r*.94);
   piece(a,gold,0,0,r*.951*sign,r*.067,.048,.102*r)
  }
  piece(a,white,0,0,0,.24,.16,.24,true);
  if(tail)a.rotation.z=1.57
 }
 spin(cabin,0,1.1,0,2.68);spin(cabin,.134,.48,2.71,.51,true);
 piece(drone,white,0,0,0,.72,.4,1,true);piece(drone,dark,0,-.15,-.31,.42,.43,.52,true);
 for(const side of [-1,1])for(const end of [-1,1]){
  piece(drone,dark,side*.37,0,end*.32,1,.085,.09).rotation.y=-.71*side*end;
  piece(drone,side>0?0x26d48b:0xf26b55,side*.75,.02,end*.65,.158,.19,.158);
  spin(drone,side*.75,.17,end*.65,.55)
 }
 return {base,update(d,t,camera){
   base.visible=!!d?.vehicle;if(!base.visible)return;
   cabin.visible=d.vehicle==='heli';drone.visible=!cabin.visible;
   base.position.set(0,-3.16,-10.35).applyQuaternion(camera.quaternion).add(camera.position);
   base.position.y+=Math.sin(t*2)*.052;
   base.rotation.set(-.09*(d.forward||0),-d.yaw,-.19*(d.steer||0),'YXZ');
   base.scale.setScalar((cabin.visible?.86:1.32)*Math.min(1,camera.aspect*1.42));
   for(const r of rotors)r.a.rotation.y=t*(r.tail?28:20)
 }}
}

