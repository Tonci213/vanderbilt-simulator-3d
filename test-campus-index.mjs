import assert from 'node:assert/strict';
import {buildings as outlines} from './public/campusData.js';
import {buildings,roomKey,portal} from './public/doors.js';
import {mapPlaces,mapMatch,buildingNumbers,matchNumber,arrivalPoint,footprintOwner,footprintPlace,pinCenter,campusTerms} from './public/campusIndex.js';
import {collides,bounds} from './public/geography.js';
import {drawMap,pickMap} from './public/map.js';
import {renderStory} from './public/placeStory.js';
import {guideId,catalogue} from './public/audioStudio.js';
assert.equal(mapPlaces.length,52);
assert.equal(new Set(mapPlaces.map(p=>p.id)).size,52);
for(const p of buildings){
 const dest=mapMatch(p);
 assert.equal(dest.id,roomKey(p));
 assert.deepEqual(arrivalPoint(dest),portal(p).spot);
}
const byNum=n=>mapPlaces.filter(p=>buildingNumbers(p).includes(matchNumber(n))).map(p=>p.id);
for(const [code,id] of Object.entries({'23b':'zerfoss','89':'bcm','254':'schulman','130':'clinic','1':'rand','Gedung 121':'rand','SC 2':'stevenson','7':'admissions','20':'library','111':'wellness','152':'curb','531':'usn','280':'hank'})){
 assert.deepEqual(byNum(code),[id]);
}
assert.deepEqual(byNum('161'),['magnolia','sgs']);
assert.deepEqual(byNum('19'),['benton','divinity']);
assert(campusTerms(mapMatch({id:'rand'})).includes('Rand Hall'));
assert.deepEqual(arrivalPoint({bus:true,id:'library',spawn:[0,1]}),[0,1]);
assert.deepEqual(arrivalPoint({rental:true,id:'library',spawn:[2,3]}),[2,3]);
function inside({x,z},r){
 return r.reduce((v,[a,b],i)=>{
  const [c,d]=r.at(i-1);
  return (b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a?!v:v
 },false)
}
const noop=()=>{};
globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}};
function element(){
 const canvas={width:1500,height:1250,getBoundingClientRect(){return {left:0,top:0,width:this.width,height:this.height}}};
 const ctx=new Proxy({canvas,measureText:t=>({width:String(t).length*17})},{get:(t,k)=>t[k]||noop});
 canvas.getContext=()=>ctx;return canvas;
}
globalThis.document={createElement:element};
const canvas=element(),[w,e,n,s]=bounds,k=Math.min(canvas.width/(e-w),canvas.height/(s-n));
const player={x:-60,z:-320,yaw:1};
const pick=(x,z)=>pickMap({currentTarget:canvas,clientX:x+canvas.width/2,clientY:z+canvas.height/2});
drawMap(canvas,player,new Set(),null,true);
for(const [i,p] of mapPlaces.entries()){
 assert.equal(p.i,i);
 const center=pinCenter(p);
 assert.equal(pick((center.x-(w+e)/2)*k,(center.z-(n+s)/2)*k)?.id,p.id);
 if(!['soccer','track','fields','lawn'].includes(p.id)){
  const geo=outlines.filter(b=>footprintPlace(b)===footprintOwner(p));
  assert(geo.some(b=>b.rings.reduce((v,r)=>v!==inside(center,r),false)),p.id);
 }
 assert(!collides(...arrivalPoint(p),.48),p.id);
 if(p.outside)assert.deepEqual(arrivalPoint(p),p.spawn);
 if(p.mapOnly){
  assert(catalogue().some(e=>e.id===guideId(p)),p.id);
  assert(!collides(...p.spawn,.48),p.id);
 }
 for(const l of [0,1,2]){
  const html=renderStory(p,l);
  assert(html.length>220&&!html.includes('undefined'),p.id);
 }
}
for(const p of mapPlaces){
 drawMap(canvas,player,new Set(),null,true,p,4);
 assert.equal(pick(0,0)?.id,p.id);
}
console.log('52 pins at overview and 4×, 48 mapped buildings or complexes, 42 in-game entrances, 10 exterior approaches, 156 localized guides.');
