import {envelopes} from './envelopes.js';
import {takes} from './dub.js';
// Speech is synchronized to the active line. Cancel on exit, replay or language switch.
const locales=['en-US','id-ID','es-ES'];
let version=0,current=null,timer=0,audio=null;
const api=()=>globalThis.speechSynthesis;
let voices=[];
export function warmVoices(){
 try {voices=api()?.getVoices()||[];}catch{}
}
warmVoices();
api()?.addEventListener?.('voiceschanged',warmVoices);
export function stopSpeech(){
 version++;clearTimeout(timer);
 if(audio){audio.pause();audio=null}
 if(current){current.onend=current.onerror=current.onstart=null;current=null;try{api()?.cancel()}catch{}}
}
export function mouth(){
 if(!audio||audio.paused)return;
 const e=envelopes[audio.clip];
 if(!e)return;
 const t=audio.currentTime*25+.55,i=Math.floor(t),frac=t-i;
 const at=n=>((e.charCodeAt(n)||65)-65)/25;
 return at(i)*(1-frac)+at(i+1)*frac
}
const cached=new Map();
export function prime(clip){
 if(!clip||typeof Audio==='undefined'||cached.has(clip))return;
 if(cached.size>=3)cached.delete(cached.keys().next().value);
 const a=new Audio('voices/'+clip+'.mp3');a.preload='auto';cached.set(clip,a);
}
function pick(locale,gender,variant){
 const match=voices.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===locale.slice(0,2));
 const f=/female|woman|damayanti|gadis|siti|zira|sara|samantha|victoria|paulina|monica|mónica|lucia|sofia|sabina|jenny|aria|paloma|ava|isabella/i;
 const m=/\bmale\b|man\b|and[iy]|ardi|dimas|daniel|david|mark|alex|diego|jorge|pablo|miguel|carlos|guy|fred|juan/i;
 const filter=match.filter(v=>(gender==='female'?f:m).test(v.name)&&!(gender==='male'&&f.test(v.name)));
 const group=filter.length?filter:match;
 const score=v=>/natural|neural|premium|enhanced|online/i.test(v.name)?2:/google|apple|microsoft/i.test(v.name)?1:0;
 const best=Math.max(...group.map(score)),good=group.filter(v=>score(v)===best);
 return good[variant%good.length];
}
export function speak({text,lang,recording,gender,preferred=gender,variant=0,enabled,start,done}){
 stopSpeech();
 const token=version;
 if(!enabled){done('muted');return}
 const complete=result=>{if(token!==version)return;stopSpeech();done(result)};
 const synth=()=>{
  if(token!==version)return;
  if(!api()||!globalThis.SpeechSynthesisUtterance)return complete('unavailable');
  warmVoices();const langCode=locales[lang];
  const v=pick(langCode,gender,variant);
  try{
   const u=new SpeechSynthesisUtterance(text);
   current=u;u.lang=v?.lang||langCode;
   if(v)u.voice=v;
   u.pitch=1;
   u.volume=1;u.rate=1;
   u.onstart=()=>{if(token===version){start();clearTimeout(timer);timer=setTimeout(()=>complete('ok'),Math.max(15000,text.length*170))}};
   u.onerror=()=>complete('unavailable');u.onend=()=>complete('ok');
   timer=setTimeout(()=>complete('unavailable'),4600);
   api().resume?.();api().speak(u)
  }catch{complete('unavailable')}
 };
 const idx=preferred==='female'?0:1;
 const clip=lang===1&&(recording||takes[idx][text]||takes[1-idx][text]);
 if(clip&&typeof Audio!=='undefined'){
  const a=audio=cached.get(clip)||new Audio('voices/'+clip+'.mp3');
  cached.delete(clip);a.clip=clip;
  const fallback=()=>{if(token!==version||a!==audio)return;clearTimeout(timer);a.pause();audio=null;synth()};
  a.onplaying=()=>{if(a===audio){clearTimeout(timer);start();timer=setTimeout(()=>{if(audio===a)complete('ok')},Math.max(15000,text.length*170))}};
  a.onended=()=>{if(audio===a)complete('ok')};a.onerror=fallback;
  timer=setTimeout(fallback,5500);a.play().catch(fallback)
 }else synth()
}
