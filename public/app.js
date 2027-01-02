import {markerLayout,positionNotice} from './hudLayout.js';
import {createCprPractice} from './cprPractice.js';
import {applyViewport} from './viewport.js';
import {angles,cameraDistance,safeOrbitPitch,movementDelta,keepPlayerInBounds} from './playerCamera.js';
import {cityLabel} from './nashville.js';
import {nursingArea} from './nursingWalk.js';
import {startVisits,openAnalyticsSettings} from './privateVisits.js';
import {createMobileHud,isPhoneView} from './mobileHud.js';
import {directoryPlaces,imagery,surveyDate} from './campusExteriors.js';
import {residence} from './studentLevels.js';
import {journeyLength} from './academicPath.js';
import {missionLimit,levelNumber,savedStage} from './studentLevels.js';
import {chooseProfile} from './enrollment.js';
import {recover as recoverEnergy} from './energy.js';
import {updateRideMini} from './routeMap.js';
import {roomWalker} from './roomRoute.js';
import {greetIndoors,settleGreeting} from './indoorGreeting.js';
import {createCityBus,cityBusBlocks} from './cityBus.js';
import {clinicStop} from './communityStops.js';
import {createAmbulanceTrip} from './ambulanceTrip.js';
import {createCare} from './careQuest.js';
import {chapterHtml} from './campusChapters.js';
import {createRideSafety} from './rideSafety.js';
import {createRecActivities} from './recActivities.js';
import {trafficBlocked} from './traffic.js';
import {floorOf} from './bridge.js';
import {campusSound} from './soundscape.js';
import {openStudio,studioActive,warmLibrary,personalClip,guideId} from './audioStudio.js';
import {isPickupArea} from './tourBoard.js';
import {createAutoTour} from './autoTour.js';
import {viewCoordinates,extraViews,album as facadeAlbum} from './facadeViews.js';
import {createFamily} from './family.js';
import {outfitFor} from './looks.js';
import {openAlbum} from './campusAlbum.js';
import {photoFallback} from './photoAtlas.js';
import {makeStick,dpadAt,dpadVector} from './thumbstick.js';
import {createCrosswalk} from './crosswalk.js';
import {createWelcome,defaultLanguage} from './welcome.js';
import {createCartStop,requestFits} from './cartStop.js';
import {tourFamily,steerCart} from './party.js';
import {mapPlaces,mapMatch,arrivalPoint,campusTerms,buildingNumbers,matchNumber} from './campusIndex.js';
import {visitPoints,nearbyPoint} from './visitPoints.js';
import {ridingSurface,rollingStep,encounter,reaction,walkReaction} from './bikeSafety.js';
import {renderStory,storyFor} from './placeStory.js';
import {createNarrator} from './narrator.js';
import {tourText} from './tourDetails.js';
import {insideGuide} from './insideGuide.js';
import {sampleLobbyFacts} from './secondaryEntrances.js';
import {createFlight} from './flight.js';
import {skateDrive} from './skate.js';
import {createPocket} from './pocket.js';
import {createDormTours,residenceKeywords} from './dormTours.js';
import {createLevels} from './levels.js';
import {createPass} from './pass.js';
import {createTransport} from './transport.js';
import {frameStep} from './entryMotion.js';
import {indoorUI} from './indoors.js';
import {createPeers} from './peers.js';
import {portal,building,roomKey,doorNear} from './doors.js';
import {loadStep} from './lobby.js';
import {createRentals,firstRentalCents} from './rentals.js';
import {guide,hint,remaining} from './navigate.js';
import {openDirectory} from './directory.js';
import {nearbyChat} from './nearbyChat.js';
import {speak,stopSpeech,warmVoices,prime} from './speaker.js';
import {campusLines} from './campusVoice.js';
import {playbackSession} from './audioActivation.js';
import {bridgeXY,bridgeUV,bridgeEast,bridgeWest,bridgeHeight,nearBridge} from './bridge.js';
import {createCloset} from './closet.js';
import {createSupport} from './support.js';
import {badge,createConversation} from './conversation.js';
import {canMeet,approachTracker,meetingPause} from './meeting.js';
import {createLife} from './campusLife.js';
import {climateMenu,label as skyLabel,time as skyTime} from './climate.js';
import {createCrowd,names as studentNames} from './crowd.js';
import {createTour} from './tour.js';
import {viewFor,stops} from './tourRoute.js';
const placeName=p=>{if(p.mapOnly)return p.name;if(p.feature&&building(p.feature))return portal(p).name;if(p.id==='magnolia')return 'One Magnolia Circle';if(p.outside)return p.name;if(p.rental||p.bus)return p.name;const {entry,exact}=viewFor(p);return exact?entry.name:p.name};
import {byId,gateStart,atOldGymGate,places,closest,canAdvance,collides,obstacles,around,districts,localToWorld,bounds} from './geography.js';
import {icon} from './icons.js';
import {drawMap,pickMap,recenterPlayerMap} from './map.js';
const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)],home=$('#home'),game=$('#game'),modal=$('#modal'),inside=$('#inside');
const {PI,sin,cos,hypot,max,min,atan2}=Math;
const translations={
 intro:['Explore Vanderbilt University in 3D.','Jelajahi Vanderbilt University dalam 3D.','Explora la Universidad Vanderbilt en 3D.'],
 graphics:['Graphics quality','Kualitas grafis','Calidad gráfica'],low:['Low','Rendah','Baja'],medium:['Medium','Sedang','Media'],high:['High','Tinggi','Alta'],start:['Explore freely','Jelajah bebas','Explorar libremente'],help:['How to play','Cara bermain','Cómo jugar'],
 spawn:['Free exploration starts at','Titik awal jelajah bebas','Inicio de exploración libre'],unofficial:['Unofficial campus simulation','Simulasi kampus tidak resmi','Simulación no oficial del campus'],loading:['Building your campus…','Menyiapkan kampus…','Preparando el campus…'],
 controls:['Controls','Kontrol','Controles'],walk:['Walk','Jalan','A pie'],bus:['VandyRide','VandyRide','VandyRide'],bike:['Rent bike','Sewa sepeda','Alquilar bici'],map:['Map','Peta','Mapa'],stamps:['stamps','stempel','sellos'],pause:['Pause','Jeda','Pausa'],cam:['Switch camera','Ganti kamera','Cambiar cámara'],fullscreen:['Fullscreen','Layar penuh','Pantalla completa'],sound:['Sound','Suara','Sonido'],resume:['Resume','Lanjutkan','Continuar'],day:['Day','Siang','Día'],night:['Night','Malam','Noche'],sunset:['Sunset','Senja','Atardecer'],main:['Main menu','Menu utama','Menú principal'],travel:['Go here','Ke sini','Ir aquí'],guide:['Set waypoint','Tandai lokasi','Marcar lugar'],unmark:['Clear waypoint','Hapus penanda','Quitar marca'],interact:['Explore','Kenali','Explorar'],talk:['Talk to','Bicara dengan','Hablar con'],up:['Jump','Lompat','Saltar'],close:['Close','Tutup','Cerrar']
};
const get=(k,d)=>{try{return localStorage.getItem('vu3d_'+k)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('vu3d_'+k,v)}catch{}};
const touch=()=>matchMedia('(pointer:coarse),(any-pointer:coarse),(max-width:800px),(max-height:540px)').matches;
const mobileRescue=document.documentElement.dataset.rescueRenderer==='canvas';
const compatibility=mobileRescue||new URLSearchParams(location.search).get('lite')==='1';
let firstRendered=false,lastRender=0;
function softwareGpu(gl){
 try{const info=gl.getExtension('WEBGL_debug_renderer_info');return /swiftshader|llvmpipe|software renderer|softpipe/i.test([gl.getParameter(gl.RENDERER),info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL)].filter(Boolean).join(' '))}catch{return false}
}
function rendered(){if(!firstRendered){firstRendered=true;save('starting','0')}}

