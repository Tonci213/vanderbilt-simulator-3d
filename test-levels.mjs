import assert from 'node:assert/strict';
import {createLevels} from './public/levels.js';
import {building,portal,buildings} from './public/doors.js';
import {canAdvance} from './public/geography.js';
import {approaching,leaving} from './public/entryMotion.js';
import {createInterior} from './public/interiors.js';
import {floors} from './public/floorCatalog.js';
import {dormFloors} from './public/dormTours.js';
const canvas=new Proxy({measureText:t=>({width:8*t.length})},{get:(o,k)=>o[k]||(()=>canvas)});
let rows=[];
const elements=new Map();
const el=k=>{if(!elements.has(k))elements.set(k,{classList:{add(){},remove(){}},querySelector:el});return elements.get(k)};
globalThis.requestAnimationFrame=fn=>fn();
globalThis.document={createElement:()=>({getContext:()=>canvas}),querySelector:el,querySelectorAll:()=>rows,getElementById:el};
const s={mode:'walk',y:0};
const create=(q,{level})=>Object.assign(createInterior(q.id,q.name,undefined,level),{id:q.id,name:q.name});
const noop=()=>{};
const levels=createLevels({s,tr:e=>e,lang:()=>1,show:text=>{rows=[...text.matchAll(/data-level="([^"]*)"/g)].map(m=>({dataset:{level:m[1]}}))},close:noop,fx:noop,life:{active:false},rebuild:noop,notice:noop,create,release:noop,shop:{label:noop},clear:noop});
let count=0,up=0,down=0,flat=0;
for(const [id,stops] of Object.entries({...floors,...dormFloors})){
 const p=building(id),q=portal(p);
 if(dormFloors[id]){
  const d=id==='rothschild'?5.25:12;
  Object.assign(s,{x:q.x-d*Math.sin(p.yaw),z:q.z+d*Math.cos(p.yaw),yaw:p.yaw});
  for(let n=0;n<130&&!approaching(s,1);n++){
   const x=s.x+.1*Math.sin(s.yaw),z=s.z-.1*Math.cos(s.yaw);
   assert(canAdvance(s,x,z,.45),'walk to '+id);
   s.x=x;s.z=z
  }
  assert.equal(approaching(s,1)?.id,id)
 }
 s.room=create(q,{level:''});s.room.outside=[q.x,q.z,p.yaw];
 for(const row of [...stops,{key:''}]){
  levels.hud();levels.open();
  const dest=rows.find(b=>b.dataset.level===row.key);
  assert(dest,id+' button '+row.key);dest.onclick();
  const {cabin}=s.liftRide;
  assert(cabin.scene.isScene);
  const start=cabin.car.position.y;
  const phases=new Set();
  let prev=start;
  for(let i=0;i<104&&s.liftRide;i++){
   levels.tick(.14);
   phases.add(cabin.current.phase);
   const {y,door,phase}=cabin.current;
   assert((y-prev)*cabin.delta>=0);
   if(phase==='travel')assert(door>.999);
   prev=y
  }
  if(cabin.same){flat++;assert.equal(prev,start);assert.deepEqual([...phases],['hall'])}
  else{
   if(cabin.delta>0)up++;else down++;
   assert.deepEqual([...phases],['in','close','travel','open','out']);
   assert(Math.abs(prev-start-3.65*cabin.delta)<.001);
   assert.equal(cabin.current.door,0)
  }
  assert.equal(cabin.scene.children.length,0);
  assert(!s.liftRide);assert.equal(s.room.level||'',row.key);
  assert.deepEqual(s.room.outside,[q.x,q.z,p.yaw]);
  assert(s.room.clear(s.x,s.z,.42),id+' arrival '+row.key);
  assert(s.room.clear(...s.room.lift,.42),id+' lift '+row.key);
  for(let i=0;i<=36;i++)assert(s.room.clear(0,7.2+i*.11,.42),id+' exit corridor '+row.key);
  if(row.key){count++;assert(levels.exit(s.room))}
  else {s.z=10;assert(leaving(s,-1));assert(!levels.exit(s.room))}
 }
 s.room.dispose();s.room=null
}
assert.equal(levels.count,buildings.length+count);
console.log(levels.count,'spaces at',buildings.length,'locations,',count,'lift stops plus lobby. All 5 dorm approaches clear.')

assert(up&&down&&flat);console.log({up,down,flat})
