import assert from 'node:assert/strict';
import {createCare,emergencyStop} from './public/careQuest.js';
import {clinicStop as clinic} from './public/communityStops.js';
import {gateStart,canAdvance} from './public/geography.js';
import {routeTo} from './public/walking.js';
import {createInterior} from './public/interiors.js';
import {careRooms,careCharacters,verifyCareAisles,visitStages} from './public/careVisit.js';

const [x,z]=gateStart.spawn;
assert.equal(clinic.id,'zerfoss');
const path=routeTo({x,z,mode:'walk'},clinic.spawn);
assert.ok(path.length>=2);
const walker={x,z,mode:'walk'};
for(const [a,b] of path.slice(1)){
 assert(canAdvance(walker,a,b,.42));walker.x=a;walker.z=b
}
assert(Math.hypot(walker.x-clinic.spawn[0],walker.z-clinic.spawn[1])<3.6);
for(const id of Object.values(careRooms)){
 const room=createInterior(id,id);assert.equal(careCharacters(room).length,4);
 assert(verifyCareAisles(room),id+' stations join by walkable aisles');room.dispose()
}
for(let l=0;l<3;l++){
 const game={step:7},life={active:false,sample:false,state:()=>game,saveGame(){},healthVisit(finished){changes.push(finished)}};
 const s={x:86,z:200,y:0,mode:'walk'},els={},changes=[];
 let marked,viewed,arrive,transitDest,clock=0,modal=0,doorCalls=[],voice=[];
 const $=k=>els[k]??={};
 const options={s,life,transport:(e,done)=>{arrive=done;transitDest=e.destination},show:()=>modal++,close:()=>{},tr:(...a)=>a[l],
  $,map:p=>viewed=p,route:p=>marked=p,newDay:()=>Object.assign(s,{x,z,room:null}),
  deliverToClinic:p=>Object.assign(s,{x:p.spawn[0],z:p.spawn[1],room:null}),
  enterCare:(p,id,saved,walkIn)=>{
    doorCalls.push({id,walkIn,saved});const room=createInterior(id,id);room.id=id;room.readers=careCharacters(room);
    Object.assign(s,{room,x:saved?.x??0,z:saved?.z??7.4,yaw:saved?.yaw??0})
  },
  leaveCare:()=>{s.room.dispose();s.room=null},walkCare:g=>{s.x=g.x;s.z=g.z;},
  readLines:rows=>voice.push(...rows),now:()=>clock,notice(){}
 };
 let care=createCare(options);
 assert(!care.impact());life.active=true;life.sample=true;assert(!care.impact());life.sample=false;
 care.info();assert.equal(viewed,clinic);assert(!care.pending);
 // Serious collision: live emergency dispatch and ambulance, not an A/B quiz.
 assert(care.impact());assert(!care.impact());assert(care.pending);assert(care.locked);
 assert(care.actions.includes('requestHelp'));assert.equal(game.roadIncidents,1);
 care=createCare(options);assert(care.update());
 assert(care.activate('requestHelp'));assert(!care.activate('requestHelp'));
 assert.equal(transitDest,'ed');arrive();
 assert.equal(s.room.id,'ed-reception');assert.equal(game.clinicStage,'visit');
 assert.equal(emergencyStop.address,'1211 Medical Center Drive, Nashville, TN');
 function visit(kind){
  assert.equal(s.room.id,careRooms[kind]);
  for(const phase of visitStages){
   assert.equal(game.roadEvent.visitStage,phase);
   const goal=care.goal();assert(goal);
   // Must actually reach the playing-space marker, never remote click.
   s.x=0;s.z=0;assert(!care.perform());
   for(const state of [{entry:true},{onBus:true},{mode:'bike'}]){
    const saved={...s};Object.assign(s,state);
    assert(!care.perform());
    Object.assign(s,saved);delete s.entry;delete s.onBus;
   }
   Object.assign(s,{x:goal.x,z:goal.z});
   care.update();
   assert(care.perform());assert(!care.perform());
   clock+=10000;care.update();
   if(phase==='exit')break;
   assert(game.roadEvent.completedVisit.includes(phase));
   // Simulate reload at exact saved visit stage, walking coordinates preserved.
   const last=game.roadEvent.visitPosition;
   s.room.dispose();s.room=null;care=createCare(options);care.update();
   assert.equal(s.room.id,careRooms[kind]);assert.deepEqual([s.x,s.z,s.yaw],last)
  }
  care.update();
 }
 visit('ed');
 assert.equal(game.clinicStage,'followup');assert.deepEqual([s.x,s.z],gateStart.spawn);
 assert.deepEqual(game.careHistory[0].steps,visitStages);
 assert.equal(marked,clinic);care.hud(200);assert.match($('#healthMission').textContent,/Zerfoss.*200 m/);
 marked=null;care=createCare(options);assert(!care.update());assert.equal(marked,clinic);
 for(const [a,b] of path.slice(1)){s.x=a;s.z=b;if(care.update())break}
 assert(doorCalls.at(-1).walkIn);visit('clinic');
 assert(!care.pending);care.hud(0);assert($('#healthMission').hidden);assert.equal(marked,null);
 assert.deepEqual(changes,[false,true]);assert.equal(game.step,7);
 assert.deepEqual(game.careHistory.map(a=>a.kind),['emergency','clinic']);assert.equal(modal,0);
 // Minor collision uses routine Zerfoss route only; no emergency ambulance.
 Object.assign(s,{x:86,z:200,y:0,mode:'walk'});
 assert(care.impact({severity:'minor',driver:false}));assert(care.activate('careWalk'));
 assert.equal(game.clinicStage,'followup');assert.equal(marked,clinic);
 Object.assign(s,{x:clinic.spawn[0],z:clinic.spawn[1]});assert(care.update());visit('clinic');
 assert(!care.pending);
 assert.deepEqual(game.careHistory.map(a=>a.kind),['emergency','clinic','clinic']);
 assert.deepEqual(changes,[false,true,false,true]);assert(voice.length>0);assert.equal(modal,0);
}
console.log('Three languages: severe ED + Zerfoss follow-up, minor Zerfoss, live actions, proximity-gated stations, walkable aisles, save/resume, unchanged original mission and health costs; no modal.');
