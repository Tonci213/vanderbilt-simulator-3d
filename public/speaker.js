import {characterVoice,speechWindow} from './voiceIdentity.js';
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
let decodeTail=Promise.resolve();
const smallAudioDevice=()=>!!globalThis.matchMedia?.('(pointer:coarse),(max-width:800px)')?.matches||Number(globalThis.navigator?.deviceMemory||0)>0&&Number(globalThis.navigator?.deviceMemory)<=4;
export function warmVoices(ac=context){
 if(!ac)return;
 if(context!==ac){cache.clear();decodeTail=Promise.resolve();context=ac}
 if(ac.state!=='running'&&ac.state!=='closed')ac.resume?.()?.catch(()=>{});
}
function bufferFor(clip){
 if(cache.has(clip)){const hit=cache.get(clip);cache.delete(clip);cache.set(clip,hit);return hit.promise}
 const ac=context,small=smallAudioDevice();
 const decode=()=>fetch('voices/'+clip+'.mp3').then(r=>{if(!r.ok)throw Error('Missing recording');return r.arrayBuffer()}).then(bytes=>ac.decodeAudioData(bytes));
 const next=small?decodeTail.then(decode,decode):decode();
 if(small)decodeTail=next.then(()=>{},()=>{});
 const entry={promise:next,bytes:0};cache.set(clip,entry);
 next.then(buffer=>{
  if(cache.get(clip)!==entry)return;
  entry.bytes=buffer.length*buffer.numberOfChannels*4;
  let used=[...cache.values()].reduce((n,v)=>n+v.bytes,0);
  const limit=(small?32:96)*1024*1024,slots=small?3:12;
  for(const [key,v] of cache){if(key===clip||!v.bytes)continue;if(used<=limit&&cache.size<=slots)break;used-=v.bytes;cache.delete(key)}
 },()=>{if(cache.get(clip)===entry)cache.delete(clip)});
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
 const {clip,at,offset,src,rate=1}=current;
 const t=((context.currentTime-at)*rate+offset)*25+.55,i=Math.floor(t),frac=t-i;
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
export function speak({enabled,start,done,volume=1,voiceId,live=()=>true,...line}){
 stopSpeech();
 if(!enabled||!live())return done('muted');
 const take=clipFor(line);
 if(!take||!context)return done('unavailable');
 const [clip,originalOffset,duration]=take,token=version,ac=context;
 let offset=originalOffset;
 const complete=result=>{if(token!==version)return;stopSpeech();done(result)};
 const fail=()=>complete('unavailable');
 timer=setTimeout(fail,8000);
 Promise.all([bufferFor(clip),ac.state==='running'?null:ac.resume()]).then(([buffer])=>{
  if(token!==version)return;
  if(!live())return complete('cancelled');
  if(ac.state!=='running'||ac!==context||offset>=buffer.duration)return fail();
  const src=ac.createBufferSource();src.buffer=buffer;
  const gain=volume===1?null:ac.createGain();
  if(gain){gain.gain.value=volume;src.connect(gain);gain.connect(ac.destination)}else src.connect(ac.destination);
  let time=Math.min(duration??buffer.duration,buffer.duration-offset);
  if(clip.startsWith('campus-')||clip.startsWith('rescue-')||clip.startsWith('dorm-')||clip.startsWith('orientation-')){
   const window=speechWindow(buffer.getChannelData(0),buffer.sampleRate,offset,time);
   offset=window.offset;time=window.duration
  }
  // Stable per-character rate, never influenced by the sentence or scene.
  const rate=voiceId?characterVoice(voiceId,line.gender).rate:1;
  if(src.playbackRate)src.playbackRate.value=rate;
  current={clip,src,gain,offset,at:ac.currentTime,rate};
  src.onended=()=>complete('ok');
  src.start(0,offset,time);
  clearTimeout(timer);timer=setTimeout(fail,Math.ceil(time*1000/rate)+2200);
  start();
 }).catch(fail);
 return ()=>{if(token===version)stopSpeech()};
}
