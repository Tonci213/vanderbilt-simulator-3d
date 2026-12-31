import assert from 'node:assert/strict';
import {approaches,junctions,cityCrossings,streetLamps,roadPhase,roadBraking,approachingLine,riderRules,turnType,forbidden,roadAt} from './public/roadControls.js';
import {furnitureTiles,fixtureFaces,displayFace} from './public/roadFurniture.js';
import {regionalCircuits} from './public/cityCircuits.js';
import {cityTiles} from './public/nashville.js';
import {entryFaces} from './public/nashvilleElevations.js';
import {crossingWindow} from './public/crosswalk.js';
import data from './public/nashvilleControls.json' with {type:'json'};

const signal=approaches.find(l=>l.site.id===145&&l.road==='Broadway');
assert(signal&&junctions.length>250&&cityCrossings.length>800&&streetLamps.some(s=>s.measured));
for(const site of junctions){
 const arms=approaches.filter(l=>l.kind===1&&l.site===site);
 for(let t=0;t<22*site.groups+site.clear+8;t+=.5){
  const phases=arms.map(l=>roadPhase(l,t));
  const moving=new Set(arms.filter((l,i)=>phases[i].vehicle!=='red').map(l=>l.axis));
  assert(moving.size<=1,'Conflicting phases at '+site.id);
  if(phases.some(p=>p.walk||p.clearance))assert.equal(moving.size,0);
  assert(phases.every(p=>p.seconds>=0&&p.untilWalk>=0))
 }
}
const site=signal.site,walkAt=22*site.groups-site.offset,greenAt=22*signal.axis-site.offset+4,redAt=walkAt+1;
assert(roadPhase(signal,greenAt).vehicle==='green');
assert(roadPhase(signal,redAt).walk&&roadPhase(signal,redAt).vehicle==='red');
const crossing=cityCrossings.find(c=>c.control===signal);
assert(crossing&&crossingWindow(crossing,redAt).walk);
assert(!crossingWindow(crossing,walkAt+8).walk&&roadPhase(signal,walkAt+8).clearance);
const ptr=(l,d)=>({x:l.x+l.dx*d,z:l.z+l.dz*d});
const actor=(l,d,speed)=>({...ptr(l,d),vx:l.dx,vz:l.dz,speed});
assert.equal(roadBraking(actor(signal,-4,2),redAt,[],[],0).reason,'red');
assert.equal(roadBraking(actor(signal,-4,2),greenAt,[],[],0),null);
assert.equal(roadBraking(actor(signal,-12,4),greenAt+12,[],[],0).reason,'yellow');
const stop=approaches.find(l=>l.kind===2&&approachingLine(l.x,l.z,l.dx,l.dz)?.l===l);
const car=actor(stop,-.1,0);
assert.equal(roadBraking(car,2,[],[],0).reason,'stop');
assert.equal(roadBraking(car,2.4,[],[],0).reason,'stop');
assert.equal(roadBraking(car,3,[],[],0),null);
const yieldLine=approaches.find(l=>l.kind===3&&approachingLine(l.x,l.z,l.dx,l.dz)?.l===l);
const yieldCar=actor(yieldLine,-1,0);
const conflicting={x:yieldLine.site.x,z:yieldLine.site.z,vx:-yieldLine.dz,vz:yieldLine.dx,speed:4};
assert.equal(roadBraking(yieldCar,1,[conflicting],[],0).reason,'yield');
assert.equal(roadBraking(yieldCar,1,[],[],0),null);
function traverse(l,time,hold,right){
 const session=riderRules(),s={mode:'bike',face:Math.atan2(l.dx,-l.dz),...ptr(l,-1)},events=[];
 function advance(dx,dz,dt){const {x,z}=s;s.x+=dx;s.z+=dz;events.push(...session.step(s,x,z,time,dt))}
 if(hold)for(let i=0;i<8;i++)advance(0,0,.1);
 for(let i=0;i<12;i++)advance(l.dx*.44,l.dz*.44,.1);
 for(let i=0;i<110;i++)advance((right?-l.dz:l.dx)*.44,(right?l.dx:l.dz)*.44,.1);
 return events
}
assert(traverse(stop,2,false,false).includes('stop'));
assert(!traverse(stop,2,true,false).includes('stop'));
assert(traverse(signal,redAt,false,false).includes('red'));
assert(!traverse(signal,greenAt,false,false).includes('red'));
assert(!traverse(signal,redAt,true,true).includes('red'));
assert(traverse(signal,redAt,false,true).includes('red'));
assert.equal(turnType(signal,-signal.dx,-signal.dz),'u');assert(forbidden(signal,'u'));
let foundWrongWay=false;
for(const [, ,one,points] of data.roads){
 if(!one||foundWrongWay)continue;
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[a,b]=points[i],len=Math.hypot(a-x,b-z);if(len<28)continue;
  const dx=-(a-x)*one/len,dz=-(b-z)*one/len,s={mode:'bike',x:(x+a)/2,z:(z+b)/2},rules=riderRules(),events=[];
  if(!roadAt(s.x,s.z,dx,dz)?.one)continue;
  for(let j=0;j<11;j++){const {x,z}=s;s.x+=dx;s.z+=dz;events.push(...rules.step(s,x,z,6,.2))}
  if(events.includes('oneWay')){assert.equal(events.filter(e=>e==='oneWay').length,1);foundWrongWay=true;break}
 }
}
assert(foundWrongWay);
const sample=new Set();
for(const tile of furnitureTiles.values())for(const prop of tile.items){
 if(sample.has(prop.kind))continue;sample.add(prop.kind);
 for(const detail of [true,false]){
  const faces=fixtureFaces(prop,detail);
  assert(faces.every(f=>f.pts.length>=3&&f.pts.every(q=>q.length===3&&q.every(Number.isFinite))),prop.kind);
  if(prop.kind==='mast'){
   assert(Math.min(...faces.flatMap(f=>f.pts.map(q=>q[1])))<.045);
   assert(faces.some(f=>f.label?.startsWith('street:')));
   const green=faces.find(f=>f.lamp===2),l=green.control;
   assert.equal(displayFace(green,22*l.axis-l.site.offset+5,false).color,green.color)
  }
 }
}
assert.equal(sample.size,8);
const doorBuildings=[...cityTiles.values()].flatMap(t=>t.houses).filter(b=>b.entries);
assert(doorBuildings.length>=10&&doorBuildings.every(b=>entryFaces(b).flat().some(f=>f.finish==='glass')));
assert(regionalCircuits.length>=100);
for(const route of regionalCircuits){
 assert.deepEqual(route.point(route.total),route.point(0));
 const a=route.point(-.02),b=route.point(.02);assert(Math.hypot(a[0]-b[0],a[1]-b[1])<=.041)
}
console.log(junctions.length+' junctions, '+approaches.length+' approaches, '+cityCrossings.length+' marked crossings and '+regionalCircuits.length+' continuous regional circuits verified.');
