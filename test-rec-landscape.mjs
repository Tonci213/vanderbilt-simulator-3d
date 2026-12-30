import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {recGrade,recPoint,recLandscape,fieldDrop,fieldBanks,stand,seatLevel} from './public/recGrade.js';
import {fieldProps,pitches,groundsFaces} from './public/grounds21.js';
import {canAdvance,byId,collides} from './public/geography.js';
import {floorOf} from './public/bridge.js';
import {secondary} from './public/secondary.js';
import {recLite} from './public/recLite.js';
const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const near=(a,b)=>assert(Math.abs(a-b)<.001,'expected '+b+', got '+a);
const ground=new T.Mesh(recLandscape(T),new T.MeshBasicMaterial()),ray=new T.Raycaster();
function down(o,x,z){
 ray.set(new T.Vector3(x,40,z),new T.Vector3(0,-1,0));
 return ray.intersectObject(o)[0]?.point.y;
}
const actor=(u,v)=>{const [x,z]=recPoint(u,v);return {x,z,mode:'walk'}};
for(const [u,v] of [[0,-50],[1,-58.9],[1,-60],[9,-62],[10,-116],[9,-174],[-28,-121],[45,-90],[3,164],[612,183],[-270,-208]]){
 const q=actor(u,v);
 near(floorOf(q),down(ground,q.x,q.z));
}
assert.equal(floorOf(actor(3,-116)),-fieldDrop);
assert.equal(floorOf(actor(0,-53)),0);
assert(canAdvance(actor(0,-53),...recPoint(0,-105)));
assert(canAdvance(actor(0,-105),...recPoint(0,-53)));
assert(!canAdvance(actor(10,-52),...recPoint(10,-71)));
for(const v of [-157.9,-137,-115.5,-94,-73.1]){
 const target=-41.34;
 assert(canAdvance(actor(-24,v),...recPoint(target,v)));
 assert(canAdvance(actor(target,v),...recPoint(-24,v)));
 assert.equal(floorOf(actor(target,v)),stand.rise*stand.steps)
}
const props=new T.Group(),cube=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
for(const f of fieldProps){
 const o=new T.Mesh(cube,mat);
 o.position.set(f.x,f.y,f.z);o.rotation.y=f.a;o.scale.set(f.w,f.h,f.d);
 props.add(o);
}
props.updateMatrixWorld(true);
for(let i=0;i<stand.steps;i++){
 const u=stand.start-(i+.5)*stand.run;
 near(down(props,...recPoint(u,-137)),seatLevel(u));
}
assert(!canAdvance(actor(-24,-126),...recPoint(-41.34,-126)));
assert.equal(fieldProps.filter(f=>f.w===.39&&f.d===17.2&&f.floor).length,48);
for(const field of pitches){
 const q=field.point(0,0);
 assert(!collides(...q));
 near(down(ground,...q),field.id==='soccer'?-fieldDrop:0);
}
const banks=[];
fieldBanks(r=>banks.push(r));
assert.equal(banks.length,4);
let count=0;
groundsFaces(r=>{if(r.every(([x,y,z])=>Number.isFinite(x+y+z)))count++});
assert(count>1500);
const p=byId.rec,model=secondary('rec',68,40);
model.scale.set(p.w/68,1,p.d/40);model.rotation.y=p.a;model.position.set(p.x,0,p.z);model.updateMatrixWorld(true);
for(const [u,v,min] of [[58.48,112,10],[11.3,113,6],[-96,101,6.2],[42,98,20]]){
 assert(down(model,...recPoint(u,v))>=min,'missing back wing at '+u);
}
const lite=[];
recLite(p,lite,()=>{});
for(const [u,v] of [[58.48,116.52],[11.3,116.5],[-96,105.6]]){
 const [x,z]=recPoint(u,v);
 assert(lite.some(q=>Math.hypot(q.x-x,q.z-z)<.25));
}
console.log('Rec terrain, two-way approaches, five stair aisles, 48 bench sections, three playable surfaces and rear structures checked in both models.');
