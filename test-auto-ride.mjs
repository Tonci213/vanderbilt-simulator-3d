// Exercise Student Life's actual on-foot → shuttle → on-foot controller,
// without pressing E, opening a route dialog or requiring a browser.
import assert from 'node:assert/strict';
import {vandyStops} from './public/rideRoute.js';
import {createTransport,sidewalk} from './public/transport.js';
import {waitingAt,chairs} from './public/shuttleBoard.js';
import {nextStop,busPoint,driveAt,driveMark} from './public/service.js';
import {cameraState,liteWindow} from './public/transitScene.js';
import {defaultLook} from './public/looks.js';
const noop=()=>{},e={};
const buttons=Array.from({length:3},(_,i)=>({dataset:{seat:String(i)},setAttribute(k,v){this[k]=v}}));
globalThis.document={getElementById:id=>e[id]||={hidden:true,dataset:{},classList:{add:noop,remove:noop},querySelectorAll:()=>buttons}};
function simulate(st,seat){
 const [x,z]=sidewalk(st);
 const s={x,z,y:0,face:0,speed:0,mode:'walk',avatar:{...defaultLook,bag:true},climate:{season:'fall'}};
 const sounds=[];
 const tr=createTransport({s,tr:a=>a,show:()=>assert.fail('no tap dialog expected'),notice:noop,boarded:noop,mission:noop,finish:noop,fx:k=>sounds.push(k)});
 const delta=1/30;
 const run=test=>{
  for(let i=0;i<9000;i++){
   tr.tick(delta);
   tr.paint();
   if(test())return
  }
  assert.fail(st.name+' timed out')
 };
 assert(waitingAt(s,st));
 assert(waitingAt({...s,x:st.x,z:st.z},st));
 for(const patch of [{mode:'bike'},{mode:'cart'},{drone:{}},{belowBridge:true},{entry:{}},{room:{}},{y:.2}]){
  assert(!waitingAt({...s,...patch},st))
 }
 const [otherX,,otherZ]=busPoint(driveAt(driveMark(st)),[-1.2,0,-1]);
 assert(!waitingAt({...s,x:otherX,z:otherZ},st));
 const med=tr.fleet.find(b=>b.kind==='vumc');
 assert(med);
 for(let i=0;i<100;i++){
  s.speed=3.9;
  tr.tick(delta);assert(!s.onBus);
  assert(!med.door&&!med.stop)
 }
 s.speed=0;
 run(()=>s.onBus);
 const r=s.onBus;
 assert.equal(r.bus.kind,'vandy');
 assert.equal(r.bus.stop,st);
 assert.equal(r.destination,nextStop(st));
 assert(r.bus.door>=.98);
 const initial=cameraState(s);
 assert(Math.hypot(initial.x-x,initial.z-z)<.001,'the start of boarding must not teleport');
 assert(e.aboard.innerHTML.includes('data-seat'));
 if(seat===1)buttons[1].onclick();
 if(seat===2)tr.key('Digit3');
 assert.equal(r.seat,seat);
 const phases=new Set();
 const samples=[];
 let prev=initial;
 run(()=>{
  if(!r.pose)return true;
  assert.equal(r.bus.stop,st);assert.equal(r.bus.speed,0);
  const c=cameraState(s),lite=cameraState(s,true);
  assert(Number.isFinite(c.boardCamera.yaw+c.boardCamera.pitch));
  assert(Number.isFinite(lite.x+lite.z+lite.y));
  assert.equal(c.avatar.bag,true);
  assert(Math.hypot(c.x-prev.x,c.y-prev.y,c.z-prev.z)<.1,'discontinuous on foot');
  prev=c;
  phases.add(r.pose.phase);samples.push(r.pose.y);
  if(c.busTap?.tap>.58)assert.equal(r.bus.light,'green');
  if(r.pose.sit>.92)assert(Math.abs(r.pose.x-chairs[seat][0])<.001);
 });
 assert.deepEqual([...phases],['walk','tap','stairs','aisle','seat']);
 assert.deepEqual(sounds,['tap']);
 for(const h of [.31,.512,.724])assert(samples.includes(h));
 assert(r.progress===1&&!r.pose&&cameraState(s).first);
 assert.equal(r.bus.light,'yellow');
 e.tripView.onclick();assert(r.exterior);e.tripView.onclick();
 e.tripSpeed.onclick();assert(r.fast);
 run(()=>r.arrived);
 assert.equal(r.bus.stop,nextStop(st));
 e.tripStop.onclick();
 assert(r.exiting);
 const bus=r.bus,drop=bus.stop;
 let exitedSteps=false;
 run(()=>{
  if(!s.onBus)return true;
  const lite=cameraState(s,true);
  if(lite.boardCamera){
   // Once the avatar steps outside, the seated window must disappear.
   liteWindow({save:()=>assert.fail('bus frame over the curb')},640,360,lite.onBus);
   if(r.pose.phase==='walk')exitedSteps=true;
  }
  return false
 });
 assert(exitedSteps);
 assert.deepEqual([s.x,s.z],sidewalk(drop));
 assert.equal(s.mode,'walk');
 assert.deepEqual(sounds,['tap']);
 for(let i=0;i<480;i++){
  tr.tick(delta);assert(!s.onBus,'no immediate reboarding')
 }
 assert(bus.stop!==drop,'bus must leave the curb');
}
vandyStops.forEach((st,i)=>simulate(st,i%3));
console.log('Nine automatic pickups, three seat choices, card contact, visible steps and aisle path, manual alighting, release and reboarding guard verified.');
