import assert from 'node:assert/strict';
import {createNarrator} from './public/narrator.js';
import {meetingPause} from './public/meeting.js';
import {tourText} from './public/tourDetails.js';
import {stops} from './public/tourRoute.js';
import {places} from './public/geography.js';
let language=1,story=false;
const opened=[],played=[];
globalThis.Audio=class{play(){played.push(this.src);return Promise.resolve()}pause(){}};
globalThis.speechSynthesis={speak(){throw Error('Device narration must never run')}};
const n=createNarrator({lang:()=>language,canPlay:()=>!story,guide:(key,line)=>opened.push({key,line})});
for(language=0;language<3;language++)for(const p of [...stops,...places]){
 const type=p.record?'place:'+p.id:'tour:'+p.i;
 const line=n.text(type,tourText(p,language));
 assert.ok(line?.length>28&&!line.includes('undefined'),type+' '+line)
}
language=1;
n.near('gate','Teks Indonesia',3);
n.play('tour:1','Testing',{auto:true});
assert.equal(opened.length,0);
n.play('tour:1','Dulu');
assert.equal(opened.length,0);assert.match(n.text('tour:1','Dulu'),/mahasiswa/);
language=2;n.replay('tour:1','Guía en español',4);
assert.equal(n.text('tour:1','Guía en español'),'Guía en español');
story=true;n.play('gate','Should be ignored');
assert.equal(opened.length,0);assert.deepEqual(played,Array(3).fill('guide26/vu2.mp3'));
const pause=meetingPause(),person={host:true};
assert(!pause.ready(person,0,0,false));assert(!pause.ready(person,0,3,false));
assert(!pause.ready(person,0,3.5,true,true));assert(!pause.ready(person,0,4.5,true,true));
assert(!pause.ready({},0,5,true));assert(!pause.ready(person,4,6,true));
assert(!pause.ready(person,0,7.2,true));assert(!pause.ready(null,0,7.6,true));
assert(!pause.ready(person,0,8,true));assert(!pause.ready(person,0,8.3,true));assert(pause.ready(person,0,8.62,true));
console.log('English guide gesture, mode boundary, proximity, locale, and mission eye contact passed.');

// A deep link may reach the building before the browser permits media playback.
{
 let allow=false,attempts=0,src;
 globalThis.Audio=class{
  pause(){}
  play(){if(this.src?.startsWith('data:'))return Promise.resolve();src=this.src;attempts++;
   return allow?Promise.resolve():Promise.reject(Object.assign(new Error('tap required'),{name:'NotAllowedError'}))}
 };
 const tour=createNarrator({lang:()=>0,canPlay:()=>true});
 tour.play('gate','',{auto:true});await Promise.resolve();assert(tour.blocked);
 allow=true;tour.prime();await Promise.resolve();
 assert.equal(attempts,2);assert.equal(src,'guide26/gate.mp3');assert(tour.isPlaying('gate'));
 tour.suspend();assert(!tour.isPlaying('gate'));tour.restore();assert(tour.isPlaying('gate'));
 allow=false;tour.play('gate','',{auto:true});await Promise.resolve();assert(tour.blocked);
 tour.stop();allow=true;tour.prime();await Promise.resolve();
 assert(!tour.isPlaying('gate'));assert(!tour.blocked);
}
