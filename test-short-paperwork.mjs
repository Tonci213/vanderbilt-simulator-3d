import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createArrival} from './public/arrival.js';
import {arrivalSteps,arrivalPlan,hiringSteps,hiringPlan,cardPlan,trainingPlan} from './public/intlSteps.js';
import {jobs} from './public/campusJobs.js';

const noop=()=>{};
const profile=(track,visa,country='Indonesia')=>({track,visa,country,status:visa==='active'?'continuing':'new',funding:'self'});
const fixture=p=>({profile:p,arrival:{track:p.track,steps:[],card:[]},values:[42,16,50,0],funding:'fws'});
function render(g,i=1){
 let buttons={},markup='',saved;
 globalThis.document={getElementById:id=>buttons[id]};
 const show=html=>{
  assert(!/undefined|NaN|\[object Object\]/.test(html));
  assert(!html.includes('caseChoice0')&&!html.includes('type="checkbox"'));
  markup=html;buttons={};
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))buttons[id]={};
 };
 const ui=createArrival({state:()=>g,lang:()=>i,tr:(...a)=>a[i],show,save:()=>saved=JSON.stringify(g),fx:noop});
 function action(){
  const a=buttons.caseAction,next=buttons.caseNext;
  assert(a&&next&&!next.disabled);const before=JSON.stringify(g);
  const docs=Object.keys(buttons).filter(k=>/^paperDoc\d+$/.test(k));
  if(docs.length){
   assert(a.disabled);a.onclick();assert.equal(JSON.stringify(g),before);
   docs.forEach(id=>buttons[id].onclick())
  }
  a.onclick();assert(!next.hidden);assert.notEqual(JSON.stringify(g),before);
  assert.equal(saved,JSON.stringify(g));
  a.onclick();assert.equal(saved,JSON.stringify(g));
  next.onclick();next.onclick();
 }
 function play(){let count=0;while(buttons.caseAction&&!buttons.caseNext.disabled){action();assert(++count<40)}return count}
 return {ui,action,play,html:()=>markup,end:()=>show('')};
}
test('All localized profile paths complete actions in order; real records, duplicate pay and duplicate SSN are never used',()=>{
 for(let i=0;i<3;i++)for(const path of ['f','j','ext','local'])for(const visa of path==='local'?['local']:['initial','pending','transfer','active']){
  const g=fixture(profile(path,visa)),{ui,play,action,end}=render(g,i);
  const actual=arrivalPlan(path,i,g.profile),intl=path!=='local';
  assert.equal(ui.displayTotal(),actual.steps.length);
  if(actual.split){ui.start(noop,end);assert.equal(play(),actual.split);assert(!ui.preflight());assert.equal(ui.count(),10)}
  if(actual.steps.length-actual.split){ui.start(noop,end);assert.equal(play(),actual.steps.length-actual.split);assert.equal(ui.count(),15)}
  assert.equal(ui.pending(),false);assert.equal(ui.kind(),intl?'ie':'fws');
  let accepted=0;ui.apply('library',()=>{accepted++;end()},noop);
  action();assert.equal(ui.unfinished(),'library');assert(!ui.approved('library'));play();
  assert(ui.ready('library'));assert.equal(accepted,1);
  ui.worked();assert.equal(ui.needsCard(),intl);
  if(intl){ui.followup(noop,end);assert.equal(play(),2);assert.deepEqual(g.arrival.card,['card','update'])}
  ui.apply('rec',end,noop);play();assert(ui.ready('rec'));assert(!g.applications[(intl?path:'fws')+'-rec'].steps.includes('applySSA'));
  assert.deepEqual(g.values,[42,16,50,0]);assert(!ui.journal().includes('undefined'))
 }
});
test('Legacy partial arrival and employment records resume only unfinished actions',()=>{
 for(const path of ['f','j','ext']){
  const p=profile(path,'initial'),full=arrivalSteps(path,1).map(s=>s.id);
  for(let n=0;n<=full.length;n++){
   const g=fixture(p);g.arrival.steps=full.slice(0,n);
   const {ui,play,end,html}=render(g);
   if(n<full.length){ui.start(noop,end);assert(html().includes(arrivalSteps(path,1)[n].title));play();if(n<10){ui.start(noop,end);play()}}
   assert.deepEqual(g.arrival.steps,full);assert(!ui.pending());
  }
  for(const existing of [true,false]){
   const all=hiringSteps(path,1,jobs.library,'ie',existing).map(s=>s.id);
   for(let n=0;n<=all.length;n++){
    const g=fixture(p);g.arrival.steps=full;const key=path+'-library';
    g.applications={[key]:{steps:all.slice(0,n),existing,approved:n===all.length}};
    if(existing)g.hired={[path]:true};
    const {ui,play,end}=render(g);ui.apply('library',end,noop);play();assert(ui.ready('library'));assert.deepEqual(g.applications[key].steps,all)
   }
  }
 }
});
test('Training uses a distinct ordered route for the visa class and persists progress',()=>{
 for(let i=0;i<3;i++)for(const path of ['f','j','ext','local']){
  const g=fixture(profile(path,path==='local'?'local':'initial'));g.arrival.steps=arrivalPlan(path,i,g.profile).steps.map(s=>s.id);
  const expected=path==='f'?['cpt','opt']:path==='local'?[]:['at'];const view=render(g,i);assert.deepEqual(view.ui.trainingOptions(),expected);
  for(const type of expected){const plan=trainingPlan(path,i,type);assert(plan.steps.length>=5);const start=render(g,i);start.ui.train(type,noop,start.end);start.action();
   const resume=render(g,i);resume.ui.train(type,noop,resume.end);assert.equal(resume.play(),plan.steps.length-1);assert.deepEqual(g.training[path][type],plan.steps.map(s=>s.id));
   for(const row of plan.steps){assert.match(row.url,/^https:\/\//);for(const line of [row.title,row.scene,row.good])assert(line&&!line.includes('|'))}
   assert(resume.ui.journal().includes(type.toUpperCase()))
  }
 }
});
