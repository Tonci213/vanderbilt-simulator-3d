import assert from 'node:assert/strict';
import {catalogue,copyFor,guideId} from './public/audioStudio.js';
import {chapterFor} from './public/campusChapters.js';
import {storyFor} from './public/placeStory.js';
import {recording,tourAudio} from './public/stopVoice.js';
import {bridgeEast,bridgeWest} from './public/bridge.js';
import {gateStart,oldGymGate} from './public/geography.js';
import {communityStops} from './public/communityStops.js';
import {buildings,roomKey} from './public/doors.js';
import {stops} from './public/tourRoute.js';
import {visitPoints,nearbyPoint} from './public/visitPoints.js';

function check(point,id){
 assert.equal(guideId(point),id);
 assert.equal(chapterFor(point).id,id);
 assert.equal(recording(point),'guide26/'+id+'.mp3');
 for(let lang=0;lang<3;lang++){
  const expected=chapterFor(id,lang).paragraphs,story=storyFor(point,lang);
  assert.deepEqual(story.paragraphs,expected,id);
  assert.deepEqual(copyFor(point,lang),expected,id);
  const audio=tourAudio(point,story);
  assert.equal(audio.src,recording(id));
  if(audio.url)assert.equal(stops.find(q=>q.id===id)?.link,audio.url);
 }
}
for(const q of catalogue()){
 check(q,q.id);
 check(q.p,q.id);
}
for(const p of visitPoints){
 const id=guideId('place:'+p.id);
 check(p,id);
 check({id:p.id,i:p.i},id);
}
for(const p of buildings)check(p,guideId('inside:'+roomKey(p)+':0'));
for(const p of stops)check(p,guideId('tour:'+p.i));
for(const p of [gateStart,oldGymGate])check(p,'gate');
for(const p of [bridgeEast,bridgeWest])check(p,'bridge');
assert.equal(chapterFor({id:'alumni',i:3}).id,'alumni');
assert.equal(chapterFor({i:3}),null);
assert.equal(chapterFor('tour:25'),null);
assert.equal(chapterFor('constructor'),null);
for(const p of communityStops){
 assert.equal(nearbyPoint(p.x,p.z),p);
 assert.equal(nearbyPoint(...p.spawn),p);
 assert.equal(chapterFor(p).sources[1][1],p.record.url2);
}
assert.equal(chapterFor('bcm').sources[1][0],'Baptist and Reflector');
console.log('Guide IDs, stories and recordings agree across stops, doors, map markers and community locations in three languages.');
