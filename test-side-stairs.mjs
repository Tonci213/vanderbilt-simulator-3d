import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {landmark} from './public/architecture.js';
import {byId,localToWorld,toLocal,canAdvance,collides} from './public/geography.js';
import {alumniApproach,alumniTurns,stairHeight} from './public/terrain.js';
import {libraryEntries} from './public/libraryFrame.js';
import {portal} from './public/doors.js';
import {approaching,startExit} from './public/entryMotion.js';
const ctx=new Proxy({measureText:s=>({width:s.length*10})},{get:(o,k)=>o[k]??(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const ray=new T.Raycaster();
function building(p,w,d){
 const model=landmark(p.id,w,d);
 model.scale.set(p.w/w,1,p.d/d);
 model.updateMatrixWorld(true);
 return (u,v,expected,handrail=false)=>{
  ray.set(new T.Vector3(u,2.7,v),new T.Vector3(0,-1,0));
  const hit=ray.intersectObject(model)[0];
  assert(hit&&Math.abs(hit.point.y-expected)<.028,p.id+' mesh '+[u,v]+': '+hit?.point.y+' expected '+expected);
  if(!handrail)assert(Math.abs(stairHeight(...localToWorld(p,u,v))-expected)<.022,p.id+' height '+[u,v])
 }
}
function walk(p,...points){
 let actor;
 for(const point of points){
  const [x,z]=localToWorld(p,...point);
  assert(!collides(x,z,.48));
  if(actor)assert(canAdvance(actor,x,z,.48),p.id+' blocked at '+point);
  actor={x,z,mode:'walk',yaw:p.yaw,y:0}
 }
 return actor
}
const p=byId.library,central=portal(p),library=building(p,50,25);
for(const e of libraryEntries){
 const {x,z,landing,run,count,top,rail,reader}=e;
 for(let i=0;i<count;i++)library(x,z+landing+run*(i+.5)/count,top*(1-i/count));
 library(x,z+reader,top);
 library(x-rail,z+.54,top+.94+.031,true);
 assert.equal(approaching(walk(p,[x,z+landing+run+.03]),1),null,'no scan at street level');
 assert.equal(approaching(walk(p,[x,z+landing+run/2]),1),null,'no scan halfway up');
 const walker=walk(p,[x,z+6],[x,z+landing+.5],[x,z+reader+.2]);
 const gate=approaching(walker,1);
 assert(gate&&gate!==central&&gate.id==='library');
 assert.equal(gate,portal(p,[walker.x,walker.z]));
 assert.equal(central,portal(p));
 const q=startExit({room:{outside:[walker.x,walker.z,walker.yaw]},z:10,x:0,yaw:Math.PI},gate,[]);
 const [a,b]=toLocal(p,q.goal.x,q.goal.z);
 assert(Math.abs(a-x)<.04&&b>z+landing+run&&stairHeight(q.goal.x,q.goal.z)===0);
 assert(!canAdvance(walker,...localToWorld(p,x+rail,z+reader),.48));
}
const hall=byId.alumni,stairs=building(hall,32,20);
const {x,steps,edge,run,top,rampWidth}=alumniApproach;
for(const {s,outside,mid,end} of alumniTurns){
 for(let i=0;i<steps;i++)stairs(outside+s*run*(i+.5)/steps,mid,1.035-i*1.02/steps);
 stairs(s*x,mid,top);
 const path=[[s*17,mid],[s*x,mid],[s*x,6.04],[0,6.04]];
 walk(hall,...path);walk(hall,...path.reverse());
 const below=walk(hall,[s*x,end+.9]);
 assert(!canAdvance(below,...localToWorld(hall,s*x,end-.5),.48));
 if(s>0)walk(hall,[28,end-rampWidth/2],[x,end-rampWidth/2],[x,6.04],[0,6.04]);
}
walk(hall,[0,edge+run+1],[0,6.04]);
console.log('Library side stair meshes, railings, two card readers and matching exits, Alumni Hall lateral turns, central flight and separate ramp verified.');
