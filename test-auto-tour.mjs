import {gateStart} from './public/geography.js';
import {existsSync} from 'node:fs';
import {translations} from './public/guideTranslations.js';
import {tourAudio,scripts} from './public/stopVoice.js';
import {tourFamily} from './public/party.js';
import assert from 'node:assert/strict';
import {createAutoTour} from './public/autoTour.js';
import {createTourDrive} from './public/tourDrive.js';
import {stopShot} from './public/visitFraming.js';
import {storyFor} from './public/placeStory.js';
const nodes=new Map();
let root=null,blocked=false,popup=null,attempts=0;
function el(name){
 if(!nodes.has(name))nodes.set(name,{
   style:{},attrs:{},flags:{},querySelector:el,
   setAttribute(attr,v){this.attrs[attr]=v},
   classList:{toggle(key,v){el(name).flags[key]=v}},
   focus(){document.activeElement=this},remove(){assert.equal(this,root);root=null}
 });
 return nodes.get(name)
}
globalThis.document={createElement(){nodes.clear();return el('panel')},body:{append(node){root=node}},activeElement:null,hidden:false};
globalThis.window={open(url){
 attempts++;
 if(blocked)return null;
 popup={location:url,closed:false,close(){this.closed=true},focus(){}};
 return popup
}};
const stops=createTourDrive({}).stops;
for(let l=0;l<3;l++){
 const spawn=()=>({mode:'walk',x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,yaw:gateStart.yaw,face:gateStart.yaw,speed:0});
 const s={...spawn(),familyRoles:['mother','grandfather','sister','wife'],familySize:4},stamps=[],sounds=[];
 let exits=0;
 const tour=createAutoTour({s,companions:()=>tourFamily(s,.01,true),lang:()=>l,tr:(...a)=>a[l],fx:id=>sounds.push(id),refresh(){},finish:walk=>{if(walk)exits++},stamp:p=>stamps.push(p.id)});
 assert.equal(tour.active,false);
 assert.equal(tour.start('drone'),false);
 const kind=l===0?'vandy':'busTour';
 const count=attempts;
 assert(tour.start(kind));
 assert.equal(attempts,count);
 assert.equal(s.tourParked.tourVehicle,kind);
 assert.equal(stamps.length,0);
 assert(tour.active);
 tour.tick(2);assert.equal(stamps.length,0);assert.equal(s.mode,'walk');
 tour.tick(18);assert.equal(s.tourVehicle,kind);
 assert.equal(tour.start(kind),false);
 assert.equal(stamps.length,1);
 assert.ok(root);
 assert.doesNotMatch(root.innerHTML,/undefined|iframe/);
 assert.match(el('#rideName').textContent,/Old Gym/);
 assert.doesNotMatch(el('#rideText').innerHTML,/↑/);
 const caption=el('#rideText').innerHTML;
 const shot=stopShot(stops[0]);
 const [minutes,seconds]=el('#rideTime').textContent.split(':').map(Number);
 tour.tick((minutes*60+seconds)*.9);
 assert.notEqual(el('#rideText').innerHTML,caption);
 el('#rideReplay').onclick();
 assert.equal(el('#rideText').innerHTML,caption);
 assert.deepEqual(s.tourShot,shot);
 assert(tour.key('Space'));
 tour.tick(99);
 assert.deepEqual(s.tourShot,shot);
 el('#ridePause').onclick();
 el('#rideFold').onclick();
 assert(el('#rideGuide').hidden);
 el('#rideListen').onclick();
 assert(!el('#rideGuide').hidden);
 if(l===0)el('#rideSpeed').onclick();
 for(let i=0;i<stops.length;i++){
  const stop=stops[i];
  assert.equal(stamps.length,i+1);
  assert.deepEqual(s.tourShot,stopShot(stop));
  const data=storyFor(stop.p,l),audio=tourAudio(stop,data);
  if(stop.id.startsWith('vu')){
   assert.ok(el('#rideLinks').innerHTML.includes(data.entry.link));
   assert.equal(stop.id,'vu'+(data.entry.i+1));assert.equal(audio.url,data.entry.link)
  }else{
   assert.doesNotMatch(el('#rideLinks').innerHTML,/youvisit/i)
  }
  assert.equal(attempts,count);
  assert.equal(audio.src,'guide26/'+stop.id+'.mp3');
  assert(existsSync('public/'+audio.src));
  assert.equal(el('[data-guide-script]').textContent,l?translations[stop.id][l-1]:scripts[stop.id]);
  assert.equal(el('#rideName').textContent,stop.p.names?.[l]||stop.name);
  assert.doesNotMatch(el('#ridePhoto').innerHTML,/undefined/);
  assert.doesNotMatch(el('#rideText').innerHTML,/undefined/);
  tour.tick(4);
  if(!stop.p.arrival)assert.notDeepEqual(s.tourShot,stopShot(stop));
  tour.tick(180);

  assert.equal(s.tourShot,null);
  tour.tick(180)
 }
 assert.equal(stamps.length,58);
 assert.equal(sounds.length,58);
 assert.equal(s.tourParked.tourVehicle,kind);
 assert(!root);
 tour.tick(1.25);
 assert.deepEqual(tour.passengers.map(p=>p.familyRole),s.familyRoles);
 tour.tick(3);
 assert(!tour.active&&!s.tourParked&&!s.tourVehicle&&!s.tourShot);
 assert.equal(s.mode,'walk');
 assert.equal(exits,1);
 blocked=true;
 Object.assign(s,spawn());assert(tour.start(kind));tour.tick(20);
 tour.key('ArrowRight');tour.tick(180);
 assert.equal(attempts,count);
 assert.match(el('#rideLinks').innerHTML,/youvisit/i);
 el('#rideListen').onclick();
 assert.equal(attempts,count);
 el('#rideLinks').onclick({target:{closest:()=>true}});
 assert.match(el('#rideLinks').innerHTML,/youvisit/i);
 tour.tick(120);
 assert.deepEqual(s.tourShot,stopShot(stops[1]));

 blocked=false;el('#rideListen').onclick();
 assert.equal(attempts,count);
 assert(el('#rideLinks').innerHTML.includes(storyFor(stops[1].p,l).entry.link));
 tour.key('Escape');assert(!popup);
 tour.tick(3);assert.equal(exits,2);
 Object.assign(s,spawn());assert(tour.start(kind));tour.stop();assert(!tour.active&&!s.tourParked&&!s.tourShot&&!root);
 Object.assign(s,spawn());assert(tour.start('manual'));tour.tick(22);assert(!tour.active);assert.equal(s.mode,'vandy');
}
console.log('All languages, 58 timed stops, official guide targets, family exits, pause, blocked popups and replay passed.');

