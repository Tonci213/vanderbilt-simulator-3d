import assert from 'node:assert/strict';
import {test} from 'node:test';
import {setImmediate as tick} from 'node:timers/promises';
import {createLife} from './public/campusLife.js';
import {dormLayout} from './public/dormActivity.js';
import {chooseProfile} from './public/enrollment.js';
import {missionLimit,missionsFor,savedStage,startStage,nextStages,nextFor,advanceLevel,levelNumber} from './public/studentLevels.js';
import {campaign,degreeLevels} from './public/academicPath.js';
import {portal,building} from './public/doors.js';
import {gateStart} from './public/geography.js';
import {normalizeLook} from './public/looks.js';
import {account} from './public/pocket.js';
import {arrivalPlan} from './public/intlSteps.js';

const noop=()=>{};
const node=()=>({focus:noop,style:{},dataset:{},classList:{toggle:noop,add:noop,remove:noop},setAttribute:noop,isConnected:true});
// Drive the game's own handlers. Only rendering, the clock between conversations,
// and movement to the next host are substituted.
function load(store,locale=1,clockNow=()=>Date.UTC(2027,0,2,18)){
 let elements={},markup='',academicButtons=[];
 const modal=node(),seen={},hud={};
 globalThis.window={addEventListener:noop};
 globalThis.document={
  getElementById:id=>elements[id],querySelector:q=>q==='#modal'?modal:elements[q.slice(1)]??(hud[q]??=node()),
  querySelectorAll:sel=>sel==='[data-academic-answer]'?academicButtons:[],createElement:node,contains:el=>el.isConnected
 };
 const show=html=>{
  Object.values(elements).concat(academicButtons).forEach(el=>el.isConnected=false);
  elements={};academicButtons=[];markup=html;modal.open=!!html;
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))elements[id]=node();
  for(const [,i] of html.matchAll(/data-academic-answer="(\d+)"/g))academicButtons.push({...node(),dataset:{academicAnswer:i}});
  if(elements.academicNext)elements.academicNext.hidden=true
 };
 const s={x:gateStart.spawn[0],z:gateStart.spawn[1],yaw:0,y:0,avatar:normalizeLook({}),mode:'walk',bookstoreShift:noop};
 const life=createLife({clockNow,chooseStudent:chooseProfile,s,get:(k,d)=>store[k]??d,save:(k,v)=>store[k]=v,
  show,close:()=>show(''),lang:()=>locale,tr:(...a)=>a[locale],
  start:async()=>{life.saveGame();return true},back:noop,fx:noop,refresh:noop,settings:noop,
  conversation:{open:x=>seen.meeting=x},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop,
  restoreRoom:r=>seen.interior=r});
 function academic(){
  const initial=life.state().step,year=life.state().profile?.year||1;
  let index=0;
  while(elements.academicNext&&index<7){
   const correct=((initial+year+index)*7+3)%3;
   const old=elements.academicNext;
   academicButtons[(correct+1)%3].onclick();
   assert.equal(life.state().step,initial);assert(old.hidden,'wrong answer must not advance');
   academicButtons[correct].onclick();assert(!old.hidden);
   old.onclick();index++;
   if(elements.academicNext)assert.equal(life.state().step,initial)
  }
  if(index){assert.equal(life.state().step,initial+1);assert.match(markup,/missionVictory/)}
  return index
 }
 function click(id){
  if(id==='nextWalk'&&!elements[id]&&elements.academicNext)academic();
  assert(elements[id]?.onclick,'Missing button '+id+' at step '+life.state().step);
  return elements[id].onclick()
 }
 function select(id,value){
  const el=elements['enroll-'+id];el.value=value;el.onchange()
 }
 function reachPaperwork(){
  if(!life.active||!life.state().paperworkResume)return false;
  const room=life.targetRoom();
  if(!room)return false;
  const d=portal(building(room));
  s.room={id:room,name:room,level:0,lift:[-3.1,10.2],host:[1,-4],outside:[d.x,d.z,d.yaw??0],exit:[0,11],clear:()=>true,readers:[]};
  const person=life.partner();[s.x,s.z]=person.spot;s.yaw=person.angle;
  assert(life.arrived());life.activity();return !!elements.caseAction
 }
 function answers(limit=60){
  let count=0;
  while(count<limit){
   if(!elements.caseAction||elements.caseNext?.disabled){if(!reachPaperwork())break}
   if(!elements.caseAction||elements.caseNext?.disabled)break;
   assert.doesNotMatch(markup,/caseChoice[01]/);
   const docs=Object.keys(elements).filter(k=>/^paperDoc\d+$/.test(k));
   if(docs.length){assert(elements.caseAction.disabled);for(const id of docs)elements[id].onclick()}
   elements.caseAction.onclick();assert.equal(elements.caseNext.hidden,false);
   elements.caseNext.onclick();count++
  }
  academic();return count
 }
 function meet(){
  const room=life.targetRoom();
  s.room=null;
  if(room){
   const d=portal(building(room));
   s.room={id:room,name:room,level:0,lift:[-3.1,10.2],host:[1,-4],outside:[d.x,d.z,d.yaw??0],exit:[0,11],clear:()=>true,readers:[]}
  }
  const key=life.dormDestination(),m=missionsFor(life.state())[life.state().step];
  if(key){
   const stay=()=>{s.room.level=key;s.room.dormKey=key;s.z=7.2};
   assert.equal(life.checkpoint().dormObject,null);assert(!life.arrived());
   stay();assert.equal(life.checkpoint().spot[1],1.95);assert(!life.arrived());
   if(m.kind==='tidy'){
    return {custom:m.dialogue,person:life.partner(),buttons:()=>[{act:()=>{}}]}
   }
   s.z=1.1;
  }
  const person=life.partner();
  [s.x,s.z]=person.spot;s.yaw=person.angle;
  assert(life.arrived(),'Host unreachable at '+life.destination());
  seen.meeting=null;life.activity();
  if(elements.caseAction&&m?.conversationKey==='visa')return {custom:m.dialogue,person,buttons:()=>[{act:noop}]};
  assert(seen.meeting,'No meeting at step '+life.state().step);
  return seen.meeting
 }
 return {s,life,click,select,answers,academic,meet,meeting:()=>seen.meeting,visible:id=>!!elements[id],html:()=>markup}
}