let lang=Number(get('lang',defaultLanguage(navigator.language,Intl.DateTimeFormat().resolvedOptions().timeZone))),q=compatibility?0:Math.max(0,Math.min(2,Number(get('q',touch()?'0':'1'))||0)),startAt=-1,sound=get('sound','1')==='1',running=false,busy=false,engine,qualityUsed,waypoint,selected,soft=false,frame=0,last=0,t=0,lastHud=0,tipUntil=0,near=null,firstMove=false;
const languages=[{code:'en',name:'English'},{code:'id',name:'Bahasa Indonesia'},{code:'es',name:'Español'}];
if(!languages[lang])lang=1;
const tr=(en,id,es)=>[en,id,es][lang],L=k=>translations[k]?.[lang]||k;
const s={portrait:new URLSearchParams(location.search).get('camera')==='portrait',x:0,y:0,z:0,face:0,yaw:0,pitch:.16,first:false,speed:0,steer:0,mode:'walk'};
let stamps=new Set(get('stamps','').split(',').filter(id=>places.some(p=>p.id===id)));
const modes=['walk','bus','bike'],keys=new Set();
const crowd=createCrowd();
let npcs=crowd.people;
const greetings=approachTracker(),attention=meetingPause();
function moveAllowed(actor,x,z,r){return s.room?s.room.clear(x,z,r):canAdvance(actor,x,z,r)}
function companion(s,dt){
 if(!s.coop||!life.active||tour.isOn())return;
 let p=s.partner;
 if(!p||hypot(s.x-p.x,s.z-p.z)>18){
  const spot=[PI/2,-PI/2,PI,0].map(a=>[s.x+sin(s.yaw+a)*1.43,s.z-cos(s.yaw+a)*1.43]).find(([x,z])=>moveAllowed({...s},x,z,.48));
  if(!spot)return;
  p=s.partner={x:spot[0],z:spot[1],belowBridge:s.belowBridge,variant:26,name:tr('Player 2','Pemain 2','Jugador 2'),partner:true,speed:0,yaw:s.yaw}
 }
 const dx=key('KeyD')-key('KeyA'),dz=key('KeyW')-key('KeyS'),angle=s.yaw+atan2(dx,dz);
 p.speed=0;
 if(dx||dz){
  p.yaw=angle;
  for(let j=0;j<Math.ceil(dt*20);j++){
   let h=dt*4.4/Math.ceil(dt*20);
   const x=p.x+h*sin(angle),z=p.z-h*cos(angle);
   if(hypot(x-s.x,z-s.z)>.68&&moveAllowed(p,x,z,.41)){p.x=x;p.z=z;p.speed=4.4}
  }
 }
 p.waving=p.cheerUntil>t;return p;
}
function populate(dt){
 if(!s.room){roomWalk?.cancel();crowd.update(s,t,dt);s.outdoorCrowd=crowd.people}
 const expected=life.active&&!tour.isOn()&&!s.room?.carePortal?life.partner():null;
 const stop=expected&&life.checkpoint();
 const friend=expected&&(!stop||stop.dormObject)?expected:null,second=companion(s,dt);
 if(s.room)for(const p of s.room.readers)if(p.reader)p.name=studentNames[p.variant-1];
 npcs=s.room?s.room.readers.slice():crowd.people.filter(p=>p.variant!==expected?.variant&&!(friend&&hypot(p.x-friend.x,p.z-friend.z)<1.4)&&!(second&&p.variant===26));
 if(friend){
  if(stop?.dormObject){friend.speed=0;friend.yaw=atan2(s.x-friend.x,friend.z-s.z)}
  else if(s.room)greetIndoors(s,friend,dt);else{
  const x=s.x-friend.x,z=s.z-friend.z,d=hypot(x,z);
  friend.yaw=d<13?atan2(x,-z):friend.angle+PI;
  friend.waving=d>2.8&&d<13&&t%5<2.6;
  }
  npcs.push(friend)
 }
 if(second)npcs.push(second);
 npcs.push(...(autoTour.passengers??tourFamily(s,dt,!life.active,npcs)));
 if(life.active&&!tour.isOn())npcs=life.farewells.cast(npcs,dt);
}
function progressText(){
 if(life.active){
  if(life.sample)return tr('Practice with Eli','Latihan bersama Eli','Práctica con Eli');
  return tr('Level','Level','Nivel')+' '+Math.min(journeyLength,(life.state().completedLevels?.length||0)+1)+' · '+tr('Missions completed','Misi selesai','Misiones completadas')+' '+life.state().step+'/'+missionLimit(life.state())
 }
 return tr('Tour stamps','Stempel tur','Sellos de la visita')+' '+stamps.size+'/'+places.length
}
let vy=0,pan=null,pinch=null,roomWalk;
const viewFingers=new Map(),lastValidPosition={};
let recovering=false,highRecoveryUsed=false;
const held=new Map();
const arrows=all('[data-arrow]'),directionPad=$('#directions');
const arrowLabels={ArrowUp:['Forward','Maju','Avanzar'],ArrowDown:['Back','Mundur','Retroceder'],ArrowLeft:['Left','Kiri','Izquierda'],ArrowRight:['Right','Kanan','Derecha'],ArrowUpLeft:['Forward left','Maju kiri','Adelante izquierda'],ArrowUpRight:['Forward right','Maju kanan','Adelante derecha'],ArrowDownLeft:['Back left','Mundur kiri','Atrás izquierda'],ArrowDownRight:['Back right','Mundur kanan','Atrás derecha']};
function highlightArrows(){
 for(const el of arrows)el.classList.toggle('held',keys.has(el.dataset.arrow)||[...held.values()].includes(el.dataset.arrow));
}
let stick;
function clear(){
 const ids=[...held.keys()].filter(id=>typeof id==='number'),view=[...viewFingers.keys(),pan?.id].filter(id=>id!=null);const canvas=$('#world');
 stick?.reset();keys.clear();held.clear();pan=null;pinch=null;viewFingers.clear();highlightArrows();
 for(const b of [...arrows,directionPad])for(const id of ids)try{if(b.hasPointerCapture?.(id))b.releasePointerCapture(id)}catch{}
 for(const id of view)try{if(canvas?.hasPointerCapture?.(id))canvas.releasePointerCapture(id)}catch{}
}
function describe(el,name){el.title=name;el.setAttribute('aria-label',name)}
const mobileHud=createMobileHud({game,$,tr,icon,get,save,show,close,audioControls,onControlChange:clear});
function paintUI(){
 mobileHud.paint();
 $('#soundGate span').textContent=tr('Tap for sound','Ketuk untuk suara','Toca para oír');
 $('#joinHome').innerHTML=icon("friends")+"<span>"+tr("Join online","Gabung online","Unirse en línea")+"</span>";
 welcome.paint();s.rentalsEnabled=life.active&&!life.sample;
 $('#roomsStart span').textContent=tr('Enter buildings','Masuk gedung','Entrar a edificios');
 for(const b of arrows)describe(b,arrowLabels[b.dataset.arrow][lang]);
 $('#stick').setAttribute('aria-label',tr('Move by dragging the joystick','Geser joystick untuk berjalan','Arrastra el control para caminar'));
 $('#directions').setAttribute('aria-label',tr('Movement','Gerakan','Movimiento'));
 describe($('#openMap'), L('map')+' M');
 document.documentElement.lang=languages[lang].code;
 const action=tr('Choose language','Pilih bahasa','Elegir idioma');
 for(const el of [$('#lang'),$('#playLang')]){
  describe(el,action+' · '+languages[lang].name);
  el.querySelector('b').textContent=el.id==='playLang'?languages[lang].code.toUpperCase():languages[lang].name;
 }
 $('#quality').setAttribute('aria-label',L('graphics'));
 $('#world').setAttribute('aria-label',tr('3D campus','Kampus 3D','Campus 3D'));
 all('[data-t]').forEach(el=>el.textContent=L(el.dataset.t));
 all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
 all('[data-sound]').forEach(el=>{el.innerHTML=icon(sound?'sound':'mute');describe(el,L('sound')+' · '+(sound?tr('On','Aktif','Activado'):tr('Off','Nonaktif','Desactivado')));el.setAttribute('aria-pressed',sound)});
 all('[data-full]').forEach(el=>{el.innerHTML=icon(document.fullscreenElement?'shrink':'expand');el.hidden=!document.fullscreenEnabled;describe(el,L('fullscreen'))});
 for(let [selector,word] of [['#cam','cam'],['#pause','pause'],['#jump','up'],['#minimap','map'],['.close','close']])describe($(selector),L(word));
 const studentTravel=life.active&&!life.sample;
 const vehicleNames={walk:L('walk'),bus:'VandyRide',wego:'WeGo',vandy:tr('Drive cart','Setir cart','Conducir'),cartTour:'Vandy Cart',busTour:tr('Bus Tour','Bus Tour','Tour en bus'),scooter:tr('Scooter','Skuter','Patinete'),bike:tr('Bike','Sepeda','Bici'),car:tr('Car','Mobil','Auto'),own:tr('Ride','Ride','Transporte'),store:tr('Shop','Toko','Tienda'),air:tr('Drone','Drone','Dron'),heli:tr('Helicopter','Helikopter','Helicóptero')};
 const shortcuts={walk:1,bus:2,cartTour:2,busTour:'B',bike:3,scooter:6,own:5,vandy:5,heli:'V',air:'D'};
 const glyphs={wego:'bus',store:'wallet',car:'own',own:s.mode==='skate'?'skate':'garage',busTour:'bus',cartTour:'cart',vandy:'cart'};
 const modeList=studentTravel?['bus','wego','scooter','bike','car','walk','own','store']:life.sample?['walk','bus','bike','scooter']:['walk','cartTour','busTour','bike','scooter','vandy','heli','air'];
 const moving=s.onBus?'bus':flight.type||s.rentalKind||s.mode;
 const activeMode=studentTravel?({skate:'own',cart:'car'}[moving]||moving):moving;
 const cardTitle=tr('My card','Kartuku','Mi tarjeta');
 const strip=$('#modes');
 strip.hidden=!!s.room;strip.classList.toggle('studentTravel',studentTravel);
 strip.setAttribute('role','group');strip.setAttribute('aria-label',tr('Transportation','Transportasi','Transporte'));
 strip.innerHTML=modeList.map(m=>{
  const name=vehicleNames[m],key=shortcuts[m],label=m==='bus'?tr('VandyRide bus','Bus VandyRide','Bus VandyRide'):name;
  return '<button data-mode="'+m+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+(activeMode===m)+'">'+(key?'<small>'+key+'</small>':'')+icon(glyphs[m]||m)+'<span>'+name+'</span></button>'
 }).join('')+'<button id="idGame" aria-label="'+cardTitle+'"><small>4</small>'+icon('studentid')+'<span>'+cardTitle+'</span></button>';
 lastFare='';syncFares();
 $('#idGame').hidden=!life.active;$('#idGame').onclick=()=>{if(life.active)pass.open()};
 $('#tourMobility').innerHTML=icon('heli')+'<span>'+tr('Explore','Jelajah','Explorar')+'</span>';
 $('#idStart').innerHTML=icon('studentid')+cardTitle;
 $('#busStart').innerHTML=icon('bus')+'VandyRide';
 all('[data-mode]').forEach(el=>el.onclick=()=>selectTransport(el.dataset.mode));
 all('[data-q]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.q===q));
 all('[data-start]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.start===startAt));
 all('#scene img').forEach((el,i)=>el.classList.toggle('active',i===startAt+1));
 describe($('[data-start="-1"]'),gateStart.names[lang]);
 $('#editAvatar').innerHTML=badge({...s.avatar,outfit:outfitFor(s.avatar,s.climate?.season).color})+'<span>'+esc(s.avatar.name||'Avatar')+'</span>';
 describe($('#editAvatar'),tr('Customize avatar','Atur avatar','Personalizar avatar'));
 $('#bridgeStart').innerHTML=icon('walk')+bridgeWest.names[lang];
 $('#helpCampus').innerHTML=icon('heart')+tr('Support','Bantuan','Apoyo');
 life.paint();game.classList.toggle('living',life.active);game.classList.toggle('rehearsal',life.sample);s.climate=life.active?life.clock():climate.read();paintClimate(true);
 tour.paint(startAt);describe($('#help'),L('help'));
}
let ac,noise;
const soundGate=$('#soundGate');
function updateAudioGate(){
 soundGate.hidden=!sound||document.hidden||(ac?.state==='running'&&!narrator.blocked);
}
function audioOn(){
 if(!sound||document.hidden)return;
 playbackSession(true);
 try{
  if(!ac||ac.state==='closed'){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   ac.onstatechange=updateAudioGate;
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  warmVoices(ac);campusSound.init(ac)
 }catch{/* A failed activation can be retried on the next tap. */}
 updateAudioGate()
}
function audioControls(){
 return '<button type="button" data-test-audio class="phoneAction">'+icon('sound')+tr('Test sound','Coba suara','Probar sonido')+'</button><small data-audio-status role="status"></small>'
}
function setSound(on){
 sound=voiceOn=on;save('sound',on?'1':'0');save('dialogueVoice',on?'1':'0');
 if(on)audioOn();
 else {narrator.stop();stopSpeech();campusSound.silent();playbackSession(false);updateAudioGate()}
 paintUI()
}
function testAudio(button){
 if(!sound)setSound(true);else audioOn();
 const status=button.parentElement.querySelector('[data-audio-status]');
 status.textContent=tr('Loading voice…','Memuat suara…','Cargando voz…');
 speak({enabled:true,lang,gender:'female',text:campusLines.hello[lang],
  start:()=>{status.textContent=tr('Playing voice…','Memutar suara…','Reproduciendo voz…')},
  done:result=>{status.textContent=result==='ok'?tr('Finished','Selesai','Listo'):tr('Tap to try again','Ketuk untuk mencoba lagi','Toca para volver a intentar')}
 })
}
function fx(kind){
 if(!sound||!ac)return;
 const at=ac.currentTime,step=kind==='step',bell=kind==='bell';
 const a=ac.createGain(),src=step?ac.createBufferSource():ac.createOscillator(),duration=step?.13:bell?2.3:.115;
 a.gain.setValueAtTime(.001,at);a.gain.linearRampToValueAtTime(step?.07:bell?.12:.055,at+.008);a.gain.exponentialRampToValueAtTime(.0001,at+duration);
 if(step){src.buffer=noise;let filter=ac.createBiquadFilter();filter.frequency.value=420+Math.random()*300;src.connect(filter).connect(a)}
 else{src.frequency.value=bell?494:kind==='denied'?244:685;src.connect(a)}
 a.connect(ac.destination);src.start();src.stop(at+duration)
}
function languageMenu(after){
 const choices=[1,0,2].map(i=>{
  const l=languages[i];
  return '<button lang="'+l.code+'" data-locale="'+i+'" aria-pressed="'+(lang===i)+'"><span>'+l.code.toUpperCase()+'</span>'+l.name+(lang===i?icon('check'):'')+'</button>'
 }).join('');
 show(title('Vanderbilt Simulator',tr('Choose language','Pilih bahasa','Elegir idioma'))+'<div class="languageList">'+choices+'</div>','locales');
 all('[data-locale]').forEach(el=>el.onclick=()=>{
  lang=Number(el.dataset.locale);save('lang',lang);tipUntil=0;paintUI();peers.refresh();
  if(running&&!tour.isOn())insightKey='';
  if(after)after();else close()
 });
}
$('#lang').onclick=$('#playLang').onclick=()=>languageMenu();
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-sound'))setSound(!sound);
 if(b.hasAttribute('data-test-audio'))testAudio(b);
 if(b.hasAttribute('data-full')&&document.fullscreenEnabled){
  (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})
 }
 fx('tap')
});
document.addEventListener('fullscreenchange',()=>{paintUI();engine?.resize()});
all('[data-q]').forEach(el=>el.onclick=()=>{q=Number(el.dataset.q);save('q',q);paintUI()});
all('[data-start]').forEach(el=>el.onclick=()=>{startAt=+el.dataset.start;paintUI()});
function close(){rec.stop();inside.querySelector('#localNarration')?.pause();inside.querySelector('iframe')?.remove();narrator.stop();stopSpeech();s.meeting=null;modal.close();insightKey='';clear();last=performance.now();if(running)$('#world').focus({preventScroll:true})}
function show(html,kind=''){
 inside.querySelector('#localNarration')?.pause();
 roomWalk?.cancel();
 if(kind==='meetPanel'&&s.room&&s.meeting?.person?.host)settleGreeting(s.meeting.person);
 narrator.stop();attention.reset();
 if(life.active){life.dismissGreeting();chatter.reset()}
 if(kind!=='meetPanel'){stopSpeech();s.meeting=null}
 clear();modal.className=kind;inside.innerHTML=html;
 if(kind==='hudMenu')modal.setAttribute('aria-labelledby','phoneMenuTitle');
 else if(modal.getAttribute('aria-labelledby')==='phoneMenuTitle')modal.removeAttribute('aria-labelledby');
 $('#tip').hidden=true;$('#interact').hidden=true;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 inside.querySelectorAll('[data-close]').forEach(b=>b.onclick=close);
}
modal.oncancel=e=>{e.preventDefault();close()};
modal.onclick=e=>{if(e.target===modal)close()};$('.close').onclick=close;
const title=(tag,name)=>'<div class="eyebrow">'+tag+'</div><h3>'+name+'</h3>';
const btn=(txt,attrs='data-close',primary=true)=>'<button class="'+(primary?'primary':'neutral')+'" '+attrs+'>'+txt+'</button>';
function about(){
 show(title('Campus Explorer',tr('About this simulation','Tentang simulasi ini','Acerca de la simulación'))+
 '<p>'+tr('Anonymous first-party statistics are counted automatically by default; turn them off on the home screen or in Pause → Privacy statistics. Saving an avatar does not disclose your name or appearance to the dashboard.','Statistik anonim pihak pertama dihitung otomatis; nonaktifkan di layar awal atau Jeda → Privasi statistik. Nama dan tampilan avatar tidak dikirim ke dasbor statistik.','Las estadísticas anónimas propias se cuentan automáticamente; desactívalas en la pantalla de inicio o en Pausa → Privacidad de estadísticas. Guardar un avatar no comparte tu nombre ni apariencia.')+'</p>'+
 '<p>'+tr('An independent exploration game inspired by Vanderbilt University in Nashville. Buildings, paths and distances are simplified. The menu illustrations are artistic interpretations.','Permainan eksplorasi independen yang terinspirasi Vanderbilt University di Nashville. Bentuk gedung, jalur, dan jarak disederhanakan. Ilustrasi menu merupakan interpretasi artistik.','Un juego independiente de exploración inspirado en la Universidad Vanderbilt de Nashville. Los edificios, los caminos y las distancias son aproximados. Las ilustraciones del menú son interpretaciones artísticas.')+
 '</p><p>'+tr('For real directions, use the ','Untuk petunjuk arah sebenarnya, gunakan ','Para orientarte en el campus real, consulta el ')+'<a href="https://www.vanderbilt.edu/map/" target="_blank" rel="noopener">'+tr('official campus map','peta resmi kampus','mapa oficial del campus')+'</a>.</p><div class="row stretch">'+btn(tr('Credits','Kredit','Créditos'),'id="credits"',false)+btn(L('close'))+'</div>');
 $('#credits').onclick=()=>show(title('Campus Explorer',tr('Credits','Kredit','Créditos'))+'<p>'+tr('Campus layout informed by the ','Tata letak kampus mengacu pada ','La distribución del campus se basa en el ')+'<a target="_blank" rel="noopener" href="https://fis-gls.app.vanderbilt.edu/campusviewer/">Vanderbilt Campus Viewer</a> · <a target="_blank" rel="noopener" href="https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/20/2025/05/ColorCampusMap09102024-1.pdf">Vanderbilt Campus Map (PDF)</a> · <a target="_blank" rel="noopener" href="https://www.google.com/maps/place/Vanderbilt+University/@36.1415575,-86.8025024,420a,35y,39.32t/data=!3m1!1e3!4m6!3m5!1s0x886466a4a6ef8047:0xea511455173915d6!8m2!3d36.1447034!4d-86.8026551!16zL20vMDFwcTR3?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D">Google Maps</a> · <a href="https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/20/2025/05/BWMap07292024-1.pdf" target="_blank" rel="noopener">Vanderbilt University Campus Map</a> · <a href="https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/20/2025/05/BuildingExperienceKey-min.pdf" target="_blank" rel="noopener">Building Key</a> · <a href="https://www.youvisit.com/tour/vanderbilt" target="_blank" rel="noopener">YouVisit</a> · <a href="https://www.vanderbilt.edu/facilities/maps/" target="_blank" rel="noopener">Facilities</a>.</p><p>'+tr('Building outlines and paths use Vanderbilt GIS data. Heights, roofs and facades are estimates.','Denah gedung dan jalur memakai data GIS Vanderbilt. Tinggi, atap, dan fasad merupakan perkiraan.','Las plantas y los caminos usan datos GIS de Vanderbilt. Las alturas, los tejados y las fachadas son aproximaciones.')+'</p><p>'+tr('The two Indonesian voices are synthetic. Bike rentals and card payments are simulated. Simulated prices inspired by ','Dua suara berbahasa Indonesia dibuat dengan AI. Sewa sepeda dan pembayaran kartu merupakan simulasi. Tarif simulasi mengacu pada ','Las dos voces en indonesio son sintéticas. El alquiler y los pagos son simulados. Tarifas inspiradas en ')+'<a target="_blank" rel="noopener" href="https://nashville.bcycle.com/pass-options/">Nashville BCycle</a>.</p><p><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · Nashville Department of Transportation &amp; Multimodal Infrastructure</p><p>'+tr('Signal timing, light fixtures and traffic are simulated.','Durasi sinyal, bentuk lampu, dan arus lalu lintas dimodelkan untuk simulator.','Los tiempos de los semáforos, las luminarias y el tráfico son simulados.')+'</p><p><a href="credits.txt" target="_blank" rel="noopener">'+tr('Data and credits','Sumber data dan kredit','Datos y créditos')+'</a></p>'+btn(L('close')));
}
$('#about').onclick=about;
function help(){
 const movement=[[tr('Forward / back','Maju / mundur','Avanzar o retroceder'),'↑  ↓'],[tr('Turn left / right','Belok kiri / kanan','Girar a izquierda o derecha'),'←  →']];
 const list=touch()?[
  [tr('Move in any direction','Jalan ke segala arah','Moverte en cualquier dirección'),tr('Drag the left stick','Geser joystick kiri','Arrastra el mando izquierdo')],[tr('Look around','Lihat sekitar','Mirar alrededor'),tr('Drag the scene','Geser layar','Desliza el dedo')],[tr('Travel modes','Moda jelajah','Modos de transporte'),tr('Bottom toolbar','Panel bawah','Barra inferior')],[L('up'),tr('Right button','Tombol kanan','Botón derecho')],[tr('Visit a place','Kunjungi lokasi','Visitar un lugar'),tr('Tap the map','Ketuk peta','Toca el mapa')]
 ]:[
  ...movement,[tr('Look around','Lihat sekitar','Mirar alrededor'),tr('Drag the mouse','Seret mouse','Arrastra el ratón')],[tr('Run / boost','Lari / percepat','Correr o acelerar'),'Shift'],[L('up'),'Space'],life.active?[tr('Walk, VandyRide, rent, ID','Jalan, VandyRide, sewa, kartu','A pie, VandyRide, alquiler, tarjeta'),'1 2 3 4']:[tr('Walk, Vandy Cart, bike','Jalan, Vandy Cart, sepeda','A pie, Vandy Cart, bici'),'1 2 3'],[tr('Ring your bell','Bunyikan bel','Tocar el timbre'),'R'],[tr('Inspect a place','Info lokasi','Ver el lugar'),'E'],[tr('Camera / map','Kamera / peta','Cámara o mapa'),'C / M'],[tr('Controls / pause','Kontrol / jeda','Controles o pausa'),'H / Esc']
 ];
 if(!life.active)list.push(['Bus Tour / '+tr('Drive cart','Setir cart','Conducir'),'B / 5'],['Drone / '+tr('Helicopter','Helikopter','Helicóptero'),'D / V'],[tr('Altitude','Ketinggian','Altitud'),'+ / −']);
 else list.push([tr('Ride','Ride','Transporte'),'5']);
 list.push([tr('Enter a building','Masuk gedung','Entrar en un edificio'),tr('Walk toward the door','Berjalan ke arah pintu','Camina hacia la puerta')]);
 list.push([tr('Exit a building','Keluar gedung','Salir del edificio'),tr('Walk to the exit','Dekati pintu keluar','Acércate a la salida')]);
 list.push([tr('Meet people online','Bertemu pemain lain','Conocer a otros jugadores'),'Online · O']);
 if(life.active)list.push(
  [tr('Mission partner','Teman dalam misi','Compañero de misión'),tr('Pause near them, facing them','Berhenti sebentar di depan teman dan hadap ke arahnya','Detente frente a tu compañero')],
  [tr('Passing friends','Teman yang berpapasan','Amigos que pasan'),tr('Wave, chat or keep walking','Balas sapa, ngobrol, atau lanjut jalan','Saluda, conversa o sigue andando')],
  [tr('Reply','Jawab','Responder'),tr('Pick, type or say an option, then confirm','Pilih, ketik, atau ucapkan jawaban lalu konfirmasi','Elige, escribe o di tu opción y confirma')]);
 list.push([tr('Building guides','Panduan gedung','Guías de edificios'),tr('Pause → Building guides. Choose a building and press Play.','Jeda → Panduan gedung. Pilih gedung dan tekan Putar.','Pausa → Guías de edificios. Elige un edificio y pulsa Reproducir.')]);
 if(life.active&&!touch())list.push([tr('Student agenda','Agenda mahasiswa','Agenda estudiantil'),'J'],[tr('Student phone','Ponsel mahasiswa','Móvil estudiantil'),'B']);
 if(life.active&&!life.sample)list.push(['Skateboard',tr('Buy in Shop. Open Ride (5) to use it. Forward to push, back to brake, Walk (1) to dismount.','Beli di Toko, lalu buka Ride (5) untuk memakainya. Maju untuk meluncur, mundur untuk mengerem, Jalan (1) untuk turun.','Compra en la Tienda y abre Transporte (5). Adelante para impulsarte, atrás para frenar y A pie (1) para bajar.')]);
 if(life.active&&!life.sample)list.push([tr('Rent a ride','Sewa kendaraan','Alquiler'),tr('Bike (3) or scooter (6). Choose Walk to park.','Pilih Sepeda (3) atau Skuter (6). Pilih Jalan untuk parkir.','Bici (3) o patinete (6). Elige A pie para aparcar.')]);
 if(life.active&&!life.sample)list.push(
  [tr('Speed control','Kontrol kecepatan','Control de velocidad'),tr('Press L or tap the speed display. Pause to see the safety log.','Tekan L atau ketuk indikator kecepatan. Buka Jeda untuk melihat catatan keselamatan.','Pulsa L o toca el velocímetro. Abre Pausa para ver el registro de seguridad.')],
  ['Rec Center',tr('Select Rec Center in Pause. Enter the building and tap Play sports or press G.','Pilih Rec Center di menu Jeda. Masuk, lalu ketuk Olahraga atau tekan G.','Elige Rec Center en Pausa. Entra y toca Deportes o pulsa G.')]);
 if(life.active)return show(title('Student Life',L('help'))+list.map(([a,b])=>'<div class="split"><span>'+a+'</span><span>'+b+'</span></div>').join('')+'<p>'+tr('Follow the gold dots on foot. The map sets a waypoint. Open your agenda to resume the story path.','Ikuti titik emas dengan berjalan kaki. Gunakan peta untuk menandai tujuan dan buka agenda untuk kembali ke jalur misi.','Sigue los puntos dorados a pie. El mapa marca un destino. Abre la agenda para retomar la ruta.')+'</p>'+btn(L('resume')));
 list.push([tr('Record per stop','Rekam per lokasi','Grabar por parada'),tr('My tour → Audio studio. On a ride, choose Record a guide while stopped.','Tur saya → Studio suara. Saat kendaraan berhenti, pilih Rekam panduan.','Mi visita → Estudio de audio. En las paradas, elige Grabar una guía.')]);
 show(title('Vanderbilt Simulator',L('help'))+list.map(([a,b])=>'<div class="split"><span>'+a+'</span><span>'+b+'</span></div>').join('')+'<p>'+tr('In free exploration, select Bike for an instant ride or fly above campus. Land to return to your departure point.','Di Jelajah Bebas, pilih Sepeda untuk langsung berkendara atau terbang di atas kampus. Mendarat akan mengembalikanmu ke titik awal penerbangan.','En modo libre, elige la bici o vuela por el campus. Al aterrizar vuelves al punto de inicio.')+'</p><p>'+tr('Start at Old Gym Gate. Open My tour for the 25-stop route, family, residence halls or Vandy Cart. Pause near a building to see its guide. In YouVisit, select Play audio guide to hear a student speak in English.','Dari gerbang Old Gym, buka Tur saya untuk memilih rute 25 lokasi, keluarga, asrama, atau Vandy Cart. Berhenti di dekat gedung untuk melihat detailnya. Pilih Pemandu lalu Play audio guide di YouVisit untuk mendengarkan mahasiswa berbahasa Inggris.','Desde Old Gym, abre Mi visita para ver las 25 paradas, acompañantes, residencias o Vandy Cart. Detente cerca de un edificio para ver sus detalles. En YouVisit, pulsa Play audio guide para oír a un estudiante en inglés.')+'</p><p>'+(life.active?tr('Follow the gold route to your next mission.','Ikuti jalur emas menuju misi berikutnya.','Sigue la ruta dorada hasta tu próxima misión.'):tr('Search '+directoryPlaces.length+' destinations by name or building number.','Cari '+directoryPlaces.length+' tujuan berdasarkan nama atau nomor gedung.','Busca '+directoryPlaces.length+' destinos por nombre o número de edificio.'))+'</p><div class="row stretch">'+btn(running?L('resume'):tr('Got it','Mengerti','Entendido'))+'</div>');
}
$('#help').onclick=$('#gamehelp').onclick=help;
function pause(){
 const practiceButton=btn(tr('CPR practice','Latihan CPR','Practicar RCP'),'id="pauseCpr"',false);
 const mobilityButton=btn(tr('Wheelchair assessment','Pemeriksaan kursi roda','Evaluación para silla de ruedas'),'id="pauseMobility"',false);
 const guides=practiceButton+mobilityButton+(life.active&&!life.sample?
  btn(icon('gamepad')+'Rec Center','id="pauseRec"',false)+btn(icon('phone')+tr('Call VUPD (simulation)','Telepon VUPD (simulasi)','Llamar a VUPD (simulación)'),'id="pausePolice"',false)+btn(tr('Safety log','Catatan keselamatan','Registro de seguridad'),'id="pauseSafety"',false):'')+(life.active?btn(icon('heart')+tr('Find Zerfoss Student Health','Cari klinik mahasiswa Zerfoss','Buscar la clínica Zerfoss'),'id="pauseClinic"',false):'')+btn(icon('sound')+tr('Building guides','Panduan gedung','Guías de edificios'),'id="pauseGuides"',false);
 show(title('Vanderbilt Simulator',tr('Paused','Jeda','En pausa'))+'<div class="row"><button class="round glass" data-sound></button><button class="round glass" data-full></button>'+btn(icon('gamepad')+L('controls'),'id="pauseHelp"',false)+'</div><div class="audioCheck">'+audioControls()+'</div>'+guides+btn(tr('Privacy statistics','Privasi statistik','Privacidad de estadísticas'),'id="pauseAnalytics" data-analytics-settings',false)+btn(icon('globe')+languages[lang].name,'id="pauseLang"',false)+btn(icon(life.active?'agenda':'day')+(life.active?tr('My day','Agenda hari ini','Mi día'):skyTitle()),'id="pauseWeather"',false)+btn(icon('shirt')+tr('Customize avatar','Atur avatar','Personalizar avatar'),'id="pauseLook"',false)+btn(icon('heart')+tr('Campus support','Bantuan kampus','Apoyo del campus'),'id="pauseCare"',false)+(life.active?'':family.html('tour'))+'<p>'+progressText()+' · '+(soft?tr('Light renderer','Tampilan ringan','Gráficos ligeros'):(L('graphics')+' · '+L(['low','medium','high'][q])))+'</p><div class="stack">'+btn(L('resume'))+btn(icon('map')+L('map'),'id="pauseMap"',false)+btn(icon('home')+L('main'),'id="backHome"',false)+'</div>');
 paintUI();
 if(!life.active)family.bind('tour',true);
 $('#pauseCpr').onclick=()=>practice.begin();$('#pauseMobility').onclick=()=>practice.begin(false,'mobilityCheck');
 $('#pauseLook').onclick=()=>closet.open(pause);$('#pauseCare').onclick=()=>support.open(null,pause);
 if(life.active)$('#pauseClinic').onclick=care.info;
 if($('#pausePolice'))$('#pausePolice').onclick=care.phone;
 if($('#pauseSafety')){
  $('#pauseSafety').onclick=safety.history;
  $('#pauseRec').onclick=()=>{
   if(care.pending)return care.info();
   if(s.room?.id==='rec')return rec.open();
   if(s.room){
    close();notice(tr('Go outside, then select Rec Center from Pause.','Keluar gedung dulu, lalu pilih Rec Center di menu Jeda.','Sal del edificio y elige Rec Center en Pausa.'));return
   }
   close();routeTo('rec')
  }
 }
 $('#pauseGuides').onclick=()=>indoors.index(true);
 $('#pauseWeather').onclick=care.pending?care.info:life.active?life.agenda:climate.open;
 $('#pauseAnalytics').onclick=()=>openAnalyticsSettings({show,back:pause});$('#pauseLang').onclick=()=>languageMenu(pause);$('#pauseHelp').onclick=help;$('#pauseMap').onclick=gameMap;$('#backHome').onclick=returnHome;
}
$('#pause').onclick=pause;
function returnHome(){
 if(ambulance.active)ambulance.stop();
 cityBus.stop();
 chatter.reset();
 safety.reset();rec.stop();
 crosswalk.reset();
 autoTour.stop();campusSound.silent();
 cartStop.update(false);
 s.familySize=0;s.familyRoles=[];s.familyPace=1;
 narrator.reset();
 flight.land();levels.cancel();levels.aim(null);shop.reset();
 transit.cancel();rental.finish();s.mode='walk';
 life.suspend();indoors.abort();indoors.leave(true);peers.leave();$('#savedNotice').hidden=true;trip=null;
 tour.exit();
 running=false;cancelAnimationFrame(frame);close();game.hidden=true;home.hidden=false;$('#backTour').hidden=true;$('#enterTour').focus();paintUI()
}
let activePlace=null,activeStop=null,folded=false,insightKey='';
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const at=p=>districts[p.zone][lang];

