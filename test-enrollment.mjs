import assert from 'node:assert/strict';
import {chooseProfile,profileLabel} from './public/enrollment.js';

// Only provide elements actually present on the current page. Redrawing must
// discard old handlers and retain progress just as it would after a reload.
function wizard(game={},language=1){
 let nodes={};
 const el=id=>nodes['enroll'+id];
 globalThis.document={getElementById:id=>nodes[id]};
 const w={
  choices:[],backs:0,el,
  click:id=>el(id).onclick(),
  select:(id,v)=>{const e=el('-'+id);e.value=v;e.onchange()}
 };
 function show(html,kind){
  assert.equal(kind,'enrollPanel');
  assert.doesNotMatch(html,/undefined|\bNaN\b|<input|<textarea/);
  assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
  nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([,key])=>[key,{}]));
  w.html=html;
 }
 chooseProfile({game,lang:()=>language,tr:(...a)=>a[language],show,
  saveDraft:value=>{w.draft=value},back:()=>w.backs++,done:value=>w.choices.push(value)});
 return w;
}
const degrees={undergrad:'B.S.',master:'M.Ed.',phd:'Ph.D.',edd:'Ed.D.',jd:'J.D.',md:'M.D.'};
for(const lang of [0,1,2]){
 for(const [level,degree] of Object.entries(degrees)){
  for(const status of ['new','prospect','continuing']){
   const w=wizard({},lang);
   assert.match(w.html,/aria-pressed="true" id="enroll-status-new"/);
   w.click('-status-'+status);
   w.click('-level-'+level);
   const advance=w.el('Next').onclick;
   advance();advance(); // A double tap should advance just once.
   assert.equal(w.draft.screen,2);
   assert.equal(w.draft.degree,degree);
   assert.equal(w.draft.level,level);
   assert.equal(w.draft.status,status);
   assert.equal(w.draft.visa,'local');
   w.click('-region-international');
   assert.equal(w.draft.track,'f');
   assert.equal(w.draft.visa,{prospect:'pending',new:'initial',continuing:'active'}[status]);
   assert.equal(Boolean(w.el('-visa')),status!=='continuing');
   w.select('track','j');
   w.select('country','JP');
   if(status!=='continuing')w.select('visa','transfer');
   w.click('Next');
   assert.equal(w.draft.country,'Japan');
   assert.equal(Boolean(w.el('-application')),status==='prospect');
   if(status==='prospect'){
    assert.equal(w.draft.application,'project');
    w.select('application','community');
    assert.equal(w.draft.application,'community');
   }else assert.equal(w.draft.application,undefined);
   assert.equal(w.draft.visa,status==='continuing'?'active':'transfer');
   assert.equal(w.html.includes('value="ta"'),['master','phd','edd'].includes(level));
   assert.doesNotMatch(w.html,/LPDP/);
   assert.equal(w.choices.length,0);
   w.click('Confirm');w.click('Confirm');
   const {screen,...profile}=w.draft;
   assert.equal(screen,3);
   assert.deepEqual(w.choices,[profile]);
   assert.ok(profileLabel(profile,lang).startsWith(degree+' · '));
  }
 }
}
const fresh=wizard();
fresh.click('Next');fresh.click('Next');fresh.click('Confirm');
assert.deepEqual(fresh.choices,[{status:'new',level:'undergrad',degree:'B.S.',school:'Peabody College',
 program:'Human and Organizational Development',track:'local',visa:'local',country:'United States',funding:'self'}]);
const start=wizard();
start.click('-level-master');start.click('Next');
start.click('-region-international');start.select('track','ext');
assert.equal(start.draft.funding,'fulbright');
const resume=wizard({profileDraft:start.draft});
resume.click('Next');
assert.match(resume.html,/LPDP/);
resume.select('funding','government');
const confirm=wizard({profileDraft:resume.draft},2);
confirm.click('Confirm');
assert.equal(profileLabel(confirm.choices[0],2),'M.Ed. · IDEATE');
assert.equal(confirm.choices[0].funding,'government');
assert.equal(confirm.choices[0].track,'ext');
assert.equal(confirm.choices[0].country,'Indonesia');
const prospect=wizard();
prospect.click('-status-prospect');prospect.click('Next');prospect.click('Next');
prospect.select('application','community');
const restored=wizard({profileDraft:prospect.draft});
assert.match(restored.html,/value="community" selected/);
restored.click('Confirm');
assert.equal(restored.choices[0].application,'community');

const edit=wizard({profileDraft:resume.draft});
edit.click('Back');edit.select('program','3');
assert.equal(edit.draft.degree,'MBA');
assert.equal(edit.draft.school,'Owen Graduate School of Management');
edit.click('-region-local');edit.click('Back');edit.click('-level-jd');
edit.click('Next');edit.click('Next');edit.click('Confirm');
assert.equal(edit.choices[0].program,'Law');
assert.equal(edit.choices[0].track,'local');
assert.equal(edit.choices[0].visa,'local');

for(const track of ['local','f','j','ext']){
 const legacy={step:3,values:[21,13,2,0],arrival:{track,steps:track==='local'?[]:['sponsor']},profileDraft:{track:'f',visa:'active'}};
 const old=structuredClone(legacy);
 const w=wizard(legacy);
 assert.match(w.html,/aria-pressed="true" id="enroll-status-continuing"/);
 w.click('Next');
 for(const id of ['-track','-region-international','-region-local','-visa'])assert.equal(w.el(id),undefined);
 w.click('Next');w.click('Confirm');
 assert.equal(w.choices[0].track,track);
 assert.equal(w.choices[0].visa,track==='local'?'local':'initial');
 assert.deepEqual(legacy,old);
}
const invalid=wizard({profileDraft:{screen:3,level:'toString',status:'__proto__',track:'bad',funding:'<img>',program:'<img>',country:'<img>'}});
assert.doesNotMatch(invalid.html,/<img>/);
invalid.click('Confirm');
assert.deepEqual(invalid.choices,fresh.choices);
const cancel=wizard();
cancel.click('Back');cancel.click('Back');cancel.click('Next');
assert.equal(cancel.backs,1);
assert.equal(cancel.choices.length,0);
console.log('Enrollment passed in three languages across six degrees and three starting points, including visa routes, saved progress, edits and confirmation.');