// Supply a real-looking device speech API. The guide must still use the
// original, unmodified English recording in every caption language.
globalThis.speechSynthesis={getVoices:()=>[{lang:'en-US'},{lang:'es-ES'},{lang:'id-ID'}],speak(){assert.fail('Device voice invoked on a tour')}};
globalThis.SpeechSynthesisUtterance=class{constructor(){assert.fail('Tour created a device utterance')}};
let clip,denied=false;
const heard=[];
globalThis.Audio=class{
 constructor(){clip=this;this.paused=true;this.duration=11}
 set src(value){this.file=value;this.currentTime=0;this.ended=false}
 get src(){return this.file}
 load(){}
 removeAttribute(k){if(k==='src')this.src=''}
 play(){
  if(denied&&!this.muted)return Promise.reject(new Error('Playback needs a tap'));
  this.paused=false;
  if(!this.muted)heard.push([this.src,this.currentTime]);
  this.onloadedmetadata?.();this.onplay?.();
  return Promise.resolve()
 }
 pause(){this.paused=true}
 end(){this.currentTime=this.duration;this.ended=this.paused=true;this.onended?.()}
};
let sound=true;
function begin(language){
 const s={mode:'walk',x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,yaw:gateStart.yaw,face:gateStart.yaw,speed:0};
 const noop=()=>{};
 const ride=createAutoTour({s,lang:()=>language,tr:(...a)=>a[language],sound:()=>sound,fx:noop,refresh:noop,finish:noop,stamp:noop});
 assert(ride.start(language===1?'vandy':'busTour'));ride.tick(25);
 return ride
}
const read=()=>el('[data-full-read]').onclick(),toggle=()=>el('[data-full-auto]').onclick();
const seek=t=>{el('[data-guide-seek]').value=t;el('[data-guide-seek]').oninput()};
const prior=attempts;
for(const l of [0,1,2]){
 const ride=begin(l);
 let previousEnd;
 for(const stop of stops){
  const src=tourAudio(stop,storyFor(stop.p,l)).src;
  if(src){
   previousEnd?.();
   assert(!el('#rideNext').disabled,'A late ended event skipped the next stop');
   assert.deepEqual(heard.shift(),[src,0]);assert(ride.speaking);
   assert(el('#rideNote').hidden);assert(!el('[data-guide-script]').hidden);
   assert(!el('[data-audio-position]').hidden);
   assert.equal(el('#rideTime').textContent,'00:11');
   previousEnd=clip.onended;
   clip.end();assert(!ride.speaking);
   assert(el('#rideNext').disabled,'Depart immediately, without ticking the reading timer')
  }else{
   assert(!ride.speaking);assert(el('[data-audio-position]').hidden);
   assert.match(el('[data-full-read]').textContent,/YouVisit/);
   ride.key('ArrowRight')
  }
  assert.equal(heard.length,0);assert.equal(attempts,prior);
  ride.tick(180)
 }
 ride.stop()
}
const player=begin(1);
const gate='guide26/gate.mp3';
assert.deepEqual(heard.shift(),[gate,0]);seek(4.25);
assert.equal(clip.currentTime,4.25);assert.match(el('[data-guide-time]').textContent,/0:04/);
assert.equal(el('#rideTime').textContent,'00:07');
assert.equal(el('.rideTimer i').style.transform,'scaleX(0.3864)');
const beforePause=clip.onended;
read();assert(!player.speaking);assert.match(el('[data-full-read]').textContent,/Lanjutkan/);
beforePause();player.tick(180);assert(!el('#rideNext').disabled);
assert.equal(el('#rideTime').textContent,'00:07');
read();assert.deepEqual(heard.shift(),[gate,4.25]);
seek(6);const beforeHold=clip.onended;player.key('Space');assert(clip.paused);
beforeHold();player.tick(180);assert(!el('#rideNext').disabled);
player.key('Space');assert.deepEqual(heard.shift(),[gate,6]);
read();seek(3);read();assert.deepEqual(heard.shift(),[gate,3]);
assert.equal(el('#rideTime').textContent,'00:08');
el('#rideReplay').onclick();assert.deepEqual(heard.shift(),[gate,0]);
seek(8);el('#rideAudioName').onclick();assert.deepEqual(heard.shift(),[gate,0]);
const stale=clip.onended;
toggle();assert(clip.paused);player.key('ArrowRight');player.tick(180);stale();
assert.match(el('[data-full-read]').textContent,/Dengarkan/);
const second='guide26/'+stops[1].id+'.mp3';
toggle();assert.equal(attempts,prior);assert.deepEqual(heard.shift(),[second,0]);
el('#rideReplay').onclick();assert.deepEqual(heard.shift(),[second,0]);
read();assert(!player.speaking);assert.equal(attempts,prior);
assert(el('#rideLinks').innerHTML.includes(storyFor(stops[1].p,1).entry.link));
toggle();player.stop();
const manual=begin(1);assert(!manual.speaking);assert.equal(heard.length,0);
read();assert.deepEqual(heard.shift(),[gate,0]);sound=false;manual.tick(.1);assert(!manual.speaking);
read();assert.equal(heard.length,0);manual.stop();sound=true;
const restore=begin(0);toggle();assert.deepEqual(heard.shift(),[gate,0]);restore.stop();
denied=true;
const retry=begin(2);await Promise.resolve();assert(!retry.speaking&&clip.paused);
assert.match(el('[data-full-note]').textContent,/Pulsa/);
retry.tick(180);assert(!el('#rideNext').disabled);
denied=false;read();assert.deepEqual(heard.shift(),[gate,0]);
const beforeError=clip.onended;
clip.onerror();beforeError();retry.tick(180);assert(!el('#rideNext').disabled);
read();assert.deepEqual(heard.shift(),[gate,0]);
clip.end();assert(el('#rideNext').disabled);retry.stop();assert(clip.paused);

