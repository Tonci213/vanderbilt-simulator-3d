import assert from 'node:assert/strict';
import {cityTiles,cityStops} from './public/nashville.js';
import repairs from './public/worldOutlineRepairs.json' with {type:'json'};
import {triangulationRings,canopyHeight,trimSide,eaveStrip} from './public/worldFootprints.js';
import {roofModel} from './public/nashvilleModel.js';
import {createCrowd} from './public/crowd.js';
import {gateStart} from './public/geography.js';
import {floorOf} from './public/bridge.js';
import {bridgeXY} from './public/peabodyFrame.js';
import {passingLines} from './public/campusSmallTalk.js';
import {followingBuffer,upcomingTurn,movingIndex} from './public/trafficFlow.js';
import {travelAdvice} from './public/missionState.js';
let buildings=0,parts=0;
for(const tile of cityTiles.values()){
 for(const [index,house] of tile.houses.entries()){
  buildings++;
  const key=[tile.i,tile.j,index].join('/');
  assert.equal(house.surveyId,key);
  const record=repairs[key];
  if(record)assert.equal(tile.outlines.filter(b=>b.surveyId===key).length,record[1].length);
 }
 for(const house of tile.outlines||tile.houses){
  parts++;
  for(const [k,r] of triangulationRings(house.rings).entries()){
   const area=r.reduce((sum,p,i)=>sum+p[0]*r[(i+1)%r.length][1]-p[1]*r[(i+1)%r.length][0],0);
   assert(k===0?area<0:area>0,house.surveyId);
  }
  if(house.flatParapet)assert.equal(roofModel(house),null);
 }
}
assert(buildings>9000&&parts>9000);
for(const ring of [[[0,0],[0,1],[1,1],[1,0]],[[0,1],[0,0],[1,0],[1,1]]]){
 const [[x,z],[a,b]]=ring;
 assert(eaveStrip(x,z,a,b,4,true,trimSide(ring,true))[0].pts[0][0]<0);
 assert(eaveStrip(x,z,a,b,4,true,trimSide(ring,false))[0].pts[0][0]>0);
}
assert.equal(canopyHeight(0,0,10,[[0,0,2,2]]),0);
assert(canopyHeight(3,0,10,[[0,0,2,2]])*.51<=2-.48);
for(const [place,where] of [['Old Gym',gateStart.spawn],['bridge',bridgeXY(0)],['downtown',cityStops.find(b=>b.id==='ryman').spawn]]){
 const sample=h=>{
  const crowd=createCrowd(),s={x:where[0],z:where[1],y:0,yaw:0,mode:'walk',climate:{hour:h,season:'winter',period:h<1?'night':'day',weather:'clear'}};
  for(let i=0;i<=20;i++)crowd.update(s,i/30,1/30);
  assert(crowd.people.every(p=>p.name&&p.role));
  assert.equal(new Set(crowd.people.map(p=>p.variant)).size,crowd.people.length);
  if(place==='bridge')assert(crowd.people.filter(p=>floorOf(p)>2&&!p.belowBridge).length>=2);
  return crowd.people.length;
 };
 const noon=sample(12),midnight=sample(.5);
 assert(noon>=30&&midnight>=8&&midnight<noon);
 console.log(place,'winter at noon / midnight',noon,midnight);
}
const person={variant:1,role:'student'};
const topics=new Set(Array.from({length:9},(_,i)=>passingLines(person,{hour:12,degrees:-3,month:12},i,0)[0]));
assert(topics.size>=4);
for(const lang of [0,1,2])assert(passingLines(person,{hour:0,degrees:-3},0,lang).every(Boolean));
assert.match(travelAdvice({meal:40,values:[78]},{degrees:-3},s=>s),/packed snack/);
const car={x:19,z:8,id:0,vx:0,vz:-1,d:4,speed:6,route:{total:100,point:t=>[t,0]}};
assert.equal(upcomingTurn(car),1);
assert(followingBuffer(8,3,true)>followingBuffer(8,3,false));
const grid=movingIndex([car]);assert(grid.hits(21,8,4,()=>true));
car.x=140;grid.reset();assert(!grid.hits(21,8,4,()=>true));
console.log(buildings,'surveyed records and',parts,'rendered parts validated');
