import assert from 'node:assert/strict';
import {openStudio,personalClip,studioActive,warmLibrary} from './public/audioStudio.js';
import {createNarrator} from './public/narrator.js';
const saved=new Map();
globalThis.indexedDB={open(){
 const open={result:{transaction(){
   const tx={objectStore(){return {
     openCursor(){const r={};queueMicrotask(()=>r.onsuccess());return r},
     put(v,k){saved.set(k,v);queueMicrotask(()=>tx.oncomplete())},
     delete(k){saved.delete(k);queueMicrotask(()=>tx.oncomplete())}
   }}};
   return tx
 }}};
 queueMicrotask(()=>open.onsuccess());return open
}};
let released=0,asks=0,denied=false;
Object.defineProperty(globalThis,'navigator',{value:{mediaDevices:{async getUserMedia(){
 asks++;if(denied)throw Error();
 return {getTracks:()=>[{stop(){released++}}]}
}}}});
globalThis.MediaRecorder=class{
 start(){this.state='recording'}
 stop(){this.state='inactive';this.ondataavailable({data:new Blob(['sample'],{type:'audio/webm;codecs=opus'})});this.onstop()}
};
globalThis.window={addEventListener(){},removeEventListener(){}};
globalThis.confirm=()=>true;
const nodes=new Map();
function el(name){
 if(!nodes.has(name))nodes.set(name,{
  parentElement:{},classList:{toggle(){}},paused:true,readyState:0,textContent:'',addEventListener(){},
  setAttribute(){},querySelector:el,remove(){},close(){this.open=false},showModal(){this.open=true},
  pause(){this.paused=true},removeAttribute(k){delete this[k]}
 });
 return nodes.get(name)
}
globalThis.document={createElement:el,body:{append(){}}};
await warmLibrary();
assert(openStudio({id:'place:ingram',lang:1}));
assert(studioActive());assert.equal(asks,0);assert.match(el('#studioExternal').innerHTML,/youvisit.*:7:1:1/);
const mic=el('#studioMic'),save=el('#studioSave'),pick=el('select'),file=el('input'),download=el('#studioCopy');
assert.equal(pick.value,'2');
await mic.onclick();assert.equal(asks,1);assert(pick.disabled&&!mic.disabled);
await mic.onclick();assert.equal(released,1);assert(save.disabled);
el('audio').oncanplay();assert(!save.disabled);
assert.equal(download.download,'Vanderbilt-vu4-id.webm');assert(download.href.startsWith('blob:'));
save.onclick();await new Promise(r=>setImmediate(r));assert(saved.has('vu4/1'));assert(personalClip('ingram',1));assert(!personalClip('ingram',0));
assert(!pick.disabled);
pick.value='3';pick.onchange();
assert.equal(el('#studioExternal').innerHTML,'');assert.equal(el('audio').src,'guide26/alumni.mp3');
denied=true;await mic.onclick();assert(!pick.disabled&&!mic.disabled);
file.files=[new Blob(['second'],{type:'audio/mpeg'})];file.onchange();el('audio').oncanplay();save.onclick();await new Promise(r=>setImmediate(r));
assert.equal(download.download,'Vanderbilt-alumni-id.mp3');assert(saved.has('alumni/1'));
assert.notEqual(personalClip('alumni',1),personalClip('ingram',1));
el('#studioRemove').onclick();await new Promise(r=>setImmediate(r));assert(!saved.has('alumni/1'));assert(saved.has('vu4/1'));
el('#studioClose').onclick();assert(!studioActive());
let playing;
globalThis.Audio=class{constructor(){playing=this}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}};
const n=createNarrator({lang:()=>1,canPlay:()=>true,guide:()=>assert.fail('no popups on proximity')});
n.prime();n.near('tour:3','',0);n.near('tour:3','',1.5);assert(!n.isPlaying(),'brief pass should leave the track idle');
n.near('tour:3','',1.7);await new Promise(resolve=>setImmediate(resolve));
assert.equal(playing.src,personalClip('ingram',1));assert(n.isPlaying());
n.near('place:alumni','',2);assert(playing.paused);n.near('place:alumni','',4);await Promise.resolve();
assert(!playing.paused&&n.isPlaying()&&playing.src==='guide26/alumni.mp3','Original voice stays the same in Indonesian');
n.replay('place:alumni','',4);
assert.equal(playing.src,'guide26/alumni.mp3');assert(n.isPlaying());
n.near(null,'',5);assert(playing.paused);assert(!n.isPlaying());
console.log('Mock microphone, denied permission, preview, import, download, erase, catalogue, walking audio and stop changes passed.');

