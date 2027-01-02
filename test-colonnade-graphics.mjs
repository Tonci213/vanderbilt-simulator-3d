import assert from 'node:assert/strict';
import {galleryCamera} from './public/galleryCamera.js';
import {bridgeXY,bridgeUV} from './public/peabodyFrame.js';
import {galleryShrubs} from './public/colonnadePlanting.js';
import {subjectDistance} from './public/portraitLens.js';
import {aggregatePixels} from './public/surfaceLight.js';
import {ridingSurface} from './public/bikeSafety.js';
import {makeRider} from './public/riders.js';

const free=()=>false;
for(const u of [-95,-88,-80,-72]){
 const [x,z]=bridgeXY(u,-71.5);
 for(const mode of ['walk','bike','scooter']){
  const state={x,z,yaw:1.689,mode,portrait:true};
  assert(ridingSurface(state,x,z));
  const camera=galleryCamera(state,free);
  assert(camera&&camera.target+camera.lift<2.1&&camera.pitch<0);
  assert(Math.abs(Math.hypot(x-camera.x,z-camera.z)-camera.back)<1e-6);
  assert(subjectDistance(state,camera)>2.8);
  assert.equal(subjectDistance({...state,portrait:false},camera),0);
  assert.equal(galleryCamera({...state,first:true},free),null);
  assert(galleryCamera(state,(px,pz)=>Math.hypot(px-x,pz-z)>1.2).back<1.3);
 }
}
assert.equal(galleryCamera({x:0,z:0,mode:'bike'},free),null);
for(const {x,z,h,baseY} of galleryShrubs){
 const [u,v]=bridgeUV(x,z);assert(u>-96&&u<-68&&v< -75&&v>-79);
 assert(h>.4&&baseY>5.6);
}
const normals=aggregatePixels(32);
assert.deepEqual(normals,aggregatePixels(32));
assert(new Set(normals).size>100);
for(let i=0;i<normals.length;i+=4){
 const length=Math.hypot(...Array.from(normals.slice(i,i+3),c=>c/127.5-1));
 assert(Math.abs(length-1)<.012);
}
const walker=makeRider('walk'),side=walker.walkBones.sides[0],climate={season:'fall',weather:'clear'};
let time=0;
function step(d,speed){time+=1/60;walker.group.position.z-=d;walker.update(time,speed,0,climate);return side.targetZ;}
const strides=Array.from({length:90},()=>step(.022,1.32));
assert(Math.max(...strides)-Math.min(...strides)>.32);
for(let i=0;i<65;i++)step(0,1.32);
const still=Array.from({length:30},()=>step(0,1.32));
assert(Math.max(...still)-Math.min(...still)<.002,'pushing into a wall must not keep cycling the feet');
assert.equal(subjectDistance({meeting:{distance:3.5}},null),3.5);
console.log('Covered bike camera, planting clearance, focus distance, road normals and foot contacts pass.');

// March east-facing panorama. The brick wing screens the north edge until
// its return. Only the exposed overlook has pickets, in both renderers.
const {bridgeParts,bridgeRail,bridgeHeight}=await import('./public/bridge.js');
const {canAdvance}=await import('./public/geography.js');
const {directoryPlaces,imagery}=await import('./public/campusExteriors.js');
const {grilleMaterial,brickMaterial}=await import('./public/godchauxPassage.js');
const passage=directoryPlaces.find(p=>p.id==='godchaux-passage');
assert.equal(new URL(imagery(passage).street).searchParams.get('pano'),'0XjrIam4TR8tVjCm3EGJdg');
const walkerAt=(u,v)=>{const [x,z]=bridgeXY(u,v);return {x,z,mode:'walk'}};
for(const u of [-64,-60,-57,-54]){
 assert(!bridgeRail(...bridgeXY(u,-73.1),.12));
 assert(!bridgeRail(...bridgeXY(u,-69.9),.12));
 assert(bridgeHeight(...bridgeXY(u,-73.19))>5.7);
 assert(canAdvance(walkerAt(u,-71.5),...bridgeXY(u,-72.73),.32));
 assert(!canAdvance(walkerAt(u,-72.73),...bridgeXY(u,-73.43),.32));
}
assert(bridgeRail(...bridgeXY(-49,-73.1),.16));
for(const lite of [false,true]){
 let brick=0,grilles=0,guard=0;
 bridgeParts((color,a,b,h)=>{
   if(color===grilleMaterial)grilles++;
   if(color===brickMaterial)brick++;
   if(color!=='#25262a'||Math.abs(a[2]+73.1)>.04||a[1]<5.80)return;
   const u=(a[0]+b[0])/2;if(u>-66&&u<-53.35)assert.fail('iron overlaps the Godchaux wall');
   if(u>-52.8&&u<-41)guard++;
 },()=>{},lite);
 assert(brick>=2&&grilles>=9&&guard>4);
}
