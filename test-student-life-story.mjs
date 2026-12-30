import assert from 'node:assert/strict';
import {createLife} from './public/campusLife.js';
import {stories} from './public/stories.js';
import {storyGuide} from './public/storyGuide.js';
import {guideTip} from './public/yearbook.js';
import {gateStart} from './public/geography.js';
import {friendName} from './public/meeting.js';
import {normalizeLook} from './public/looks.js';

const noop=()=>{};
const elements=new Map();
function item(id){
 if(!elements.has(id))elements.set(id,{style:{},classList:{toggle:noop},setAttribute:noop,querySelector:item,querySelectorAll:()=>[],append:noop});
 return elements.get(id)
}
globalThis.window={addEventListener:noop};
globalThis.document={getElementById:id=>item('#'+id),querySelector:item,querySelectorAll:()=>[],createElement:item};
const logFor=step=>Array.from({length:step},(_,i)=>i%2);
async function play(lang,step,values=[82,9,7,25],raw){
 elements.clear();
 const [x,z]=gateStart.spawn;
 const s={x,z,yaw:gateStart.yaw,y:0,mode:'walk',avatar:normalizeLook({})};
 const seen={view:'',notices:[],saved:null,meeting:null};
 const life=createLife({s,get:()=>raw??JSON.stringify({arrival:{track:'local'},step,log:logFor(step),values}),
  save:(_,value)=>seen.saved=JSON.parse(value),show:html=>{seen.view=html},close:noop,
  tr:(...args)=>args[lang],lang:()=>lang,start:async()=>true,back:noop,fx:noop,refresh:noop,
  settings:noop,conversation:{open:o=>{seen.meeting=o}},support:{},clearWay:noop,
  notice:line=>seen.notices.push(line),findWay:noop,directory:noop});
 const entry=life.entry();
 life.welcome();
 assert(seen.view.includes('id="playYear"'));
 await item('#playYear').onclick();
 if(!life.active)await item('#routelocal').onclick();
 assert(life.active);
 const arrive=()=>{
  const room=life.targetRoom();
  if(room){
   s.room={id:room,level:0,host:[1,-4],outside:[x,z,gateStart.yaw],exit:[0,11],clear:()=>true,readers:[]};
   s.x=1;s.z=-2;s.yaw=0
  }else{
   const p=life.partner();
   [s.x,s.z]=p.spot;s.yaw=p.angle
  }
  assert(life.arrived(),'arrival at step '+step);
  life.activity();
  assert(seen.meeting,'no conversation at step '+step);
  return seen.meeting
 };
 return {s,life,entry,seen,arrive}
}
function journal(html,log,lang){
 assert(html.includes('class="myGuide"'));
 assert.equal((html.match(/<article>/g)||[]).length,log.length);
 for(const [step,choice] of log.entries()){
  assert(html.includes(guideTip(step,choice,lang)),'missing guide tip '+step);
  assert(html.includes(stories[step].choices[choice][0][lang]),'missing saved action '+step)
 }
}
for(let lang=0;lang<3;lang++){
 for(let step=0;step<16;step++){
  const {s,life,entry,seen,arrive}=await play(lang,step);
  const briefing=storyGuide(step,lang);
  assert.equal(life.state().step,step);
  assert(entry.content.includes(briefing.title));
  assert(entry.content.includes(briefing.why));
  assert.equal(life.partner().name,friendName(step));
  assert.equal(life.arrived(),false);
  life.activity(); // Outside interaction range, display the agenda instead.
  assert.equal(seen.meeting,null);
  assert(seen.view.includes(briefing.question)&&seen.view.includes(briefing.goal));
  assert.doesNotMatch(seen.view,/undefined|\bNaN\b/);
  if(step)journal(seen.view,logFor(step),lang);
  const meet=arrive();
  assert.equal(meet.phase,step);
  assert.equal(meet.note,briefing.why);
  assert.equal(meet.decision.question,briefing.question);
  assert.deepEqual(meet.decision.labels.slice().sort(),stories[step].choices.map(c=>c[0][lang]).sort());
  for(const choice of [0,1])assert(!meet.buttons(choice)[0].disabled);
  if(step===0){
   assert.equal(meet.person.name,'Maya');
   const mood=life.state().comfort,stats=[...life.state().values];
   life.healthVisit(false);assert.equal(seen.saved.comfort,mood-12);
   life.healthVisit(true);assert.equal(seen.saved.comfort,mood);
   assert.deepEqual(seen.saved.values,stats);assert.equal(life.state().step,0);
   assert.equal(meet.place,'Old Gym');
   assert.equal(life.checkpoint(),null);
   const pos=[s.x,s.z,s.yaw];
   meet.later.act();assert.equal(life.state().step,0);
   const action=arrive().buttons(0)[0];
   assert.equal(action.label,stories[0].choices[0][0][lang]);
   action.act();
   assert.equal(seen.saved.step,1);assert.deepEqual(seen.saved.log,[0]);
   assert.deepEqual(seen.saved.values,[76,11,19,25]);
   assert(seen.view.includes(guideTip(0,0,lang))&&seen.view.includes(briefing.lesson));
   assert.equal(life.targetRoom(),'rand');
   assert(seen.view.includes('Rand')&&seen.view.includes('id="nextWalk"'));
   item('#nextWalk').onclick();
   assert.deepEqual([s.x,s.z,s.yaw],pos,'an outcome must not teleport the player');
   const cast=life.farewells.cast([],1/60);
   assert.equal(cast.length,1);assert.equal(cast[0].name,'Maya');
   assert(cast[0].waving&&!life.knows(cast[0]));
   life.agenda();journal(seen.view,[0],lang);
   assert(seen.view.includes(storyGuide(1,lang).question));
   assert(seen.view.includes('id="walkThere"'))
  }else if(step===15){
   meet.buttons(1)[0].act();
   assert.equal(seen.saved.step,16);
   journal(seen.view,[...logFor(15),1],lang);
   assert(seen.view.includes('id="liveOn"'));
   item('#liveOn').onclick();journal(seen.view,seen.saved.log,lang)
  }
  life.suspend()
 }
 const tired=await play(lang,0,[1,5,5,4]);
 const rest=tired.arrive().buttons(0);
 assert(rest[0].disabled&&rest[0].note&&rest.length===2);
 rest[1].act();
 assert.equal(tired.life.state().step,0);assert.equal(tired.life.state().values[0],21);
 assert(!tired.seen.meeting.buttons(0)[0].disabled);
 tired.life.suspend();
 const broke=await play(lang,1,[66,4,5,0]);
 const lunch=broke.arrive().buttons(1);
 assert(lunch[0].disabled&&lunch[0].note&&lunch.length===2);
 assert.equal(lunch[1].label,stories[1].choices[1][0][lang]);
 lunch[1].act();assert.deepEqual(broke.seen.saved.log,[0,1]);
 assert.equal(broke.seen.saved.values[3],0);
 broke.life.suspend()
}
for(const raw of ['{','{"step":17,"log":[],"values":[1,1,1,1]}','{"step":1,"log":[2],"values":[1,1,1,1]}']){
 const {life}=await play(1,0,undefined,raw);
 assert.equal(life.state().step,0);assert.equal(life.partner().name,'Maya');life.suspend()
}
console.log('48 integrated encounters passed. Old Gym choice, farewells, all journal pages, finale, out-of-range, energy, money and invalid-save guards verified.');
