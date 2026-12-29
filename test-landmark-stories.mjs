import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {byId,localToWorld,collides,canAdvance} from './public/geography.js';
import {stairHeight} from './public/terrain.js';
import {kirklandPath} from './public/kirklandSteps.js';
import {landmark} from './public/architecture.js';
import {viewCoordinates} from './public/facadeViews.js';
import {visitPoints} from './public/visitPoints.js';
import {stops} from './public/tourRoute.js';
import {storyFor,renderStory} from './public/placeStory.js';
import {outfitFor,normalizeLook} from './public/looks.js';
import {createWardrobe} from './public/wardrobe.js';

const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=landmark('kirkland',42,22),hall=byId.kirkland;
scene.scale.set(hall.w/42,1,hall.d/22);
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const world=(u,v)=>localToWorld(hall,u,v);
let contacts=0;
for(const sign of [-1,1]){
 const path=[[sign*17.55,17],...Array.from({length:150},(_,i)=>kirklandPath(sign,(149.5-i)/150)),[sign*12.95,11.44],[sign*9.45,11.44]];
 for(const dir of [path,[...path].reverse()]){
  const [x,z]=world(...dir[0]);
  const actor={x,z,mode:'walk'};
  for(const [u,v] of dir.slice(1)){
   const [x,z]=world(u,v);
   assert(canAdvance(actor,x,z,.46),'steps '+[u,v]);
   Object.assign(actor,{x,z});
   const y=stairHeight(x,z);
   if(y){
    ray.set(new T.Vector3(u,y+.65,v),down);
    const observed=ray.intersectObject(scene,true)[0]?.point.y;
    assert(Math.abs(observed-y)<.005,'Kirkland stair contact '+[u,v,observed,y]);contacts++
   }
  }
 }
 for(let i=0;i<15;i++){
  const [u,v]=kirklandPath(sign,(i+.5)/15);
  const [x,z]=world(u,v);
  assert(!canAdvance({x,z,mode:'walk'},...world(13.04*sign,15.95),.42))
 }
}
for(const {x,z} of Object.values(viewCoordinates))assert(!collides(x,z,.52));
assert.equal(stairHeight(viewCoordinates.rPorch.x,viewCoordinates.rPorch.z),1.08);
for(const p of [...visitPoints,...stops])for(let lang=0;lang<3;lang++){
 const detail=storyFor(p,lang),html=renderStory(p,lang);
 assert(detail.paragraphs.length>=2);
 assert(detail.paragraphs.every(t=>t.length>18));
 assert.match(html,/google.com\/maps/);assert.equal(html.includes("YouVisit 360°"),detail.exact);
 assert(!/undefined|NaN|<button|\[object Object\]/.test(html),p.name);
 assert(html.lastIndexOf('</p>')<html.indexOf('<a href'));
 if(p.id==='lawn'||p.name==='Alumni Lawn')assert(html.includes('Rites of Spring')&&html.includes('Founders Walk'));
}
const current='winter',state={season:'summer',draft:normalizeLook({outfit:2})};
const w=createWardrobe({state,lang:()=>1,tr:(en,id)=>id,current});
let event;
w.bind({addEventListener:(_,f)=>event=f},()=>{});
const click=(key,dataset)=>event({target:{closest:q=>q===key?{dataset}:null}});
const fit=(k,v)=>click('[data-fit]',{fit:k,style:v});
fit('bottom','skirt');fit('bottomColor','4');fit('color','6');
const saved=normalizeLook(JSON.parse(JSON.stringify(state.draft)));
assert.deepEqual(outfitFor(saved,'summer'),{top:'summer',bottom:'skirt',bottomColor:4,color:6});
assert.equal(outfitFor(saved,'winter').bottom,'pants');
click('[data-apply-all]');state.season='fall';click('[data-reset-one]');
assert.equal(outfitFor(state.draft,'winter').bottom,'skirt');assert.equal(outfitFor(state.draft,'fall').bottom,'pants');
assert.equal(outfitFor(saved,'winter').top,'winter');
console.log(contacts+' Kirkland tread contacts, both approaches, 12 viewpoints, 195 inline descriptions and seasonal clothing saves verified.');

