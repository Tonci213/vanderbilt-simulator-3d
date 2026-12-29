// Optional system speech. Only an automatic-reading preference is persisted, never audio.
const locales=['en-US','id-ID','es-ES'];
const setting='vandy.fullGuide.auto.v1';
let choice=null;
try{choice=globalThis.localStorage?.getItem(setting)??null}catch{}
export const autoFull=()=>choice==='1'||choice===null&&!!globalThis.speechSynthesis&&!!globalThis.SpeechSynthesisUtterance;
export const defaultClips=()=>choice===null;
function prefer(on){
 choice=on?'1':'0';
 try{globalThis.localStorage?.setItem(setting,choice)}catch{}
}
export function guideControls(){
 return '<div class="fullGuide"><button type="button" data-full-read aria-pressed="false"></button>'+
  '<button type="button" data-full-auto aria-pressed="false"></button>'+
  '<small data-full-note role="status" aria-live="polite"></small></div>'
}
export function attachGuide(host,l,{start,stop,playing,autoOff}){
 const tr=(...values)=>values[l];
 const button=host.querySelector('[data-full-read]'),toggle=host.querySelector('[data-full-auto]'),note=host.querySelector('[data-full-note]');
 const language=['EN','ID','ES'][l];
 function paint(){
  const reading=playing();
  button.textContent=reading?tr('Stop reading','Hentikan','Detener'):tr('Read full','Baca lengkap','Leer todo');
  button.setAttribute('aria-pressed',String(reading));
  button.title=tr('Read every paragraph in the selected language with your device voice.','Bacakan semua paragraf dengan suara perangkat sesuai bahasa pilihan.','Leer todos los párrafos con la voz del dispositivo en el idioma elegido.');
  toggle.setAttribute('aria-pressed',String(autoFull()));
  toggle.textContent=tr('Auto','Otomatis','Auto')+' · '+(autoFull()?tr('On','Aktif','Sí'):tr('Off','Nonaktif','No'));
  toggle.title=tr('Read automatically at each stop. Saved recordings play first.','Bacakan otomatis di setiap lokasi. Rekaman tersimpan diutamakan.','Leer al llegar a cada parada. Se da prioridad a tus grabaciones.');
  toggle.setAttribute('aria-label',toggle.title);
 }
 function status(mode){
  paint();
  note.textContent=mode==='error'?tr('Device voice unavailable. Try the EN summary or YouVisit where available.','Suara bahasa Indonesia belum tersedia. Pilih panduan EN atau YouVisit jika tersedia.','Voz en español no disponible. Elige el resumen en inglés o YouVisit si está disponible.'):
   mode==='summary'?tr('Short EN summary','Ringkasan singkat · EN','Resumen breve · EN'):
   mode==='muted'?tr('Turn on sound to listen.','Aktifkan suara untuk mendengarkan.','Activa el sonido para escuchar.'):
   mode==='speaking'?tr('Device voice','Suara perangkat','Voz del dispositivo')+' · '+language:
   mode==='paused'?tr('Reading paused','Bacaan dijeda','Lectura en pausa'):
   mode==='ready'&&choice===null&&!autoFull()?tr('Read full enables automatic reading at future stops.','Baca lengkap mengaktifkan suara otomatis di lokasi berikutnya.','Leer todo activa la lectura automática en las próximas paradas.'):'';
 }
 button.onclick=()=>{
  if(playing()){stop();return}
  if(choice===null)prefer(true);
  start();paint()
 };
 toggle.onclick=()=>{
  prefer(!autoFull());
  if(autoFull())start();
  else{if(playing())stop();autoOff?.();status('')}
  paint()
 };
 status(playing()?'speaking':'ready');
 return {status,paint}
}

// Each utterance is short enough for engines that drop long passages. Cancel
// invalidates all callbacks, including delayed voice discovery and old onend.
export function createReader(){
 let run=null;
 function stop(){
  const old=run;if(!old)return;
  run=null;clearTimeout(old.timer);
  old.api?.removeEventListener?.('voiceschanged',old.voices);
  if(old.current){
   old.current.onend=old.current.onerror=old.current.onstart=null;
   try{old.api.cancel()}catch{}
  }
 }
 function speak(paragraphs,l,{page=()=>{},done=()=>{},from=0}={}){
  stop();
  const api=globalThis.speechSynthesis;
  const locale=locales[l];
  if(!api?.getVoices||!globalThis.SpeechSynthesisUtterance||!locale){done(false);return}
  const parts=[];
  paragraphs.forEach((paragraph,index)=>{
   let line=paragraph.trim();
   while(line){
    let cut=line.length;
    if(cut>155){
     const sentence=[...line.slice(0,156).matchAll(/[.!?;,:]\s/g)].at(-1);
     cut=sentence?.index>30?sentence.index+1:line.lastIndexOf(' ',155);
     if(cut<=0)cut=155;
    }
    parts.push({index,text:line.slice(0,cut).trim()});line=line.slice(cut).trim()
   }
  });
  const q=run={api,pos:from,started:from>0};
  const finish=ok=>{if(run===q){stop();done(ok,q.started)}};
  function next(){
   if(run!==q)return;
   const part=parts[q.pos];
   if(!part)return finish(true);
   if(globalThis.document?.hidden)return finish(false);
   try{
    const u=q.current=new SpeechSynthesisUtterance(part.text);
    u.lang=q.voice.lang;u.voice=q.voice;u.rate=1;
    const valid=()=>run===q&&q.current===u;
    const expire=ms=>{clearTimeout(q.timer);q.timer=setTimeout(()=>{if(valid())finish(false)},ms)};
    u.onstart=()=>{if(valid()){q.started=true;page(part.index);expire(Math.max(15000,part.text.length*180))}};
    u.onerror=()=>{if(valid())finish(false)};
    u.onend=()=>{if(valid()){clearTimeout(q.timer);q.current=null;q.pos++;next()}};
    expire(5200);api.resume?.();api.speak(u)
   }catch{finish(false)}
  }
  q.voices=()=>{
   if(run!==q||q.voice)return;
   let voices;try{voices=api.getVoices()}catch{return finish(false)}
   if(!voices?.length)return;
   const match=voices.filter(v=>v.lang?.toLowerCase().split(/[-_]/)[0]===locale.slice(0,2));
   const score=v=>(v.localService?4:0)+(v.lang===locale?2:0)+(v.default?1:0);
   q.voice=match.sort((a,b)=>score(b)-score(a))[0];
   if(!q.voice)return finish(false);
   clearTimeout(q.timer);api.removeEventListener?.('voiceschanged',q.voices);
   next()
  };
  q.timer=setTimeout(()=>finish(false),1800);
  api.addEventListener?.('voiceschanged',q.voices);
  q.voices()
 }
 return {speak,stop,get active(){return !!run},get position(){return run?.pos??0}}
}
