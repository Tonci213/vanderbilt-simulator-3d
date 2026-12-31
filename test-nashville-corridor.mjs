import assert from 'node:assert/strict';
import survey from './public/nashvilleCorridor.json' with {type:'json'};
import {cityStops,cityTiles,cityObstaclesAt} from './public/nashville.js';
import {cityView,frontageModel} from './public/nashvilleElevations.js';
import {roofModel} from './public/nashvilleModel.js';
import {corridorFace} from './public/corridorFacades.js';
import {collides,inStreet,paved} from './public/geography.js';
const stops=cityStops.filter(p=>p.id.startsWith('corridor-')),byId=new Map(stops.map(s=>[s.id,s]));
assert(stops.length>=32);
for(const s of stops){
 const v=cityView(s.id),other=byId.get(v.corridor.across);
 assert.equal(cityView(other.id).corridor.across,s.id);
 assert(Math.abs(Math.cos(s.yaw-other.yaw)+1)<.14);
 assert(!inStreet(...s.spawn)&&paved(...s.spawn)&&!collides(...s.spawn,.72));
 assert.equal(new URL(v.alternate).searchParams.get('pano'),new URL(cityView(other.id).street).searchParams.get('pano'));
}
let p=byId.get('corridor-old-gym'),count=0;
while(p){assert(++count<=stops.length/2);p=byId.get(cityView(p.id).corridor.next)}
assert.equal(count,stops.length/2);
const houses=[...cityTiles.values()].flatMap(t=>t.houses);
const fitted=houses.filter(h=>h.realigned);
assert.equal(fitted.length,Object.values(survey.buildings).filter(r=>r.rings).length);
for(const b of fitted){
 assert(cityObstaclesAt(b[0],b[1]).includes(b));
 assert(!b.measuredHeight&&!b.roofSamples);
 assert.equal(b.entries,undefined)
}
const shop=houses.find(b=>b.profile?.label==='Office Depot');
const street=frontageModel(shop,shop.profile.height).find(w=>w.some(f=>f.text==='FedEx Office'));
const panels=street.filter(f=>f.text);
assert.deepEqual(panels.map(f=>f.text),['Office Depot','FedEx Office']);
assert(Math.hypot(panels[0].pts[0][0]-panels[1].pts[0][0],panels[0].pts[0][2]-panels[1].pts[0][2])>40);
let faces=0;
for(const b of houses.filter(b=>b.profile?.faces)){
 for(const i of Object.keys(b.profile.faces)){
  assert(b.rings[0][Number(i)]);assert(corridorFace(b,i).wall.startsWith('#'));faces++
 }
}
assert(faces>130);
const tower=houses.find(b=>b.profile?.form==='motley'),model=roofModel(tower);
assert(model.eave<15&&Math.max(...model.faces.flatMap(f=>f.pts.map(q=>q[1])))>80);
assert(model.faces.every(f=>f.pts.every(q=>q.every(Number.isFinite))));
console.log(faces+' observed wall sections, '+fitted.length+' fitted outlines, '+stops.length+' opposite-side arrivals and Church Street tower verified.');
