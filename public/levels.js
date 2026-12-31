import {createCabin,heightOf} from './liftCabin.js';
import {floors,entranceLevels} from './floorCatalog.js';
import {building,portal,buildings} from './doors.js';
import {roomLabels} from './interiors.js';
import {dormFloors} from './dormTours.js';
import {icon} from './icons.js';
const all={...floors,...dormFloors};
const $=id=>document.getElementById(id);
const total=buildings.length+Object.values(all).flat().length;
export function createLevels({s,tr,lang,show,close,fx,life,rebuild,notice,create,release,shop,dorms,clear}){
 const tools=$('roomTools'),lift=$('liftBtn'),buy=$('shopBtn'),curtain=$('liftMotion');
 let preferred=null,cache='',menuLock=false;
 const find=(id,k)=>all[id]?.find(x=>x.key===k);
 const lobby=id=>entranceLevels[id]??'L';
 const floorOf=r=>find(r.id,r.level)?.level??lobby(r.id);
 const floorTag=n=>tr('Floor ','Lantai ','Piso ')+n;
 const title=r=>find(r.id,r.level)?.label[lang()]||roomLabels[r.id]?.[lang()]||r.name;
 const caption=()=>s.room?.id==='rec'?tr('Rooms','Ruangan','Salas'):tr('Elevator','Lift','Ascensor');
 function facts(id){
  const stops=all[id]||[];
  return '<div class="floorFacts">'+icon('lift')+'<div><b>'+tr('Playable spaces','Ruang yang bisa dijelajahi','Espacios para explorar')+' · '+(1+stops.length)+'</b><small>'+tr('In the simulator','Dalam simulator','En el simulador')+' · '+buildings.length+tr(' buildings',' gedung',' edificios')+' / '+total+tr(' spaces',' ruang',' espacios')+'</small></div></div>'
 }
 function prepare(room){
  if(room.dormKey)room.readers=[];
  room.levelName=title(room)
 }
 function hud(){
  const r=s.room;
  if(!r||s.entry){tools.hidden=true;cache='';return}
  const showLift=!!all[r.id],available=life.active&&!life.sample;
  const target=find(r.id,life.dormDestination?.()||preferred);
  const key=[lang(),r.id,r.level,s.entry,available,target?.key,shop.label()].join('|');
  if(cache!==key){
   cache=key;tools.hidden=false;
   lift.hidden=!showLift;buy.hidden=!available;
   if(showLift)lift.innerHTML=icon('lift')+'<span>'+caption()+' · '+floorOf(r)+(target&&target.key!==r.level?' → '+target.level:'')+'</span>';
   if(available)buy.innerHTML=icon('wallet')+'<span>'+shop.label()+'</span>'
  }
  if(showLift){
   // A lap passes directly alongside the mezzanine lift. Runners should
   // only trigger it when deliberately approaching its south-facing door.
   const atLanding=r.level!=='rec-track'||(s.z>9.64&&Math.cos(s.yaw)<-.68);
   const closeBy=atLanding&&Math.hypot(s.x-r.lift[0],s.z-r.lift[1])<1.35;
   if(closeBy&&!menuLock&&s.speed>.1&&!$('modal').open){menuLock=true;if(target&&r.level!==target.key&&life.dormDestination?.())ride(target,all[r.id]);else open()}
   if(!closeBy&&(!r.level||Math.abs(s.x)>1.5||s.z<8.82))menuLock=false
  }
  $('passport').textContent=title(r)
 }
 function open(){
  const r=s.room;
  if(!r||!all[r.id]||s.liftRide)return;
  if(find(r.id,life.dormDestination?.())&&Math.hypot(s.x-r.lift[0],s.z-r.lift[1])>1.6)return notice(tr('Walk to the elevator','Jalan ke lift','Camina hasta el ascensor'));
  const choices=[{key:'',level:lobby(r.id),label:roomLabels[r.id]},...all[r.id]].sort((a,b)=>heightOf(a.level)-heightOf(b.level));
  const current=choices.find(a=>a.key===(r.level||''))||choices[0];
  if(r.level)choices.unshift(choices.splice(choices.findIndex(a=>!a.key),1)[0]);
  show('<div class="eyebrow">'+caption()+' · '+r.name+' · '+floorTag(current.level)+'</div><h3>'+tr('Choose your stop','Pilih tujuan','Elige tu parada')+'</h3><div class="liftRows">'+choices.map(row=>{
   const now=row===current;
   const heading=r.id==='rec'&&(!row.key||row===choices.find(q=>q.level===row.level))
    ?'<h4 class="recStorey">'+floorTag(row.level)+'</h4>':'';
   const move=!row.key?tr('Lobby · Exit to campus','Lobi · Keluar ke kampus','Vestíbulo · Salida al campus'):row.level===current.level?tr('Walk on this floor','Jalan di lantai ini','En este piso'):tr('Take the elevator','Naik lift','Usar el ascensor');
   return heading+'<button class="liftRow" data-level="'+row.key+'" '+(now?'disabled':'')+'><strong>'+row.level+'</strong><span>'+row.label[lang()]+(!row.key?' · '+tr('Entrance','Pintu masuk','Entrada'):'')+'<small>'+(now?tr('You are here','Kamu di sini','Estás aquí'):row.key===preferred?tr('Your tour','Tujuan turmu','Tu visita'):move)+'</small></span>'+icon(now?'check':'right')+'</button>'
  }).join('')+'</div><p class="roomFine">'+tr('Selected spaces only. The lift, layout and dorm floor numbers are simulated. Real access varies.','Hanya ruang pilihan yang dimodelkan. Lift, tata ruang, dan nomor lantai kamar asrama merupakan simulasi. Akses di kampus bisa berbeda.','Solo hay espacios seleccionados. El ascensor, la distribución y los pisos de los dormitorios son simulados. El acceso real varía.')+'</p>'+
  (current.url?'<div class="roomSources"><a href="'+current.url+'" target="_blank" rel="noopener noreferrer">'+tr('Official guide','Panduan resmi','Guía oficial')+' ↗</a></div>':'')+
  (r.dormKey&&r.id!=='murray'?'<button class="neutral wide" id="roomAbout">'+tr('Explore this room','Lihat detail kamar','Conoce la habitación')+'</button>':'')+
  '<button class="primary wide" data-close>'+tr('Stay here','Tetap di sini','Quedarme aquí')+'</button>','roomPanel');
  for(const el of document.querySelectorAll('[data-level]'))el.onclick=()=>ride(choices.find(item=>item.key===el.dataset.level),choices);
  if(r.dormKey&&r.id!=='murray')$('roomAbout').onclick=()=>dorms.details(r.dormKey,true)
 }
 function ride(row,choices){
  if(!row||!s.room||s.liftRide||(s.room.level||'')===row.key)return;
  close();clear();fx('tap');
  const cabin=createCabin(s,floorOf(s.room),row.level,choices.map(f=>f.level));
  s.liftRide={row,cabin,time:0,moved:false};
  curtain.hidden=false;
  curtain.querySelector('span').textContent=row.label[lang()];
  $('hud').inert=true;
  tick(0)
 }
 function tick(dt){
  const ride=s.liftRide;if(!ride)return;
  const {cabin,row}=ride;
  ride.time+=Math.min(dt,.18);
  const state=cabin.step(ride.time);
  if(state.level!==ride.lastLevel||state.phase!==ride.phase){
   const upwards=cabin.delta>0,phase=state.phase;
   const n=state.level;
   const labels={
    hall:tr('Walking on this floor','Berjalan di lantai yang sama','En el mismo piso'),
    in:tr('Boarding','Masuk lift','Entrando'),
    close:tr('Doors closing','Pintu menutup','Cerrando puertas'),
    travel:upwards?tr('Going up','Naik','Subiendo'):tr('Going down','Turun','Bajando'),
    open:tr('Doors opening','Pintu membuka','Abriendo puertas'),
    out:tr('Stepping out','Keluar lift','Saliendo')
   };
   curtain.querySelector('b').textContent=(cabin.same?'':upwards?'↑ ':'↓ ')+n+(n!==row.level?' → '+row.level:'');
   curtain.querySelector('small').textContent=labels[phase]+' · '+floorTag(n);
   ride.phase=phase;ride.lastLevel=n
  }
  curtain.style?.setProperty('--ride',Math.min(1,ride.time/cabin.duration));
  if(!ride.moved&&(cabin.same?ride.time>=cabin.duration*.67:state.move===1)){
   ride.moved=true;
   // Enter on the sideline so a hoop post never blocks the first view.
   const x=row.key==='rec-court'?-6.2:0;
   const previous=s.room,q=portal(building(previous.id),previous.outside),next=create(q,{level:row.key,x,z:7.2,yaw:0});
   next.outside=previous.outside;
   if(next.dormKey||next.level)next.readers=[];
   release();previous.dispose();
   Object.assign(s,{room:next,x,z:7.2,y:0,face:0,yaw:0,first:false,pitch:row.key==='rec-track'?-.36:-.115,zoom:next.bounds ? .82 : 1,speed:0,partner:null});
   preferred=null;menuLock=false;
   if(!cabin.same)fx('bell')
  }
  if(ride.time>=cabin.duration){
   cancel();rebuild();if(life.active)life.saveGame();
   notice(floorTag(row.level)+' · '+title(s.room));
   shop.arrive?.(s.room)
  }
 }
 function cancel(){
  s.liftRide?.cabin?.dispose();s.liftRide=null;curtain.hidden=true;$('hud').inert=false;clear()
 }
 function exit(room){
  if(!room.level)return false;
  if(!menuLock){menuLock=true;open()}
  return true
 }
 lift.onclick=open;buy.onclick=shop.open;
 return {prepare,exit,open,facts,hud,tick,cancel,name:title,lobby,roomFloor:floorOf,
  afterEnter(room){
   if(room.level)room.readers=[];
   const dest=find(room.id,preferred);
   if(dest)notice(caption()+' · '+dest.level+' · '+dest.label[lang()]);
   shop.arrive(room)
  },
  afterLeave(){cache='';tools.hidden=true;menuLock=false;shop.leave()},
  aim(key){preferred=key},count:total}
}
