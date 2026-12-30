import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {jobs,dutyShift} from './public/campusJobs.js';

test('job listings include interview choices and feedback in all three languages',()=>{
 const locations=['library','rec','rand','commons','slc','alumni','zeppos','kissam','ingram','rothschild','blair','bookstore'];
 assert.deepEqual(Object.keys(jobs).sort(),locations.sort());
 for(const [place,job] of Object.entries(jobs)){
  assert.equal(place,job.place);
  assert(job.office&&job.cover&&Number.isFinite(job.pay)&&job.pay>0);
  const source=new URL(job.url);
  assert.equal(source.protocol,'https:');assert(source.hostname.endsWith('.vanderbilt.edu'));
  for(const key of ['title','ask','good','bad','hint'])assert.equal(job[key].filter(Boolean).length,3);
  for(let i=0;i<3;i++)assert.notEqual(job.good[i],job.bad[i])
 }
 assert.equal(jobs.library.pay,12);assert.equal(jobs.rec.pay,15);assert.equal(jobs.bookstore.pay,12)
});

test('all 81 localized work stages support correction, cancellation and one completion',()=>{
 const previous=globalThis.document;
 let count=0;
 try{
  for(const place of Object.keys(jobs)){
   if(['library','rec','bookstore'].includes(place))continue;
   for(let lang=0;lang<3;lang++){
    let back=0,done=0,tags={},goals=[];
    function show(html){
     Object.values(tags).forEach(b=>b.isConnected=false);
     tags={};assert(!html.includes('undefined'));
     for(const a of html.matchAll(/id="([^"]+)"/g))tags[a[1]]={isConnected:true,focus(){},dataset:{},classList:{toggle(){}}};
     goals=Array.from(html.matchAll(/id="goal\d">([\d]+)/g),a=>+a[1]);
     assert.equal(goals.length,3)
    }
    globalThis.document={getElementById:k=>tags[k]};
    const go=()=>dutyShift({place,show,tr:(...words)=>words[lang],back(){back++},done(){done++}});
    go();tags.dutyBack.onclick();tags.dutySend.onclick();
    assert.equal(back,1);assert.equal(done,0);
    go();
    for(let n=0;n<3;n++){
     const send=tags.dutySend;
     assert(send.disabled);send.onclick();assert.equal(done,0);
     for(let j=0;j<3;j++)for(let k=0;k<goals[j];k++)tags['more'+j].onclick();
     assert(!send.disabled);tags.more1.onclick();assert(send.disabled);
     assert.equal(tags.dutyFeedback.dataset.response,'warn');
     tags.less1.onclick();assert(!send.disabled);
     send.onclick();send.onclick();
     assert.equal(done,n===2?1:0);count++
    }
   }
  }
  assert.equal(count,81)
 }finally{globalThis.document=previous}
})
