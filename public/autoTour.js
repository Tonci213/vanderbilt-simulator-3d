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


const pad=n=>String(n).padStart(2,'0');
const pace=text=>Math.max(6,1.4+text.trim().split(/\s+/).length*.46);
const guideLink=(url,name,glyph)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+icon(glyph)+esc(name)+icon('out')+'</a>';


// Text follows the selected language. Audio uses the saved guide or the
// original recording. YouVisit is opened only by an explicit visitor action.
export function createAutoTour({s,tr,lang,fx,refresh,finish,stamp,unmute,companions=()=>[],sound=()=>true}){
 let playStarted=0,localOwn=false,loading=false,resumeVoice=false,serial=0;
 // A narrated stop advances only on the current clip's ended event. The
 // separate reading clock is for silent visits and browsers without audio.
 let mediaClock=false;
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
 function readStop(resume=false){
  if(!localSrc||!drive||exit||moving()||paused)return;
  if(!sound()){fullUI.status('muted');return}
  if(!channel()){voiceState='error';audioStatus();return}
  const a=local,expected=++serial;
  playStarted=performance.now();mediaClock=loading=true;resumeVoice=false;
  const valid=()=>!!root&&expected===serial;
  function fail(){
   if(!valid())return;
   ++serial;loading=false;a.pause();voiceState='error';audioStatus()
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
  if(!resume){fullUI.progress(0,0);a.src=localSrc}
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
  if(!root||!drive||exit||moving())return;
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
   fullUI.setSource(localOwn?'personal':localSrc?'recording':'external',id)
  }
  const saved=personalClip(id,language);
  choose(saved);
  const autoplay=()=>{
   if(!localSrc||!autoGuide()||!sound())return;
   if(paused)resumeVoice=true;
   else readStop()
  };
  if(saved||!globalThis.indexedDB){autoplay();return}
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
 let pages=[],page=0,waiting=false;
 const $=q=>root.querySelector(q);
 const name=stop=>stop.p.names?.[lang()]||stop.name||stop.p.name;
 const step=()=>drive.stops[(drive.index+1)%drive.stops.length];
 const moving=()=>drive.moving;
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
    '<div id="rideText"></div>'+
    '<div id="ridePages"></div><div id="rideLinks"></div>'+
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
  $('#rideListen').disabled=moving();
  $('#rideAudioName').disabled=moving();
  $('#rideOrbit').setAttribute('aria-pressed',String(orbit));
  const depart=drive.index===drive.stops.length-1?tr('Return','Kembali','Volver'):tr('Next','Berikutnya','Siguiente');
  const word=moving()?tr('En route','Di jalan','En ruta'):depart;
  label(next,word);next.innerHTML='<span>'+word+'</span>'+icon(moving()?'route':'right');
  next.disabled=moving();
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
 function showPage(n){
  page=n;
  // Let a visitor finish reading at their own pace while the vehicle waits.
  // The timer highlights the current paragraph without taking away the others.
  $('#rideText').innerHTML=pages.map((q,i)=>'<p'+(i===n?' aria-current="true"':'')+'>'+esc(q.text)+'</p>').join('');
  $('#ridePages').innerHTML=pages.map((q,i)=>'<i class="'+(i===n?'current':'')+'"></i>').join('')+'<span>'+tr('Part','Bagian','Parte')+' '+(n+1)+' / '+pages.length+'</span>';
  if(n===0)$('#rideGuide').scrollTop=0
 }
 function photo(p,l){
  const img=photoAt(drive.current.id),figure=$('#ridePhoto');
  figure.hidden=!img;
  if(!img){figure.innerHTML='';return}
  const credit=(url,text)=>'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+esc(text)+'</a>';
  const label=img.remote?esc(img.title)+' · '+credit(img.source,img.author):img.path?credit(img.source,img.author)+' · '+(img.licenseUrl?credit(img.licenseUrl,img.license):esc(img.license)):
   tr('Simulated interior','Ilustrasi interior 3D','Interior simulado');
  figure.innerHTML='<a href="'+esc(img.path)+'" target="_blank" rel="noopener noreferrer"><img decoding="async" referrerpolicy="no-referrer" src="'+esc(img.path)+'" alt="'+esc(img.title)+'"></a><figcaption>'+label+'</figcaption>'
 }
 function detail(){
  const stop=drive.current,p=stop.p,l=lang(),guide=storyFor(p,l);
  const paragraphs=copyFor(stop,l);
  duration=0;
  pages=paragraphs.map(text=>{
   duration+=Math.max(p.arrival?10:0,pace(text));
   return {text,end:duration}
  });
  const target=Math.max(p.arrival?20:24,duration);
  for(const page of pages)page.end*=target/duration;
  duration=target;
  const total=drive.stops.length,i=drive.index+1;
  $('#rideCount').textContent=pad(i)+' / '+pad(total);
  $('.rideTrack i').style.transform='scaleX('+(i/total)+')';
  $('#rideName').textContent=name(stop);
  showPage(0);
  const {url,src}=tourAudio(stop,guide);
  currentUrl=url;
  $('#rideLinks').innerHTML=(url?guideLink(url,'YouVisit 360°','sphere'):'')+
   (guide.google?guideLink(guide.google,'Google Maps','pin'):'');
  selectAudio(stop.id,src);
  audioStatus();photo(p,l)
 }
 function arrive(){
  elapsed=0;paused=false;s.tourShot=stopShot(drive.current);
  if(folded)fold();
  detail();controls();stamp(drive.current.p);fx('bell')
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
  if(!moving())audioStatus()
  controls()
 }
 function next(){
  if(!drive||exit||moving()||studioActive()||!drive.advance())return;
  hush();currentUrl='';
  s.tourShot=null;paused=false;controls();
  $('#rideWhere').textContent=tr('On the way to','Menuju','En camino a');
  $('#rideName').textContent=name(drive.current);
  $('#rideText').innerHTML='<p>'+tr('The guide continues when we arrive.','Panduan dilanjutkan setelah kita tiba.','La guía continúa al llegar.')+'</p>';
  $('#rideLinks').innerHTML=$('#ridePages').innerHTML='';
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
   // the first narration before playback is allowed at a stationary stop.
   if(sound()&&autoGuide()&&channel()){
    local.src='guide26/gate.mp3';local.muted=true;
    local.play()?.catch(()=>{});local.pause();local.muted=false
   }
  }
  root=document.createElement('section');root.id='tourBoard';
  root.innerHTML=icon(kind==='busTour'?'bus':'cart')+'<span>'+tr('Boarding','Naik kendaraan','Subiendo')+' <b id="seats" aria-live="polite">0 / '+plan.total+'</b></span><button id="boardCancel">'+tr('Cancel','Batal','Cancelar')+'</button>';
  document.body.append(root);$('#boardCancel').onclick=stop;
  return true
 }
 function seated(){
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
   if(moving())return;
   if(folded)fold();
   if(playing())pauseVoice();else startGuide()
  };
  $('#rideAudioName').onclick=()=>{
   if(moving())return;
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
     hush();elapsed=0;showPage(0);paused=false;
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
   elapsed=0;s.tourShot=stopShot(drive.current);showPage(0);
   resumeVoice=false;hold(false);
   if(localSrc&&sound())readStop();
   meter()
  };
  $('#rideFold').onclick=fold;
  $('#rideLinks').onclick=$('#ridePhoto').onclick=e=>{
   const a=e.target.closest('a');if(!a)return;
   hold(true);

  };
  drive.tick(0,0);arrive();refresh();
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
  if(loading&&performance.now()-playStarted>12000){serial++;loading=false;voiceState='error';local?.pause();audioStatus()}
  if(boarding){
   const n=boarding.seated;
   if(boarding.tick(dt))seated();
   else if(n!==boarding.seated)$('#seats').textContent=boarding.seated+' / '+boarding.total;
   return
  }
  if(!drive)return;
  if(exit){if(exit.tick(dt))stop();return}
  if(!sound()){resumeVoice=false;pauseVoice();mediaClock=false}
  if(paused||studioActive())return;
  if(moving()){
   if(drive.tick(dt*(fast?2:1),0)){
    if(drive.index===0){leave();return}
    arrive()
   }
  }else{
   elapsed=mediaClock?progressAtStop()*duration:Math.min(duration,elapsed+dt);
   drive.tick(dt,0);
   if(orbit)s.tourShot=exteriorShot(drive.current,elapsed/duration);
   if(!mediaClock&&elapsed>=duration){next();return}
   const currentPage=pages.findIndex(p=>elapsed<p.end);
   const target=currentPage<0?pages.length-1:currentPage;
   if(target!==page)showPage(target)
  }
  meter()
 }
 function stop(){
  if(!drive&&!boarding)return;
  if(boarding){boarding.cancel();boarding=null}
  hush();
  const was=drive,walk=!!exit;
  drive=exit=null;fullUI=null;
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
 return {start,tick,get speaking(){return playing()},get active(){return !!(drive||boarding)},get passengers(){return boarding?.people??exit?.people},stop,key}
}