function tidy(ui,m,id){
 const [x,z]=dormLayout(m.roomKey).stands[id];Object.assign(ui.s,{x,z});
 assert.equal(ui.life.checkpoint().dormObject,id);assert(ui.life.arrived());ui.life.activity()
}
function completeRoom(ui,m){
 if(m.kind==='tidy')for(const k of ['bed','desk','storage'])tidy(ui,m,k);
 if(m.kind==='register'){ui.click('yesEnroll');assert(!ui.life.state().classSchedules?.[ui.life.state().stage]);ui.click('yesEnroll');assert(ui.life.state().classSchedules[ui.life.state().stage])}
}
const paths=[
 ['undergrad','new','local','local',0],
 ['master','prospect','ext','pending',1],
 ['phd','new','j','initial',2],
 ['edd','continuing','f','active',1],
 ['jd','new','f','transfer',0],
 ['md','new','local','local',2]
];

const roles={prospective:'undergrad',undergrad:'undergrad',graduate:'master',phd:'phd'};
const scenarios=[];
for(const [role,level] of Object.entries(roles)){
 for(const [lang,background] of ['domestic','international'].entries()){
  const status=role==='prospective'?'prospect':'new';
  const track=background==='international'?'f':'local';
  const visa=track==='local'?'local':status==='prospect'?'pending':'initial';
  scenarios.push({role,background,level,status,track,visa,lang})
 }
}
for(const [level,status,track,visa,lang] of paths){
 const role=status==='prospect'?'prospective':level==='phd'||level==='undergrad'?level:'graduate';
 const background=track==='local'?'domestic':'international';
 scenarios.push({role,background,level,status,track,visa,lang,draft:{level,status,track,visa,application:'community'}})
}
for(const {role,background,level,status,track,visa,lang,draft} of scenarios){
 test('Saved academic level through graduation and next level · '+role+' / '+background+(draft?' (legacy '+level+')':''),async()=>{
  const store=draft?{campusLife1:JSON.stringify({profileDraft:draft,step:0,log:[],values:[78,0,0,25]})}:{};
  let ui=load(store,lang);
  await ui.life.play();
  const intl=track!=='local';
  if(role!=='prospective'&&status==='new'){ui.click('enroll-role-new');ui.click('enroll-degree-'+role)}
  else ui.click('enroll-role-'+role);
  ui.click('enroll-background-'+background);
  // Leaving the form before confirmation must restore the draft, not restart.
  ui=load(store,lang);await ui.life.play();
  await ui.click('enrollConfirm');
  assert(!ui.visible('startLevel'));assert(ui.visible('playBoardMission'));
  // A returning player may already be in the ten-mission academic chapter.
  const saved=JSON.parse(store.campusLife1);
  saved.stage=level==='phd'?'phd':level==='undergrad'?'undergrad':'master';
  store.campusLife1=JSON.stringify(saved);
  ui=load(store,lang);await ui.life.play();
  assert(ui.answers()>=arrivalPlan(track,lang,ui.life.state().profile).split);
  await tick();ui.answers();
  const g=ui.life.state(),plan=missionsFor(g),limit=missionLimit(g);
  assert(ui.life.active);
  assert.equal(g.profile.level,level);
  assert.equal(g.profile.status,status);
  assert.equal(g.profile.track,track);
  assert.equal(g.profile.visa,visa);
  assert.equal(g.profile.role,role);assert.equal(g.profile.background,background);
  if(draft&&status==='prospect')assert.equal(g.profile.application,'community');
  assert.equal(plan.length,limit);
  assert.equal(g.values[3],25);
  assert.equal(ui.life.arrival.pending(),false);
  const lunch=level==='md'?1:0;
  if(lunch){assert(account(g,-25,'Supplies'));ui.life.saveGame()}
  const lunchBalance=lunch?0:18;
  for(let i=0;i<limit;i++){
   const {life}=ui;
   const current=life.state();
   assert.equal(current.step,i);
   life.agenda();
   assert(!/(?:Mission|Misi|Misión) \d+\s*\/\s*16\b/.test(ui.html()));
   const meeting=ui.meet();
   assert.equal(meeting.custom.words[0][lang],plan[i].dialogue.words[0][lang]);
   assert.equal(meeting.person.variant,plan[i].variant);
   if(i===3)assert(life.arrival.ready('library'));
   const balance=current.values[3],energy=current.values[0];
   const picked=i===1?lunch:(i+lang)%2;
   const action=meeting.buttons(picked)[0];
   assert(!action.disabled);
   action.act();completeRoom(ui,plan[i]);
   ui.answers();
   assert.equal(current.step,i+1);
   assert.equal(current.log[i],plan[i].kind==='tidy'||plan[i].conversationKey==='visa'?0:picked);
   assert.equal(life.arrival.pending(),false);
   assert.equal(current.values[3],i===1?lunchBalance:i===3?balance+12:balance);
   if([1,5].includes(i))assert(current.values[0]>energy);
   if(i===3){
    assert(current.values[0]<energy);
    assert.equal(life.arrival.needsCard(),intl);
    action.act(); // A stale confirmation must not award another paycheck.
    assert.equal(current.step,4);assert.equal(current.values[3],lunchBalance+12);
    assert.equal(current.ledger.filter(r=>r.amount>0).length,1)
   }
   assert.match(ui.html(),/congrat|selamat|felicidad|enhorabuena/i);
   assert.match(ui.html(),/missionVictory/);assert.match(ui.html(),/missionConfetti/);assert(ui.visible('nextWalk'));
   assert.equal(JSON.parse(store.campusLife1).step,i+1);
   if(i===limit-1){ui.click('nextWalk');assert(ui.visible('path-'+nextFor(current)[0]));break}
   ui.click('nextWalk');
   ui.answers();
   if([1,3,9,10].includes(i)){
    life.suspend();ui=load(store,lang);await ui.life.play();
    assert.equal(ui.life.state().step,i+1);
    assert.deepEqual(ui.life.state().values,current.values);
    assert.equal(ui.life.arrival.needsCard(),false)
   }
  }
  ui.life.suspend();ui=load(store,lang);await ui.life.play();
  assert.equal(ui.life.state().step,limit);
  const next=nextFor(ui.life.state())[0];assert(ui.visible('path-'+next));
  await ui.click('path-'+next);assert(ui.life.active);
  assert.equal(ui.life.state().step,0);assert.equal(ui.life.state().stage,next);
  assert.equal(ui.life.state().values[3],lunchBalance+12);
  assert.equal(ui.life.state().completedLevels[0].log.length,limit);
  assert.equal(ui.life.state().ledger.filter(r=>r.amount>0).length,1)
 })
}

