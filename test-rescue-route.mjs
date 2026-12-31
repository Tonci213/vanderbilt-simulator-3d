import assert from 'node:assert/strict';
import {streetRoute,track} from './public/rescueRoute.js';
import {clinicStop} from './public/communityStops.js';
import {directoryPlaces,imagery} from './public/campusExteriors.js';
import {buildings} from './public/campusData.js';
import {measuredWings} from './public/surveyRoofs.js';
import {bridgeHeight,bridgeXY} from './public/bridge.js';
import {createInterior} from './public/interiors.js';
for(const end of [[120,119],[-45,-475],[375,58],[234,317]]){
 const pts=streetRoute(clinicStop.spawn,end),r=track(pts);
 assert(Math.hypot(pts[0][0]-clinicStop.spawn[0],pts[0][1]-clinicStop.spawn[1])<12);
 assert(Math.hypot(pts.at(-1)[0]-end[0],pts.at(-1)[1]-end[1])<15);
 assert(pts.every((p,i)=>!i||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])<3.36));
 assert(r.length>50&&Number.isFinite(r.pose(r.length).yaw));
}
assert.equal(bridgeHeight(...bridgeXY(30)),bridgeHeight(...bridgeXY(18)));
assert(directoryPlaces.some(p=>p.id==='finan-playground'));
assert(directoryPlaces.length>230);
for(const p of directoryPlaces){assert(Number.isFinite(p.x+p.z));const view=imagery(p);assert(view.aerial);if(view.street){assert(view.month>=1&&view.month<=12);assert.match(view.street,/pano=[^&]+.*viewpoint=[0-9.-]+,[0-9.-]+&heading=[0-9.-]+$/)}}
for(const id of ['zerfoss','ed-reception']){
 const room=createInterior(id,'Reception');assert(room.label.length===3&&room.clear(0,-1));room.dispose();
}
for(const b of buildings)assert(measuredWings(b).every(w=>Number.isFinite(w.h)&&w.h>=0));
