import {scienceWings} from './stevensonQuad.js';
import {clinicBridge} from './clinicBridge.js';
import {campusPhase} from './campusWorks.js';
import {terraceWings} from './arcades.js';
// The GIS roof rings for East and West include the covered colonnades.
// Keep separate solids for the halls and bridge piers. Apply the same local
// coordinates to the carved openings and to player collision checks.
export function corridorWings(records){
 return campusPhase(records).map(b=>{
  const r=b.rings[0];
  if(b.num==='141'&&b.name==='West'&&r.length===33)
   return {...b,rings:[[...r.slice(0,13),...r.slice(22)],...b.rings.slice(1)]};
  if(b.num==='143'&&b.name==='East'&&r.length===29)
   return {...b,rings:[[...r.slice(0,15),...r.slice(25)],...b.rings.slice(1)]};
  return b;
 }).flatMap(scienceWings).flatMap(terraceWings).flatMap(clinicBridge);
}
// Axis in survey metres, +Z toward Peabody Esplanade.
const halfWidth=1.477;
export const colonnades=[-1,1].map(s=>Array.from({length:8},(_,j)=>{
 const a=j*Math.PI/14,span=s<0?15.36:14.84,rise=s<0?12.75:11.64;
 const x=s*(20.96+span*Math.sin(a)),z=7.008+rise*(1-Math.cos(a));
 const yaw=Math.atan2(-rise*Math.sin(a),s*span*Math.cos(a));
 return {x,z,yaw,edges:[-1,1].map(k=>[x+k*halfWidth*Math.sin(yaw),z+k*halfWidth*Math.cos(yaw)])};
}));
export const piers=colonnades.flatMap(line=>line.flatMap(p=>p.edges.map(([x,z])=>({x,z,yaw:p.yaw}))));