test('Academic decisions are degree-specific, with shared campus experiences',()=>{
 assert.deepEqual(new Set(paths.map(p=>p[0])),new Set(degreeLevels));
 const plans=degreeLevels.map(level=>campaign({level,status:'new',funding:'self'}));
 for(const index of [2,4,6,8])for(const lang of [0,1,2]){
  assert.equal(new Set(plans.map(p=>p[index].prompt[lang])).size,6)
 }
 for(const index of [1,5,7,9])assert.equal(new Set(plans.map(p=>p[index].place)).size,1)
});

test('Legacy saves retain purchases, grades and funds without repeating a paid library shift',async()=>{
 for(const n of [2,3,4,9,15,16]){
  const old={step:n,log:Array(n).fill(0),values:[70,43,12,0],kit:{skate:true},grades:[3,null,null,null],arrival:{track:'local',steps:[],card:[]}};
  const store={campusLife1:JSON.stringify(old)};
  let ui=load(store);await ui.life.play();ui.click('enroll-role-undergrad');await ui.click('enrollConfirm');
  const first=ui.life.state().step;
  assert(n<=2?first<=3:first>=4);
  assert.equal(first===10,n===16);
  ui.life.suspend();ui=load(store);await ui.life.play();
  const g=ui.life.state();
  assert.equal(g.step,first);assert.equal(g.log.length,first);
  assert(g.kit.skate);assert.equal(g.grades[0],3);assert.equal(g.values[3],0);
  ui.life.agenda();assert(!ui.visible('enrollConfirm'))
 }
});

