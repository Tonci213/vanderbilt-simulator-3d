// Test mapping in Node without a browser. The real map code stores pointer
// hit targets independently of the drawing API, so check each pin at two zooms.
import assert from 'node:assert/strict';
import {places,bounds,collides,canAdvance,byId,paved} from './public/geography.js';
import {visitPoints,nearbyPoint} from './public/visitPoints.js';
import {viewFor,stops} from './public/tourRoute.js';
import {tourText,tourSheet} from './public/tourDetails.js';
import {routeTo} from './public/walking.js';
import {drawMap,pickMap} from './public/map.js';
assert.equal(places.length,34);
assert.equal(visitPoints.length,44);
assert.equal(new Set(visitPoints.map(p=>p.id)).size,44);
assert.deepEqual(stops[2].point,[19,-280]);
const recStop=stops[14].point;
assert(paved(...recStop,'ride'),'Rec Center stop must be on pavement');
assert(Math.hypot(recStop[0]-byId.rec.door[0],recStop[1]-byId.rec.door[1])<30,'Rec Center doorway within walking distance');
assert(!nearbyPoint(...stops[14].point));
assert(!nearbyPoint(...byId.magnolia.door));
assert(!nearbyPoint(...byId.alumni.door));
const extra=visitPoints.slice(places.length);
const noop=()=>{};
globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}};
function sheet(){
 const canvas={width:1500,height:1320,getBoundingClientRect(){return {left:0,top:0,width:this.width,height:this.height}}};
 const ctx=new Proxy({canvas,measureText:t=>({width:String(t).length*17})},{get:(t,k)=>t[k]||noop});
 canvas.getContext=()=>ctx;return canvas;
}
globalThis.document={createElement:sheet};
const canvas=sheet(),[west,east,north,south]=bounds;
const k=Math.min(canvas.width/(east-west),canvas.height/(south-north));
const s={x:150,z:-87,yaw:.15};
drawMap(canvas,s,new Set(),null,true);
const pick=(x,z)=>pickMap({currentTarget:canvas,clientX:x+canvas.width/2,clientY:z+canvas.height/2});
for(const p of extra){
 assert.equal(pick((p.x-(west+east)/2)*k,(p.z-(north+south)/2)*k),p);
}
for(const p of extra){
 assert(p.outside&&p.record.short.length===3&&p.record.more.length===3);
 for(const lang of [0,1,2]){
  const sheet=tourSheet(p,lang);
  assert(sheet.description&&sheet.facts&&sheet.sources.length>=2);
  assert(tourText(p,lang).length>65);
 }
 assert.equal(visitPoints[p.i],p);
 assert.equal(nearbyPoint(...p.spawn),p);assert.equal(nearbyPoint(p.x,p.z),p);
 assert.equal(viewFor(p).entry,stops[p.nearIndex-1]);
 assert.equal(viewFor(p).exact,p.id==='lawn');
 assert(!collides(...p.spawn,.89));
 drawMap(canvas,s,new Set(),null,true,p,3);
 assert.equal(pick(0,0),p);
 for(const mode of ['walk','cart']){
  const [x,z]=viewFor(p).entry.point,start={x,z,mode},path=routeTo(start,p.spawn);
  assert(path.length>=2);
  for(const [u,v] of path.slice(1)){
   assert(canAdvance(start,u,v,mode==='cart'?.89:.42),p.id+' departure '+mode);
   start.x=u;start.z=v;
  }
 }
}
console.log('44 markers, ten outdoor routes on foot and by cart, YouVisit assignments and overview and zoomed map hit targets passed.');
