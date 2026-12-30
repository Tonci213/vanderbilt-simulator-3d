// Run with node --test test-rec-activities.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {recRound,recBall} from './public/recActivities.js';

for(const [id,total,charge] of [['basketball',5,1.23],['gym',6,1.63]]){
 test(id+' requires an accurately timed release for each point',()=>{
  const r=recRound(id);
  assert.equal(r.release(),false);
  for(let i=0;i<total;i++){
   assert.equal(r.press(),true);
   assert.equal(r.press(),false);
   r.update(r.target*charge);
   assert.equal(r.release(),true);
   assert.equal(r.release(),false);
   assert.equal(r.press(),false);
   if(id==='basketball'){
    r.update(1.08);
    const [x,y,z]=recBall(r);
    assert.ok(Math.hypot(x,y-3.05,z+4.5)<1e-5)
   }
   r.update(2);
   assert.equal(r.count,i+1);
   assert.equal(r.score,i+1)
  }
  assert.equal(r.phase,'done');
  assert.equal(r.press(),false);
  r.update(2);assert.equal(r.score,total)
 });
 test(id+' penalizes short taps and overcharging, including a lost release',()=>{
  const r=recRound(id);
  for(const dt of [.05,2]){
   r.press();r.update(dt);
   if(dt<1)r.release();
   assert.equal(r.phase,'motion');
   if(id==='basketball'){
    r.update(1.08);
    const [x,,z]=recBall(r);
    assert.ok(Math.hypot(x,z+4.5)>.36)
   }
   r.update(2);
   assert.equal(r.message,dt<1?'short':'long');
   assert.equal(r.score,0);
  }
  assert.equal(r.count,2)
 })
}
test('freestyle requires alternating strokes and rewards a steady rhythm',()=>{
 const r=recRound('swim');
 assert.equal(r.press(1),false);
 assert.equal(r.press(0),true);
 assert.equal(r.press(1),false);
 r.update(.42);
 assert.equal(r.press(0),false);
 assert.equal(r.press(1),true);
 assert.equal(r.score,2);
 r.update(.55);r.press(0);assert.equal(r.score,4);
 r.update(1.6);r.press(1);assert.equal(r.score,5);
 for(let i=0;i<20&&r.phase==='ready';i++){
  r.update(.64);
  assert.equal(r.press(i%2),true)
 }
 assert.equal(r.phase,'glide');
 assert.equal(r.press(1),false);
 r.update(1);
 assert.equal(r.phase,'done');
 assert.equal(r.progress,25)
});
