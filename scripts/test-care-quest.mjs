// Run with node --test scripts/test-care-quest.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createCare} from '../public/careQuest.js';
import {clinicStop} from '../public/communityStops.js';

function setup(saved={step:8,comfort:90},language=0){
 const game=structuredClone(saved);
 const s={mode:'walk',x:0,y:0,z:0,speed:12};
 const hud={};
 const play={s,game,hud,html:'',dest:null,charges:0,releases:0,returns:0};
 let elements={};
 const $=id=>id==='#healthMission'?hud:elements[id];
 function close(){play.html='';elements={}}
 function show(html){
  close();
  assert.doesNotMatch(html,/undefined|href=|tel:|<input/i);
  play.html=html;
  for(const [,id] of html.matchAll(/id="(\w+)"/g))elements['#'+id]={}
 }
 const life={
  state:()=>game,active:true,sample:false,
  saveGame(){play.save=structuredClone(game)},
  healthVisit(done){
   if(done){game.comfort+=game.visitCost||0;delete game.visitCost}
   else{play.charges++;game.visitCost=Math.min(12,game.comfort);game.comfort-=game.visitCost}
   life.saveGame()
  }
 };
 play.life=life;
 play.click=id=>{assert.ok($(id)?.onclick,'Missing action '+id);$(id).onclick()};
 play.dismiss=close;
 play.control=$;
 play.arrive=()=>{[s.x,s.z]=clinicStop.spawn;return play.care.update()};
 play.care=createCare({
  s,life,show,close,$,tr:(...words)=>words[language],title:(tag,heading)=>tag+heading,
  btn:(text,attributes)=>'<button '+attributes+'>'+text+'</button>',
  map:p=>play.map=p,route:p=>play.dest=p,newDay:()=>play.returns++,
  notice:text=>play.note=text,onRelease:()=>{play.releases++;play.safety?.release()}
 });
 return play
}

function finishVisit(p,insurance=true){
 p.click('#careMedicine');p.click('#careBilling');
 p.click(insurance?'#useInsurance':'#getEstimate');p.click('#careSummary');
 const home=p.control('#careHome').onclick;home();home()
}
function boardVehicle(p){p.click('#meetCrew');p.click('#rideToCare')}

test('deferred animation holds input, then driver dialogue survives dismissal and saves',()=>{
 const p=setup();
 assert.ok(p.care.impact({mode:'bike',fault:true,severity:'minor',driver:true,defer:true}));
 assert.equal(p.care.locked,true);
 assert.equal(p.s.injured,true);
 assert.equal(p.s.speed,0);
 assert.equal(p.care.impact(),false);
 assert.ok(p.care.update());
 assert.equal(p.html,'');
 assert.equal(p.game.comfort,78);
 const resumed=setup(p.save);
 assert.ok(resumed.care.update());
 assert.match(resumed.html,/That scared me/);
 assert.ok(p.care.present());
 p.click('#careWitness');
 assert.match(p.html,/report together/);
 p.dismiss();
 assert.ok(p.care.update());
 const stale=p.control('#careResolve').onclick;
 p.click('#careResolve');
 stale();
 assert.equal(p.releases,1);
 assert.equal(p.returns,0);
 assert.equal(p.care.locked,false);
 assert.equal(p.care.pending,true);
 assert.equal(p.dest,clinicStop);
 p.care.hud(12);
 assert.match(p.hud.textContent,/12 m/);
 p.hud.onclick();
 p.click('#careMap');
 assert.equal(p.map,clinicStop);
 p.s.room={};
 assert.equal(p.arrive(),false);
 p.s.room=null;
 assert.ok(p.arrive());
 p.dismiss();
 assert.ok(p.care.update());
 p.click('#careConcern');
 assert.match(p.html,/shaken up/);
 finishVisit(p);
 assert.equal(p.care.pending,false);
 assert.equal(p.s.injured,false);
 assert.equal(p.game.step,8);
 assert.equal(p.dest,null);
 assert.equal(p.game.comfort,90);
 assert.equal(p.save.roadEvent,undefined)
});

test('minor fall, then a no-injury collision and a minor injury retain the original clinic visit',()=>{
 const p=setup({comfort:7});
 p.care.impact({kind:'fall',mode:'bike',severity:'minor',driver:false,fault:true,defer:true});
 p.care.present();
 assert.doesNotMatch(p.html,/Driver/);
 p.click('#careWalk');
 assert.equal(p.game.comfort,0);
 for(const severity of ['none','minor']){
  p.care.impact({mode:'walk',severity,fault:false,driver:true});
  assert.match(p.html,/didn’t see/);
  p.click('#careReply');
  p.click('#careResolve');
  assert.ok(p.care.pending);
  assert.equal(p.dest,clinicStop)
 }
 assert.equal(p.charges,1);
 assert.equal(p.releases,3);
 assert.ok(p.arrive());
 p.click('#checkIn');finishVisit(p,false);
 assert.equal(p.game.comfort,7);
 assert.equal(p.game.roadIncidents,3)
});

test('no injury resolves with no clinic visit or comfort penalty',()=>{
 for(const kind of ['parked','car','fall']){
  const p=setup();
  p.care.impact({mode:'bike',severity:'none',kind,driver:kind==='car'});
  assert.equal(p.s.injured,false);
  if(kind==='car')p.click('#careReply');
  if(kind==='parked')assert.match(p.html,/Leave a note/);
  p.click('#careResolve');
  assert.equal(p.care.pending,false);
  assert.equal(p.care.locked,false);
  assert.equal(p.releases,1);
  assert.equal(p.charges,0);
  assert.equal(p.dest,null);
  assert.equal(p.game.comfort,90)
 }
});

