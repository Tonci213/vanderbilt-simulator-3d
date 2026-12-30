import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {gateStart} from './public/geography.js';
import {encounter,rollingStep,walkReaction,reaction} from './public/bikeSafety.js';

assert(existsSync(new URL('./public/voices/ouch.mp3',import.meta.url)));
const clips=[];
let denied=false;
globalThis.Audio=class{
 constructor(src){this.src=src;clips.push(this)}
 play(){this.played=true;return denied?Promise.reject(new Error('blocked')):Promise.resolve()}
 pause(){this.paused=true}
};
const buttons=new Map(),modal=new EventTarget();
const getButton=id=>buttons.get(id);
globalThis.document={getElementById:id=>id==='modal'?modal:getButton(id)};
const click=id=>getButton(id).dispatchEvent(new Event('click'));
const close=()=>{modal.open=false;modal.dispatchEvent(new Event('close'));buttons.clear()};
const btn=(text,attrs='data-close')=>'<button '+attrs+'>'+text+'</button>';
const title=(tag,name)=>'<h2>'+tag+'</h2><h3>'+name+'</h3>';
const link=(url,caption)=>'<a href="'+url+'">'+caption+'</a>';
let screen,violations=0,language=0;
const tr=(...texts)=>texts[language];
function show(html,kind){
 assert.equal(kind,'board21');modal.open=true;buttons.clear();screen=html;
 for(const [,attrs,id] of screen.matchAll(/<button ([^>]*?id="([^"]+)"[^>]*)>/g)){
  const el=new EventTarget();buttons.set(id,el);
  if(attrs.includes('data-close'))el.addEventListener('click',close)
 }
}
const [x,z]=gateStart.spawn,d=gateStart.yaw;
const offset=distance=>({x:x+Math.sin(d)*distance,z:z-Math.cos(d)*distance});
const common={tr,show,close,btn,title,link,get:()=>violations,save(key,value){assert.equal(key,'simCollisions');violations=value}};
const s={x,z,mode:'walk',speed:3.9};
const person={...offset(.66),name:'Maya <img src=x> & "Lee"'};
const bump=(now,who=person,audible=true)=>walkReaction({...common,s,person:who,now,audible});
assert.equal(encounter(s,offset(.05).x,offset(.05).z,[person]),null);
assert.equal(encounter(s,offset(.16).x,offset(.16).z,[person]),person);
for(const flag of ['host','family','online','partner','peer','departing']){
 assert(!bump(1,{...person,[flag]:true}))
}
s.speed=.35;assert(!bump(1,{...person,friend:true}));s.speed=3.9;
assert.equal(clips.length,0);
assert(bump(2));assert.equal(s.speed,0);assert.equal(s.mode,'walk');
assert(modal.open);assert.match(screen,/Maya &lt;img src=x&gt; &amp; &quot;Lee&quot;/);
assert.doesNotMatch(screen,/<img|Violation/);assert.match(screen,/Ouch!/);
assert.equal(clips[0].src,'voices/ouch.mp3');assert(clips[0].played);
assert(!bump(2));assert.equal(clips.length,1);
click('askAfterContact');assert(clips[0].paused);assert(modal.open);
assert.match(screen,/I’m sorry!/);assert.match(screen,/I’m okay/);
click('yieldAfterContact');assert(!modal.open);
assert(!bump(2.1));assert(!bump(2.4,{...person,name:'Theo'}));
assert(!bump(9.8));assert(!bump(17.3)); // Repeatedly pressing forward should stay quiet.
const back=offset(-.2);assert.equal(encounter(s,back.x,back.z,[person]),null);
language=1;assert(bump(26,person,false));assert.equal(clips.length,1);
assert.match(screen,/Maaf!/);click('askAfterContact');assert.match(screen,/Aku baik-baik saja/);click('yieldAfterContact');
assert.equal(violations,0);assert(!modal.open);
language=2;denied=true;assert(bump(35));await Promise.resolve();
assert.match(screen,/¿Estás bien/);click('askAfterContact');assert.match(screen,/Estoy bien/);
click('yieldAfterContact');denied=false;

for(const mode of ['bike','scooter']){
 const rider={x,z,mode,speed:5};
 const pedestrian={...offset(mode==='bike'?1.32:1.05),name:'Iris'};
 const old=violations,priorClips=clips.length;
 const hit=p=>reaction({...common,s:rider,person:p,game:true,audible:true,dismount(){rider.mode='walk'}});
 const roll=len=>rollingStep(rider,Math.sin(d)*len,-Math.cos(d)*len,[pedestrian],()=>true,()=>true,assert.fail,hit);
 assert(!roll(.17));assert.equal(violations,old+1);assert.equal(rider.speed,0);
 assert.equal(clips.length,priorClips+1);assert.match(screen,/Iris/);
 assert(getButton('parkAfterContact')&&getButton('yieldAfterContact'));
 click('askAfterContact');assert.match(screen,/Estoy bien/);
 click('yieldAfterContact');assert(!modal.open);assert.equal(rider.mode,mode);
 assert(!roll(.17));assert.equal(violations,old+1);assert(!modal.open);
 assert(roll(-.2));assert.equal(clips.length,priorClips+1);
 hit(pedestrian);click('askAfterContact');click('parkAfterContact');
 assert.equal(rider.mode,'walk');assert(!modal.open)
}
console.log('Campus contact dialogue, name escaping, encounter cooldown, sound opt-out, blocked audio, bike and scooter choices passed.');
