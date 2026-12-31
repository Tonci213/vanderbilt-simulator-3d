import assert from 'node:assert/strict';
import {createCrosswalk,crossingWindow} from './public/crosswalk.js';
import {stripes} from './public/pavements.js';
import {simulateTraffic,trafficRule,shuttleRoom,crosswalkTraffic} from './public/traffic.js';
import {floorOf} from './public/bridge.js';
import {bridgeXY} from './public/peabodyFrame.js';
import {canAdvance} from './public/geography.js';
const nodes=new Map();
function element(name){
 if(!nodes.has(name))nodes.set(name,{dataset:{},textContent:'',append(){},querySelector:element});
 return nodes.get(name)
}
globalThis.document={getElementById:element,createElement:element};
const panel=element('section');
const wait=()=>panel.dataset.phase==='wait';
const text=()=>[element('strong'),element('p'),element('small'),element('button')].map(e=>e.textContent).join(' ');
function scenario(i,{reverse=false,lang=0,time=0}={}){
 const [p,q]=reverse?[...stripes[i]].reverse():stripes[i];
 const length=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/length,uz=(q[1]-p[1])/length;
 const zone={x:p[0],z:p[1],ux,uz,length};
 const coords=d=>({x:p[0]+ux*d,z:p[1]+uz*d});
 const s={...coords(-.7),mode:'walk',yaw:Math.atan2(ux,-uz),y:0,climate:{}};
 let enabled=true;
 const notices=[];
 const coach=createCrosswalk({s,tr:(...x)=>x[lang],now:()=>time,notice:value=>notices.push(value),active:()=>enabled});
 function step(dt=0){
  time+=dt;coach.update();
  if(!panel.hidden)assert.doesNotMatch(text(),/undefined|NaN/)
 }
 const attempt=d=>{const {x,z}=coords(d);return coach.allow(x,z)};
 const move=d=>{
  const {x,z}=coords(d);
  assert(coach.allow(x,z)&&canAdvance(s,x,z,.42),'cannot cross at '+d);
  s.x=x;s.z=z;step(.05)
 };
 function check(){
  for(const side of [-1,1,-1]){
   assert(coach.key('KeyZ'));step(.4);
   const view=coach.view();assert(view.first);
   assert.equal(Math.sign(Math.sin(view.yaw-s.yaw)),side);
   assert(!attempt(.1),'must remain on curb until last scan');
   step(.51)
  }
 }
 return {s,zone,coords,step,attempt,move,check,notices,coach,t:()=>time,disable(){enabled=false;step()}}
}
for(const [signal,stop,go] of [['avenue',1,23],['edgehill',27,0]]){
 assert(!crossingWindow({signal,length:20},stop).walk);
 assert(crossingWindow({signal,length:20},go).walk)
}
for(const lang of [0,1,2]){
 const q=scenario(93,{lang});
 q.step();assert(!panel.hidden&&wait());assert.equal(element('span').textContent,'20 s');
 assert(!q.attempt(0));assert(q.attempt(-1));
 assert(!q.coach.key('KeyH'));
 for(let sec=19;sec>=1;sec--){q.step(1);assert(wait()&&!q.attempt(0));assert.equal(element('span').textContent,sec+' s')}
 q.step(1);assert(!wait());q.move(.2);
 q.step(16);assert(!wait(),'clearance must continue after a signal change');
 for(let i=.4;i<q.zone.length+.3;i+=.2)q.move(i);
 assert.equal(q.notices.length,1);assert(panel.hidden);q.coach.reset()
}
const corner=scenario(94,{reverse:true,time:26});
corner.step();assert(wait());corner.coach.key('KeyZ');corner.step(2);assert(wait());
corner.step(12);assert(!wait());assert(corner.attempt(.1),'walk on white without a button');corner.coach.reset();
const away=scenario(42);
for(const patch of [{room:{}},{onBus:{}},{drone:{}},{entry:{}},{liftRide:{}},{meeting:{}},{mode:'bike'},{mode:'cart'}]){
 const old={...away.s};Object.assign(away.s,patch);away.step();assert(away.attempt(.2));assert(panel.hidden);
 for(const k of Object.keys(patch))delete away.s[k];Object.assign(away.s,old)
}
away.step();away.coach.key('KeyZ');away.step(1);assert(!wait());
[away.s.x,away.s.z]=bridgeXY(0,0);assert(floorOf(away.s)>1);away.step();assert(panel.hidden);
away.disable();assert(away.attempt(1));
// Test real moving vehicles on the campus streets, starting 19 m from
// the stripes, one on either side. They stop for the player and resume.
for(const reverse of [false,true]){
 const q=scenario(42,{reverse}),sim=simulateTraffic(true),zone=q.zone;
 const cars=[];
 for(const route of new Set(sim.cars.map(c=>c.route))){
  if(route.name!=='25th Ave S')continue;
  const c=sim.cars.find(v=>v.route===route);
  for(let i=0;i<route.total;i+=.15){
   const [x,z]=route.point(i),dx=x-zone.x,dz=z-zone.z;
   const along=dx*zone.ux+dz*zone.uz;
   if(along<1||along>zone.length-1||Math.abs(dz*zone.ux-dx*zone.uz)>.12)continue;
   c.d=i-19;c.speed=7;route.place(c);cars.push(c);break
  }
 }
 assert.equal(cars.length,2);
 sim.cars.splice(0,sim.cars.length,...cars);
 sim.tick(q.s,[],0);q.step();q.coach.key('KeyZ');
 for(const v of cars)assert.equal(trafficRule(v.x,v.z,v.yaw,[],v.speed).reason,'walker');
 assert(shuttleRoom({...cars[0]},q.s)<18);
 for(let i=1;i<=120;i++){sim.tick(q.s,[],i/30);q.step(1/30)}
 assert.equal(crosswalkTraffic(zone).waiting,2);
 for(const v of cars)assert(v.speed<.01&&v.reason==='walker'&&v.brake);
 assert(!wait());q.check();
 for(let i=.1;i<zone.length+.3;i+=.2){
  q.move(i);sim.tick(q.s,[],q.t());assert(!sim.blocked(q.s.x,q.s.z,.42))
 }
 assert.equal(q.notices.length,1);
 for(let i=0;i<50;i++)sim.tick(q.s,[],q.t()+i/30);
 assert(cars.every(c=>c.speed>2));
 q.coach.reset()
}
console.log('Passed 3 languages, WALK timing, curb gate, camera checks, late crossing, bridge and indoor exceptions, car and shuttle yielding, restart in both directions.');

