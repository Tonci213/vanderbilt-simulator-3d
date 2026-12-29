// A deterministic device voice mock lets us inspect every utterance and abort.
import assert from 'node:assert/strict';
import {catalogue,copyFor,warmLibrary,personalClip} from './public/audioStudio.js';
import {createAutoTour} from './public/autoTour.js';
import {createNarrator} from './public/narrator.js';
import {createReader,autoFull} from './public/fullGuide.js';
import {gateStart} from './public/geography.js';
const keys=new Map();
globalThis.localStorage={setItem(k,v){keys.set(k,v)}};
const locales=['en-US','id-ID','es-ES'];
let current=null,discover,voices=locales.map(lang=>({lang,localService:true}));
const allVoices=voices;
let played=[],audio;
globalThis.Audio=class{
 constructor(){audio=this;this.paused=true}
 play(){assert(!current,'Recording must not overlap device reading');this.paused=false;this.onplay?.();return Promise.resolve()}
 pause(){this.paused=true} removeAttribute(){} load(){}
};
globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
globalThis.speechSynthesis={
 getVoices:()=>voices,
 addEventListener(name,fn){if(name==='voiceschanged')discover=fn},
 removeEventListener(name,fn){if(fn===discover)discover=null},
 speak(u){
  assert(!current,'No overlapping speech');
  assert(!audio||audio.paused,'Device speech must stop any recording first');
  current=u;played.push(u);u.onstart()
 },
 cancel(){current=null}
};
const drain=()=>{
 while(current){
  const u=current;current=null;u.onend();
  assert(played.length<50)
 }
};
const nodes=new Map();
function element(name){
 if(!nodes.has(name))nodes.set(name,{attrs:{},querySelector:element,
  style:{},setAttribute(k,v){this.attrs[k]=v},classList:{toggle(){}},
  remove(){},insertAdjacentHTML(){}});
 return nodes.get(name)
}
globalThis.document={createElement:element,body:{append(){}},hidden:false};
const read=()=>element('[data-full-read]').onclick();
const toggle=()=>element('[data-full-auto]').onclick();
assert(autoFull(),'Full narration defaults on when device speech is available');
const noop=()=>{};
const stops=catalogue();
assert.equal(stops.length,54);
const clean=s=>s.replace(/\s+/g,' ').trim();
function check(stop,l){
 drain();
 assert(played.every(p=>p.lang===locales[l]&&p.voice===voices[l]));
 assert.equal(clean(played.map(p=>p.text).join(' ')),clean(copyFor(stop,l).join(' ')),stop.id+' / '+l);
 played=[]
}
function ride(l,sound=()=>true){
 const s={mode:'walk',x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,yaw:gateStart.yaw,face:gateStart.yaw,speed:0};
 const tour=createAutoTour({s,lang:()=>l,tr:(...a)=>a[l],sound,fx:noop,refresh:noop,finish:noop,stamp:noop});
 assert(tour.start(l?'busTour':'vandy'));tour.tick(25);return tour
}
for(const l of [0,1,2]){
 const tour=ride(l);
 if(!l){
  assert(current);assert(audio.paused);assert(autoFull());
 }
 for(const stop of stops){
  assert(current&&tour.speaking,'Automatic reading at '+stop.id);
  check(stop,l);assert(!tour.speaking);
  tour.key('ArrowRight');assert(!current);tour.tick(180)
 }
 tour.stop()
}
const tour=ride(1);
tour.tick(180);assert(current&&tour.speaking,'No departure midway through a paragraph');
const stale=current.onend;
tour.key('Space');assert(!current);stale();assert(!current);
tour.key('Space');assert(current);
tour.key('ArrowRight');assert(!current&&!tour.speaking);
tour.tick(180);assert(current);
toggle();assert(!current&&!autoFull());
tour.key('ArrowRight');tour.tick(180);assert(!current&&audio.paused);
read();assert(current);tour.stop();assert(!current);
const quiet=ride(2,()=>false);read();assert(!current&&audio.paused);quiet.stop();
const host=element('host');
let l=1,sound=true;
const n=createNarrator({lang:()=>l,enabled:()=>sound,canPlay:()=>true});
n.bindFull('tour:1',host);toggle();assert(current);played=[];n.stop();
n.near('tour:1','short',0);n.near('tour:1','short',2);await Promise.resolve();
check(stops.find(p=>p.id==='vu2'),1);
n.near('place:alumni','short',3);n.near('place:alumni','short',5);await Promise.resolve();
assert(current);n.near(null,'',6);assert(!current);
voices=[allVoices[0]];n.bindFull('gate',host);read();assert(!current&&!n.isPlaying());
assert.match(element('[data-full-note]').textContent,/belum tersedia/);
voices=[];read();assert(discover);n.stop();assert(!discover);
read();voices=allVoices;discover();assert.equal(current.lang,'id-ID');n.stop();
sound=false;read();assert(!current);assert.match(element('[data-full-note]').textContent,/Aktifkan suara/);
// Empty device lists may arrive late. Let one real discovery timeout elapse.
voices=[];sound=true;l=0;n.prime();
n.bindFull('gate',host,null,['Visible words only.']);
n.play('gate','',{auto:true});
const walkAudio=audio,emptyRide=ride(0);
assert(audio.paused);
await new Promise(resolve=>setTimeout(resolve,1900));
assert(!audio.paused&&audio.src==='guide26/gate.mp3');
assert(!walkAudio.paused&&walkAudio.src==='guide26/gate.mp3');
assert.match(element('#rideAudioName').innerHTML,/Short EN summary/);
toggle();assert(audio.paused);emptyRide.stop();n.stop();
toggle();assert(autoFull());
voices=[allVoices[1]];
const english=ride(0);
let summaries=0;
for(const stop of stops){
 if(stop.id.startsWith('vu')){
  assert(audio.paused);assert.match(element('#rideLinks').innerHTML,/youvisit/i)
 }else{
  assert(!audio.paused);assert.equal(audio.src,'guide26/'+stop.id+'.mp3');summaries++
 }
 english.key('ArrowRight');english.tick(180)
}
assert.equal(summaries,29);english.stop();
voices=[allVoices[0]];
for(const locale of [1,2]){
 const silent=ride(locale);
 assert(audio.paused&&!current);
 assert.match(element('[data-full-note]').textContent,/YouVisit/);
 element('#rideListen').onclick();assert(!audio.paused&&audio.src==='guide26/gate.mp3');
 silent.stop()
}
voices=allVoices;
n.bindFull('gate',host,null,['Visible words only.']);read();
assert.equal(current.text,'Visible words only.');n.stop();
voices=[allVoices[1]];read();assert(!n.isPlaying()&&walkAudio.paused);
voices=allVoices;
// A saved guide takes precedence even with automatic reading enabled.
// Explicitly selecting the full script still replaces the recording.
globalThis.indexedDB={open(){
 const request={result:{transaction:()=>({objectStore:()=>({openCursor(){
  const cursor={result:{key:'gate/1',value:new Blob(['recording']),continue(){cursor.result=null;queueMicrotask(()=>cursor.onsuccess())}}};
  queueMicrotask(()=>cursor.onsuccess());return cursor
 }})})}};
 queueMicrotask(()=>request.onsuccess());return request
}};
assert(await warmLibrary());
const mine=ride(1);
assert(!current&&!audio.paused&&audio.src===personalClip('gate',1));
read();assert(current&&audio.paused);
mine.stop();assert(!current);URL.revokeObjectURL(personalClip('gate',1));
delete globalThis.speechSynthesis;
const r=createReader();let error=false;r.speak(['hello'],0,{done:ok=>error=!ok});assert(error&&!r.active);
console.log('Passed 162 exact scripts and voice locales, automatic speech, audio handoff, timer, hold/resume, next, exit, walking, mute and missing/delayed voice tests.');
