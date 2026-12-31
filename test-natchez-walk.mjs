import assert from 'node:assert/strict';
import survey from './public/nashvilleCorridor.json' with {type:'json'};
import refs from './public/nashvilleFronts.json' with {type:'json'};
import {cityTiles,cityStops} from './public/nashville.js';
import {cityView} from './public/nashvilleElevations.js';
import {westDetailCells,westStreetDetails} from './public/westLandscape.js';
import {collides,inStreet,paved} from './public/geography.js';
import {adaptiveResolution,pixelRatio} from './public/renderResolution.js';

const west=cityStops.filter(p=>p.id.startsWith('westwalk-')),stops=new Map(west.map(p=>[p.id,p]));
let cursor='westwalk-rec-center';
const visited=new Set();
while(cursor){
 assert(!visited.has(cursor));
 const stop=stops.get(cursor),view=cityView(cursor),other=stops.get(view.corridor.across);
 assert.equal(cityView(other.id).corridor.across,cursor);
 for(const p of [stop,other])assert(!inStreet(...p.spawn)&&paved(...p.spawn,'park')&&!collides(...p.spawn,.72));
 const opposite=new URL(view.alternate),front=new URL(view.street);
 assert.equal(front.searchParams.get('pano'),opposite.searchParams.get('pano'));
 assert.equal(Math.abs(Number(front.searchParams.get('heading'))-Number(opposite.searchParams.get('heading'))),180);
 visited.add(cursor);cursor=view.corridor.next
}
assert(visited.has('westwalk-parthenon')&&[...visited].at(-1)==='westwalk-continental');
assert.equal(visited.size*2,west.length);
assert.equal(Object.keys(refs.views).filter(k=>k.startsWith('westview-')).length,59);
for(const [i,j] of westDetailCells){
 assert(cityTiles.has(i*1000+j),'every campus street detail must be drawn');
 assert(westStreetDetails(i,j).every(f=>f.pts.every(p=>p.every(Number.isFinite))))
}
assert(survey.westBoundaries.some(r=>r[0]==='limestone'));
assert(Object.values(survey.buildings).some(o=>o.roofPlanes?.length&&o.rings));
const pixels=pixelRatio(393,852,3,1);assert(pixels>1.5&&pixels<=3);
const resolution=adaptiveResolution();
for(let t=60;t<=3300;t+=60)resolution.sample(t);
assert(resolution.scale<1);
for(let t=3316;t<=24000;t+=16)resolution.sample(t);
assert.equal(resolution.scale,1);
console.log(west.length+' sidewalk arrivals, park meshes, route camera pairs and recoverable display resolution verified.');
