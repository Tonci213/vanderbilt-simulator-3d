// Run with node test-transit.mjs. All checks use the in-game metres, routes
// and navigation grid. No browser or external tracker is needed.
import assert from 'node:assert/strict';
import {vandyLine, vandyStops, vumcLine, passioURL} from './public/rideRoute.js';
import {byId, gateStart, canAdvance, collides, distanceFrom, streets} from './public/geography.js';
import {buildings,portal} from './public/doors.js';
import {routeTo} from './public/walking.js';
import {
  service, closestStop, nextStop, nextFor, nearCurb, stopDistance, busPoint, routeRemaining
} from './public/service.js';

const {hypot} = Math;
assert.equal(new URL(passioURL).origin, 'https://vandy.passiogo.com');
assert.equal(new Set(vandyStops.map(s => s.id)).size, vandyStops.length);
assert(vandyStops.length >= 9);

function checkLoop(name, line) {
  let length = 0;
  line.forEach(([x,z],i) => {
    const [a,b] = line[(i+1)%line.length];
    const d = hypot(a-x,b-z);
    assert(Number.isFinite(d) && d>0, name+' zero or invalid segment '+i);
    length += d;
    for (let m=0;m<d;m+=.5) {
      const u = x+(a-x)*m/d, v = z+(b-z)*m/d;
      assert(!collides(u,v,2.1), name+' obstruction '+[u,v]);
      assert(distanceFrom(u,v,streets)<9, name+' left street '+[u,v]);
    }
  });
  console.log(name, Math.round(length)+' m, all segments clear including loop closure');
  return length;
}
const length = checkLoop('VandyRide',vandyLine);
checkLoop('VUMC',vumcLine);
assert(Math.abs(vandyStops.reduce((n,s) => n+stopDistance(s,nextStop(s)),0)-length) < 1e-5);

let routes = 0;
function walk([x,z],to,reason) {
  const actor = {x,z,mode:'walk'};
  const path = routeTo(actor,to);
  assert(path.length, 'No path '+reason);
  for(const [a,b] of path) {
    assert(canAdvance(actor,a,b), 'Blocked '+reason+' near '+[a,b]);
    actor.x=a;
    actor.z=b;
  }
  assert(hypot(actor.x-to[0],actor.z-to[1])<.1,'Short path '+reason);
  routes++;
}

for (const st of vandyStops) {
  const {x,z,name,landmark,at} = st;
  const point = [x,z], p = {x,z,y:0};
  assert(!collides(x,z,1.4),name);
  assert.equal(closestStop(p),st);
  assert(nearCurb(p,st));
  for(const away of [{x:x+10},{y:1},{room:{}},{belowBridge:true}])
    assert(!nearCurb({...p,...away},st),name);
  const [u,v] = vandyLine[at], [a,b] = vandyLine[(at+1)%vandyLine.length];
  const right = ((a-u)*(z-v)-(b-v)*(x-u))/hypot(a-u,b-v);
  assert(right>2 && right<6.7,name+' sign must be on passenger side');
  walk(gateStart.spawn,point,'Old Gym to '+name);
  walk(byId.peabodylib.spawn,point,'Peabody Library to '+name);
  walk(point,portal(byId[landmark]).spot,name+' to '+landmark+' scanner');
}
for (const building of buildings) {
  const door=portal(building);
  const stop=closestStop(door);
  walk(door.spot,[stop.x,stop.z],door.name+' to '+stop.name);
  walk([stop.x,stop.z],door.spot,stop.name+' to '+door.name);
}
console.log(routes+' pedestrian routes verified with collision and step checks');

function checkSpacing(sim) {
  const shuttles=sim.fleet.filter(b=>b.kind==='vandy');
  assert(shuttles.length<=4,'Too many extra shuttles');
  for(const b of shuttles) for(const other of shuttles) if(b!==other) {
    const gap=(other.m-b.m+length)%length;
    assert(gap>=10.99,'A shuttle drove through the vehicle ahead');
  }
}

