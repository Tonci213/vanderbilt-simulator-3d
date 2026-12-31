import nashvilleFronts from './public/nashvilleFronts.json' with {type:'json'};
import assert from 'node:assert/strict';
import {background,buildings,pave} from './public/campusData.js';
import {exteriorViews} from './public/exteriorViews.js';
import {collides,toLocal,inside,localToWorld,gateStart,paved} from './public/geography.js';
import {directoryPlaces} from './public/campusExteriors.js';
import {admissionsSign,gatePiers,oldGymLamps,oldGymVehicleStop,oldGymBoundary} from './public/oldGymCourt.js';
import {sciencePoint,scienceWings} from './public/stevensonQuad.js';
import {parkingSpots} from './public/traffic.js';
import {measuredWings} from './public/surveyRoofs.js';

// Sample the signboard edges and the full width of an arriving pedestrian,
// because the tested pavement layers include the parking driveway and curb.
function nearbySurfaces(types){
 return types.flatMap(type=>pave[type]).map(rings=>{
  const xs=rings[0].map(p=>p[0]),zs=rings[0].map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  return Object.assign([(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0],{rings});
 }).filter(o=>inside([o[0],o[1],o[2]+80,o[3]+80],-40,-450));
}
const drives=nearbySurfaces(['street','drive','parking']);
const sidewalks=nearbySurfaces(['sidewalk','brick']);
const inLayer=(shapes,point)=>shapes.some(poly=>inside(poly,...point));
for(const u of [-.5,0,.5])for(const v of [-.5,.5]){
 const point=localToWorld(admissionsSign,u*admissionsSign.w,v*admissionsSign.d);
 assert(!paved(...point),'the entire Admissions sign belongs in the planted verge');
}
for(const [x,z] of [...oldGymLamps,...gatePiers]){
 assert(!paved(x,z),'gate fixtures belong off the pavement');
 assert(collides(x,z,.08),'fixture collision should match the visible fixture');
}
const views=['old-gym-entrance','old-gym-parking'].map(id=>directoryPlaces.find(p=>p.id===id));
for(const arrival of [gateStart,...views]){
 assert(!collides(...arrival.spawn,.4),arrival.name);
 for(let i=0;i<8;i++){
  const point=[arrival.spawn[0]+.42*Math.sin(i*Math.PI/4),arrival.spawn[1]+.42*Math.cos(i*Math.PI/4)];
  assert(inLayer(sidewalks,point)&&!inLayer(drives,point),'pedestrian arrival straddles the curb at '+arrival.name);
 }
}
assert(inLayer(drives,oldGymVehicleStop));
assert(!inLayer(sidewalks,oldGymVehicleStop));
const lot=parkingSpots().filter(s=>s.lot===23);
assert(lot.length>=9);
for(const p of lot){
  for(const width of [-.95,.95])for(const length of [-2.35,2.35]){
    const x=p.x+p.vx*length-p.vz*width,z=p.z+p.vz*length+p.vx*width;
    assert(toLocal(oldGymBoundary,x,z)[1]<0,'parking bay extends beyond the West End boundary');
  }
}

const arcade=sciencePoint(8,1.65);
assert(!collides(...arcade,.3),'walkable arcade below Mathematics');
const math=buildings.find(p=>p.num==='SC1');
assert(scienceWings(math).some(wing=>wing.base>3));
const chemistry=buildings.find(p=>p.num==='SC7');
assert(scienceWings(chemistry).some(wing=>wing.base>7&&wing.base<9));

let surveyed=0;
for(const b of background.flatMap(measuredWings)){
  if(!b.hip)continue;
  surveyed++;
  const [vertices,faces]=b.hip;
  assert(vertices.every(p=>p.length===3&&p.every(Number.isFinite)));
  assert(faces.every(face=>face.length===3&&face.every(i=>Number.isInteger(i)&&i>=0&&i<vertices.length)));
}
assert(surveyed>250);
let alternates=0;
for(const [position,,id,other] of Object.values(exteriorViews)){
  if(!other)continue;
  alternates++;
  assert(position.every(Number.isFinite)&&other.slice(0,3).every(Number.isFinite));
  assert(id&&other[3]&&id!==other[3]);
}
assert(alternates>240);

// A person on the plaza can now pass underneath Molecular Biology. Its
// upper laboratory must not reappear as a ground-level collision hull.
const biology=buildings.find(b=>b.num==='SC2');
const passage=scienceWings(biology);
const {wingDatum,lawnDatum}=await import('./public/lawnRelief.js');
const {walkingTerrain}=await import('./public/terrain.js');
const upperGallery=passage.find(b=>b.rings===biology.rings&&b.base>0);
assert(upperGallery);
const underside=upperGallery.base+wingDatum(biology.rings[0]);
for(let d=6;d<23;d+=.5){
 const a=279*Math.PI/180;
 const x=277.24+Math.sin(a)*d,z=-53.59-Math.cos(a)*d;
 assert(!collides(x,z,.44));
 assert(underside-lawnDatum(x,z)-walkingTerrain(x,z)>3.3,'full headroom above the raised court');
}
const {imagery}=await import('./public/campusExteriors.js');
const {cameras2026}=await import('./public/streetSurvey2026.js');
for(const stop of directoryPlaces){
 const refs=imagery(stop);
 for(const url of [refs.street,refs.alternate].filter(Boolean)){
  const pano=new URL(url).searchParams.get('pano');
  if(stop.city){
   const alternate=url===refs.alternate;
   const [key]=alternate?nashvilleFronts.alternates[stop.id]:nashvilleFronts.stops[stop.id];
   const [id,year,month]=nashvilleFronts.views[key];
   assert.deepEqual([pano,alternate?refs.alternateYear:refs.year,alternate?refs.alternateMonth:refs.month],[id,year,month]);
  }else assert(cameras2026[pano],'every Street View map link needs a checked capture date');
 }
}
for(const id of ['condition-of-man','balanced-beam','antirocker','broken-victory','magnolia-play-court','mrb-gallery','stevenson-biology-passage']){
 const p=directoryPlaces.find(s=>s.id===id);
 assert.equal(imagery(p).month,3);
 assert(!collides(...p.spawn,.42),'clear reference camera for '+id);
}
