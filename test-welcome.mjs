import assert from 'node:assert/strict';
import {defaultLanguage} from './public/welcome.js';
import {gateStart,byId,canAdvance} from './public/geography.js';
import {encounter,ridingSurface,reaction} from './public/bikeSafety.js';
import {createLife} from './public/campusLife.js';
import {tourSheet,tourText} from './public/tourDetails.js';
import {visitPoints} from './public/visitPoints.js';
import {viewFor} from './public/tourRoute.js';
for(const [l,t,target] of [['es-MX','America/Chicago',2],['en-US','Asia/Makassar',1],['en-GB','Europe/Madrid',2],['id-ID','America/Chicago',1],['en-US','America/Chicago',0],['es','',2],['en-ID','',1]]){
 assert.equal(defaultLanguage(l,t),target)
}
for(const p of visitPoints.filter(p=>p.outside))for(let l=0;l<3;l++){
 const d=tourSheet(p,l);
 assert.equal(d.name,p.name);assert.equal(d.facts,p.record.more[l]);
 assert.equal(tourText(p,l),p.info[l]);assert.ok(viewFor(p).entry.link.startsWith('https://www.youvisit.com/'))
}
const [x,z]=gateStart.spawn;
const s={x,z,avatar:{},mode:'bike',yaw:gateStart.yaw,y:0};
const at=d=>[x+Math.sin(s.yaw)*d,z-Math.cos(s.yaw)*d];
const [u,v]=at(1.32),victim={x:u,z:v};
assert.equal(encounter(s,...at(.17),[victim]),victim);
for(const flags of [{family:true},{partner:true},{online:true},{peer:true}]){
 assert.equal(encounter(s,...at(.17),[{...victim,...flags}]),null)
}
assert.equal(encounter(s,...at(-.2),[victim]),null);
assert.equal(encounter({...s,mode:'walk'},...at(.18),[victim]),null);
assert.equal(encounter({...s,mode:'walk'},...at(.87),[victim]),victim);
assert.equal(encounter({...s,mode:'scooter'},...at(.39),[victim]),victim);
for(let i=0;i<25;i+=.25){
 assert.equal(ridingSurface(s,...at(i)),true,'Ride from the gate, '+i);
 assert(canAdvance({...s},...at(i),.42))
}
let shown,count,heard;
globalThis.Audio=class{constructor(path){heard=path}play(){return Promise.resolve()}};
const noop=()=>{},elements=new Map();
function el(id){
 if(!elements.has(id))elements.set(id,{addEventListener:noop,style:{},classList:{toggle:noop},setAttribute:noop,querySelector:el});return elements.get(id)
}
globalThis.document={getElementById:key=>el('#'+key),querySelector:el,querySelectorAll:()=>[],createElement:el};
globalThis.window={addEventListener:noop};
let park;
el('#parkAfterContact').addEventListener=(name,handler)=>{assert.equal(name,'click');park=handler};
s.speed=5.5;
reaction({s,tr:(en,id)=>id,btn:noop,title:noop,link:noop,show:x=>shown=x,game:true,get:()=>0,save:(_,value)=>count=value,dismount:()=>s.mode='walk',audible:true});
assert.equal(s.mode,'bike');assert.equal(s.speed,0);assert.match(shown,/Ouch! That hurts!/);assert.match(shown,/pejalan kaki/);assert.equal(+count,1);assert.equal(heard,'voices/ouch.mp3');
park();assert.equal(s.mode,'walk');
const story={arrival:{track:'local'},step:2,log:[0,0],values:[80,40,50,40],position:[...byId.peabodylib.spawn,0],interior:{id:'peabodylib'}};
const abort=()=>assert.fail('a partial indoor save should keep the exterior position');
const life=createLife({s,get:()=>JSON.stringify(story),save:noop,show:noop,close:noop,start:async()=>true,tr:(en,id)=>id,lang:()=>1,restoreRoom:abort,back:noop,fx:noop,refresh:noop,settings:noop,conversation:{},support:{},clearWay:noop,notice:noop,findWay:noop,directory:noop});
life.welcome();await el('#playYear').onclick();
assert.equal(life.state().step,2);assert.deepEqual([s.x,s.z,s.yaw],story.position);assert.equal(life.state().values[3],40);
console.log('Regional guide text, gate approach, game progress, exterior details and pedestrian safety passed.');

