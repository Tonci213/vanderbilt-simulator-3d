import {rescueClip} from './rescueCast.js';
import {campusClip} from './campusVoice.js';
import {studentClip} from './studentDialogue.js';
import {envelopes} from './envelopes.js';
import {takes} from './dub.js';
import {voiceLines,roles} from './voiceLines.js';

// No platform voice selection. Dialogue only plays the recorded language
// and the slot belonging to the actual speaker, including after a replay.
export function clipFor({lang,gender,text,recording,roadLine,castBank,castKey}){
 const slot=gender==='female'?0:gender==='male'?1:-1;
 const bank=voiceLines[lang]?.[slot];
 if(!bank||!text)return null;
 if(castBank)return rescueClip(castBank,castKey,lang);
 if(Number.isInteger(roadLine)&&roadLine>=0){
  if(slot===1&&roadLine<2)return ['road-driver',(roadLine*3+lang)*7,7];
  if(slot===0&&roadLine<7)return ['road-dispatch-'+lang,roadLine*7,7]
 }
 if(lang===1){
  const student=studentClip(text,slot);if(student)return student;
  if(recording&&roles[recording]===slot)return [recording,0];
  const take=Object.hasOwn(takes[slot],text)&&takes[slot][text];
  // Two old batches carry conflicting labels and change timbre mid-scene.
  if(take&&!/^d[45]-/.test(take))return [take,0];
 }
 // An avatar's typed name belongs to the on-screen greeting only.
 const line=text.replace(/^(Hello|Hai|¡Hola), [^!\n]+!(?= (?:How are you\?|Apa kabar\?|Gimana kabarmu\?|¿Cómo estás\?)$)/u,'$1!');
 return Object.hasOwn(bank,line)?bank[line]:campusClip(line,lang,slot);
}
let context,version=0,current,timer;
const cache=new Map();
export function warmVoices(ac=context){
 if(!ac)return;
 if(context!==ac){cache.clear();context=ac}
 if(ac.state!=='running')ac.resume?.().catch(()=>{});
}
// A mobile browser may suspend the context when returning from another app.
for(const event of ['pointerup','keydown'])globalThis.document?.addEventListener?.(event,()=>warmVoices(),{passive:true});
function bufferFor(clip){
 if(cache.has(clip)){
  const hit=cache.get(clip);cache.delete(clip);cache.set(clip,hit);return hit;
 }
 const ac=context;
 const next=fetch('voices/'+clip+'.mp3').then(r=>{
  if(!r.ok)throw Error('Missing recording');
  return r.arrayBuffer();
 }).then(bytes=>ac.decodeAudioData(bytes));
 // Keep a bounded set of decoded clips. Retrying a network error is safe.
 if(cache.size>=8)cache.delete(cache.keys().next().value);
 cache.set(clip,next);
 next.catch(()=>{if(cache.get(clip)===next)cache.delete(clip)});
 return next;
}
export function prime(line){
 const take=clipFor(line);
 if(context&&take)bufferFor(take[0]).catch(()=>{});
}
export function stopSpeech(){
 version++;clearTimeout(timer);
 if(!current)return;
 const {src,gain}=current;current=null;src.onended=null;
 try{src.stop()}catch{}
 src.disconnect();gain?.disconnect();
}
export function mouth(){
 if(!current||context.state!=='running')return;
 const {clip,at,offset,src}=current;
 const t=(context.currentTime-at+offset)*25+.55,i=Math.floor(t),frac=t-i;
 const e=envelopes[clip];
 if(e){
  const value=n=>((e.charCodeAt(n)||65)-65)/25;
  return value(i)*(1-frac)+value(i+1)*frac;
 }
 const a=src.buffer.getChannelData(0);
 const end=Math.min(a.length,Math.round(t*src.buffer.sampleRate/25));
 let power=0;
 for(let n=Math.max(0,end-512);n<end;n+=4)power+=a[n]*a[n];
 return Math.min(1,Math.sqrt(power)*.6);
}
export function speak({enabled,start,done,volume=1,...line}){
 stopSpeech();
 if(!enabled)return done('muted');
 const take=clipFor(line);
 if(!take||!context)return done('unavailable');
 const [clip,offset,duration]=take,token=version,ac=context;
 const complete=result=>{if(token!==version)return;stopSpeech();done(result)};
 const fail=()=>complete('unavailable');
 timer=setTimeout(fail,18000);
 Promise.all([bufferFor(clip),ac.state==='running'?null:ac.resume()]).then(([buffer])=>{
  if(token!==version)return;
  if(ac.state!=='running'||ac!==context||offset>=buffer.duration)return fail();
  const src=ac.createBufferSource();src.buffer=buffer;
  const gain=volume===1?null:ac.createGain();
  if(gain){gain.gain.value=volume;src.connect(gain);gain.connect(ac.destination)}else src.connect(ac.destination);
  let time=Math.min(duration??buffer.duration,buffer.duration-offset);
  if(clip.startsWith('campus-')||clip.startsWith('rescue-')){
   // Timed takes include space between turns. Drop only trailing quiet frames.
   const samples=buffer.getChannelData(0),rate=buffer.sampleRate;
   const first=Math.floor(offset*rate);let last=Math.min(samples.length-1,Math.floor((offset+time)*rate)-1);
   while(last>first&&Math.abs(samples[last])<.008)last--;
   if(last>first)time=Math.min(time,(last-first)/rate+.16);
  }
  current={clip,src,gain,offset,at:ac.currentTime};
  src.onended=()=>complete('ok');
  src.start(0,offset,time);
  clearTimeout(timer);timer=setTimeout(fail,Math.ceil(time*1000)+3500);
  start();
 }).catch(fail);
 return ()=>{if(token===version)stopSpeech()};
}
