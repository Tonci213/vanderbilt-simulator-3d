import assert from 'node:assert/strict';
import {createPass} from './public/pass.js';
import {majors,normalizeLook} from './public/looks.js';
import {reader3D, colors, cameraState} from './public/transitScene.js';
import * as T from './public/three.module.min.js';
import {collides} from './public/geography.js';
import {sidewalk} from './public/transport.js';
import {vandyStops} from './public/rideRoute.js';
import {service} from './public/service.js';
import {routeMap} from './public/routeMap.js';

const scanner=reader3D(),device=new T.Box3().setFromObject(scanner.group);
assert(device.min.y>1 && device.max.y<1.7,'No freestanding scanner posts');
assert.deepEqual(Object.keys(colors).sort(),['blue','green','red','yellow']);
scanner.dispose();
const {fleet}=service();
for(const st of vandyStops){
 const [x,z]=sidewalk(st);
 assert(!collides(x,z,.42));assert(Math.hypot(x-st.x,z-st.z)>.65);
 for(const dest of vandyStops)if(dest!==st){
  for(const lang of [0,1,2]){
   const html=routeMap({x,z,fleet},st,dest,(...args)=>args[lang]);
   assert(!/undefined|NaN/.test(html));assert.equal(html.match(/data-ride-stop=/g).length,vandyStops.length)
  }
 }
}
for(const bus of fleet)for(let seat=0;seat<3;seat++){
 for(let i=0;i<=32;i++){
  const v=cameraState({onBus:{bus,seat,progress:i/32}});
  assert(Number.isFinite(v.x+v.y+v.z+v.yaw+v.pitch))
 }
}
console.log('Door readers, shuttle cameras, curb placements and route maps verified.');

const timers=new Map();
class Element extends EventTarget{
 dataset={};classList={add(){}};style={setProperty(){}};
 isConnected=true;
 querySelector(k){return get(k)}
 closest(){return dialog}
 focus(){}
 setAttribute(k,v){this[k]=v}
 getBoundingClientRect(){return {left:20,top:20,right:80,bottom:120}}
}
const elements=new Map(),get=k=>{
 if(!elements.has(k))elements.set(k,new Element());
 return elements.get(k)
};
const dialog=get('dialog');
globalThis.window=new Element();
globalThis.document={querySelector:get};
globalThis.MutationObserver=class{observe(){}disconnect(){}};
globalThis.matchMedia=()=>({matches:false});
globalThis.setTimeout=(f,ms)=>{timers.set(ms,f);return ms};
globalThis.clearTimeout=id=>timers.delete(id);
function flush(){for(const [ms,fn] of timers){timers.delete(ms);fn()}}
const tr=(en,id)=>id;
let latest;
const s={avatar:{}};
const pass=createPass({s,tr,show:html=>{latest=html;dialog.open=true},close:()=>dialog.open=false});
for(const gender of ['male','female'])for(const major of Object.keys(majors)){
 s.avatar=normalizeLook({major,gender,name:'Rani'});
 const card=pass.card();assert(card.includes('Rani'));assert(card.includes(majors[major][1]));assert(card.includes('KHUSUS GIM'))
}
function click(key){get(key).dispatchEvent(new Event('click'))}
for(const kind of ['bus','door']){
 let accepted=0,cancelled=0;
 const lights=[];
 const scan=()=>pass.tap({kind,label:'Test',onLight:c=>lights.push(c),onSuccess:()=>accepted++,onCancel:()=>cancelled++});
 scan();assert(latest.includes('vpReader'));assert.equal(lights.at(-1),'yellow');
 click('#vpWithout');assert.equal(lights.at(-1),'red');assert.equal(accepted,0);
 click('#vpTap');click('#vpTap');flush();assert.equal(accepted,1);
 assert.deepEqual(lights,['yellow','red','yellow','green']);assert(!dialog.open);
 scan();click('#vpTap');click('#vpCancel');flush();assert.equal(accepted,1);assert.equal(cancelled,1);assert.equal(lights.at(-1),'yellow');
}
console.log('Card rendering, denial, retry, successful scan, double taps and cancellation verified for doors and shuttles.');
