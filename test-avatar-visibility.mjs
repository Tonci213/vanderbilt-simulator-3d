import * as T from './public/three.module.min.js';
import assert from 'node:assert/strict';
import {makeRider} from './public/riders.js';
import {lawnDatum} from './public/lawnRelief.js';
import {frameMeeting,meetingLens} from './public/meeting.js';
import {floorOf} from './public/bridge.js';
import {byId} from './public/geography.js';
import {readFileSync} from 'node:fs';

const world=readFileSync(new URL('./public/world.js',import.meta.url),'utf8');
assert.match(world,/rider\.group\.traverse\(o=>\{if\(o\.isMesh\)\{[^}]*frustumCulled=false/);
assert.match(world,/const shadow=new T\.Mesh\(plane,blob\);shadow\.frustumCulled=false/);

// The actual dialogue camera is raised with the rendered campus, while the
// actor geometry's CPU bounds have not received the shader lawn projection.
const [x,z]=byId.library.spawn;
for(const [w,h] of [[2048,1164],[390,844],[844,390]]){
 const s={x,z,y:0,mode:'walk'},person={x:x+1.9,z:z+.2,y:0,variant:2};
 const chat=frameMeeting(s,person),lens=meetingLens(chat,w,h);
 const camera=new T.PerspectiveCamera(71,w/h,.1,900);
 camera.position.set(chat.x,floorOf(s)+chat.head+lawnDatum(chat.x,chat.z),chat.z);
 camera.rotation.set(chat.pitch,-chat.yaw,0,'YXZ');
 camera.setViewOffset(w,h,w*(.5-lens.centerX/w),h*(.5-lens.centerY/h),w,h);
 camera.zoom=lens.focal*2*Math.tan(camera.fov*Math.PI/360)/h;
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(const p of [s,person]){
  const a=makeRider('walk',p.variant||0);
  a.group.position.set(p.x,floorOf(p),p.z);
  a.update(.25,0,0,{season:'fall',weather:'clear'},{conversation:true,talking:true,viseme:.4});
  a.group.updateMatrixWorld(true);
  let body;a.group.traverseVisible(o=>{if(o.isSkinnedMesh)body=o});assert(body);
  if(w>h)assert(!frustum.intersectsObject(body),'fixture reproduces the old CPU cull');
  a.group.traverse(o=>{if(o.isMesh)o.frustumCulled=false});assert(!body.frustumCulled);
  a.group.position.y+=lawnDatum(p.x,p.z);a.group.updateMatrixWorld(true);
  assert(frustum.intersectsObject(body),'shader-elevated body is visible');
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1));shadow.rotation.x=-Math.PI/2;
  shadow.position.set(p.x,floorOf(p)+.065,p.z);shadow.updateMatrixWorld(true);
  assert(!frustum.intersectsObject(shadow));shadow.frustumCulled=false;assert(!shadow.frustumCulled);
  shadow.position.y+=lawnDatum(p.x,p.z);shadow.updateMatrixWorld(true);assert(frustum.intersectsObject(shadow));
 }
}
console.log('Raised campus dialogue avatar/NPC bodies and shadows pass in portrait and landscape.');