test('Reloading a half-completed check-in or work application resumes the pending task exactly once',async()=>{
 const store={};let ui=load(store);
 await ui.life.play();ui.click('enroll-role-new');ui.click('enroll-degree-undergrad');ui.click('enroll-background-international');await ui.click('enrollConfirm');
 const saved=JSON.parse(store.campusLife1);saved.stage='undergrad';store.campusLife1=JSON.stringify(saved);
 ui=load(store);await ui.life.play();assert.equal(ui.answers(1),1);
 const reload=async()=>{if(ui.life.active)ui.life.suspend();ui=load(store);await ui.life.play()};
 await reload();assert(!ui.life.active);assert.equal(ui.answers(),9);
 await tick();assert(ui.life.active);assert(ui.life.state().paperworkResume);
 assert.equal(ui.answers(2),2);assert.equal(ui.life.state().arrival.steps.length,12);
 await reload();assert.equal(ui.answers(),3);assert(!ui.life.arrival.pending());assert.equal(ui.life.state().step,0);
 ui.meet().buttons(1)[0].act();ui.answers();assert.equal(ui.life.state().step,1);
 ui.click('nextWalk');ui.meet().buttons(0)[0].act();ui.answers();
 ui.click('nextWalk');ui.meet().buttons(0)[0].act();ui.answers();
 ui.click('nextWalk');assert.equal(ui.answers(2),2);
 await reload();assert.equal(ui.life.state().step,3);assert.equal(ui.life.state().values[3],18);
 ui.answers();assert(ui.life.arrival.ready('library'));
 ui.meet().buttons(0)[0].act();ui.answers();assert.equal(ui.life.state().values[3],30);
 await reload();assert.equal(ui.life.state().step,4);ui.answers();
 assert(!ui.life.arrival.needsCard());assert.equal(ui.life.state().values[3],30)
});

