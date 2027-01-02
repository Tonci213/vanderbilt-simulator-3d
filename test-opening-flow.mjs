import test from 'node:test';
import assert from 'node:assert/strict';
import {officeLocked,restUntilOpening,studentClock,travelAdvice} from './public/missionState.js';
import {newStroke,advanceStroke,warnSurface} from './public/skateboardLocomotion.js';
import {drainTime} from './public/energy.js';
import {startEntry,sampleEntry} from './public/entryMotion.js';
import {overPixel} from './public/pixelBlend.js';
import {createThreshold} from './public/threshold.js';
import {makeRider} from './public/riders.js';

test('holding forward at cruise locks both ankles for ten seconds at 30 and 120 FPS',()=>{
 for(const fps of [30,120]){
  const rider=makeRider('skate'),stroke=newStroke(),group=rider.group;
  const feet=['Lead ankle','Push ankle'].map(label=>group.getObjectByName(label));
  let last,starts=0,previous=0;
  for(let i=0;i<10*fps;i++){
   const phase=advanceStroke(stroke,1/fps,4,true);
   if(phase&&!previous)starts++;
   previous=phase;
   rider.update(i/fps,4,Math.sin(i/fps),{}, {skatePhase:phase});
   group.updateMatrixWorld(true);
   const points=feet.flatMap(foot=>Array.from(foot.matrixWorld.elements.slice(12,15)));
   if(i>=fps&&last)for(let axis=0;axis<6;axis++)assert(Math.abs(points[axis]-last[axis])<.002);
   if(i>=fps)last??=points;
  }
  assert.equal(starts,1);
  advanceStroke(stroke,1/fps,4,false);
  assert(advanceStroke(stroke,1/fps,4,true)>0);
 }
});
test('curb noise never rearms a warning until the board stays on pavement',()=>{
 const m={};
 assert(!warnSurface(m,true,0));assert(!warnSurface(m,true,150));
 assert(warnSurface(m,true,325));assert(!warnSurface(m,true,6000));
 assert(!warnSurface(m,false,6100));assert(!warnSurface(m,true,6350));
 assert(!warnSurface(m,false,6400));assert(!warnSurface(m,false,7400));
 assert(!warnSurface(m,true,7510));assert(warnSurface(m,true,7830));
});
test('after-hours card rejection keeps the doors shut; a morning approach opens them',()=>{
 for(const hour of [0.13,8]){
  const closed=officeLocked('kirkland',hour);
  const q={id:'kirkland',name:'Kirkland Hall',x:0,z:0,p:{yaw:0},afterHours:closed};
  const e=startEntry({x:0,z:2},q,{},[]);
  assert.equal(e.state,'APPROACH');assert.equal(sampleEntry(e,1).state,'TAP_CARD');
  sampleEntry(e,2.4);assert.equal(e.state,closed?'AFTER_HOURS_LOCKED':'ENTERING');
  assert.equal(e.open>0,!closed);
 }
 assert(!officeLocked('zerfoss',0.13));
});
test('only outdoor sub-zero time drains cold energy and resting reconciles daylight saving',()=>{
 const g={profile:{},values:[78,0,0,.65],comfort:80,meal:80};
 for(const cold of [false,true,false,true])drainTime(g,30,true,cold);
 assert.equal(g.values[0],77);assert.equal(g.values[3],.65);
 assert.match(travelAdvice(g,{degrees:-3},en=>en),/freezing/);
 for(const date of [Date.UTC(2027,0,2,6,8),Date.UTC(2027,2,14,6,8),Date.UTC(2027,10,7,5,8)]){
  const game={};restUntilOpening(game,date);assert.equal(studentClock(game,date).hour,8);
 }
});
test('doorway alpha retains live pavement through highlights and no duplicate treads cover the outside',()=>{
 assert.equal(overPixel(0x00112233,0),0);
 assert.equal(overPixel(0x80112233,0),0x80112233);
 assert.equal(overPixel(0x00112233,0xff8899aa),0xff8899aa);
 assert.equal(overPixel(0x807f7f7f,0xff000000),0xff404040);
 for(const id of ['buttrick','kirkland']){
  const d=createThreshold(id,id,{period:'night'},true,{stairs:[.3,1,2],heights:Array(181).fill(3),len:5.8});
  assert(!d.group.getObjectByName('Landing'));assert(!d.group.getObjectByName('Lantern glow'));
  d.dispose();
 }
});
