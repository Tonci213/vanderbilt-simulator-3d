import {officeLocked} from './missionState.js';
import {markerLayout} from './hudLayout.js';
import {chapterHtml} from './campusChapters.js';
import {compareCard} from './photoAtlas.js';
import {building,buildings,doorNear,portal,roomKey,roomName} from './doors.js';
import {insideGuide} from './insideGuide.js';
import {sampleLobbyFacts} from './secondaryEntrances.js';
import {createInterior,roomLabels} from './interiors.js';
import {careCharacters} from './careVisit.js';
import {approaching,leaving,startEntry,startExit,sampleEntry,landing} from './entryMotion.js';
import {icon} from './icons.js';
import {same,stops} from './tourRoute.js';
const $=id=>document.getElementById(id);
const {hypot,round,min,max}=Math;
const plan='https://www.library.vanderbilt.edu/peabody/floorplans/';
const tagged={admissions:2,benson:8,science:16,studio:22,bookstore:21,westrow:24};
const visitLink=(url,title)=>url?'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+'</a>':'';
function planSize(room){
 const {half=8.64,front=11.72,back=-11.72}=room.bounds||{};
 const scale=room.bounds?246/Math.max(half*2,front-back):10.7;
 return {scale,half,front,back,center:160-(front+back)*scale/2}
}
function layout(room){
 const plate=document.createElement('canvas');plate.width=plate.height=320;
 const g=plate.getContext('2d');
 g.fillStyle='#142832';g.fillRect(0,0,320,320);
 const {scale,half,front,back,center}=planSize(room);
 g.translate(160,center);g.scale(scale,scale);
 g.fillStyle='#28414a';g.fillRect(-half,back,half*2,front-back);
 g.fillStyle='#807a66';
 const sample=room.bounds ? .38 : .25;
 for(let x=-half;x<half;x+=sample)for(let z=back;z<front;z+=sample)
 if(!room.clear(x,z,.03))g.fillRect(x,z,sample+.06,sample+.06);
 if(room.level==='rec-court'||room.level==='rec-track'){
  if(room.level==='rec-track'){
   // The runner is on the raised red loop, above the three courts.
   g.fillStyle='#994632';g.fillRect(-32,back,64,front-back);
   g.fillStyle='#293949';g.fillRect(-26,-26.5,52,32);
   g.lineWidth=.22;g.strokeStyle='#ffdfab';
   for(const shift of [1.1,3.2,5.3])g.strokeRect(-26-shift,-26.5-shift,52+shift*2,32+shift*2)
  }
  g.strokeStyle='#c2ebde';g.lineWidth=.26;
  for(let i=-1;i<=1;i++){
   const w=i===1?9:14.7,d=i===1?18:28;
   g.strokeRect(i*16.6-w/2,-10.5-d/2,w,d);g.strokeRect(i*16.6-w/2,-10.5,w,.1);
   g.fillStyle='#fce4a8';g.font='bold 4.8px Arial';g.textAlign='center';g.fillText(String(i+2),i*16.6,-12)
  }
 }else if(room.level==='rec-swim'){
  g.fillStyle='#339bd0';g.fillRect(-18,-21.23,36,22.86);
  g.strokeStyle='#b7d5ec';g.lineWidth=.09;
  for(let i=0;i<16;i++)g.strokeRect(-18+i*2.25,-21.23,2.25,22.86)
 }
 g.lineWidth=.24;g.strokeStyle='#bdb498';g.strokeRect(-half,back,half*2,front-back);
 g.fillStyle='#84e6c8';
 if(!room.level)g.fillRect(-1.63,11.35,3.26,.74);
 if(room.lift){
  const w=Math.max(1.82,16/scale),d=Math.max(1.05,11/scale);
  g.fillStyle='#ffe297';g.fillRect(room.lift[0]-w/2,room.lift[1]-.12,w,d)
 }
 return plate
}
function sketch(c,s,friend){
 const ctx=c.getContext('2d'),r=s.room;
 ctx.drawImage(r.map,0,0);
 const {center,scale}=planSize(r);
 ctx.save();ctx.translate(160,center);ctx.scale(scale,scale);
 if(friend){
  ctx.fillStyle='#ffce64';ctx.beginPath();ctx.arc(friend.x,friend.z,.87,0,Math.PI*2);ctx.fill();
 }
 ctx.translate(s.x,s.z);ctx.scale(10.7/scale,10.7/scale);ctx.rotate(s.yaw);ctx.fillStyle='#fff';ctx.beginPath();
 ctx.moveTo(0,-1.29);ctx.lineTo(.86,.88);ctx.lineTo(0,.56);ctx.lineTo(-.86,.88);ctx.closePath();ctx.fill();ctx.restore()
}
export function indoorUI({s,life,narrator,fx,clear,show,close,tr,lang,reset,save,free,notice,levels}){
 const action=$('doorAction'),info=$('roomInfo'),entry=$('doorPin'),guide=$('indoorCue');
 const nameOf=id=>roomLabels[id]?.[lang()]||tr('Sample lobby','Lobi simulasi','Vestíbulo de ejemplo');
 const outside=()=>s.room?.id==='rec'&&s.room.level?tr('Lift','Lift','Ascensor'):s.room?.level?tr('Lift to exit','Lift ke pintu keluar','Ascensor a la salida')+' · '+(levels?.lobby?.(s.room.id)??'L'):tr('Exit','Keluar','Salir');
 const label=r=>building(r.id)?.secondary?nameOf(r.id)+' · '+r.name:levels?.name?.(r)||nameOf(r.id);
 function recDirectory(){
  const info={
   'rec-court':tr('Courts 1 and 2 have basketball hoops. Court 3 has a volleyball net.','Lapangan 1 dan 2 untuk basket. Lapangan 3 dilengkapi net voli.','Las canchas 1 y 2 tienen aros de baloncesto. La cancha 3 tiene red de voleibol.'),
   'rec-swim':tr('Walk around the deck. Use Play sports for the 25 m swimming challenge.','Jelajahi tepi kolam. Pilih Olahraga untuk tantangan renang 25 m.','Recorre el borde de la piscina. Pulsa Deportes para nadar en el reto de 25 m.'),
   'rec-track':tr('Follow the red loop above the courts. The return lift is by the south railing.','Ikuti lintasan merah di atas lapangan. Lift berada di dekat pagar sisi selatan.','Sigue el circuito rojo sobre las canchas. El ascensor está junto a la barandilla sur.'),
   'rec-lockers':tr('Enter from the hall. The men’s locker room is on your left and the women’s is on your right.','Dari lorong masuk, ruang ganti pria ada di kiri dan ruang ganti wanita di kanan.','Desde el pasillo de entrada, el vestuario de hombres está a la izquierda y el de mujeres a la derecha.'),
   'rec-staff':tr('The office is on the left. The equipment shelves are on the right.','Kantor ada di kiri dan gudang peralatan di kanan.','La oficina está a la izquierda y el almacén de material a la derecha.')
  };
  return '<section class="recDirectory"><canvas id="planRoom" width="320" height="320"></canvas><div><b>'+
   tr('Floor ','Lantai ','Piso ')+levels.roomFloor(s.room)+'</b><p>'+
   (info[s.room.level]||tr('Find training spaces on both floors. Play sports opens three individual challenges.','Jelajahi kedua lantai. Pilih Olahraga untuk tiga tantangan individual.','Explora las dos plantas. Deportes abre tres retos individuales.'))+
   '</p><small>'+tr('White arrow · You &nbsp; / &nbsp; Gold · Lift','Panah putih · Kamu &nbsp; / &nbsp; Emas · Lift','Flecha blanca · Tú &nbsp; / &nbsp; Dorado · Ascensor')+
   (s.room.level?'':tr(' &nbsp; / &nbsp; Mint · Exit',' &nbsp; / &nbsp; Hijau · Keluar',' &nbsp; / &nbsp; Verde · Salida'))+
   '</small><button id="recDirectory" class="primary wide">'+icon('lift')+tr('Explore rooms','Pilih ruangan','Elegir sala')+'</button></div></section>'
 }
 function panel(id,fromIndex=false,browseOnly=false){
  const p=building(id),g=insideGuide[id]||{facts:sampleLobbyFacts,url:'https://www.vanderbilt.edu/facilities/maps/public/'},tour=stops[(tagged[id]||same[id]||1)-1],inRoom=s.room?.id===id;
  const directory=id==='rec'&&inRoom&&levels;
  const header='<div class="eyebrow">'+(inRoom?label(s.room):nameOf(id))+'</div><h3>'+roomName(p)+'</h3>';
  const explain=tr('Interior layouts and scale are approximate.','Ukuran dan tata ruang gedung dalam gim merupakan perkiraan.','La escala y la distribución de los interiores son aproximadas.');
  const official=visitLink(g.url,tr('Campus guide','Panduan resmi','Guía oficial'))+
   (id==='peabodylib'?visitLink(plan,tr('Floor plans','Denah asli','Planos')):'')+
   visitLink(g.panorama,tr('Building tour · 360°','Tur gedung · 360°','Visita · 360°'))+
   visitLink(g.examplePanorama,tr('Sample bedroom · 360°','Contoh kamar · 360°','Habitación de ejemplo · 360°'))+
   (insideGuide[id]?visitLink(tour.link,'YouVisit · '+(tagged[id]||same[id]?tour.name:tr('Campus','Kampus','Campus'))):'');
  const listen=narrator&&insideGuide[id]?'<div class="roomAudio"><button id="roomSound" aria-pressed="false">'+icon('sound')+'<span>'+tr('Student guide · EN','Pemandu · EN','Guía · EN')+'</span></button><span id="roomNote" role="status"></span></div>':'';
  const body=listen+chapterHtml(id,lang())+'<details class="storySources"><summary>'+tr('Room details','Info ruangan','Detalles de las salas')+'</summary><p>'+g.facts[lang()]+'</p></details>';
  show((fromIndex&&!browseOnly?'<img class="roomPreview" src="rooms/'+id+'.webp" alt="">':'')+header+(directory?recDirectory():'')+'<div class="roomFacts">' +(inRoom&&!directory?'<canvas id="planRoom" width="320" height="320"></canvas>':'')+'<div>'+body+'</div></div>'+
  (inRoom&&!directory?'<div class="legend">'+tr('White arrow · You &nbsp; / &nbsp; Mint · Exit','Panah putih · Kamu &nbsp; / &nbsp; Hijau · Keluar','Flecha blanca · Tú &nbsp; / &nbsp; Verde · Salida')+
   (life.targetRoom()===id?' &nbsp; / &nbsp; '+tr('Gold','Emas','Dorado')+' · '+life.partner().name:'')+'</div>':'')+
  compareCard(id,lang())+(levels?.facts?.(id)||'')+'<div class="roomSources">'+official+'</div><p class="roomFine">'+explain+'</p>'+
  (browseOnly?'<button id="returnIndex" class="neutral wide">'+tr('All buildings','Semua gedung','Todos los edificios')+'</button>':fromIndex?'<div class="roomButtons"><button id="returnIndex" class="neutral">'+tr('Back','Kembali','Volver')+'</button><button id="approach" class="primary">'+icon('walk')+tr('Start outside','Mulai dari luar','Empezar afuera')+'</button></div>':
   '<button class="primary wide" data-close>'+tr('Keep exploring','Lanjut jelajah','Seguir explorando')+'</button>'),life.active?'roomPanel manualGuide':'roomPanel');
  if(listen){
   const button=$('roomSound'),note=$('roomNote'),key='room:'+id;
   narrator.bindFull?.(key,button.parentElement,note,[g.facts[lang()],p.info?.[lang()]].filter(Boolean));
   const read=auto=>{
    note.textContent='';
    if(narrator.isPlaying(key))return narrator.stop();
    narrator.play(key,(inRoom?label(s.room):nameOf(id))+'. '+g.facts[lang()],{auto,button,onUnavailable:()=>{note.textContent=tr('Read the room guide below.','Baca panduan ruangan di bawah.','Lee la guía de la sala.')}})
   };
   button.onclick=()=>read(false);if(!life.active)read(true)
  }
  if(inRoom)sketch($('planRoom'),s,!s.room.level&&life.targetRoom()===id?life.partner():null);
  if(directory)$('recDirectory').onclick=()=>levels.open();
  if(fromIndex){
   $('returnIndex').onclick=()=>index(browseOnly);
   if(!browseOnly)$('approach').onclick=()=>{close();free(p)}
  }
 }
 function index(browseOnly=false){
  const list=buildings.slice().sort((a,b)=>roomName(a).localeCompare(roomName(b)));
  show('<div class="eyebrow">Vanderbilt · '+list.length+' '+tr('buildings','gedung','edificios')+(levels?.count?' · '+levels.count+' '+tr('playable spaces','ruang gim','espacios jugables'):'')+'</div><h3>'+(browseOnly?tr('Building guides','Panduan gedung','Guías de edificios'):tr('Step inside','Masuk gedung','Entra a explorar'))+'</h3>'+
   (browseOnly?'':'<p>'+tr('Walk toward the marked door. Your avatar will tap the card and walk inside when the light turns green.','Ikuti titik emas dan berjalanlah ke arah pintu. Avatar akan menempelkan kartu ke pemindai dan masuk saat lampunya hijau.','Camina hacia la puerta marcada. Tu avatar acercará la tarjeta al lector y entrará cuando la luz se ponga verde.')+'</p>')+
   '<input id="searchRoom" type="search" placeholder="'+tr('Find a building','Cari gedung','Buscar edificio')+'">'+
   '<div class="buildingIndex">'+list.map(p=>'<button data-room="'+roomKey(p)+'"><img loading="lazy" alt="" src="rooms/'+roomKey(p)+'.webp"><span>'+roomName(p)+'<small>'+nameOf(roomKey(p))+'</small></span>'+icon(insideGuide[roomKey(p)].panorama?'sphere':'walk')+'</button>').join('')+'</div>','roomPanel');
  const entries=[...document.querySelectorAll('[data-room]')];for(const b of entries)b.onclick=()=>panel(b.dataset.room,true,browseOnly);
  $('searchRoom').oninput=e=>{for(const b of entries)b.hidden=!b.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim())}
 }
 function toggle(room){
  $('game').classList.toggle('indoors',!!room);
  $('modes').hidden=!!room;
  for(const el of [action,entry,info,guide,$('marker'),$('partnerBadge')])el.hidden=true;
  reset();if(life.active)save()
 }
 function makeRoom(q,saved){
  const room=createInterior(q.id,q.name,s.climate,saved?.level);
  room.id=q.id;room.name=q.name;room.outside=[s.x,s.z,s.yaw];
  levels?.prepare?.(room,saved);room.map=layout(room);
  // Keep the route between entrance and study partner unobstructed.
  room.readers=[];
  if(!room.level&&!room.dormKey&&!['wellness','benton','divinity'].includes(room.id)){
   const seed=[...q.id].reduce((n,c)=>n+c.charCodeAt(0),0);
   for(const side of [-1,1]){
    const point=[[6.4,1.6],[5.8,-2.5],[6.6,5.4],[3,3],[3,-2],[2.7,6.8],[6.7,-5.2]]
      .map(([x,z])=>[side*x,z]).find(([x,z])=>room.clear(x,z,.63)&&
       (!saved||hypot(x-saved.x,z-saved.z)>1.3));
    if(!point)continue;
    const [x,z]=point;
    room.readers.push({reader:true,x,z,yaw:-side*1.36,variant:12+(seed+(side>0?4:0))%12,speed:0})
   }
  }
  return room
 }
 function enter(q,saved,prepared){
  if(!q||s.room)return;
  const room=prepared||makeRoom(q,saved);
  const resume=saved&&Number.isFinite(saved.x+saved.z+saved.yaw)&&room.clear(saved.x,saved.z,.42);
  const [x,z,yaw]=resume?[saved.x,saved.z,saved.yaw]:[...room.spawn,0];
  Object.assign(s,{room,x,z,y:0,yaw,face:yaw,pitch:room.level==='rec-track'?-.36:-.115,zoom:room.bounds ? .82 : 1,first:false,speed:0,steer:0,mode:'walk',belowBridge:false,partner:null,viewPreset:null});
  toggle(room);
  const msg=!room.level&&!life.dormDestination?.()&&life.targetRoom()===q.id?life.partner().name+tr(' is here to meet you',' datang menyambutmu',' viene a saludarte')+' · '+label(room):label(room);
  notice(msg);levels?.afterEnter?.(room)
 }
 function leave(silent=false,goal){
  if(!s.room)return;
  const r=s.room,[x0,z0,angle]=r.outside;
  const {x,z,yaw}=goal||{x:x0,z:z0,yaw:angle+Math.PI};
  Object.assign(s,{x,z,y:0,yaw,face:yaw,pitch:-.09,room:null,partner:null,speed:0,first:false,zoom:1,steer:0});
  reset(true);r.dispose();
  if(silent){$('game').classList.remove('indoors');action.hidden=info.hidden=guide.hidden=entry.hidden=true}
  else{toggle(null);levels?.afterLeave?.(r)}
 }
 function enterCare(place,id,saved=null,walkIn=false){
  if(s.room||s.entry)return false;
  const [x,z]=place.front||place.spawn;
  const q={id,name:place.name,p:place,heading:place.yaw||0,spot:[x,z],x,z};
  const room=makeRoom(q,saved);room.carePortal=q;room.readers=careCharacters(room);
  if(!walkIn){enter(q,saved||{x:0,z:7.4,yaw:0},room);return true}
  room.setEntranceOpen(true);s.tryDenied=s.tryRestricted=false;
  s.entry=startEntry(s,q,room,room.readers);entering(true);indicate(s.entry);return true
 }
 const status=$('entryStatus');
 const placeIndoorLabel=markerLayout();
 const phrase={
  afterHours:()=>tr('After hours · office opens at 08:00 in the simulation','Di luar jam layanan · kantor simulasi buka pukul 08.00','Fuera de horario · la oficina simulada abre a las 08:00'),
  approach:()=>tr('Approaching the door','Mendekati pintu','Acercándote a la puerta'),
  scan:()=>tr('Scanning card','Memindai kartu','Leyendo tarjeta'),
  blue:()=>tr('Restricted area','Di luar izin akses kartu','Acceso restringido'),
  red:()=>tr('Card rejected','Kartu ditolak','Tarjeta rechazada'),
  out:()=>tr('Opening the exit','Pintu keluar terbuka','Abriendo la salida'),
  leaving:()=>tr('Walking out','Berjalan keluar','Saliendo'),
  descend:()=>tr('Walking down the steps','Menuruni tangga','Bajando las escaleras'),
  closing:()=>tr('Closing the door','Pintu menutup','Cerrando la puerta'),
  outside:()=>tr('Outside','Di luar','Afuera'),
  granted:()=>tr('Access granted','Akses diterima','Acceso permitido'),
  open:()=>tr('Opening door','Pintu terbuka','Abriendo la puerta'),
  enter:()=>tr('Entering','Masuk','Entrando')
 };
 function indicate(e){
  status.dataset.light=e.light;
  status.textContent=phrase[e.phase]()+(e.phase==='enter'?' · '+e.name:'')
 }
 function entering(active){
  clear();$('game').classList.toggle('entering',active);
  $('hud').inert=active;status.hidden=!active;
  if(active)$('world').focus({preventScroll:true})
 }
 let refused=null;
 function approach(forward,touring,strafe=0){
  const exiting=!!s.room;
  if(exiting&&s.room.carePortal&&!s.room.careExitReady)return;
  if(exiting&&(!leaving(s,forward,touring,strafe)||levels?.exit?.(s.room)))return;
  if(refused&&(hypot(s.x-refused.x,s.z-refused.z)>3.5||!officeLocked(refused.id,s.climate?.hour)))refused=null;
  let q=exiting?(s.room.carePortal||portal(building(s.room.id),s.room.outside)):approaching(s,forward,touring,strafe);
  if(!q||!exiting&&refused?.id===q.id)return;
  const closed=!exiting&&life.active&&!life.sample&&officeLocked(q.id,s.climate?.hour);
  if(closed){q={...q,afterHours:true};refused=q}
  const room=s.room||makeRoom(q),npcs=[...room.readers];
  room.setEntranceOpen(true);
  if(life.targetRoom()===room.id&&!life.dormDestination?.()){
   const [x,z]=room.host;
   npcs.push({...life.partner(),host:true,x,z,yaw:Math.PI,speed:0})
  }
  s.entry=exiting?startExit(s,q,npcs):startEntry(s,q,room,npcs);
  if(!exiting){s.tryDenied=false;s.tryRestricted=false}
  entering(true);indicate(s.entry)
 }
 function tick(dt){
  const e=s.entry;
  if(!e)return;
  const last=e.phase,light=e.light,tread=e.tread;
  sampleEntry(e,e.time+dt,innerWidth<innerHeight);
  if(e.light!==light&&e.light!=='yellow')fx(e.light==='green'?'tap':'denied');
  if(e.phase!==last)indicate(e);
  if(e.phase==='descend'){
   if(tread!==e.tread)fx('step');
   e.stride=0
  }else{
   e.stride=(e.stride||0)+e.actor.speed*dt;
   if(e.stride>.91){fx('step');e.stride-=.91}
  }
  if(e.time<e.duration)return;
  e.room.setEntranceOpen(false);
  s.entry=null;entering(false);
  if(e.exit)return leave(false,e.goal);
  if(e.block){reset(true);e.room.dispose();s.speed=0;return}
  enter(e.portal,landing,e.room)
 }
 function abort(){
  if(!s.entry)return;
  reset(true);
  if(s.entry.exit)s.entry.room.setEntranceOpen(false);
  else s.entry.room.dispose();
  s.entry=null;entering(false)
 }
 // Activation remains a no-op for compatibility with the shared action key.
 function activate(){return false}
 let nearbyRoom=null;
 function hud(engine,t,quest,waypoint,nearbyId){
  const r=s.room;
  action.hidden=true;
  nearbyRoom=!r&&life.active&&s.mode==='walk'&&building(nearbyId)?nearbyId:null;
  info.hidden=!!r?.carePortal||!r&&!nearbyRoom;entry.hidden=true;guide.hidden=true;
  if(!info.hidden){
   const text=tr('Audio guide','Panduan audio','Audioguía');
   const title=text+' · '+(r?.name||roomName(building(nearbyRoom)));
   if(info.title!==title){
    info.querySelector('span').textContent=text;
    info.title=title;info.setAttribute('aria-label',title);
    const glyph=info.querySelector('i');glyph.dataset.icon='sound';glyph.innerHTML=icon('sound')
   }
  }
  if(!r){
   if(!quest&&!waypoint){
    const d=doorNear(s,35);
    if(d){const pt=engine.project(d.x,2.12,d.z);
     if(pt&&pt.x>=0&&pt.x<=window.innerWidth&&pt.y>=0&&pt.y<=window.innerHeight){entry.hidden=false;
      entry.style.left='clamp(min(103px, 46vw), '+pt.x+'px, max(54vw, 100% - 103px))';
      entry.style.top=pt.y+'px';
      entry.textContent=(life.active&&!life.sample&&officeLocked(d.id,s.climate?.hour)?phrase.afterHours():hypot(d.x-s.x,d.z-s.z)<6?tr('Walk to enter','Dekati pintu','Camina para entrar'):tr('Entrance','Pintu masuk','Entrada'))+' · '+round(hypot(d.x-s.x,d.z-s.z))+' m';placeIndoorLabel(entry,pt.x,pt.y)}
    }
   }
   return
  }
  $('area').textContent=r.name;$('passport').textContent=label(r);
  const friend=quest?.host||quest?.dormTarget?quest:null,exit=!friend;
  const [x,z]=exit?(r.level?r.lift:r.exit):[friend.x,friend.z],d=hypot(s.x-x,s.z-z);
  const bearing=Math.atan2(x-s.x,s.z-z)-s.yaw;
  const pt=engine.project(x,exit?2.77:quest?.dormTarget?1.35:2.17,z),marker=$('marker');
  marker.hidden=true;
  if(!exit||d>1.4){
   if(pt&&pt.x>20&&pt.x<innerWidth-20&&pt.y>64&&pt.y<innerHeight-80){
    marker.hidden=false;marker.classList.toggle('taskPin',true);marker.classList.toggle('closeEnough',!!friend&&(r.carePortal?d<=1.35:life.arrived()));
    marker.querySelector('span').textContent=(friend?.name||outside());
    placeIndoorLabel(marker,pt.x,pt.y)
   }
   if(exit||!pt||d>3){
    guide.hidden=false;guide.querySelector('svg').style.transform='rotate('+bearing+'rad)';
    guide.querySelector('span').textContent=(friend?tr('Find ','Cari ','Busca a ')+friend.name:outside())+(life.active&&!r.carePortal?'':' · '+round(d)+' m')
   }
  }
  life.hud(round(d));sketch($('mini'),s,friend);
  $('partnerBadge').hidden=true;
 }
 info.onclick=()=>{const id=s.room?.id||nearbyRoom;if(id)panel(id)};
 return {layout,makeRoom,enterCare,approach,tick,abort,restore(saved){const p=building(saved?.id);if(!p||p.restricted)return;const q=portal(p,[s.x,s.z]);if(hypot(s.x-q.x,s.z-q.z)<4)enter(q,saved)},details:(id=s.room?.id)=>{if(id)panel(id)},index,hud,activate,leave}
}