for(const role of ['prospective','undergrad','graduate','phd'])for(const background of ['international','domestic']){
 test('Mission cards, housing and level handoff · '+role+' / '+background,async()=>{
  const store={};let ui=load(store);
  assert.equal((ui.life.board().match(/class="missionTile (?:done|current|later|preview)"/g)||[]).length,10);
  await ui.life.play();
  if(role==='prospective')ui.click('enroll-role-prospective');
  else {ui.click('enroll-role-new');ui.click('enroll-degree-'+role)}
  ui.click('enroll-background-'+background);
  await ui.click('enrollConfirm');
  assert(!ui.visible('startLevel'));assert(ui.visible('playBoardMission'));assert.equal((ui.html().match(/class="missionTile (?:done|current|later|preview)"/g)||[]).length,10);
  assert.match(ui.html(),/Pilih (?:kamar asramamu|asrama untuk tur)/);
  let current=ui.life.state();assert.equal(current.stage,startStage(current.profile));
  await ui.click('playBoardMission');ui.answers();await tick();ui.answers();assert(ui.life.active);
  const count=role==='prospective'?(background==='domestic'?9:2):1;
  for(let level=0;level<count;level++){
   current=ui.life.state();
   const stage=current.stage,limit=missionLimit(current);
   for(let i=0;i<limit;i++){
    assert.equal(current.step,i);
    const plan=missionsFor(current),m=plan[i];
    const meeting=ui.meet(),action=meeting.buttons(i%2)[0];
    assert(!action.disabled);action.act();completeRoom(ui,m);ui.answers();
    assert.equal(current.step,i+1,'mission '+stage+' '+i);
    if(m.kind==='housing'){
     assert.equal(current.home,m.housingKeys[i%2]);
     assert(['tidy','dormTour'].includes(missionsFor(current)[i+1].kind));
    }
    assert.match(ui.html(),/Selamat/);
    if(i===limit-1)break;
    ui.click('nextWalk');ui.answers();
   }
   const balance=current.values[3],home=current.home;
   // Resume at the boundary and guard against a duplicate continue event.
   if(background!=='citizen'){ui.life.suspend();ui=load(store);await ui.life.play()}
   const next=stage==='visit'&&background==='international'?'gradMove':nextFor(current)[0];
   assert(ui.visible('path-'+next));
   const done=ui.life.state();assert.equal(done.step,limit);
   const selectPath=document.getElementById('path-'+next).onclick;
   await selectPath();await selectPath();ui.answers();await tick();assert.equal(done.step,0);assert.equal(done.stage,next);
   assert.equal(done.values[3],balance);assert.equal(done.home,home);
   assert.equal(levelNumber(done),level+2);assert.equal(done.completedLevels.at(-1).log.length,limit);
   assert.equal((ui.life.board().match(/class="missionTile (?:done|current|later|preview)"/g)||[]).length,missionLimit(done));
   assert(ui.life.active);assert(!ui.visible('startLevel'));assert(!ui.visible('enrollConfirm'))
  }
 })
}
test('Existing profiles reopen the correct board without losing their completed missions',async()=>{
 const profile={level:'phd',degree:'Ph.D.',status:'continuing',track:'local',program:'Education Policy and Leadership',school:'Peabody'};
 for(const step of [0,4,10]){
  const initial={profile,step,log:Array(step).fill(0),values:[80,10,5,33],arrival:{track:'local',steps:[]},sawDiploma:step===10};
  const ui=load({campusLife1:JSON.stringify(initial)});
  assert.equal(savedStage(ui.life.state()),step===0?'phdMove':'phd');
  assert.equal((ui.life.board().match(/missionTile done/g)||[]).length,step);
  assert.equal(ui.life.state().values[3],33);
  if(step===10){assert(ui.life.state().graduated);assert.doesNotMatch(ui.life.board(),/id="playBoardMission"/);assert.equal(missionsFor(ui.life.state()).length,10)}
 }
});