// Open the recording dialog while an old clip still has a pending event.
const recordingTour=begin(0);
assert.deepEqual(heard.shift(),[gate,0]);
const beforeStudio=clip.onended;
const dialog=el('studio');
Object.assign(dialog,{addEventListener(){},showModal(){this.open=true},close(){this.open=false},remove(){}});
Object.assign(el('audio'),{pause(){},removeAttribute(){},parentElement:{}});
el('input').parentElement={};el('#studioCopy').removeAttribute=()=>{};
Object.assign(window,{addEventListener(){},removeEventListener(){}});
const create=document.createElement,append=document.body.append;
document.createElement=()=>dialog;document.body.append=()=>{};
el('#rideRecord').onclick();assert(dialog.open);
beforeStudio();recordingTour.tick(180);recordingTour.key('ArrowRight');assert(!el('#rideNext').disabled);
el('#studioClose').onclick();assert(!dialog.open);
document.createElement=create;document.body.append=append;
assert.deepEqual(heard.shift(),[gate,0]);
clip.end();assert(el('#rideNext').disabled);recordingTour.stop();
console.log('Immediate departures, stale event isolation, media timing, playback errors, hold and recording studio passed.');
console.log('174 audio choices verified. No automatic external links or device speech. Playback, position, mute, replay, blocked autoplay and manual retry passed.');
