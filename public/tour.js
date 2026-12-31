import {isPhoneView} from './mobileHud.js';
import {photoAt} from './photoAtlas.js';
import {renderStory,storyFor} from './placeStory.js';
import {tourText,showTourSheet} from './tourDetails.js';
import {residenceGuide,residenceKeywords} from './dormTours.js';
import {stops,viewFor,same} from './tourRoute.js';
import {icon} from './icons.js';
import {photos} from './credits.js';
import {drawMap,pickMap} from './map.js';
import {lots,distanceToBuilding,gateStart,atOldGymGate,oldGymGate} from './geography.js';

const $=q=>document.querySelector(q);
const media=stops.map(p=>photos.filter(m=>m.stop===p.i+1).reverse());
const labels={
 tour:['3D tour · 25 stops','Tur 3D · 25 lokasi','Tour 3D · 25 paradas'],
 all:['Tour stops','Lokasi tur','Paradas'],
 real:['Real panorama','Panorama asli','Panorama real'],
 vicinity:['Nearby','Sekitar','Cerca'],
 free:['Explore freely','Jelajah bebas','Explorar libremente'],
 prev:['Previous stop','Lokasi sebelumnya','Parada anterior'],
 next:['Next stop','Lokasi berikutnya','Parada siguiente'],
 media:['Reference photos','Foto referensi','Fotos de referencia'],
 turn:['Auto-pan','Putar otomatis','Giro automático'],
 drone:['Drone view','Tampilan drone','Vista de dron'],
 ground:['Return to ground','Kembali ke darat','Volver al suelo'],
 orbit:['Orbit stop','Putar mengelilingi lokasi','Girar alrededor de la parada'],
 still:['Pause orbit','Jeda putaran','Pausar giro'],
 rise:['Fly up','Naikkan drone','Subir'],
 lower:['Fly down','Turunkan drone','Bajar'],
 drag:['← → Orbit   ·   ↑ ↓ Altitude','← → Putar   ·   ↑ ↓ Ketinggian','← → Girar   ·   ↑ ↓ Altura'],
 distanceIn:['Fly closer','Dekati lokasi','Acercarse'],
 distanceOut:['Fly farther away','Jauhi lokasi','Alejarse'],
 listen:['Listen to the guide','Dengarkan pemandu','Escuchar la guía'],
 cc:['Show text','Tampilkan teks','Mostrar texto'],
 other:['All 3D buildings','Semua gedung 3D','Todos los edificios 3D'],
 begin:['Start here','Mulai di sini','Empezar aquí'],
 route:['3D campus tour','Tur kampus 3D','Recorrido 3D'],
 noVoice:['Tap to start the guide.','Ketuk untuk memulai panduan.','Pulsa para iniciar la guía.'],
 link:['Opens on YouVisit','Buka di YouVisit','Abrir en YouVisit'],
 mediaSource:['Photo and source','Foto dan sumber','Foto y fuente'],
 source:['Vanderbilt source','Sumber Vanderbilt','Fuente de Vanderbilt'],
 video:['Watch video','Lihat video','Ver video'],
 search:['Search 25 stops','Cari di 25 lokasi','Buscar entre 25 paradas'],
 more:['See all stops','Lihat semua lokasi','Ver todas las paradas'],
 defaultTitle:['Stop','Lokasi','Parada'],
};
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const external=(url,text,cl='')=>'<a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'" class="'+cl+'">'+text+icon('out')+'</a>';
const two=n=>String(n).padStart(2,'0');
const photo=(p,credit=photoAt(p)||media[p.i][0])=>credit.path?'<img loading="lazy" referrerpolicy="no-referrer" alt="'+escape(credit.title)+'" src="'+credit.path+'">':'<span class="mapThumb">'+icon(p.i===14?'bike':'map')+'</span>';
const featured=new Map([['statue',0],['admissions',1],['benson',7],['science',15],['bookstore',20],['studio',21],['westrow',23]]);
const focal=lots.filter(p=>featured.has(p.feature));
export function createTour({s,narrator,onDetail,inStory=()=>false,lang,languages,show,close,languageMenu,buildings,begin,state,clear,onExit,home,modal}){
 let index=-1,high=-1,spinning=false,caption=true,phoneCaption,notice,previous,lastStop=null;
 let isOn=()=>index>=0;
 let compare=false,atGate=false;
 const welcome=()=>({...stops[1],name:gateStart.names[lang()],summary:gateStart.summary,
  point:gateStart.spawn,yaw:gateStart.yaw,pitch:.025,zoom:1,arrival:true});
 const current=()=>atGate?welcome():stops[index];
 const L=k=>labels[k][lang()];
 const tr=(...args)=>args[lang()];
 const tag=(el,word)=>{el.title=word;el.setAttribute('aria-label',word)};
 const visited=new Set();
 const realLink=(p)=>external(p.link,icon('sphere')+L('real'),'tourLink');
 function showInfo(msg){
  const el=$('#statusTour');el.textContent=msg;el.hidden=false;clearTimeout(notice);notice=setTimeout(()=>el.hidden=true,3500)
 }
 const voiceKey=p=>p.arrival?'gate':'tour:'+p.i;
 const stopSpeech=()=>narrator?.stop();
 function speak(auto=false){
  const p=current();
  if(!p||inStory())return;
  const noVoice=()=>{if(!auto||!isPhoneView()){caption=true;setCaption()}showInfo(L('noVoice'))};
  if(!narrator)return noVoice();
  narrator.play(voiceKey(p),tourText(p,lang()),{button:$('#narrate'),auto,onUnavailable:noVoice})
 }
 function setCaption(){
  const panel=$('#tourCaption'),button=$('#captions');
  panel.hidden=!caption;
  button.setAttribute('aria-controls','tourCaption');
  button.setAttribute('aria-expanded',String(caption));
  tag(button,caption?tr('Hide description and audio','Ciutkan penjelasan dan audio','Ocultar descripción y audio'):
   tr('Show description and audio','Tampilkan penjelasan dan audio','Mostrar descripción y audio'));
 }
 function rotate(flag){
  spinning=flag;$('#rotateTour').setAttribute('aria-pressed',flag);
  if(s.drone)paintOrbit()
 }

 // The camera circles the selected place, never its stand on the approach.
 // Keep this rig entirely inside guided mode, including mobile arrow input.
 const droneButton=$('#droneTour');
 droneButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 4h7m6 0h7M5.5 4v5m13-5v5M3 9l5 2h8l5-2M9 11v3h6v-3M6 12l-2 6m14-6 2 6"/><circle cx="12" cy="17" r="2.7"/></svg><span>Drone</span>';
 const flightPanel=document.createElement('div');
 flightPanel.id='flightPanel';flightPanel.hidden=true;
 flightPanel.innerHTML='<div class="tourGlass"><button id="orbitToggle"></button><span id="altimeter"></span><button id="nearDrone">+</button><button id="farDrone">−</button></div><small></small>';
 $('#tour').append(flightPanel);
 const orbitButton=$('#orbitToggle'),altimeter=$('#altimeter');
 let flight=null;
 const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function paintOrbit(){
  orbitButton.innerHTML=icon(spinning?'pause':'play');
  tag(orbitButton,L(spinning?'still':'orbit'));
  tag($('#rotateTour'),L(spinning?'still':'orbit'));
 }
 function paintFlight(){
  droneButton.setAttribute('aria-pressed',!!s.drone);
  droneButton.querySelector('span').textContent=tr('Drone','Drone','Dron');
  tag(droneButton,L(s.drone?'ground':'drone')+' · D');
  flightPanel.hidden=!s.drone;
  $('#tour').classList.toggle('airborne',!!s.drone);
  $('#game').classList.toggle('airborne',!!s.drone);
  if(!s.drone)return;
  flightPanel.querySelector('small').textContent=L('drag');
  tag($('#nearDrone'),L('distanceIn'));tag($('#farDrone'),L('distanceOut'));
  tag($('#directions'),L('drone'));
  tag($('[data-arrow=ArrowUp]'),L('rise'));tag($('[data-arrow=ArrowDown]'),L('lower'));
  paintOrbit();
 }
 function land(){
  if(!flight)return;
  const {ground}=flight;
  // Finish a drag or held arrow before returning control to the walker.
  clear();Object.assign(s,ground);s.drone=null;flight=null;rotate(false);
  tag($('#rotateTour'),L('turn'));paintFlight();
  tag($('#directions'),tr('Movement','Gerakan','Movimiento'));
  tag($('[data-arrow=ArrowUp]'),tr('Forward','Maju','Avanzar'));
  tag($('[data-arrow=ArrowDown]'),tr('Back','Mundur','Retroceder'));
  $('#world').focus({preventScroll:true});
 }
 function takeOff(){
  if(!isOn()||inStory()||modal.open||flight)return;
  clear();
  const p=current(),site=atGate?oldGymGate:lots.find(b=>b.x===p.x&&b.z===p.z);
  const {x,z,w=68,d=54,h=3}=site||p;
  // Clear nearby roofs even when the user zooms past a tower. Landmarks
  // of different sizes use distinct radii, from the gate to the stadium.
  const radius=clip(Math.hypot(w,d)*.74+19,41,175);
  let minimum=36;
  for(const b of lots)if(Math.hypot(x-b.x,z-b.z)<radius*1.75+Math.hypot(b.w,b.d)/2)
   minimum=Math.max(minimum,b.h+8);
  const height=Math.max(minimum+7,radius*.67+h*.68);
  const angle=Math.atan2(x-p.point[0],p.point[1]-z);
  flight={x,z,focus:Math.max(2,h*.48),minimum,height,angle,radius,base:radius,goal:radius,
    ground:{yaw:s.yaw,pitch:s.pitch,zoom:s.zoom},lastHeight:null};
  // Canvas pointer handlers feed yaw/pitch deltas and wheel zoom through s.
  // Only the virtual camera uses those deltas until the user lands.
  s.drone={};s.yaw=0;s.pitch=0;s.zoom=1;
  rotate(!matchMedia('(prefers-reduced-motion:reduce)').matches);
  fly(0,0,0);paintFlight();$('#world').focus({preventScroll:true});
 }
 function changeDistance(mul){
  const f=flight;
  if(f)f.goal=clip(f.goal*mul,f.base*.54,f.base*1.72);
 }
 function fly(dt,fw=0,side=0){
  const f=flight;if(!f||!s.drone)return;
  if(spinning&&(side||fw||s.yaw||s.pitch))rotate(false);
  f.angle+=s.yaw+dt*(side*1.02+(spinning?.109:0));
  f.height=clip(f.height+fw*dt*25+s.pitch*44,f.minimum,195);
  if(s.zoom!==1)changeDistance(1/s.zoom);
  s.yaw=0;s.pitch=0;s.zoom=1;
  f.radius+=(f.goal-f.radius)*(1-Math.exp(-dt*6));
  Object.assign(s.drone,{
    x:f.x-Math.sin(f.angle)*f.radius,y:f.height-1.69,z:f.z+Math.cos(f.angle)*f.radius,
    yaw:f.angle,pitch:Math.atan2(f.focus-f.height,f.radius)
  });
  const height=Math.round(f.height);
  if(height!==f.lastHeight){altimeter.textContent=height+' m';f.lastHeight=height}
 }
 const toggleDrone=()=>flight?land():takeOff();
 droneButton.onclick=toggleDrone;
 orbitButton.onclick=()=>rotate(!spinning);
 $('#nearDrone').onclick=()=>changeDistance(.82);
 $('#farDrone').onclick=()=>changeDistance(1/.82);
 function labelLink(el,p,isStop=true){
  const word=L('real')+(isStop?'':' · '+p.name);
  el.querySelector('span').textContent=word;
  el.href=p.link;
  if(el.id!=='homePan'){tag(el,word+' · '+L('link'));el.onclick=null;return}
  tag(el,word+(isStop?' · '+p.name:'')+' · '+L('media'));
  el.setAttribute('aria-haspopup','dialog');
  el.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   e.preventDefault();detail(p)
  }
 }
 function paint(startAt){
  document.querySelectorAll('[data-vu]').forEach(el=>el.textContent=L(el.dataset.vu));
  const p=startAt===-1?{...stops[1],name:'Old Gym'}:stops[[4,8,10][startAt]];labelLink($('#homePan'),p);
  $('#homePan span').textContent=L('real')+' · '+p.name;
  tag($('#tourStart'),L('tour'));tag($('#walkOut'),L('free'));
  tag($('#tourHome'),tr('Main menu','Menu utama','Menú principal'));
  if(lastStop)tag($('#backTour'),L('route')+' · '+(lastStop.arrival?gateStart.names[lang()]:lastStop.name));
  tag($('#openStops'),L('more'));
  tag($('#rotateTour'),L('turn'));tag($('#narrate'),L('listen'));tag($('#captions'),L('cc'));
  tag($('#routeLang'),languages[lang()].name);paintFlight();
  previous='';if(isOn())renderStop()
 }
 function renderCompare(){
  const p=stops[index],file=photoAt(p)||media[p.i][0];
  const button=$('#comparePhoto'),panel=$('#comparePanel');
  button.hidden=!file.path;
  s.compare=!!file.path&&compare;
  button.setAttribute('aria-pressed',String(s.compare));
  button.innerHTML=icon(s.compare?'x':'compare')+'<span>'+(s.compare?tr('Hide photo','Tutup foto','Ocultar foto'):tr('Compare photo','Bandingkan foto','Comparar foto'))+'</span>';
  panel.hidden=!s.compare;
  panel.innerHTML=s.compare?photo(p)+'<small>'+tr('Reference photo','Foto referensi','Foto de referencia')+' '+icon('info')+'</small>':'';
  tag(panel,L('media')+' · '+p.name);
 }
 function renderDescription(host,p,heading=''){
  // Put playback before the long, independently sourced story and links.
  host.innerHTML=heading+'<div class="stopAudio"></div>'+residenceGuide(p.id,lang())+renderStory(p,lang());
  const completed=host===$('#tourCaption')?()=>{
   if(!isOn()||modal.open||flight||compare||voiceKey(current())!==voiceKey(p))return;
   if(atGate)go(0);
   else if(index<stops.length-1)go(index+1)
  }:null;
  if(!inStory())narrator?.bindFull?.(voiceKey(p),host.querySelector('.stopAudio'),null,storyFor(p,lang()).paragraphs,completed);
  host.scrollTop=0;
 }
 function renderStop(){
  renderCompare();
  const p=current();
  $('#stopName').textContent=p.name;
  $('#stopCount').textContent=atGate?'West End Avenue  ·  23rd Avenue N':'Vanderbilt University  ·  '+two(index+1)+' / 25';
  renderDescription($('#tourCaption'),p);
  $('#showMedia').innerHTML=photo(p);
  $('#tourProgress').style.width=atGate?'0%':(index+1)*4+'%';
  tag($('#stopBack'),L('prev')+' · '+stops[(index+24)%25].name);
  tag($('#stopForward'),L('next')+' · '+stops[atGate?1:(index+1)%25].name);
  tag($('#stopList'),p.name+' · '+L('more'));
  setCaption();
 }
 async function go(i,arrival=false){
  if(inStory())return close();
  land();
  stopSpeech();rotate(false);clear();
  if(modal.open)close();
  if(!state())arrival=true;
  const p=arrival?welcome():stops[(i+25)%25];
  if(!state()){lastStop=null;$('#backTour').hidden=true;await begin(p.name);if(!state())return}
  atGate=arrival;index=p.i;caption=isPhoneView()?(phoneCaption??false):true;if(!arrival)visited.add(p.id);
  Object.assign(s,{x:p.point[0],z:p.point[1],y:0,mode:'walk',pitch:p.pitch,face:p.yaw,yaw:p.yaw,zoom:innerWidth>=innerHeight?p.zoom:arrival ? .68 : Math.max(.74,Math.min(1,p.zoom*.76)),first:true,speed:0,steer:0});
  $('#tour').hidden=false;$('#game').classList.add('guided');$('#statusTour').hidden=true;$('#world').focus({preventScroll:true});
  renderStop();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#world').animate([{opacity:.35},{opacity:1}],{duration:350});
  speak(true);if(!arrival)onDetail?.(p)
 }
 function exit(keepView=false){
  if(!isOn())return;
  land();s.compare=false;compare=false;lastStop=current();atGate=false;$('#backTour').hidden=false;
  stopSpeech();rotate(false);index=-1;s.zoom=1;s.first=keepView;
  if(!keepView)s.pitch=.075;
  $('#tour').hidden=true;$('#game').classList.remove('guided');onExit();
 }
 // Standalone tour sights and open spaces have no entry in the building passport.
 function nearbyStop(buildingDistance,building){
  if(s.y>=10)return null;
  let sight=null,best=Math.min(29,buildingDistance);
  for(const l of focal){
   const d=distanceToBuilding(l,s.x,s.z);
   if(d<best){best=d;sight=stops[featured.get(l.feature)]}
  }
  let shortest=Infinity;
  for(const q of stops){
   const d=Math.hypot(s.x-q.point[0],s.z-q.point[1]);
   const radius=[2,6,9,11,23].includes(q.i)?25:13;
   if(d<radius&&d<shortest&&same[building?.id]!==q.i+1){shortest=d;sight=q}
  }
  return sight
 }
 function update(p,sight,pinned=false){
  const link=$('#freePan');
  const gate=atOldGymGate(s.x,s.z)&&s.y<10;
  let stop=gate?{...stops[1],name:'Old Gym'}:sight,exact=true,nearest=12;
  if(!stop&&p){const match=viewFor(p);stop=match.entry;exact=match.exact}
  if(!p&&!gate&&!sight&&!pinned&&s.y<10)for(const q of stops){
   const d=Math.hypot(s.x-q.point[0],s.z-q.point[1]);
   if(d<nearest){nearest=d;stop=q;exact=true}
  }
  const key=(gate?'gym':stop?.i??'-')+'_'+lang()+'_'+exact+'_'+(p?.id||'');
  if(previous!==key){
   previous=key;link.hidden=!stop||!exact;
   if(stop){
    labelLink(link,stop,exact);
    link.querySelector('span').textContent=(exact?L('real'):L('vicinity'))+' · '+stop.name;
   }
  }
  high=stop?.i??-1
 }
 function onWalk(){
  if(!isOn())return;
  if(atGate){if(s.mode!=='walk'||!atOldGymGate(s.x,s.z))exit(true);return}
  const p=stops[index];
  if(Math.hypot(s.x-p.point[0],s.z-p.point[1])>7||s.mode!=='walk')exit(true)
 }
 function openPlace(p,back=null){
  if(!p?.record)return;
  stopSpeech();
  showTourSheet({p,lang:lang(),show,narrator,auto:!inStory(),back:back||close,
   backLabel:back?tr('Building details','Detail gedung','Detalles del edificio'):tr('Keep exploring','Lanjut jelajah','Seguir explorando')})
 }
 function detail(p=current(),num=0,fromGrid=false){
  if(!p)return;
  stopSpeech();
  const start=!inStory()&&!isOn()&&!s.room&&!s.entry&&!s.onBus;
  showTourSheet({p,lang:lang(),show,narrator,startImage:num,auto:!inStory(),
   back:fromGrid?()=>browse(p):close,
   backLabel:fromGrid?L('all'):isOn()?tr('Resume tour','Lanjutkan tur','Continuar visita'):state()?tr('Keep exploring','Lanjut jelajah','Seguir explorando'):tr('Main menu','Menu utama','Menú principal'),
   visit:start?()=>go(p.i):null})
 }
 function browse(initial){
  if(inStory())return buildings();
  stopSpeech();rotate(false);
  let p=initial||stops[index]||stops[high]||stops[0],zoom=1;
  show('<div class="routeHeader"><div class="eyebrow">Vanderbilt University</div><h3>'+L('tour')+'</h3></div>'+
   '<div class="routeBody"><section class="chooseRoute"><input type="search" aria-label="'+L('search')+'" placeholder="'+L('search')+'" id="tourFind" autocomplete="off"><div id="tourGrid">'+
   stops.map(q=>'<button data-stop="'+q.i+'"><div>'+photo(q)+'<span>'+two(q.i+1)+(residenceKeywords(q.id)?' · '+tr('Rooms','Asrama','Residencia'):'')+'</span></div><strong>'+escape(q.name)+'</strong></button>').join('')+
   '<span id="noStops" hidden>'+tr('No matches','Lokasi tidak ditemukan','Sin resultados')+'</span></div></section>'+
   '<section class="routeSelection"><div class="plan"><canvas width="1500" height="1250" id="tourMap" aria-label="Vanderbilt University"></canvas><div class="zoom"><button id="zoomUp" aria-label="'+tr('Zoom in','Perbesar','Acercar')+'">+</button><button id="zoomDown" aria-label="'+tr('Zoom out','Perkecil','Alejar')+'">−</button></div></div>'+
   '<div id="pickedStop" aria-live="polite"></div><div class="routeActions"><button class="primary" id="visit">'+icon('play')+L('begin')+'</button></div></section></div>'+
   '<div class="routeLinks"><button id="simMap">'+icon('map')+L('other')+'</button>'+external('https://fis-gls.app.vanderbilt.edu/campusviewer/','Vanderbilt Campus Viewer')+external('https://www.google.com/maps/place/Vanderbilt+University/@36.1415575,-86.8025024,420a,35y,39.32t/data=!3m1!1e3!4m6!3m5!1s0x886466a4a6ef8047:0xea511455173915d6!8m2!3d36.1447034!4d-86.8026551!16zL20vMDFwcTR3?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D','Google Maps')+external('https://www.youvisit.com/tour/map/vanderbilt/80275?tourId=tour1_02_03_21_73583',tr('YouVisit map','Peta YouVisit','Mapa de YouVisit'))+'</div>','routeDialog');
  const search=$('#tourFind'),grid=$('#tourGrid'),items=[...grid.querySelectorAll('button')];
  const paintMap=()=>drawMap($('#tourMap'),s,visited,null,true,p,zoom,lang(),stops);
  function focusItem(){
   const item=items[p.i],r=item.getBoundingClientRect(),area=grid.getBoundingClientRect();
   if(r.left<area.left||r.right>area.right)grid.scrollLeft+=r.left-area.left-(area.width-r.width)/2;
   if(r.top<area.top||r.bottom>area.bottom)grid.scrollTop+=r.top-area.top-(area.height-r.height)/2
  }
  let preview=null;
  function updateSelection(scroll=true){
   paintMap();
   items.forEach((el,i)=>el.setAttribute('aria-pressed',p.i===i));
   if(preview!==p){
    if(preview)stopSpeech();
    preview=p;
    renderDescription($('#pickedStop'),p,'<button id="stopPhotos">'+two(p.i+1)+' · '+escape(p.name)+' '+icon('compare')+'</button>');
    $('#stopPhotos').onclick=()=>detail(p,0,true);
   }
   $('#zoomUp').disabled=zoom===4;$('#zoomDown').disabled=zoom===1;
   if(scroll)focusItem()
  }
  $('#zoomUp').onclick=()=>{zoom=Math.min(zoom+1,4);updateSelection(false)};
  $('#zoomDown').onclick=()=>{zoom=Math.max(zoom-1,1);updateSelection(false)};
  $('#visit').onclick=()=>go(p.i);
  $('#simMap').onclick=()=>{exit();buildings()};
  items.forEach((b,i)=>b.onclick=()=>{p=stops[i];updateSelection(false)});
  $('#tourMap').onclick=e=>{
   const spot=pickMap(e);if(!spot)return;$('#visit').disabled=false;
   p=spot;search.value='';items.forEach(b=>b.hidden=false);$('#noStops').hidden=true;updateSelection()
  };
  search.oninput=()=>{
   const words=search.value.trim().toLowerCase().split(/\s+/);
   items.forEach((el,i)=>{
    const k=stops[i],str=[i+1,two(i+1),k.name,k.i===1?'Old Gym West End Avenue 23rd gerbang admissions':'',k.anchor?.name,k.anchor?.record?.name,residenceKeywords(k.id)].join(' ').toLowerCase();
    el.hidden=!words.every(w=>str.includes(w))
   });
   const first=items.find(b=>!b.hidden);$('#noStops').hidden=!!first;
   $('#visit').disabled=!first;if(first){p=stops[+first.dataset.stop];updateSelection(false)}
   grid.scrollLeft=grid.scrollTop=0
  };
  search.onkeydown=e=>{if(e.key==='Enter'&&$('#noStops').hidden){e.preventDefault();search.blur();updateSelection()}};
  updateSelection()
 }
 function hotkey(k){
  if(!isOn())return false;
  if(k==='KeyD'){toggleDrone();return true}
  if(flight){
   if(k==='Escape'){land();return true}
   if(k==='Space'){rotate(!spinning);return true}
   if(k==='Equal'||k==='Minus'){changeDistance(k==='Equal'?.82:1/.82);return true}
  }
  if(k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight'){rotate(false);return false}
  switch(k){
   case 'PageDown':go(atGate?1:index+1);break;
   case 'PageUp':go(index-1);break;
   case 'KeyM':browse();break;
   case 'KeyE':detail();break;
   case 'KeyC':exit();break;
   case 'Escape':if(s.compare){compare=false;renderCompare()}else exit();break;
   case 'KeyP':rotate(false);stopSpeech();return false;
   case 'Digit1':case 'Digit2':case 'Digit3':exit();return false;
   default:return false
  }
  return true
 }
 $('#tourStart').onclick=()=>go(1,true);
 $('#tourHome').onclick=()=>home();
 $('#backTour').onclick=()=>go(lastStop?.i||0,!!lastStop?.arrival);
 $('#walkOut').onclick=()=>exit();
 $('#stopList').onclick=$('#openStops').onclick=()=>browse();
 $('#stopBack').onclick=()=>go(index-1);$('#stopForward').onclick=()=>go(atGate?1:index+1);
 $('#rotateTour').onclick=()=>rotate(!spinning);
 // The narrator binds to one player at a time. Restore the active stop
 // after a photo sheet or another stop's preview was open.
 modal?.addEventListener?.('close',()=>{
  if(isOn()&&!modal.open)renderDescription($('#tourCaption'),current())
 });
 $('#captions').onclick=()=>{caption=!caption;if(isPhoneView())phoneCaption=caption;setCaption();if(caption)$('#tourCaption').scrollTop=0};
 $('#narrate').onclick=()=>{
  caption=true;setCaption();$('#tourCaption').scrollTop=0;
  const play=$('#tourCaption').querySelector('[data-full-read]');
  if(play?.click)play.click();
  else if(narrator?.isPlaying(voiceKey(current())))stopSpeech();
  else speak()
 };
 $('#routeLang').onclick=()=>{stopSpeech();languageMenu()};
 $('#comparePhoto').onclick=()=>{compare=!compare;renderCompare()};
 $('#comparePanel').onclick=()=>detail();
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOn()){rotate(false);stopSpeech()}});
 return {go,fly,paint,update,nearbyStop,browse,detail,openPlace,exit,hotkey,isOn,walk:onWalk,turn:()=>rotate(false),
  tick:dt=>{if(isOn()&&spinning&&!flight)s.yaw+=dt*.101},
  realLink:p=>{const {entry,exact}=viewFor(p);return exact?external(entry.link,icon('sphere')+L('real'),p.outside?'tourLink':'inlinePan'):''},
  jumpLink:p=>viewFor(p).entry, current};
}
