import {scripts} from './stopVoice.js';
import {translations} from './guideTranslations.js';
// This switch is for recordings only. Never inherit a device-reader opt-in.
// A deliberate earlier opt-out of autoplay is still respected.
const key='vandy.guide.recordings.auto.v2';
let pref=true;
try{const db=globalThis.localStorage;pref=(db?.getItem(key)??db?.getItem('vandy.fullGuide.auto.v1'))!=='0'}catch{}
export const autoGuide=()=>pref;
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
export function guideControls(){
 return '<div class="fullGuide"><button type="button" data-full-read></button>'+
  '<button type="button" data-full-auto aria-pressed="false"></button>'+
  '<div data-audio-position hidden><input type="range" min="0" max="1" step="0.05" value="0" data-guide-seek><output data-guide-time></output></div>'+
  '<small data-full-note role="status" aria-live="polite"></small>'+
  '<details class="spokenCopy" hidden><summary data-script-label></summary><div data-guide-script hidden></div>'+
  '<details data-guide-original hidden><summary></summary><div lang="en"></div></details></details></div>'
}
export function attachGuide(host,l,{start,stop,playing,autoOff,seek,unmute,external=false}){
 const tr=(...values)=>values[l];
 const button=host.querySelector('[data-full-read]'),toggle=host.querySelector('[data-full-auto]'),note=host.querySelector('[data-full-note]');
 const row=host.querySelector('[data-audio-position]'),bar=host.querySelector('[data-guide-seek]'),stamp=host.querySelector('[data-guide-time]');
 const script=host.querySelector('[data-guide-script]'),wrap=host.querySelector('.spokenCopy');
 const original=host.querySelector('[data-guide-original]'),heading=host.querySelector('[data-script-label]');
 let lastId;
 let source=external?'external':'recording',mode='ready';
 function paint(){
  const active=playing(),remote=source==='external';
  const label=source==='personal'?tr('My recording','Rekamanku','Mi grabación'):tr('Listen · EN','Dengarkan · EN','Escuchar · EN');
  const title=remote?'YouVisit ↗':mode==='muted'&&unmute?tr('Turn sound on & play','Aktifkan suara & putar','Activar sonido y escuchar'):active?tr('Pause','Jeda','Pausar'):mode==='paused'?tr('Resume','Lanjutkan','Reanudar'):mode==='ended'?tr('Replay','Putar lagi','Repetir'):label;
  button.textContent=(remote?'':active?'Ⅱ ':'▶ ')+title;
  button.title=remote?tr('Open the student guide on YouVisit','Buka panduan mahasiswa di YouVisit','Abre la guía en YouVisit'):title;
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-pressed',String(active));
  toggle.setAttribute('aria-pressed',String(autoGuide()));
  toggle.textContent=tr('Auto','Otomatis','Auto')+' · '+(autoGuide()?tr('On','Aktif','Sí'):tr('Off','Nonaktif','No'));
  toggle.title=tr('Play recordings when you arrive','Putar rekaman saat tiba','Reproducir grabaciones al llegar');
  toggle.setAttribute('aria-label',toggle.title);
  note.textContent=mode==='muted'?tr('Turn on sound to listen.','Aktifkan suara untuk mendengarkan.','Activa el sonido para escuchar.'):
   mode==='error'?tr('Tap Listen to play the recording.','Ketuk Dengarkan untuk memutar rekaman.','Pulsa Escuchar para oír la grabación.'):
   remote?tr('Listen to the student guide on YouVisit.','Dengarkan pemandu mahasiswa di YouVisit.','Escucha la guía estudiantil en YouVisit.'):
   source==='personal'?tr('Your saved guide','Rekaman pribadimu','Tu guía guardada'):
   ''
 }
 function progress(now,duration){
  if(!row||!bar||!stamp)return;
  row.hidden=!seek||source==='external'||!(duration>0&&Number.isFinite(duration));
  if(row.hidden)return;
  bar.max=duration;bar.value=now;
  stamp.textContent=clock(now)+' / '+clock(duration);
  bar.setAttribute('aria-valuetext',stamp.textContent)
 }
 if(bar&&seek){
  bar.setAttribute('aria-label',tr('Seek in recording','Geser posisi rekaman','Avanzar o retroceder'));
  bar.oninput=()=>seek(Number(bar.value))
 }
 function setSource(kind,id){
  if(script){
   const phrase=kind==='recording'&&id?(l===0?scripts[id]:translations[id]?.[l-1]):'';
   script.hidden=!phrase;
   script.lang=['en','id','es'][l];
   script.textContent=phrase||'';
   if(wrap){wrap.hidden=!phrase;if(lastId!==id)wrap.open=false}
   if(heading)heading.textContent=tr('Full transcript','Transkrip & terjemahan','Transcripción y traducción');
   if(original){
    original.hidden=!phrase||l===0;
    if(lastId!==id)original.open=false;
    const summary=original.querySelector?.('summary'),copy=original.querySelector?.('div');
    if(summary)summary.textContent=tr('English transcript','Transkrip lengkap · Inggris','Transcripción completa · Inglés');
    if(copy)copy.textContent=phrase&&l!==0?scripts[id]:''
   }
   lastId=id
  }
  source=kind;mode='ready';progress(0,0);paint()
 }
 function status(next){mode=next;if(next==='ready')progress(0,0);paint()}
 button.onclick=()=>{
  if(playing())stop();
  else{
   if(mode==='muted'&&unmute)unmute();
   start()
  }
  paint()
 };
 toggle.onclick=()=>{
  pref=!pref;try{globalThis.localStorage?.setItem(key,pref?'1':'0')}catch{}
  if(!pref)autoOff?.();
  else if(source!=='external'&&!playing())start();
  paint()
 };
 setSource(source);
 return {paint,status,progress,setSource}
}