// Playing the main story near Old Gym exposes a 20-second signal even
// before facing the stripes. A held red entry is warned, logged once,
// and receives no right-of-way reservation.
{
 const p=stripes[115][0],q=stripes[115][1],length=Math.hypot(q[0]-p[0],q[1]-p[1]);
 const ux=(q[0]-p[0])/length,uz=(q[1]-p[1])/length;
 const s={x:p[0]-.2*ux,z:p[1]-.2*uz,yaw:Math.atan2(ux,-uz),mode:'walk',y:0};
 let now=2,violations=0;
 const coach=createCrosswalk({s,tr:en=>en,now:()=>now,notice(){},student:()=>true,unsafe:()=>violations++});
 coach.update();assert.equal(element('aside').dataset.lamp,'green');
 for(let i=0;i<8;i++){now+=.1;assert.equal(coach.allow(...p,.1),false)}
 coach.rest();for(let i=0;i<8;i++){now+=.1;assert.equal(coach.allow(...p,.1),false)}
 now+=.1;assert.equal(coach.allow(...p,.1),true);assert(s.againstSignal);assert(!coach.protected);assert.equal(violations,1);
 coach.reset();assert(!s.againstSignal);
 now=25;coach.update();assert.equal(element('aside').dataset.lamp,'red');now+=.05;coach.update();assert(coach.allow(...p,.02));assert(coach.protected);coach.reset()
}
