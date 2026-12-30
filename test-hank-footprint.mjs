import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {background,buildings} from './public/campusData.js';
import {byId,canAdvance,collides,localToWorld,toLocal} from './public/geography.js';
import {addSurroundings} from './public/surroundings.js';
import {decorate} from './public/details.js';
import {portal} from './public/doors.js';

const p=byId.hank;
const ring=buildings.find(b=>b.num==='280').rings[0].map(q=>toLocal(p,...q));
assert.equal(p.wings.length,4);
assert(p.wings.every(b=>b.h===21));
const ctx=new Proxy({measureText:s=>({width:s.length*10})},{get:(o,k)=>o[k]??(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const cube=new T.BoxGeometry(),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
function node(g,geo,color,x,y,z,w,h,d){
 const m=new T.Mesh(geo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);
 return m
}
const box=(g,c,...args)=>node(g,cube,c,...args);
const post=(g,c,x,y,z,r,h)=>box(g,c,x,y,z,2*r,h,2*r);
const walls=new T.Group(),trim=new T.Group();
addSurroundings(walls,background.filter(b=>b.num==='280'),box,post,node);
decorate(trim,{...p,w:p.modelW,d:p.modelD},box,post,node);
trim.scale.set(p.w/p.modelW,1,p.d/p.modelD);
walls.updateMatrixWorld(true);trim.updateMatrixWorld(true);
const ray=new T.Raycaster();
for(const sign of [-1,1]){
 const q=sign*23;
 const [x,z]=localToWorld(p,q,15);
 ray.set(new T.Vector3(x,8,z),new T.Vector3(-Math.sin(p.a),0,-Math.cos(p.a)));
 const hit=ray.intersectObject(walls)[0];
 const i=ring.findIndex(([u,v],i)=>v>11&&u<q&&ring[i+1][0]>q);
 const [u,v]=ring[i],[a,b]=ring[i+1],face=v+(b-v)*(q-u)/(a-u);
 assert(Math.abs(15-hit.distance-face)<.01,'front wall follows the surveyed edge');
 ray.set(new T.Vector3(q,24,15),new T.Vector3(0,0,-1));
 const gable=ray.intersectObject(trim).find(h=>h.object.geometry!==cube);
 assert(gable&&Math.abs(gable.point.z-face)<.2,'gable above front wall');
 for(const u of [17,23,29]){
  for(const v of [9,10.9,-10.9])assert(collides(...localToWorld(p,sign*u,v),.05));
  assert(!collides(...localToWorld(p,sign*u,12),.48));
 }
 for(const u of [14,31])assert(!collides(...localToWorld(p,sign*u,9.5),.48));
}
const start=localToWorld(p,0,23),end=portal(p).spot;
const actor={x:start[0],z:start[1],mode:'walk'};
for(let i=1;i<=60;i++){
 const [x,z]=start.map((v,j)=>v+(end[j]-v)*i/60);
 assert(canAdvance(actor,x,z,.48),'central door approach');
 actor.x=x;actor.z=z;
}
console.log('Hank Ingram 280 matched both front walls, gables, four wing bounds and door approach.');
