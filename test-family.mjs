import {familyRoles,familyLook,resolveWear,normalizeLook} from './public/looks.js';
import assert from 'node:assert/strict';
import {createFamily} from './public/family.js';
import {tourFamily,guestVariants} from './public/party.js';
import {gateStart,collides,canAdvance} from './public/geography.js';
import {createCrowd,names} from './public/crowd.js';
import {syncFleet} from './public/rentals.js';
import {approachTracker,findHost} from './public/meeting.js';
import {encounter} from './public/bikeSafety.js';
import {makeRider} from './public/riders.js';
import {cartOccupants,paintCart} from './public/tourCart.js';

const [x,z]=gateStart.spawn;
const state={x,z,yaw:gateStart.yaw,y:0,speed:0,mode:'walk',climate:{season:'spring',period:'day',weather:'clear'}};
const saved=new Map([['party','2']]);
let lang=1;
const config={s:state,get:(k,f)=>saved.get(k)??f,save:(k,v)=>saved.set(k,v),tr:(...labels)=>labels[lang]};
const family=createFamily(config);
const buttons={},output={},choices={};
for(const action of ['solo','with',...familyRoles])buttons[action]={setAttribute(name,value){this[name]=value}};
const dom={querySelector:selector=>selector==='output'?output:selector==='#familyChoices'?choices:buttons[selector.split('"')[1]]};
globalThis.document={querySelector:()=>dom};
assert.equal(family.apply('tour'),2);
assert.deepEqual(state.familyRoles,['father','mother']);
assert.equal(cartOccupants(state.familySize).length,3);
assert.equal(family.apply('game'),0);
assert.deepEqual(tourFamily(state,0,false),[]);
assert.deepEqual(state.familyRoles,[]);
assert.equal(familyRoles.length,8);
for(const [idx,text] of ['With family','Bersama keluarga','En familia'].entries()){
 lang=idx;
 const html=family.html('tour');
 assert(html.includes(text));
 for(const role of familyRoles)assert(html.includes('data-family-role="'+role+'"'));
 assert.equal(family.html('game'),'');
 assert(!/Vandy Cart|Bus Tour|Tur bus/i.test(html));
}
family.bind('tour');
buttons.solo.onclick();
assert.equal(output.value,'0 / 4');assert(choices.hidden);
assert.equal(buttons.with['aria-pressed'],'false');
buttons.with.onclick();assert.equal(output.value,'2 / 4');assert(!choices.hidden);
buttons.mother.onclick();assert.equal(output.value,'1 / 4');
assert.equal(saved.get('party'),'2');
family.commit('tour');assert.equal(state.familySize,1);
assert.deepEqual(JSON.parse(saved.get('party')),['father']);
saved.set('gameParty','4');
assert.equal(createFamily(config).apply('game'),0);
assert.equal(family.html('game'),'');
assert.equal(family.commit('game'),0);
assert.equal(family.apply('tour'),1);
family.html('tour');family.bind('tour',true);
for(const role of ['grandfather','grandmother','sister'])buttons[role].onclick();
assert(buttons.wife.disabled);assert.equal(state.familySize,4);
buttons.grandfather.onclick();
assert(!buttons.wife.disabled);buttons.wife.onclick();
buttons.solo.onclick();assert.equal(state.familySize,0);
buttons.with.onclick();assert.equal(state.familySize,4);
const selected=['father','grandmother','sister','wife'];
assert.deepEqual(JSON.parse(saved.get('party')),selected);
assert.equal(saved.size,2);
assert.equal(createFamily(config).apply('tour'),4);
assert.deepEqual(state.familyRoles,selected);
const clean={};
createFamily({...config,s:clean,get:()=>JSON.stringify(['unknown','brother','brother','__proto__'])}).apply('tour');
assert.deepEqual(clean.familyRoles,['brother']);
assert.deepEqual(tourFamily({...state,familyMode:'game'},0,false),[]);
assert.equal(familyLook('constructor'),null);
assert.equal(new Set(familyRoles.map(r=>familyLook(r).outfit)).size,8);
for(const role of familyRoles){
 const look=familyLook(role,{skin:0,name:'Example',publicName:'Example',major:'cs'});
 assert.equal(look.skin,0);assert(!look.name&&!look.publicName&&!look.major);
 assert.equal(normalizeLook(look).hairColor,look.hairColor);
 assert.equal(resolveWear(look,{season:'winter'}).top,'winter');
 assert.equal(resolveWear(look,{season:'spring',weather:'rain'}).top,'rain')
}
delete globalThis.document;
// Each role uses the same seasonal outfit on foot, in the cart and on the
// bus. A change in the picker should only rebuild the affected seats.
function checkRig(root,look,climate){
 assert.equal(root.userData.familyRole,look.role);
 assert.equal(root.userData.age,look.age);
 assert.equal(root.userData.familySkin,look.skin);
 const mesh=root.getObjectByProperty('isSkinnedMesh',true);
 assert(mesh);assert.equal(root.children.find(o=>o.isBone).scale.y,look.scale);
 const wear=resolveWear(look,climate);
 assert.equal(mesh.userData.color,wear.color);assert.equal(mesh.userData.bottom,wear.bottom);
 assert.equal(mesh.userData.bottomColor,wear.bottomColor);
 assert(mesh.geometry.attributes.position.count<65536)
}
const avatar={skin:5},climate={season:'summer'};
for(const [i,role] of familyRoles.entries()){
 const look=familyLook(role,avatar);
 const walker=makeRider('walk',guestVariants[i%4],look);
 walker.update(1,1,0,climate);
 checkRig(walker.group,look,climate)
}
for(const mode of ['vandy','busTour']){
 const vehicle=makeRider(mode,0,avatar),party={familySize:4,familyRoles:[...selected]};
 const occupants=()=>{
  const result=[];
  vehicle.group.traverse(o=>{if(o.userData.familyRole)result.push(o)});
  return result
 };
 vehicle.update(1,0,0,climate,party);
 const initial=occupants();
 assert.equal(initial.length,4);
 for(const [i,role] of selected.entries())checkRig(initial[i],familyLook(role,avatar),climate);
 party.familyRoles[0]='brother';
 vehicle.update(2,2,0,climate,party);
 const changed=occupants();
 assert.equal(changed.length,4);assert.equal(initial[0].parent,null);
 assert(changed.includes(initial[1]));assert(!changed.includes(initial[0]));
 assert(changed.find(p=>p.userData.familyRole==='brother'));
 const colors=new Set();
 paintCart({...party,avatar,climate,x:0,z:0,face:0,tourVehicle:mode},()=>null,(pts,c)=>colors.add(c),null,1,3,4);
 for(const role of party.familyRoles)assert(colors.has(resolveWear(familyLook(role,avatar),climate).color))
}
assert.equal(new Set(guestVariants).size,4);
assert(guestVariants.every(n=>n>names.length&&n<=40));