for(const background of ['international','domestic'])for(const destination of ['move','gradMove']){
 test('Prospective path choice persists, '+background+' to '+destination,async()=>{
  const profile={role:'prospective',background,level:'undergrad',status:'prospect',degree:'Undergraduate',
   school:'Vanderbilt University',funding:'self',track:background==='international'?'f':'local',
   visa:background==='international'?'active':'local'};
  const log=Array.from({length:20},(_,i)=>i%2);
  const initial={profile,stage:'visit',missionEdition:20,step:20,log,home:'murray',values:[76,25,17,109],
   arrival:{track:profile.track,steps:profile.track==='f'?['status']:[],card:[]},bonds:{Maya:3},kit:{skate:true}};
  const store={campusLife1:JSON.stringify(initial)},ui=load(store);
  const old=ui.life.state(),before=JSON.stringify(old);
  for(const target of [undefined,'master','phd','visit'])assert(!advanceLevel(old,target));
  assert.equal(JSON.stringify(old),before);
  for(let n=0;n<10;n++)assert(!advanceLevel({...old,step:n,log:log.slice(0,n)},destination));
  await ui.life.play();assert(ui.visible('path-move')&&ui.visible('path-gradMove'));
  await ui.click('path-'+destination);
  const after=ui.life.state();
  assert.equal(after.stage,destination);assert.equal(after.step,0);
  assert.deepEqual(after.completedLevels[0].log,log.slice(0,10));assert.deepEqual(after.completedLevels[0].previousMissionRun.log,log);assert.equal(after.completedLevels[0].profile.role,'prospective');
  assert.equal(after.profile.role,destination==='move'?'undergrad':'graduate');
  assert.equal(after.profile.background,background);assert.equal(after.home,'murray');
  assert.equal(after.bonds.Maya,3);assert(after.kit.skate);assert.equal(after.values[3],109);
  assert(!advanceLevel(after,destination));assert.equal(after.completedLevels.length,1);
  ui.life.suspend();const resumed=load(store);await resumed.life.play();
  const r=resumed.life.state();assert.equal(r.stage,destination);assert.equal(r.profile.background,background);
  assert.equal(missionsFor(r).length,10);assert(missionsFor(r).some(m=>m.background===background));
  assert(!resumed.visible('enrollConfirm'));
 })
}
test('The active mission is the only playable card for every role and background',()=>{
 for(const role of ['prospective','undergrad','graduate','phd']){
  const personalMissions=new Set();
  for(const background of ['international','domestic']){
   const level={prospective:'undergrad',undergrad:'undergrad',graduate:'master',phd:'phd'}[role];
   const profile={role,level,background,status:role==='prospective'?'prospect':'new',funding:'self',track:background==='international'?'f':'local'};
   for(const step of [0,1,8,9,10]){
    const g={profile,stage:startStage(profile),missionEdition:'10x20',step,log:Array(step).fill(1),values:[80,20,18,50],statusMission:true};
    const ui=load({campusLife1:JSON.stringify(g)}),html=ui.life.board();
    assert.equal((html.match(/id="playBoardMission"/g)||[]).length,step<10?1:0);
    assert.equal((html.match(/class="missionTile done"/g)||[]).length,step);
    assert.equal((html.match(/class="missionTile later"/g)||[]).length,Math.max(9-step,0));
    for(const target of nextStages(g.stage)){
     const button=html.match(new RegExp('<button[^>]+id="path-'+target+'"[^>]*>'))[0];
     assert.equal(button.includes(' disabled'),step<10)
    }
    const special=missionsFor(g).find(m=>m.background===background);
    assert.equal(special.background,background);assert(html.includes(special.title[1]));personalMissions.add(special.title[1])
   }
  }
  assert.equal(personalMissions.size,2)
 }
});

