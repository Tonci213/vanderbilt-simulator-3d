// Run when the Metro footprint/height survey changes. No polygon boolean
// operations or city-wide scans are needed during gameplay.
import {writeFileSync} from 'node:fs';
import clip from '../public/vendor/polygon-clipping.js';
import {cityTiles,retainedWing} from '../public/nashville.js';
import {background} from '../public/campusData.js';
import {cornerHeights} from '../public/medicalCorner.js';
import {corridorWings} from '../public/hyphens.js';
import {measuredWings} from '../public/surveyRoofs.js';
import {magnoliaWings} from '../public/magnoliaExterior.js';
const repairs={},cells=new Map();
const area=r=>Math.abs(r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;
const net=poly=>area(poly[0])-poly.slice(1).reduce((v,r)=>v+area(r),0);
const total=polys=>polys.reduce((s,p)=>s+net(p),0);
const rows=[...cityTiles.values()].flatMap(t=>t.houses.map((o,i)=>({o,id:[t.i,t.j,i].join('/')})));
rows.sort((a,b)=>Number(!!b.o.profile)-Number(!!a.o.profile)||Number(!!b.o.entries)-Number(!!a.o.entries));
const campus=corridorWings(magnoliaWings(background.filter(b=>retainedWing(b)&&b.key!=='alumni'&&b.num!=='261').map(cornerHeights))).flatMap(b=>b.magnoliaShell?[b]:measuredWings(b));
for(const {o,id} of [...campus.filter(o=>o.rings?.length&&!o.base&&!o.works).map(o=>({o})),...rows]){
 const ring=o.rings[0],xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
 const bins=[],prior=new Set();
 for(let i=Math.floor(Math.min(...xs)/40);i<=Math.floor(Math.max(...xs)/40);i++)
 for(let j=Math.floor(Math.min(...zs)/40);j<=Math.floor(Math.max(...zs)/40);j++){
  const k=[Math.round(o.h*100),i,j].join('/');
  if(!cells.has(k))cells.set(k,[]);
  const bin=cells.get(k);bins.push(bin);for(const old of bin)prior.add(old);
 }
 let polygons=clip.union(o.rings);
 let reason=polygons.length!==1||Math.abs(total(polygons)-net(o.rings))>.015?'self-intersection or empty contour':'';
 if(!reason&&o.rings.some(r=>r.some((p,i)=>Math.hypot(p[0]-r[(i+1)%r.length][0],p[1]-r[(i+1)%r.length][1])<.015)))reason='duplicate vertex';
 for(const old of id?prior:[]){
  if(!polygons.length)break;
  if(total(clip.intersection(polygons,old))<=.015)continue;
  polygons=clip.difference(polygons,old);reason='coplanar overlap';
 }
 if(id&&reason)repairs[id]=[reason,polygons.filter(p=>net(p)>.035).map(p=>p.map(r=>r.slice(0,-1)))];
 if(polygons.length)for(const bin of bins)bin.push(polygons);
}
writeFileSync(new URL('../public/worldOutlineRepairs.json',import.meta.url),JSON.stringify(repairs)+'\n');
console.log(rows.length+' surveyed records, '+Object.keys(repairs).length+' repaired records');
