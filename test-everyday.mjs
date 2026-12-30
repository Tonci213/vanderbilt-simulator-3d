import assert from 'node:assert/strict';
import {createLife} from './public/campusLife.js';
import {dailyRoutes,everyday} from './public/everyday.js';
import {routeTo} from './public/walking.js';
import {gateStart} from './public/geography.js';
import {portal} from './public/doors.js';
import {greeter} from './public/passing.js';
import {normalizeLook} from './public/looks.js';
import {friendQuestion} from './public/friendQuestions.js';
import {tasks} from './public/errands.js';
const noop=()=>{};
const elements=new Map(),item=name=>{
 if(!elements.has(name))elements.set(name,{style:{},classList:{toggle:noop},setAttribute:noop,querySelector:item,querySelectorAll:()=>[item('wave'),item('more'),item('chat')],append:noop});
 return elements.get(name)
};
globalThis.window={addEventListener:noop};
globalThis.document={getElementById:name=>item('#'+name),querySelector:item,querySelectorAll:()=>[],createElement:item};
for(const a of everyday){
 const d=a.dialogue;
 for(const text of [...d.words,...d.tails.flat(),...d.intro,...a.actions,...a.notes,a.goal,a.title]){
  assert.equal(text.length,3);assert(text.every(t=>t.length>0))
 }
 assert(d.intro.length%2&&d.intro.length>=3);
 assert(d.tails.every(t=>t.length%2===0&&t.length>=2))
}
assert.equal(new Set(everyday.map(a=>a.id)).size,16);
assert.equal(Object.keys(dailyRoutes).length,8);
for(const key of ['picnic','travel','housing','first','teamwork','quiet','lostCard','language']){
 const r=dailyRoutes[key];
 assert.equal(r.steps.length,2,key);
 assert.notEqual(r.steps[0],r.steps[1]);
 for(const field of [r.title,r.context,r.link])assert(field.length===3&&field.every(t=>t.trim().length));
}
let played=0;
for(const [route,story] of Object.entries(dailyRoutes)){
 let [x,z]=gateStart.spawn;
 for(const id of story.steps){
  const a=everyday.find(q=>q.id===id);
  const dest=id==='picnic'?a.p.spawn:portal(a.p).spot;
  assert(routeTo({x,z,mode:'walk'},dest).length,id+' route disconnected');
  [x,z]=dest
 }
 const seenOpenings=[new Set(),new Set(),new Set()];
 for(let lang=0;lang<3;lang++)for(const first of [0,1])for(const last of [0,1]){
  const s={x:0,y:0,z:0,yaw:0,mode:'walk',avatar:normalizeLook({})};
  let saved,dialogue,view;
  const life=createLife({s,get:()=>JSON.stringify({arrival:{track:'local'},step:0,log:[],values:[80,20,20,24],route,trips:{[route]:0}}),save:(_,v)=>saved=JSON.parse(v),show:h=>view=h,close:noop,start:async()=>true,tr:(...args)=>args[lang],lang:()=>lang,restore:noop,restoreInterior:noop,back:noop,fx:noop,refresh:noop,settings:noop,conversation:{open:o=>dialogue=o},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop});
  life.welcome();await item('#playYear').onclick();
  for(const id of story.steps){
   const branch=id===story.steps[0]?first:last;
   const a=everyday.find(q=>q.id===id);
   assert.equal(life.current(),a.p);
   s.room=null;
   const building=life.targetRoom();
   if(building){
    s.room={id:building,level:1,host:[1,-4],lift:[-3,10],outside:[0,0,0],exit:[0,11],clear:()=>true};
    life.saveGame();assert.equal(saved.interior.level,1);
    assert.deepEqual(life.checkpoint().spot,s.room.lift);
    s.room.level=0;s.x=1;s.z=-2
   }else{
    assert.equal(id,'picnic');[s.x,s.z]=a.p.spawn
   }
   assert(life.arrived(),id);
   life.hud();life.activity();assert.equal(dialogue.custom.words,a.dialogue.words);if(id===story.steps[1])assert.notEqual(dialogue.custom.intro[0][lang],a.dialogue.intro[0][lang]);
   if(id===story.steps[1])seenOpenings[lang].add(dialogue.custom.intro[0][lang]);
   assert.equal(life.knows(life.partner()),true);
   assert(dialogue.followup.question&&dialogue.followup.answer);
   const before=[s.x,s.z];
   const notes=structuredClone(life.state().notes);
   dialogue.later.act();
   assert.deepEqual(life.state().notes,notes);
   assert.deepEqual([s.x,s.z],before);
   assert.equal(life.current(),a.p);
   life.activity();
   dialogue.buttons(branch)[0].act();
   assert(saved.notes[id]===branch);
   assert.deepEqual([s.x,s.z],before);
   assert(view.includes(a.notes[branch][lang]));
   life.agenda();
   assert(view.includes(a.notes[branch][lang]));
   if(a.links.length)assert(view.includes('https://www.vanderbilt.edu/'));
   played++
  }
  assert(saved.history.includes(route));assert(!saved.route);assert.equal(saved.step,0);life.suspend()
 }
 for(const languages of seenOpenings)assert.equal(languages.size,2,route+' second scene must remember both choices');
}
assert.equal(played,192);
console.log(played+' everyday choices verified. All walks connected. Upper floors, notes, room progress and return to main story passed.');
const s={x:0,z:0,y:0,yaw:0,mode:'walk',avatar:normalizeLook({}),climate:{hour:9}};
const person={x:0,z:-1.85,yaw:Math.PI,speed:1.4,variant:1,name:'Maya'};
const heard=[],replies=[],chats=[];
const g=greeter({s,tr:(_,id)=>id,lang:()=>1,conversation:{greet:(_,text,{done}={})=>{heard.push(text);done?.('ok')}},active:()=>true,marked:p=>!p.reader&&!s.room&&['Maya','Imani'].includes(p.name),closeToHost:()=>false,record:(_,invite)=>replies.push(invite),talk:p=>chats.push(p.name)});
const offer=(p,t)=>g.passing(p,[p],t,true);
offer({...person,name:'Nico'},1); // stranger
offer({...person,yaw:0},2); // facing away
offer({...person,online:true},3);
offer({...person,reader:true},4);
offer({...person,host:true},5);
s.room={clear:()=>true};offer(person,6);s.room=null;
assert(!elements.has('aside'));assert(!heard.length);
offer(person,7);assert(!item('aside').hidden);
assert.equal(heard.length,2);assert(person.waving);
assert.match(heard[0],/Hai, Maya!/);assert.match(heard[1],/Pagi!/);
assert.match(item('span').textContent,/Pagi!/);
item('more').onclick();
assert.equal(heard.length,4);assert(replies[0]);assert(s.waveUntil>0);
assert.match(item('strong').textContent,/Janjian makan/);
offer(person,10.5);assert.equal(heard.length,6);assert.match(item('strong').textContent,/Dadah!/);assert.match(item('span').textContent,/Sampai nanti/);
offer(person,15);assert(item('aside').hidden);
offer({...person,name:'Imani'},16);assert(item('aside').hidden);
offer({...person},50);assert(item('aside').hidden); // same name after respawning
offer({...person,name:'Imani'},64);assert(!item('aside').hidden);
item('wave').onclick();assert(!replies[1]);assert.equal(heard.length,8);
offer(person,72);
offer(person,160);assert(!item('aside').hidden);
item('chat').onclick();assert.deepEqual(chats,['Maya']);assert(item('aside').hidden);
offer(person,320);assert(!item('aside').hidden);
s.z=5;item('chat').onclick();assert.equal(chats.length,1);
offer(person,321);assert.match(item('strong').textContent,/Dadah!/);offer(person,324);assert(item('aside').hidden);s.z=0;
offer(person,500);assert(!item('aside').hidden);
offer(person,509);assert(item('aside').hidden);assert.equal(heard.length,16);
g.reset();
for(let lang=0;lang<3;lang++){
 const distinct=new Set();
 for(const [phase,id] of [...Array.from({length:21},(_,i)=>[i]),...[...tasks,...everyday].map(a=>[30,a.id])]){
  const {question,answer}=friendQuestion(phase,id,lang);
  assert(question?.length>8&&answer?.length>14);
  distinct.add(question)
 }
 assert.equal(distinct.size,45);assert.equal(distinct.size,21+tasks.length+everyday.length)
}
const life=createLife({s,get:()=>JSON.stringify({arrival:{track:'local'},step:1,log:[0],values:[80,20,20,24],bonds:{Maya:1}}),save:noop,show:noop,close:noop,start:async()=>true,tr:(en,id)=>id,lang:()=>1,restore:noop,restoreInterior:noop,back:noop,fx:noop,refresh:noop,settings:noop,conversation:{open:()=>chats.push('open')},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop});
assert(!life.knows(person));
life.talk(person);assert.equal(chats.length,1);
life.welcome();await item('#playYear').onclick();
assert(life.knows(person));
for(const sample of [{...person,name:'Nico',variant:12},{...person,online:true},{...person,partner:true},{...person,reader:true},{...person,host:true},{...person,variant:8}]){
 assert(!life.knows(sample));life.talk(sample)
}
assert.equal(chats.length,1);
life.talk(person);assert.equal(chats.length,2);
life.suspend();assert(!life.knows(person));life.talk(person);assert.equal(chats.length,2);
console.log('45 optional questions across 3 languages, deferring without progress loss, known-friend gating and voiced greetings and cooldowns verified.');