test('Avatar switches and resumes years, including a partially tidied residence room',async()=>{
 const p={role:'undergrad',level:'undergrad',status:'continuing',entryStatus:'undergrad',year:3,background:'local',track:'local',degree:'Undergraduate',school:'Vanderbilt University'};
 const store={campusLife1:JSON.stringify({stage:'undergrad',profile:p,step:7,log:Array(7).fill(0),values:[80,42,49,70],arrival:{track:'local',steps:[],card:[]},home:'hank',editionFrom:0})};
 let ui=load(store);await ui.life.play();
 const m=missionsFor(ui.life.state())[7];ui.meet();ui.s.x=0;ui.s.z=7;
 assert(!ui.life.arrived());assert.equal(ui.life.state().roomActivity,undefined);
 tidy(ui,m,'bed');assert.deepEqual(ui.life.state().roomActivity.items,['bed']);
 ui.life.suspend();ui=load(store);
 const master={...p,entryStatus:'graduate',role:'graduate',level:'master',year:2,degree:'Graduate'};
 ui.life.setStudent(master);assert.equal(ui.life.state().stage,'master');assert.equal(ui.life.state().step,0);
 ui.life.setStudent(p);assert.equal(ui.life.state().step,7);assert.deepEqual(ui.life.state().roomActivity.items,['bed']);
 await ui.life.play();ui.meet();tidy(ui,m,'desk');tidy(ui,m,'storage');
 assert.equal(ui.life.state().step,8);assert.equal(ui.life.state().values[3],70)
});

test('A prospective field sets the second walking destination and each branch ends at level 20',()=>{
 for(const [field,site,next] of [['vu-1243-masters','peabodyadmin','gradMove'],['vu-1100-bachelors','blair','move'],['vu-1029-doctoral','feather','phdMove']]){
  const g={profile:{role:'prospective',status:'prospect',entryStatus:'prospective',level:'undergrad',studyKey:field,background:'domestic',track:'local',funding:'self'},
   step:0,log:[],stage:'visit',completedLevels:[]};
  assert.equal(missionsFor(g)[1].place,site);
  assert.equal(missionsFor(g)[1].studyKey,field);
  for(let n=1;n<=20;n++){
   const limit=missionLimit(g);assert.equal(levelNumber(g),n);assert.equal(missionsFor(g).length,limit);
   const options=nextFor(g);
   if(n===1)assert.deepEqual(options,[next]);
   g.step=limit-1;g.log=Array(limit-1).fill(0);assert(!advanceLevel(g,options[0]));
   g.step=limit;g.log.push(1);
   if(n===20){assert.deepEqual(options,[]);assert(!advanceLevel(g,'alumni'))}
   else {
    assert(advanceLevel(g,n===1?next:options[0]));
    if(n===1){assert.equal(g.profile.studyKey,field);assert(g.profile.program);assert.equal(g.profile.status,'new');assert.equal(g.profile.year,1)}
   }
  }
 }
});

test('00:08 Nashville arrival defers office and lunch, then restores the daytime mission at 08:00',async()=>{
 const stamp=()=>Date.UTC(2027,0,2,6,8);
 const state={arrival:{track:'local'},profile:{role:'undergrad',background:'domestic',year:1},
  stage:'undergrad',step:0,log:[],values:[78,0,0,.65],invited:'picnic'};
 const store={campusLife1:JSON.stringify(state)};
 let ui=load(store,0,stamp);
 await ui.life.play();
 assert.equal(ui.life.clock().dateKey,'2027-01-02');
 assert.equal(ui.life.clock().season,'winter');
 assert.equal(ui.life.targetRoom(),null);
 assert.equal(ui.life.partner().name,'Maya');
 ui.life.agenda();
 assert.match(ui.html(),/After-hours arrival/);assert.doesNotMatch(ui.html(),/Lunch on Alumni Lawn/);
 const p=ui.life.partner();ui.s.x=p.x;ui.s.z=p.z;
 ui.life.activity();const talk=ui.meeting();assert.equal(talk.activity.id,'night-arrival');
 talk.buttons(0)[0].act();
 assert.equal(ui.life.clock().hour,8);assert.equal(ui.life.state().step,0);
 assert.equal(ui.life.state().values[3],.65);
 ui.life.suspend();ui=load(store,0,stamp);await ui.life.play();
 assert.equal(ui.life.clock().hour,8);
});
