import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drainTime,workCost,afterWork,recover} from './public/energy.js';
import {createPhone,campusStart} from './public/phone.js';
import {createPocket} from './public/pocket.js';
import {normalizeLook} from './public/looks.js';
import {jobs} from './public/campusJobs.js';

const noop=()=>{};
const student=()=>({...campusStart(),step:0,profile:{degree:'ug'},values:[60,4,8,0],meal:70,elapsed:0});

test('Only active play counts. Hunger, movement and stress drain gradually across saves',t=>{
 const g=student();
 const legacy={...g,profile:null};
 drainTime(legacy,60,true);
 assert.equal(legacy.meal,70);
 for(const dt of [0,-10,Infinity,NaN])drainTime(g,dt,true);
 assert.equal(g.activeSeconds,undefined);
 const old=globalThis.document;
 globalThis.document={hidden:true};
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 drainTime(g,60,true);
 assert.equal(g.activeSeconds,undefined);
 document.hidden=false;
 for(let i=0;i<3600;i++)drainTime(g,1/60,true);
 assert.equal(g.meal,65);
 assert.equal(g.values[0],60);
 g.meal=30;
 drainTime(g,20,false);
 const restored=JSON.parse(JSON.stringify(g));
 drainTime(restored,40,false);
 assert.equal(restored.meal,27);
 assert.equal(restored.values[0],58);
 restored.comfort=25;
 drainTime(restored,60,false);
 assert.equal(restored.values[0],54);
 restored.meal=1;
 restored.values[0]=2;
 drainTime(restored,60,false);
 assert.equal(restored.meal,0);
 assert.deepEqual(restored.values,[0,4,8,0]);
});

test('Consecutive shifts, hunger and stress increase the quoted cost without charging twice',()=>{
 const g=student();
 assert.equal(workCost(g),10);
 afterWork(g);
 assert.equal(g.meal,56);
 assert.equal(g.comfort,60);
 assert.equal(workCost(g),13);
 assert.equal(workCost(g),13);
 g.meal=10;
 g.comfort=25;
 assert.equal(workCost(g),20);
 for(let i=0;i<10;i++)afterWork(g);
 assert.equal(workCost(g),26);
 assert.deepEqual(g.values,[60,4,8,0]);
 recover(g);
 assert.equal(workCost(g),17);
 assert.equal(g.meal,0);
 assert.equal(g.comfort,0);
 assert.deepEqual(g.values,[60,4,8,0]);
});

function harness(t){
 const g=student(),s={avatar:normalizeLook({}),mode:'walk'},calls=[],classResults=[];
 const state=()=>g,clock=()=>({dateKey:'2026-12-30',season:'winter',hour:12});
 const tr=en=>en,lang=()=>0;
 let html='',els={},buttons=[];
 const show=content=>{
  for(const b of [...Object.values(els),...buttons])b.isConnected=false;
  html=content;
  els=Object.fromEntries(Array.from(html.matchAll(/id="([\w-]+)"([^>]*)/g),([,key,attrs])=>[key,{dataset:{},isConnected:true,disabled:attrs.includes('disabled'),classList:{toggle:noop},focus:noop}]));
  buttons=Array.from(html.matchAll(/<button data-buy="(\d+)"([^>]*)>([\s\S]*?)<\/button>/g),([,buy,attrs,text])=>({
   dataset:{buy},isConnected:true,disabled:attrs.includes('disabled'),text:text.replace(/<[^>]+>/g,'')
  }));
 };
 const old=globalThis.document;
 globalThis.document={getElementById:id=>els[id],querySelectorAll:selector=>selector==='[data-buy]'?buttons:[]};
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 const phone=createPhone({s,state,tr,lang,show,clock,refresh:noop,fx:noop,close:noop,afterShift:(...args)=>calls.push(args),afterClass:(...args)=>classResults.push(args),onGraduate:()=>assert.fail('Optional courses may not trigger graduation')});
 const life={state,phone,clock,saveGame:noop,active:true};
 const shop=createPocket({s,life,lang,tr,show,fx:noop,repaint:noop});
 function buy(title){
  const b=buttons.find(x=>x.text.startsWith(title));
  assert.ok(b&&!b.disabled,title);
  b.onclick();
 }
 return {g,s,phone,shop,buy,calls,classResults,el:k=>els[k],html:()=>html};
}

