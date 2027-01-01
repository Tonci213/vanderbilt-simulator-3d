import {background} from './campusData.js';
import {canAdvance,collides} from './geography.js';
import {pickStreetDoor} from './facadeEntrance.js';

// Campus Viewer numbers with clear public-facing campus functions in the
// simulation. These are sample lobbies, not surveyed building plans.
// Clinical/lab, childcare, maintenance, private offices and Greek houses
// are intentionally not entered without authorization.
const publicLobbies=new Set('50 25 127 295A 295B 18 214 28 151A 123 185 26 54 17 160 141 143 140 156 281 274 45A 45B 2 4 3 146 82 240 22 275 42 145 239 144 99 62 65 43 236 49 40 53E 53D 53B 53C 53A 321 298 205A 152A 89 254 148A'.split(' '));
const restrictedLobbies=new Set('23 507 133 130 245 531 218 269 136 255 215 29 410 200 211 245A 209A 23C 23D 23E 277 150 149 186 213 23A 150A 276 273 46 283 153 265 237 110 126A 126B 126C 126D 126E 126F 122A 122B 122C 122D 122E 122F 60 63 64 79 80 81 83 84 85 88 90 92 93 95 96 97 100 102 132 199'.split(' '));
const ignored=new Set(['23B','282','111','152']);
let cached;
export const sampleLobbyFacts=[
 'This is an illustrative simulator lobby. Interior layout and campus access are not verified; real access may require permission. Follow posted signs and check with Vanderbilt.',
 'Ini lobi ilustrasi dalam simulator. Tata ruang dan akses kampus belum diverifikasi; akses nyata mungkin memerlukan izin. Ikuti petunjuk dan konfirmasikan dengan Vanderbilt.',
 'Este vestíbulo es ilustrativo. La distribución y el acceso reales no se han verificado y pueden requerir autorización. Sigue las indicaciones y consulta con Vanderbilt.'
];
export function calculateSecondaryEntrances(){
 if(cached)return cached;
 const list=[];
 for(const b of background){
  if(ignored.has(b.num)||!publicLobbies.has(b.num)&&!restrictedLobbies.has(b.num))continue;
  const facade=pickStreetDoor(b);if(!facade)continue;
  const {x,z,nx,nz}=facade;
  // Normal to painted door. Probe an unobstructed reader and a full-radius
  // pedestrian runway, not merely the camera viewpoint.
  const spot=[x+nx*1.2,z+nz*1.2],spawn=[x+nx*3.7,z+nz*3.7];
  if(collides(...spot,.42)||collides(...spawn,.42)||!canAdvance({x:spawn[0],z:spawn[1],mode:'walk'},...spot,.42))continue;
  if(list.some(q=>Math.hypot(q.front[0]-x,q.front[1]-z)<1.1))continue;
  const yaw=Math.atan2(-nx,nz),id='campus-'+b.num.toLowerCase()+'-'+Math.round(x)+'-'+Math.round(z);
  const p={id,num:b.num,name:b.name,x,z,front:[x,z],door:spot,spawn,yaw,a:-yaw,w:facade.width,d:2,h:facade.height,secondary:true,restricted:restrictedLobbies.has(b.num),facade};
  list.push(p)
 }
 return cached=list
}

// Precomputed from identical campus footprints; no geometry survey on startup.
export {secondaryEntranceData as secondaryEntrancesData} from './secondaryEntranceData.js';
