import {lawnDatum} from './public/lawnRelief.js';
import {nursingTop,nursingBottom,nursingPoint,nursingArea} from './public/nursingWalk.js';
import {terraceWings} from './public/arcades.js';
// Run with node test-peabody.mjs. Use the real survey, pathfinder, camera
// endpoints and collision hulls along the entire bridge and both school walks.
import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {stevensonSpawn,bridgeTrail,bridgeXY,bridgeUV,bridgeFaces,bridgeParts,buildBridge,bridgeHeight,floorOf,terraceStairs,terraceEntry,terraceSidewalk} from './public/bridge.js';
import {schoolVisits,nearbySchool} from './public/peabodyVisits.js';
import {schoolFaces} from './public/schoolFacades.js';
import {medicalCorner} from './public/medicalCorner.js';
import {schoolFront,columnCenters} from './public/peabodyFrame.js';
import {stairHeight} from './public/terrain.js';
import {magnoliaRamp} from './public/magnoliaExterior.js';
import {directoryPlaces,imagery} from './public/campusExteriors.js';
import {canAdvance,byId,collides,localToWorld} from './public/geography.js';
import {portal,doorNear} from './public/doors.js';
import {routeTo} from './public/walking.js';
const at=([x,z],mode='walk')=>({x,z,y:0,mode});
function walk(route,mode='walk'){
 assert(route.length>=2);
 const a=at(route[0],mode);
 for(const [x,z] of route.slice(1)){
  const r=mode==='cart'?.89:.42;
  assert(canAdvance(a,x,z,r),'blocked '+[bridgeUV(a.x,a.z),bridgeUV(x,z)].join(' → '));
  Object.assign(a,{x,z});
 }
 return a;
}
for(const mode of ['walk','cart']){
 walk(bridgeTrail,mode);walk(bridgeTrail.slice().reverse(),mode);
}
// The red-brick tunnel in the old courtyard came from extruding an underground footprint.
assert.deepEqual(terraceWings({num:'131'}),[]);
const court=directoryPlaces.find(p=>p.id==='nursing-courtyard');
const steps=directoryPlaces.find(p=>p.id==='library-nursing-steps');
assert.equal(nursingArea(...court.spawn),'courtyard');
assert.equal(nursingArea(...steps.spawn),'steps');
assert.equal(new URL(imagery(steps).street).searchParams.get('pano'),'bPtFQcWsxiIFlxtZ35eiVg');
walk([steps.spawn,nursingTop,nursingBottom]);walk([nursingBottom,nursingTop,...bridgeTrail]);
const height=p=>floorOf(at(p))+lawnDatum(...p);
// Library Lawn now has a level library approach; the separate nursing
// walk rises smoothly to its own stair landing rather than imposing the
// old 8.3m ridge on the entire library frontage.
for(let u=253;u<=298.1;u+=.25)for(const v of [-3,0,3]){
 assert(Math.abs(height(nursingPoint(u+.1,v))-height(nursingPoint(u,v)))<.12,'continuous approach before first stair at '+[u,v]);
}
assert(Math.abs(height(nursingPoint(295))-8.3)<.04);
assert(height(nursingTop)-height(nursingBottom)>8);
let last=height(nursingTop),drops=0;
for(let u=295.02;u<381.3;u+=.02){
 const y=height(nursingPoint(u));assert(y<=last+.000001&&last-y<.18);
 if(last-y>.1)drops++;
 last=y;
}
assert.equal(drops,27);
assert(!canAdvance(at(nursingPoint(299)),...nursingPoint(299,2)));
assert(Math.abs(height(bridgeXY(-97.5,-106))-height(bridgeXY(-97.5,-83)))<.13);
const gallery=directoryPlaces.find(p=>p.id==='stevenson-walkway');
assert.deepEqual(gallery.spawn,stevensonSpawn);
assert(bridgeTrail.some(p=>Math.hypot(p[0]-gallery.x,p[1]-gallery.z)<.01));
assert(bridgeHeight(gallery.x,gallery.z)>5);
assert(!collides(gallery.x,gallery.z,.89));
const panorama=new URL(imagery(gallery).street).searchParams;
assert.equal(panorama.get('pano'),'SoMPYzyRqFPtSmwabSMjcw');
assert.equal(panorama.get('viewpoint'),'36.1443102,-86.8001139');
const ramp=magnoliaRamp,school=byId.magnolia;
const slopedPath=Array.from({length:101},(_,i)=>localToWorld(school,
 ramp.start+ramp.length*(1-i/100),school.d/2+ramp.offset));
