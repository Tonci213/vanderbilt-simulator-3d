// Minimal first-party pseudonymous play analytics with a visible opt-out.
// Anonymous by default; a separate explicit choice can share only a game nickname.
const service=globalThis.location?.origin==='https://tonci213.github.io'
 ? 'https://vandy-nashville-simulator.toncirafael.chatgpt.site' : '';
const consentKey='vu-analytics-choice-v2', browserKey='vu-analytics-browser-v2', savedKey='vu-analytics-profile-v2';
const nameKey='vu-analytics-nickname-v1',removeKey='vu-analytics-nickname-removals-v1';
const stages=new Set(['visit','move','undergrad','gradMove','master','phdMove','phd','alumni']);
const local=(k,d=null)=>{try{return localStorage.getItem(k)??d}catch{return d}};
const put=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}};
const uuid=()=>globalThis.crypto?.randomUUID?.()||null;
// Respect the previous choice and explicit browser privacy signals.
export function analyticsAllowed(choice,privacy={}){
 return choice!=='no'&&privacy.globalPrivacyControl!==true&&privacy.doNotTrack!=='1'&&privacy.doNotTrack!=='yes'
}
const permitted=()=>analyticsAllowed(local(consentKey),globalThis.navigator||{});
const integer=(n,max)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
const chicagoDay=n=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(n);
const emptyProgress=()=>({level:0,stage:'',year:0,mission:0,limit:0});
export function sanitizeProgress(game){
 if(!game?.profile)return emptyProgress();
 const stage=stages.has(game.stage)?game.stage:'';
 const level=integer(game.level??((game.completedLevels?.length||0)+1),20);
 if(!stage||!level)return emptyProgress();
 const limit=integer(game.limit||10,20)||10;
 return {level,stage,year:integer(game.profile.year,20),mission:integer(game.step,limit),limit}
}
export function newAnalyticsDay(day,sid){
 return {day,sid,clicks:0,starts:0,tourStarts:0,studentStarts:0,tourSeconds:0,studentSeconds:0,missionCompletions:0,profileSaved:0,profileNew:0,sample:0,played:0,mode:'home',language:'en',progress:emptyProgress()}
}
export function applyAnalyticsTick(row,{now,previous,lastInteraction,running,student,hidden,paused=false,lang,game},prior){
 const dt=Math.min(6,Math.max(0,(now-previous)/1000));
 const live=running&&!hidden&&!paused;
 row.language=['en','id','es'][lang]||'en';
 row.mode=running?(student?'student':'tour'):'home';
 if(running&&!prior.running){
  row.starts++;if(student)row.studentStarts++;else row.tourStarts++;
 }
 row.played||=live?1:0;
 if(live&&now-lastInteraction<=60000){
  if(student)row.studentSeconds+=dt;else row.tourSeconds+=dt;
 }
 const p=sanitizeProgress(game);
 if(p.level){
  // Count only newly completed missions observed while playing, not pre-
  // existing saved progress, resets, or the initial save loaded on launch.
  const prev=prior.progress;
  if(live&&student&&prior.running&&prev?.level){
   if(p.level===prev.level&&p.stage===prev.stage&&p.year===prev.year)row.missionCompletions+=Math.max(0,p.mission-prev.mission);
   else if(p.level===prev.level+1)row.missionCompletions+=Math.max(0,prev.limit-prev.mission)+p.mission;
  }
  row.progress=p;
 }
 return {running:!!running,progress:p}
}
let row=null,opts=null,session=null,browser=null,previous=0,lastInteraction=0,prior={running:false,progress:null},timer=null,sending=false,dirty=false;
let opted=false,profileSaved=false,play=null;
export function shareNameEnabled(){return opted&&permitted()&&!!local(nameKey)}
export function nameSharingAvailable(){return opted&&permitted()}
function savedName(){try{return JSON.parse(local(nameKey)||'null')}catch{return null}}
function removals(){try{return JSON.parse(local(removeKey)||'[]')}catch{return []}}
function aliasRequest(op,key,nickname){
 return fetch(service+'/api/game-analytics-name',{method:'POST',credentials:'omit',mode:'cors',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',
 headers:{'Content-Type':service?'text/plain;charset=UTF-8':'application/json'},body:JSON.stringify({op,browser:key,nickname}),keepalive:true}).then(r=>r.status===204,()=>false)
}
function revokeName(){
 const old=savedName();if(!old?.browser)return;
 put(nameKey,null);
 const pending=[...new Set([...removals(),old.browser])];put(removeKey,JSON.stringify(pending));
 syncAlias()
}
let aliasSending=false;
async function syncAlias(){
 if(aliasSending)return;aliasSending=true;
 try{
  for(const id of removals())if(await aliasRequest('remove',id,''))put(removeKey,JSON.stringify(removals().filter(x=>x!==id)));
  const n=savedName();if(opted&&permitted()&&n?.browser===browser&&!n.sent){
   if(await aliasRequest('share',n.browser,n.nickname)){
    const latest=savedName();if(latest?.browser===n.browser){latest.sent=true;put(nameKey,JSON.stringify(latest))}
   }
  }
 }finally{aliasSending=false}
}
function rotateBrowser(){
 if(!opted)return false;
 const next=uuid(),sid=uuid();if(!next||!sid)return false;
 tick();send(row,true);browser=next;session=sid;play=null;put(browserKey,browser);row=null;setRow();dirty=true;return true
}
function configureNickname(name,share){
 const previous=savedName(),v=typeof name==='string'?name.normalize('NFC').trim():'';
 const safe=v&&[...v].length<=20&&/^\p{L}[\p{L}\p{M}]*(?:-\p{L}[\p{L}\p{M}]*)*$/u.test(v);
 if(!share||!safe||!nameSharingAvailable()){
  if(previous){revokeName();rotateBrowser()}
  return
 }
 if(previous?.browser===browser&&previous.nickname===v){syncAlias();return}
 if(previous)revokeName();
 if(!rotateBrowser())return;
 put(nameKey,JSON.stringify({browser,nickname:v,sent:false}));
 syncAlias()
}
function supported(){return typeof globalThis.crypto?.randomUUID==='function'&&typeof globalThis.fetch==='function'}
function getGame(){try{return opts?.snapshot?.()||{}}catch{return {}}}
function setRow(now=Date.now()){
 const day=chicagoDay(now);
 if(row&&row.day===day)return;
 if(row)send(row,true);
 row=newAnalyticsDay(day,session);
 row.profileSaved=Number(profileSaved);
 previous=now;prior={running:false,progress:null}
}
// One random ID per entry to the playable world; no personal account or client clock.
// A hidden/closed tab does not prove the player clicked Exit.
export function advancePlaySession(current,{running,student,hidden,paused,delta},newId=uuid){
 const mode=student?'student':'tour';
 if(!running){
  if(current&&current.state!=='ended')return {...current,seq:current.seq+1,state:'ended'};
  return current;
 }
 const state=hidden?'hidden':paused?'paused':'playing';
 if(!current||current.state==='ended'){
  const id=newId();return id?{id,seq:1,state,mode,active:0}:null;
 }
 return {...current,seq:current.seq+1,state,mode,active:Math.min(172800,current.active+Math.max(0,delta))};
}
function tick(forceHidden=false){
 if(!opted||!row)return;
 const now=Date.now(),snap=getGame(),hidden=forceHidden||!!document.hidden;
 setRow(now);
 const seconds=row.studentSeconds+row.tourSeconds;
 prior=applyAnalyticsTick(row,{now,previous,lastInteraction,running:!!snap.running,student:!!snap.student,hidden,paused:!!snap.paused,lang:opts.lang(),game:snap.game},prior);
 const old=play;
 play=advancePlaySession(play,{running:!!snap.running,student:!!snap.student,hidden,paused:!!snap.paused,delta:row.studentSeconds+row.tourSeconds-seconds});
 previous=now;row.sample++;dirty=true;
 // Send transitions promptly, while normal 20-second heartbeats cover active play.
 if(play&&(!old||play.id!==old.id||play.state!==old.state))send(row,true);
}
function payload(r){
 return {version:4,browser,sid:r.sid,day:r.day,play:play?{...play,active:integer(play.active,172800)}:null,clicks:integer(r.clicks,100000),starts:integer(r.starts,1000),
  tourStarts:integer(r.tourStarts,1000),studentStarts:integer(r.studentStarts,1000),tourSeconds:integer(r.tourSeconds,86400),
  studentSeconds:integer(r.studentSeconds,86400),missionCompletions:integer(r.missionCompletions,2000),
  profileSaved:r.profileSaved?1:0,profileNew:r.profileNew?1:0,sample:integer(r.sample,1000000),played:r.played?1:0,mode:r.mode,language:r.language,...r.progress}
}
function send(r=row,keepalive=false){
 if(!opted||!r||!browser)return Promise.resolve(false);
 const body=JSON.stringify(payload(r));
 return fetch(service+'/api/game-analytics',{method:'POST',credentials:'omit',mode:'cors',redirect:'error',referrerPolicy:'no-referrer',
  headers:{'Content-Type':service?'text/plain;charset=UTF-8':'application/json'},cache:'no-store',body,keepalive,signal:keepalive?undefined:AbortSignal.timeout(10000)})
  .then(res=>res.status===204,()=>false)
}
async function flush(){
 syncAlias();
 if(!opted||!row||sending)return;
 tick();if(!dirty)return;
 sending=true;dirty=false;
 try{if(!await send())dirty=true}finally{sending=false}
}
function enable(explicit=false){
 if(opted||!supported())return;
 if(!analyticsAllowed(explicit?'yes':local(consentKey),globalThis.navigator||{}))return;
 browser=local(browserKey)||uuid();session=uuid();
 if(!browser||!session)return;
 put(browserKey,browser);if(explicit)put(consentKey,'yes');
 profileSaved=local(savedKey)==='1';
 opted=true;lastInteraction=Date.now();setRow();dirty=true;
 timer=setInterval(tick,5000);renderDisclosure();flush()
}
function disable(persist=true){
 revokeName();
 // Stop sending immediately. Keep prior server-side aggregate records;
 // discard the local identifier so future re-enabling is a new browser key.
 opted=false;clearInterval(timer);timer=null;row=null;play=null;browser=session=null;dirty=false;
 if(persist)put(consentKey,'no');put(browserKey,null);put(savedKey,null);profileSaved=false;renderDisclosure()
}
function interaction(e){
 if(!opted||!e.isTrusted)return;
 if(e.target?.closest?.('#analyticsNotice,[data-analytics-settings]'))return;
 lastInteraction=Date.now();
 if(e.type==='click'&&row){row.clicks++;row.sample++;dirty=true}
}
function t(...choices){return choices[opts?.lang?.()]??choices[0]}
let settingsButton,noticeText;
function renderDisclosure(){
 const home=document.getElementById('home');if(!home)return;
 if(!settingsButton){
  const foot=home.querySelector('.homeFoot')||home;
  const disclosure=document.createElement('aside');disclosure.id='analyticsNotice';disclosure.setAttribute('aria-label',t('Browser-linked game statistics','Statistik gim terkait browser','Estadísticas vinculadas al navegador'));
  noticeText=document.createElement('span');settingsButton=document.createElement('button');settingsButton.type='button';settingsButton.dataset.analyticsSettings='1';
  settingsButton.className='glass analyticsSettings';settingsButton.onclick=()=>{if(opted)disable();else enable(true)};
  disclosure.append(noticeText,settingsButton);foot.append(disclosure)
 }
 noticeText.textContent=opted?t('Game statistics: random browser ID, clicks, session times, active time, level and approximate country.','Statistik gim: ID browser acak, klik, jam sesi, waktu aktif, level dan perkiraan negara.','Estadísticas: ID aleatorio del navegador, clics, horas de sesión, tiempo activo, nivel y país aproximado.'):
   t('Anonymous statistics are off.','Statistik anonim nonaktif.','Las estadísticas anónimas están desactivadas.');
 settingsButton.textContent=opted?t('Turn off','Nonaktifkan','Desactivar'):t('Turn on','Aktifkan','Activar');
 settingsButton.disabled=!opted&&!analyticsAllowed('yes',globalThis.navigator||{});
 if(settingsButton.disabled)noticeText.textContent=t('Statistics off — browser privacy preference.','Statistik nonaktif — preferensi privasi browser.','Estadísticas desactivadas — preferencia de privacidad del navegador.');
}
export function startVisits(options){
 if(opts)return;opts=options||{lang:()=>0,snapshot:()=>({})};
 if(!supported())return;
 for(const ev of ['click','pointerdown','pointermove','touchmove','keydown'])document.addEventListener(ev,e=>{if(ev!=='pointermove'||e.buttons)interaction(e)},{capture:true,passive:true});
 window.addEventListener('online',flush);
 document.addEventListener('visibilitychange',()=>{if(!opted)return;if(document.hidden){tick();send(row,true)}else {previous=Date.now();lastInteraction=0;flush()}});
 window.addEventListener('pagehide',()=>{if(opted){tick(true);send(row,true)}});
 setInterval(flush,20000);
 // Language changes update the label without opening a selection panel.
 window.addEventListener('focus',renderDisclosure);
 window.addEventListener('storage',e=>{if(e.key===consentKey){if(!permitted()&&opted)disable(false);else if(permitted()&&!opted)enable()}});
 // Automatic measurement by default; a previously declined choice or
 // Global Privacy Control / Do Not Track prevents any request or new ID.
 if(permitted())enable();else renderDisclosure()
}
export function savePrivateProfile(profile,study,shareNickname=false){
 configureNickname(profile?.name,shareNickname);
 // Remaining avatar fields stay local. Only explicit nickname consent is sent.
 if(!opted||!row)return;
 if(!profileSaved)row.profileNew=1;
 profileSaved=true;put(savedKey,'1');row.profileSaved=1;row.sample++;dirty=true;flush()
}

