import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {stops} from './public/tourRoute.js';
import {byId,gateStart} from './public/geography.js';
import {tourText,showTourSheet,tourSheet} from './public/tourDetails.js';
import {residenceGuide,residenceKeywords} from './public/dormTours.js';
import {createTourDrive} from './public/tourDrive.js';
const walkingResidences=['vu4','vu6','vu12','vu20'];
const residenceIds=[...walkingResidences,'ingram','kissam','hank','zeppos','rothschild','carmichael'];
assert.deepEqual(stops.filter(p=>residenceKeywords(p.id)).map(p=>p.id),walkingResidences);
assert.deepEqual(createTourDrive({}).stops.filter(p=>residenceKeywords(p.id)).map(p=>p.id),
 ['vu4','vu6','vu12','hank','vu20','rothschild','carmichael']);
for(const name of ['Sutherland','North','Gillette','East','Stambaugh','Hank Ingram'])assert(residenceKeywords('vu12').includes(name));
for(const name of ['Carmichael','Rothschild','Zeppos'])assert(residenceKeywords('vu20').includes(name));
for(const lang of [0,1,2]){
 for(const id of residenceIds){
  const content=residenceGuide(id,lang);
  assert.match(content,/class="residenceGuide"/);
  assert.match(content,/Vanderbilt Housing/);
  assert.doesNotMatch(content,/data-guide-script|undefined|private tour|tur privat|visita privada/i);
  const scans=[...content.matchAll(/href="https:\/\/my\.matterport\.com\/show\/\?m=([a-zA-Z0-9]{11})"/g)].map(m=>m[1]);
  assert.equal(new Set(scans).size,id==='vu12'?12:id==='hank'?3:4,id);
  for(const match of content.matchAll(/src="(dorm-.*?\.webp)"/g))assert(existsSync('public/'+match[1]));
 }
 assert.equal(residenceGuide('gate',lang),'');
 assert.equal(residenceGuide('commons',lang),'');
}
const elements=new Map();
function $(id){
 if(!elements.has(id))elements.set(id,{dataset:{},setAttribute(){},textContent:'',innerHTML:''});
 return elements.get(id)
}
const screen=[],speech=[];
let shots=[];
globalThis.document={getElementById:$,querySelectorAll:()=>shots};
const show=(html,cls)=>{
 assert.equal(cls,'visitDialog');
 assert(!/undefined|NaN|\[object Object\]/.test(html));
 assert(html.includes('rel="noopener noreferrer"'));
 shots=Array.from(html.matchAll(/data-take="(\d+)"/g),a=>({dataset:{take:a[1]},setAttribute(){}}));
 screen.push(html)
};
const narrator={play:(k,t,options)=>speech.push({k,t,options}),stop(){},isPlaying:()=>false,text:(k,t)=>t};
for(const lang of [0,1,2]){
 const gate={...stops[1],summary:gateStart.summary,name:gateStart.names[lang],arrival:true};
 for(const p of [gate,...stops,...Object.values(byId)]){
  const d=tourSheet(p,lang);
  assert.equal(d.key,p.arrival?'gate':p.record?'place:'+p.id:'tour:'+p.i);
  assert(d.description&&d.facts&&d.name&&d.images.length);
  assert(d.sources.every(a=>a.startsWith('https://')));
  assert(d.images.every(img=>existsSync('public/'+img.path)),d.name);
  if(!d.exact)assert(d.images.every(img=>!img.real));
  const text=tourText(p,lang);
  assert(text&&text.length>45&&!text.includes('?'),text);
  const n=speech.length;
  const start={p,lang,show,narrator,back(){},backLabel:'OK'};
  showTourSheet(start);
  assert.equal(screen.at(-1).includes('class="residenceGuide"'),residenceIds.includes(p.id),p.id);
  assert.equal(screen.at(-1).includes('class="visit360"'),!!(d.exact&&!p.arrival));
  assert.equal(speech.length,n+1);
  assert.equal(speech.at(-1).k,d.key);
  assert.equal(speech.at(-1).t,text);
  assert(speech.at(-1).options.auto);
  if(d.guide?.panorama)assert(screen.at(-1).includes(d.guide.panorama));
  for(const b of shots){b.onclick();assert.equal($('visitPhoto').src,d.images[b.dataset.take].path)}
  assert.equal(speech.length,n+1);
  showTourSheet({...start,auto:false});
  assert.equal(speech.length,n+1);
  $('visitVoice').onclick();assert.equal(speech.at(-1).options.auto,false)
 }
}
console.log('Tour details verified for 25 stops, 34 buildings and Old Gym gate in 3 languages. Photos, sources, room links and narration passed.')
// Event integration. Avoid tying the guide to an app-wide global or restarting it on every frame.
const {createTour}=await import('./public/tour.js');
const noop=()=>{};
globalThis.innerWidth=1300;globalThis.innerHeight=760;
globalThis.matchMedia=()=>({matches:true});
const elem=id=>Object.assign($(id),{id:id.replace(/^#/,''),classList:{remove:noop,toggle:noop,add:noop},querySelector:()=>elChild(id),style:{},focus:noop,append:noop});
const elChild=id=>$(id+' child');
Object.assign(document,{querySelector:sel=>elem(sel),createElement:()=>elem('div'),addEventListener:noop});
const s={x:0,z:0,y:0};
let story=false;
const tour=createTour({s,narrator,inStory:()=>story,lang:()=>1,languages:[{},{name:'Indonesia'}],show,close:noop,languageMenu:noop,buildings:noop,begin:noop,state:()=>true,clear:noop,onExit:noop,home:noop,modal:{open:false}});
const fire=id=>{
 let prevented=false;
 elem('#'+id).onclick({preventDefault(){prevented=true}});
 assert(prevented,id)
};
tour.paint(-1);fire('homePan');assert.equal(speech.at(-1).k,'tour:1');
await tour.go(1,true);assert.equal(speech.at(-1).k,'gate');
assert.doesNotMatch(elem('#tourCaption').innerHTML,/YouVisit 360°/);
for(const p of stops){
 await tour.go(p.i);assert.equal(speech.at(-1).k,'tour:'+p.i);
 assert(speech.at(-1).options.auto);
 const story=elem('#tourCaption').innerHTML;
 assert.equal(story.includes('class="residenceGuide"'),walkingResidences.includes(p.id),p.id);
 assert(story.includes(p.link)&&story.includes('Google Maps')&&story.match(/<p>/g).length>=2,p.name);
}
tour.exit();
s.x=0;s.z=0;
tour.update(byId.peabodylib,null,true);assert.equal(elem('#freePan').hidden,true);
tour.openPlace(byId.peabodylib);assert.equal(speech.at(-1).k,'place:peabodylib');
assert(!screen.at(-1).includes('Panorama sekitar'));
const previous=speech.length;
story=true;
tour.detail(stops[3]);tour.openPlace(byId.kirkland);await tour.go(2);
assert.equal(speech.length,previous);
console.log('Guided narration, gate, home and free exploration triggers passed. No autoplay inside Student Life.')
const {createDormTours,dormFloors}=await import('./public/dormTours.js');
let cue;
globalThis.document.createElement=()=>cue={};
globalThis.document.querySelectorAll=()=>[];
$('hud').append=noop;
for(const lang of [0,1,2]){
 let copy='';
 const dorm=createDormTours({inStory:()=>story,narrator,show:html=>copy=html,close:noop,visit:noop,lang:()=>lang,tr:(...x)=>x[lang]});
 story=false;
 dorm.open();
 assert(!copy.includes('?<'));
 for(const r of Object.values(dormFloors).flat()){
  dorm.details(r.key,true);assert(!copy.includes('dormChecklist'));assert(copy.includes('id="dormSound"'));
  assert(speech.at(-1).options.auto);assert.equal(dorm.spoken(r.key),speech.at(-1).t);
  $('dormSound').onclick();assert(!speech.at(-1).options.auto);assert.equal(speech.at(-1).k,'dorm:'+r.key);assert(!speech.at(-1).t.includes('?'));
 }
 const key='hank-double';
 for(const [x,z] of [[0,1],[0,-4],[3,4]]){
  for(const playing of [false,true]){
   story=playing;
   dorm.hud(key,{x,z,room:{}});
   cue.onclick();
   assert.equal(copy.includes('data-pack='),playing);
   assert.equal(copy.includes('id="dormSound"'),!playing);
   dorm.details(key,true);assert.equal(copy.includes('dormChecklist'),playing)
  }
 }
}
console.log('15 dorm room guides, optional audio and Student Life-only interactive prompts passed.')