const crowd=createCrowd(),host=findHost(0,gateStart);
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
syncFleet(true);
const tracker=approachTracker();
try{
 const s={...state};
 const others=tourFamily(s,0,true);
 const blocker={...others[0],partner:true,family:false};
 const room=tourFamily({...s},0,true,[blocker]);
 assert.equal(room.length,4);
 assert(room.every(p=>dist(p,blocker)>.8));
 for(let k=0;k<470;k++){
  const t=k*.02;
  if(k<430){
   const X=s.x+.08*Math.sin(s.yaw),Z=s.z-.08*Math.cos(s.yaw);
   assert(canAdvance(s,X,Z,.42));s.x=X;s.z=Z;s.speed=4;
  }else s.speed=0;
  crowd.update(s,t,.02);
  const people=[host,...crowd.people.filter(p=>p.variant!==host.variant)];
  const guests=tourFamily(s,.02,true,people);
  assert.equal(guests.length,4);
  assert(guests.every(p=>p.familyRole===s.familyRoles[guestVariants.indexOf(p.variant)]&&p.familyLook.role===p.familyRole));
  assert(guests.every(p=>p.family&&!p.host&&!p.name&&!p.online&&!p.partner));
  assert(guests.every(p=>dist(p,host)>.8&&!collides(p.x,p.z,.31)));
  if(k===469)assert.equal(tracker.find(s,host,[],t,true),host);
  assert.equal(encounter(s,guests[0].x,guests[0].z,guests),null)
 }
 for(const changes of [{mode:'scooter'},{mode:'cart'},{onBus:true},{drone:{}},{entry:{}},{room:{}},{meeting:{}},{liftRide:true}]){
  assert.deepEqual(tourFamily({...s,...changes},0,true,[]),[]);
 }
 assert.equal(tourFamily(s,0,true,[]).length,4);
}finally{syncFleet(false)}
console.log('Family preferences, four outdoor walkers, group spacing, gate rentals and first mission verified.');
