import assert from 'node:assert/strict';
import {stories} from './public/stories.js';
import {links} from './public/journeys.js';
import {aims} from './public/errands.js';
import {friendName} from './public/meeting.js';
import {storyGuide} from './public/storyGuide.js';

const stops=['admissions','rand','library','stadium','wyatt','commons','rec','ingram',
 'peabodylib','slc','rec','blair','feather','rand','kirkland','alumni'];
const keys=['title','why','question','goal','lesson'];
assert.deepEqual(stories.map(s=>s.place),stops);
assert.equal(links.length,stops.length);
assert.equal(aims.length,stops.length);
for(const step of [-1,16,null,undefined,3.5])assert.equal(storyGuide(step,0),null);
for(let lang=0;lang<3;lang++){
 const titles=new Set(),questions=new Set();
 for(let step=0;step<stops.length;step++){
  const scene=storyGuide(step,lang);
  const key=stops[step]+' / '+step+' / '+lang;
  assert.deepEqual(Object.keys(scene),keys,key);
  for(const field of keys){
   const line=scene[field];
   assert.ok(line&&line===line.trim(),key+' '+field);
   assert.doesNotMatch(line,/[<>|\n]/u,key+' '+field);
   assert.ok(line.length<=(field==='title'?40:165),key+' '+field+' too long');
   if(lang)assert.notEqual(line,storyGuide(step,0)[field],key+' untranslated '+field);
  }
  assert.ok(scene.why.includes(friendName(step)),key+' cast mismatch');
  assert.ok(aims[step][lang]&&links[step][lang],key+' missing clue');
  assert.match(scene.question,lang===2?/^¿[^?]+\?$/:/^[^?]+\?$/,key);
  titles.add(scene.title);questions.add(scene.question);
 }
 assert.equal(titles.size,stops.length);
 assert.equal(questions.size,stops.length);
}
assert.deepEqual(storyGuide(0),storyGuide(0,0));
assert.deepEqual(storyGuide(2,42),storyGuide(2,0));
console.log('16 main encounters × 3 languages verified against the cast, locations and existing clues.');
