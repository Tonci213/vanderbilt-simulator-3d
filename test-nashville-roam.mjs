import assert from 'node:assert/strict';
import {cityStops,cityTiles,cityObstacles,temple} from './public/nashville.js';
import {directoryPlaces} from './public/campusExteriors.js';
import {edges,paved,collides,canAdvance} from './public/geography.js';
import {routeTo} from './public/walking.js';
const stop=id=>cityStops.find(p=>p.id===id);
for(const p of cityStops){
 assert.equal(directoryPlaces[p.i],p);
 assert(!edges(...p.spawn)&&paved(...p.spawn)&&!collides(...p.spawn,.52),p.name);
}
assert.equal(stop('continental').address,'3415 West End Avenue');
assert.equal(stop('papa-johns').address,'2316 West End Avenue');
assert(collides(temple[0],temple[1]));
assert(collides(stop('lake-watauga').x,stop('lake-watauga').z));
for(const [from,to] of [
 ['continental','centennial-park'],['centennial-park','lake-watauga'],['lake-watauga','elliston-place'],
 ['elliston-place','downtown-nashville'],['downtown-nashville','riverfront'],
 ['natchez-trace','old-gym-west-end'],['old-gym-west-end','papa-johns']
]){
 const a=stop(from).spawn,b=stop(to).spawn,s={x:a[0],z:a[1],mode:'walk'};
 const path=routeTo(s,b);
 assert.deepEqual(path[0],a,from);assert.deepEqual(path.at(-1),b,to);
 for(const [x,z] of path.slice(1)){
  assert(canAdvance(s,x,z),from+' → '+to);Object.assign(s,{x,z});
 }
}
assert([...cityTiles.values()].some(t=>t.markings.length&&t.lanes.length));
assert(cityObstacles.length>9000);
console.log('Nashville directory arrivals, cross-city walking routes, buildings and water verified.');
