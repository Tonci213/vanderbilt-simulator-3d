import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {communityStops} from './public/communityStops.js';
import {background} from './public/campusData.js';
import {streetDoor} from './public/frontage.js';
import {corridorWings} from './public/hyphens.js';
import {collides,paved,distanceFrom,walks,streets,canAdvance} from './public/geography.js';
import {stopShot} from './public/visitFraming.js';
import {doorPanels} from './public/doorPanels.js';

// Exercise the same WebGL door and sign transforms without a canvas or GPU.
const cube=new T.BoxGeometry();
function node(g,geo,color,x,y,z,w,h,d){
 const m=new T.Mesh(geo,color.isMaterial?color:new T.MeshBasicMaterial({color}));
 m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
}
const tools={
 node,box:(g,c,...a)=>node(g,cube,c,...a),canvas:()=>new T.Texture(),
 group(g,x,z,a){const b=new T.Group();b.position.set(x,0,z);b.rotation.y=a;g.add(b);return b}
};
for(const p of communityStops){
 const record=background.find(b=>b.num===p.num);
 const {name,x,z,nx,nz,width,len}=streetDoor(record);
 assert.equal(name,p.name);
 assert.deepEqual([x,z],p.front);
 assert(width*1.1<len);
 assert(collides(x-.1*nx,z-.1*nz,0)&&!collides(x+nx,z+nz,.42));
 assert(distanceFrom(x,z,walks)<2);
 assert(distanceFrom(...p.spawn,walks)<.15&&distanceFrom(...p.spawn,streets)>5);
 assert(paved(...p.spawn,'park')&&!collides(...p.spawn,.89));
 assert(-nx*Math.sin(p.yaw)+nz*Math.cos(p.yaw)>.8);
 const shot=stopShot({id:p.id,p});
 const g=new T.Group();
 doorPanels(g,[record],[],tools);
 g.updateMatrixWorld(true);
 let sign;
 g.traverse(m=>{
  if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.scale.y<.8){
   assert(!sign,'duplicate '+name);sign=m
  }
 });
 assert(sign,name);
 for(const eye of [new T.Vector3(p.spawn[0],1.7,p.spawn[1]),new T.Vector3(shot.x,shot.y,shot.z)]){
  for(const u of [-.42,0,.42]){
   const target=sign.localToWorld(new T.Vector3(u,0,0));
   const ray=new T.Raycaster(eye,target.sub(eye).normalize());
   assert(ray.intersectObject(g)[0]?.object===sign,'obscured '+name)
  }
 }
}
// The original roof outline contains two halves of a bridge. Underneath it
// both sidewalk and roadway must lead to the clinic, without piercing walls.
const hosts=background.filter(b=>b.num==='130'||b.num==='129');
const wings=corridorWings(hosts);
assert.equal(wings.filter(b=>b.base>5).length,2);
assert.equal(wings.find(b=>b.num==='130').rings.length,2);
for(const x of [211,217,224]){
 assert(canAdvance({x,z:469,mode:'cart'},x,482,.89),'blocked at '+x)
}
console.log('Verified four mapped entrances, walkable approaches, legible signs and Medical Center Drive under the skybridge.');
