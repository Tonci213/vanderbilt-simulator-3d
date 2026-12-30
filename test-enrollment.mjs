import assert from 'node:assert/strict';
import {chooseProfile,profileLabel} from './public/enrollment.js';

function picker(game={},language=1){
 let nodes={};
 const el=id=>nodes['enroll'+id];
 globalThis.document={getElementById:id=>nodes[id]};
 const ui={choices:[],backs:0,el,click:id=>el(id).onclick()};
 function show(html,kind){
  assert.equal(kind,'enrollPanel');
  assert.doesNotMatch(html,/undefined|\bNaN\b|<(?:select|input|textarea)\b|aria-current="step"/);
  assert([2,3].includes((html.match(/<fieldset>/g)||[]).length));
  assert.equal((html.match(/id="enroll-role-/g)||[]).length,5);
  assert.equal((html.match(/id="enroll-background-/g)||[]).length,3);
  nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"([^>]*)>/g)].map(([,id,attrs])=>[id,{disabled:attrs.includes(' disabled')}]));
  ui.html=html
 }
 chooseProfile({game,tr:(...a)=>a[language],show,saveDraft:value=>{ui.draft=value},back:()=>ui.backs++,done:value=>ui.choices.push(value)});
 return ui
}
const roles={prospective:'Prospective',undergrad:'Undergrad',graduate:'Graduate',phd:'PhD'};
const backgrounds={international:'International Student',local:'Local Student',citizen:'US Citizen'};
for(const language of [0,1,2])for(const [role,name] of Object.entries(roles)){
 for(const [background,label] of Object.entries(backgrounds)){
  const fresh=picker({},language);
  assert(fresh.el('Confirm').disabled);
  fresh.click('-role-'+role);
  assert(fresh.el('Confirm').disabled);
  fresh.click('-background-'+background);
  const resumed=picker({profileDraft:fresh.draft},language);
  assert(!resumed.el('Confirm').disabled);
  const confirm=resumed.el('Confirm').onclick;
  confirm();confirm();
  assert.equal(resumed.choices.length,1);
  const [p]=resumed.choices;
  assert.equal(p.role,role);assert.equal(p.background,background);
  assert.equal(profileLabel(p,language),name+' · '+label);
  assert.equal(p.track,background==='international'?'f':'local');
  assert.equal(p.status,role==='prospective'?'prospect':'continuing');
  assert.equal(p.country,undefined);
 }
}
for(const [role,count] of [['undergrad',4],['graduate',2],['phd',6]]){
 const p=picker();p.click('-role-new');assert(p.el('Confirm').disabled);p.click('-degree-'+role);p.click('-background-local');p.click('Confirm');
 assert.equal(p.choices[0].year,1);assert.equal(p.choices[0].status,'new');
 const q=picker();q.click('-role-'+role);assert.equal((q.html.match(/id="enroll-year-/g)||[]).length,count);
 q.click('-year-'+count);q.click('-background-local');q.click('Confirm');assert.equal(q.choices[0].year,count)
}
const resume=picker({profileDraft:{screen:3,level:'edd',program:'Higher Education Leadership and Policy',track:'j',status:'continuing',visa:'active',funding:'ra'}});
resume.click('Confirm');
assert.equal(resume.choices[0].role,'graduate');assert.equal(resume.choices[0].level,'edd');
assert.equal(resume.choices[0].visa,'active');assert.equal(resume.choices[0].funding,'ra');
const old={degree:'M.Ed.',level:'master',program:'IDEATE'};
assert.equal(profileLabel(old),'Graduate');
assert.equal(profileLabel({...old,track:'local'}),'Graduate · Local Student');
assert.equal(profileLabel({...old,level:'phd',track:'j'}),'PhD · International Student');
assert.equal(profileLabel({...old,status:'prospect',track:'f'}),'Prospective · International Student');
const locked=picker({arrival:{track:'ext',steps:['sponsor']}});
locked.click('-role-phd');assert(locked.el('-background-local').disabled);locked.click('Confirm');
assert.equal(locked.choices[0].track,'ext');
const stale=picker();const previous=stale.el('-role-graduate').onclick;
stale.click('-role-phd');previous();assert.equal(stale.draft.role,'phd');
stale.click('Back');stale.click('Back');assert.equal(stale.backs,1);
const invalid=picker({profileDraft:{role:'constructor',background:'__proto__',level:'<img>',country:'<img>'}});
assert(invalid.el('Confirm').disabled);assert(!invalid.html.includes('<img>'));
console.log('Single-screen profiles verified for four roles, three backgrounds and three languages, including saved drafts.');
