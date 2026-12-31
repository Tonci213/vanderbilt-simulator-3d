import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {catalogue,copyFor,guideId,personalClip,warmLibrary} from './public/audioStudio.js';
import {storyFor} from './public/placeStory.js';
import {tourAudio} from './public/stopVoice.js';
import {visitPoints} from './public/visitPoints.js';
import {createAutoTour} from './public/autoTour.js';
import {gateStart} from './public/geography.js';
import {student} from './public/studentModel.js';
import {Group} from './public/three.module.min.js';

const stops=catalogue(),ids=new Set(stops.map(q=>q.id));
assert.equal(stops.length,58);assert.equal(ids.size,58);
for(const place of visitPoints)assert(ids.has(guideId('place:'+place.id)),place.id);
for(let i=0;i<25;i++)assert.equal(guideId('tour:'+i),'vu'+(i+1));
for(const [key,value] of Object.entries({
 'place:alumni':'alumni','place:lawn':'vu3','place:ingram':'vu4','place:library':'vu9',
 'place:peabodylib':'peabodylib','place:sgs':'sgs','place:magnolia':'magnolia','gate':'gate'
}))assert.equal(guideId(key),value);
const allText=new Set(),official=new Set(),builtIn=new Set();
for(const stop of stops){
 assert.equal(guideId(stop.id),stop.id);
 for(let l=0;l<3;l++){
  const lines=copyFor(stop,l),text=lines.join(' ');
  assert(lines.length>=2&&lines.every(line=>typeof line==='string'&&line.trim()),stop.id);
  assert(text.length>150);assert.doesNotMatch(text,/undefined|\[object |\bNaN\b/);
  assert.equal(new Set(lines).size,lines.length);
  allText.add(text);
  const guide=storyFor(stop.p,l),audio=tourAudio(stop,guide);
  if(stop.id.startsWith('vu')){
   assert.equal(guide.entry.i+1,Number(stop.id.slice(2)));
   assert.equal(audio.url,guide.entry.link);assert.match(audio.url,/^https:\/\/www\.youvisit\.com\/tour\/vanderbilt/);
   official.add(audio.url)
  }else assert.equal(audio.url,'');
  if(audio.src){
   assert.equal(audio.src.split('/').at(-1),stop.id+'.mp3');
   assert(statSync(new URL('./public/'+audio.src,import.meta.url)).size>1000);
   builtIn.add(audio.src)
  }
  assert(audio.url||audio.src,stop.id);
 }
}
assert.equal(allText.size,58*3);assert.equal(official.size,25);assert.equal(builtIn.size,58);

// Populate all 174 personal keys using the same asynchronous cursor the
// browser would expose, then check the actual bytes behind every blob URL.
assert.equal(await warmLibrary(),false);
const entries=stops.flatMap(q=>[0,1,2].map(l=>q.id+'/'+l));
globalThis.indexedDB={open(){
 const db={transaction:()=>({objectStore:()=>({openCursor(){
  const op={};let index=0;
  function advance(){
   const key=entries[index++];
   op.result=key?{key,value:new Blob([key],{type:'audio/webm'}),continue:()=>queueMicrotask(advance)}:null;
   op.onsuccess()
  }
  queueMicrotask(advance);return op
 }})})};
 const request={result:db};queueMicrotask(()=>request.onsuccess());return request
}};
assert.equal(await warmLibrary(),true);
const urls=new Set();
for(const stop of stops)for(let l=0;l<3;l++){
 const url=personalClip(stop.id,l);
 assert.match(url,/^blob:/);urls.add(url);
 assert.equal(await (await fetch(url)).text(),stop.id+'/'+l);
 if(stop.id.startsWith('vu'))assert.equal(personalClip('tour:'+(Number(stop.id.slice(2))-1),l),url);
}
assert.equal(urls.size,174);assert.equal(personalClip('gate',9),'');
assert.equal(personalClip('place:ingram',1),personalClip('tour:3',1));
assert.notEqual(personalClip('place:alumni',1),personalClip('place:lawn',1));

// Verify that playback uses only the current stop and selected language.
// The silent audio priming operation on the first click is not narration.
const nodes=new Map(),plays=[];
function element(name){
 if(!nodes.has(name))nodes.set(name,{querySelector:element,setAttribute(){},classList:{toggle(){}},remove(){},style:{}});
 return nodes.get(name)
}
globalThis.document={createElement:element,body:{append(){}},hidden:false};
globalThis.window={open:()=>assert.fail('Tour must not force an external guide to open')};
let player;
globalThis.Audio=class{
 constructor(){player=this}
 play(){if(!this.muted&&!this.src.startsWith('data:audio/wav;base64,'))plays.push(this.src);this.paused=false;this.onplay?.();return Promise.resolve()}
 load(){}
 pause(){this.paused=true}
 removeAttribute(k){delete this[k]}
};
for(let l=0;l<3;l++){
 const s={mode:'walk',x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,yaw:gateStart.yaw,face:gateStart.yaw,speed:0};
 const noop=()=>{},tour=createAutoTour({s,lang:()=>l,tr:(...a)=>a[l],fx:noop,refresh:noop,finish:noop,stamp:noop});
 assert(tour.start(l===0?'vandy':'busTour'));tour.tick(25);
 for(const q of stops){
  assert.equal(plays.length,1);assert.equal(plays.pop(),personalClip(q.id,l));
  assert.equal(player.paused,false);
  tour.key('ArrowRight');assert.equal(player.paused,true);assert(!player.src);
  tour.tick(180)
 }
 tour.stop()
}
for(const url of urls)URL.revokeObjectURL(url);
console.log('58 stops × 3 languages, personal guide isolation, YouVisit links and local playback verified.');

// A backpack must add real geometry, not just a metadata flag. Compare
// identical rigs both standing and seated, without depending on mesh names.
for(const gender of ['male','female'])for(const mode of ['walk','bike','cart']){
 const [bare,packed]=[false,true].map(bag=>{
  const root=new Group(),rig=student(root,0,mode,{gender,bag});
  assert.equal(root.userData.hasPack,bag);
  let vertices=0;
  root.traverse(o=>{if(o.isMesh)vertices+=o.geometry.attributes.position.count});
  return {vertices,z:rig.torso.position.z}
 });
 assert(packed.vertices>bare.vertices,mode);
 if(mode==='cart')assert(packed.z<bare.z);else assert.equal(packed.z,bare.z)
}
console.log('3D backpack geometry and seat clearance verified for both avatar types.');

