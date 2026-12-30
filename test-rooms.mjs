import assert from 'node:assert/strict';
import {portal,buildings,doorNear} from './public/doors.js';
import {insideGuide} from './public/insideGuide.js';
import {createInterior} from './public/interiors.js';
import {canAdvance,gateStart,byId} from './public/geography.js';
import {routeTo} from './public/walking.js';
import {approachTracker,canMeet} from './public/meeting.js';
import {createLife} from './public/campusLife.js';
import {localClimate} from './public/climate.js';
import {stories} from './public/stories.js';
const canvas=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>canvas)});
const els=new Map();
const el=k=>{if(!els.has(k))els.set(k,{classList:{toggle(){}},querySelector:el});return els.get(k)};
globalThis.window={addEventListener(){}};
globalThis.document={createElement:()=>({getContext:()=>canvas}),querySelector:el,querySelectorAll:()=>[],getElementById:k=>el('#'+k)};
let count=0;
const rooms={};
for(const p of buildings){
 const door=portal(p),actor={x:p.spawn[0],z:p.spawn[1],mode:'walk',y:0};
 const path=routeTo(actor,door.spot);
 assert(path.length&&path.every(([x,z])=>{if(!canAdvance(actor,x,z,.42))return false; actor.x=x;actor.z=z;return true}),door.id);
 assert.equal(doorNear(actor)?.id,door.id);
 assert(routeTo({x:gateStart.spawn[0],z:gateStart.spawn[1],mode:'walk'},door.spot).length,door.id);
 const guide=insideGuide[door.id];assert.equal(guide.facts.length,3);assert(guide.url.startsWith('https://'));
 const room=createInterior(door.id,door.name,localClimate());
 room.id=door.id;room.outside=[...door.spot,0];
 const player={x:0,z:room.spawn[1],mode:'walk',room,y:0,yaw:0};
 const [x,z]=room.host;assert(room.clear(x,z,.42),door.id);
 const task={x,z,host:true};assert(!canMeet(player,task));
 const tracker=approachTracker();let seen=false;
 for(let k=room.spawn[1];k>z;k-=.07){
   player.z=k;assert(room.clear(0,k,.42),door.id);
   if(tracker.find(player,task,[],5,true,null))seen=true;
 }
 assert(seen,door.id);assert(room.clear(...room.exit,.42));assert(!room.clear(0,12,.42));
 rooms[door.id]=room;room.dispose();count++
}
console.log('Physical approaches, indoor collisions and face-to-face greeting tested for',count,'rooms');
const noop=()=>{};
async function check(step,extra={}){
 const s={x:0,y:0,z:0,yaw:0,mode:'walk',avatar:{}};
 let saved,dialogue;
 const life=createLife({s,get:()=>JSON.stringify({arrival:{track:'local'},step,log:Array(step).fill(0),values:[80,40,50,40],...extra}),save:(k,v)=>{saved=JSON.parse(v)},show:noop,close:noop,start:async()=>true,tr:(a,b)=>b,lang:()=>1,restore:noop,restoreInterior:noop,back:noop,fx:noop,refresh:noop,settings:noop,conversation:{open:obj=>dialogue=obj},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop});
 life.welcome();await el('#playYear').onclick();life.hud();
 const id=life.targetRoom();
 if(!id){assert([0,15].includes(step));return}
 assert(life.checkpoint().door);assert(!life.arrived());const q=life.checkpoint();
 Object.assign(s,{x:q.x,z:q.z});life.activity();assert(!dialogue);assert(!life.arrived());
 s.room=rooms[id==='rec'?'alumni':'rec'];Object.assign(s,{x:s.room.host[0],z:s.room.host[1]+1.6});assert(!life.arrived());
 assert(life.checkpoint().door);s.room=rooms[id];s.x=0;s.z=9;life.hud();assert(!life.arrived());
 const person=life.partner();s.x=person.x;s.z=person.z+1.7;assert(life.arrived());life.activity();assert(dialogue);
 life.saveGame();assert.equal(saved.interior.id,id);assert.deepEqual(saved.position,s.room.outside);
 if(extra.route==='cross')assert.equal(id,'peabodylib');
 life.suspend()
}
for(let i=0;i<stories.length;i++)await check(i);
for(let errand of ['meal','exam','alum','career','draft','breath','move'])await check(2,{errand});
for(let job of ['library','rec'])await check(2,{job});
for(let club of [0,1,2])await check(2,{club,clubMeet:true});
await check(0,{route:'cross',trips:{cross:1}});
console.log('Location gates, near vs far host, indoor save verified across story, jobs, clubs, errands and Peabody quiz');
const state={x:0,y:0,z:0,yaw:0,mode:'walk',avatar:{}};
let meeting;
const draft=createLife({s:state,get:()=>null,save:()=>assert.fail("practice must not write story"),show:noop,close:noop,start:async()=>true,tr:(_,b)=>b,lang:()=>1,restore:noop,restoreInterior:noop,back:noop,fx:noop,refresh:noop,settings:noop,conversation:{open:o=>meeting=o},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop});
draft.rehearse();el('#beginEli').onclick();await new Promise(done=>setImmediate(done));
assert(draft.sample);assert.equal(draft.targetRoom(),'peabodylib');assert(!draft.arrived());
state.room=rooms.peabodylib;state.x=0;state.z=-2.8;assert(draft.arrived());draft.activity();
const btn={dataset:{answer:'0'},classList:{add:noop}};
document.querySelectorAll=query=>query==='[data-answer]'?[btn]:[];
meeting.buttons(0)[0].act();btn.onclick();el('#quizDone').onclick();
assert(draft.sampleDone);el('#finishSample').onclick();draft.hud(9);assert(!draft.partner());draft.suspend();assert(!draft.sample);
console.log('Peabody practice, quiz, return-to-door state, and isolation from saved story passed.');
