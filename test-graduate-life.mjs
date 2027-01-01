import assert from 'node:assert/strict';
import {missionLimit,missionsFor,migrateLevel,advanceLevel,nextFor,journeyOutline} from './public/studentLevels.js';
import {yearLimits} from './public/studentYears.js';
import {academicChallenge} from './public/academicChallenges.js';
import {boardMarkup} from './public/missionBoard.js';
import {byId,features} from './public/geography.js';
import {building} from './public/doors.js';
import {chatScene} from './public/chatScene.js';
import {clipFor} from './public/speaker.js';
const profile=(stage,year,track='local')=>({role:stage==='master'?'graduate':stage,level:stage,status:'continuing',entryStatus:stage,year,track,background:track==='local'?'domestic':'international',funding:'self',degree:stage,school:'Vanderbilt'});
const game=(stage,year,step=0,track='local')=>({stage,profile:profile(stage,year,track),step,log:Array(step).fill(0),values:[80,40,50,50],missionEdition:'10x20',graduateMissionEdition:1,completedLevels:[],editionFrom:0,difficultyFrom:0});
const all=new Set();
for(const stage of ['master','phd'])for(let year=1;year<=yearLimits[stage];year++){
 const g=game(stage,year),intl=game(stage,year,0,'j'),missions=missionsFor(g),abroad=missionsFor(intl);
 assert.equal(missionLimit(g),15);assert.equal(missions.length,15);assert.equal(abroad.length,15);
 const extra=missions.slice(9,14);
 assert.deepEqual(new Set(extra.map(m=>m.graduateDomain)),new Set(['finance','research','career','wellbeing','community']));
 assert.equal(missions[14].graduateDomain,undefined);
 for(const [i,m] of extra.entries()){
  assert(!all.has(m.title[0]));all.add(m.title[0]);
  assert(byId[m.place]||features[m.place]||building(m.place));
  assert(m.resultNotes.every(n=>n.length===3));assert.notDeepEqual(m.resultNotes[0],m.resultNotes[1]);assert.notDeepEqual(m.choices[0][1],m.choices[1][1]);
  if(['finance','career'].includes(m.graduateDomain))assert.notEqual(m.prompt[0],abroad[9+i].prompt[0]);
  const challenge=academicChallenge(stage,year,9+i,m);
  if(m.graduateDomain==='research'){assert(challenge);assert(challenge.count>=2)}
  for(const lang of [0,1,2])for(const avatar of ['male','female'])for(const friend of ['male','female']){
   const scene=chatScene({mission:m,stage,phase:9+i,lang,avatar,friend});
   for(const [me,text,recording] of [...scene.intro,...scene.answers.flat()])assert(clipFor({lang,text,recording,gender:me?avatar:friend}));
  }
 }
 const html=boardMarkup({game:g,missions,lang:0,place:m=>m.place});assert.match(html,/15 missions/);assert.match(html,/15\/15/);assert.match(html,/Unlocks after mission 15/);
 assert.equal(journeyOutline(g)[0].count,15);
 const next=nextFor(g)[0];
 g.step=14;g.log=Array(14).fill(0);assert(!advanceLevel(g,next));
 g.step=15;g.log.push(0);assert(advanceLevel(g,next));assert.equal(g.completedLevels[0].titles.length,15);assert.equal(journeyOutline(g)[0].count,15);
}
assert.equal(all.size,5*(yearLimits.master+yearLimits.phd));
for(const stage of ['master','phd']){
 const prior=game(stage,1,9),fresh=missionsFor(prior).map(m=>m.title[0]);
 delete prior.graduateMissionEdition;migrateLevel(prior);assert.equal(missionLimit(prior),15);assert.deepEqual(missionsFor(prior).slice(0,9).map(m=>m.title[0]),fresh.slice(0,9));assert.equal(prior.step,9);
 const completed=game(stage,1,10);delete completed.graduateMissionEdition;migrateLevel(completed);assert.equal(missionLimit(completed),10);assert.equal(missionsFor(completed).length,10);assert(advanceLevel(completed,nextFor(completed)[0]));assert.equal(completed.completedLevels[0].titles.length,10);
 const modern=game(stage,1,10);migrateLevel(modern);assert.equal(missionLimit(modern),15);assert(!advanceLevel(modern,nextFor(modern)[0]));
}
for(const stage of ['visit','move','gradMove','phdMove','undergrad','alumni'])assert.equal(missionLimit(game(stage,1)),10);
console.log('40 distinct graduate-life scenarios across eight years; 15-card progression, correct voice mapping, domestic/international context and legacy saves verified.');
