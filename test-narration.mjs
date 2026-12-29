import assert from 'node:assert/strict';
import {createNarrator} from './public/narrator.js';
import {meetingPause} from './public/meeting.js';
import {tourText} from './public/tourDetails.js';
import {stops} from './public/tourRoute.js';
import {places} from './public/geography.js';
let language=1,story=false;
const opened=[];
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
assert.equal(opened[0].key,'tour:1');assert.match(opened[0].line,/mahasiswa/);
language=2;n.replay('tour:1','Guía en español',4);
assert.equal(opened[1].line,'Guía en español');
story=true;n.play('gate','Should be ignored');
assert.equal(opened.length,2);
const pause=meetingPause(),person={host:true};
assert(!pause.ready(person,0,0,false));assert(!pause.ready(person,0,3,false));
assert(!pause.ready(person,0,3.5,true,true));assert(!pause.ready(person,0,4.5,true,true));
assert(!pause.ready({},0,5,true));assert(!pause.ready(person,4,6,true));
assert(!pause.ready(person,0,7.2,true));assert(!pause.ready(null,0,7.6,true));
assert(!pause.ready(person,0,8,true));assert(!pause.ready(person,0,8.3,true));assert(pause.ready(person,0,8.62,true));
console.log('English guide gesture, mode boundary, proximity, locale, and mission eye contact passed.');
