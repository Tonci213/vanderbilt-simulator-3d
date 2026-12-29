import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {courtyardLife,panoramaBreeze} from './public/courtyardLife.js';

const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1.55,.25,170),tick=courtyardLife(scene);
const groups=scene.children.filter(o=>o.isGroup);
assert.equal(groups.length,12);
for(let i=0;i<240;i++){
 const t=i*.65;
 if(i===120){camera.aspect=.65;camera.fov=64}
 tick(t,t*.041,camera);
 const active=groups.filter(g=>g.visible);
 if(!i)assert(active.some(g=>g.children.some(o=>o.name.startsWith('Rider bike'))));
 for(const [j,g] of active.entries()){
  assert(g.position.length()>9 && g.position.length()<13);
  assert.equal(g.children.length,2);
  for(const k of active.slice(j+1))assert(g.position.distanceTo(k.position)>.9);
 }
}
assert(groups.every(g=>g.children.length===2));
scene.updateMatrixWorld(true);
scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
assert(scene.getObjectByName('Swifts').geometry.attributes.position.array.every(Number.isFinite));
assert(scene.getObjectByName('Ginkgo leaves').instanceMatrix.array.every(Number.isFinite));
const ctx=new Proxy({},{get:(o,k)=>o[k]||((...args)=>args.forEach(v=>assert(Number.isFinite(v))))});
panoramaBreeze(ctx,800,600,7,0);
console.log('Courtyard motion, cyclist clearance and panorama fallback passed');
