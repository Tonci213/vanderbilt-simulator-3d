// Run with node --test scripts/test-care-quest.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createCare} from '../public/careQuest.js';
import {clinicStop} from '../public/communityStops.js';
import {careRooms,visitStages} from '../public/careVisit.js';

function setup(saved={step:8,comfort:90},language=0){
 const game=structuredClone(saved),s={mode:'walk',x:0,y:0,z:0,yaw:0,speed:12},hud={};
 const play={s,game,hud,spoken:[],clock:0,dest:null,charges:0,releases:0,returns:0};
 const life=play.life={
  state:()=>game,active:true,sample:false,saveGame(){play.save=structuredClone(game)},
  healthVisit(done){
   if(done){game.comfort+=game.visitCost||0;delete game.visitCost}
   else{play.charges++;game.visitCost=Math.min(12,game.comfort);game.comfort-=game.visitCost}
   life.saveGame()
  }
 };
 play.care=createCare({
  s,life,$:id=>id==='#healthMission'?hud:null,tr:(...words)=>words[language],close(){},
  readLines:rows=>play.spoken.push(...rows.map(r=>r.text)),now:()=>play.clock,
  transport:(event,done)=>{play.trip=event.destination;play.completeTrip=done},
  deliverToClinic:stop=>{play.arrival=stop;[s.x,s.z]=stop.spawn},
  enterCare:(stop,id,position)=>{s.room={id};Object.assign(s,position||{x:0,z:7.4,yaw:0})},
  leaveCare:()=>{s.room=null},walkCare:goal=>{s.x=goal.x;s.z=goal.z},
  map:p=>play.map=p,route:p=>play.dest=p,notice:text=>play.note=text,
  newDay:()=>{play.returns++;s.x=s.z=0},onRelease:()=>{play.releases++;play.safety?.release()}
 });
 play.click=id=>assert.ok(play.care.activate(id),'Unavailable care action '+id);
 play.arrive=()=>{[s.x,s.z]=clinicStop.spawn;return play.care.update()};
 return play
}

function finishVisit(p,kind='clinic'){
 const {s,game,care}=p;
 assert.equal(s.room.id,careRooms[kind]);
 assert.equal(care.perform(),false,'reception is beyond the door');
 for(const stage of visitStages){
  assert.equal(game.roadEvent.visitStage,stage);
  const goal=care.goal();s.x=goal.x;s.z=goal.z;
  care.update();p.click('careAction');
  assert.equal(care.perform(),false,'one interaction per station');
  p.clock+=10000;care.update()
 }
 assert.deepEqual(game.careHistory.at(-1).steps,visitStages)
}

test('deferred driver dialogue resumes on reload and releases the player once',()=>{
 const p=setup();
 assert.ok(p.care.impact({mode:'bike',fault:true,severity:'minor',driver:true,defer:true}));
 assert.ok(p.care.locked&&p.s.injured);assert.equal(p.s.speed,0);
 assert.equal(p.care.impact(),false);assert.ok(p.care.update());
 assert.deepEqual(p.spoken,[]);assert.equal(p.game.comfort,78);
 const resumed=setup(p.save);assert.ok(resumed.care.update());
 assert.match(resumed.spoken.at(-1),/That scared me/);
 assert.ok(p.care.present());p.click('careResolve');
 assert.equal(p.care.activate('careResolve'),false);
 p.click('careWalk');assert.equal(p.care.activate('careWalk'),false);
 assert.equal(p.releases,1);assert.equal(p.returns,0);
 assert.ok(!p.care.locked&&p.care.pending);assert.equal(p.dest,clinicStop);
 p.care.hud(12);assert.match(p.hud.textContent,/12 m/);p.hud.onclick();
 assert.equal(p.dest,clinicStop);
 p.s.room={};assert.equal(p.arrive(),false);p.s.room=null;assert.ok(p.arrive());
 finishVisit(p);assert.equal(p.care.pending,false);assert.equal(p.s.injured,false);
 assert.equal(p.game.step,8);assert.equal(p.dest,null);assert.equal(p.game.comfort,90);
 assert.equal(p.save.roadEvent,undefined)
});

test('repeat collisions retain the original clinic visit and charge only once',()=>{
 const p=setup({comfort:7});
 p.care.impact({kind:'fall',mode:'bike',severity:'minor',driver:false,fault:true,defer:true});
 p.care.present();p.click('careWalk');assert.equal(p.game.comfort,0);
 for(const severity of ['none','minor']){
  assert.ok(p.care.impact({mode:'walk',severity,fault:false,driver:true}));
  assert.match(p.spoken.at(-1),/didn’t see/);
  p.click('careResolve');p.click('careWalk');assert.ok(p.care.pending);assert.equal(p.dest,clinicStop)
 }
 assert.equal(p.charges,1);assert.equal(p.releases,3);assert.ok(p.arrive());finishVisit(p);
 assert.equal(p.game.comfort,7);assert.equal(p.game.roadIncidents,3)
});

