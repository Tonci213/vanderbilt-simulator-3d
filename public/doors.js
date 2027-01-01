import {places,features,canAdvance,collides,obstacles,localToWorld,toLocal} from './geography.js';
import {libraryEntries} from './libraryFrame.js';
import {flights} from './terrain.js';
import {taskById} from './errands.js';
import {secondaryEntranceData} from './secondaryEntranceData.js';
const secondaryEntrances=()=>secondaryEntranceData;
const titles={admissions:'Old Gym · Admissions',science:'Engineering and Science Building',benson:'Benson Hall',studio:'E. Bronson Ingram Studio Arts Center',bookstore:'Vanderbilt Bookstore',westrow:'West End Neighborhood'};
const murray={id:'murray',name:'Murray House',x:639,z:506,a:Math.PI,yaw:Math.PI,w:19,d:46,front:[641,483.1],door:[641,480.5],spawn:[641,475]};
export const buildings=[...places,...Object.keys(titles).map(k=>features[k]),taskById.breath.p,taskById.draft.p,murray];
export const roomKey=p=>p?.id||p?.feature;
export const roomName=p=>p.name||titles[p.feature];
const cast=new Map(buildings.map(p=>[roomKey(p),p]));
export const building=id=>cast.get(id)||(typeof id==='string'&&id.startsWith('campus-')?secondaryEntrances().find(p=>p.id===id):undefined);
export const allEntrances=()=>[...buildings,...secondaryEntrances()];
const memo=new Map();
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Land at a traversable point on the front steps. A camera viewpoint can be
// tens of metres from the entrance and is never used as the admission radius.
// The map and guided walks still use the main door. When an actual
// approach position is available (including a saved exit), the two
// fixed library scanners lead into and back out of the same room.
export function portal(p,point){
 if(!p)return null;
 if(p.secondary)return {id:p.id,p,heading:p.yaw,spot:p.door,x:p.door[0],z:p.door[1],name:p.name,restricted:p.restricted};
 const q=mainPortal(p);
 if(q.id!=='library'||!point)return q;
 const readers=q.wings??=libraryEntries.map(e=>{
  const spot=localToWorld(p,e.x,e.z+e.reader);
  return {id:q.id,p,heading:-p.a,spot,x:spot[0],z:spot[1],name:q.name}
 });
 let best=q;
 for(const wing of readers)if(dist(point,wing.spot)<dist(point,best.spot))best=wing;
 return best
}
function mainPortal(p){
 const id=roomKey(p),cache=memo.get(id);
 if(cache&&cache.mesh===obstacles.at(-1))return cache;
 const front=p.front||[p.x,p.z];
 const stairs=flights.filter(f=>f.id===id&&f.n>1).sort((a,b)=>dist([a.x,a.z],front)-dist([b.x,b.z],front));
 const lines=stairs.map(f=>[[f.x+f.s*(f.length+1.1),f.z+f.c*(f.length+1.1)],[f.x-f.s*Math.max(0,f.back-.62),f.z-f.c*Math.max(0,f.back-.62)]]);
 // Alumni's public door sits beyond a deep terrace, not at the top
 // stair nosing. Use the full paved approach, ending clear of the wall.
 if(id==='alumni'&&stairs[0]){
  const f=stairs[0];lines[0][1]=[f.x-f.s*3.36,f.z-f.c*3.36]
 }
 // The Studio Arts stair sits beside its glass doors. Engineering's wide
 // stair serves a recessed door bank. Aim at the door axis in the fitted
 // model (tourBuildings.js), keeping the reader on the walkable landing.
 if((id==='studio'||id==='science')&&stairs[0]){
  const f=stairs[0],u=(id==='studio'?1.47:-3.71)*p.w/p.modelW;
  const offset=u-toLocal(p,f.x,f.z)[0],limit=Math.max(0,f.half-.62);
  const shift=Math.max(-limit,Math.min(limit,offset));
  lines[0]=lines[0].map(([x,z])=>[x+shift*f.c,z-shift*f.s])
 }
 const target=lines[0]?.[1]||front;
 lines.push([p.door,front],[p.spawn,front]);
 // Rothschild's courtyard wing interrupts both long sight lines. Probe
 // the inner portico from inside the gap, just right of the wing.
 if(id==='rothschild'){
  const landing=d=>localToWorld(p,.75,p.d/2+d);
  lines.push([landing(2.7),landing(.85)])
 }
 let best=p.spawn,score=Infinity;
 for(const [a,b] of lines){
  if(!a||collides(...a,.48))continue;
  const probe={x:a[0],z:a[1],mode:'walk'},n=Math.ceil(dist(a,b)*6)||1;
  for(let i=0;i<=n;i++){
   const spot=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];
   if(!canAdvance(probe,...spot,.48))break;
   const cost=dist(spot,target);
   if(cost<score){score=cost;best=spot}
   [probe.x,probe.z]=spot
  }
 }
 // A tour camera may be set off to one side. Use the door normal or
 // the axis of the nearest flight for the reader, avatar and view outside.
 const stairsAtDoor=stairs.find(f=>dist([f.x,f.z],best)<=Math.max(3,f.back+f.length));
 const heading=stairsAtDoor?-stairsAtDoor.a:p.front&&Number.isFinite(p.a)?-p.a:p.yaw||0;
 const out={id,p,heading,spot:best,x:best[0],z:best[1],mesh:obstacles.at(-1),name:roomName(p)};
 memo.set(id,out);return out
}
export function doorNear(s,range=3.35){
 if(s.room||s.y>.2||s.belowBridge)return null;
 let nearest=null;
 for(const p of buildings){
  if(Math.hypot(p.x-s.x,p.z-s.z)>150)continue;
  const q=portal(p,p.id==='library'?[s.x,s.z]:null),d=Math.hypot(s.x-q.x,s.z-q.z);
  if(d<=range&&(range>3.5||canAdvance({...s,mode:'walk'},q.x,q.z,.34))){nearest=q;range=d}
 }
 if(nearest&&range<=3.5)return nearest;
 for(const p of secondaryEntrances()){
  if(Math.hypot(p.x-s.x,p.z-s.z)>range+5)continue;
  const q=portal(p),d=Math.hypot(s.x-q.x,s.z-q.z);
  if(d<=range&&(range>3.5||canAdvance({...s,mode:'walk'},q.x,q.z,.42))){nearest=q;range=d}
 }
 return nearest
}
