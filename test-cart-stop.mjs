import assert from 'node:assert/strict';
import {obstacles,gateStart,canAdvance,collides,localToWorld,paved} from './public/geography.js';
import {cartFits,steerCart,tourFamily} from './public/party.js';
import {cartOccupants,vacantCart,paintCart} from './public/tourCart.js';
import {makeRider} from './public/riders.js';
import {createCartStop,requestFits,pickupCart} from './public/cartStop.js';
import {createWelcome} from './public/welcome.js';
const s={x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,yaw:gateStart.yaw,face:gateStart.yaw,speed:0,mode:'walk',familySize:4};
const o=pickupCart,count=obstacles.length;
assert(cartFits(o));
for(let u=-.8;u<=.8;u+=.16)for(let v=-2;v<=2;v+=.16){
 const point=localToWorld({...o,a:-o.face},u,v);
 assert(paved(...point,'ride'));assert(!collides(...point,.09))
}
assert.deepEqual(cartOccupants(vacantCart),[]);
const cart=makeRider('vandy');
cart.update(.1,0,0,{season:'winter',weather:'clear'},{familySize:vacantCart});
assert.equal(cart.group.getObjectByName('Cart driver').visible,false);
cart.update(.2,0,0,{season:'winter',weather:'clear'},{familySize:2});
assert.equal(cart.group.getObjectByName('Cart driver').visible,true);
const paint=state=>{
 let total=0;
 paintCart(state,()=>null,()=>total++,null,s.x,1.5,s.z);
 return total
};
assert(paint(o)>100);assert(paint(o)<paint({...o,parked:false}));
const els=new Map();
const el=id=>{
 if(!els.has(id))els.set(id,{setAttribute(){},append(btn){els.set(btn.id,btn)}});
 return els.get(id)
};
globalThis.innerWidth=1200;globalThis.innerHeight=900;
globalThis.document={getElementById:el,createElement:()=>({style:{setProperty(){}},setAttribute(){}})};
let calls=0;
const stop=createCartStop(s,t=>t,()=>calls++),pin=el('gateCart24');
const engine={project:()=>({x:350,y:320})};
stop.update(false);stop.label(engine);assert(pin.hidden&&!s.gateCart);
stop.update(true);stop.label(engine);assert(!pin.hidden&&s.gateCart);
assert(collides(o.x,o.z,.08));assert.equal(obstacles.length,count+1);
assert(requestFits(s));assert(collides(o.x,o.z,.08));
const guests=tourFamily(s,.02,true);assert.equal(guests.length,4);
assert(guests.every(p=>!collides(p.x,p.z,.31)));
assert(canAdvance({...s},s.x+17*Math.sin(s.yaw),s.z-17*Math.cos(s.yaw),.46));
pin.onclick();assert.equal(calls,1);
s.mode='vandy';stop.update(true);assert(pin.hidden&&!s.gateCart);assert.equal(obstacles.length,count);
assert(steerCart({...s},2,1,0));
s.mode='walk';stop.update(true);assert(!s.gateCart);
stop.update(false);stop.update(true);assert(!!s.gateCart);
stop.update(false);assert(!s.gateCart&&pin.hidden);assert.equal(obstacles.length,count);
let html='',running=false,started=0,auto=[];
globalThis.requestAnimationFrame=f=>f();
const welcome=createWelcome({s,rideCampus:kind=>auto.push(kind),life:{active:false,state:()=>({profile:{level:'undergrad'}}),entry:()=>({pitch:'First year',content:'Mission 1',caption:'Meet Maya'}),play(){},welcome(){}},family:{html:()=>'',bind(){},commit(){}},show:h=>html=h,save(){},close(){},tr:t=>t,get:(_,v)=>v,running:()=>running,begin:()=>running=true,cart:()=>started++});
welcome.intro();assert.doesNotMatch(html,/Vandy Cart|Bus Tour|rideCart24|rideBus24/);
await el('begin21').onclick();assert(running);assert.deepEqual(auto,[]);
welcome.plan();assert(html.includes('autoCart21'));el('autoCart21').onclick();el('autoBus21').onclick();
assert.deepEqual(auto,['vandy','busTour']);
el('cart21').onclick();assert.equal(started,1);
welcome.game();assert.doesNotMatch(html,/Vandy Cart|rideCart24|rideBus24|autoCart21|autoBus21/);
console.log('Tour-only cart, Old Gym clearance, on-campus controls and guests passed.');