const opened21=new Set();
let focusSince='',restTime=0;
function collectStamp(p){
 if(!p||p.outside||!byId[p.id]||stamps.has(p.id))return;
 stamps.add(p.id);save('stamps',[...stamps].join(','));fx('bell');
 if(!life.active)notice('✓ '+p.name+' · '+progressText())
}
const spotAddress=p=>(p.record.isEntrance?tr('Entrance near ','Pintu masuk dekat ','Entrada cerca de '):'')+p.record.address;
function profile(p,visit,fromMap){

 const r=p.record,added=visit&&!p.outside&&!stamps.has(p.id);
 if(added){
  stamps.add(p.id);save('stamps',[...stamps].join(','));fx('bell')
 }
 if(visit&&waypoint===p)waypoint=null;
 const done=visit&&!p.outside&&stamps.size===places.length;
 const status=done?tr('Campus complete','Jelajah selesai','Recorrido completo'):added?tr('Stamp collected','Stempel baru','Sello conseguido'):stamps.has(p.id)?tr('Visited','Pernah dikunjungi','Ya visitado'):at(p);
 const sources=[...new Set([r.url,r.url2].filter(Boolean))].map((url,i)=>link(url,(url.includes('vucommodores.com')?'Vanderbilt Athletics':url.includes('Facility-Report')?tr('Facilities','Daftar gedung','Directorio'):'Vanderbilt')+(r.url2?' '+(i+1):'')));
 if(p.id==='alumni')sources.push(link(hallPhotos,tr('Restoration photos','Foto restorasi','Fotos de la restauración')));
 if(r.addressSource)sources.push(link(r.addressSource,tr('Address','Alamat','Dirección')));
 const key='place:'+p.id,lines=storyFor(p,lang).paragraphs;
 const info=title(life.active?progressText():status+' · '+progressText(),esc(r.name))+
 '<div class="address">'+icon('pin')+'<span>'+esc(spotAddress(p))+', Nashville, TN</span></div>'+
 '<div class="visitAudio" id="profileVoice"></div>'+renderStory(p,lang,false)+tour.realLink(p)+'<div class="links"><div class="languageRow">'+link(p.google,'Google Maps')+'<button id="profileLang">'+icon('globe')+languages[lang].name+'</button></div><div>'+tr('Sources','Sumber','Fuentes')+' · '+sources.join(' &nbsp; ')+'</div></div>'+
 (done&&!life.active?'<p>'+tr('You’ve found all '+places.length+' stops. Your campus passport is complete.','Kamu menemukan '+places.length+' lokasi. Paspor kampusmu lengkap.','Has visitado los '+places.length+' lugares. Tu pasaporte está completo.')+'</p>':'')+
 '<div class="row stretch">'+btn(icon('map')+L('map'),'id="discoverMap"',false)+
 (fromMap?btn(life.active?L('guide'):L('travel'),'id="travelNow"'):btn(tr('Keep exploring','Lanjut jelajah','Seguir explorando')))+'</div>';
 show(info,life.active?'profile manualGuide':'profile');
 narrator.bindFull(key,$('#profileVoice'),null,lines);
 if(!life.active||p.community)narrator.play(key,lines.join(' '),{auto:true});
 $('#profileLang').onclick=()=>languageMenu(()=>profile(p,visit,fromMap));
 $('#discoverMap').onclick=()=>{tour.exit();openMap(p)};
 if(fromMap)$('#travelNow').onclick=()=>{if(life.active)waypoint=care.pending?clinicStop:p;else teleport(p,true);close()};
}
let chosenBuilding=null;
function gateDetails(){tour.detail({...stops[1],name:gateStart.names[lang],arrival:true,summary:gateStart.summary})}
const audioMissing=()=>tr('Tap the guide to hear the recording.','Ketuk pemandu untuk mendengarkan rekaman.','Pulsa la guía para escuchar la grabación.');
const bridgeIntro=()=>tr('The 21st Avenue pedestrian bridge links the main campus to Peabody. Cross toward Magnolia Circle to reach the education buildings.','Jembatan pejalan kaki di atas 21st Avenue ini menghubungkan kampus utama dengan Peabody. Ikuti jalurnya ke arah Magnolia Circle untuk menuju gedung-gedung pendidikan.','El puente peatonal sobre la avenida 21 conecta el campus principal con Peabody. Cruza hacia Magnolia Circle para llegar a los edificios de Educación.');
const atBridge=()=>!life.active&&(s.viewPreset==='street'||!s.belowBridge&&bridgeHeight(s.x,s.z)>0&&hypot(s.x-372.9,s.z-57.6)<39);
function bridgeGuide(){
 const facts=tr('On the main campus side, the covered terrace leads toward Stevenson. The opposite end leads toward One Magnolia Circle and the Susan Gray School.','Di sisi kampus utama, teras beratap mengarah ke kompleks Stevenson. Di ujung seberangnya, jalur menuju One Magnolia Circle dan Susan Gray School.','En el campus principal, la terraza cubierta lleva hacia Stevenson. Al otro lado se llega a One Magnolia Circle y a la escuela Susan Gray.');
 show(title('21st Avenue South',bridgeWest.names[lang])+'<div class="visitAudio" id="bridgeVoice"></div><p>'+bridgeIntro()+'</p><p>'+facts+'</p><div class="links">'+link(bridgeWest.url,'Vanderbilt')+' · '+link(bridgePhoto,tr('Photo','Foto asli','Foto'))+' · '+link(bridgeWest.google,'Google Maps')+'</div>'+btn(L('resume')),'profile');
 narrator.bindFull('bridge',$('#bridgeVoice'),null,[bridgeIntro(),facts]);
 narrator.play('bridge',bridgeIntro()+' '+facts,{auto:true})
}
// A compact guide still narrates and awards the normal arrival stamp.
let guideManuallyFolded=false,lastGuide='';
function guideCard(key,details){
 const card=$('#insight');
 if(key!==lastGuide){folded=isPhoneView();guideManuallyFolded=false;lastGuide=key}
 const id=key+':'+lang+':'+folded;
 if(id===insightKey)return;
 insightKey=id;card.hidden=!key;card.classList.toggle('fold',folded);
 if(!key){card.replaceChildren();return}
 const action=folded?tr('Show guide','Buka panduan','Ver guía'):tr('Minimize','Ringkas','Minimizar');
 if(folded)card.innerHTML='<button id="fold">'+icon('sound')+action+'</button>';
 else{
  const {name,district,lines,body}=details();
  const listen=personalClip(key,lang)?tr('Your recording','Rekamanmu','Tu grabación'):tr('Audio guide','Panduan audio','Audioguía');
  card.innerHTML='<button id="fold" class="round" aria-label="'+action+'" title="'+action+'">'+icon('x')+'</button>'+
   '<div class="district">'+esc(district)+'</div><h4>'+esc(name)+'</h4>'+
   '<div class="insight-actions"><button id="hearPlace" aria-pressed="false">'+icon('sound')+'<span>'+listen+'</span></button></div>'+
   '<small id="hearNote" role="status"></small>'+body;
  const button=$('#hearPlace'),note=$('#hearNote');
  button.onclick=()=>{
   note.textContent='';
   if(narrator.isPlaying(key))narrator.stop();
   else narrator.replay(key,lines.join(' '),t,{button,onUnavailable:()=>{note.textContent=audioMissing()}})
  };
  narrator.bindFull(key,card.querySelector('.insight-actions'),note,lines)
 }
 card.scrollTop=0;
 $('#fold').onclick=()=>{folded=!folded;guideManuallyFolded=folded;guideCard(key,details)}
}
function buildingCard(key,id,name,district){
 guideCard(key,()=>{
  const facts=(insideGuide[id]?.facts||sampleLobbyFacts)[lang];
  return {name,district,lines:[facts],body:chapterHtml(id,lang)||'<div class="storyCopy23" tabindex="0"><p>'+esc(facts)+'</p></div>'}
 })
}
function listeningStill(){return !document.hidden&&!modal.open&&s.speed<.22&&!s.steer&&!pan&&!keys.size&&!held.size&&!stick?.held&&!roomWalk.active}
function nearby(){
 if(chosenBuilding&&hypot(chosenBuilding.spawn[0]-s.x,chosenBuilding.spawn[1]-s.z)>15)chosenBuilding=null;
 if(chosenBuilding?.survey&&!life.active){
  s.stopLabel=chosenBuilding.name;activePlace=activeStop=null;
  guideCard(null);narrator.near(null,()=>'',t);
  return
 }
 const door=s.mode==='walk'?doorNear(s,life.active?30:18):null;
 // Map-only entrances can be far from their camera, especially Engineering.
 // Keep their own guide instead of opening a neighboring passport location.
 const mappedDoor=chosenBuilding?.mapOnly?chosenBuilding:null;
 const focus=mappedDoor?null:(!life.active&&byId[viewCoordinates[s.viewPreset]?.id])||(!life.active&&['hall','side','terrace'].includes(s.viewPreset)?byId.alumni:null)||chosenBuilding||byId[door?.id]||(!life.active&&nearbyPoint(s.x,s.z))||places.find(p=>hypot(p.spawn[0]-s.x,p.spawn[1]-s.z)<4);
 const {place,d}=focus?{place:focus,d:0}:around(s.x,s.z,activePlace);
 const destination=life.active&&life.current(),special=destination&&['wellness','curb','lawn'].includes(destination.id||destination.feature)&&hypot(s.x-destination.spawn[0],s.z-destination.spawn[1])<17;
 s.stopLabel=special?destination.name:null;
 // At the Old Gym threshold the building description takes over from the gate welcome.
 const atGate=!mappedDoor&&s.y<10&&atOldGymGate(s.x,s.z)&&!(door?.id==='admissions'&&hypot(door.x-s.x,door.z-s.z)<10);
 const crossing=atBridge();
 // Some doors (e.g. the Curb Center) have no passport marker.
 const extraDoor=mappedDoor||(!life.active&&!atGate&&!crossing&&!focus&&door&&insideGuide[door.id]&&!byId[door.id]?door:null);
 if(extraDoor)s.stopLabel=extraDoor.name;
 const sight=atGate||focus||special||crossing||extraDoor?null:tour.nearbyStop(d,place);
 activeStop=sight;
 activePlace=!atGate&&!crossing&&!special&&!sight&&!extraDoor&&s.y<12&&place&&d<=(place===activePlace?33:28)?place:null;
 if(waypoint){
  const target=building(roomKey(waypoint)),goal=arrivalPoint(waypoint);
  if(!care.pending&&!waypoint.ride&&!waypoint.bus&&!waypoint.rental&&hypot(s.x-goal[0],s.z-goal[1])<(target?2.35:3))waypoint=waypoint.resume||null;
 }
 if(life.active){
  guideCard(null);
  return door?.id||activePlace?.id
 }
 const intro=atGate;
 const p=intro?gateStart:crossing?bridgeWest:activeStop||activePlace;
 const key=intro?'gate':crossing?'bridge':extraDoor?'room:'+extraDoor.id:activeStop?'tour:'+p.i:activePlace?'place:'+p.id:null;
 if(extraDoor)buildingCard(key,extraDoor.id,extraDoor.name,tr('Entrance','Pintu masuk','Entrada'));
 else guideCard(key,()=>{
  const subject=intro?{...stops[1],arrival:true,summary:gateStart.summary}:crossing?{...bridgeWest,bridgeView:true}:p;
  const district=intro?'Vanderbilt':crossing?'21st Avenue South':activeStop?'Vanderbilt · '+(p.i+1)+' / 25':at(p);
  const name=intro||crossing?p.names[lang]:activeStop?p.name:placeName(p);
  const body=renderStory(subject,lang)+(crossing?link(bridgePhoto,tr('Bridge photo','Foto jembatan','Foto del puente')):'');
  return {name,district,lines:storyFor(subject,lang).paragraphs,body}
 });
 if(!modal.open){
  const eligible=key&&!extraDoor&&!intro&&!crossing&&!tour.isOn()&&s.mode==='walk'&&!s.drone&&!s.entry&&!s.onBus&&!s.room&&
   (activeStop?hypot(p.point[0]-s.x,p.point[1]-s.z)<15:d<16)&&s.speed<.36&&!s.steer&&!pan&&!keys.size&&!held.size&&!stick?.held&&!guideManuallyFolded;
  if(!eligible||focusSince!==key){focusSince=eligible?key:'';restTime=t}
  if(eligible&&!opened21.has(key)&&t-restTime>.87){
   opened21.add(key);if(activeStop)stampStop(p);else collectStamp(p)
  }
  const voice=$('#hearPlace');
  if(voice&&voice.getAttribute('aria-pressed')!==String(narrator.isPlaying(key)))voice.setAttribute('aria-pressed',String(narrator.isPlaying(key)));
  narrator.near(s.mode==='walk'&&!s.drone&&!s.entry&&!s.onBus&&!s.room?key:null,()=>extraDoor?insideGuide[extraDoor.id].facts[lang]:crossing?bridgeIntro():tourText(p,lang),t,{button:voice,engaged:listeningStill()&&!folded&&!guideManuallyFolded})
 }
}
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
let trip=null;
const gameMap=()=>s.room?.carePortal?care.info():s.room?indoors.details():life.active?openMap(care.pending?clinicStop:life.current()):tour.isOn()?tour.browse():openMap();
function openMap(initial){
 const match=p=>p?.survey?p:mapMatch(p);
 selected=match(initial)||match(waypoint)||match(chosenBuilding)||match(activePlace)||closest(s.x,s.z).place;
 let zoom=1;
 const search=tr('Name, building no. or street','Nama, nomor gedung, atau jalan','Nombre, número o calle');
 const subtitle=p=>{
  if(p.id==='finan-playground')return 'One Magnolia Circle';
  if(p.city)return p.address;
  if(p.survey)return tr('Building ','Gedung ','Edificio ')+p.num;
  const numbers=buildingNumbers(p);
  return (numbers.length?tr('Bldg. ','Gedung ','Edif. ')+numbers.join(' / ')+' · ':'')+at(p)
 };
 show(title(progressText(),tr('Vanderbilt & Nashville','Vanderbilt & Nashville','Vanderbilt y Nashville'))+
 '<div class="bridgeTools">'+(life.active&&!life.sample?'<button id="mapCityBus">'+icon('bus')+'WeGo Central</button><button id="mapSignal">'+icon('walk')+tr('Old Gym crossing','Penyeberangan Old Gym','Cruce de Old Gym')+'</button>':'')+'<button id="mapClinic">'+icon('heart')+tr('Student Health','Klinik mahasiswa','Salud estudiantil')+'</button><button id="toCrossing">'+icon('walk')+bridgeEast.names[lang]+'</button><button id="fromStreet">'+tr('View from 21st Ave','Lihat dari 21st Ave','Ver desde 21st Ave')+'</button><button id="fromHall">'+icon('pin')+'Alumni Hall</button>'+link('https://www.vanderbilt.edu/map/',tr('Vanderbilt map','Peta Vanderbilt','Mapa Vanderbilt'))+link('https://www.google.com/maps/search/google+maps+vanderbilt/@36.1447034,-86.8053159,927m/data=!3m1!1e3!4m3!1m2!29m1!3sca7cca15-24a0-475f-8acf-7c98a8e2ce40?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D','Google Maps')+'</div><div class="maplayout"><div class="plan"><canvas id="bigmap" aria-label="'+L('map')+'" width="1500" height="1250"></canvas>'+
 '<a style="position:absolute;bottom:3px;right:4px;background:#fffffff0;color:#24373b;padding:2px 4px;font-size:10px" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a><div class="zoom"><button id="mapMe" aria-label="Locate me" title="Locate me">'+icon('pin')+'</button><button id="mapAerial" aria-pressed="false" aria-label="Satellite" title="Satellite">'+icon('globe')+'</button><button id="plus" aria-label="'+tr('Zoom in','Perbesar','Acercar')+'">+</button><button id="minus" aria-label="'+tr('Zoom out','Perkecil','Alejar')+'">−</button></div></div>'+
 '<div class="finder"><input id="search" type="search" aria-label="'+search+'" placeholder="'+search+'" autocomplete="off" spellcheck="false"><div class="destlist">'+
 directoryPlaces.map(p=>'<button data-place="'+p.i+'"><b class="'+(stamps.has(p.id)?'done':'')+'">'+(p.i+1)+'</b><span>'+esc(p.name)+(stamps.has(p.id)?' ✓':'')+'<small>'+esc(subtitle(p))+'</small></span></button>').join('')+
 '<div class="empty" hidden>'+tr('Try another building or street.','Coba nama gedung atau jalan lain.','Prueba con otro edificio o calle.')+'</div></div></div></div>'+
 '<div class="row mapfoot"><div class="picked" aria-live="polite"></div><div class="mapactions">'+btn('','id="way"',false)+btn(L('travel'),'id="go"')+'</div></div>','map');
 if($('#mapCityBus'))$('#mapCityBus').onclick=()=>care.pending?care.info():cityBus.open();
 if($('#mapSignal'))$('#mapSignal').onclick=()=>{if(care.pending)return care.info();transit.cancel();waypoint={id:'west-crossing',name:'West End · Old Gym',spawn:[-35.2,-472.1],door:[-35.2,-472.1],x:-35.2,z:-472.1};close()};
 $('#toCrossing').onclick=()=>{if(care.pending)return care.info();if(life.active)life.select('bridge');else{teleport(bridgeWest,true);s.pitch=-.12;s.first=true;close()}};
 $('#fromStreet').hidden=life.active;$('#go').hidden=life.active;
 $('#fromStreet').onclick=()=>{lookout('street');close()};
 $('#fromHall').onclick=()=>{if(care.pending)return care.info();if(life.active)waypoint=byId.alumni;else lookout('hall');close()};
 const list=$('.destlist'),items=all('[data-place]');
 function update(scroll=true){
  drawMap($('#bigmap'),s,stamps,trip||waypoint,true,selected,zoom,lang);
  $('#minus').disabled=zoom<=1;$('#plus').disabled=zoom>=12;
  items.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.place===selected.i));
  if(scroll){
   const current=items[selected.i],off=current.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(off<0||off+current.offsetHeight>list.clientHeight)list.scrollTop+=off-(list.clientHeight-current.offsetHeight)/2
  }
  const [east,south]=arrivalPoint(selected),meters=Math.round(hypot(east-s.x,south-s.z));
  const address=selected.artist||((selected.mapOnly||selected.survey)?subtitle(selected):spotAddress(selected));
  const photos=imagery(selected);
  $('.picked').innerHTML='<strong>'+esc(selected.name)+' · '+meters+' m</strong>'+
   (selected.survey?'':'<button id="mapGuide">'+icon('sound')+tr('Read & listen','Baca dan dengar','Leer y escuchar')+'</button>')+
   '<small>'+esc(address)+'</small><div class="mapImages">'+(photos.street?link(photos.street,(photos.year?tr('Street View reference','Referensi Street View','Referencia de Street View'):photos.exact?'Street View':tr('Nearby Street View','Street View sekitar','Street View cercano'))+' · '+surveyDate(photos.month,lang,photos.year)):'<small>'+tr('2026 Street View unconfirmed here','Street View 2026 belum terverifikasi di titik ini','Street View de 2026 sin confirmar aquí')+'</small>')+(photos.archive?link(photos.archive,tr('Street View · date unverified','Street View · tanggal belum terverifikasi','Street View · fecha sin verificar')):'')+(photos.fieldStatus==='obscured'?'<small>'+tr('The facade is obscured in this view.','Fasad terhalang dari sudut ini.','La fachada queda oculta desde este ángulo.')+'</small>':'')+(photos.alternate?link(photos.alternate,tr('Second angle','Sudut kedua','Otro ángulo')+' · '+surveyDate(photos.alternateMonth,lang,photos.alternateYear)):'')+link(photos.aerial,tr('Satellite','Satelit','Satélite'))+(photos.photo?link(photos.photo,tr('Vanderbilt photo','Foto Vanderbilt','Foto Vanderbilt')):'')+'</div>'+(selected.survey?'':renderStory(selected,lang));
  if(photos.corridor){
   const links=$('.picked .mapImages');
   const choices=[[photos.corridor.across,tr('Opposite sidewalk','Trotoar seberang','Acera de enfrente')],[photos.corridor.next,tr('Next block','Blok berikutnya','Siguiente tramo')]];
   for(const [id,label] of choices){
    if(!id)continue;
    const button=document.createElement('button');button.type='button';button.textContent=label;
    button.onclick=()=>{
     selected=directoryPlaces.find(p=>p.id===id);searchBox.value='';filter();update()
    };
    links.append(button)
   }
  }
  if($('#mapGuide'))$('#mapGuide').onclick=()=>selected.mapOnly?album(guideId(selected)):profile(selected,false,true);
  $('.picked').scrollTop=0;
  $('#way').disabled=care.pending&&selected!==clinicStop;
  $('#way').textContent=care.pending?tr('Follow to Zerfoss','Ikuti jalur ke Zerfoss','Seguir a Zerfoss'):selected===waypoint?L('unmark'):L('guide')
 }
 const searchBox=$('#search');
 function filter(){
  const query=clean(searchBox.value),words=query.split(' '),number=matchNumber(query);
  for(const el of items){
   const p=directoryPlaces[+el.dataset.place],tokens=clean([p.name,p.address||'',p.id,p.num||'',p.id==='finan-playground'?'taman bermain patio de juegos':'',campusTerms(p),residenceKeywords(p.id),...(p.survey?[]:districts[p.zone]),p.id==='wyatt'?'Peabody College':p.id==='magnolia'?'Kennedy Center':''].join(' '));
   el.hidden=number?!(buildingNumbers(p).includes(number)||p.num===number):!words.every(w=>tokens.includes(w))
  }
  const first=items.find(b=>!b.hidden);$('.empty').hidden=!!first;$('.mapfoot').hidden=!first;
  if(first&&items[selected.i]?.hidden)selected=directoryPlaces[+first.dataset.place];
  list.scrollTop=0;update(false)
 }
 $('#mapClinic').onclick=()=>{selected=clinicStop;searchBox.value='';filter();update()};
 searchBox.oninput=filter;
 searchBox.onkeydown=e=>{if(e.key==='Enter'){const b=items.find(el=>!el.hidden);if(b){selected=directoryPlaces[+b.dataset.place];update();searchBox.blur()}}};
 const canvas=$('#bigmap'),aerial=$('#mapAerial');
 canvas.repaintAerial=()=>update(false);
 $('#mapMe').ariaLabel=$('#mapMe').title=tr('Find my player','Cari pemain saya','Encontrar mi jugador');
 $('#mapMe').onclick=()=>{zoom=Math.max(zoom,4);recenterPlayerMap(canvas,s);update(false)};
 aerial.title=aerial.ariaLabel=tr('Satellite imagery','Citra satelit','Imagen satelital');
 aerial.onclick=()=>{canvas.satellite=!canvas.satellite;aerial.setAttribute('aria-pressed',canvas.satellite);update(false)};
 $('#minus').onclick=()=>{zoom=max(1,zoom>4?zoom-4:zoom-1);update(false)};
 $('#plus').onclick=()=>{zoom=min(12,zoom<4?zoom+1:zoom+4);update(false)};
 items.forEach(b=>b.onclick=()=>{selected=directoryPlaces[+b.dataset.place];update(false)});
 $('#bigmap').onclick=e=>{let p=pickMap(e);if(p){selected=p;if(items[p.i].hidden){searchBox.value='';filter()}update()}};

 $('#way').onclick=()=>{waypoint=care.pending?clinicStop:waypoint===selected?null:selected;close();if(waypoint)tip(tr('Follow the gold marker to ','Ikuti penanda emas ke ','Sigue la marca dorada hasta ')+waypoint.name,3)};
 $('#go').onclick=()=>{teleport(selected,true);close()};
 update();
}
$('#openMap').onclick=$('#minimap').onclick=gameMap;
$('#loc').onclick=()=>s.room?.carePortal?care.info():s.room?indoors.details():care.pending?care.info():life.active?life.agenda():welcome.plan();
function interact(){
 if(tour.isOn()||indoors.activate()||life.active&&!care.pending&&transit.activate())return;
 if(care.pending){care.info();return}
 if(life.active&&life.arrived()){life.activity();return}
 if(atBridge()){bridgeGuide();return}
 if(!life.active&&s.mode==='walk'&&lastGuide?.startsWith('room:')){indoors.details(lastGuide.slice(5));return}
 if(!life.active&&atOldGymGate(s.x,s.z)&&s.y<10){gateDetails();return}
 if(life.active&&s.mode==='walk'&&near&&!near.info&&life.knows(near)&&npcs.includes(near)&&canMeet(s,near)){life.talk(near);return}
 if(!life.active&&activeStop&&!guideManuallyFolded){tour.detail(activeStop);return}
 if(near?.info)profile(near,true,false)
}
$('#interact').onclick=interact;
$('#marker').onclick=()=>{if(care.pending)return s.room?.carePortal?(care.perform()||care.info()):openMap(clinicStop);if(!modal.open&&life.active&&life.arrived()&&!waypoint)life.activity()};

