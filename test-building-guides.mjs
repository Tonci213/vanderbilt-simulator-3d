// A guide must work on either side of every doorway without starting mission audio.
import assert from 'node:assert/strict';
import {buildings,roomKey,roomName} from './public/doors.js';
import {insideGuide} from './public/insideGuide.js';
import {catalogue,guideId} from './public/audioStudio.js';
import {indoorUI} from './public/indoors.js';

const ids=new Set(catalogue().map(q=>q.id));
const canvas=new Proxy({}, {get:()=>()=>{}});
const nodes=new Map();
function element(id){
 if(!nodes.has(id))nodes.set(id,{
  dataset:{},style:{},setAttribute(){},getContext:()=>canvas,classList:{toggle(){}},
  querySelector:selector=>element(id+selector)
 });
 return nodes.get(id)
}
globalThis.document={getElementById:element,querySelectorAll:()=>[]};
globalThis.innerWidth=1366;
globalThis.innerHeight=890;
const s={mode:'walk',x:0,y:0,z:0,yaw:0};
const life={active:true,targetRoom:()=>null,hud(){}};
const engine={project:()=>null};
let lang,html,kind,bound,plays;
const narrator={
 bindFull(key,host,note,lines){
  assert(ids.has(guideId(key)),key);
  assert.equal(host,element('roomAudio'));
  assert(lines[0]&&html.includes(lines[0]));
  bound=key
 },
 isPlaying:()=>false,
 play(key,line,{auto}){assert.equal(key,bound);plays.push(auto)}
};
const ui=indoorUI({
 s,life,narrator,tr:(...texts)=>texts[lang],lang:()=>lang,
 show(markup,classes){
  html=markup;kind=classes;bound=null;plays=[];
  element('roomSound').parentElement=element('roomAudio')
 }
});
for(lang=0;lang<3;lang++){
 ui.index(true);
 assert(html.includes('id="searchRoom"')&&!html.includes('practiceEli'));
 for(const p of buildings){
  const id=roomKey(p),name=roomName(p);
  life.active=true;s.room=null;
  ui.hud(engine,0,{},null,id);
  const info=element('roomInfo');
  assert(!info.hidden&&info.title.includes(name));
  info.onclick();
  assert.equal(bound,'room:'+id);
  assert(html.includes(insideGuide[id].facts[lang]));
  assert(!html.includes('id="planRoom"'));
  assert(kind.includes('manualGuide'));
  assert.deepEqual(plays,[]);
  element('roomSound').onclick();
  assert.deepEqual(plays,[false]);
  ui.hud(engine,0,{},null,null);
  assert(info.hidden);
  s.room={id,name,exit:[0,2],map:{}};
  ui.hud(engine,0);
  assert(!info.hidden);
  info.onclick();
  assert(html.includes('id="planRoom"')&&html.includes(insideGuide[id].facts[lang]));
  assert(kind.includes('manualGuide'));
  assert.deepEqual(plays,[]);
  life.active=false;
  ui.details();
  assert(!kind.includes('manualGuide'));
  assert.equal(bound,'room:'+id);
  assert.deepEqual(plays,[true])
 }
}
console.log(buildings.length+' building guides × 3 languages, mission opt-in outside and inside, and free exploration playback verified.')
