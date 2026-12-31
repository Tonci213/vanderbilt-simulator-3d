import assert from 'node:assert/strict';
import {cityTiles,cityStops} from './public/nashville.js';
import {cityView,exteriorFrames,frontageModel,observedFronts,observedShape} from './public/nashvilleElevations.js';
import {roofModel,templeFaces} from './public/nashvilleModel.js';
import {streetDetails,streetGrade,streetTile,streetObstacles} from './public/nashvilleStreet.js';
import {imagery,surveyDate} from './public/campusExteriors.js';
import {collides,inStreet,paved} from './public/geography.js';
import refs from './public/nashvilleFronts.json' with {type:'json'};
const tiles=[...cityTiles.values()];
const buildings=tiles.flatMap(t=>t.houses).filter(b=>b.profile);
assert.equal(buildings.length,Object.keys(observedFronts).length);
assert.equal(new Set(buildings.map(b=>b.profile)).size,buildings.length);
const labels=new Set();
const valid=face=>face.pts.length>=3&&face.pts.every(v=>v.length===3&&v.every(Number.isFinite));
for(const b of buildings){
 const h=roofModel(b)?.eave??observedShape(b).eave;
 const frames=exteriorFrames(b),faces=frontageModel(b,h);
 assert.equal(faces.length,frames.length);
 for(const f of faces.flat()){
  assert(valid(f),b.profile.form);if(f.text)labels.add(f.text)
 }
}
for(const venue of ['SODA SHOP','RESTAURANT','PAPA JOHNS','JIMMY JOHN’S','EXIT/IN','RYMAN','Office Depot'])assert(labels.has(venue),venue);
assert(templeFaces.every(valid));
for(const p of cityStops){
 const view=cityView(p.id),[key,heading]=refs.stops[p.id],[pano,year,month]=refs.views[key];
 const url=new URL(imagery(p).street);
 assert.equal(view.year,year);assert.equal(view.month,month);
 assert.equal(url.searchParams.get('pano'),pano);assert.equal(Number(url.searchParams.get('heading')),heading);
 assert(surveyDate(month,'en',year).includes(String(year)));
 assert(!collides(...p.spawn,.52)&&paved(...p.spawn),p.name);
}
for(const id of ['elliston-place','old-gym-west-end','papa-johns','ryman'])assert(!inStreet(...cityStops.find(s=>s.id===id).spawn),id);
const surfaces=tiles.filter(t=>streetTile(t.i,t.j)).flatMap(streetDetails);
assert(surfaces.length>2000&&surfaces.every(valid));
const access=(u,v)=>[-1425.5-.636*u-.772*v,721.75+.772*u-.636*v];
assert(streetGrade(...access(0,26.68))>streetGrade(...access(0,28.0)));
assert(!collides(...access(0,27.95),.32));
assert(collides(...access(8,27.95),.32));
assert(streetObstacles().length>=10);
console.log(buildings.length+' street-level profiles, '+labels.size+' venue signs, reference dates, park geometry and terrace access verified.');
