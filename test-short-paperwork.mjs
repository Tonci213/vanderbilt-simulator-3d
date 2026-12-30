import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createArrival} from './public/arrival.js';
import {arrivalSteps,arrivalPlan,hiringSteps,hiringPlan,cardPlan} from './public/intlSteps.js';
import {jobs} from './public/campusJobs.js';

const noop=()=>{};
const profile=(track,visa,country='Indonesia')=>({track,visa,country,status:visa==='active'?'continuing':'new',funding:'self'});
const fixture=p=>({profile:p,arrival:{track:p.track,steps:[],card:[]},values:[42,16,50,0],funding:'fws'});
function render(g,i=1){
 let buttons={},markup='',save;
 globalThis.document={getElementById:id=>buttons[id]};
 const show=html=>{
  assert(!/undefined|NaN|\[object Object\]/.test(html));
  assert(!html.includes('type="checkbox"'));
  markup=html;buttons={};
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))buttons[id]={};
 };
 const ui=createArrival({state:()=>g,lang:()=>i,tr:(...a)=>a[i],show,save:()=>save=JSON.stringify(g),fx:noop});
 function pick(){
  const a=buttons.caseChoice0,b=buttons.caseChoice1;
  assert(a&&b);assert(markup.includes('class="caseReview"'));
  const before=JSON.stringify(g);
  a.onclick();
  if(a.disabled){
   assert.equal(before,JSON.stringify(g));
   assert(buttons.caseFeedback.textContent);
   b.onclick()
  }
  assert.notEqual(before,JSON.stringify(g));
  assert.equal(save,JSON.stringify(g));
  a.onclick();b.onclick();assert.equal(save,JSON.stringify(g))
 }
 function play(){
  let count=0;
  while(buttons.caseChoice0){pick();assert(++count<=10)}
  return count
 }
 return {ui,pick,play,confirm:()=>buttons.casePlay.onclick(),html:()=>markup,end:()=>show('')}
}

test('Profiles see short, ordered decisions from arrival to payroll, preserving approval and ownership',()=>{
 for(let i=0;i<3;i++)for(const path of ['f','j','ext','local'])for(const visa of path==='local'?['local']:['initial','pending','transfer','active']){
  const g=fixture(profile(path,visa)),{ui,play,pick,html,end,confirm}=render(g,i);
  const intl=path!=='local';
  const departure=visa==='transfer'?1:!intl||visa==='active'?0:3;
  const checkin=visa==='active'?1:intl?2:0;
  assert.equal(ui.displayTotal(),departure+checkin);
  if(departure){
   assert(ui.preflight());ui.start(noop,end);
   assert.equal(play(),departure);
   assert(!ui.preflight());assert.equal(ui.count(),10);assert.equal(ui.displayCount(),departure);
   assert(!ui.ready('library'))
  }
  if(checkin){
   ui.start(noop,end);assert.equal(play(),checkin);
   assert.equal(ui.count(),15);
   if(visa==='active')assert.deepEqual(g.arrival.steps,['status']);
   if(visa==='transfer')assert(!g.arrival.steps.includes('ds160'))
  }
  assert.equal(ui.pending(),false);assert.equal(ui.displayCount(),departure+checkin);
  assert.equal(ui.kind(),intl?'ie':'fws');
  let accepted=0;ui.apply('library',()=>accepted++,noop);
  assert.match(html(),/Central Library/);
  pick();assert.equal(ui.unfinished(),'library');assert(ui.progress('library'));assert(!ui.approved('library'));
  if(path==='ext')assert.match(html(),/sponsor|patrocinador/i);
  if(path==='j')assert.match(html(),/SEVIS/);
  pick();assert(!ui.ready('library'));
  if(intl)assert.match(html(),/SSN/);
  pick();assert(ui.ready('library'));confirm();confirm();assert.equal(accepted,1);
  ui.worked();assert.equal(ui.needsCard(),intl);
  if(intl){
   assert(!ui.ready('library'));ui.followup(noop,end);
   assert.equal(play(),1);assert.deepEqual(g.arrival.card,['card','update'])
  }
  assert(ui.ready('library'));ui.apply('rec',noop,noop);
  assert.equal(play(),3);assert(ui.ready('rec'));
  assert(!g.applications[(intl?path:'fws')+'-rec'].steps.includes('applySSA'));
  assert.deepEqual(g.values,[42,16,50,0]);
  assert(!ui.journal().includes('undefined'))
 }
});

test('Every legacy partial save resumes the outstanding part of its card and keeps existing permissions',()=>{
 for(const path of ['f','j','ext']){
  const p=profile(path,'initial');
  const full=arrivalSteps(path,1).map(s=>s.id);
  for(let n=0;n<=full.length;n++){
   const g=fixture(p);g.arrival.steps=full.slice(0,n);
   const {ui,play,end,html}=render(g);
   if(n<full.length){
    ui.start(noop,end);
    if(![0,4,8,10,13].includes(n))assert(html().includes(arrivalSteps(path,1)[n].title));
    assert(play()<=(n<10?3:2));
    if(n<10){ui.start(noop,end);assert.equal(play(),2)}
   }
   assert.deepEqual(g.arrival.steps,full);assert(!ui.pending())
  }
  for(const existing of [true,false]){
   const all=hiringSteps(path,1,jobs.library,'ie',existing).map(s=>s.id);
   for(let n=0;n<=all.length;n++){
    const g=fixture(p);g.arrival.steps=full;
    const key=path+'-library';
    g.applications={[key]:{steps:all.slice(0,n),existing,approved:n===all.length}};
    if(existing)g.hired={[path]:true};
    const {ui,play}=render(g);
    ui.apply('library',noop,noop);assert(play()<=3);assert(ui.ready('library'));
    assert.deepEqual(g.applications[key].steps,all)
   }
  }
 }
});

test('Each checklist is covered, role interviews are localized and no checklist carries broken links',()=>{
 function check({steps,groups}){
  assert.equal(groups.at(-1).end,steps.length);
  const seen=new Set();
  for(const [idx,g] of groups.entries()){
   assert(g.end>(groups[idx-1]?.end||0));
   assert(!seen.has(g.decision.id));
   seen.add(g.decision.id)
  }
  for(const step of steps.concat(groups.map(g=>g.decision))){
   assert.match(step.url,/^https:\/\//);
   for(const str of [step.title,step.scene,step.good,step.bad])assert(str&&!/undefined|\|/.test(str));
   assert.notEqual(step.good,step.bad)
  }
 }
 for(let i=0;i<3;i++)for(const path of ['f','j','ext',null]){
  if(path)for(const visa of ['initial','transfer','active','pending'])for(const country of ['Indonesia','Canada']){
   const plan=arrivalPlan(path,i,profile(path,visa,country));check(plan);
   if(country==='Canada')assert(!plan.steps.some(s=>s.id==='ds160'));
  }
  for(const role of Object.values(jobs))for(const old of [true,false]){
   const plan=hiringPlan(path,i,role,'ie',old,profile(path,'initial'));
   check(plan);assert(plan.groups[0].decision.scene.includes(role.ask[i]));
   assert(plan.groups.length<=3)
  }
  check(cardPlan(i,{}))
 }
});
