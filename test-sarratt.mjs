import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {byId,canAdvance,localToWorld,toLocal,collides} from './public/geography.js';
import {portal} from './public/doors.js';
import {stairHeight} from './public/terrain.js';
import {secondary} from './public/secondary.js';
const p=byId.rand,q=portal(p),[u,v]=toLocal(p,...q.spot);
assert(Math.abs(u)<.0001&&v>17.4&&v<17.8,'reader should be centered on the doors');
const world=(x,z)=>localToWorld(p,x,z);
function walk(a,b){
 const [x,z]=world(...a);
 assert(!collides(x,z,.48)&&canAdvance({x,z,mode:'walk'},...world(...b),.48),a+' to '+b);
}
walk([0,35],[0,v]);
walk([-19.4,24.2],[-4.75,24.2]);
walk([-4.75,24.2],[-4.75,18.45]);
walk([-16,18.45],[16,18.45]);
for (const pt of [[6.4,21.1],[-10.7,21.1],[7.45,23.9],[4,24.5],[-10,25.45]])assert(collides(...world(...pt),.27));
const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=secondary('rand',53,25);
scene.scale.set(p.w/53,1,p.d/25);
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
let count=0;
function touch(x,z){
 const y=stairHeight(...world(x,z));
 ray.set(new T.Vector3(x,y+1.95,z),down);
 const surface=ray.intersectObject(scene)[0]?.point.y;
 assert(Math.abs(surface-y)<.012,'ground '+x+','+z+' expected '+y+' saw '+surface);
 count++;
}
for(let x=-17.8;x<=-4.68;x+=.076)touch(x,24.23);
for(let z=17.53;z<26;z+=.11)touch(0,z);
for(let x=-17.5;x<=17.5;x+=.16)touch(x,18.55);
ray.set(new T.Vector3(9,1.1,18.9),new T.Vector3(0,1,0));
assert(ray.intersectObject(scene)[0]?.point.y>4.5,'headroom at covered walk');
console.log('Sarratt 3D, ramp, terrace, landing and seven steps aligned at '+count+' positions');
