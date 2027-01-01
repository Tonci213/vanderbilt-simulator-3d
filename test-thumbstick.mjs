import assert from 'node:assert/strict';
import {vector,makeStick,heldDirection,dpadAt,dpadVector,dpadIds} from './public/thumbstick.js';
for(let d=0;d<360;d+=5)for(const r of [1,3,5,14,25,40,69,185]){
 const a=Math.PI*d/180,v=vector(Math.cos(a)*r,Math.sin(a)*r,40);
 assert(Math.hypot(v.x,v.y)<=1.00001);
 if(r<=1.5)assert.equal(Math.hypot(v.x,v.y),0);
 else assert(Math.abs(v.x*Math.sin(a)+v.y*Math.cos(a))<1e-6)
}
// A 10px drag is useful immediately, even on the largest tablet joystick.
for(const r of [30,39,53]){
 assert.equal(vector(.8,.5,r).x,0);
 assert(vector(0,-10,r).y>.4);
 assert.equal(vector(0,-22,r).y,1);
 assert(vector(0,-4,r).y<vector(0,-10,r).y)
}
const callbacks={};
globalThis.window=globalThis.document={addEventListener(k,f){callbacks[k]=f}};
const el={getBoundingClientRect(){return {width:120,top:40,left:30,height:120}},firstElementChild:{style:{}},classList:{add(){},remove(){}},setPointerCapture(id){this.capture=id},releasePointerCapture(){this.capture=null},hasPointerCapture(i){return this.capture===i}};
const stick=makeStick(el,{admit:()=>true,advance(){},turn(){}});
for(const reset of ['orientationchange','blur','pagehide','visibilitychange','onlostpointercapture','onpointerup','onpointercancel']){
 const e={pointerId:1,button:0,clientX:90,clientY:40,preventDefault(){}};
 el.onpointerdown(e);assert(stick.held);assert.equal(stick.y,1);
 el.onpointermove({...e,pointerId:2,clientY:130});assert.equal(stick.y,1);
 el.onpointermove({...e,clientX:150,clientY:100});assert.equal(stick.x,1);
 (callbacks[reset]||el[reset])(e);assert.equal(stick.held,false);assert.equal(stick.x,0);assert.equal(stick.y,0)
}
console.log('Joystick magnitude, dead zone, multi-touch and reset passed.')

let advances=0;const events={};globalThis.window=globalThis.document={addEventListener(k,f){events[k]=f}};
let box={width:120,top:40,left:30,height:120};
const mobile={getBoundingClientRect:()=>box,firstElementChild:{style:{}},classList:{add(){},remove(){}},setPointerCapture(){throw Error('iOS interrupted capture')},hasPointerCapture:()=>false};
const touch=makeStick(mobile,{admit:()=>true,advance(){advances++},turn(){}}),e={pointerId:5,button:0,clientX:90,clientY:40,preventDefault(){}};
mobile.onpointerdown(e);assert(touch.held&&touch.y===1);box={...box,top:95};
events.pointermove({...e,clientX:150,clientY:100});assert(touch.x===1&&touch.y===0);
const before=advances;events.pointerup(e);assert(!touch.held&&advances===before+1);
mobile.onpointerdown({...e,clientY:95});const cancelled=advances;events.pointercancel(e);assert(!touch.held&&advances===cancelled);
assert.equal(heldDirection(null,'ArrowUp',55,60,{left:20,top:20,right:100,bottom:100}),'ArrowUp');
assert.equal(heldDirection('ArrowLeft','ArrowUp',55,60,{left:20,top:20,right:100,bottom:100}),'ArrowLeft');
assert.equal(heldDirection(null,'ArrowUp',180,60,{left:20,top:20,right:100,bottom:100}),'');
console.log('Short tap, cancellation, capture failure, viewport change, and arrow-gap behavior verified.');

for(const [w,h] of [[138,138],[174,174],[116,148]]){const r={left:12,right:12+w,top:54,bottom:54+h};for(const [i,id] of dpadIds.entries()){const angle=i*Math.PI/4;const x=12+w/2+Math.sin(angle)*w*.43,y=54+h/2-Math.cos(angle)*h*.43;assert.equal(dpadAt(null,x,y,r),id);const v=dpadVector([id]);assert(Math.abs(Math.hypot(v.x,v.y)-1)<1e-9);assert(Math.sign(v.x)===Math.sign(Math.round(Math.sin(angle))));assert(Math.sign(v.y)===Math.sign(Math.round(Math.cos(angle))))}assert.equal(dpadAt(null,12+w/2,54+h/2,r),'');assert.equal(dpadAt(null,-100,80,r),'')}
assert.deepEqual(dpadVector(['ArrowUp','ArrowDown']),{x:0,y:0});assert.deepEqual(dpadVector(['ArrowUp','ArrowUp']),{x:0,y:1});
console.log('Eight-way pad sectors, sliding, neutral center, opposing touches and normalized diagonals passed.');
