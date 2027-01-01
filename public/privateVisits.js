// Optional, pseudonymous play analytics. Nothing is sent before an affirmative
// choice. No nickname, avatar, free text, location, email, or device traits.
const service=globalThis.location?.origin==='https://tonci213.github.io'
 ? 'https://vandy-nashville-simulator.toncirafael.chatgpt.site' : '';
const consentKey='vu-analytics-choice-v2', browserKey='vu-analytics-browser-v2', savedKey='vu-analytics-profile-v2';
const stages=new Set(['visit','move','undergrad','gradMove','master','phdMove','phd','alumni']);
const local=(k,d=null)=>{try{return localStorage.getItem(k)??d}catch{return d}};
const put=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}};
const uuid=()=>globalThis.crypto?.randomUUID?.()||null;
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
let opted=false,profileSaved=false;
function supported(){return !!uuid()&&typeof globalThis.fetch==='function'}
function getGame(){try{return opts?.snapshot?.()||{}}catch{return {}}}
function setRow(now=Date.now()){
 const day=chicagoDay(now);
 if(row&&row.day===day)return;
 if(row)send(row,true);
 row=newAnalyticsDay(day,session);
 row.profileSaved=Number(profileSaved);
 previous=now;prior={running:false,progress:null}
}
function tick(){
 if(!opted||!row)return;
 const now=Date.now(),snap=getGame();
 setRow(now);
 prior=applyAnalyticsTick(row,{now,previous,lastInteraction,running:!!snap.running,student:!!snap.student,hidden:!!document.hidden,paused:!!snap.paused,lang:opts.lang(),game:snap.game},prior);
 previous=now;row.sample++;dirty=true
}
function payload(r){
 return {version:2,browser,sid:r.sid,day:r.day,clicks:integer(r.clicks,100000),starts:integer(r.starts,1000),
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
 if(!opted||!row||sending)return;
 tick();if(!dirty)return;
 sending=true;dirty=false;
 try{if(!await send())dirty=true}finally{sending=false}
}
function enable(){
 if(opted||!supported())return;
 browser=local(browserKey)||uuid();session=uuid();
 if(!browser||!session)return;
 put(browserKey,browser);put(consentKey,'yes');
 profileSaved=local(savedKey)==='1';
 opted=true;lastInteraction=Date.now();setRow();dirty=true;
 timer=setInterval(tick,5000);flush();renderConsent()
}
function disable(){
 // Stop sending immediately. Keep prior server-side aggregate records;
 // discard the local identifier so future re-enabling is a new browser key.
 opted=false;clearInterval(timer);timer=null;row=null;browser=session=null;dirty=false;
 put(consentKey,'no');put(browserKey,null);put(savedKey,null);profileSaved=false;renderConsent()
}
function interaction(e){
 if(!opted||!e.isTrusted)return;
 if(e.target?.closest?.('#analyticsConsent,[data-analytics-settings]'))return;
 lastInteraction=Date.now();
 if(e.type==='click'&&row){row.clicks++;row.sample++;dirty=true}
}
function t(...choices){return choices[opts?.lang?.()]??choices[0]}
let settingsButton;
function renderConsent(){
 const home=document.getElementById('home');if(!home)return;
 const old=document.getElementById('analyticsConsent');old?.remove();
 if(!settingsButton){
  const foot=home.querySelector('.homeFoot')||home;
  settingsButton=document.createElement('button');settingsButton.type='button';settingsButton.dataset.analyticsSettings='1';
  settingsButton.className='glass analyticsSettings';settingsButton.onclick=()=>renderConsent(true);
  foot.append(settingsButton)
 }
 settingsButton.textContent=t('Privacy statistics','Privasi statistik','Privacidad de estadísticas');
 const force=arguments[0]===true;
 if(!force&&(local(consentKey)||opts?.dismissed))return;
 const el=document.createElement('aside');el.id='analyticsConsent';el.setAttribute('aria-label',t('Optional analytics','Statistik opsional','Estadísticas opcionales'));
 el.innerHTML='<strong>'+t('Help improve this simulation?','Bantu kembangkan simulator?','¿Ayudar a mejorar este simulador?')+'</strong><p>'+
 t('Optional analytics share an anonymous browser ID, clicks, active play time and game level. No name or personal details. Play normally without sharing. Change your choice anytime here.','Statistik opsional memakai ID browser acak, jumlah klik, waktu bermain aktif dan level gim. Tanpa nama atau data pribadi. Kamu tetap bisa bermain tanpa berbagi. Pilihan bisa diubah kapan saja di sini.','Las estadísticas opcionales usan un ID aleatorio del navegador, clics, tiempo de juego activo y nivel. Sin nombre ni datos personales. Puedes jugar sin compartir y cambiar tu elección aquí.')+'</p><div><button type="button" data-analytics-yes>'+t('Allow anonymous stats','Izinkan statistik anonim','Permitir estadísticas anónimas')+'</button><button type="button" data-analytics-no>'+t('Do not share','Jangan bagikan','No compartir')+'</button></div>';
 home.append(el);
 el.querySelector('[data-analytics-yes]').onclick=()=>{opts.dismissed=true;enable();el.remove()};
 el.querySelector('[data-analytics-no]').onclick=()=>{opts.dismissed=true;disable();el.remove()}
}
export function startVisits(options){
 if(opts)return;opts=options||{lang:()=>0,snapshot:()=>({})};
 if(!supported())return;
 for(const ev of ['click','pointerdown','pointermove','touchmove','keydown'])document.addEventListener(ev,e=>{if(ev!=='pointermove'||e.buttons)interaction(e)},{capture:true,passive:true});
 window.addEventListener('online',flush);
 document.addEventListener('visibilitychange',()=>{if(!opted)return;if(document.hidden){tick();send(row,true)}else {previous=Date.now();lastInteraction=0;flush()}});
 window.addEventListener('pagehide',()=>{if(opted){tick();send(row,true)}});
 setInterval(flush,20000);
 // Language changes update the label without opening a selection panel.
 window.addEventListener('focus',()=>{if(settingsButton)settingsButton.textContent=t('Privacy statistics','Privasi statistik','Privacidad de estadísticas')});
 if(local(consentKey)==='yes')enable();else renderConsent()
}
export function savePrivateProfile(){
 // The existing avatar save remains local. No avatar fields are transmitted.
 if(!opted||!row)return;
 if(!profileSaved)row.profileNew=1;
 profileSaved=true;put(savedKey,'1');row.profileSaved=1;row.sample++;dirty=true;flush()
}

export function openAnalyticsSettings({show,back}){
 const label=t('Privacy statistics','Privasi statistik','Privacidad de estadísticas');
 show('<h3>'+label+'</h3><p>'+t('Optional statistics include an anonymous browser ID, clicks, active playtime and game progress. No names, avatar, location or chat data. You may continue playing without sharing.','Statistik opsional mencakup ID browser acak, klik, waktu bermain aktif dan progres gim. Tanpa nama, avatar, lokasi atau percakapan. Kamu tetap dapat bermain tanpa berbagi.','Las estadísticas opcionales incluyen ID aleatorio, clics, tiempo de juego activo y progreso. Sin nombres, apariencia, ubicación ni chat. Puedes seguir jugando sin compartir.')+'</p><p>'+t('Current choice: ','Pilihan saat ini: ','Elección actual: ')+(opted?t('Sharing enabled','Berbagi aktif','Compartir activado'):t('Not sharing','Tidak berbagi','No compartir'))+'</p><div class="stack"><button class="primary" id="analyticsAllow" data-analytics-settings>'+t('Allow anonymous stats','Izinkan statistik anonim','Permitir estadísticas anónimas')+'</button><button class="neutral" id="analyticsDeny" data-analytics-settings>'+t('Stop sharing','Hentikan berbagi','Dejar de compartir')+'</button><button class="neutral" id="analyticsBack" data-analytics-settings>'+t('Back','Kembali','Volver')+'</button></div>');
 document.getElementById('analyticsAllow').onclick=()=>{enable();back()};
 document.getElementById('analyticsDeny').onclick=()=>{disable();back()};
 document.getElementById('analyticsBack').onclick=back
}
