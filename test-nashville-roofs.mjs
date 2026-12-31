import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {cityTiles,cityStops} from './public/nashville.js';
import {applyRoofRegion,measuredRoof} from './public/nashvilleMeasured.js';
import {cityImageBounds} from './public/campusOrtho.js';
import {inStreet,collides,paved} from './public/geography.js';
import {frontageModel,observedShape,cityView} from './public/nashvilleElevations.js';
const cache=new Map();let surfaces=0,neighborhoods=0,honky=0;
for(const t of cityTiles.values()){
 if(!t.roofFile)continue;
 if(!cache.has(t.roofFile)){
  const file=new URL('./public/'+t.roofFile,import.meta.url);
  cache.set(t.roofFile,JSON.parse(gunzipSync(await readFile(file)).toString()))
 }
 applyRoofRegion(t,cache.get(t.roofFile));neighborhoods++;
 for(const b of t.houses){
  if(b.profile?.form==='honkytonk'){
   assert(!b.roofSamples);
   const h=observedShape(b).eave;
   assert(frontageModel(b,h).flat().some(f=>f.finish==='slab'&&f.pts.every(p=>p[1]<.20)));honky++
  }
  if(!b.roofSamples)continue;
  const m=measuredRoof(b);assert(m.eave>=2&&m.faces.length);
  for(const f of m.faces)assert(f.pts.length>=3&&f.pts.every(p=>p.length===3&&p.every(Number.isFinite)&&p[1]>=m.eave-.001));
  surfaces++
 }
}
assert(surfaces>6000&&neighborhoods>400&&honky===8);
assert.deepEqual(cityImageBounds,[-1984,-2752,5120,3840]);
for(const stop of cityStops.filter(p=>p.id.startsWith('street-'))){
 assert(cityView(stop.id).alternate);assert(paved(...stop.spawn,'park')&&!inStreet(...stop.spawn)&&!collides(...stop.spawn,.52),stop.name)
}
console.log(surfaces+' matched roof meshes and '+neighborhoods+' occupied tiles verified.');