test('no injury resolves with no clinic visit or comfort penalty',()=>{
 for(const kind of ['parked','car','fall']){
  const p=setup();p.care.impact({mode:'bike',severity:'none',kind,driver:kind==='car'});
  assert.equal(p.s.injured,false);
  if(kind==='car')p.click('careResolve');
  assert.deepEqual(p.care.actions,['careWalk']);p.click('careWalk');
  assert.ok(!p.care.pending&&!p.care.locked);assert.equal(p.releases,1);
  assert.equal(p.charges,0);assert.equal(p.dest,null);assert.equal(p.game.comfort,90)
 }
});

test('an interrupted roadside camera resumes the interaction',()=>{
 const p=setup();p.care.impact({kind:'parked',severity:'minor',defer:true});
 p.care.cancelAnimation();assert.ok(p.care.update());p.click('careWalk');
 assert.ok(!p.care.locked&&p.s.injured);assert.equal(p.releases,1)
});

test('the escort requires arrival and check-in and preserves the current chapter',()=>{
 for(const kind of ['fall','parked','car']){
  const p=setup();p.care.impact({mode:'bike',severity:'minor',kind,driver:kind==='car'});
  if(kind==='car')p.click('careResolve');
  p.click('careEscort');assert.equal(p.trip,'clinic');assert.equal(p.releases,1);
  assert.equal(p.returns,0);assert.equal(p.game.step,8);assert.deepEqual([p.s.x,p.s.z],[0,0]);
  assert.equal(p.game.comfort,78);assert.ok(p.care.pending);assert.equal(p.care.perform(),false);
  const arrive=p.completeTrip;arrive();arrive();assert.equal(p.arrival,clinicStop);
  assert.equal(p.game.roadEvent.visitStage,'reception');finishVisit(p);
  assert.equal(p.game.comfort,90);assert.equal(p.care.pending,false);
  assert.equal(p.releases,1);assert.equal(p.game.step,8)
 }
});

test('severe crash requires emergency help, discharge and clinic follow-up after reload',()=>{
 for(const language of [0,1,2]){
  const p=setup(undefined,language);p.care.impact({mode:'scooter',severity:'severe',driver:true});
  assert.deepEqual(p.care.actions,['requestHelp']);p.click('requestHelp');
  assert.equal(p.trip,'ed');assert.equal(p.releases,0);
  const q=setup(p.save,language);q.care.update();q.completeTrip();finishVisit(q,'ed');
  assert.equal(q.returns,1);assert.equal(q.releases,1);assert.equal(q.game.comfort,78);
  q.care.impact({severity:'none',kind:'parked'});q.click('careWalk');
  assert.equal(q.game.roadEvent.severity,'severe');assert.equal(q.dest,clinicStop);
  assert.ok(q.arrive());finishVisit(q);assert.equal(q.game.comfort,90);assert.equal(q.care.pending,false)
 }
});

test('legacy saves without incident details can finish care and sample play stays separate',()=>{
 const p=setup({clinicStage:'help',comfort:12,visitCost:12});
 assert.ok(p.care.update());p.click('requestHelp');p.completeTrip();finishVisit(p,'ed');
 assert.ok(p.arrive());finishVisit(p);assert.equal(p.game.comfort,24);
 const q=setup({clinicStage:'followup',comfort:9,visitCost:11});
 assert.equal(q.care.update(),false);assert.equal(q.dest,clinicStop);assert.ok(q.arrive());
 finishVisit(q);assert.equal(q.game.comfort,20);
 q.life.sample=true;assert.equal(q.care.impact(),false);
 q.life.sample=false;q.life.active=false;assert.equal(q.care.impact(),false)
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
 assert.deepEqual(care.actions,[]);
 for(let i=0;i<12;i++)safety.animate(.1);
 assert.ok(car.openDoor.angle>.5);
 assert.ok(safety.actor);
 assert.equal(s.incident.fall,1);
 for(let i=0;i<30;i++)safety.animate(.1);
 assert.equal(safety.animating,false);
 assert.match(p.spoken.at(-1),/That scared me/);
 p.click('careResolve');
 p.click('careWalk');
 assert.equal(s.incident,null);
 assert.equal(car.openDoor,undefined);
 assert.equal(p.dest,clinicStop);
 assert.equal(p.releases,1);
 assert.ok(p.arrive());
 finishVisit(p);
 assert.equal(p.game.comfort,90);
 assert.equal(p.game.safetyCount,1)
});
