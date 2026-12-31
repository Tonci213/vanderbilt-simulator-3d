// Simulator pin numbers are stable across languages. Building numbers and
// footprint names are the University's Campus Viewer attributes. Compare
// https://www.vanderbilt.edu/map/ and Facilities' September 2024 campus plan.
// Neither YouVisit sequence numbers nor passport totals are building numbers.
import {buildings as outlines} from './campusData.js';
import {building,buildings as rooms,portal,roomKey,roomName} from './doors.js';
import {visitPoints} from './visitPoints.js';

const additions=rooms.filter(p=>!visitPoints.includes(p)).map((p,j)=>{
 const id=roomKey(p);
 const zone=['bookstore','westrow'].includes(id)?2:id==='curb'?1:0;
 return {...p,id,zone,name:roomName(p),mapOnly:true,i:visitPoints.length+j}
});
export const mapPlaces=[...visitPoints,...additions];
const index=new Map(mapPlaces.map(p=>[p.id,p]));
export const mapMatch=p=>index.get(roomKey(p));
// These public outlines carry a university number but do not have a
// separately modelled core in the game.
const byNumber={'282':'murray','23B':'zerfoss','89':'bcm','254':'schulman','130':'clinic',
 '531':'usn','111':'wellness','152':'curb'};
export const footprintPlace=b=>index.get(b.key||byNumber[b.num]);
const shared={benton:'divinity',sgs:'magnolia'};
export const footprintOwner=p=>index.get(shared[p?.id])||p;
const features=new Map(mapPlaces.map(p=>[p,[]]));
for(const b of outlines)features.get(footprintPlace(b))?.push(b);
const codes=new Map(),terms=new Map();
for(const p of mapPlaces){
 const shapes=features.get(footprintOwner(p));
 const numbers=[...new Set(shapes.map(b=>b.num).filter(Boolean))];
 codes.set(p,numbers);
 terms.set(p,[...numbers,...shapes.map(b=>b.name),p.num,p.name,p.record?.name,p.record?.address,p.terms].join(' '));
}
export const buildingNumbers=p=>codes.get(p)||[];
export const campusTerms=p=>terms.get(p)||'';
const exact=new Set([...codes.values()].flat());
export function matchNumber(query){
 const code=query.toUpperCase().replace(/^(?:BUILDING|GEDUNG|EDIFICIO)\s+/,'').replace(/^SC\s+/,'SC');
 return exact.has(code)?code:null
}
// Keep the centres of exterior viewpoints and the common Sarratt entrance
// for the camera, but put their map pins within the university polygons.
const centers={stadium:{x:-393,z:75},rand:{x:28,z:-241},usn:{x:499,z:28},hawkins:{x:-358,z:101}};
export const pinCenter=p=>centers[p.id]||p;
export function arrivalPoint(p){
 const room=p&&!p.bus&&!p.rental&&building(roomKey(p));
 return room?portal(room).spot:p?.spawn||p?.door
}
