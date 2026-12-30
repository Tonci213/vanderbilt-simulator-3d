// Regression: even a returning browser equipped with every device voice must
// never use speech synthesis for a campus description.
import assert from 'node:assert/strict';
import {guideId,catalogue,copyFor,personalClip,warmLibrary} from './public/audioStudio.js';
import {createNarrator} from './public/narrator.js';
import {chapterFor} from './public/campusChapters.js';
import {scripts,recording} from './public/stopVoice.js';
const store=new Map([['vandy.fullGuide.auto.v1','1']]);
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
let speechCalls=0;
globalThis.speechSynthesis={speak(){speechCalls++},getVoices(){return ['en-US','id-ID','es-ES'].map(lang=>({lang}))}};
globalThis.SpeechSynthesisUtterance=class{constructor(){speechCalls++}};
const {autoGuide}=await import('./public/fullGuide.js');
assert(autoGuide());
let audio,blocked=false;
globalThis.Audio=class{
 constructor(){audio=this;this.paused=true;this.duration=10;this.currentTime=0}
 set src(value){this.currentTime=0;this.url=value} get src(){return this.url}
 play(){if(blocked)return Promise.reject(new Error('Autoplay denied'));this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
};
globalThis.document={hidden:false};
const nodes=new Map();
function el(k){
 if(!nodes.has(k))nodes.set(k,{data:{},textContent:'',setAttribute(k,v){this.data[k]=v},insertAdjacentHTML(_,html){this.html=html},querySelector:el});
 return nodes.get(k)
}
const play=()=>el('[data-full-read]').onclick(),toggle=()=>el('[data-full-auto]').onclick();
const stops=catalogue(),links=[];
let l=0,sound=true;
const n=createNarrator({unmute:()=>{sound=true},lang:()=>l,canPlay:()=>true,enabled:()=>sound,guide:key=>links.push(key)});
for(l=0;l<3;l++){
 for(const stop of stops){
  const id=stop.id;
  n.bindFull(id,el('host'));
  n.play(id,'descriptions',{auto:true});
  const clip=recording(id);
  assert(clip);
  const controls=el('host').html;
  assert.match(controls,/data-full-read/);
  assert.match(controls,/data-full-auto/);
  assert.match(controls,/data-guide-seek/);
  assert.doesNotMatch(controls,/<details|spokenCopy|data-guide-(script|original)|data-script-label|transcri|transkri/i);
  assert(scripts[id].length>35&&!controls.includes(scripts[id]));
  const story=copyFor(stop,l);
  assert.equal(story.length,3);
  assert.deepEqual(story,chapterFor(stop,l).paragraphs);
  assert(story.every(line=>line.trim().length>0));
  if(clip){
   assert.equal(audio.src,clip);assert(!audio.paused&&n.isPlaying(id));
   audio.currentTime=2;audio.ontimeupdate();
   assert.match(el('[data-guide-time]').textContent,/0:02/);
   play();assert(audio.paused&&!n.isPlaying());
   el('[data-guide-seek]').value='4';el('[data-guide-seek]').oninput();
   play();assert.equal(audio.currentTime,4);assert(n.isPlaying(id));
   const stale=audio.onended;audio.onended();assert(!n.isPlaying());
   play();stale();assert(n.isPlaying());assert.equal(audio.currentTime,0);
   audio.onended();el('[data-guide-seek]').value='5';el('[data-guide-seek]').oninput();
   play();assert.equal(audio.currentTime,5);n.stop()
  }else{
   assert.equal(links.length,0);assert(!n.isPlaying());assert.match(el('[data-full-read]').textContent,/YouVisit/);
   toggle();toggle();assert(!links.length);play();assert.equal(links.pop(),id)
  }
 }
}
l=1;
assert.equal(guideId('dorm:hank-double-2'),'hank');
assert.equal(guideId('dorm:ingram-suite'),'vu4');
assert.equal(guideId('dorm:zeppos-single-0'),'vu20');
for(const id of ['dorm:hank-double-2','room:alumni','place:bridge','gate','inside:peabodylib:0']){
 n.bindFull(id,el('host'));n.play(id,'',{auto:true});assert(n.isPlaying(id));assert.equal(audio.src,recording(guideId(id)));
 toggle();assert(audio.paused&&!autoGuide());n.play(id,'',{auto:true});assert(!n.isPlaying());
 toggle();assert(n.isPlaying(id));n.stop()
}
n.bindFull('gate',el('host'));blocked=true;n.play('gate','',{auto:true});await Promise.resolve();assert(!n.isPlaying());
assert.match(el('[data-full-note]').textContent,/Ketuk/);
blocked=false;sound=false;n.play('gate','',{auto:true});assert(!n.isPlaying());
assert.match(el('[data-full-read]').textContent,/Aktifkan/);
play();assert(sound&&n.isPlaying());n.stop();
let jumps=0;
const bindNext=()=>n.bindFull('bcm',el('host'),null,[],()=>jumps++);
bindNext();n.play('bcm','',{auto:true});
const end=audio.onended;end();end();assert.equal(jumps,1);
bindNext();n.play('bcm','',{auto:true});
const interrupted=audio.onended;n.stop();interrupted();assert.equal(jumps,1);
bindNext();n.play('bcm','',{auto:true});play();audio.onended();assert.equal(jumps,1);n.stop();
bindNext();toggle();play();audio.onended();assert.equal(jumps,1);toggle();n.stop();
bindNext();n.play('bcm','',{auto:true});document.hidden=true;audio.onended();assert.equal(jumps,1);document.hidden=false;
globalThis.indexedDB={open(){
 const request={result:{transaction:()=>({objectStore:()=>({openCursor(){
  const cursor={result:{key:'gate/1',value:new Blob(['recording']),continue(){cursor.result=null;queueMicrotask(()=>cursor.onsuccess())}}};
  queueMicrotask(()=>cursor.onsuccess());return cursor
 }})})}};
 queueMicrotask(()=>request.onsuccess());return request
}};
n.bindFull('gate',el('host'));n.play('gate','',{auto:true});await warmLibrary();await Promise.resolve();
assert(!nodes.has('[data-guide-script]')&&!nodes.has('[data-guide-original]'));assert.equal(audio.src,personalClip('gate',1));assert(audio.src.startsWith('blob:'));n.stop();
n.play('place:alumni','',{auto:true});n.stop();await Promise.resolve();assert(audio.paused);
assert.equal(speechCalls,0);
URL.revokeObjectURL(personalClip('gate',1));
console.log('174 three-paragraph stories, transcript-free controls, original recordings in all languages, saved recordings, autoplay, pause, seek, replay, blocked audio, dorm aliases and no device narration verified.');