test('A shift displays its real cost and credits the wallet once even on repeated clicks',t=>{
 const {g,phone,el,html,calls}=harness(t);
 g.job='rand';g.workStreak=1;g.meal=27;
 phone.jobs();
 assert.match(html(),/−17 energy/);
 phone.shift();
 for(let i=0;i<3;i++){
  const goals=Array.from(html().matchAll(/id="goal\d">(\d+)/g),a=>Number(a[1]));
  assert.equal(goals.length,3);
  goals.forEach((n,j)=>{while(n-->0)el('more'+j).onclick()});
  const send=el('dutySend');
  send.onclick();send.onclick();
 }
 assert.deepEqual(g.values,[43,7,13,jobs.rand.pay]);
 assert.equal(g.ledger.length,1);
 assert.equal(g.workStreak,2);
 assert.deepEqual(calls,[[jobs.rand.office,jobs.rand.pay,17]]);
});

test('No-money recovery removes the work penalty. Rest and snacks respect the actual cap',t=>{
 const {g,phone,el,html}=harness(t);
 g.job='rand';g.food=0;g.meal=5;g.values[0]=0;g.workStreak=2;
 phone.shift();
 assert.match(html(),/Energy needed/);
 el('mealShare').onclick();
 assert.equal(g.workStreak,0);
 assert.equal(g.values[0],16);
 assert.equal(g.meal,50);
 assert.equal(g.values[3],0);
 assert.equal(g.job,'rand');
 assert.equal(g.ledger.length,0);
 g.values[0]=98;
 el('restBench').onclick();
 assert.equal(g.values[0],100);
 assert.match(html(),/Energy \+2 ·/);
 g.values[3]=4;phone.rest();
 el('buyNow').onclick();
 assert.equal(g.values[3],0);
 assert.equal(g.ledger.length,1);
 assert.equal(g.food,1);
 el('eatNow').onclick();
 assert.equal(g.food,0);
 assert.equal(g.meal,78);
 assert.equal(g.values[0],100);
 assert.equal(g.values[3],0);
});

test('The bookstore and dining hall apply the same fatigue rules as the phone',t=>{
 const {g,s,shop,buy,html}=harness(t);
 g.workStreak=1;s.room={id:'bookstore'};
 shop.bookstoreShift();
 for(const item of ['BIO 120 · B7','EDUC 203 · A5','MATH 101 · C4'])buy(item);
 assert.equal(g.values[0],47);
 assert.equal(g.values[3],12);
 assert.equal(g.workStreak,2);
 assert.equal(g.meal,56);
 assert.match(html(),/Energy −13/);
 s.room={id:'rand'};shop.open();buy('Lunch');
 assert.equal(g.values[3],5);
 assert.equal(g.values[0],71);
 assert.equal(g.meal,100);
 assert.equal(g.workStreak,0);
});

test('The four optional assignments open at missions 0, 3, 5 and 7 and stay available after graduation',t=>{
 const {g,phone,el,html,classResults}=harness(t);
 g.track=0;
 for(let i=0;i<=10;i++){
  g.step=i;
  phone.classes();
  assert.match(html(),/Optional projects/);
  [0,3,5,7].forEach((step,index)=>assert.equal(el('course'+index).disabled,i<step));
 }
 const stub=()=>({scrollIntoView:noop,classList:{add:noop},setAttribute:noop,getBoundingClientRect:()=>({bottom:0})});
 const answerButtons=Array.from({length:4},(_,row)=>({...stub(),dataset:{row,answer:'0'}}));
 const rows=answerButtons.map(b=>({...stub(),querySelectorAll:()=>[b]}));
 const submit=stub(),root={querySelector:key=>key==='.cuSubmit'?submit:stub(),querySelectorAll:key=>key==='.cuItem'?rows:answerButtons};
 document.querySelector=()=>root;
 const old=globalThis.innerHeight;
 globalThis.innerHeight=800;
 t.after(()=>{if(old!=null)globalThis.innerHeight=old;else delete globalThis.innerHeight});
 g.grades=[4,3,2,null];
 el('course3').onclick();
 for(const answer of answerButtons)answer.onclick();
 submit.onclick();submit.onclick();submit.onclick();
 assert.ok(Number.isFinite(g.grades[3]));
 assert.equal(classResults.length,1);
});
