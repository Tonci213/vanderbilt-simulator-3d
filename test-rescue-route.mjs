import assert from 'node:assert/strict';
import {streetRoute,track,safeRescueTrack,rescueFootprintClear,rescueStep,rescueMaxSpeed} from './public/rescueRoute.js';
import {emergencyYield,simulateTraffic} from './public/traffic.js';
import {clinicStop} from './public/communityStops.js';
import {directoryPlaces,imagery} from './public/campusExteriors.js';
import {buildings} from './public/campusData.js';
import {measuredWings} from './public/surveyRoofs.js';
import {lawnDatum} from './public/lawnRelief.js';
import {bridgeHeight,bridgeXY} from './public/bridge.js';
import {createInterior} from './public/interiors.js';
for(const end of [[120,119],[-45,-475],[375,58],[234,317]]){
 const pts=streetRoute(clinicStop.spawn,end),r=track(pts);
 assert(Math.hypot(pts[0][0]-clinicStop.spawn[0],pts[0][1]-clinicStop.spawn[1])<12);
 assert(Math.hypot(pts.at(-1)[0]-end[0],pts.at(-1)[1]-end[1])<25,'reachable safe curb, not destination building');
 assert(pts.every((p,i)=>!i||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])<4.51));
 assert(r.length>50&&Number.isFinite(r.pose(r.length).yaw));
 const safe=safeRescueTrack(pts);assert(safe.length>r.length*.95,'route stays free of building geometry');
 for(let m=0;m<safe.length;m+=3.1)assert(rescueFootprintClear(safe.pose(m)));
}
const deckWorldY=u=>{const p=bridgeXY(u);return bridgeHeight(...p)+lawnDatum(...p)};
assert(Math.abs(deckWorldY(30)-deckWorldY(18))<.001,'level eastern bridge above the road');
assert(directoryPlaces.some(p=>p.id==='finan-playground'));
assert(directoryPlaces.length>230);
for(const p of directoryPlaces){assert(Number.isFinite(p.x+p.z));const view=imagery(p);assert(view.aerial);if(view.street){assert(view.month>=1&&view.month<=12);assert.match(view.street,/pano=[^&]+.*viewpoint=[0-9.-]+,[0-9.-]+&heading=[0-9.-]+$/)}}
for(const id of ['zerfoss','ed-reception']){
 const room=createInterior(id,'Reception');assert(room.label.length===3&&room.clear(0,-1));room.dispose();
}
for(const b of buildings)assert(measuredWings(b).every(w=>Number.isFinite(w.h)&&w.h>=0));

const response={x:100,z:100,yaw:0,siren:true};
assert(emergencyYield({x:100,z:75},response));assert(!emergencyYield({x:100,z:200},response));
assert(!emergencyYield({x:100,z:75},{...response,siren:false}));
const route=safeRescueTrack(streetRoute(clinicStop.spawn,[120,119]));
const obstacle=route.pose(18),blocked={...obstacle,half:2.2,width:1.2};
let meters=0,speed=0;
for(let i=0;i<150;i++){const n=rescueStep(route,meters,speed,.15,[blocked]);meters=n.meters;speed=n.speed;assert(speed<=rescueMaxSpeed);assert(meters<18-2.9)}
const stopped=meters;
for(let i=0;i<150;i++){const n=rescueStep(route,meters,speed,.15,[]);meters=n.meters;speed=n.speed;assert(speed<=rescueMaxSpeed)}
assert(meters>stopped+20,'resumes only once the car has yielded');
console.log('Safe road routing, emergency speed limit, braking and traffic clearance verified.');
