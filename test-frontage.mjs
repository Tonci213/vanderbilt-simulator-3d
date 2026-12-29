// Geometry regressions for fitted signs, including the nested Commons shell.
import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {lots} from './public/geography.js';
import {building,buildings,portal,doorNear} from './public/doors.js';
import {buildingPlaques,clearLamp} from './public/frontage.js';
import {doorPanels} from './public/doorPanels.js';
import {approachLamps,plantGardens} from './public/streetscape.js';
import {decorate,customHall} from './public/details.js';
import {entrance} from './public/entrance.js';
import {tourBuilding} from './public/tourBuildings.js';
import {secondary} from './public/secondary.js';

// Exercise the real models and transforms without a GPU.
globalThis.document={createElement(){
 const ctx=new Proxy({measureText:t=>({width:8*t.length})},{get:(obj,k)=>obj[k]??(()=>ctx)});
 return {getContext:()=>ctx}
}};
const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,8);
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
function node(g,geo,color,x,y,z,w,h,d){
 const mesh=new T.Mesh(geo,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);g.add(mesh);
 return mesh
}
const box=(g,c,...args)=>node(g,cube,c,...args);
const post=(g,c,x,y,z,r,h)=>node(g,pole,c,x,y,z,r,h,r);
function group(g,x,z,a=0){
 const child=new T.Group();g.add(child);child.position.set(x,0,z);child.rotation.y=a;
 return child
}
function shell(lot){
 const p={...lot,w:lot.modelW,d:lot.modelD},g=new T.Group();
 const {x,z,a,w,d,id,feature}=p;
 if(feature==='admissions')entrance(g,box,post,node,group);
 else if(id==='commons'){
   const model=secondary(id,44,23);
   model.scale.set(lot.w/44,1,lot.d/23);model.rotation.y=a;model.position.set(x,0,z);g.add(model);
 }else{
   const b=group(g,x,z,a);b.scale.set(lot.w/w,1,lot.d/d);
   if(feature)tourBuilding(b,p,box,post,node);
   else if(!customHall(b,p,box,post,node)){
     if(id!=='hawkins'){
       box(b,1,0,p.h/2,0,w,p.h,d);
       box(b,1,0,2.05,d/2,4,4.1,.7);
       box(b,1,0,1.75,d/2+.36,3,3.5,.12);
     }
     decorate(b,p,box,post,node);
   }
 }
 g.updateMatrixWorld(true);
 return g
}
const plates=buildingPlaques(lots);
assert.equal(plates.length,26);
let rays=0;
for(const sign of plates){
 const g=shell(building(sign.id));
 const panel=new T.Group();
 doorPanels(panel,[],[building(sign.id)],{box,node,group,canvas:()=>new T.Texture()});
 panel.updateMatrixWorld(true);
 const out=new T.Vector3(Math.sin(sign.a),0,Math.cos(sign.a));
 const across=new T.Vector3(out.z,0,-out.x);
 for(const row of [-.499,0,.499])for(let i=0;i<=12;i++){
   // Half a millimetre off the seam of the two centre cylinder triangles.
   const origin=new T.Vector3(sign.x,sign.y+row*sign.height,sign.z)
     .addScaledVector(out,10).addScaledVector(across,(i/12-.5)*.998*sign.width+.0005);
   const ray=new T.Raycaster(origin,out.clone().negate());
   const hit=ray.intersectObject(g)[0],signHits=ray.intersectObject(panel);
   assert(signHits.length&&hit&&hit.distance>signHits[0].distance,sign.id+' obscured caption');
   if(!row)assert(hit.distance<signHits.at(-1).distance,sign.id+' detached mounting');
   rays++;
 }
}
assert.equal(buildings.length,42);
for(const p of buildings){
 const q=portal(p);
 assert.equal(doorNear({x:q.x,z:q.z})?.id,q.id);
}
const reserved=[];
for(const [x,z] of approachLamps){
 assert(clearLamp(x,z,reserved),'Lamp conflicts with path, stairs, entry or another light');
 reserved.push([x,z]);
 const clear=r=>(a,b)=>assert(Math.hypot(a-x,b-z)>r,'Lamp conflicts with planting');
 plantGardens(clear(3.2),clear(1));
}
console.log(plates.length,'plaques,',rays,'sightlines,',buildings.length,'usable doors,',reserved.length,'fixed approach lights');
