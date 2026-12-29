import {walks,streets,admissionsDrive,admissionsCircle,distanceFrom,canAdvance,paved} from './geography.js';
import {floorOf} from './bridge.js';
import {stairHeight} from './terrain.js';
const driveway=[admissionsDrive,admissionsCircle];
// Bicycle and scooter wheels must stay on a path or the paved apron.
// A pedestrian can still get to outdoor quests on the lawn.
export function ridingSurface(s,x,z){
 if(stairHeight(x,z)>.075)return false;
 if(floorOf({...s,x,z})>.02)return true;
 return distanceFrom(x,z,walks)<1.15||distanceFrom(x,z,streets)<3.6||distanceFrom(x,z,driveway)<3.35||paved(x,z,'ride')
}
export function encounter(s,x,z,people){
 const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);
 if(d<.00001||s.room)return null;
 const wheel=s.mode==='bike'?.64:s.mode==='scooter'?.38:0;
 const a=x+dx*wheel/d,b=z+dz*wheel/d;
 for(const p of people){
  if(!p||Math.abs(x-p.x)>1.6||Math.abs(z-p.z)>1.6||p.family||p.partner||p===s.partner||p.peer||p.online)continue;
  const r=Math.hypot(x-p.x,z-p.z);
  if(Math.hypot(s.x-p.x,s.z-p.z)<=r||Math.min(Math.hypot(a-p.x,b-p.z),r)>(wheel?.61:.54))continue;
  if(Math.abs(floorOf(s)-floorOf(p))>.67)continue;
  if(!wheel||canAdvance({...s},p.x,p.z,.09))return p
 }
 return null
}
// A blocked wheel is a brake, never a command to return a rental. In
// particular, do not let a slide around a wall cut across a lawn or stair.
// Inputs are already divided into short steps by the movement loop.
const brakes=new WeakMap();
export function rollingStep(s,dx,dz,people,move,permit,onEdge,onCollision){
 if(s.rentalLocked)return false;
 let state=brakes.get(s);
 if(!state){state={edgeAt:0,person:null};brakes.set(s,state)}
 if(state.person&&Math.hypot(s.x-state.person.x,s.z-state.person.z)>1.85)state.person=null;
 const x=s.x+dx,z=s.z+dz;
 if(!ridingSurface(s,x,z)){
  const now=performance.now();
  if(now>=state.edgeAt){state.edgeAt=now+5100;onEdge()}
  return false
 }
 function tryMove(u,v){
  const hit=encounter(s,u,v,people);
  if(hit){
   // Holding the arrow against one person must not generate new violations.
   if(state.person!==hit){state.person=hit;onCollision(hit)}
   return false
  }
  if(s.mode==='scooter'&&!permit(u,v))return false;
  if(!move(u,v))return null;
  s.x=u;s.z=v;return true
 }
 const result=tryMove(x,z);
 if(result!==null)return result;
 if(Math.abs(dx)<.00001||Math.abs(dz)<.00001)return false;
 // A diagonal approach to an obstacle can slide along one safe axis.
 for(const [u,v] of Math.abs(dx)>Math.abs(dz)?[[x,s.z],[s.x,z]]:[[s.x,z],[x,s.z]]){
  if(!ridingSurface(s,u,v))continue;
  const slide=tryMove(u,v);
  if(slide!==null)return slide
 }
 return false
}
export function reaction({s,tr,show,btn,title,link,game,get,save,dismount,audible}){
 const rules='https://www.vanderbilt.edu/transportation-parking/transportation-and-mobility/coummutecampus/micromobility/';
 const count=Math.max(0,parseInt(get('simCollisions',0))||0)+1;
 const bike=s.mode==='bike';
 save('simCollisions',count);s.speed=0;
 show(title(tr('Simulation · Violation','Simulasi · Pelanggaran','Simulación · Infracción')+' '+count,tr('Give pedestrians priority','Dahulukan pejalan kaki','Da prioridad a los peatones'))+
 '<div class="quote21" lang="en">“Ouch! That hurts!”</div>'+
 '<p>'+tr('Your '+(bike?'bike':'scooter')+' hit a pedestrian. You’ve stopped. Check on them and wait for the path to clear.',(bike?'Sepeda':'Skuter')+'mu menabrak pejalan kaki. Kamu berhenti. Pastikan orang itu baik-baik saja dan tunggu sampai jalur aman.',(bike?'Tu bicicleta':'Tu patinete')+' chocó con un peatón. Te has detenido. Comprueba que esté bien y espera a que el camino esté libre.')+'</p>'+
 '<p>'+tr('Slow down, signal before passing and leave room. Walk in crowds.','Pelankan laju, beri tanda sebelum mendahului, dan jaga jarak. Turun dan berjalan kaki saat ramai.','Reduce la velocidad, avisa antes de adelantar y mantén la distancia. Camina si hay mucha gente.')+'</p>'+
 link(rules,tr('Vanderbilt guidelines','Panduan Vanderbilt','Normas de Vanderbilt'))+'<div class="stack" style="margin-top:18px">'+btn(tr('Wait on the bike or scooter','Tunggu di kendaraan','Esperar sin bajar'),'data-close',false)+
 btn(tr('Park & walk','Parkir dan jalan kaki','Aparcar y caminar'),'data-close id="parkAfterContact"')+'</div>','board21');
 document.getElementById('parkAfterContact')?.addEventListener('click',dismount,{once:true});
 if(audible&&typeof Audio!=='undefined'){
  const clip=new Audio('voices/ouch.mp3');
  clip.play().catch(()=>{});
  document.getElementById('modal').addEventListener('close',()=>clip.pause(),{once:true})
 }
}
