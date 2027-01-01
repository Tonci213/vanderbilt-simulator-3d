import assert from 'node:assert/strict';
import {bankHeight} from './public/terrain.js';
import {fleet,createRentals,syncFleet,createFleet,vehicleFaces,nearestVehicle} from './public/rentals.js';
import {paved,collides,canAdvance,gateStart,byId,obstacles,localToWorld} from './public/geography.js';
import {routeTo} from './public/walking.js';
import {ridingSurface,rollingStep} from './public/bikeSafety.js';
import {createCrowd} from './public/crowd.js';
import {vandyLine,vumcLine} from './public/rideRoute.js';
import {distanceFrom} from './public/geography.js';
import * as T from './public/three.module.min.js';
const lanes=[vandyLine,vumcLine].map(line=>[...line,line[0]]);
const original=obstacles.length;
const s={x:gateStart.spawn[0],z:gateStart.spawn[1],yaw:gateStart.yaw,face:gateStart.yaw,mode:'walk',rentalsEnabled:true,y:0};
const enter=()=>Object.assign(s,{x:gateStart.spawn[0],z:gateStart.spawn[1],mode:'walk'});
const scene=new T.Scene();scene.userData.lampPower={value:0};
const node=(parent,geo,color,x,y,z,w,h,d)=>{
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color}));
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh
};
const box=(parent,...args)=>node(parent,new T.BoxGeometry(),...args);
const refresh=createFleet(scene,T,{node,box,flatten:(out,m)=>out.add(m)});
refresh({...s,rentalsEnabled:false});assert.equal(obstacles.length,original);assert(!scene.children.some(c=>c.visible));
refresh(s);assert.equal(obstacles.length,original+fleet.length);
assert.equal(new Set(fleet.map(p=>p.id)).size,fleet.length);assert.equal(fleet.length,48);
for(const kind of ['bike','scooter']){
 const nearest=nearestVehicle(s,kind);assert(nearest.distance<2.5);assert.equal(nearest.vehicle.kind,kind)
}
let messages=[],buttons=[],action={},html='',balance=5000,guide=null,wallet=false;
const no=()=>{};
const mode={dataset:{},setAttribute:no,removeAttribute:no,toggleAttribute:no,querySelector:()=>({}),style:{setProperty:no}};
globalThis.document={
 querySelector:id=>id.startsWith('#modes')?mode:action[id],
 querySelectorAll:()=>buttons
};
function show(content){
 html=content;
 action=Object.fromEntries([...content.matchAll(/id="(velo\w+)"/g)].map(m=>['#'+m[1],{}]));
 buttons=[...content.matchAll(/data-fleet="(\d+)"/g)].map(m=>({dataset:{fleet:m[1]}}))
}
const rent=createRentals({s,tr:e=>e,lang:()=>0,show,close:no,get:(_,v)=>v,save:no,notice:text=>messages.push(text),
 bank:{usable:()=>true,open:()=>wallet=true,cents:()=>balance,debit:n=>balance>=n&&(balance-=n,true)},
 mount:k=>s.mode=k,dismount:()=>s.mode='walk',guideTo:p=>guide=p,clearRoute:p=>{if(!p||guide?.id===p.id)guide=null}
});
for(const [i,p] of fleet.entries()){
 refresh({...s,x:p.x,z:p.z}); // Check the visible model at its actual parking location.
 const ground=bankHeight(p.x,p.z),box=new T.Box3().setFromObject(scene.children[i]);
 assert(Math.abs(box.min.y-ground)<.006);assert(box.max.y-ground<1.4);
 assert(vehicleFaces(p).length>12);
 assert(distanceFrom(p.x,p.z,lanes)>4.1);
 assert(!collides(...p.spawn,.49));assert(collides(p.x,p.z,.1));
 assert(ridingSurface(s,...p.spawn));
 for(const u of [-.57,0,.57])assert(paved(...localToWorld(p,u,0),'ride'),p.name+' wheel off pavement');
 assert(routeTo(s,p.spawn).length>=2,p.name+' unreachable');
 const [x,z]=p.spawn;Object.assign(s,{x,z});
 rent.open(p.kind);assert(action['#veloTap'],p.name+' '+p.kind+' unreachable at marker');
 enter()
}
const engine={project:(x,h,z)=>({x:120*x,y:120*(z-h)})};
const bike=fleet[0],scooter=fleet[1];
const [tapX,tapZ]=localToWorld(scooter,.47,0);
assert(!rent.pick(engine,10,10));
assert(rent.pick(engine,tapX*120,(tapZ-.48)*120));
assert(html.includes('MoveVU'));assert(action['#veloTap']);
const crowd=createCrowd();crowd.update(s,0,.01);const guest=crowd.people[0];assert(guest);
const charge=action['#veloTap'].onclick;charge();charge();
assert.equal(balance,4855);assert.equal(s.mode,'scooter');assert.equal(s.rentalKind,'scooter');
refresh(s);crowd.update(s,.02,.02);assert.equal(crowd.people[0],guest);assert(scooter.taken);assert(!scene.children[1].visible);assert(!collides(scooter.x,scooter.z,.03));
rent.tick(59.9);assert.equal(balance,4855);
rent.tick(.1);assert.equal(balance,4810);
rent.open();assert(html.includes('01:00'));assert(action['#veloStop']);const oldStop=action['#veloStop'].onclick;oldStop();
assert.equal(s.mode,'walk');assert.equal(s.rentalKind,null);assert(!scooter.taken);
refresh(s);assert(scene.children[1].visible);assert(collides(scooter.x,scooter.z,.01));
assert(Math.hypot(s.x-scooter.x,s.z-scooter.z)>1.4);
rent.open('bike');assert(!html.includes('MoveVU'));buttons[1].onclick();assert(html.includes('MoveVU'));
buttons[0].onclick();const stale=action['#veloTap'].onclick;
[s.x,s.z]=byId.hawkins.spawn;stale();assert.equal(balance,4810);assert(!rent.active);
assert(action['#veloRoute']);action['#veloRoute'].onclick();assert(guide.rental);assert.equal(guide.kind,'bike');
[s.x,s.z]=guide.spawn;rent.tick(.5);assert.equal(guide,null);
enter();
const wall=Object.assign([(s.x+bike.x)*.5,(s.z+bike.z)*.5,.12,1,0],{radius:1,c:1,s:0,h:1.5});
obstacles.push(wall);
try{rent.open('bike');assert(!action['#veloTap']);assert(action['#veloRoute'])}finally{obstacles.pop()}
balance=130;rent.open('bike');action['#veloTap'].onclick();assert(wallet);assert(!rent.active);
balance=150;rent.open('bike');action['#veloTap'].onclick();assert(rent.active);assert.equal(s.mode,'bike');assert.equal(balance,5);
// An active rental may cross a lawn, but warns only once during a
// series of short input steps. No extra rental, fee or forced dismount.
Object.assign(s,{x:7.5,z:-380});
let alerts=0,bumps=0,grassAlerts=0;
const cycle=(a,b,people=[],move=(x,z)=>canAdvance(s,x,z,.42))=>rollingStep(s,a,b,people,move,()=>true,()=>alerts++,()=>bumps++,()=>false,()=>grassAlerts++);
assert(ridingSurface(s,s.x,s.z));
assert(cycle(-.5,0));assert.deepEqual([s.x,s.z],[7,-380]);
assert(!ridingSurface(s,s.x,s.z),'The strict parking/mounting surface remains paved');
assert.equal(grassAlerts,1);assert.equal(alerts,0);assert.equal(s.mode,'bike');assert(rent.active&&bike.taken);
assert(!cycle(-.1,0,[],()=>false));assert.equal(grassAlerts,1);
assert(cycle(.5,0));assert.equal(s.mode,'bike');
[s.x,s.z]=gateStart.spawn;
const a=Math.sin(s.yaw),b=-Math.cos(s.yaw);
const pedestrian={x:s.x+a*1.29,z:s.z+b*1.29};
for(let n=0;n<5;n++)assert(!cycle(a*.16,b*.16,[pedestrian]));
assert.equal(bumps,1);assert.equal(s.mode,'bike');assert(rent.active&&bike.taken);
assert(cycle(-a*.16,-b*.16,[pedestrian]));
oldStop();assert(rent.active&&bike.taken,'An old receipt cannot terminate a new ride');
rent.tick(45);assert.match(messages.at(-1),/Low balance/);assert(!s.rentalLocked);
rent.tick(15);assert(rent.active);assert.equal(s.mode,'bike');assert.equal(balance,5);
assert(s.rentalLocked);assert.match(messages.at(-1),/Wheels locked/);
assert(!cycle(a*.16,b*.16));assert.equal(balance,5);
balance=455;rent.tick(60);assert(rent.active&&s.rentalLocked);assert.equal(balance,455);
rent.open();assert(!html.includes('Keep riding'));assert(html.includes('01:00'));
action['#veloStop'].onclick();assert.equal(s.mode,'walk');assert(!s.rentalLocked&&!rent.active);
assert.equal(balance,455);assert(!bike.taken);

syncFleet(false);assert.equal(obstacles.length,original);
console.log(fleet.length+' dockless vehicles, both renderers, routes, walk-up taps, wallet debits, dismount and collision checks passed.');