test('an interrupted camera animation resumes the interaction when the game continues',()=>{
 const p=setup();
 p.care.impact({kind:'parked',severity:'minor',defer:true});
 p.care.cancelAnimation();
 assert.equal(p.care.update(),true);
 assert.match(p.html,/Leave a note/);
 p.click('#careWalk');
 assert.equal(p.care.locked,false);
 assert.equal(p.s.injured,true);
 assert.equal(p.releases,1)
});

test('Simulated escort preserves the current chapter, requires arrival and cannot skip check-in',()=>{
 for(const kind of ['fall','parked','car']){
  const p=setup();
  p.care.impact({mode:'bike',severity:'minor',kind,driver:kind==='car'});
  if(kind==='car')p.click('#careWitness');
  p.click('#careEscort');
  assert.match(p.html,/No real call is placed/);
  assert.equal(p.releases,1);
  assert.equal(p.returns,0);
  assert.equal(p.game.step,8);
  assert.equal(p.s.x,0);
  assert.equal(p.s.z,0);
  assert.equal(p.game.comfort,78);
  assert.ok(p.care.pending);
  p.dismiss();assert.ok(p.care.update());
  boardVehicle(p);
  p.click('#careArrive');
  assert.deepEqual([p.s.x,p.s.z],clinicStop.spawn);
  assert.equal(p.game.comfort,78);
  assert.ok(p.care.locked);
  p.dismiss();
  assert.ok(p.care.update());
  p.click('#checkIn');finishVisit(p,false);
  assert.equal(p.game.comfort,90);
  assert.equal(p.care.pending,false);
  assert.equal(p.releases,1);
  assert.equal(p.game.step,8)
 }
});

test('severe crash requires simulated help, hospital care and discharge, even on reload',()=>{
 for(const language of [0,1,2]){
  const p=setup(undefined,language);
  p.care.impact({mode:'scooter',severity:'severe',driver:true});
  assert.match(p.html,/VUP/);
  assert.match(p.html,/911/);
  p.click(language===1?'#careStay':'#requestHelp');
  assert.match(p.html,/Vanderbilt Emergency Department/);
  assert.equal(p.releases,0);
  const q=setup(p.save,language);
  q.care.update();
  boardVehicle(q);q.click('#hospitalAdmit');
  q.dismiss();
  assert.equal(q.care.locked,true);
  q.care.update();
  q.click('#careReturn');
  assert.equal(q.returns,1);
  assert.equal(q.releases,1);
  assert.equal(q.game.comfort,78);
  q.click('#careWalk');
  q.care.impact({severity:'none',kind:'parked'});
  q.click('#careWalk');
  assert.equal(q.game.roadEvent.severity,'severe');
  assert.equal(q.dest,clinicStop);
  assert.ok(q.arrive());
  q.click('#checkIn');finishVisit(q);
  assert.equal(q.game.comfort,90);
  assert.equal(q.care.pending,false)
 }
});

test('legacy saves and sample play',()=>{
 const p=setup({clinicStage:'help',comfort:12,visitCost:12});
 assert.ok(p.care.update());
 p.click('#requestHelp');
 boardVehicle(p);p.click('#hospitalAdmit');
 p.click('#careReturn');
 p.click('#careWalk');
 p.arrive();
 p.click('#checkIn');finishVisit(p,false);
 assert.equal(p.game.comfort,24);
 const q=setup({clinicStage:'followup',comfort:9,visitCost:11});
 assert.equal(q.care.update(),false);
 assert.equal(q.dest,clinicStop);
 assert.ok(q.arrive());
 q.click('#checkIn');finishVisit(q);
 assert.equal(q.game.comfort,20);
 q.life.sample=true;
 assert.equal(q.care.impact(),false);
 q.life.sample=false;
 q.life.active=false;
 assert.equal(q.care.impact(),false)
});

test('an actual moving car triggers the driver animation, then the clinic quest',async()=>{
 const {simulateTraffic}=await import('../public/traffic.js');
 const {createRideSafety}=await import('../public/rideSafety.js');
 const car=simulateTraffic(true).cars[0];
 const p=setup();
 const {s,life,care}=p;
 const ui={'#rideMonitor':{},'#incidentBanner':{},'#game':{classList:{add(){},remove(){}}}};
 // Ride into the rear of a slowly moving vehicle from just outside its bounds.
 car.speed=1;
 Object.assign(s,{mode:'bike',speed:4,yaw:car.yaw,face:car.yaw,
  x:car.x-car.vx*3.55,z:car.z-car.vz*3.55});
 const safety=p.safety=createRideSafety({s,life,care,tr:en=>en,$:id=>ui[id],enabled:()=>true,
  time:()=>0,clear(){},beforeImpact(){s.mode='walk'}});
 assert.ok(safety.test(s.x+.2*car.vx,s.z+.2*car.vz,false));
 assert.equal(p.game.safetyCount,1);
 assert.equal(p.game.roadEvent.severity,'minor');
 assert.equal(p.game.roadEvent.mode,'bike');
 assert.equal(p.html,'');
 for(let i=0;i<12;i++)safety.animate(.1);
 assert.ok(car.openDoor.angle>.5);
 assert.ok(safety.actor);
 assert.equal(s.incident.fall,1);
 for(let i=0;i<30;i++)safety.animate(.1);
 assert.equal(safety.animating,false);
 assert.match(p.html,/That scared me/);
 p.click('#careReply');
 p.click('#careResolve');
 assert.equal(s.incident,null);
 assert.equal(car.openDoor,undefined);
 assert.equal(p.dest,clinicStop);
 assert.equal(p.releases,1);
 assert.ok(p.arrive());
 p.click('#checkIn');finishVisit(p,false);
 assert.equal(p.game.comfort,90);
 assert.equal(p.game.safetyCount,1)
});
