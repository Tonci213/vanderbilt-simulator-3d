import assert from 'node:assert/strict';
import {background,buildings} from './public/campusData.js';
import {exteriorViews} from './public/exteriorViews.js';
import {collides,toLocal} from './public/geography.js';
import {oldGymBoundary} from './public/oldGymCourt.js';
import {sciencePoint,scienceWings} from './public/stevensonQuad.js';
import {parkingSpots} from './public/traffic.js';
import {measuredWings} from './public/surveyRoofs.js';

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
