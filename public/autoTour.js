import {primeMedia} from './audioActivation.js';
import {isPhoneView} from './mobileHud.js';
import {photoAt} from './photoAtlas.js';
import {autoGuide,guideControls,attachGuide} from './fullGuide.js';
import {icon} from './icons.js';
import {storyFor,escapeText as esc} from './placeStory.js';
import {createTourDrive} from './tourDrive.js';

import {copyFor,warmLibrary,openStudio,personalClip,studioActive} from './audioStudio.js';
import {updateTourMap} from './liveMap.js';
import {beginAlight} from './tourExit.js';
import {beginBoard} from './tourBoard.js';
import {tourAudio} from './stopVoice.js';
import {stopShot,exteriorShot} from './visitFraming.js';
import {residenceGuide} from './dormTours.js';


const pad=n=>String(n).padStart(2,'0');
const pace=text=>Math.max(6,1.4+text.trim().split(/\s+/).length*.46);
// The short welcome belongs to the cart's 33 m departure only. The
// stationary bus, walking visits and studio use the full gate story.
const cartWelcome='guide26/cart-welcome.mp3';
const guideLink=(url,name,glyph)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+icon(glyph)+esc(name)+icon('out')+'</a>';


// Text follows the selected language. Audio uses the saved guide or the
// original recording. YouVisit is opened only by an explicit visitor action.
export function createAutoTour({s,tr,lang,fx,refresh,finish,stamp,unmute,companions=()=>[],sound=()=>true}){
 let playStarted=0,lastPosition=0,localOwn=false,loading=false,resumeVoice=false,serial=0;
 // A narrated stop advances only on the current clip's ended event. The
 // separate reading clock is for silent visits and browsers without audio.
 let mediaClock=false,departing=false,blockedAt=-1;
 let boarding=null,vehicleKind='',localSrc='',local=null,orbit=true,fullUI,voiceState='ready';
 const channel=()=>local??=(typeof Audio!=='undefined'?new Audio():null);
 const playing=()=>!!(localSrc&&local&&(loading||!local.paused&&!local.ended));
 function hush(){
  ++serial;mediaClock=loading=resumeVoice=false;voiceState='ready';
  if(local){
   local.onended=local.onerror=local.onplay=local.onloadedmetadata=local.ontimeupdate=null;
   local.pause();local.removeAttribute('src');local.load()
  }
  localSrc='';localOwn=false
 }
 function pauseVoice(resumeAfterHold=false){
  if(!playing())return;
  ++serial;loading=false;resumeVoice=resumeAfterHold;
  local.pause();voiceState='paused';audioStatus()
 }
 function audioFailed(){
  ++serial;loading=false;local?.pause();voiceState='error';
  // The visitor cart can keep touring on the silent reading clock even
  // when autoplay is denied or the network stops delivering audio.
  if(vehicleKind==='vandy')mediaClock=false;
  audioStatus();meter()
 }
 function readStop(resume=false){
  if(!localSrc||!drive||exit||inTransit()||paused)return;
  if(!sound()){fullUI.status('muted');return}
  if(!channel()){voiceState='error';audioStatus();return}
  const a=local,expected=++serial;
  playStarted=performance.now();lastPosition=resume?a.currentTime:0;
  mediaClock=loading=true;resumeVoice=false;
  const valid=()=>!!root&&expected===serial;
  function fail(error){
   if(!valid())return;
   audioFailed();
   if(error?.name==='NotAllowedError')blockedAt=serial
  }
  const sync=()=>{
   if(!valid())return;
   fullUI.progress(a.currentTime||0,a.duration);
   meter()
  };
  a.onloadedmetadata=a.ontimeupdate=sync;
  a.onplay=()=>{if(valid()){loading=false;sync();audioStatus()}};
  a.onended=()=>{
   if(!valid())return;
   ++serial;loading=false;voiceState='ended';
   if(mediaClock&&sound()&&!paused&&!document.hidden&&!studioActive()){next();return}
   fullUI.progress(a.duration,a.duration);audioStatus()
  };
  a.onerror=fail;
  // Assigning src again always rewinds a browser audio element. Only do it
  // for a new visit or a deliberate replay, never when continuing a pause.
  if(!resume){a.pause();fullUI.progress(0,0);a.src=localSrc}
  voiceState=localOwn?'personal':'speaking';
  try{a.play()?.catch(fail)}catch{fail()}
  if(valid())audioStatus()
 }
 function seek(position){
  if(!localSrc||!local||!Number.isFinite(position)||!Number.isFinite(local.duration)||local.duration<=0)return;
  const target=Math.max(0,Math.min(local.duration,position));
  try{local.currentTime=target}catch{return}
  if(voiceState==='ended'&&target<local.duration){voiceState='paused';audioStatus()}
  fullUI.progress(target,local.duration);meter()
 }
 function startGuide(){
  if(!root||!drive||exit||inTransit())return;
  if(folded)fold();
  if(!localSrc){
   if(currentUrl){hold(true);window.open(currentUrl,'_blank','noopener,noreferrer')}
   return
  }
  if(!sound()){fullUI.status('muted');return}
  if(playing())return;
  resumeVoice=false;
  hold(false);readStop(voiceState==='paused')
 }
 function selectAudio(id,src){
  const language=lang(),token=++serial;
  function choose(mine){
   localOwn=!!mine;localSrc=mine||src;
   fullUI.setSource(localOwn?'personal':localSrc?'recording':'external')
  }
  const saved=personalClip(id,language);
  choose(saved);
  const autoplay=()=>{
   if(!localSrc||!autoGuide()||!sound())return;
   if(paused)resumeVoice=true;
   else readStop()
  };
  if(saved||vehicleKind==='vandy'||!globalThis.indexedDB){autoplay();return}
  // Resolve a late local recording before starting the default clip. A
  // manual play, changing stops or exiting invalidates this selection.
  warmLibrary().then(()=>{
   if(!drive||exit||!root||serial!==token||moving()||drive.current.id!==id)return;
   const mine=personalClip(id,language);
   if(mine)choose(mine);
   autoplay();audioStatus()
  })
 }
 let drive=null,root=null,exit=null,paused=false,folded=false,fast=false;
 let elapsed=0,seconds=0,duration=0,currentUrl='',previousFocus=null;
 let waiting=false;
 const $=q=>root.querySelector(q);
 const name=stop=>stop.p.names?.[lang()]||stop.name||stop.p.name;
 const step=()=>drive.stops[(drive.index+1)%drive.stops.length];
 // The first leg has a guide of its own. A long personal welcome can
 // finish at Admissions, before that building's recording takes over.
 const moving=()=>drive.moving||departing;
 const inTransit=()=>drive.moving&&!departing;
 function body(kind){
  const panel=document.createElement('section');
  const title=kind==='vandy'?'Vandy Cart':tr('Campus tour bus','Bus tur kampus','Autobús del campus');
  const free=tr('End tour · Walk','Akhiri tur · Jalan kaki','Terminar y caminar');
  const wrap=(id,label,html,extra='')=>'<button type="button" id="'+id+'" aria-label="'+label+'" title="'+label+'" '+extra+'>'+html+'</button>';
  panel.id='autoTour';panel.setAttribute('aria-label',title);
  panel.innerHTML=wrap('rideFinish',free,icon('walk')+'<span>'+free+'</span>','aria-keyshortcuts="Escape"')+
   '<div class="rideCard"><div class="rideHead">'+
    '<div class="rideBadge">'+icon(kind==='vandy'?'cart':'bus')+'<b>'+title+'</b></div><span id="rideCount"></span>'+
    wrap('rideListen',tr('Listen to the guide','Dengarkan pemandu','Escuchar la guía'),icon('sound'),'aria-controls="rideGuide"')+
    wrap('rideOrbit',tr('Orbit the building','Putari gedung','Girar alrededor del edificio'),icon('rotate'),'aria-pressed="true"')+
    wrap('rideFold',tr('Hide guide','Ciutkan panduan','Ocultar guía'),icon('shrink'),'aria-controls="rideGuide" aria-expanded="true"')+
   '</div><div class="rideTrack" aria-hidden="true"><i></i></div>'+
   '<div class="rideTitle" aria-live="polite" aria-atomic="true"><small id="rideWhere"></small><h3 id="rideName"></h3></div>'+
   '<div id="rideGuide" tabindex="0" aria-label="'+tr('Guide text and panorama','Teks panduan dan panorama','Texto y panorama')+'">'+
    guideControls()+
    '<div id="rideResidence"></div>'+
    '<details class="placeNotes"><summary>'+tr('About this stop','Tentang lokasi ini','Sobre esta parada')+'</summary><div id="rideText"></div></details>'+
    '<p id="rideMotion" hidden>'+tr('The guide continues when we arrive.','Panduan dilanjutkan setelah kita tiba.','La guía continúa al llegar.')+'</p>'+
    '<div id="rideLinks"></div>'+
    '<div class="rideAudio"><div class="rideAudioHead">'+icon('sound')+
    '<button id="rideAudioName"></button></div><p id="rideNote"></p></div>'+
    '<button type="button" id="rideRecord">'+tr('Record a guide','Rekam panduan','Grabar una guía')+'</button><figure id="ridePhoto"></figure>'+
   '</div>'+
   '<div class="rideDeck"><div class="rideStatus"><span id="rideTarget"></span><span id="rideTime"></span></div>'+
    '<div class="rideTimer" aria-hidden="true"><i></i></div>'+
    '<div class="rideActions">'+wrap('ridePause','', '', 'aria-keyshortcuts="Space"')+
     wrap('rideSpeed',tr('Travel speed','Kecepatan perjalanan','Velocidad del viaje'),'1×','aria-pressed="false"')+
     wrap('rideReplay',tr('Replay this stop','Ulangi lokasi ini','Repetir esta parada'),icon('rotate'))+
     wrap('rideNext','', '', 'aria-keyshortcuts="ArrowRight"')+'</div></div></div>';
  document.body.append(panel);
  return panel
 }
 const label=(btn,word)=>{btn.title=word;btn.setAttribute('aria-label',word)};
 function controls(){
  const pause=$('#ridePause'),next=$('#rideNext'),speed=$('#rideSpeed'),replay=$('#rideReplay');
  const action=paused?tr('Resume','Lanjut','Reanudar'):moving()?tr('Pause','Jeda','Pausa'):tr('Hold','Tahan','Pausa');
  label(pause,action);pause.setAttribute('aria-pressed',String(paused));
  pause.innerHTML=icon(paused?'play':'pause')+'<span>'+action+'</span>';
  speed.setAttribute('aria-pressed',String(fast));speed.textContent=fast?'2×':'1×';
  replay.disabled=moving();
  $('#rideOrbit').disabled=moving();
  $('#rideListen').disabled=inTransit();
  $('#rideAudioName').disabled=inTransit();
  $('#rideOrbit').setAttribute('aria-pressed',String(orbit));
  const depart=drive.index===drive.stops.length-1?tr('Return','Kembali','Volver'):tr('Next','Berikutnya','Siguiente');
  const word=departing?tr('Skip intro','Lewati intro','Saltar intro'):moving()?tr('En route','Di jalan','En ruta'):depart;
  label(next,word);next.innerHTML='<span>'+word+'</span>'+icon(inTransit()?'route':'right');
  next.disabled=inTransit();
  root.classList.toggle('departing',departing);
  root.classList.toggle('moving',moving());root.classList.toggle('paused',paused);
  $('#rideWhere').textContent=moving()?tr('Leaving','Berangkat dari','Saliendo de'):tr('At this stop','Di lokasi ini','En esta parada');
  waiting=null;seconds=-1;meter()
 }
 function progressAtStop(){
  if(!mediaClock)return elapsed/duration;
  if(!(local.duration>0&&Number.isFinite(local.duration)))return 0;
  return Math.min(1,Math.max(0,(local.currentTime||0)/local.duration))
 }
 function meter(){
  updateTourMap(root,drive,s,lang(),name);
  if(waiting!==!!s.tourYield){
   waiting=!!s.tourYield;
   root.classList.toggle('yielding',waiting);
   $('#rideTarget').textContent=waiting?tr('Waiting for pedestrians','Menunggu pejalan kaki','Esperando a los peatones'):
    (moving()?tr('To','Tujuan','Destino'):tr('Next','Berikut','Siguiente'))+' · '+name(moving()?drive.current:step())
  }

  const progress=moving()?Math.max(0,Math.min(1,drive.progress||0)):progressAtStop();
  const length=mediaClock?local.duration:duration;
  const remaining=moving()?Math.floor(progress*100):mediaClock?
   (length>0&&Number.isFinite(length)?Math.ceil(Math.max(0,length-(local.currentTime||0))):null):Math.ceil(duration-elapsed);
  if(remaining!==seconds){
   seconds=remaining;
   $('#rideTime').textContent=paused?tr('Paused','Dijeda','En pausa'):moving()?remaining+'%':remaining===null?'—':pad(Math.floor(remaining/60))+':'+pad(remaining%60)
  }
  $('.rideTimer i').style.transform='scaleX('+progress.toFixed(4)+')'
 }
 function audioStatus(){
  const official=tr('Open YouVisit 360°','Buka YouVisit 360°','Abrir YouVisit 360°');
  const source=localOwn?tr('Your recording','Rekamanmu','Tu grabación'):tr('Guide · EN','Pemandu · EN','Guía · EN');
  const prompt=playing()?tr('Pause','Jeda','Pausa'):voiceState==='paused'?tr('Resume','Lanjutkan','Reanudar'):tr('Listen','Dengarkan','Escuchar');
  label($('#rideListen'),localSrc?prompt+' · '+source:official);
  $('#rideListen').innerHTML=icon(localSrc?playing()?'pause':'play':'sphere');
  $('#rideAudioName').innerHTML='<b>'+esc(localSrc?tr('Replay','Putar ulang','Repetir')+' · '+source:official)+'</b>';
  const note=$('#rideNote');
  note.textContent=localSrc?'':tr('Opening the student guide pauses this ride.','Tur dijeda saat panduan mahasiswa dibuka.','El recorrido se pausa al abrir la guía estudiantil.');
  note.hidden=!note.textContent;
  $('#rideRecord').textContent=localOwn?tr('Manage recording','Kelola rekaman','Gestionar grabación'):tr('Record a guide','Rekam panduan','Grabar una guía');
  fullUI.status(localSrc&&!sound()?'muted':voiceState)
 }
 function photo(id){
  const img=photoAt(id),figure=$('#ridePhoto');
  figure.hidden=!img;
  if(!img){figure.innerHTML='';return}
  const credit=(url,text)=>'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+esc(text)+'</a>';
  const label=img.remote?esc(img.title)+' · '+credit(img.source,img.author):img.path?credit(img.source,img.author)+' · '+(img.licenseUrl?credit(img.licenseUrl,img.license):esc(img.license)):
   tr('Simulated interior','Ilustrasi interior 3D','Interior simulado');
  figure.innerHTML='<a href="'+esc(img.path)+'" target="_blank" rel="noopener noreferrer"><img decoding="async" referrerpolicy="no-referrer" src="'+esc(img.path)+'" alt="'+esc(img.title)+'"></a><figcaption>'+label+'</figcaption>'
 }
 function detail(stop){
  const p=stop.p,l=lang(),guide=storyFor(p,l);
  const paragraphs=copyFor(stop,l);
  // Keep the same silent reading time without highlighting or replacing
  // paragraphs as the guide speaks. Only visitors open the notes.
  const readingTime=paragraphs.reduce((sum,text)=>sum+Math.max(p.arrival?10:0,pace(text)),0);
  duration=Math.max(p.arrival?20:24,readingTime);
  const total=drive.stops.length,i=departing?1:drive.index+1;
  $('#rideCount').textContent=pad(i)+' / '+pad(total);
  $('.rideTrack i').style.transform='scaleX('+(i/total)+')';
  $('#rideName').textContent=name(stop);
  $('#rideMotion').hidden=true;
  const notes=$('.placeNotes');
  notes.open=false;notes.hidden=false;
  $('#rideText').innerHTML=paragraphs.map(text=>'<p>'+esc(text)+'</p>').join('');
  $('#rideGuide').scrollTop=0;
  $('#rideResidence').innerHTML=residenceGuide(stop.id,l);
  const {url,src}=tourAudio(stop,guide);
  currentUrl=url;
  $('#rideLinks').innerHTML=(url?guideLink(url,'YouVisit 360°','sphere'):'')+
   (guide.google?guideLink(guide.google,'Google Maps','pin'):'');
  selectAudio(stop.id,departing?cartWelcome:src);
  audioStatus();photo(stop.id)
 }
 function arrive(launch=false){
  const stop=drive.current;
  departing=launch&&drive.advance();
  elapsed=0;paused=false;s.tourShot=departing?null:stopShot(stop);
  if(folded&&!isPhoneView())fold();
  detail(stop);controls();stamp(stop.p);fx('bell')
 }
 function hold(on){
  if(!drive||exit||paused===on)return;
  paused=on;
  if(paused){
   s.speed=0;s.steer=0;
   pauseVoice(true)
  }else if(resumeVoice){
   resumeVoice=false;readStop(voiceState==='paused')
  }
  if(!inTransit())audioStatus()
  controls()
 }
 function next(){
  if(!drive||exit||studioActive()||inTransit())return;
  // The cart has already left Old Gym. Never advance the route a second
  // time when that clip ends or a visitor skips the introduction.
  if(!departing&&!drive.advance())return;
  departing=false;
  hush();currentUrl='';
  if(!drive.moving){arrive();return}
  s.tourShot=null;paused=false;controls();
  $('#rideWhere').textContent=tr('On the way to','Menuju','En camino a');
  $('#rideName').textContent=name(drive.current);
  $('.placeNotes').open=false;$('.placeNotes').hidden=true;
  $('#rideMotion').hidden=false;
  $('#rideResidence').innerHTML=$('#rideLinks').innerHTML=$('#rideText').innerHTML='';
  $('#rideGuide').scrollTop=0;
  $('#ridePhoto').hidden=true
 }
 function fold(){
  const button=$('#rideFold');
  folded=!folded;
  root.classList.toggle('folded',folded);
  $('#rideGuide').hidden=folded;
  button.innerHTML=icon(folded?'expand':'shrink');
  button.setAttribute('aria-expanded',String(!folded));
  label(button,folded?tr('Show guide','Tampilkan panduan','Mostrar guía'):tr('Hide guide','Ciutkan panduan','Ocultar guía'))
 }
 function start(kind){
  if(drive||boarding||!['vandy','busTour','manual'].includes(kind))return false;
  const plan=beginBoard(s,kind,companions());
  if(!plan)return false;
  previousFocus=document.activeElement;boarding=plan;vehicleKind=kind;
  paused=folded=fast=false;
  orbit=!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(kind!=='manual'){
   warmLibrary();
   // Use the original gesture for the same audio element, silently loading
   // the first narration without requiring another tap after boarding.
   if(sound()&&autoGuide())primeMedia(channel());
  }
  root=document.createElement('section');root.id='tourBoard';
  root.innerHTML=icon(kind==='busTour'?'bus':'cart')+'<span>'+tr('Boarding','Naik kendaraan','Subiendo')+' <b id="seats" aria-live="polite">0 / '+plan.total+'</b></span><button id="boardCancel">'+tr('Cancel','Batal','Cancelar')+'</button>';
  document.body.append(root);$('#boardCancel').onclick=stop;
  return true
 }
 function seated(dt){
  const v=boarding.vehicle,kind=vehicleKind;
  boarding=null;root.remove();root=null;
  if(kind==='manual'){previousFocus=null;finish(false);refresh();return}
  drive=createTourDrive(s,kind,v);
  root=body(kind);
  fullUI=attachGuide(root,lang(),{
   unmute,start:startGuide,stop:()=>pauseVoice(),playing,seek,
   autoOff(){resumeVoice=false;pauseVoice();mediaClock=false}
  });
  $('#rideListen').onclick=()=>{
   if(inTransit())return;
   if(folded)fold();
   if(playing())pauseVoice();else startGuide()
  };
  $('#rideAudioName').onclick=()=>{
   if(inTransit())return;
   if(!localSrc)return startGuide();
   resumeVoice=false;hold(false);readStop()
  };
  $('#rideRecord').onclick=()=>{
   if(moving())return;
   const wasPaused=paused;hold(true);
   const id=drive.current.id,old=personalClip(id,lang());
   openStudio({id,lang:lang(),lock:true,done(){
    if(!drive||drive.current.id!==id||!root)return;
    if(old!==personalClip(id,lang())){
     hush();elapsed=0;paused=false;
     selectAudio(id,tourAudio(drive.current,storyFor(drive.current.p,lang())).src);audioStatus();controls()
    }else if(!wasPaused)hold(false)
   }})
  };
  $('#rideOrbit').onclick=()=>{orbit=!orbit;controls()};
  $('#rideFinish').onclick=leave;
  $('#rideNext').onclick=next;
  $('#ridePause').onclick=()=>hold(!paused);
  $('#rideSpeed').onclick=()=>{fast=!fast;controls()};
  $('#rideReplay').onclick=()=>{
   if(moving())return;
   elapsed=0;s.tourShot=stopShot(drive.current);
   resumeVoice=false;hold(false);
   if(localSrc&&sound())readStop();
   meter()
  };
  $('#rideFold').onclick=fold;
  $('#rideLinks').onclick=$('#rideResidence').onclick=$('#ridePhoto').onclick=e=>{
   const a=e.target.closest('a');if(!a)return;
   hold(true);

  };
  if(isPhoneView()&&!folded)fold();
  arrive(kind==='vandy');
  if(departing)drive.tick(Math.min(dt,.03));
  refresh();
  return true
 }
 function leave(){
  if(!drive||exit)return;
  hush();s.tourShot=null;
  root.remove();root=null;
  exit=beginAlight(s);
  s.tourParked=exit.vehicle
 }
 function tick(dt){
  if(document.hidden||!Number.isFinite(dt)||dt<=0)return;
  if(boarding){
   const n=boarding.seated;
   if(boarding.tick(dt))seated(dt);
   else if(n!==boarding.seated)$('#seats').textContent=boarding.seated+' / '+boarding.total;
   return
  }
  if(!drive)return;
  if(exit){if(exit.tick(dt))stop();return}
  if(!sound()){resumeVoice=false;pauseVoice();mediaClock=false}
  if(paused||studioActive())return;
  if(mediaClock&&(loading||voiceState==='speaking'||voiceState==='personal')){
   if(local.currentTime!==lastPosition){lastPosition=local.currentTime;playStarted=performance.now()}
   else if(performance.now()-playStarted>12000)audioFailed()
  }
  if(moving()){
   if(drive.moving)drive.tick(dt*(fast?2:1),0);
   if(!drive.moving){
    if(drive.index===0){leave();return}
    if(departing){
     if(!playing())next()
    }else arrive()
   }
  }else{
   elapsed=mediaClock?progressAtStop()*duration:Math.min(duration,elapsed+dt);
   drive.tick(dt,0);
   if(orbit)s.tourShot=exteriorShot(drive.current,elapsed/duration);
   if(!mediaClock&&elapsed>=duration){next();return}
  }
  meter()
 }
 function stop(){
  if(!drive&&!boarding)return;
  if(boarding){boarding.cancel();boarding=null}
  hush();
  const was=drive,walk=!!exit;
  drive=exit=null;fullUI=null;departing=false;
  root?.remove();root=null;currentUrl='';
  s.tourParked=s.tourShot=null;
  if(!walk)was?.dispose();finish(walk);refresh();
  if(previousFocus?.isConnected&&document.activeElement===document.body)previousFocus.focus?.({preventScroll:true});
  previousFocus=null
 }
 function key(code){
  if(boarding){if(code==='Escape')stop();return true}
  if(!drive||exit)return false;
  switch(code){
   case 'Escape':leave();return true;
   case 'Space':hold(!paused);return true;
   case 'ArrowRight':next();return true;
   default:return false
  }
 }
 if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{
  if(document.hidden&&drive&&!exit&&!paused)hold(true)
 });
 return {start,tick,unlock(){
  if(blockedAt===serial&&drive&&!paused&&!exit&&sound()&&autoGuide()){blockedAt=-1;readStop()}
 },get speaking(){return playing()},get active(){return !!(drive||boarding)},get passengers(){return boarding?.people??exit?.people},stop,key}
}