export function openAnalyticsSettings({show,back}){
 const label=t('Privacy statistics','Privasi statistik','Privacidad de estadísticas');
 show('<h3>'+label+'</h3><p>'+t('First-party browser-linked statistics are counted automatically by default: a random browser ID, clicks, observed session start/end times, active playtime and game progress. Nickname sharing is optional in your avatar profile; if enabled, only the game owner can see it alongside future activity. Approximate country is counted separately from your profile; no raw IP, precise location, email, avatar appearance or chat is stored. Turn this off anytime to stop future reporting; previous records stay. Gameplay remains available.','Statistik pihak pertama terkait browser dihitung otomatis: ID browser acak, klik, waktu mulai/selesai sesi yang teramati, durasi aktif dan progres gim. Nama panggilan opsional di profil avatar; jika diaktifkan, hanya pemilik gim yang melihatnya bersama aktivitas berikutnya. Perkiraan negara dihitung terpisah dari profil; tanpa alamat IP mentah, lokasi persis, email, avatar atau percakapan. Nonaktifkan kapan saja untuk menghentikan pelaporan berikutnya; catatan sebelumnya tetap ada. Permainan tetap tersedia.','Las estadísticas propias vinculadas al navegador se cuentan automáticamente: ID aleatorio, clics, horas observadas de inicio/fin de sesión, tiempo de juego activo y progreso. El apodo es opcional en tu perfil y solo el propietario lo verá junto con la actividad futura. El país aproximado se cuenta por separado del perfil; no se guardan IP, ubicación precisa, correo, apariencia ni chat. Puedes desactivarlas para detener futuros envíos; los registros anteriores se conservan. Puedes seguir jugando.')+'</p><p>'+t('Current choice: ','Pilihan saat ini: ','Elección actual: ')+(opted?t('Sharing enabled','Berbagi aktif','Compartir activado'):t('Not sharing','Tidak berbagi','No compartir'))+'</p><div class="stack"><button class="primary" id="analyticsAllow" data-analytics-settings>'+t('Turn on anonymous stats','Aktifkan statistik anonim','Activar estadísticas anónimas')+'</button><button class="neutral" id="analyticsDeny" data-analytics-settings>'+t('Stop sharing','Hentikan berbagi','Dejar de compartir')+'</button><button class="neutral" id="analyticsBack" data-analytics-settings>'+t('Back','Kembali','Volver')+'</button></div>');
 const allow=document.getElementById('analyticsAllow');allow.disabled=!analyticsAllowed('yes',globalThis.navigator||{});allow.onclick=()=>{enable(true);back()};
 document.getElementById('analyticsDeny').onclick=()=>{disable();back()};
 document.getElementById('analyticsBack').onclick=back
}