function tip(message,seconds=4){
 $('#tip').textContent=message;tipUntil=t+seconds;$('#tip').hidden=false;
}
function teleport(place,viaMap=false){
 narrator.reset();
 if(s.room||s.onBus||life.active&&running)return;
 flight.land();
 transit.cancel();
 greetings.reset();attention.reset();
 rental.finish();
 s.viewPreset=null;
 chosenBuilding=place.survey||mapPlaces.includes(place)?place:null;
 s.belowBridge=false;
 const gate=place===gateStart;
 s.zoom=gate&&innerWidth<innerHeight ? .68 : 1;s.cameraDistance=4.16;
 if(gate)s.first=false;
 if(place.outside)s.first=!touch();
 else s.first=false;
 // Prefer a clear approach near the chosen facade, even between neighboring halls.
 const [x,z]=place.spawn;
 activePlace=activeStop=null;folded=false;insightKey='';$('#insight').hidden=true;tipUntil=0;
 Object.assign(s,{x,z,y:0,yaw:place.yaw,face:place.yaw,pitch:gate ? -.12 : place.outside ? (place.pitch??.065) : place.feature==='admissions' ? .285 : place.i===0||place.id==='zeppos'?.17:viaMap?.11:.07,speed:0,steer:0,mode:'walk'});
 keepPlayerInBounds(s,bounds,lastValidPosition);vy=0;waypoint=viaMap||gate?null:place;near=null;lastHud=0;firstMove=false;paintUI();
}
const flight=createFlight({s,tr,life:{get active(){return life.active}},clear,refresh:paintUI,stop:()=>{transit.cancel();rental.finish();s.mode='walk';s.speed=0;vy=s.y=0}});
const shop=createPocket({s,changeMode,beforeSkate:()=>{
  transit.cancel();vy=0;crosswalk.reset();attention.reset();life.dismissGreeting();
  if(waypoint?.rental)waypoint=waypoint.resume||null
 },life:new Proxy({},{get:(_,key)=>life[key]}),lang:()=>lang,tr,show,close,notice,fx,clear,
 route:p=>{transit.cancel();waypoint=p},aim:key=>levels.aim(key),walk:()=>changeMode('walk'),repaint:paintUI});
