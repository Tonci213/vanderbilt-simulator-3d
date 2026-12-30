import assert from 'node:assert/strict';
import {building,portal,doorNear} from './public/doors.js';
import {canAdvance,collides,toLocal,localToWorld} from './public/geography.js';
import {stairHeight,flights} from './public/terrain.js';
import {approaching} from './public/entryMotion.js';

const college=building('rothschild'),gate=portal(college);
assert(Math.hypot(gate.x-college.front[0],gate.z-college.front[1])<1.5);
// The turn by the courtyard wall used to trigger admission from the side.
const [x,z]=localToWorld(college,3,14);
assert(!collides(x,z,.48));
assert(!doorNear({x,z,mode:'walk',y:0}));
for(const id of ['rothschild','studio','science']){
 const p=building(id),q=portal(p);
 assert(!collides(q.x,q.z,.48),id);
 if(id!=='rothschild'){
  const f=flights.find(t=>t.id===id);
  assert.equal(stairHeight(q.x,q.z),f.rise);
  const [u]=toLocal(p,q.x,q.z);
  // Model coordinates for the glass doors and the four-door bank.
  const error=Math.abs(u-(id==='studio'?1.47:-3.71)*p.w/p.modelW);
  assert(error<(id==='studio'?2.4:.05),id+' landing near the door');
  assert(Math.abs(u-toLocal(p,f.x,f.z)[0])<=f.half-.6,id+' landing clearance')
 }
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
 const player={x:q.x-5.25*dx,z:q.z-5.25*dz,y:0,mode:'walk',yaw:p.yaw};
 for(let i=0;i<52;i++){
  const a=player.x+dx*.1,b=player.z+dz*.1;
  assert(canAdvance(player,a,b,.48),id+' clear approach');
  player.x=a;player.z=b;
  if(i===39)assert.equal(approaching(player,1)?.id,id)
 }
}
console.log('Courtyard entry, two offset stair landings and walk-up access passed.');
