import assert from 'node:assert/strict';
import {academicChallenge,stageDifficulty,orderedOptions} from './public/academicChallenges.js';
import {yearActivitiesFor,yearLimits} from './public/studentYears.js';
import {missionLimit,missionsFor} from './public/studentLevels.js';
import {boardMarkup} from './public/missionBoard.js';
import {building} from './public/doors.js';
import {byId,features} from './public/geography.js';
const levels=['undergrad','master','phd'];
const make=(stage,year,difficultyFrom=0)=>({stage,step:0,editionFrom:0,difficultyFrom,profile:{level:stage,role:stage==='master'?'graduate':stage,status:'continuing',year,entryStatus:stage,track:'local',background:'domestic',degree:stage,funding:'self',program:'',school:'Vanderbilt'}});
const seen=new Set();
for(const stage of levels){
 for(let year=1;year<=yearLimits[stage];year++){
  const g=make(stage,year),missions=missionsFor(g);
  assert.equal(missions.length,missionLimit(g));
  for(const [j,index] of [6,8].entries()){
   assert.equal(missions[index].title[0],yearActivitiesFor(stage,year)[j][1].split('|')[0]);
   assert(!seen.has(missions[index].title[0]));seen.add(missions[index].title[0]);
   assert(byId[missions[index].place]||features[missions[index].place]||building(missions[index].place));
  }
  for(const index of [2,4,6,8]){
   const ch=academicChallenge(stage,year,index,missions[index]);assert(ch);
   assert.equal(ch.count,stage==='undergrad'?(year>=3?2:1):stage==='master'?(year>=2?3:2):year>=3?4:3);
   assert.equal(ch.questions.length,ch.count);
   for(const row of ch.questions){
    assert.equal(row.prompt.length,3);assert.equal(row.why.length,3);assert.equal(row.options.length,3);
    for(let l=0;l<3;l++)assert.equal(new Set(row.options.map(o=>o[l])).size,3);
    for(let seed=0;seed<3;seed++){const opts=orderedOptions(row,seed);assert.equal(opts.filter(o=>o.correct).length,1);assert.deepEqual(opts[seed%3].label,row.options[0])}
   }
  }
  for(const index of [0,1,3,5,7])assert.equal(academicChallenge(stage,year,index,missions[index]),null);
  const html=boardMarkup({game:g,missions,lang:0,place:m=>m.place});
  assert.match(html,/missionDifficulty/);assert(!html.includes('undefined'));
 }
}
assert.equal(seen.size,2*(yearLimits.undergrad+yearLimits.master+yearLimits.phd));
assert(stageDifficulty('visit').rank<stageDifficulty('move').rank);
assert(stageDifficulty('undergrad').rank<stageDifficulty('master').rank);
assert(stageDifficulty('master').rank<stageDifficulty('phd').rank);
for(const stage of ['move','gradMove','phdMove']){
 const registered=academicChallenge(stage,1,6,{kind:'register'});
 assert.equal(registered.count,1);assert(registered.questions[0].prompt[0]);
}
assert.equal(academicChallenge('visit',1,6,{kind:'register'}),null);
const old=missionsFor(make('phd',3,10)),fresh=missionsFor(make('phd',3,0));
assert.notEqual(old[6].title[0],fresh[6].title[0]);
const mid=missionsFor(make('phd',3,7));
assert.equal(mid[6].title[0],old[6].title[0]);assert.equal(mid[8].title[0],fresh[8].title[0]);
console.log('24 distinct yearly academic activities; all 10/15-mission paths, graduated difficulty, three languages, tracked past missions and safe answer retries verified.');