s.walletOpen=shop.open;s.bookstoreShift=shop.bookstoreShift;
const rental=createRentals({bank:shop,
 s,tr,lang:()=>lang,get,save,show,close,notice,fx,
 mount:kind=>changeMode(kind,true),dismount:()=>changeMode('walk',true),
 guideTo:station=>{
  transit.cancel();
  if(s.mode!=='walk')changeMode('walk');
  waypoint={...station,resume:waypoint?.rental?waypoint.resume:waypoint};
 },
 clearRoute:vehicle=>{if(waypoint?.rental&&(!vehicle||waypoint.id===vehicle.id))waypoint=waypoint.resume||null}
});
// The scooter shortcut uses the player's scooter when owned. The shared
// scooter entry in Ride continues to open the rental service explicitly.
function unaffordable(mode){
 if(!life.active||life.sample||s.rentalKind||!['scooter','bike'].includes(mode))return false;
 if(mode==='scooter'&&life.state().kit?.scooter)return false;
 return shop.cents()<firstRentalCents;
}
const fareHint=()=>tr('Rental requires $1.45','Sewa membutuhkan $1,45','El alquiler cuesta $1,45');
let lastFare='';
function syncFares(){
 const signature=[life.active,life.sample,s.rentalKind,life.state()?.kit?.scooter,life.active&&shop.cents(),lang].join('/');
 if(lastFare===signature)return;
 lastFare=signature;
 for(const b of all('#modes [data-mode="scooter"],#modes [data-mode="bike"]')){
  const blocked=unaffordable(b.dataset.mode);
  b.disabled=blocked;b.title=blocked?fareHint():b.getAttribute('aria-label');
  b.classList.toggle('fareLocked',blocked);
  let price=b.querySelector('.minimumFare');
  if(blocked&&!price){price=document.createElement('span');price.className='minimumFare';price.textContent='$1.45';b.append(price)}
  if(!blocked)price?.remove();
 }
}
function selectTransport(mode){
 if(mode==='scooter'&&life.active&&!life.sample&&!rental.active&&life.state().kit?.scooter)return changeMode('personalScooter');
 return changeMode(mode)
}
function changeMode(m,paid=false){
 if(care.pending&&m!=='walk')return care.info();
 if(waypoint?.ride&&m==='walk')waypoint=null;
 narrator.stop();attention.reset();if(life.active)life.dismissGreeting();
 if(s.room&&m==='own')return;
 if(!paid&&unaffordable(m))return notice(fareHint());
 if(m==='own')return shop.rides();
 if(m==='store')return shop.store();
 if(s.room&&life.active&&['bus','wego','bike','scooter','personalScooter','car'].includes(m)){
  return notice(tr('Step outside to use campus transportation.','Keluar gedung dulu untuk menggunakan kendaraan.','Sal del edificio para usar el transporte.'))
 }
 if(m==='car'||m==='personalScooter')return shop.vehicle(m==='car'?'car':'scooter');
 if(s.room||s.onBus||tour.isOn()||s.entry||s.liftRide)return;
 if(m==='wego')return cityBus.open();
 if(!life.active&&['cartTour','busTour','bus'].includes(m))return rideCampus(m==='busTour'?'busTour':'vandy');
 if(m==='bus'&&s.rentalKind)return notice(tr('Choose Walk (1) to park before taking VandyRide.','Pilih Jalan (1) untuk parkir sebelum naik VandyRide.','Elige A pie (1) antes de tomar VandyRide.'));
 const wheels=m==='bike'||m==='scooter';
 if(wheels&&!paid&&(!life.active||life.sample)&&!s.drone&&!ridingSurface(s,s.x,s.z))return notice(tr('Start on a paved path.','Mulai dari jalur berpaving atau beraspal.','Empieza en un camino pavimentado.'));
 if(m==='air'||m==='heli'){if(!life.active)flight.start(m);return}
 if(flight.active)flight.land();
 if(m==='vandy'){
  if(life.active||s.mode==='vandy')return;
  if(!isPickupArea(s)&&!requestFits(s,npcs))return notice(tr('Walk to a clear, level spot to request the cart.','Berjalanlah ke tempat datar dan lapang untuk memanggil mobil tur.','Ve a una zona plana y despejada para pedir el carrito.'));
  if(!paid){
    show(title(tr('Simulated service','Layanan simulasi','Servicio simulado'),'Vandy Cart')+
    '<p>'+tr('Your cart will pick up your group right here. Drive with the arrows. Choose Walk to get out.','Mobil tur akan menjemput rombonganmu di sini. Gunakan panah untuk mengemudi. Pilih Jalan untuk turun.','El carrito recogerá a tu grupo aquí. Conduce con las flechas. Elige A pie para bajar.')+'</p>'+
    '<div class="row stretch">'+btn(tr('Cancel','Batal','Cancelar'),'data-close',false)+btn(icon('cart')+tr('Request cart','Panggil mobil','Pedir carrito'),'id="requestCart"')+'</div>','board21');
    $('#requestCart').onclick=()=>{close();changeMode('vandy',true)};return
  }
  return rideCampus('manual')
 }
 if(!modes.includes(m)&&m!=='vandy'&&m!=='scooter')return;
 if(wheels&&!paid&&shop.driving){if(!shop.stop())return;s.mode='walk';s.speed=0;paintUI()}
 if(wheels&&!paid&&waypoint?.bus)transit.cancel();
 if(wheels&&!paid&&life.active&&!life.sample)return rental.open(m);
 if(shop.driving&&!shop.stop())return;
 if(s.mode==='cart'||s.mode==='scooter'||s.mode==='skate'){if(s.rentalKind&&m!=='scooter')rental.finish();s.mode='walk';s.speed=0;paintUI()}
 if(m==='bus')return transit.open()
 if(m===s.mode)return;
 if(s.mode==='bike')rental.finish();
 s.mode=m;s.speed=0;vy=0;s.y=0;s.face=s.yaw;
 if(m!=='walk'){s.first=false;if(s.viewPreset){s.zoom=1;s.pitch=-.10;s.viewPreset=null}}
 if(wheels&&s.climate?.weather==='rain')notice(tr('Raincoat on · Lower speed in the rain','Jas hujan terpasang · Kecepatan berkurang saat hujan','Impermeable puesto · Menor velocidad con lluvia'));
 if(!paid)tip(m==='scooter'?tr('Scooter','Skuter','Patinete'):m==='bike'?tr('Bike','Sepeda','Bici'):L(m),1.3);
 paintUI()
}
function cameraToggle(){s.first=!s.first;s.pitch=s.first?0:safeOrbitPitch(s.pitch);s.viewPreset=null;tip(s.first?tr('First person','Sudut pandang orang pertama','Primera persona'):tr('Follow camera','Kamera pengikut','Cámara de seguimiento'),1.7)}
function cameraMenu(){
 if(s.mode!=='walk'||s.onBus||s.entry||s.drone)return cameraToggle();
 const names={back:tr('Behind','Belakang','Detrás'),left:tr('Left side','Sisi kiri','Izquierda'),front:tr('Front','Depan','Delante'),right:tr('Right side','Sisi kanan','Derecha')};
 show(title(tr('Camera angle','Sudut kamera','Ángulo de cámara'),tr('Orbit your player','Putar kamera mengelilingi pemain','Gira alrededor del jugador'))+
 '<p>'+tr('Swipe the game view to orbit freely. Pinch with two fingers or use the distance slider.','Usap area permainan untuk memutar kamera. Cubit dengan dua jari atau atur jarak kamera.','Desliza para girar. Pellizca o ajusta la distancia.')+'</p><div class="cameraChoices">'+Object.keys(angles).map(k=>'<button type="button" data-orbit="'+k+'">'+names[k]+'</button>').join('')+'</div><label class="cameraRange">'+tr('Camera distance','Jarak kamera','Distancia de cámara')+'<input id="cameraDistance" type="range" min="2.65" max="7.5" step=".25" value="'+cameraDistance(s.cameraDistance)+'"></label>'+btn(s.portrait?tr('Portrait focus: on','Fokus potret aktif','Enfoque de retrato activado'):tr('Portrait focus: off','Fokus potret nonaktif','Enfoque de retrato desactivado'),'id="portraitCamera" aria-pressed="'+String(!!s.portrait)+'"',false)+btn(tr('First person','Orang pertama','Primera persona'),'id="firstCamera"',false)+btn(tr('Keep follow camera','Tetap kamera pemain','Mantener cámara'),'id="keepCamera"'),'cameraMenu');
 $('#cameraDistance').oninput=e=>{s.cameraDistance=cameraDistance(Number(e.target.value))};
 const choose=k=>{s.first=false;s.viewPreset=null;s.zoom=1;s.yaw=s.face+angles[k];s.pitch=-.14;close()};
 all('[data-orbit]').forEach(b=>b.onclick=()=>choose(b.dataset.orbit));
 $('#portraitCamera').onclick=()=>{s.portrait=!s.portrait;s.first=false;s.viewPreset=null;close()};
 $('#firstCamera').onclick=()=>{s.first=true;s.viewPreset=null;s.pitch=0;close()};
 $('#keepCamera').onclick=()=>{s.first=false;s.viewPreset=null;s.zoom=1;s.pitch=safeOrbitPitch(s.pitch);close()};
}
$('#cam').onclick=cameraMenu;
function jump(){roomWalk?.cancel();if(s.mode==='walk'&&s.y<=.01)vy=6.4}
window.addEventListener('keydown',e=>{
 if(studioActive()||!running||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;
 if(cityBus.playing||ambulance.active||practice.active)return;
 if(safety.animating){e.preventDefault();return}
 if(autoTour.active){
  if((k==='Space'||k==='Enter')&&e.target?.closest?.('button,a'))return;
  if(!e.repeat&&autoTour.key(k))e.preventDefault();
  return
 }
 if(s.entry||s.liftRide){e.preventDefault();return}
 if(modal.open){if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(['KeyP','KeyM','KeyH'].includes(k)&&!e.repeat)close();return}
 if(s.onBus){if(['Digit1','Digit2','Digit3','KeyM','KeyE','KeyC','Escape','KeyP'].includes(k)){e.preventDefault();if(!e.repeat)transit.key(k)}return}
 if(!e.repeat&&k==='KeyG'&&s.room?.id==='rec'){e.preventDefault();rec.open();return}
 if(!e.repeat&&k==='KeyL'&&['bike','scooter','skate'].includes(s.mode)){e.preventDefault();safety.toggle();return}
 if(!e.repeat&&crosswalk.key(k)){e.preventDefault();return}
 if(!e.repeat&&!s.room){
  if(!life.active&&!tour.isOn()&&(k==='KeyB'||k==='Digit5')){e.preventDefault();changeMode(k==='KeyB'?'busTour':'vandy');return}
  if(k==='Digit6'&&!tour.isOn()){e.preventDefault();selectTransport('scooter');return}
  if(k==='Digit5'&&life.active){changeMode('own');return}
  if(!life.active&&(k==='KeyV'||k==='KeyD'&&!tour.isOn())){if(tour.isOn())tour.exit();changeMode(k==='KeyV'?'heli':'air');return}
  if(flight.active&&k==='Escape'){flight.land();return}
  if(flight.active&&['Equal','Minus'].includes(k)){e.preventDefault();keys.add(k);return}
 }
 if(k==='KeyO'&&!e.repeat&&!tour.isOn()){e.preventDefault();$('#online').click();return}
 if(k==='KeyR'&&!e.repeat&&['bike','scooter'].includes(s.mode)){fx('bell');return}
 if(k==='Digit4'&&life.active&&!e.repeat&&!tour.isOn()){pass.open();return}
 if(tour.isOn()&&!e.repeat&&tour.hotkey(k)){e.preventDefault();return}
 if(k==='KeyB'&&life.active&&!life.sample&&!tour.isOn()&&!e.repeat){care.pending?care.info():life.phone.open();return}
 if(k==='KeyF'&&s.partner&&s.coop&&hypot(s.x-s.partner.x,s.z-s.partner.z)<4&&!e.repeat){
   s.partner.cheerUntil=t+3;s.waveUntil=t+2;life.cheer();return;
 }
 if(k==='KeyJ'&&life.active&&!tour.isOn()&&!e.repeat){care.pending?care.info():life.agenda();return}
 if(k==='Tab'||k==='Enter')return;
 if(k==='Space'&&document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return;
 if(!((s.coop&&['KeyW','KeyA','KeyS','KeyD'].includes(k)))&&!['ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Digit1','Digit2','Digit3','KeyE','KeyM','KeyC','KeyH','KeyP','Escape'].includes(k))return;
 e.preventDefault();
 if(e.repeat||keys.has(k))return;
 if(k in arrowLabels){if(!manualInput())return;advance();if(!manualInput())return}
 keys.add(k);
 if(k in arrowLabels)highlightArrows();
 if(k==='KeyH')help();if(k==='KeyP'||k==='Escape')pause();if(k==='KeyM')gameMap();if(k==='KeyE')interact();if(k==='KeyC')cameraToggle();
 if(k.startsWith('Digit'))changeMode(modes[Number(k.at(-1))-1]);if(k==='Space')jump()
});
window.addEventListener('keyup',e=>{
 const isArrow=e.code in arrowLabels;
 if(isArrow&&keys.has(e.code)&&manualInput())advance();
 keys.delete(e.code);
 if(isArrow)highlightArrows();
});
window.addEventListener('blur',()=>{clear();last=performance.now()});window.addEventListener('pagehide',clear);
function restoreAudio(){
 if(!document.hidden&&sound&&ac){audioOn();narrator.restore()}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){narrator.suspend();stopSpeech();chatter.reset();life.dismissGreeting();campusSound.silent()}else restoreAudio();
 attention.reset();clear();last=performance.now()
});
window.addEventListener('pageshow',restoreAudio);
const manualInput=()=>running&&!recovering&&!studioActive()&&!document.hidden&&!modal.open&&!s.incident&&!s.entry&&!s.liftRide&&!s.onBus&&!autoTour.active&&!cityBus.playing&&!ambulance.active&&!safety.animating;
function pointer(canvas){
 canvas.onwheel=e=>{if(tour.isOn()&&!modal.open){s.zoom=min(2.2,max(.75,s.zoom*Math.exp(-e.deltaY*.001)));e.preventDefault()}};
 canvas.onpointerdown=e=>{
  if(!manualInput()||e.button!==0)return;
  if(e.pointerType==='touch'){
   e.preventDefault();if(viewFingers.size>=2||pan&&s.first)return;viewFingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pan&&viewFingers.size===2&&!s.first){const [a,b]=viewFingers.values();pinch={span:hypot(a.x-b.x,a.y-b.y),dist:cameraDistance(s.cameraDistance)};try{canvas.setPointerCapture(e.pointerId)}catch{}return}
  }
  if(pan)return;
  roomWalk.cancel();tour.turn();
  canvas.focus({preventScroll:true});pan={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}
 };
 canvas.onpointermove=e=>{
  if(!manualInput()){if(pan?.id===e.pointerId||viewFingers.has(e.pointerId))clear();return}
  if(viewFingers.has(e.pointerId))viewFingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&viewFingers.size===2){const [a,b]=viewFingers.values();const span=hypot(a.x-b.x,a.y-b.y);if(span>8)s.cameraDistance=cameraDistance(pinch.dist*pinch.span/span);return}
  if(!pan||pan.id!==e.pointerId)return;
  const scale=e.pointerType==='touch'?.006:.004;
  const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(!Number.isFinite(dx+dy))return;
  s.yaw=atan2(sin(s.yaw+dx*scale),cos(s.yaw+dx*scale));
  const p=s.pitch-dy*scale;s.pitch=s.first?min(1.31,max(-1.36,p)):safeOrbitPitch(p);pan.x=e.clientX;pan.y=e.clientY
 };
 function endView(e){
  if(!viewFingers.has(e.pointerId)&&pan?.id!==e.pointerId)return false;
  const wasPinch=!!pinch;viewFingers.delete(e.pointerId);
  if(wasPinch){pinch=null;const [remaining]=viewFingers.entries();pan=remaining?{id:remaining[0],x:remaining[1].x,y:remaining[1].y,startX:remaining[1].x,startY:remaining[1].y,gesture:true}:null;return true}
  if(pan?.id===e.pointerId)pan=null;return false
 }
 canvas.onpointerup=e=>{
  const active=pan;if(endView(e))return;
  if(!manualInput()||!life.active||care.pending||s.mode!=='walk'||s.drone||!active||active.gesture||active.id!==e.pointerId||tour.isOn()||e.button!==0||stick?.held||held.size||keys.size||hypot(e.clientX-active.startX,e.clientY-active.startY)>7)return;
  if(!s.room&&!life.sample&&rental.pick(engine,e.clientX,e.clientY))return;
  const p=npcs.filter(p=>life.knows(p)&&canMeet(s,p)).map(p=>{
   const foot=engine.project(p.x,0,p.z),head=engine.project(p.x,1.96,p.z);
   if(!foot||!head)return;
   const w=max(24,Math.abs(foot.y-head.y)*.18),miss=Math.abs((foot.x+head.x)*.5-e.clientX);
   if(e.clientY>=head.y-8&&e.clientY<=foot.y+10&&miss<=w)return {p,miss}
  }).filter(Boolean).sort((a,b)=>a.miss-b.miss)[0]?.p;
  if(p?.host)life.activity();else if(p)life.talk(p)
 };
 const release=e=>endView(e);
 canvas.onpointercancel=canvas.onlostpointercapture=release;
}
// Track each finger independently so turning and moving can be combined.
function heldArrowAt(x,y,previous){
 const target=document.elementFromPoint(x,y)?.closest('[data-arrow]')?.dataset.arrow;
 // Retain the held arrow in the small gap between buttons.
 return dpadAt(target,x,y,directionPad.getBoundingClientRect())
}
function moveArrow(e){
 if(!held.has(e.pointerId))return;
 if(!manualInput()){held.delete(e.pointerId);highlightArrows();return}
 const next=heldArrowAt(e.clientX,e.clientY,held.get(e.pointerId));
 if(held.get(e.pointerId)!==next){advance();if(!manualInput()||!held.has(e.pointerId)){held.delete(e.pointerId);highlightArrows();return}held.set(e.pointerId,next);highlightArrows()}
}
function endArrow(e,commit=false){if(!held.has(e.pointerId))return;if(commit&&manualInput())advance();held.delete(e.pointerId);highlightArrows()}
for(const b of arrows){
 b.onpointerdown=e=>{
  if(!manualInput()||e.button!==0)return;
  e.preventDefault();tour.turn();advance();if(!manualInput())return;
  try{b.setPointerCapture(e.pointerId)}catch{}held.set(e.pointerId,b.dataset.arrow);highlightArrows();
 };
 b.onpointermove=moveArrow;
 b.onpointerup=e=>endArrow(e,true);b.onpointercancel=b.onlostpointercapture=e=>endArrow(e);
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{
  if(e.detail!==0||!manualInput())return;
  advance();if(!manualInput())return;
  const id=Symbol();held.set(id,b.dataset.arrow);highlightArrows();
  setTimeout(()=>{if(held.has(id)){if(manualInput())advance();held.delete(id);highlightArrows()}},140);
 };
}
directionPad.onpointerdown=e=>{
 if(e.target.closest('[data-arrow]')||!manualInput()||e.button!==0)return;
 e.preventDefault();tour.turn();advance();if(!manualInput())return;
 try{directionPad.setPointerCapture(e.pointerId)}catch{}held.set(e.pointerId,heldArrowAt(e.clientX,e.clientY,''));highlightArrows()
};
directionPad.onpointermove=moveArrow;directionPad.onpointerup=e=>endArrow(e,true);directionPad.onpointercancel=directionPad.onlostpointercapture=e=>endArrow(e);
window.addEventListener('pointerup',e=>endArrow(e,true),true);window.addEventListener('pointercancel',e=>endArrow(e),true);
window.addEventListener('pointerup',e=>{const canvas=$('#world');if(e.target!==canvas&&!canvas.hasPointerCapture?.(e.pointerId))canvas.onpointercancel?.(e)},true);
window.addEventListener('pointercancel',e=>$('#world').onpointercancel?.(e),true);
window.addEventListener('pointermove',e=>{if(held.has(e.pointerId)&&![...arrows,directionPad].some(b=>b.hasPointerCapture?.(e.pointerId))&&!e.target?.closest?.('[data-arrow]'))moveArrow(e)});
stick=makeStick($('#stick'),{admit:manualInput,advance,turn:()=>tour.turn()});
$('#jump').onpointerdown=e=>{if(e.button===0&&manualInput()){e.preventDefault();jump()}};
$('#jump').onclick=e=>{if(e.detail===0&&manualInput())jump()};
const key=k=>Number(keys.has(k)||(held.size>0&&[...held.values()].includes(k)));
import {newStroke,advanceStroke} from './skateboardLocomotion.js';
let boardStroke=null;
let gait=0;
function step(dt){
 if(stick.held&&!manualInput())stick.reset();
 if(life.active&&!tour.isOn()&&!s.room&&!care.pending)transit.tick(dt);
 if(s.onBus)return;
 tour.tick(dt);
 const control=stick.held?stick:held.size?dpadVector(held.values()):null;
 const freeStick=!!control&&s.mode==='walk'&&!s.drone&&!flight.active;
 const throttle=control?control.y:key('ArrowUp')-key('ArrowDown');
 const skateboard=s.mode==='skate'?skateDrive(s,dt,throttle,key('ShiftLeft')||key('ShiftRight')):null;
 if(skateboard){
  boardStroke??=newStroke();
  s.skatePhase=advanceStroke(boardStroke,dt,s.speed,skateboard.pushing,s.skateBlocked);
 }else{boardStroke=null;s.skatePhase=0}
 s.skateBlocked=false;
 const fw=skateboard?.throttle??throttle,side=control?(freeStick?0:control.x):key('ArrowRight')-key('ArrowLeft');
 const strafe=freeStick?control.x:0;
 if(roomWalk.active){
  if(fw||side||strafe)roomWalk.cancel();
  else if(roomWalk.advance(dt)){
   vy=0;gait+=dt*s.speed;if(gait>1.58){gait=0;fx('step')}
   return
  }
 }
 if(flight.active){flight.move(dt,fw,side,key('Equal')-key('Minus'));return}
 if(s.drone){tour.fly(dt,fw,side);return}
 const vehicleX=s.x,vehicleZ=s.z;
 if(shop.steer(dt,fw,npcs)){safety.afterStep(dt,side,vehicleX,vehicleZ);return}
 if(s.mode==='vandy'){steerCart(s,dt,fw,side,npcs);safety.afterStep(dt,side,vehicleX,vehicleZ);return}
 s.yaw+=side*dt*1.83;
 const len=hypot(fw,strafe),factor=(key('ShiftLeft')||key('ShiftRight'))?1.85:1;
 const rolling=s.mode==='bike'||s.mode==='scooter'||s.mode==='skate';
 const baseSpeed=skateboard?skateboard.max:rolling?(s.mode==='bike'?7.4*(s.familyPace??1):5.5)*(s.climate.weather==='rain'?.7:1):3.9*factor;
 const v=safety.velocity(baseSpeed,dt,npcs,fw);
 const dx=(fw*sin(s.yaw)+strafe*cos(s.yaw))*v*dt,dz=(-fw*cos(s.yaw)+strafe*sin(s.yaw))*v*dt;
 const oldX=s.x,oldZ=s.z;
 if(len<=.01)crosswalk.rest();
 if(len>.01){
  if(!firstMove){
   firstMove=true;tipUntil=min(t+1,tipUntil);
   if(s.viewPreset){s.zoom=1;s.pitch=Math.min(.065,s.pitch);s.viewPreset=null}
  }
  const parts=max(1,Math.ceil(hypot(dx,dz)/.28)),r=.42;
  const host=life.active&&!tour.isOn()&&!life.checkpoint()&&life.partner();
  const contact=(x,z)=>{
   const blocked=p=>hypot(x-p.x,z-p.z)<r+.34&&hypot(x-p.x,z-p.z)<hypot(s.x-p.x,s.z-p.z);
   return (!s.room&&floorOf(s)<1&&(trafficBlocked(x,z,r)||cityBusBlocks(s,x,z,r)))||(host&&blocked(host))||s.room?.readers.some(blocked)||npcs.some(p=>p.departing&&blocked(p))
  };
  for(let j=0;j<parts;j++){
   let x=s.x+dx/parts,z=s.z+dz/parts;
   if(rolling){
    const ok=rollingStep(s,dx/parts,dz/parts,npcs,
     (x,z)=>!contact(x,z)&&moveAllowed(s,x,z,r),(x,z)=>shop.permit(x,z,npcs),
     ()=>notice(tr('This surface is not safe for this ride. Use a paved path or choose Walk (1).','Permukaan ini tidak aman untuk kendaraan ini. Gunakan jalur yang tersedia atau pilih Jalan (1).','Esta superficie no es segura para este vehículo. Usa un camino pavimentado o elige A pie (1).')),
     person=>{safety.pedestrian(true);reaction({s,person,tr,show,btn,title,link,game:life.active,violationCount:life.active&&!life.sample?life.state().safetyCount:null,get,save,dismount:()=>changeMode('walk',true),audible:sound})},
     (x,z)=>safety.test(x,z,false),()=>safety.grass());
    if(!ok)break;
    continue
   }
   if(!crosswalk.allow(x,z,dt/parts))break;
   if(safety.test(x,z,crosswalk.protected))break;
   const hit=encounter(s,x,z,npcs);
   if(hit){
    if(life.active&&!tour.isOn())walkReaction({s,person:hit,tr,show,close,btn,title,get,save,audible:sound,now:t,notice,onBump:()=>safety.pedestrian(false)});
    break
   }
   if(!contact(x,z)&&moveAllowed(s,x,z,r)){s.x=x;s.z=z;continue}
   if(!contact(x,s.z)&&moveAllowed(s,x,s.z,r))s.x=x;
   if(!contact(s.x,z)&&moveAllowed(s,s.x,z,r))s.z=z
  }
 }
 if(s.incident)return;
 s.speed=hypot(s.x-oldX,s.z-oldZ)/max(dt,.0001);s.steer=side;
 safety.afterStep(dt,side,oldX,oldZ);
 if(s.incident)return;
 const target=s.yaw+(freeStick&&len>.01?atan2(strafe,fw):fw<0&&s.mode==='walk'?PI:0);
 if(s.mode!=='walk'||len>.01||side)s.face+=atan2(sin(target-s.face),cos(target-s.face))*min(1,dt*16);
 vy-=dt*17;s.y+=vy*dt;if(s.y<0){vy=0;s.y=0}
 if((fw!==0||strafe!==0)&&!modal.open&&(!care.pending||s.room))indoors.approach(fw,tour.isOn(),strafe);
 if(s.mode==='walk'&&s.y===0&&s.speed>.1){gait+=dt*s.speed;if(gait>1.58){gait=0;fx('step')}}
}
const cartStop=createCartStop(s,tr,()=>rideCampus('vandy'));
const crosswalk=createCrosswalk({s,tr,notice,student:()=>life.active&&!life.sample,unsafe:()=>safety.crossing(),now:()=>t,active:()=>running&&!tour.isOn()&&!autoTour.active&&!flight.active});
const placeMarker=markerLayout();
function hud(){
 safety.hud();
 if(s.incident)return;
 crosswalk.update();
 if(autoTour.active)return;
 cartStop.label(engine);
 if(s.entry||s.liftRide||flight.active)return;
 levels.hud();dorms.hud(life.dormDestination()?null:s.room?.dormKey,s);
 const play=$('#recPlay');
 play.hidden=s.room?.id!=='rec'||!!s.entry;
 if(!play.hidden){
  $('#shopBtn').hidden=true;
  const text=tr('Play sports','Olahraga','Deportes');
  if(play.textContent!==text)play.textContent=text
 }
 if(s.onBus){transit.paint();updateRideMini($('#game'),s,lang);return}
 if(tour.isOn()){guide({s,active:false});tour.walk();if(tour.isOn())return}
 peers.paint(engine,t);
 const quest=care.goal()||(life.active&&!care.pending?life.checkpoint()||life.partner():null);
 if(s.room){
  const walk=$('#roomWalk24');
  const assigned=dormWalkGoal();
  const phrase=roomWalk.active?tr('Stop','Berhenti','Parar'):assigned?assigned.label:s.room.level?tr('Walk to lift','Jalan ke lift','Ir al ascensor'):tr('Walk to exit','Jalan ke pintu keluar','Ir a la salida');
  if(walk.textContent!==phrase)walk.textContent=phrase;
  walk.setAttribute('aria-pressed',String(roomWalk.active));
  indoors.hud(engine,t,roomWalk.active?null:quest);care.hud();
  const r=s.room;
  if(!life.active&&!modal.open){
   const key='inside:'+r.id+':'+(r.level||0);
   buildingCard(key,r.id,r.name,levels.name(r));
   narrator.near(insideGuide[r.id]?key:null,()=>r.dormKey?dorms.spoken(r.dormKey):r.name+'. '+levels.name(r)+'. '+(insideGuide[r.id]?.facts[lang]||''),t,{engaged:listeningStill()&&!folded&&!guideManuallyFolded})
  }
  return
 }
 paintClimate();const nearbyRoom=nearby();viewBar();
 const {place,d}=closest(s.x,s.z);
 const atGate=!chosenBuilding?.mapOnly&&s.y<10&&atOldGymGate(s.x,s.z);
 tour.update(s.stopLabel||atBridge()?null:activePlace||(s.y<18&&d<65?place:null),activeStop,!!activePlace||!!s.stopLabel||atBridge());
 const p2=s.coop&&s.partner?engine.project(s.partner.x,2.16,s.partner.z):null;
 $('#partnerBadge').hidden=!p2;
 if(p2){
  $('#partnerBadge').textContent=s.partner.cheerUntil>t?tr('You got this!','Semangat!','¡Tú puedes!'):'P2';
  $('#partnerBadge').style.left=p2.x+'px';$('#partnerBadge').style.top=p2.y+'px';
 }
 let target=waypoint||quest||(s.y<18&&!atGate&&!activeStop&&!activePlace&&d<48?place:null),marker=$('#marker');
 const chosen=waypoint&&!waypoint.bus&&building(roomKey(waypoint));
 const dest=arrivalPoint(waypoint)||quest?.spot,trail=guide({s,engine,lang,target:waypoint||quest,point:dest,active:!!dest&&!tour.isOn()&&(!life.arrived()||!!waypoint),t});
 trip=dest?{distanceInHud:true,door:dest,trail,name:waypoint?.name||(life.active?life.destination():''),id:waypoint?.id||(life.active?life.current()?.id:''),meters:remaining()}:null;life.hud(!waypoint?remaining():null,waypoint?.name);care.hud(trip?.meters);
 if(t-lastHud>(touch()?.13:.095)||lastHud===0){
  if(life.active)syncFares();
  updateAudioGate();
  const groundArea=nursingArea(s.x,s.z);
  const nursingName=groundArea==='steps'?tr('Library–Nursing steps','Tangga Library–Nursing','Escaleras Library–Nursing'):
   groundArea==='courtyard'?tr('Godchaux courtyard','Pelataran Godchaux','Patio Godchaux'):null;
  $('#area').textContent=s.stopLabel||byId[viewCoordinates[s.viewPreset]?.id]?.name|| (s.viewPreset==='street'?'21st Ave S · Edgehill Ave':s.viewPreset==='hall'||s.viewPreset==='side'||s.viewPreset==='terrace'?'Alumni Hall':nursingName|| (nearBridge(s.x,s.z,5)?bridgeEast.names[lang]:atGate?gateStart.names[lang]:activeStop?activeStop.name:activePlace?placeName(activePlace):d<60?placeName(place):cityLabel(s.x,s.z)||tr('Vanderbilt campus','Kampus Vanderbilt','Campus de Vanderbilt')));
  $('#passport').textContent=progressText();
  drawMap($('#mini'),s,stamps,trip,false,null,1,lang);
  lastHud=t;
 }
 if(target){
  marker.classList.toggle('taskPin',target===quest);
  marker.classList.toggle('closeEnough',target===quest&&life.arrived());
  const [x,z]=target===quest?[quest.x,quest.z]:chosen?dest:target.door,r=hypot(x-s.x,z-s.z),pt=engine.project(x,target===quest?2.28:3.55,z);
  let px=pt?.x,py=pt?.y;
  if(!pt){
   let diff=atan2(x-s.x,s.z-z)-s.yaw;
   px=sin(diff)>0?innerWidth-25:25;py=innerHeight*.52
  }
  marker.querySelector('span').textContent=target===quest?(quest.via||r<12?quest.name:life.destination()):placeName(target)+(dest?'':' · '+Math.round(r)+' m');
  marker.hidden=target===quest?false:(!waypoint&&!pt)||r<5;
  if(!marker.hidden)placeMarker(marker,px,py)
 }else marker.hidden=true;
 const person=life.active&&!care.pending&&!tour.isOn()&&s.mode==='walk'&&s.y<.4&&npcs.filter(p=>!p.host&&life.knows(p)&&canMeet(s,p)).sort((a,b)=>hypot(a.x-s.x,a.z-s.z)-hypot(b.x-s.x,b.z-s.z))[0];
 const extra=life.active&&!care.pending&&s.mode==='walk'&&s.y<.6&&nearbyPoint(s.x,s.z);
 let next=person||(extra?.community?extra:activePlace)||null;
 if(near!==next||!$('#interact').innerHTML||$('#interact').lang!==document.documentElement.lang){
  near=next;$('#interact').lang=document.documentElement.lang;
  if(near)$('#interact').innerHTML=near.community?icon('sound')+tr('Read & listen','Baca dan dengar','Leer y escuchar'):(near.info?'<kbd>E</kbd>':'')+L(near.info?'interact':'talk')+' '+near.name;
 }
  indoors.hud(engine,t,quest,waypoint,nearbyRoom);if(life.active)transit.paint();
 $('#interact').hidden=!!$('#walkGreeting:not([hidden])')||!$('#doorAction').hidden||!near||!!near.info&&!(life.active&&near.community)||care.pending||(life.active&&life.arrived());$('#tip').hidden=!$('#doorAction').hidden||life.active||!!activeStop||!!near||t>=tipUntil
}
// Advance to the input event time so brief arrow taps work even between slow frames.
function advance(){
 if(!running||modal.open||document.hidden||cityBus.playing)return;
 if(safety.animating){
  const now=performance.now(),elapsed=min(.1,max(0,(now-last)/1000));t+=elapsed;last=now;
  safety.animate(elapsed);return
 }
 if(!tour.isOn()&&care.update())return;
 if(safety.incoming())return;

 // The original selection is valid until the visitor chooses another destination.
 if(waypoint?.ride&&!life.active&&!tour.isOn()&&!s.room&&!s.entry&&!s.liftRide&&!s.drone&&
    !s.onBus&&!autoTour.active&&s.y<=.05&&['walk','bike'].includes(s.mode)&&isPickupArea(s)){
  rideCampus(waypoint.ride);return
 }
 const now=performance.now(),dt=movementDelta((now-last)/1000,touch());last=now;
 if(!dt)return;
 if(autoTour.active){
  const span=Math.min(.5,dt),n=Math.ceil(span/.03);
  for(let i=0;i<n&&autoTour.active;i++){t+=span/n;autoTour.tick(span/n);populate(span/n)}
  return
 }
 if(s.liftRide){t+=Math.min(dt,.18);levels.tick(dt);return}
 if(s.entry){
  const elapsed=frameStep(dt);t+=elapsed;if(life.active&&!tour.isOn())greetIndoors(s,life.partner(),elapsed);indoors.tick(elapsed);return
 }
 t+=dt;const slices=max(1,Math.ceil(dt/.025));for(let j=0;j<slices&&!s.entry&&!s.incident&&!modal.open;j++)step(dt/slices);
 if(s.incident){chatter.reset();return}
 if(s.entry){chatter.reset();narrator.stop();attention.reset();life.dismissGreeting();return}
 if(s.onBus){chatter.reset();crowd.update(s,t,dt);npcs=crowd.people;return}
 if(!s.room&&life.active&&!care.pending&&!life.sample&&!tour.isOn())rental.tick(dt);
 if(life.active&&!tour.isOn())life.step(dt,t);
 s.climate=life.active?life.clock():climate.read();populate(dt);
 if(life.active&&!care.locked&&!tour.isOn()&&!modal.open&&!s.drone&&s.mode==='walk'){
  const stop=life.checkpoint(),host=stop?null:life.partner(),friends=npcs.filter(life.knows);
  const next=!waypoint?.bus&&greetings.find(s,care.pending?null:host,friends,t,firstMove,waypoint);
  life.passing(next?.host?null:next,friends,t,firstMove,waypoint,next?.host?[]:npcs);
  const resident=stop?.dormObject?life.partner():null;
  // Campus ambience stays non-verbal. Spoken chatter belongs to an active
  // dorm scene, an explicit greeting, or a mission interaction.
  chatter.tick(npcs,t,!!resident&&!!s.room&&listeningStill()&&!next&&!s.injured&&!s.incident&&!s.onBus&&!s.entry&&!$('#walkGreeting:not([hidden])'),resident);
  if(!care.pending&&!life.checkpoint()?.dormObject&&(s.room?next?.indoorReady&&!s.steer&&!pan:attention.ready(next,s.speed,t,firstMove,s.steer||pan))&&life.arrived()){greetings.record(next,t);life.activity()}
 }else{attention.reset();chatter.reset()}
}
function tick(){
 if(!running||recovering)return;
 if(studioActive()){campusSound.silent();last=performance.now();frame=requestAnimationFrame(tick);return}
 if(practice.active){
  const now=performance.now(),dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;
  if(!document.hidden){t+=dt;practice.tick(dt,engine,t)}
  frame=requestAnimationFrame(tick);return
 }
 if(ambulance.active){
  const now=performance.now();
  if(mobileRescue&&now-last<1000/30-1){frame=requestAnimationFrame(tick);return}
  const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;
  campusSound.silent();
  if(!document.hidden){try{
   const elapsed=dt*ambulance.rate;t+=elapsed;
   if(life.active)transit.tick(elapsed);
   if(ambulance.roadFocus){crowd.update({...s,...ambulance.roadFocus},t,elapsed);npcs=crowd.people}
   ambulance.tick(dt,engine,t,safety.actor?[...npcs,safety.actor]:npcs);
  }catch(err){console.error(err);recover();return}}
  frame=requestAnimationFrame(tick);return
 }
 if(!modal.open&&!tour.isOn()&&!care.pending&&cityBus.resume()){
  const now=performance.now(),dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;
  campusSound.silent();if(!document.hidden)cityBus.tick(dt);
  frame=requestAnimationFrame(tick);return
 }
 campusSound.update(s,npcs,sound&&!document.hidden&&!modal.open,autoTour.speaking||narrator.isPlaying());
 if(!modal.open&&!document.hidden){
  cartStop.update(!life.active&&!tour.isOn()&&!autoTour.active);
  try{
   advance();
   if(!keepPlayerInBounds(s,bounds,lastValidPosition)){vy=0;clear()}
   const now=performance.now();
   // Rendering is capped on lightweight devices; input/physics still update.
   const frameInterval=soft||q===0||touch()||navigator.deviceMemory<=4?30:12;
   if(!modal.open&&(!firstRendered||now-lastRender>=frameInterval)){
    lastRender=now;engine.render(crosswalk.view(),peers.cast(safety.actor?[...npcs,safety.actor]:npcs,t),t,s.climate.period);if(engine.ready&&!engine.ready())throw Error('No WebGL frame drawn');hud();rendered();
   }
  }catch(err){console.error(err);recover();return}
 }else if(modal.open&&s.incident&&!document.hidden){
  const now=performance.now();
  if(now-last>80){
   t+=min(.12,(now-last)/1000);last=now;
   try{engine.render(s,safety.actor?[...npcs,safety.actor]:npcs,t,s.climate.period)}catch(err){console.error(err);close();recover();return}
  }
 }else if(modal.open&&s.readerDirty&&!document.hidden){
  s.readerDirty=false;
  try{engine.render(s,npcs,t,s.climate.period)}catch(err){console.error(err);close();recover();return}
 }else if(modal.open&&s.meeting&&!document.hidden){
  const now=performance.now();
  if(now-last>38){
   t+=min(.12,(now-last)/1000);last=now;
   // A mission can change in the agenda while the walking loop is paused.
   // Place the live speaker last so the old host or a roaming copy never replaces them.
   const scene=s.meeting, speaker=scene.person;
   if(!scene.cast)scene.cast=[...npcs.filter(p=>p.variant!==speaker.variant&&!p.host),speaker];
   try{engine.render(s,scene.cast,t,s.climate.period);conversation.labels(engine)}catch(err){console.error(err);close();recover();return}
  }
 }
 frame=requestAnimationFrame(tick)
}
function renewCanvas(){
 let old=$('#world'),fresh=old.cloneNode(false);old.replaceWith(fresh);return fresh
}
const obstacleCount=obstacles.length;
async function lite(){
 obstacles.splice(obstacleCount);const {software}=await import('./software.js');
 soft=true;return software(renewCanvas(),0,mobileRescue)
}
function bindContextLoss(canvas){canvas.onwebglcontextlost=e=>{e.preventDefault();if(running&&firstRendered)recover()}}
function verifyFrame(){engine.render(crosswalk.view(),[],t,s.climate.period);if(engine.ready&&!engine.ready())throw Error('No verified frame drawn');rendered()}
function openGpu(canvas){return compatibility?null:canvas.getContext('webgl2',{antialias:false,powerPreference:q===0?'low-power':'high-performance',alpha:false})}
async function recover(){
 if(!running||recovering)return;recovering=true;cancelAnimationFrame(frame);clear();
 try{
  if(s.room||s.entry||s.liftRide)engine?.releaseRoom?.();
  if(soft){returnHome();show(title('Vanderbilt Simulator',tr('Reload campus','Muat ulang kampus','Volver a cargar el campus'))+btn(tr('Try again','Coba lagi','Reintentar')));return}
  const old=$('#world');old.onwebglcontextlost=null;
  try{engine?.dispose?.()}catch(e){console.warn('Renderer cleanup',e)}
  engine=null;
  if(q>0&&!highRecoveryUsed){
   highRecoveryUsed=true;$('#loading').hidden=false;await loadStep(32);
   const fresh=renewCanvas(),gl=openGpu(fresh);
   if(gl&&!softwareGpu(gl)){
    try{bindContextLoss(fresh);const {build}=await import('./world.js');engine=await build(fresh,q,gl,s.avatar,loadStep);soft=false;engine.resize();pointer(fresh);verifyFrame();await loadStep(100)}catch(err){console.warn('High recovery interrupted',err);try{engine?.dispose?.();gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}engine=null}
   }
   $('#loading').hidden=true;
  }
  if(!engine){engine=await lite();engine.resize();pointer($('#world'));verifyFrame();notice(tr('Graphics memory was interrupted; compatibility mode is active. Your progress is retained.','Memori grafis terputus; mode kompatibilitas aktif. Progres tetap tersimpan.','Se interrumpió la memoria gráfica; modo compatible activo. Tu progreso se conserva.'))}
  last=performance.now();keepPlayerInBounds(s,bounds,lastValidPosition);
  if(running)frame=requestAnimationFrame(tick)
 }catch(e){console.error(e);try{engine?.dispose?.()}catch{}engine=null;returnHome();show(title('Vanderbilt Simulator',tr('Reload campus','Muat ulang kampus','Volver a cargar el campus'))+btn(tr('Try again','Coba lagi','Reintentar')))}
 finally{recovering=false;$('#loading').hidden=true}
}
async function start(loadingLabel='',firstPlace=gateStart){
 if(busy||running||modal.open)return;
 startAt=-1;opened21.clear();restTime=0;focusSince='';
 family.apply(life.active?'game':'tour');
 s.fleet=life.active?transit.fleet:[];
 busy=true;firstRendered=false;highRecoveryUsed=false;lastRender=0;save('starting',String(Date.now()));if(!touch()){warmLibrary();if(life.active)warmVoices();else narrator.prime()}audioOn();if(life.active&&sound&&!touch()){for(const gender of ['female','male'])prime({lang,gender,text:campusLines.hello[lang]})}welcome.paint();$('#loadingName').textContent=loadingLabel||(firstPlace===gateStart?gateStart.names[lang]:placeName(firstPlace));$('#loading').hidden=false;await loadStep(10);
 try{
  if(!engine||qualityUsed!==q||(soft&&q>0&&!compatibility)){
    if(engine){engine.dispose?.();renewCanvas();obstacles.splice(obstacleCount)}
    let canvas=$('#world');
    try{
     const gl=openGpu(canvas);
     await loadStep(30);
     if(!gl||softwareGpu(gl)){gl?.getExtension('WEBGL_lose_context')?.loseContext();await loadStep(55);engine=await lite()}
     else{
      bindContextLoss(canvas);const {build}=await import('./world.js');await loadStep(55);engine=await build(canvas,q,gl,s.avatar,loadStep);soft=false;
     }
    }catch(e){console.error(e);try{engine?.dispose?.();canvas.onwebglcontextlost=null;canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}engine=await lite()}
    qualityUsed=q;
  }
  await loadStep(90);pointer($('#world'));game.hidden=false;home.hidden=true;s.first=false;t=lastHud=0;clear();teleport(firstPlace,firstPlace!==gateStart);engine.resize();
  await loadStep(94);
  try{verifyFrame()}catch(err){
   if(soft)throw err;
   console.warn('WebGL first frame unavailable',err);
   const release=()=>{
    const canvas=$('#world');canvas.onwebglcontextlost=null;
    try{engine?.dispose?.()}catch{}
    try{canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
    obstacles.splice(obstacleCount);engine=null;
   };
   release();
   if(q>0&&!compatibility){
    highRecoveryUsed=true;
    try{
     const fresh=renewCanvas(),gl=openGpu(fresh);
     if(gl&&!softwareGpu(gl)){
      bindContextLoss(fresh);const {build}=await import('./world.js');
      engine=await build(fresh,q,gl,s.avatar,loadStep);pointer(fresh);engine.resize();verifyFrame();
     }else gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }catch(retryError){console.warn('WebGL retry unavailable',retryError);release()}
   }
   if(!engine){
    engine=await lite();pointer($('#world'));engine.resize();verifyFrame();
   }
  }
  running=true;$('#world').focus();
  if(!life.active&&touch())tip(tr('Drag the left stick to move. Swipe to look around.','Geser joystick kiri untuk berjalan. Usap layar untuk melihat sekitar.','Mueve el mando izquierdo para caminar. Desliza para mirar.'),5);else if(!life.active)tip(tr('↑ ↓ Move  ·  ← → Turn','↑ ↓ Maju/mundur  ·  ← → Belok','↑ ↓ Avanzar o retroceder  ·  ← → Girar')+'\n'+tr('For an automatic tour choose Vandy Cart or Bus Tour below.','Untuk tur otomatis, pilih Vandy Cart atau Bus Tour di bawah.','Elige Vandy Cart o Tour en bus abajo para la visita automática.'),7);
  if(soft&&q===2)tip(tr('WebGL High is unavailable in this browser. Compatibility rendering is active; your progress and missions are unchanged.','Grafik WebGL High tidak tersedia di browser ini. Mode kompatibilitas aktif; misi dan progres tetap tersimpan.','WebGL de alta calidad no está disponible en este navegador. Modo compatible activo; tu progreso se conserva.'),10);
  await loadStep(100);last=performance.now();frame=requestAnimationFrame(tick);
  if(touch()&&!mobileRescue)setTimeout(()=>{if(running&&!recovering&&!ambulance.active&&!practice.active){warmLibrary();if(!life.active)narrator.prime()}},1600)
 }catch(e){
  save('starting','0');console.error(e);try{engine?.dispose?.()}catch{}engine=null;renewCanvas();returnHome();show(title('Vanderbilt Simulator',tr('Campus could not load','Kampus gagal dimuat','No se pudo cargar el campus'))+'<p>'+tr('The campus could not draw a complete frame. Your saved progress is safe. Try High again after closing other tabs.','Kampus belum berhasil menggambar satu frame lengkap. Progres tersimpan aman. Tutup tab lain lalu coba High lagi.','No se pudo dibujar un cuadro completo. Tu progreso guardado está seguro. Cierra otras pestañas e inténtalo en calidad alta.')+'</p>'+btn(L('close')))
 }finally{busy=false;$('#loading').hidden=true}
}
function openGuide(key){
 if(life.active)return;
 narrator.stop();
 const id=guideId(key);
 const stop=stops.find(p=>p.id===id);
 if(stop?.link){window.open(stop.link,'_blank','noopener,noreferrer');return}
 openStudio({id:key,lang,done:()=>{insightKey=''}})
}
function stampStop(p){
 const q=visitPoints.find(q=>q.id!=='hawkins'&&viewFor(q).exact&&viewFor(q).entry.i===p.i);
 collectStamp(q)
}
function unmuteGuide(){
 sound=true;save('sound','1');audioOn();paintUI()
}
const narrator=createNarrator({unmute:unmuteGuide,lang:()=>lang,canPlay:()=>!life.active||modal.open&&modal.classList.contains('manualGuide'),enabled:()=>sound,guide:openGuide});
const tour=createTour({s,narrator,onDetail:stampStop,inStory:()=>life.active,lang:()=>lang,languages,show,close,languageMenu,buildings:()=>openMap(),begin:name=>start(name),state:()=>running,modal,
 clear:()=>{flight.land();transit.cancel();rental.finish();clear();vy=0;waypoint=null;tipUntil=0;near=activePlace=activeStop=null;folded=false;insightKey=''; $('#insight').hidden=true; lastHud=0;},
 home:returnHome,onExit:()=>{lastHud=0;tipUntil=0;insightKey='';waypoint=null;paintUI()}});
const climate=climateMenu({show,close,lang:()=>lang,tr,get,save,refresh:paintUI,
 previewPeriod:new URLSearchParams(location.search).get('period'),
 previewSeason:new URLSearchParams(location.search).get('season'),
 previewWeather:new URLSearchParams(location.search).get('weather')});
const directory=back=>openDirectory({show,close,tr,lang:()=>lang,back:back||close,visit:life.active?id=>life.select(id):null,
 mark:running&&!tour.isOn()&&!s.room?p=>{waypoint=p;close();notice(L('guide')+' · '+p.name)}:null});
const support=createSupport({show,close,lang:()=>lang,tr,directory});
let noticeTimer;
function notice(message){
 const box=$('#savedNotice');box.hidden=false;box.textContent=message;positionNotice(box);clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>box.hidden=true,6600)
}
const hallPhotos='https://www.reviewwindows.com/projects/vanderbilt-university-campus-alumni-hall/';
const bridgePhoto='https://www.conteches.com/media/bespoeuc/vanderbilt_tn_continental_img_1.jpg';
const deckPhoto='https://news.vumc.org/2016/04/06/vanderbilt-celebrates-national-walking-day/';
const frontPhoto='https://news.vanderbilt.edu/files/9cf5c099ee089ff4788ce1a775c00a85-1200x900-c-default.png';
const terracePhoto='https://admissions.vanderbilt.edu/insidedores/2013/11/why-i-am-thankful-for-vu/alumni/';
const alumni=byId.alumni;
function lookout(which){
 if(life.active)return;
 const angle=viewCoordinates[which];
 if(angle){
  const {id,x,z,yaw,pitch}=angle;
  teleport(byId[id],true);
  Object.assign(s,{x,z,yaw,face:yaw,pitch,zoom:1,first:true,viewPreset:which});
  tipUntil=0;$('#tip').hidden=true;paintUI();return
 }
 const cross=which==='west'||which==='east',street=which==='street',side=which==='side',terrace=which==='terrace';
 const place=street||which==='east'?bridgeEast:cross?bridgeWest:alumni;
 teleport(place,true);
 const [x,z]=street?bridgeXY(9.31,23.08):side?localToWorld(alumni,29.1,22.4):cross?place.spawn:localToWorld(alumni,0,terrace?24.8:54.7);
 const [tx,tz]=street?bridgeXY(2.24):side?localToWorld(alumni,10.2,3.85):place.front;
 const yaw=cross?place.yaw:atan2(tx-x,z-tz);
 const aspect=innerWidth/innerHeight;
 const targetZoom=street?1.26:side?1.13:terrace?1.01:1.87;
 const zoom=cross?1:targetZoom*Math.min(1,aspect*(aspect<1?.83:.70));
 Object.assign(s,{x,z,yaw,face:yaw,pitch:cross?-.075:street?.176:side?.219:terrace?.238:.130,zoom,first:true,viewPreset:which});
 tipUntil=0;$('#tip').hidden=true;
 if(!life.active)paintUI()
}
let lastView='';
function viewBar(){
 const nav=$('#views');
 const landmark=viewCoordinates[s.viewPreset]?.id||(!s.viewPreset&&!activePlace?.outside&&activePlace?.id);
 const more=extraViews[landmark];
 const hall=!!(landmark==='alumni'||s.viewPreset==='side'||s.viewPreset==='hall'||s.viewPreset==='terrace'||hypot(s.x-alumni.x,s.z-alumni.z)<56);
 const span=nearBridge(s.x,s.z,9)||hypot(s.x-372.9,s.z-57.6)<35;
 const show=!life.active&&!tour.isOn()&&!s.room&&!s.entry&&!s.drone&&s.mode==='walk'&&(more||hall||span);
 nav.hidden=!show;if(!show)return;
 const view=s.viewPreset||(hall?'hall':bridgeHeight(s.x,s.z)&&!s.belowBridge?'west':'street');
 const [passageU,passageV]=span?bridgeUV(s.x,s.z):[0,0];
 const passage=passageU>=-70.4&&passageU<=-41&&Math.abs(passageV+71.5)<3.2;
 const key=lang+':'+landmark+':'+view+':'+passage;if(lastView===key)return;lastView=key;
 const picks=(more||[]).map(([id,label])=>[id,label[lang]]);
 const choices=more&&landmark!=='alumni'?picks:hall?[['hall',tr('Front','Depan','Frente')],['terrace',tr('Terrace','Teras','Terraza')],...(picks.length?picks:extraViews.alumni.map(([id,label])=>[id,label[lang]])),['street',tr('Bridge','Jembatan','Puente')]]:
 [['street','21st Ave'],['west',tr('To Peabody','Ke Peabody','A Peabody')],['east',tr('To main campus','Ke kampus utama','Al campus')],['hall','Alumni Hall']];
 const source=span&&!hall?directoryPlaces.find(p=>p.id===(passage?'godchaux-passage':view==='east'?'magnolia-bridge':'stevenson-walkway')):directoryPlaces.find(p=>p.id===landmark);
 const survey=source&&imagery(source);
 const photo=survey?.street||facadeAlbum[landmark]|| (hall?(view==='side'?hallPhotos:view==='terrace'?terracePhoto:frontPhoto):view==='street'?bridgePhoto:deckPhoto);
 nav.setAttribute('aria-label',tr('Viewpoints','Sudut pandang','Vistas'));
 nav.innerHTML=choices.map(([k,t])=>'<button data-view="'+k+'" aria-pressed="'+(view===k)+'">'+t+'</button>').join('')+link(photo,survey?.street?'Street View · '+surveyDate(survey.month,lang):tr('Photo','Foto asli','Foto'));
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{lookout(b.dataset.view);$('#world').focus()})
}
$('#bridgeStart').onclick=async()=>{
 if(running)return lookout('street');await start();if(running)waypoint=bridgeWest;
};
$('#hallStart').onclick=async()=>{
 if(running)return lookout('hall');await start();if(running)waypoint=alumni;
};
const closet=createCloset({joinOnline:()=>peers.begin(),studentState:()=>life.state(),setStudent:p=>life.setStudent(p),onSaved:after=>pass.open(after),show,close,tr,lang:()=>lang,get,save,climate:()=>s.climate,change:look=>{
 s.avatar=look;peers.changed();if(running){s.first=false;s.pitch=-.12;s.zoom=1}paintUI();
}});
s.avatar=closet.profile();
const pass=createPass({s,show,close,tr,fx,edit:after=>closet.open(after)});
$('#idStart').onclick=()=>pass.open();

