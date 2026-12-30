import assert from 'node:assert/strict';
import {test} from 'node:test';
import {carContact,hazardAhead,streetActor} from '../public/impact.js';
import {createRideSafety} from '../public/rideSafety.js';
import {simulateTraffic,roadImpact} from '../public/traffic.js';
import {encounter,walkReaction} from '../public/bikeSafety.js';
import {createCrosswalk} from '../public/crosswalk.js';
const car={x:0,z:0,speed:0,yaw:0,vx:0,vz:-1};
const student={x:0,z:3.5,mode:'bike',speed:7.4,y:0,yaw:0,face:0};
function fixture(mode='bike'){
 const s={...student,speed:0,mode,climate:{weather:'clear'}};
 let t=0;
 const state={},life={active:true,sample:false,state:()=>state,saveGame(){}};
 const button={firstElementChild:{},lastElementChild:{},setAttribute(){},classList:{toggle(){}}};
 const nodes={'#rideMonitor':button,'#incidentBanner':{},'#world':{focus(){}}};
 const safety=createRideSafety({s,life,tr:a=>a,$:id=>nodes[id],time:()=>t,enabled:()=>true,notice(){},care:{locked:false}});
 function hold(duration,throttle=1,crowd=[]){
  for(let k=0;k<Math.round(duration/.02);k++){
   t+=.02;
   s.speed=safety.velocity(mode==='bike'?7.4:5.5,.02,crowd,throttle)*Math.abs(throttle);
   safety.afterStep(.02,0)
  }
  safety.hud()
 }
 return {s,safety,hold,state,life,button}
}
test('hazard predicts contact, ignores receding traffic and empty parking spaces',()=>{
 const s={...student,z:8};
 assert.ok(hazardAhead(s,0,-1,[car]));
 assert.equal(hazardAhead(s,0,1,[car]),false);
 assert.equal(hazardAhead(s,0,-1,[{...car,speed:10}]),false);
 assert.equal(hazardAhead(s,0,-1,[{...car,occupied:false}]),false)
});
test('bike from behind, scooter from side, walk away and no phantom level contact',()=>{
 const hit=carContact(student,0,3.38,car);
 assert.equal(hit.severity,'severe');assert.equal(hit.fault,true);assert.equal(hit.driver,true);
 const side=carContact({...student,x:1.92,z:0,mode:'scooter',speed:4},1.81,0,car);
 assert.equal(side.severity,'minor');
 assert.equal(carContact(student,0,3.6,car),undefined);
 assert.equal(carContact(student,0,3.4,{...car,occupied:false}),undefined);
 assert.equal(carContact(student,0,3.4,{...car,lot:0,occupied:true}).driver,false);
 for(const flag of ['room','entry','liftRide','onBus','incident','drone'])assert.ok(!streetActor({...student,[flag]:true}));
 assert.equal(roadImpact({...student,room:{}},0,3.36,[car]),undefined);
 assert.equal(roadImpact(student,0,3.36,[car],true).fault,false)
});
test('moving car contacts a stationary walker without assigning fault',()=>{
 const s={...student,z:-2.7,mode:'walk',speed:0};
 const event=carContact(s,s.x,s.z,{...car,speed:6},{x:0,z:.15});
 assert.equal(event.fault,false);assert.equal(event.severity,'severe');
 assert.equal(carContact(s,s.x,s.z,{...car,speed:6},{x:0,z:-.15}),undefined)
});
for(const kind of ['bike','scooter'])test(kind+' gives time to brake, logs once, then caps sustained speed',()=>{
 const {state,button,safety,hold,s}=fixture(kind);
 hold(1.42);assert.equal(state.safetyCount,undefined);assert.match(button.firstElementChild.textContent,/Slow down/);
 safety.toggle();hold(2);assert.equal(state.safetyCount,undefined);
 safety.toggle();hold(5);assert.equal(state.safetyCount,1);
 assert.equal(state.safetyLog[0].key,'speed');assert.ok(s.speed<5);
 hold(5);assert.equal(state.safetyCount,1);
});
test('half throttle stays proportional and sample mode does not log',()=>{
 const {s,life,state,hold}=fixture();hold(3,.5);assert.equal(s.speed,3.7);assert.equal(state.safetyCount,undefined);
 life.sample=true;hold(4);assert.equal(state.safetyLog,undefined)
});
test('outdoor crowd, room reader, departing friend and host react to a direct shove only once',()=>{
 for(const p of [{},{reader:true},{departing:true},{host:true}]){
  const s={...student,mode:'walk',x:2,z:3,speed:7,room:p.reader?{}:null};
  const person={...p,x:2,z:2.21,name:'Eli'};
  assert.equal(encounter(s,2,2.958,[person]),person);
  assert.equal(encounter(s,2,3.05,[person]),null);
  let incidents=0;
  const opts={s,person,tr:a=>a,now:1,show(){},btn:x=>x,title:x=>x,onBump:()=>++incidents};
  assert.ok(walkReaction(opts));assert.equal(walkReaction({...opts,now:1.4}),false);assert.equal(incidents,1)
 }
});
test('curb only records a fresh second attempt while the same signal is red',()=>{
 let t=2,n=0;const s={mode:'walk',x:366.6,z:31.6,y:0,yaw:1.67,belowBridge:true};
 const cw=createCrosswalk({s,tr:a=>a,notice(){},now:()=>t,unsafe:()=>n++});
 for(let k=0;k<90;k++){t+=.02;assert.equal(cw.allow(366.68,31.61),false)}
 assert.equal(n,0);
 t+=1;cw.allow(366.68,31.61);assert.equal(n,1);
 t+=1;cw.allow(366.68,31.61);assert.equal(n,1);cw.reset()
});
test('physics tick catches a late incoming vehicle without moving the student',()=>{
 const model=simulateTraffic(true),c=model.cars.find(c=>c.x>0&&c.x<350&&c.z>0&&c.z<360);
 const s={...student,mode:'walk',speed:0,x:c.x+c.vx*2.82,z:c.z+c.vz*2.82,safetyEnabled:true};
 model.tick(s,[],2);
 assert.equal(model.incoming?.car,c);assert.equal(model.incoming.fault,false);assert.equal(c.speed,0)
});