function trip(start,destination,fast) {
  const sim = service(), dt = 1/24;
  const player = {x:start.x,z:start.z,y:0};
  const label = start.name+' → '+destination.name;
  sim.request(start);
  const count = sim.fleet.length;
  sim.request(start);
  assert.equal(sim.fleet.length,count,'Duplicate dispatch '+label);
  let frames=0;
  while(!sim.find(start) && frames++<24*25) sim.tick(dt,player,null);
  const bus = sim.find(start);
  assert.equal(bus?.kind,'vandy','No boardable shuttle '+label);
  for (let j=0;j<24*7;j++) sim.tick(dt,player,null);
  assert.equal(bus.stop,start,'Did not wait '+label);
  checkSpacing(sim);
  assert.equal(bus.door,1);
  const [a,,b]=busPoint(bus,[3.3,1.66,-1.6]);
  assert(!collides(a,b,.48),'Blocked boarding position '+label);
  const ride = {bus,destination,fast,progress:0};
  for(let j=0;j<24*6;j++) sim.tick(dt,player,ride);
  assert.equal(bus.stop,start,'Departed during boarding '+label);
  assert.equal(nextFor(bus),nextStop(start));
  ride.progress=1;
  let elapsed=0, previous=start, remaining=routeRemaining(bus,destination);
  while(!ride.arrived && elapsed<600) {
    const {x,z} = bus;
    sim.tick(dt,player,ride);
    elapsed+=dt;
    checkSpacing(sim);
    assert(hypot(x-bus.x,z-bus.z)<=(fast?48:16)*dt+.011,'Jump '+label);
    const d = routeRemaining(bus,destination);
    assert(d<=remaining,'Wrong direction '+label);
    remaining=d;
    if(bus.stop && bus.stop!==previous) {
      assert.equal(bus.stop,nextStop(previous),'Skipped a stop '+label);
      previous=bus.stop;
    }
    for(const v of sim.fleet) if(v.kind==='vumc') assert(!v.stop && !v.door);
  }
  assert(ride.arrived,'Arrival timeout '+label);
  assert.equal(bus.stop,destination);
  assert.equal(remaining,0);
  for (let j=0;j<24*7;j++) sim.tick(dt,player,ride);
  assert.equal(bus.stop,destination,'Departed before exit '+label);
  assert.equal(bus.door,1);
  assert(hypot(bus.x-destination.x,bus.z-destination.z)<6.7);
  // Alighting leaves the shuttle behind. A relief vehicle should finish
  // unloading, drive out of sight and retire, never taking the rider with it.
  const away = {x:0,z:0,y:0};
  for(let i=0;i<800&&sim.fleet.some(b=>b.extra);i++) sim.tick(.1,away,null);
  assert.equal(sim.fleet.length,5,'Relief vehicle remained after exit '+label);
  return elapsed;
}

for(const start of vandyStops) {
  const end = nextStop(start);
  const normal = trip(start,end,false);
  const fast = trip(start,end,true);
  assert(Math.abs(normal-3*fast)<.13,'Fast mode should run at 3× at '+start.name);
}
// Multiple intermediate stops, west entrance wraparound, and a return to Peabody.
trip(vandyStops.at(-2), vandyStops[3], false);
trip(vandyStops[3], vandyStops[0], true);
console.log('Normal and 3× service verified at every stop including wraparound.');

const sim=service();
const village=vandyStops.find(s=>s.id==='village');
const player={x:village.x,z:village.z,y:0};
for(let i=0;i<900;i++) {
  sim.request(village);
  sim.tick(.1,player,null);
  checkSpacing(sim);
}
assert.equal(sim.fleet.filter(b=>b.stop===village).length,1,'Double parking at Village');
for(let i=0;i<600;i++) sim.tick(.1,{x:0,z:0,y:0},null);
assert.equal(sim.fleet.filter(b=>b.extra).length,0,'Unclaimed request remains in service');
console.log('Long waits, repeated dispatch and missed pickup cleanup verified.');