$('#editAvatar').onclick=()=>closet.open();
$('#helpCampus').onclick=()=>support.open();
let voiceOn=get('dialogueVoice','1')==='1';
// Perform activation before a tap can open a dialog or start an asynchronous load.
function activateAudio(retryGuide=false){
 if(!sound||document.hidden)return;
 if(!ac||ac.state!=='running')audioOn();
 narrator.prime(retryGuide);autoTour.unlock();updateAudioGate()
}
for(const event of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(event,e=>{
 if(e.isTrusted)activateAudio();
},{capture:true,passive:true});
soundGate.onclick=()=>activateAudio(true);
function routeTo(id){
 const place=id==='zerfoss'?clinicStop:byId[id];
 if(!place||!life.active||s.room||care.pending&&id!=='zerfoss')return;
 transit.cancel();life.dismissGreeting();waypoint=place;lastHud=0;
 notice(tr('Follow the gold dots','Ikuti titik emas','Sigue los puntos dorados')+' · '+place.name)
}
const dialogue=createConversation({s,tr,routeTo,lang:()=>lang,show,close,support,enabled:()=>sound&&voiceOn,toggle:()=>{voiceOn=!(sound&&voiceOn);if(voiceOn){sound=true;save('sound','1');audioOn()}save('dialogueVoice',voiceOn?'1':'0');paintUI()}});
let chatterCaption=null;
const chatter=nearbyChat({s,language:()=>lang,enabled:()=>sound&&voiceOn,caption:(name,text)=>{
 if(!name){if(chatterCaption)chatterCaption.hidden=true;return}
 if(!chatterCaption){chatterCaption=document.createElement('aside');chatterCaption.id='nearbyChatter';$('#hud').append(chatterCaption)}
 chatterCaption.textContent=name+' · '+text;chatterCaption.hidden=false
}});
const conversation={...dialogue,greet(person,text,options){chatter.reset();return dialogue.greet(person,text,options)},open(options){
 if(!life.active||tour.isOn()||!life.knows(options.person))return false;
 if(s.mode!=='walk'){notice(tr('Park before talking. Choose Walk (1).','Parkir dulu sebelum mengobrol. Pilih Jalan (1).','Aparca primero. Elige A pie (1).'));return false}
 const opened=dialogue.open(options);
 if(opened)greetings.record(options.person,t);
 return opened
}};
const life=createLife({callPolice:()=>care.phone(),chooseStudent:chooseProfile,s,get,save,restoreRoom:room=>indoors.restore(room),directory,notice,clearWay:()=>{transit.cancel();waypoint=null},findWay:()=>waypoint?tr('Open your day and follow the path to your friend.','Buka agenda lalu pilih Ikuti jalur ke temanmu.','Abre tu agenda y sigue la ruta hasta tu amigo.'):hint(s,lang),show,close,settings:after=>closet.open(after),conversation,support,lang:()=>lang,tr,back:returnHome,fx,refresh:paintUI,
 start:async name=>{await start(name);return running}
});
const rec=createRecActivities({s,tr,show,close,fx,onFinish:({id,score,record})=>{
 if(!life.active||life.sample)return;
 const state=life.state();
 state.recreation??={};state.recreation[id]={score,record,rounds:(state.recreation[id]?.rounds||0)+1};
 state.comfort=Math.min(100,state.comfort+3+(score>0?2:0));
 if(state.profile){
  recoverEnergy(state);
  state.values[0]=Math.min(100,state.values[0]+(score>0?6:3));
 }
 life.saveGame()
}});
$('#recPlay').onclick=()=>rec.open();
const ambulance=createAmbulanceTrip({s,life,tr,close,clear,readLines:dialogue.readLines,audible:()=>sound,$});
const practice=createCprPractice({s,tr,$,close,clear,transport:ambulance.start,
 location:()=>({x:-261.3,z:416.7})});
const care=createCare({transport:ambulance.start,s,life,show,close,tr,btn,title,$,map:openMap,notice,readLines:dialogue.readLines,
 onRelease:()=>{rental.finish();safety.release();crosswalk.reset();attention.reset();greetings.reset();vy=lastHud=0;last=performance.now();paintUI()},
 route:p=>{if(waypoint!==p){waypoint=p;lastHud=0}},
 newDay:()=>careArrival(gateStart),deliverToClinic:careArrival,
 enterCare:(place,id,saved,walkIn)=>indoors.enterCare(place,id,saved,walkIn),
 leaveCare:()=>indoors.approach(1,false),walkCare:target=>{if(target){vy=0;if(!roomWalk.active)roomWalk.start(target)}},
 audible:()=>sound
});
function careArrival(place){
 transit.cancel();crosswalk.reset();greetings.reset();attention.reset();clear();
 const [x,z]=place.spawn,yaw=place.yaw??0;
 Object.assign(s,{x,z,y:0,speed:0,steer:0,yaw,face:yaw,pitch:-.12,belowBridge:false,viewPreset:null});
 near=chosenBuilding=activePlace=activeStop=trip=null;firstMove=false;vy=lastHud=0;populate(0)
}
const safety=createRideSafety({s,life,care,tr,notice,clear,show,btn,title,$,time:()=>t,enabled:()=>!tour.isOn()&&!autoTour.active,
 beforeImpact:()=>{
  clear();stopSpeech();life.dismissGreeting();attention.reset();crosswalk.reset();transit.cancel();
  s.mode='walk';s.speed=s.y=s.steer=vy=0;s.first=false;
  $('#savedNotice').hidden=true;last=performance.now()
 }
});
const peers=createPeers({s,show,close,tr,notice,launch:()=>start(),waitingAt:()=>!running?gateStart:null,active:()=>running&&!cityBus.playing&&!tour.isOn()&&!s.onBus&&!s.entry&&!s.liftRide&&!autoTour.active,now:()=>t});
const cityBus=createCityBus({s,life,tr,show,close,btn,title,notice,home:returnHome,gpu:()=>engine?.renderCity,
 begin:()=>{transit.cancel();if(waypoint?.bus)waypoint=waypoint.resume||null;clear();life.dismissGreeting();attention.reset();chatter.reset()},
 guide:st=>{changeMode('walk');transit.cancel();waypoint={...st,bus:true,spawn:[st.x,st.z],door:[st.x,st.z],resume:waypoint}},
 arrive:st=>{careArrival({spawn:[st.x,st.z],yaw:2.1});paintUI()}
});
const transit=createTransport({s,pass,tr,show,close,notice,fx,cityBus,cityEnabled:()=>life.active&&!life.sample&&!care.pending,
 mission:()=>care.pending?clinicStop:life.active?life.checkpoint()||life.current():waypoint?.bus?waypoint.resume:waypoint,
 walk:()=>changeMode('walk'),
 guide:st=>{const spot=[st.x,st.z];waypoint={bus:true,id:'ride-'+st.id,name:'VandyRide · '+st.name,x:st.x,z:st.z,spawn:spot,door:spot,resume:waypoint?.bus?waypoint.resume:waypoint}},
 finish:()=>{if(waypoint?.bus)waypoint=waypoint.resume||null},
 boarded:()=>{narrator.reset();$('#roomInfo').hidden=true;$('#insight').hidden=true;insightKey='';life.dismissGreeting();clear();vy=0;firstMove=false;near=activePlace=activeStop=null;trip=null;folded=false;lastHud=tipUntil=0;guide({s,active:false});greetings.reset();attention.reset();peers.changed();if(!s.onBus){paintUI();populate(0);if(life.active)life.saveGame()}}
});
$('#busStart').onclick=()=>life.active?transit.open():welcome.game();
const dorms=createDormTours({tr,narrator,inStory:()=>life.active,show,close,lang:()=>lang,visit:async(id,key)=>{
 if(life.active)return;
 if(tour.isOn())tour.exit();flight.land();
 const p=building(id);
 if(!running){await start();if(running){waypoint=p;levels.aim(key)}return}
 if(!running)return;
 teleport(p,true);waypoint=p;levels.aim(key);folded=false;
 const door=portal(p),distance=id==='rothschild'?5.25:12;
 s.x=door.x-distance*sin(p.yaw);s.z=door.z+distance*cos(p.yaw);s.yaw=s.face=p.yaw;s.pitch=-.12;
 notice(tr('Walk through the door, then choose Elevator','Dekati pintu lalu pilih Lift','Entra y selecciona Ascensor')+' · '+portal(p).name)
}});
const levels=createLevels({s,life,shop,tr,show,close,lang:()=>lang,fx,notice,clear,dorms,
 create:(q,saved)=>indoors.makeRoom(q,saved),release:()=>engine?.releaseRoom?.(),rebuild:()=>{
  clear();greetings.reset();attention.reset();lastHud=0;vy=0;peers.changed();populate(0);paintUI();last=performance.now()
 }});
s.liftOpen=levels.open;
const indoors=indoorUI({s,life,narrator,levels,clear,fx,tr,show,close,lang:()=>lang,notice,save:life.saveGame,
 reset:(detach=false)=>{
  if(detach){engine?.releaseRoom?.();return}
  if(s.room&&byId[s.room.id]&&!stamps.has(s.room.id)){
   stamps.add(s.room.id);save('stamps',[...stamps].join(','));fx('bell')
  }
  if(life.sampleDone&&!s.room)notice(tr('Practice complete. Return to the menu to resume your story.','Latihan selesai. Kembali ke menu untuk melanjutkan cerita.','Práctica terminada. Vuelve al menú para continuar.'));
  transit.cancel();rental.finish();greetings.reset();attention.reset();clear();vy=0;firstMove=false;trip=waypoint=chosenBuilding=activePlace=activeStop=near=null;
  narrator.reset();folded=false;insightKey='';s.stopLabel=null;lastHud=tipUntil=0;
  for(const id of ['#tip','#insight','#interact','#views','#savedNotice'])$(id).hidden=true;
  guide({s,active:false});peers.changed();paintUI();populate(0);last=performance.now();
 },
 free:async p=>{if(!running){await start();if(running)waypoint=p;return}if(!life.active){
  teleport(p,true);s.pitch=-.07;waypoint=p;folded=false;
  notice(tr('Follow the dots to the door','Ikuti titik emas ke pintu','Sigue los puntos hasta la puerta')+' · '+portal(p).name)
 }}
});
roomWalk=roomWalker({s,tr,notice,clear,actors:()=>npcs,open:levels.open,approach:()=>indoors.approach(1,false)});
function dormWalkGoal(){
 if(s.room?.carePortal)return care.goal();
 const key=life.dormDestination();
 if(!key||!s.room||s.room.id!==life.targetRoom())return null;
 const point=life.checkpoint()||life.partner(),[x,z]=point.spot;
 const label=point.dormObject?tr('Walk to the item','Dekati barang','Acércate al objeto'):point.dormTarget?point.name:tr('Meet the resident','Temui penghuni kamar','Conoce al residente');
 return {x,z,label,yaw:point.host?point.angle:undefined,done:s.room.dormKey!==key?levels.open:null}
}
$('#roomWalk24').onclick=()=>{vy=0;roomWalk.start(dormWalkGoal())};
$('#roomsStart').onclick=()=>indoors.index();
$('#tourMobility').onclick=()=>{
 const choices=['walk','cartTour','busTour','vandy','bike','scooter','heli','air'];
 const labels=[L('walk'),'Vandy Cart','Bus Tour',tr('Drive cart','Setir cart','Conducir'),tr('Bike','Sepeda','Bici'),tr('Scooter','Skuter','Patinete'),tr('Helicopter','Helikopter','Helicóptero'),'Drone'];
 show('<div class="eyebrow">Vanderbilt · '+tr('Tour','Tur','Visita')+'</div><h3>'+tr('Explore the campus','Jelajahi kampus','Explora el campus')+'</h3><div class="transportGrid">'+choices.map((a,i)=>'<button data-tour-mode="'+a+'">'+icon(a==='busTour'?'bus':a==='vandy'||a==='cartTour'?'cart':a)+labels[i]+'</button>').join('')+'</div><p class="roomFine">'+tr('Return to your stop with the tour button.','Kembali ke lokasi tur dengan tombol tur.','Vuelve a la parada con el botón de la visita.')+'</p>','roomPanel');
 for(const b of all('[data-tour-mode]'))b.onclick=()=>{
  const mode=b.dataset.tourMode;close();
  if(mode==='air'){if(!s.drone)$('#droneTour').click();return}
  tour.exit();changeMode(mode)
 }
};
const skyTitle=()=>tr('Time & weather','Waktu & cuaca','Hora y clima');
let lastClimate='';
function paintClimate(force=false){
 const c=s.climate,key=[lang,c.season,c.period,c.weather,c.hour,life.active].join('/');
 if(!force&&key===lastClimate)return;lastClimate=key;
 const weatherIcon=icon(c.weather==='clear'?c.period:c.weather);
 $('#skyHome').innerHTML=icon('day')+skyTitle();
 $('#skyTour').hidden=life.active;describe($('#skyTour'),skyTitle());
 $('#skyHud').hidden=life.active;
 if(life.active)return;
 $('#skyTour').innerHTML=weatherIcon;
 $('#skyHud').innerHTML=weatherIcon+'<b>'+skyTime(c.hour)+'</b><span>'+skyLabel(c.season,lang)+' · '+skyLabel(c.weather,lang)+'</span>'+c.degrees+'°C';
 describe($('#skyHud'),skyTitle()+' · '+skyTime(c.hour)+' · '+skyLabel(c.weather,lang)+' · '+c.degrees+'°C');
}
$('#skyHome').onclick=$('#skyHud').onclick=$('#skyTour').onclick=climate.open;
const autoTour=createAutoTour({s,tr,unmute:unmuteGuide,companions:()=>npcs,sound:()=>sound,lang:()=>lang,fx,refresh:paintUI,
 stamp:p=>{
  const q=p?.record?p:visitPoints.find(q=>q.id!=='hawkins'&&viewFor(q).exact&&viewFor(q).entry.i===p?.i);
  if(q&&!q.outside&&byId[q.id]&&!stamps.has(q.id)){stamps.add(q.id);save('stamps',[...stamps].join(','))}
 },
 finish(walk){
  if(walk)notice(tr('Back on foot. Use the arrow keys to explore.','Sudah turun. Gunakan tombol panah untuk berjalan.','Ya puedes caminar con las flechas.'));
  $('#hud').hidden=false;clear();s.first=false;s.pitch=-.11;s.zoom=1;lastHud=0;
  near=activePlace=activeStop=null;insightKey='';last=performance.now();$('#world').focus({preventScroll:true})
 }
});
function rideCampus(kind){
 if(life.active||s.room||s.entry||!running||autoTour.active)return;
 if(tour.isOn())tour.exit();
 flight.land();
 if(kind!=='manual'&&!isPickupArea(s)){
  const [x,z]=gateStart.spawn;
  waypoint={id:'pickup',ride:kind,name:gateStart.names[lang],door:[x,z],x,z,spawn:[x,z]};
  notice(tr('Follow the gold trail to Old Gym. You’ll board automatically at the gate.','Ikuti jalur emas ke Old Gym. Kamu akan langsung naik saat tiba di gerbang.','Sigue la ruta dorada hasta Old Gym. Al llegar, subirás automáticamente.'));
  return
 }
 narrator.reset();cartStop.update(false);waypoint=chosenBuilding=null;
 s.drone=false;s.stopLabel=null;firstMove=false;vy=0;peers.leave();clear();
 for(const id of ['#tip','#insight','#interact','#views','#savedNotice'])$(id).hidden=true;
 guide({s,active:false});
 $('#hud').hidden=true;tipUntil=0;
 if(!autoTour.start(kind)){
  $('#hud').hidden=false;
  notice(tr('Leave room beside the vehicle. Walk a few steps toward the middle of the path and try again.','Sisakan ruang di samping kendaraan. Berjalanlah beberapa langkah ke tengah jalur dan coba lagi.','Deja espacio junto al vehículo. Da unos pasos hacia el centro del camino e inténtalo de nuevo.'))
 }
 last=performance.now()
}
const family=createFamily({s,get,save,tr});
document.addEventListener('error',photoFallback,true);
const album=(id='gate')=>openAlbum({show,lang:()=>lang,tr,narrator,initial:typeof id==='string'?id:'gate'});
const welcome=createWelcome({family,album,rideCampus,s,tr,show,close,life,get,save,running:()=>running,begin:()=>start(),
 visit:id=>{const p=visitPoints.find(q=>q.id===id);if(p)profile(p,false,true)},route:()=>tour.go(1,true),map:()=>openMap(),
 rooms:()=>indoors.index(),closet:(back,setup=false)=>closet.open(back,'person',setup),pass:back=>pass.open(back),cart:(direct=false)=>changeMode('vandy',direct===true),
 guide:()=>{narrator.stop();openStudio({id:s.room?.id||activeStop?.id||activePlace?.id||(atBridge()?'bridge':'gate'),lang,done:()=>{insightKey=''}})},bridge:()=>lookout('west')});
$('#start').onclick=()=>welcome.intro();
let resizeQueued=false;
function scheduleResize(){if(resizeQueued)return;resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;applyViewport();engine?.resize()})}
function rotateViewport(){clear();last=performance.now();scheduleResize();setTimeout(scheduleResize,150);setTimeout(scheduleResize,450)}
applyViewport();window.addEventListener('resize',scheduleResize,{passive:true});
window.visualViewport?.addEventListener('resize',scheduleResize,{passive:true});
window.addEventListener('orientationchange',rotateViewport,{passive:true});
window.screen?.orientation?.addEventListener?.('change',rotateViewport);paintUI();
startVisits({lang:()=>lang,snapshot:()=>{const g=life.state();return {running,student:life.active&&!life.sample,paused:modal.open&&!!$('#pauseHelp'),game:{...g,stage:savedStage(g),level:levelNumber(g),limit:missionLimit(g)}}}});

