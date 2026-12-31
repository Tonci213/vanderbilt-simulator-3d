import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {simulateTraffic,createTraffic,trafficAt,trafficRule,trafficBlocked,phaseAt} from './public/traffic.js';
import {avenues,withinBay} from './public/trafficData.js';
import {paved,edges,collides} from './public/geography.js';
import {bridgeXY,bridgeUV} from './public/peabodyFrame.js';
import {tourLane} from './public/tourDrive.js';
const {sin,cos,abs,hypot}=Math;
const sim=simulateTraffic();
for(const car of sim.parked){
 const {x,z,lot,yaw}=car;
 assert(!tourLane(x,z,5.5)&&!collides(x,z,2.65));
 for(const a of [-1.18,1.18])for(const b of [-2.37,2.37]){
   assert(withinBay(lot,x+a*cos(yaw)-b*sin(yaw),z+a*sin(yaw)+b*cos(yaw)),lot+' outside parking polygon');
 }
}
for(const r of avenues())for(let m=0;m<r.total;m+=2.1){
 const [x,z]=r.point(m);if(edges(x,z))continue;
 assert(paved(x,z)&&!collides(x,z,1.28),r.name+' obstruction '+[x,z])
}
const [x,z]=bridgeXY(0),s={x,z,climate:{weather:'clear'}};
let stopped=0,passed=0;
for(let j=0;j<76*15;j++){
 const t=j/15;
 sim.tick(s,[],t);
 const near=sim.cars.filter(p=>hypot(p.x-x,p.z-z)<90);
 for(const p of near){
   const [u,v]=bridgeUV(p.x,p.z);
   if(p.reason==='red'&&p.speed<.01)stopped++;
   if(abs(u)<7&&abs(v)<3&&p.speed>4)passed++;
   for(const q of near){
     if(q.id<=p.id)continue;
     const a=p.x-q.x,b=p.z-q.z;
     const dot=abs(p.vx*q.vx+p.vz*q.vz),cross=abs(p.vx*q.vz-p.vz*q.vx);
     const apart=r=>abs(a*r.vx+b*r.vz)>2.3*(1+dot)+cross*.94||abs(a*r.vz-b*r.vx)>.94*(1+dot)+2.3*cross;
     assert(apart(p)||apart(q),'Crossing conflict at '+t)
   }
 }
}
assert(stopped&&passed);
const traffic=createTraffic(new T.Scene(),T,1);
traffic.tick(s,[],25);
assert.equal(phaseAt(25,true),'green');
assert.equal(trafficAt(x,z).signal,'red');
assert.equal(trafficAt(x,z).road,'21st Ave S');
const [wx,wz]=bridgeXY(1.4,9),[ax,az]=bridgeXY(1.4,16);
assert.equal(trafficRule(ax,az,.118,[{x:wx,z:wz}]).reason,'walker');
const car=sim.parked.find(p=>p.occupied);assert(trafficBlocked(car.x,car.z));
console.log('GIS roads and bay clearance, bridge crossing, stop/go cycle and yielding verified.',sim.cars.length,'moving,',sim.parked.filter(p=>p.occupied).length,'parked,',sim.parked.length,'spaces.');

// Regression: a shallow approach could meet an oncoming car head-on
// during the left turn from 21st or when leaving Rand on 25th.
import {service} from './public/service.js';
import {vandyStops} from './public/rideRoute.js';
const town=createTraffic(new T.Scene(),T,0),bus=service(),b=bus.fleet[0];
const player={x:-42,z:-465,y:0,fleet:bus.fleet,climate:{}};
const ride={bus:b,destination:{},progress:1};
let previous=null,served=0;
// Allow the shuttle to wait through the additional mapped intersections on its loop.
for(let i=0;i<9000&&served<vandyStops.length+1;i++){
 town.tick(player,[],i*.1);
 bus.tick(.1,player,ride);
 if(b.stop&&b.stop!==previous){
   assert.equal(b.stop,vandyStops[served%vandyStops.length]);
   served++;previous=b.stop;
 }
 player.x=b.x;player.z=b.z;player.onBus=ride
}
assert.equal(served,vandyStops.length+1);
console.log('Shuttle completed an entire circuit with moving traffic and traffic signals.');
