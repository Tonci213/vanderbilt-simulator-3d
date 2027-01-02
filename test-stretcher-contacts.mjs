import assert from 'node:assert/strict';
import {Vector3} from './public/three.module.min.js';
import {createPracticeCast} from './public/practiceCast.js';
import {rescuePose} from './public/rescueTeam.js';
import {scoopEnd,cotEnd,gripWidth,supportPose} from './public/transferMotion.js';
const v=(x,y,z)=>new Vector3(x,y,z);
const yaw=.79,c=Math.cos(yaw),s=Math.sin(yaw);
const van={x:16,z:-9,yaw};
const location=(x,z)=>({x:van.x+c*x-s*z,z:van.z+s*x+c*z});
const patient=location(3.4,.8),rear=location(0,3.7),inside=location(0,2.2);
const onFrame=(p,q)=>v((q.x-p.body.x)*c+(q.z-p.body.z)*s,0,-(q.x-p.body.x)*s+(q.z-p.body.z)*c);
let maxError=0,palms=0;
for(const detail of [false,true]){
 const cast=createPracticeCast(detail);
 for(let tick=0;tick<=400;tick++){
  const f=tick/400,p=rescuePose(2,f,patient,rear,inside,van,patient,patient);
  p.interior=true;cast.update(p,32*f);cast.group.updateMatrixWorld(true);
  const m=p.motion,deck=onFrame(p,p.cot),scoop=supportPose(p,deck);
  if(m.cross>0&&m.cross<1){assert.equal(m.scoopBelt,1);assert(scoop.y>p.lift+.077)}
  if(m.roll>0){assert.equal(m.cotBelt,1);assert.equal(m.raise,1)}
  if(m.lift===0){assert.deepEqual(p.body,patient);assert.equal(p.hPatient,.12)}
  if(f<.112||f>.998||m.buckle>0||m.cotBuckle>0||(f>.66&&f<.799))continue;
  const onCot=f>=.799;
  for(const [i,role] of ['Head-end responder','Foot-end responder'].entries()){
   const actor=cast.group.getObjectByName(role),end=i?1:-1;
   for(const [side,hand] of [[-1,'Left wrist'],[1,'Right wrist']]){
    const palm=cast.group.worldToLocal(actor.getObjectByName(hand).localToWorld(v(-side*.024,-.071,-.006)));
    const target=v((onCot?deck.x:scoop.x)+end*side*(gripWidth+(onCot?0:scoop.open)),onCot?p.lift-.01:scoop.y+.058,(onCot?deck.z:scoop.z)+end*(onCot?cotEnd:scoopEnd));
    const error=palm.distanceTo(target);maxError=Math.max(error,maxError);palms++;
    assert(error<.01,`${role} ${hand} misses the grip by ${error} metres at ${f}`);
   }
  }
 }
}
console.log(palms,'loaded and staging hand contacts checked in both render qualities. Max grip-centre error',maxError.toFixed(4),'metres.');

// Each saved style must keep its two soles at the same contact height as
// the locomotion solver, including at the crowd and mobile detail level.
const {student}=await import('./public/studentModel.js');
const {Group}=await import('./public/three.module.min.js');
const {shoes}=await import('./public/gear.js');
for(const detail of [false,true])for(const [id] of shoes.entries()){
 const model=new Group(),rig=student(model,0,'walk',{shoe:id},detail);
 rig.pose(0,{season:'summer'},{},0);
 const mesh=model.children.find(o=>o.isSkinnedMesh),g=mesh.geometry;
 const active=new Set(g.index.array.subarray(0,g.drawRange.count));
 for(const limb of rig.sides){
  const joint=mesh.skeleton.bones.indexOf(limb.shoe),origin=limb.shoe.getWorldPosition(v()),points=[];
  for(const n of active){
   if(g.attributes.skinIndex.getX(n)===joint)points.push(v().fromBufferAttribute(g.attributes.position,n).sub(origin));
  }
  const span=(axis,group)=>Math.max(...group.map(p=>p[axis]))-Math.min(...group.map(p=>p[axis]));
  const heel=points.filter(p=>p.z>.01&&p.y<-.05),fore=points.filter(p=>p.z<-.07&&p.y<-.05);
  assert(Math.abs(Math.min(...points.map(p=>p.y))+.089)<.001,'sole meets the deck or ground');
  assert(span('x',heel)<span('x',fore),'heel is narrower than the forefoot');
  assert(span('z',points)>.23&&span('x',points)<.135,'adult footwear proportions');
 }
}