home.inert=false;
$('#bootWait')?.remove();
// The story link opens the picker and never overwrites the last position.
if(location.hash==='#photos'||location.hash.startsWith('#photos/'))album(location.hash.split('/')[1]);
if(location.hash==='#online')peers.join(true);
if(location.hash==='#peabody-library')life.rehearse();
if(location.hash==='#old-gym')welcome.intro();
if(location.hash==='#my-card')pass.open();
if(location.hash==='#vandyride')$('#busStart').click();
if(location.hash==='#dorms')album('hank');
if(location.hash==='#buildings')indoors.index();
if(['#international','#student-life'].includes(location.hash))welcome.enterStudent();
if(location.hash==='#avatar')closet.open();
if(location.hash==='#tour')welcome.intro();
// The two landmark links only change free exploration.
if(location.hash==='#peabody-bridge')$('#bridgeStart').click();
async function openCampusLandmark(){
 const key=location.hash;
 const id=key==='#susan-gray-school'?'susan-gray-entrance':key.slice(1);
 if(key==='#buttrick-exit'||key==='#kirkland-exit'){
  if(life.active||s.onBus||s.entry||s.room||busy)return;
  const hall=building(key.slice(1,-5));
  if(!running)await start('',hall);
  if(!running||location.hash!==key)return;
  const q=portal(hall);
  Object.assign(s,{x:q.x,z:q.z,yaw:q.heading??hall.yaw,mode:'walk',speed:0});
  indoors.restore({id:hall.id,x:0,z:10.3,yaw:Math.PI});
  if(s.room)indoors.approach(1,false);
  return;
 }
 if(key==='#consulate-story'){
  if(!life.active&&!ambulance.active)life.previewMeeting(()=>{history.replaceState(null,'',location.pathname+location.search);close()});
  return
 }
 if(['#ambulance-21st','#ambulance-pickup','#stretcher-transfer'].includes(key)){
  if(life.active||ambulance.active)return;
  if(practice.active)practice.exit();
  if(!running&&!busy)await start('',bridgeEast);
  if(!running||location.hash!==key||ambulance.active)return;
  if(key==='#ambulance-pickup'||key==='#stretcher-transfer'){
   const [x,z]=bridgeXY(-9.5,26);
   await ambulance.start({training:true,junctionPickup:true,destination:'ed',phase:'dispatch',cast:0,transport:{x,z,stage:key==='#stretcher-transfer'?1:0,elapsed:0}},()=>{});return
  }
  const [x,z]=bridgeXY(36,-14.55);
  await ambulance.start({training:true,startOnRoad:true,junctionDrive:true,destination:'ed',phase:'ride',cast:0,
   transport:{x,z,stage:3,elapsed:0}},()=>{});
  return;
 }
 if(ambulance.training&&ambulance.active)ambulance.stop();
 if(['#cpr-practice','#cpr-breathing','#aed-clear','#wheelchair-assessment'].includes(key)){
  if(!running&&!busy)await start('',byId.rec);
  if(running&&!ambulance.active)practice.begin(key==='#cpr-breathing',key==='#aed-clear'?'clear':key==='#wheelchair-assessment'?'mobilityCheck':'scene');return;
 }
 const gallery=key==='#mrb-colonnade';
 const lantern=key==='#magnolia-lights';
 const spawn=bridgeXY(35,-12.6),target=bridgeXY(34.5,-3.35);
 const place=lantern?{...bridgeEast,id:'magnolia-lights',outside:true,spawn,yaw:Math.atan2(target[0]-spawn[0],spawn[1]-target[1]),name:'Magnolia Circle · bridge lantern'}:gallery?{...bridgeWest,id:'mrb-colonnade',spawn:bridgeXY(-90,-71.5),yaw:Math.PI/2+Math.atan2(2.3,19.4),name:'MRB III · North colonnade'}:key==='#one-magnolia'?byId.magnolia:key==='#student-life-center'?byId.slc:directoryPlaces.find(p=>p.survey&&p.id===id);
 if((!place&&key!=='#21st-avenue')||life.active||s.room||s.onBus)return;
 if(running&&modal.open)close();
 const started=running;
 if(!started){if(busy)return;await start('',place||gateStart)}
 if(!running)return;
 if(key!==location.hash)return openCampusLandmark();
 if(key==='#21st-avenue')lookout('street');
 else {if(started)teleport(place,true);if(gallery||key==='#godchaux-passage'){s.first=false;s.pitch=-.12}
  if(['rec-fieldhouse','phi-portico','bellview-steps','stambaugh-courtyard','hank-courtyard','east-sunroom'].includes(place.id)){
   s.first=true;s.pitch=0;s.zoom=1
  }
  if(lantern){s.first=true;s.pitch=.12;s.zoom=1}
  tip(place.name,4)}
}
window.addEventListener('hashchange',openCampusLandmark);
openCampusLandmark();
if(location.hash==='#alumni-hall')$('#hallStart').click();
