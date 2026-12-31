import assert from 'node:assert/strict';
import {account,createPocket} from './public/pocket.js';
import {campusStart} from './public/phone.js';
import {gateStart} from './public/geography.js';
import {vandyStops} from './public/rideRoute.js';
import {sidewalk} from './public/transport.js';
import {driveMark,courseLength} from './public/service.js';
import {floors} from './public/floorCatalog.js';

const title=['Test','Tes','Prueba'];
const sample={values:[0,0,0,0],ledger:[]};
for(const amount of [-.01,Number.MAX_SAFE_INTEGER,Infinity,NaN])assert.equal(account(sample,amount,title),false);
assert.equal(sample.ledger.length,0);
for(const amount of [1.8,-.10,-1.65,-.05])assert.equal(account(sample,amount,title),true);
assert.equal(sample.values[3],0);
assert.equal(sample.ledger.length,4);
assert(account(sample,1000,title));
assert(account(sample,12.55,title));
assert.equal(sample.values[3],1012.55);
const noop=()=>{};
let links=[],html='',snapshot,waypoint,target,alerts=[],active=false,practice=false,date='2026-12-29',jobOpened=false,history=false;
function close(){
 for(const b of links)b.isConnected=false;
 links=[];html=''
}
function show(content){
 close();html=content;
 links=Array.from(content.matchAll(/<button data-buy="(\d+)"([^>]*)>([\s\S]*?)<\/button>/g),m=>({
  dataset:{buy:m[1]},disabled:m[2].includes('disabled'),text:m[3].replace(/<[^>]+>/g,''),isConnected:true
 }))
}
function pick(text){
 const btn=links.find(b=>b.text.startsWith(text));
 assert(btn,'Missing '+text+' among '+links.map(b=>b.text).join(', '));return btn
}
function activateRow(text){
 const btn=pick(text);assert(!btn.disabled,text);btn.onclick();return btn
}
globalThis.document={getElementById:()=>null,querySelectorAll:selector=>selector==='[data-buy]'?links:[]};
const s={mode:'walk',x:0,z:0,y:0};
const game={...campusStart(),values:[60,10,20,25],meal:30,elapsed:0};
const life={get active(){return active},get sample(){return practice},state:()=>game,clock:()=>({dateKey:date}),saveGame(){snapshot=structuredClone(game)},phone:{jobs(){jobOpened=true},wallet(){history=true}}};
function walk(){if(shop.stop())s.mode='walk'}
const shop=createPocket({s,life,lang:()=>0,tr:e=>e,show,close,notice:text=>alerts.push(text),route:p=>waypoint=p,aim:k=>target=k,repaint:noop,walk,fx:noop,clear:noop});
const money=()=>game.values[3];
const at=([x,z])=>Object.assign(s,{x,z,y:0,room:null,mode:'walk'});
shop.open();assert.equal(html,'');assert.equal(shop.debit(50),false);
active=true;practice=true;shop.open();assert.equal(html,'');assert.equal(shop.debit(50),false);
practice=false;shop.open();activateRow('Find a shift');assert(jobOpened);
shop.open();activateRow('Transactions');assert(history);
shop.open();activateRow('Books, equipment');assert(pick('Group budget').disabled);
activateRow('Borrow TI-84');assert.equal(waypoint.id,'stevenson');assert.equal(target,floors.stevenson[0].key);
s.room={id:'stevenson',level:target};shop.arrive(s.room);shop.open();
activateRow('Borrow TI-84');assert(snapshot.kit.loan);assert.equal(money(),25);
activateRow('Group budget');activateRow('$19.20');assert.equal(game.values[1],10);assert(html.includes('Subtract'));
activateRow('$16.00');assert.equal(game.values[1],15);assert(pick('Group budget').disabled);
activateRow('Return TI-84');assert.equal(snapshot.kit.loan,false);
waypoint=null;activateRow('Scientific calculator');assert.equal(waypoint,null);assert.equal(money(),25);
s.room=null;shop.leave();assert.equal(waypoint.feature||waypoint.id,'bookstore');
s.room={id:'bookstore'};shop.arrive(s.room);shop.open();
const buy=activateRow('Scientific calculator');assert.equal(money(),7);assert(snapshot.kit.calculator);assert(pick('Scientific calculator').disabled);
buy.onclick();assert.equal(money(),7);
activateRow('Pencil set');assert.equal(money(),5);assert(snapshot.kit.pencil);
const shift=()=>{
 activateRow('Bookstore shift');activateRow('BIO 120 · B2');assert(html.includes('Check the course'));activateRow('BIO 120 · B7');activateRow('EDUC 203 · A5');activateRow('MATH 101 · C4');
 assert(pick('Bookstore shift').disabled)
};
shift();assert.equal(money(),17);assert.equal(game.values[0],52);assert.equal(game.elapsed,150);
date='2026-12-30';shop.open();shift();assert.equal(money(),29);assert.equal(game.values[0],44);
s.room={id:'rand'};shop.open();activateRow('Lunch');assert.equal(money(),22);assert.equal(snapshot.meal,82);assert.equal(game.values[0],68);
assert(shop.debit(145));assert.equal(shop.cents(),2055);assert(!shop.debit(2056));
console.log('Ledger cents, game access restrictions, loan/return desk, quiz, purchases, jobs, meals and bike debit verified.');
at(gateStart.spawn);
const select=label=>{shop.rides();activateRow(label)};
const offer=label=>{shop.store();activateRow(label)};
shop.rides();assert(pick('VandyRide')&&pick('Rent a scooter')&&pick('Rent a bike'));
assert(!links.some(b=>b.text.startsWith('Skateboard')||b.text.startsWith('Campus mini car')||b.text.startsWith('E-scooter')));
offer('E-scooter');assert(html.includes('Register before'));activateRow('Buy');assert(!game.kit.scooter);assert.equal(money(),20.55);
assert(account(game,160,title));
offer('E-scooter');activateRow('Buy');assert(snapshot.kit.scooter);assert(snapshot.kit.registered);assert.equal(money(),134.55);
select('E-scooter');assert.equal(s.mode,'scooter');assert(!shop.driving);
const group=Array.from({length:4},(_,i)=>({x:s.x+.3*i,z:s.z+.12*i}));
assert(!shop.permit(s.x,s.z,group));assert.equal(s.mode,'scooter');assert.match(alerts.at(-1),/Choose Walk/);
assert(shop.permit(s.x,s.z,group.map(p=>({...p,family:true}))));
shop.open();activateRow('Books, equipment');activateRow('Borrow TI-84');
assert.equal(s.mode,'scooter');assert.equal(waypoint.id,'stevenson');
walk();assert.equal(s.mode,'walk');
select('E-scooter');assert.equal(money(),134.55);walk();
offer('Campus mini car');activateRow('Get game license');activateRow('Drive through first');assert(!game.kit.license);activateRow('Stop before the stripes');activateRow('Stop and wait');assert(snapshot.kit.license);activateRow('Buy');assert(snapshot.kit.car);assert.equal(money(),44.55);
assert.equal(snapshot.receipts.car.paid,9000);assert.equal(snapshot.receipts.car.balance,4455);
shop.store();activateRow('Purchase history');assert(html.includes('Campus mini car')&&html.includes('E-scooter')&&html.includes('VU-'));
const west=vandyStops.at(-1);
at(sidewalk(west));select('Campus mini car');assert.equal(s.mode,'cart');assert(shop.driving);
// Drive from Zeppos at 60 fps. 25th Ave S is capped at 20 mph, reverse at 3 m/s.
const dt=1/60, cap=20*.44704, startX=s.x, startZ=s.z;
const travelled=()=>Math.hypot(s.x-startX,s.z-startZ);
for(let i=0;i<240;i++){
 const previous=s.speed||0;
 assert(shop.steer(dt,1,[]));
 assert(s.speed>0&&s.speed<=cap+1e-7&&s.speed<=previous+dt*4+1e-7);
}
assert(Math.abs(s.speed-cap)<1e-7);
assert(travelled()>24&&travelled()<28);
assert(!shop.stop());assert(alerts.at(-1).includes('stop'));
shop.steer(dt,0,[]);assert.equal(s.speed,0);
for(let i=0;i<180;i++){
 assert(shop.steer(dt,-1,[]));assert(s.speed<=3+1e-7);
}
assert(!shop.stop()); // Still outside the parking zone after three seconds in reverse.
for(let i=0;i<420&&travelled()>.1;i++){
 assert(shop.steer(dt,-1,[]));assert(s.speed<=3+1e-7);
}
assert(travelled()<=.1);
shop.steer(dt,0,[]);walk();assert(!shop.driving);assert.deepEqual([s.x,s.z],sidewalk(west));
shop.rides();assert(pick('E-scooter')&&pick('Rent a scooter'));
assert(shop.debit(145,'scooter'));
assert.equal(money(),43.1);assert.equal(snapshot.values[3],43.1);assert(courseLength>driveMark(west));
console.log('Vehicle funds, registration, repeat use, crowd braking, parking and separate scooter debit verified.');
