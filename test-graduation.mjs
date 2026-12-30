import assert from 'node:assert/strict';
import {test} from 'node:test';
import {setImmediate as tick} from 'node:timers/promises';
import {createLife} from './public/campusLife.js';
import {chooseProfile} from './public/enrollment.js';
import {campaign,degreeLevels} from './public/academicPath.js';
import {portal,building} from './public/doors.js';
import {gateStart} from './public/geography.js';
import {normalizeLook} from './public/looks.js';
import {account} from './public/pocket.js';

const noop=()=>{};
const node=()=>({focus:noop,style:{},dataset:{},classList:{toggle:noop},setAttribute:noop,isConnected:true});
// Drive the game's own handlers. Only rendering, the clock between conversations,
// and movement to the next host are substituted.
function load(store,locale=1){
 let elements={},markup='';
 const modal=node(),seen={},hud={};
 globalThis.window={addEventListener:noop};
 globalThis.document={
  getElementById:id=>elements[id],querySelector:q=>q==='#modal'?modal:elements[q.slice(1)]??(hud[q]??=node()),
  querySelectorAll:()=>[],createElement:node
 };
 const show=html=>{
  Object.values(elements).forEach(el=>el.isConnected=false);
  elements={};markup=html;modal.open=!!html;
  assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))elements[id]=node()
 };
 const s={x:gateStart.spawn[0],z:gateStart.spawn[1],yaw:0,y:0,avatar:normalizeLook({}),mode:'walk',bookstoreShift:noop};
 const life=createLife({chooseStudent:chooseProfile,s,get:(k,d)=>store[k]??d,save:(k,v)=>store[k]=v,
  show,close:()=>show(''),lang:()=>locale,tr:(...a)=>a[locale],
  start:async()=>{life.saveGame();return true},back:noop,fx:noop,refresh:noop,settings:noop,
  conversation:{open:x=>seen.meeting=x},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop,
  restoreRoom:r=>seen.interior=r});
 function click(id){
  assert(elements[id]?.onclick,'Missing button '+id+' at step '+life.state().step);
  return elements[id].onclick()
 }
 function select(id,value){
  const el=elements['enroll-'+id];el.value=value;el.onchange()
 }
 function answers(limit=5){
  let count=0;
  while(elements.caseChoice0&&count<limit){
   count++;
   const first=elements.caseChoice0;
   first.onclick();
   if(first.disabled){
    assert(elements.caseFeedback.textContent);
    click('caseChoice1')
   }
  }
  return count
 }
 function meet(){
  const room=life.targetRoom();
  s.room=null;
  if(room){
   const d=portal(building(room));
   s.room={id:room,name:room,level:0,host:[1,-4],outside:[d.x,d.z,d.yaw??0],exit:[0,11],clear:()=>true,readers:[]}
  }
  const person=life.partner();
  [s.x,s.z]=person.spot;s.yaw=person.angle;
  assert(life.arrived(),'Host unreachable at '+life.destination());
  seen.meeting=null;life.activity();assert(seen.meeting,'No meeting at step '+life.state().step);
  return seen.meeting
 }
 return {s,life,click,select,answers,meet,visible:id=>!!elements[id],html:()=>markup}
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
 for(const [lang,background] of ['local','international','citizen'].entries()){
  const status=role==='prospective'?'prospect':'new';
  const track=background==='international'?'f':'local';
  const visa=track==='local'?'local':status==='prospect'?'pending':'initial';
  scenarios.push({role,background,level,status,track,visa,lang})
 }
}
for(const [level,status,track,visa,lang] of paths){
 const role=status==='prospect'?'prospective':level==='phd'||level==='undergrad'?level:'graduate';
 const background=track==='local'?'local':'international';
 scenarios.push({role,background,level,status,track,visa,lang,draft:{level,status,track,visa,application:'community'}})
}
for(const {role,background,level,status,track,visa,lang,draft} of scenarios){
 test('Student Life to graduation and free play · '+role+' / '+background+(draft?' (legacy '+level+')':''),async()=>{
  const store=draft?{campusLife1:JSON.stringify({profileDraft:draft,step:0,log:[],values:[78,0,0,25]})}:{};
  let ui=load(store,lang);
  await ui.life.play();
  const intl=track!=='local';
  ui.click('enroll-role-'+role);ui.click('enroll-background-'+background);
  // Leaving the form before confirmation must restore the draft, not restart.
  ui=load(store,lang);await ui.life.play();
  await ui.click('enrollConfirm');
  assert.equal(ui.answers(),visa==='transfer'?1:!intl||visa==='active'?0:3);
  await tick();
  const g=ui.life.state(),plan=campaign(g.profile);
  assert(ui.life.active);
  assert.equal(g.profile.level,level);
  assert.equal(g.profile.status,status);
  assert.equal(g.profile.track,track);
  assert.equal(g.profile.visa,visa);
  assert.equal(g.profile.role,role);assert.equal(g.profile.background,background);
  if(draft&&status==='prospect')assert.equal(g.profile.application,'community');
  assert.equal(plan.length,10);
  assert.equal(g.values[3],25);
  assert.equal(ui.life.arrival.pending(),intl);
  const lunch=level==='md'?1:0;
  if(lunch){assert(account(g,-25,'Supplies'));ui.life.saveGame()}
  const lunchBalance=lunch?0:18;
  for(let i=0;i<10;i++){
   const {life}=ui;
   const current=life.state();
   assert.equal(current.step,i);
   life.agenda();
   assert(!/\b\d+\s*\/\s*16\b/.test(ui.html()));
   const meeting=ui.meet();
   assert.equal(meeting.custom.words[0][lang],plan[i].prompt[lang]);
   assert.equal(meeting.person.variant,plan[i].variant);
   if(i===3)assert(life.arrival.ready('library'));
   const balance=current.values[3],energy=current.values[0];
   const picked=i===1?lunch:(i+lang)%2;
   const action=meeting.buttons(picked)[0];
   assert(!action.disabled);
   action.act();
   if(!i&&intl)assert.equal(current.step,0);
   assert.equal(ui.answers(),i===0&&intl?(visa==='active'?1:2):0);
   assert.equal(current.step,i+1);
   assert.equal(current.log[i],picked);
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
   assert.equal(JSON.parse(store.campusLife1).step,i+1);
   if(i===9)break;
   ui.click('nextWalk');
   assert.equal(ui.answers(),i===2?3:i===3&&intl?1:0);
   if(i===2)ui.click('casePlay');
   if([1,3].includes(i)){
    life.suspend();ui=load(store,lang);await ui.life.play();
    assert.equal(ui.life.state().step,i+1);
    assert.deepEqual(ui.life.state().values,current.values);
    assert.equal(ui.life.arrival.needsCard(),false)
   }
  }
  ui.click('liveOn');
  assert(ui.visible('recap'));
  ui.life.suspend();ui=load(store,lang);await ui.life.play();
  assert.equal(ui.life.state().step,10);
  assert.equal(ui.life.state().values[3],lunchBalance+12);
  ui.life.agenda();ui.click('recap');assert(ui.visible('liveOn'));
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

test('Reloading a half-completed check-in or work application resumes the pending decision exactly once',async()=>{
 const store={};
 let ui=load(store);
 await ui.life.play();
 ui.click('enroll-role-undergrad');ui.click('enroll-background-international');
 await ui.click('enrollConfirm');
 assert.equal(ui.answers(1),1);
 const reload=async()=>{
  if(ui.life.active)ui.life.suspend();
  ui=load(store);await ui.life.play()
 };
 await reload();assert(!ui.life.active);assert.equal(ui.answers(),2);
 await tick();assert(ui.life.active);
 ui.meet().buttons(1)[0].act();assert.equal(ui.answers(1),1);
 await reload();assert.equal(ui.life.state().step,0);assert.equal(ui.answers(),1);
 assert.equal(ui.life.state().step,1);
 ui.click('nextWalk');ui.meet().buttons(0)[0].act();
 ui.click('nextWalk');ui.meet().buttons(0)[0].act();
 ui.click('nextWalk');assert.equal(ui.answers(1),1);
 await reload();assert.equal(ui.life.state().step,3);assert.equal(ui.life.state().values[3],18);
 assert.equal(ui.answers(),2);ui.click('casePlay');
 assert(ui.life.arrival.ready('library'));
 ui.meet().buttons(0)[0].act();assert.equal(ui.life.state().values[3],30);
 await reload();assert.equal(ui.life.state().step,4);assert.equal(ui.answers(),1);
 assert(!ui.life.arrival.needsCard());assert.equal(ui.life.state().values[3],30)
});
