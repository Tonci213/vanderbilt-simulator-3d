import assert from 'node:assert/strict';
import {createCare} from './public/careQuest.js';
import {clinicStop as clinic} from './public/communityStops.js';
import {gateStart,canAdvance} from './public/geography.js';
import {routeTo} from './public/walking.js';

const [x,z]=gateStart.spawn;
assert.equal(clinic.id,'zerfoss');
const path=routeTo({x,z,mode:'walk'},clinic.spawn);
assert.ok(path.length>=2);
const walker={x,z,mode:'walk'};
for(const [a,b] of path.slice(1)){
 assert(canAdvance(walker,a,b,.42));
 walker.x=a;walker.z=b
}
assert(Math.hypot(walker.x-clinic.spawn[0],walker.z-clinic.spawn[1])<3.6);
for(let l=0;l<3;l++){
 const game={step:7},life={active:false,sample:false,state:()=>game,saveGame(){},healthVisit(finished){changes.push(finished)}};
 const s={x:86,z:200,y:0,mode:'walk'},els={},changes=[];
 let screen,marked,viewed;
 const $=k=>k==='#inside h3'?null:(els[k]??={});
 const options={s,life,show:html=>screen=html,close:()=>screen='',tr:(...a)=>a[l],btn:(text,attrs)=>'<button '+attrs+'>'+text+'</button>',title:(t,h)=>t+' '+h,
  $,map:p=>viewed=p,route:p=>marked=p,newDay:()=>Object.assign(s,{x,z}),notice(){}};
 let care=createCare(options);
 assert(!care.impact());life.active=true;life.sample=true;assert(!care.impact());
 life.sample=false;care.info();$('#careMap').onclick();assert.equal(viewed,clinic);assert(!care.pending);
 assert(care.impact());assert(!care.impact());assert(care.pending);
 assert.match(screen,/911/);assert.doesNotMatch(screen,/tel:|href=/);
 assert.equal(game.roadIncidents,1);
 care=createCare(options);assert(care.update());
 const help=$('#requestHelp').onclick;help();help();
 assert.match(screen,/Vanderbilt Emergency Department/);assert(care.locked);
 $('#meetCrew').onclick();$('#rideToCare').onclick();$('#hospitalAdmit').onclick();$('#careReturn').onclick();
 assert.deepEqual([s.x,s.z],gateStart.spawn);
 assert.match(screen,/1210 Stevenson Center Lane/);assert.equal(game.clinicStage,'followup');
 $('#careWalk').onclick();assert.equal(marked,clinic);
 care.hud(200);assert.match($('#healthMission').textContent,/Zerfoss.*200 m/);
 marked=null;care=createCare(options);assert(!care.update());assert.equal(marked,clinic);
 for(const [a,b] of path.slice(1)){
  s.x=a;s.z=b;
  if(care.update())break
 }
 assert.match(screen,/checkIn/);
 for(const state of [{room:{}},{entry:true},{y:6},{onBus:true},{mode:'bike'}]){
  const copy={...s};Object.assign(s,state);assert(!care.update());$('#checkIn').onclick();
  assert(care.pending);
  Object.assign(s,{entry:false,onBus:false,room:null},copy)
 }
 assert(care.update());
 const check=$('#checkIn').onclick;check();check();
 $('#careMedicine').onclick();$('#careBilling').onclick();$('#useInsurance').onclick();$('#careSummary').onclick();
 const done=$('#careHome').onclick;done();done();
 assert(!care.pending);care.hud(0);assert($('#healthMission').hidden);
 assert.equal(marked,null);assert.deepEqual(changes,[false,true]);assert.equal(game.step,7)
}
console.log('Three languages, original mission, staged assistance, follow-up route from Old Gym, save/resume, map and single check-in verified.');
