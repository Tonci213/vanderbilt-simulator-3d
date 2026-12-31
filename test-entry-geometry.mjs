// Run with node test-entry-geometry.mjs. Three.js raycasts and bounds checks
// exercise the actual moving threshold and the room's static wall swap.
import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {buildings,portal} from './public/doors.js';
import {createInterior} from './public/interiors.js';
import {createThreshold} from './public/threshold.js';
import {reader3D} from './public/transitScene.js';
import {startEntry,startExit,sampleEntry,landing,readerFace} from './public/entryMotion.js';

const {cos,sin,abs,hypot,min,max}=Math;
const front=11.70;
const origin=(x,y,z)=>new T.Vector3(x,y,z);
const ray=new T.Raycaster();
const scanner=reader3D();
let tests=0,rays=0,steps=0,minimumGap=Infinity;
function lineOfSight(scene,p,q){
 const direction=q.clone().sub(p);
 ray.far=direction.length()-.0001;ray.near=.001;
 ray.set(p,direction.normalize());
 rays++;
 return ray.intersectObject(scene).length===0
}
const straight=(scene,x=0,y=1.6)=>lineOfSight(scene,origin(x,y,front+4.5),origin(x,y,landing.z));
function assertWall(scene,label){
 for(const x of [-2.35,-.74,0,.74,2.35])assert(!straight(scene,x),label+' gap at '+x)
}
// Independently bound the reader and leaf geometry. Exclude floor and
// threshold strips, which are under four centimetres high.
function obstacles(root){
 const box=new T.Box3(),matrix=new T.Matrix4(),result=[];
 root.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent)return;
  const geometry=o.geometry;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)}
   else matrix.copy(o.matrixWorld);
   box.copy(geometry.boundingBox).applyMatrix4(matrix);
   if(box.max.y<.041||box.min.y>1.85||box.max.z<landing.z-.44||box.min.z>front+4)continue;
   if(box.max.x< -1.9||box.min.x>1.9)continue;
   result.push(box.clone())
  }
 });
 return result
}
function gap(box,x,z){
 return hypot(max(0,box.min.x-x,x-box.max.x),max(0,box.min.z-z,z-box.max.z))
}
const scannerPost=origin(readerFace.x,0,readerFace.z-.125);
scanner.group.position.copy(scannerPost);scanner.group.updateMatrixWorld(true);
const device=obstacles(scanner.group);
for(const [i,p] of buildings.entries()){
 const q=portal(p),{id,name}=q;
 const climate={period:i%2?'night':'day',season:'winter',weather:'clear'};
 const room=createInterior(id,name,climate),scene=room.scene;
 const threshold=createThreshold(id,name,climate);threshold.group.position.z=front;
 const baseline=new Set(scene.children);
 scene.updateMatrixWorld(true);
 assertWall(scene,id+' before opening');
 room.setEntranceOpen(true);room.setEntranceOpen(true);
 assert(scene.children.length<baseline.size,id+' original wall still present');
 scene.updateMatrixWorld(true);
 assert(straight(scene),id+' static interior blocks entrance');
 scene.add(threshold.group,scanner.group);
 threshold.update(0);scene.updateMatrixWorld(true);
 assertWall(scene,id+' hinged door closed');
 threshold.update(1);scene.updateMatrixWorld(true);
 for(const x of [-.42,0,.42])for(const y of [.07,.4,1,1.4,1.8,2.28]){
  assert(straight(scene,x,y),id+' blocked corridor at '+x+', '+y)
 }
 const edges=obstacles(threshold.group);
 for(const box of edges)assert(box.min.x>=.42||box.max.x<=-.42,id+' doorway blocks centre');
 // Exercise a centred approach, and approaches from both sides. The retry
 // sequence must remain outside until a green reading.
 for(const side of [-1,0,1]){
  const angle=q.p.yaw||0;
  const s={x:q.x+side*cos(angle)-sin(angle)*2.1,z:q.z+side*sin(angle)+cos(angle)*2.1,tryDenied:false};
  const e=startEntry(s,q,room,[]);
  assert.equal(e.reader.x,scannerPost.x);
  assert(abs(e.reader.z-.125-scannerPost.z)<1e-5);
  let green=false,crossed=false;
  let lastOpen=-1;
  const fps=30;
  for(let frame=0;frame<=Math.ceil(e.duration*fps);frame++){
   sampleEntry(e,frame/fps,side===-1);
   const {actor:a,camera:c}=e;
   assert(Number.isFinite(a.x+a.y+a.z+c.x+c.y+c.z+c.pitch+c.yaw),id+' invalid position');
   if(e.light==='green')green=true;
   if(e.tap>=.48&&e.tap<=.78){
    assert(Math.abs(a.x+.365-readerFace.x)<.004);
    assert(Math.abs(a.z-.55-readerFace.z)<.004)
   }
   if(!green)assert.equal(e.open,0,id+' opened before successful tap');
   if(a.z<front+.4){assert.equal(e.open,1,id+' crossed too early');crossed=true}
   if(a.z<=11.29)assert(room.clear(a.x,a.z,.42),id+' indoor placement blocked at '+a.z);
   for(const box of device){
    const d=gap(box,a.x,a.z);
    minimumGap=min(minimumGap,d);
    assert(d>.42,id+' scanner blocks avatar at '+e.time)
   }
   // Hinges swing into the room. The opening avatar remains outside the
   // handle sweep until full clearance is available.
   if(e.open<1)assert(a.z>front+.69,id+' intersects moving hardware');
   else for(const box of edges)assert(gap(box,a.x,a.z)>.42,id+' clips door or frame at '+e.time);
   steps++;
   if(side!==0)continue;
   if(lastOpen!==e.open){
    threshold.update(e.open);threshold.group.updateMatrixWorld(true);lastOpen=e.open
   }
   if(e.open===1&&frame%3===0){
    const eye=origin(c.x,c.y,c.z),axis=origin(sin(c.yaw)*cos(c.pitch),sin(c.pitch),-cos(c.yaw)*cos(c.pitch));
    const toLanding=(c.z-landing.z)/-axis.z;
    assert(lineOfSight(scene,eye,eye.clone().addScaledVector(axis,toLanding)),id+' camera clipped at '+e.time);
    assert(lineOfSight(scene,eye,origin(a.x,1.4,a.z)),id+' avatar hidden behind entry at '+e.time)
   }
  }
  assert(green&&crossed,id+' incomplete crossing');
  assert(hypot(e.actor.x-landing.x,e.actor.z-landing.z)<1e-4,id+' misplaced at handoff')
 }
 threshold.dispose();
 const outer=createThreshold(id,name,climate,true);
 outer.group.position.z=front;
 scene.add(outer.group);
 for(const side of [-1,0,1]){
  const e=startExit({room,x:side,z:9.01,yaw:Math.PI},q,[]);
  let crossed=false;
  for(let frame=0;frame<e.duration*30;frame++){
   sampleEntry(e,frame/30,side!==0);
   outer.update(e.open);
   scene.updateMatrixWorld(true);
   const {actor:a,camera:c}=e;
   if(a.z>front&&a.z<front+2){
    assert.equal(e.open,1,id+' exit crossing while opening');
    crossed=true
   }
   if(frame%3===0){
    const eye=origin(c.x,c.y,c.z);
    assert(lineOfSight(scene,eye,origin(a.x,1.36,a.z)),id+' obscured egress at '+e.time);
    if(e.open===1&&a.z>front-.3&&a.z<front+.3)assert(straight(scene),id+' blocked egress')
   }
   steps++
  }
  assert(crossed);assert.equal(e.open,0);assertWall(scene,id+' after egress')
 }
 outer.dispose();scanner.group.removeFromParent();
 room.setEntranceOpen(false);room.setEntranceOpen(false);
 scene.updateMatrixWorld(true);
 assert.deepEqual(new Set(scene.children),baseline,id+' room meshes differ after crossing');
 assertWall(scene,id+' after closing');
 assert(lineOfSight(scene,origin(0,2.28,landing.z+4.16),origin(0,1.4,landing.z)),id+' restored room obstructs player');
 room.dispose();
 tests++
}
assert.equal(tests,43);
console.log(tests+' entry walls opened and restored. '+rays+' sight lines and '+steps+' frames passed.');
console.log('Minimum distance from avatar centre to reader geometry '+minimumGap.toFixed(3)+' m.');
