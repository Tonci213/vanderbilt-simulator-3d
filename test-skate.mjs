import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account,createPocket} from './public/pocket.js';
import {campusStart} from './public/phone.js';
import {gateStart} from './public/geography.js';
import {savedWallet} from './public/savedWallet.js';
import {boardPrice,skateDrive,deckId} from './public/skate.js';
import {makeRider} from './public/riders.js';
import {ridingSurface} from './public/bikeSafety.js';
import {streetActor} from './public/impact.js';

test('My ride owns one board, changes finishes for free and saves balance + inventory',()=>{
 const store={},noop=()=>{},get=k=>store[k],set=(k,v)=>store[k]=v;
 const [x,z]=gateStart.spawn,s={mode:'walk',x,z,y:0,yaw:0};
 let buttons=[],game={...campusStart(),values:[70,10,22,17.99]},mounts=0;
 const wallet=savedWallet(get,set);wallet.load(game);
 const life={active:true,sample:true,state:()=>game,phone:{jobs:noop},saveGame(){
  wallet.persist(game);set('campusLife1',JSON.stringify(game))
 }};
 const close=()=>{for(const b of buttons)b.isConnected=false;buttons=[]};
 const show=html=>{
  close();
  buttons=Array.from(html.matchAll(/<button[^>]*data-(buy|deck)="(\d+)"[^>]*>([\s\S]*?)<\/button>/g),m=>({
   dataset:{[m[1]]:m[2]},text:m[3].replace(/<[^>]+>/g,''),isConnected:true
  }))
 };
 const pick=key=>{
  const b=buttons.find(b=>b.text.startsWith(key));
  assert(b,'Missing '+key+' among '+buttons.map(b=>b.text));b.onclick();return b
 };
 const prev=globalThis.document;
 globalThis.document={getElementById:()=>null,querySelectorAll:key=>buttons.filter(b=>key==='[data-'+Object.keys(b.dataset)[0]+']')};
 try{
  const shop=createPocket({s,life,tr:a=>a,lang:()=>0,clear:noop,show,close,notice:noop,repaint:noop,fx:noop,beforeSkate:()=>mounts++,walk:()=>s.mode='walk'});
  const select=()=>{shop.rides();pick('Skateboard')};
  shop.rides();assert.equal(buttons.length,0);life.sample=false;
  select();pick('Buy skateboard');assert.equal(game.values[3],17.99);assert(!game.kit.skate);
  assert(account(game,.01,['Shift','Kerja','Turno']));
  pick('Tidal Blue');const old=pick('Buy skateboard');old.onclick();
  assert.equal(game.values[3],0);assert(game.kit.skate);assert.equal(game.kit.skateFinish,1);
  assert.equal(game.ledger.filter(l=>l.amount===-boardPrice).length,1);
  game=JSON.parse(get('campusLife1'));wallet.load(game);
  game=wallet.restart(game,{...campusStart(),values:[77,0,0,25]});
  assert(game.kit.skate);assert.equal(game.kit.skateFinish,1);assert.equal(game.values[3],0);
  for(const key of ['room','onBus','entry','drone','rentalKind','incident']){
   s[key]=true;select();pick('Ride skateboard');assert.equal(s.mode,'walk');delete s[key]
  }
  for(let r=1;r<100;r++){s.x=x+r;if(!ridingSurface(s,s.x,z))break}
  assert(!ridingSurface(s,s.x,z));select();pick('Ride skateboard');assert.equal(s.mode,'walk');
  s.x=x;select();pick('Ride skateboard');assert.equal(s.mode,'skate');assert.equal(mounts,1);
  assert.equal(s.skateFinish,1);assert(streetActor(s));assert.equal(shop.permit(x,z,Array(4).fill({x,z})),false);
  select();pick('Afterglow');assert.equal(s.skateFinish,2);assert.equal(JSON.parse(get('campusLife1')).kit.skateFinish,2);
  pick('Pick up');assert.equal(s.mode,'walk');assert.equal(game.values[3],0)
 }finally{globalThis.document=prev}
});

test('board coasts, brakes without reversing and slows on wet ground',()=>{
 const s={speed:4},go=skateDrive(s,.1,1,false),coast=skateDrive(s,.1,0,false),brake=skateDrive(s,.1,-1,false);
 assert(go.pushing&&!coast.pushing&&!brake.pushing);
 assert(go.throttle>coast.throttle&&coast.throttle>brake.throttle);
 assert.equal(skateDrive(s,.4,-1,true).throttle,0);
 assert(skateDrive(s,.1,1,true).max>go.max);
 assert(skateDrive({...s,climate:{weather:'rain'}},.1,1,false).max<go.max);
 for(const n of [-1,3,1.4,Infinity,NaN])assert.equal(deckId(n),0)
});

test('skater plants the lead foot, pushes off, glides and steers both trucks',()=>{
 const rider=makeRider('skate'),root=rider.group;
 const trucks=root.getObjectsByProperty('name','Skate truck'),wheels=root.getObjectsByProperty('name','Skate wheel');
 assert.equal(wheels.length,4);assert.equal(trucks.length,2);
 const colors=root.getObjectByName('Skate deck').children[0].geometry.attributes.color;
 const original=colors.array.slice();
 let low=Infinity,high=0;
 for(let i=1;i<=125;i++){
  rider.update(i/60,4,.7,undefined,{skatePush:i<50,skateFinish:2});root.updateMatrixWorld(true);
  const ankle=root.getObjectByName('Push ankle').matrixWorld.elements;
  low=Math.min(low,ankle[13]);high=Math.max(high,ankle[13]);
  assert(Math.abs(root.getObjectByName('Lead ankle').matrixWorld.elements[13]-.194)<.002);
  if(ankle[13]<.1)assert(ankle[12]>.19)
 }
 assert(low<.091&&high>.22);
 assert(Math.abs(root.getObjectByName('Push ankle').matrixWorld.elements[13]-.194)<.002);
 assert(trucks[0].rotation.y*trucks[1].rotation.y<0);
 assert(wheels.every(w=>Math.abs(w.rotation.x)>.001));
 assert.notDeepEqual(colors.array,original);
 root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
})