for(const path of [slopedPath,slopedPath.slice().reverse()])walk(path);
assert(Math.abs(stairHeight(...slopedPath.at(-1))-stairHeight(...slopedPath[0])-1.35)<.001);
// Magnolia's landing meets the same floor from the deck and the side path.
for(const u of [20,31,44,54,58.18,58.24,60,61.2]){
 assert(Math.abs(height(bridgeXY(u))-5.78)<.015,'eastern landing '+u);
}
assert(height(bridgeXY(23,2.1))<height(bridgeXY(48,2.1)));
walk([bridgeXY(55),bridgeXY(61.2),bridgeXY(61.2,14)]);
const under=walk([bridgeXY(0,-16),bridgeXY(0,0)]);
assert(under.belowBridge&&floorOf(under)===0);
assert(bridgeHeight(...bridgeXY(0))>6);
assert(!canAdvance(at(bridgeXY(0)),...bridgeXY(0,3)));
// The inside grip-to-grip measurement is eight feet on the span. It
// constrains the player on the deck, while traffic below stays at grade.
for(const sign of [-1,1]){
 const start=at(bridgeXY(0)),edge=sign*(4*.3048-.42);
 assert(canAdvance(start,...bridgeXY(0,edge-sign*.04)));
 assert(!canAdvance(start,...bridgeXY(0,edge+sign*.04)));
 const pass=walk([bridgeXY(0,sign*7),bridgeXY(0,-sign*7)]);
 assert.equal(floorOf(pass),0);
 const [a,b]=sign>0?terraceStairs:terraceStairs.slice().reverse();
 const actor=at(a);
 for(let j=1;j<=125;j++){
  const x=a[0]+(b[0]-a[0])*j/125,z=a[1]+(b[1]-a[1])*j/125;
  const h=floorOf(actor);
  assert(canAdvance(actor,x,z,.42));
  Object.assign(actor,{x,z});
  assert(Math.abs(floorOf(actor)-h)<.2);
 }
}
// At the March 2026 camera the promenade stays level west of the divider.
const approach=directoryPlaces.find(p=>p.id==='susan-gray-approach');
const entrance=directoryPlaces.find(p=>p.id==='susan-gray-entrance');
assert.equal(new URL(imagery(approach).street).searchParams.get('pano'),'va7Ka_dykf6U7kf3dlmVwQ');
assert(!collides(...approach.spawn,.42));
assert.deepEqual(entrance.spawn,schoolVisits[0].spawn);
for(const side of [-.4,0,.4]){
 const approach=Array.from({length:40},(_,i)=>bridgeXY(59.5-i*.36,52.8+side));
 walk(approach);walk(approach.toReversed());
}
for(const v of [49.39,56.21])assert(collides(...bridgeXY(47.72,v),.17),'portico pier');
const stairCamera=directoryPlaces.find(p=>p.id==='mrb-gallery-stairs');
const terraceCorner=directoryPlaces.find(p=>p.id==='mrb-terrace-corner');
assert.equal(new URL(imagery(terraceCorner).street).searchParams.get('pano'),'nU6mZO6pze1JdSIJ8LvymA');
assert(!collides(...terraceCorner.spawn,.42));
walk([stairCamera.spawn,terraceCorner.spawn,bridgeXY(-27.35,-71.5),bridgeXY(-37,-71.5)]);
assert.equal(new URL(imagery(stairCamera).street).searchParams.get('pano'),'qV3UIghCQPDMCqm9Hnhd4w');
const [head,foot]=terraceStairs;
const [hu,hv]=bridgeUV(...head),[fu,fv]=bridgeUV(...foot);
assert(fv-hv>12&&Math.abs(fu-hu)<.7);
assert(!canAdvance(at(stairCamera.spawn),...bridgeXY((hu+fu)/2,bridgeUV(...stairCamera.spawn)[1])));
for(let v=hv;v<fv;v+=.4)assert(Math.abs(bridgeHeight(...bridgeXY(-27.35,v))-5.78)<.001);
assert.equal(bridgeHeight(...bridgeXY(-19,-71.5)),0,'obsolete road-facing stair');
// Looking along the gallery from the panorama, the stair is to the right
// and comes down toward the viewer. Its divider stays at promenade height.
const rightOfView=[Math.cos(stairCamera.yaw),Math.sin(stairCamera.yaw)];
assert((head[0]-terraceEntry[0])*rightOfView[0]+(head[1]-terraceEntry[1])*rightOfView[1]>1);
assert(bridgeHeight(...head)>5&&bridgeHeight(...foot)===0);
assert((foot[0]-head[0])*Math.sin(stairCamera.yaw)-(foot[1]-head[1])*Math.cos(stairCamera.yaw)<0);
const [cameraU,cameraV]=bridgeUV(...stairCamera.spawn);
for(const lite of [false,true]){
 let hasTopRail=false;
 bridgeParts((color,[u,y,v],[x,h,z],height,depth)=>{
  if(v<=cameraV&&z>=cameraV&&u>cameraU&&x<fu&&Math.abs(y-bridgeHeight(...head)-1.09)<.01
     &&Math.abs(y-h)<.001&&height<.08&&depth<.08)hasTopRail=true;
 },()=>{},lite);
 assert(hasTopRail,'missing level guard between the stair and the camera');
}
const path=[terraceEntry,head,foot,terraceSidewalk];
walk(path);walk(path.toReversed());
const halfway=head.map((x,i)=>(x+foot[i])/2);
for(const p of [stairCamera.spawn,terraceSidewalk]){
 walk(routeTo(at(halfway),p));
 walk(routeTo(at(p),halfway));
}
const [sgs,usn]=schoolVisits;
for(const school of schoolVisits){
 assert.equal(nearbySchool(...school.spawn),school);
 assert.equal(doorNear(at(school.spawn)),null);
 assert(!collides(...school.spawn,.89));
 walk(routeTo(at(bridgeTrail[3]),school.spawn));
 walk(routeTo(at(school.spawn),bridgeTrail[3]));
}
const sidewalk=(...pts)=>pts.map(p=>bridgeXY(...p));
const east=[bridgeTrail.at(-1),...sidewalk([61.2,.34],[61.2,5.9])];
const front=portal(byId.magnolia);
const magnolia=walk([...east,...sidewalk([61.2,19.5],[64.9,30.8],[65.4,52.9]),sgs.spawn,bridgeXY(65.4,52.9),bridgeXY(65.64,67.23),bridgeXY(65.65,83.73),front.spot]);
assert.equal(floorOf(magnolia),1.35);
assert.equal(doorNear(magnolia).id,'magnolia');
const usnPorch=walk([...east,...sidewalk([71.2,5.9],[71.2,-1.8],[69.6,-4.6],[66.3,-5.9],[17.1,-6],[12.5,-3.8],[12.3,-19.5],[22.1,-19.3],[53.2,-18.9],[93.6,-18.6]),usn.spawn,bridgeXY(122.57,-39)]);
assert.equal(floorOf(usnPorch),1.55);
assert.equal(doorNear(usnPorch),null);
for(const x of columnCenters)assert(collides(...bridgeXY(schoolFront[0]+x,schoolFront[1]+2.79),.1));
const faces=schoolFaces().concat(bridgeFaces());
for(const s of schoolVisits)assert(faces.some(o=>o.text===s.name));
assert(faces.every(f=>f.pts.every(p=>p.every(Number.isFinite))));
const names=new Set();
// Build the actual textured geometry with a drawing recorder in place of DOM.
const scene=new T.Group(),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry();
const ctx=new Proxy({createLinearGradient(){return {addColorStop(){}}},fillText(text){names.add(text)}},{get:(t,k)=>t[k]||(()=>{})});
const canvas=(w,h,paint)=>{paint(ctx,w,h);return new T.Texture()};
function group(parent,x,z,a=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;parent.add(g);return g}
function node(parent,geo,m,x,y,z,w,h,d){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
const box=(g,...args)=>node(g,cube,...args),post=(g,c,x,y,z,r,h)=>node(g,cylinder,c,x,y,z,r,h,r);
for(const builder of [buildBridge,medicalCorner])builder(scene,T,{group,canvas,box,node,post});
scene.updateMatrixWorld(true);
// Probe below the coping on both faces, particularly the previously
// empty section between the end of the front rail and the first side post.
const cornerProbes=[
 ...[-34.7,-32.8,-30.6,-28.5,-26.3].map(u=>[bridgeXY(u,-72.45),bridgeXY(u,-73.85)]),
 ...[-72.8,-71.6,-70.2,-68.4,-65.4,-63.5].map(v=>[bridgeXY(-26.45,v),bridgeXY(-24.4,v)])
];
for(const [from,to] of cornerProbes){
 assert(!canAdvance(at(from),...to));
 const direction=new T.Vector3(to[0]-from[0],0,to[1]-from[1]);
 const distance=direction.length();
 direction.normalize();
 for(const aboveDeck of [.24,.60,.96,1.28]){
  const origin=new T.Vector3(from[0],bridgeHeight(...terraceCorner.spawn)+aboveDeck,from[1]);
  const ray=new T.Raycaster(origin,direction,0,distance);
  assert.equal(ray.intersectObject(scene.children[0],true).length>0,aboveDeck<1.04,
   'parapet face or open view above it at '+from+' height '+aboveDeck);
 }
}
let meshes=0;
scene.traverse(o=>{
 if(!o.isMesh)return;
 meshes++;
 assert(o.matrixWorld.elements.every(Number.isFinite));
 if(o.geometry.type!=='PlaneGeometry')return;
 const uv=o.geometry.attributes.uv;
 for(let i=0;i<4;i++){
  assert(uv.getX(i)>=0&&uv.getX(i)<=1);
  assert(uv.getY(i)>=0&&uv.getY(i)<=1);
 }
});
// Check the actual street viewpoint. No stanchion, cap or light should
// hide a gold letter or the centre medallion on the road-facing fascia.
const bridge=scene.children[0],eye=bridge.localToWorld(new T.Vector3(9.31,1.69,23.08));
const lettering=bridge.children.filter(o=>o.geometry?.type==='PlaneGeometry'&&
 o.position.z>1.81&&o.position.z<1.95&&o.position.y>9.2);
assert.equal(lettering.length,21);
for(const letter of lettering){
 const point=letter.getWorldPosition(new T.Vector3()),distance=point.distanceTo(eye);
 const ray=new T.Raycaster(eye,point.sub(eye).normalize(),0,distance+.02);
 const hit=ray.intersectObjects(bridge.children,true)[0];
 assert(hit?.object===letter,'obscured fascia at '+letter.position.toArray());
}
assert(names.has('Susan Gray School')&&names.has('University School of Nashville'));
// Wayfinding stays in the tour UI. The March 2026 landing has an open guardrail.
assert(!names.has('Susan Gray School  →')&&!names.has('←  USN   ·   Edgehill Ave'));
console.log('Verified bidirectional bridge, underpass, school walks, reader separation, '+meshes+' meshes and '+faces.length+' fallback faces.');
