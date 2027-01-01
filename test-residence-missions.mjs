import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildings,building,portal} from './public/doors.js';
import {createInterior} from './public/interiors.js';
import {dormWaypoint,dormLayout,tidyItem} from './public/dormActivity.js';
import {missionsFor,stageNames,housingOptions,residence,migrateLevel} from './public/studentLevels.js';
import {missionOpening,studentClip} from './public/studentDialogue.js';
import {existsSync} from 'node:fs';
const ctx=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const profile={level:'undergrad',role:'undergrad',entryStatus:'new',status:'new',track:'local',background:'domestic',year:1,funding:'self'};
function reachable(room,x,z){
 const queue=[[0,7.2]],seen=new Set(['0/36']);
 for(let i=0;i<queue.length;i++){
  const [u,v]=queue[i];if(Math.hypot(x-u,z-v)<.29)return true;
  for(const [du,dv] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){
   const a=u+du,b=v+dv,k=Math.round(a*5)+'/'+Math.round(b*5);
   if(!seen.has(k)&&Math.abs(a)<8.8&&b<11&&b>-10&&room.clear(a,b,.42)){seen.add(k);queue.push([a,b])}
  }
 }
 return false
}
test('All residence choices have a walkable door, actual bedroom and three reachable chore locations',()=>{
 for(const stage of ['move','gradMove'])for(const home of housingOptions(stage)){
  const g={profile,stage,home,step:4,statusMission:true},m=missionsFor(g)[4];
  const place=building(residence(home).place),p=portal(place);
  assert(buildings.includes(place)&&Number.isFinite(p.x+p.z));assert.equal(m.place,place.id);
  const room=Object.assign(createInterior(place.id,place.name,undefined,m.roomKey),{id:place.id});
  const s={room,x:0,z:7.2};assert.equal(room.dormKey,m.roomKey);
  assert.equal(dormWaypoint(s,g,m,1).dormObject,null);
  assert(!tidyItem(s,g,m,'bed'));assert(!g.roomActivity);
  const points=dormLayout(m.roomKey).stands;
  for(const [id,[x,z]] of Object.entries(points)){
   assert(room.clear(x,z,.42)&&reachable(room,x,z),home+' '+id);
   Object.assign(s,{x,z});assert.equal(dormWaypoint(s,g,m,1).dormObject,id);
   assert.equal(tidyItem(s,g,m,id),id==='storage');
  }
  assert.deepEqual(g.roomActivity.items,['bed','desk','storage']);
  room.dispose()
 }
});
test('Every stage, origin and continuing year offers its full set of distinct missions',()=>{
 for(const stage of Object.keys(stageNames))for(const track of ['local','f','j','ext'])for(const year of [1,2,4,6]){
  const g={stage,profile:{...profile,track,background:track==='local'?'domestic':'international',year,level:stage==='phd'?'phd':stage==='master'?'master':'undergrad'},statusMission:true};
  const plan=missionsFor(g),expected=stage==='master'||stage==='phd'?15:10;
  assert.equal(plan.length,expected);assert.equal(new Set(plan.map(m=>m.title[0])).size,expected,stage+'/'+track+'/'+year);
  if(stage==='visit')assert(plan.some(m=>m.kind==='dormTour')&&!plan.some(m=>m.kind==='tidy'||m.kind==='register'));
  if(['move','gradMove','phdMove'].includes(stage)){
   assert(plan.some(m=>m.kind==='register')&&plan.some(m=>m.kind==='tidy'));
   assert.equal(plan.some(m=>m.title[0].includes('SEVIS')),track!=='local')
  }
 }
});
test('Old ten-mission histories open the next level with their choices and wallet',()=>{
 const log=Array.from({length:10},(_,i)=>i%2),g={profile,stage:'visit',step:10,log,graduated:true,values:[79,20,40,90]};
 migrateLevel(g);migrateLevel(g);assert.equal(g.step,10);assert.equal(g.graduated,false);assert.equal(g.values[3],90);
 assert.deepEqual(g.log,log);assert.equal(missionsFor(g).length,10)
});
test('Prospective, visa and class-registration conversations have playable recorded turns in both student voices',()=>{
 for(const m of [{kind:'dormTour'},{kind:'register'},{conversationKey:'visa'},{conversationKey:'program'}]){
  const text=missionOpening(m,1);assert(text.length>=3&&text[1][0]&&!text[2][0]);
  for(const [,line] of text)for(const slot of [0,1]){
   const [clip,offset,duration]=studentClip(line,slot);assert(existsSync('public/voices/'+clip+'.mp3'));assert(offset>=0&&duration>0)
  }
 }
});
