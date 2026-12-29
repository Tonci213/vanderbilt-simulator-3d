import assert from 'node:assert/strict';
import {portal,buildings} from './public/doors.js';
import {sampleEntry,startExit,exteriorFrame} from './public/entryMotion.js';
import {floorOf} from './public/bridge.js';
import {eyeFloor} from './public/terrain.js';
import {collides} from './public/geography.js';
import {followDistance} from './public/meeting.js';

let frames=0,peak=0,stairs=0;
for(const p of buildings){
 const q=portal(p);
 for(const portrait of [false,true]){
  const s={mode:'walk',room:{outside:[...p.spawn,p.yaw]},x:portrait?.83:-.49,z:9.01,yaw:Math.PI,
    pitch:-.115,climate:{season:'winter',weather:portrait?'snow':'rain',period:portrait?'night':'day'}};
  const e=startExit(s,q,[]);
  let last,swaps=0,descents=0;
  if(q.id==='alumni'){
   assert(e.firstStep>3,'Alumni must cross the terrace before the stairs');
   assert.equal(e.stairs.length,6)
  }
  if(q.id==='kirkland')assert.equal(e.stairs.length,13);
  if(e.stairs.length)assert(e.len-e.lastStep>1.8,q.id+' needs a clear landing');
  for(let i=0;i<=Math.ceil(60*e.duration);i++){
   sampleEntry(e,i/60,portrait);
   const view=exteriorFrame(s,e);
   const {camera:c,state}=view;
   assert.equal(state.climate,s.climate);
   assert.equal(state.room,null);
   assert.equal(state.entry,null);
   assert(!collides(c.x,c.z,.16),q.id+' camera in wall');
   assert(c.y>floorOf(c)+.6,q.id+' camera inside steps');
   assert(!collides(state.x,state.z,.42),q.id+' obstructed landing');
   if(e.phase==='descend'){
    // The top and the shoes both fit inside even the narrowest lens.
    const depth=e.actor.z-e.camera.z;
    for(const h of [0,1.83]){
     const angle=Math.atan2(e.actor.y+h-e.camera.y,depth);
     assert(Math.abs(angle-e.camera.pitch)<.55,q.id+' stair framing '+angle)
    }
    assert(Math.abs(e.actor.y+e.heights[0]-floorOf(state))<.001,q.id+' feet missing stair');
    assert(state.speed>0&&state.speed<1.4,q.id+' running down steps')
   }
   if(last){
    if(floorOf(last.state)-floorOf(state)>.045){
     assert.equal(e.phase,'descend',q.id+' missing descent');
     descents++
    }
    if(last.outside!==view.outside)swaps++;
    const d=Math.abs(last.camera.y-c.y);
    peak=Math.max(peak,d);
    assert(d<.08,q.id+' camera jumping '+d);
    assert.equal(last.camera.yaw,c.yaw);
    assert(Math.abs(last.camera.pitch-c.pitch)<.04,q.id+' pitch jump');
   }
   last=view;frames++;
  }
  assert.equal(swaps,1);
  assert.equal(descents,e.stairs.length,q.id+' skipped treads');
  if(!portrait)stairs+=descents;
  assert.equal(e.open,0);
  const {camera:c,state}=last,back=followDistance(state);
  assert.equal(state.first,false);
  assert.equal(state.speed,0);
  assert(Math.hypot(state.x-e.goal.x,state.z-e.goal.z)<.0001);
  const delta=Math.hypot(c.x-state.x+back*Math.sin(state.yaw),c.z-state.z-back*Math.cos(state.yaw),
    c.y-eyeFloor(state,floorOf(state))-1.8+Math.sin(state.pitch)*back,c.pitch-state.pitch,c.yaw-state.yaw);
  assert(delta<.0001,q.id+' end pose discontinuity '+delta);
 }
}
console.log(stairs+' visible tread descents verified per orientation.');
console.log('Exit continuity verified across '+buildings.length+' doors and '+frames+' frames. Peak vertical camera change at 60 fps '+peak.toFixed(3)+' m.');
