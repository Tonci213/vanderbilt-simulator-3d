import {siteFloor,siteObstacles} from './siteGround.js';
import {lawnDatum} from './lawnRelief.js';
import {onForecourt} from './nashvilleStreet.js';
import {cityBounds,cityObstaclesAt,groundKind,retainedWing} from './nashville.js';
import {sculptureStops} from './campusSculptures.js';
import {courtFences,gatePiers,admissionsSign,oldGymLamps,oldGymArrival} from './oldGymCourt.js';
import {nursingWalls,nursingTop,nursingBottom,nursingSteps} from './nursingWalk.js';
import {yardBuilding,yardWalls} from './schoolYards.js';
import {gardenFixtures} from './finanGarden.js';
import {sarrattCore} from './sarratt.js';
import {fieldProps,recEntrance} from './grounds21.js';
import {bridgeStep} from './bridge.js';
import {walkingTerrain,terrainWalls,recess} from './terrain.js';
import {bridgeXY,bridgeHeight,bridgeTrail,bridgeWalls,terraceEntry,terraceStairs,terraceSidewalk} from './bridge.js';
import {corridorWings,piers} from './hyphens.js';
// Vanderbilt's Campus Viewer, in metres. East +x and south +z.
import {paths,roads,cores,background,pave,buildings} from './campusData.js';
import {highlights} from './highlights.js';
import {extras} from './extras.js';
import {more} from './more.js';
const data={...highlights,...extras,...more};
const {sin,cos,abs,max,min,hypot,PI}=Math;
export const xy=(u,v)=>[(u-1000)*1.248-14,(v-600)*1.248-14];
export const campusBounds=[-950,845,-720,796];
export const bounds=cityBounds;
const [xmin,xmax,zmin,zmax]=bounds;
export const edges=(x,z)=>x<xmin||x>xmax||z<zmin||z>zmax;
const E=PI/2;
const pins={
 kirkland:'ChIJ1U7TkL1mZIgRv6dYgFIxjgA',library:'ChIJ12b6-JZmZIgRMolhuIxDImc',alumni:'ChIJDbEjo71mZIgRnnloHUsX8Bk',rand:'ChIJR4akEL1mZIgReb-M8BOgf10',peabodylib:'ChIJNf8BrplmZIgR9qWwoPf6iwg',
 benton:'ChIJjc-kuJdmZIgRmVKLPbO90Mc',buttrick:'ChIJlb8DaL1mZIgRZhRSnHzL6Ws',furman:'ChIJ91RUJZZmZIgRJDBVvtxqZWs',neely:'ChIJk3M0nr1mZIgR6gQtDyGeyHc',
 owen:'ChIJgVS5rZdmZIgRyjznHCAg7gk',ingram:'ChIJF3icKi5nZIgRvlvPAQ8bNuU',slc:'ChIJoz7fS6NmZIgRg-drWQx7Hf4',blair:'ChIJFUGIZaJmZIgRhhUd9BQwKxA',
 wyatt:'ChIJ_eYY0olmZIgRca0h2TzyApY',commons:'ChIJ0XPYZplmZIgRZRvYStx_aw8',zeppos:'ChIJGTztEAVnZIgRSydA99kgcDg',rec:'ChIJLxZON6RmZIgRfE6ePpCqpNE'
};
const names={carmichael:"Carmichael College",mayborn:"Mayborn Building",wyatt:'Wyatt Center',rand:'Sarratt & Rand',rec:'Rec Center',zeppos:'Zeppos College',ingram:'E. Bronson Ingram',owen:'Owen • Management Hall',bcc:'Black Cultural Center',peabodyadmin:'Peabody Administration',hank:'Hank Ingram House',stevenson:'Stevenson Center',feather:'Featheringill Hall'};
export const districts=[['Main Campus','Kampus Utama','Campus principal'],['Peabody & Commons','Peabody & Commons','Peabody y Commons'],['West End','West End','West End'],['Athletics & Blair','Olahraga & Blair','Deportes y Blair']];
// Key, original mesh size, setback, district, height, palette, building number.
const catalog=[
 ['kirkland',45,26,38,0,40,0,'11'],
 ['library',58,39,34,0,19,0,'20'],
 ['wyatt',62,33,39,1,24,1,'142'],
 ['alumni',37,19,29,0,16,0,'9'],
 ['rand',69,42,32,0,16,0,'121 / 1'],
 ['zeppos',65,43,31,2,59,0,'304'],
 ['stadium',154,116,23,3,26,0,'30'],
 ['rec',116,79,38,3,20,3,'203'],
 ['peabodylib',39,24,28,1,16,0,'137'],
 ['commons',60,39,27,1,18,0,'151B'],
 ['benton',23,38,31,0,39,0,'19'],
 ['buttrick',46,23,28,0,16,0,'24'],
 ['furman',39,23,29,0,17,2,'15'],
 ['wilson',52,30,30,0,17,0,'125'],
 ['neely',40,25,26,0,14,0,'10'],
 ['law',67,46,27,0,17,1,'13'],
 ['owen',52,44,28,0,18,0,'182'],
 ['ingram',73,46,25,2,21,0,'296'],
 ['slc',49,31,28,2,14,1,'267'],
 ['memorial',89,69,25,3,23,1,'31'],
 ['hawkins',103,92,22,3,12,3,'252'],
 ['blair',95,47,29,3,16,0,'135'],
 ['magnolia',63,31,29,1,16,0,'161'],
 ['peabodyadmin',40,19,27,1,13,0,'138'],
 ['mayborn',30,23,26,1,14,0,'147'],
 ['cohen',37,30,29,1,15,0,'139'],
 ['hank',58,31,27,1,21,0,'280'],
 ['feather',70,39,26,0,19,0,'27'],
 ['stevenson',84,61,26,0,25,2,'SC'],
 ['rothschild',76,52,26,2,24,0,'305'],
 ['carmichael',67,49,28,2,23,0,'306'],
 ['kissam',53,37,30,2,18,0,'295C'],
 ['bcc',29,21,24,0,11,0,'35'],
 ['divinity',68,31,24,0,14,0,'19']
];
export function localToWorld(p,u,v){return [p.x+cos(p.a)*u+sin(p.a)*v,p.z-sin(p.a)*u+cos(p.a)*v]}
export function toLocal(p,x,z){const a=cos(p.a),b=sin(p.a),dx=x-p.x,dz=z-p.z;return [dx*a-dz*b,dx*b+dz*a]}
export const places=catalog.map(([id,modelW,modelD,back,zone,h,t,num],i)=>{
 const record=data[id],p={...cores[id],id,modelW,modelD,back,zone,h,t,num,i,name:names[id]||record.name,record,info:record.short};
 const query=[record.name,'Vanderbilt University',record.address,'Nashville','TN'].filter(Boolean).join(', ');
 p.google='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)+(pins[id]?'&query_place_id='+pins[id]:'');
 return p
});
export const byId=Object.fromEntries(places.map(p=>[p.id,p]));
export const lots=[...places];
for(const [feature,modelW,modelD,h,t=0,back=28] of [
 ['statue',2.8,2.8,5.5,1,12],['admissions',21,15,18.95,0,20],['studio',33,28,11,0],
 ['benson',35,19,12],['westrow',29,29,10],['bookstore',91,20,29,1,36],['science',52,31,19,0,42]
])lots.push({...cores[feature],feature,h,t,modelW,modelD,back});
export const features=Object.fromEntries(lots.filter(p=>p.feature).map(p=>[p.feature,p]));
// At West End Avenue, on the centreline of the drive opposite 23rd Avenue N.
export const oldGymGate={id:'oldGymGate',x:-36.44,z:-455.75,a:.54+PI,w:35,d:1,h:3.35};
const gateAt=(u,v)=>localToWorld(oldGymGate,u,v);
export const gateStart={
 name:'Old Gym',spawn:oldGymArrival,yaw:PI-.54,
 names:['Old Gym entrance','Gerbang Old Gym','Entrada del Old Gym'],
 summary:[
  'Follow the sidewalk toward Admissions Circle. Old Gym is on your right and E. Bronson Ingram College is on your left.',
  'Ikuti trotoar menuju Admissions Circle. Old Gym ada di kanan dan E. Bronson Ingram College di kiri.',
  'Sigue la acera hacia Admissions Circle. El Old Gym queda a la derecha y E. Bronson Ingram College a la izquierda.'
 ]
};
export function atOldGymGate(x,z){
 const [u,v]=toLocal(oldGymGate,x,z);
 return abs(u)<17.85&&v>-16.1&&v<19;
}
export const obstacles=[];
// Two game-only passages join the stadium's east concourse to Hawkins
// Field and Memorial Gym. Share the local wall spans with the 3D model.
export const hawkinsPassages=[
 {side:true, offset:-50.98, start:-44.95, end:.21, center:-26.5, height:10.67, thickness:.85},
 {side:false,offset:-45.3, start:-51.08, end:51.08, center:-23, height:4.02, thickness:1.04}
].map(wall=>{
 const {start,end,center}=wall,half=3;
 return {...wall,half,sections:[[start,center-half],[center+half,end]]}
});
function addBlock(p,x,z,w,d,a,h=p.h){
 const o=[x,z,w,d,a];o.id=p.id;o.h=h;o.c=cos(a);o.s=sin(a);o.radius=hypot(w,d)/2;obstacles.push(o);return o
}
for(const {x,z,w,d,a,h,floor} of fieldProps)if(floor)addBlock({id:'recFixtures'},x,z,w,d,a,h);
for(const work of sculptureStops)addBlock({id:''},work.x,work.z,work.radius*1.5,work.radius*1.4,-work.angle,1.6);
for(const [u,v,w,d] of [[yardBuilding.u,yardBuilding.v,yardBuilding.w,yardBuilding.d],[37.6,22.5,3.1,2.1]]){
 addBlock({id:''},...bridgeXY(u,v),w,d,-Math.atan2(2.3,19.4),1.7);
}
for(const wall of bridgeWalls){
 const o=addBlock({id:''},...wall);
 // Only the long exposed handrails have this profile. Piers remain solid.
 if(wall[3]===.17)o.cameraTop=wall[5]+.66;
}
for(const wall of [...nursingWalls,...yardWalls,...gardenFixtures])addBlock({id:""},...wall);
// The wall is beyond the east sidewalk. A gap at the pillar keeps the footpath open.
addBlock({id:''},...bridgeXY(10.57,20.16),.56,33.02,-Math.atan2(2.3,19.4),1.27);
for(const p of lots){
 p.sx=abs(cos(p.a))*p.w+abs(sin(p.a))*p.d;
 p.sz=abs(sin(p.a))*p.w+abs(cos(p.a))*p.d;
 if(p.id==='stadium'){
  const model={...p,a:p.a-E},sx=p.d/88,sz=p.w/110;
  for(let k of [-1,1]){
   addBlock(p,...localToWorld(model,0,k*48*sz),p.d,14*sz,model.a);
   addBlock(p,...localToWorld(model,36*sx,k*25*sz),16*sx,32*sz,model.a)
  }
  addBlock(p,...localToWorld(model,-36*sx,0),16*sx,85*sz,model.a);
 }else if(p.id==='hawkins'){
  const sx=p.w/p.modelW,sz=p.d/p.modelD;
  for(const s of [-1,1]){
   addBlock(p,...localToWorld(p,s*26.12*sx,19.17*sz),52.47*sx,10.6*sz,p.a+s*PI/4,5.5);
   addBlock(p,...localToWorld(p,s*7.48*sx,42.18*sz),9.1*sx,1.11,p.a,4);
  }
  addBlock(p,...localToWorld(p,50.98*sx,-22.37*sz),.85*sx,45.16*sz,p.a,3.13);
  for(const {side,offset,sections,height,thickness} of hawkinsPassages){
   for(const [a,b] of sections){
    const mid=(a+b)/2,len=b-a;
    addBlock(p,...localToWorld(p,(side?offset:mid)*sx,(side?mid:offset)*sz),
     (side?thickness:len)*sx,(side?len:thickness)*sz,p.a,height);
   }
  }
 }else if(p.feature==='admissions'){
  obstacles.push(obstacle(buildings.find(q=>q.num==='7').rings,p.h,'admissions'));
 }else if(p.id==='stevenson'){
  p.blocks=[]; // The numbered wings below supply the separate courtyard walls.
 }else if(p.id==='rand'){
  // Preserve the open court between the two halls. Ignore the upper
  // ribbon over the terrace so pedestrians can walk underneath it.
  p.blocks=[];
  sarrattCore(({x,z,w,d,base,top})=>{
   if(base>0)return;
   addBlock(p,...localToWorld(p,x,z),w,d,p.a,top);
   p.blocks.push({x,z,w,d})
  });
 }else if(p.id==='alumni'){
  obstacles.push(obstacle(buildings.find(q=>q.num==='9').rings,p.h,'alumni'));
 }else if(p.feature!=='westrow'){
  const front=recess[p.id||p.feature]??p.d/2;
  addBlock(p,...localToWorld(p,0,(front-p.d/2)/2),p.w,front+p.d/2,p.a);
 }
}
// Projecting walls, doors and individual columns on the other halls. Keep
// the space between the posts open. All dimensions are in details.js units.
const pillars={
 benton:[[1.85,.51,.54,2.472,6.18]],
 buttrick:[[.92,.57,.57,1.95],[.88,.37,.41,5.82]],
 furman:[[-.11,4.43,4.45,6.4],[.48,.58,.58,2.225]],
 wilson:[[1.51,.92,1.1,3.12,9.36,15.6,21.84]],
 neely:[[2,.87,.87,7.31]],
 law:[[.51,2.56,1.35,6.83],[1.29,1.06,1.06,4.19]],
 memorial:[[.17,23.14,.72,30.44],[.27,8.6,1.72,17.51],[1.44,3.89,2.42,19.8],[4.65,.68,.68,6.84,12.19]],
 peabodyadmin:[[2.17,1.59,1.59,1.9,4.543,7.571,10.6],[.25,.99,.82,11.6,19.41]],
 mayborn:[[1.44,1.03,1.03,2.7]],
 cohen:[[2.46,1.59,1.59,1.9,5.394,8.99],[.28,1.09,.84,17.91]],
 hank:[[1.52,.65,.65,3.26]],
 rothschild:[[1.48,.65,.65,3.255]],
 bcc:[[2.29,.32,.32,9.164]],
 divinity:[[.61,.96,1.67,5.14]]
};
for(const [id,rows] of Object.entries(pillars)){
 const p=byId[id],sx=p.w/p.modelW,sz=p.d/p.modelD;
 for(const [z,w,d,...xs] of rows)for(const x of xs)for(const sign of [-1,1])
  addBlock(p,...localToWorld(p,x*sign*sx,z*sz+p.d/2),w*sx,d*sz,p.a,4);
 addBlock(p,...localToWorld(p,0,p.d/2+.21*sz),4*sx,.48*sz,p.a,4);
}
for(const wall of terrainWalls)addBlock(wall,wall.x,wall.z,wall.w,wall.d,wall.a,wall.h);
for(const [x,z] of gatePiers)addBlock(oldGymGate,x,z,.76,.76,0,2.36);
for(const [x,z] of oldGymLamps)addBlock(oldGymGate,x,z,.44,.44,0,4.6);
addBlock(oldGymGate,admissionsSign.x,admissionsSign.z,admissionsSign.w,admissionsSign.d,admissionsSign.a,admissionsSign.h);
for(const wall of courtFences)addBlock(oldGymGate,wall.x,wall.z,wall.w,wall.d,wall.a,wall.h).cameraTop=wall.h;
function obstacle(rings,h,id){
 let x1=Infinity,z1=Infinity,x2=-Infinity,z2=-Infinity;
 for(const [x,z] of rings[0]){x1=min(x,x1);z1=min(z,z1);x2=max(x,x2);z2=max(z,z2)}
 const o=[(x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,0];
 return Object.assign(o,{h,id,rings,radius:hypot(x2-x1,z2-z1)*.5});
}
for(const {x,z,yaw} of piers){
 const p=byId.wyatt;
 addBlock(p,...localToWorld(p,x,z),.79,.79,p.a+yaw,2.79);
}
for(const p of corridorWings(background.filter(retainedWing))){
 if(p.key==='alumni'||p.base||p.num==='261')continue; // stadium seating uses recFixtures
 const o=obstacle(p.rings,p.h,p.key);
 obstacles.push(o);
 const place=byId[p.key]||features[p.key];
 if(place)(place.wings??=[]).push(o);
}
// Narrow survey barriers use the same walk-planning obstacle format as mapped wings.
export const mappedSiteSolids=siteObstacles.map(row=>obstacle(row.rings,row.h,'site'));
const siteCells=new Map();
for(const o of mappedSiteSolids){
 for(let i=Math.floor((o[0]-o[2]/2-1)/16);i<=Math.floor((o[0]+o[2]/2+1)/16);i++)
 for(let j=Math.floor((o[1]-o[3]/2-1)/16);j<=Math.floor((o[1]+o[3]/2+1)/16);j++){
  const key=i*4096+j;if(!siteCells.has(key))siteCells.set(key,[]);siteCells.get(key).push(o)
 }
}
// Index actual paved polygons so both wheels can be checked without
// scanning the entire campus on every step. Sports turf is not a path.
const groundIndex=new Map();
const tile=(x,z)=>Math.floor(x/24)*1000+Math.floor(z/24);
for(const k of ['drive','street','parking','sidewalk','brick','athletic'])for(const ring of pave[k]){
 const poly=obstacle(ring,0,'');
 poly.type=k;
 for(let i=Math.floor((poly[0]-poly[2]/2)/24);i<=Math.floor((poly[0]+poly[2]/2)/24);i++)
 for(let j=Math.floor((poly[1]-poly[3]/2)/24);j<=Math.floor((poly[1]+poly[3]/2)/24);j++){
  const id=i*1000+j;
  if(!groundIndex.has(id))groundIndex.set(id,[]);
  groundIndex.get(id).push(poly)
 }
}
export function pavingNear(x,z,radius){
 const records=new Set();
 for(let i=Math.floor((x-radius)/24);i<=Math.floor((x+radius)/24);i++){
  for(let j=Math.floor((z-radius)/24);j<=Math.floor((z+radius)/24);j++){
   for(const record of groundIndex.get(i*1000+j)||[])records.add(record);
  }
 }
 return records;
}
export function paved(x,z,usage='all'){
 const local=groundIndex.get(tile(x,z))?.some(o=>(usage==='all'||o.type!=='athletic'&&(usage!=='park'||o.type!=='street'))&&inside(o,x,z,0));
 if(local||onForecourt(x,z))return true;
 const k=groundKind(x,z,inside);return k>=1&&k<=5&&(usage!=='park'||k!==3)
}
// Natural grass: explicit surveyed lawn, or the campus's default green
// ground between paved features. Athletic courts, roads, water and all
// other mapped surfaces aren't grass. Collision/slope checks still apply.
export function campusGrass(x,z){
 const kind=groundKind(x,z,inside);
 const [west,east,north,south]=campusBounds;
 return !edges(x,z)&&(kind===0||kind===-1&&x>=west&&x<=east&&z>=north&&z<=south)&&!paved(x,z,'all')
}
export function inStreet(x,z){
 return (!!groundIndex.get(tile(x,z))?.some(o=>o.type==='street'&&inside(o,x,z,0))||groundKind(x,z,inside)===3)&&!paved(x,z,'park')
}
function segDist2(x,z,a,b,c,d){
 const u=c-a,v=d-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
 return (x-a-t*u)**2+(z-b-t*v)**2
}
function polyDistance(rings,x,z,r){
 let interior=false,best=Infinity;
 for(const ring of rings){
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[j],[c,d]=ring[i];
   if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))interior=!interior;
   if(r>0){best=min(best,segDist2(x,z,a,b,c,d));if(best<r*r)return 0}
  }
 }
 return interior?0:Math.sqrt(best)
}
import {indexCampusBounds} from './worldFootprints.js';
indexCampusBounds(obstacles);
export const obstacleCount=obstacles.length;
export function inside(o,x,z,r=0){
 const a=x-o[0],b=z-o[1],c=o.c??1,s=o.s??0;
 if(abs(a*c-b*s)>=o[2]/2+r||abs(a*s+b*c)>=o[3]/2+r)return false;
 return !o.rings||polyDistance(o.rings,x,z,r)===0;
}
export function collides(x,z,r=.48,eye=-Infinity){
 if(edges(x,z)||cityObstaclesAt(x,z).some(o=>inside(o,x,z,r)))return true;
 for(const o of obstacles){if(abs(x-o[0])>(o.radius||1)+r||o.cameraTop+.08<eye)continue;if(inside(o,x,z,r))return true}
 return false
}
export function closest(x,z){
 let d=Infinity,place;for(const p of places){
  const l=hypot(p.door[0]-x,p.door[1]-z);
  if(l<d){d=l;place=p}
 }return {d,place}
}
export function distanceToBuilding(p,x,z){
 const [u,v]=toLocal(p,x,z);
 let dist=hypot(max(0,abs(u)-p.w/2),max(0,abs(v)-p.d/2));
 if(p.blocks){
  dist=Infinity;
  for(const b of p.blocks)dist=min(dist,hypot(max(0,abs(u-b.x)-b.w/2),max(0,abs(v-b.z)-b.d/2)));
 }
 if(p.wings)for(const o of p.wings){
  if(abs(x-o[0])>o[2]*.5+dist||abs(z-o[1])>o[3]*.5+dist)continue;
  dist=min(dist,polyDistance(o.rings,x,z,1e-6))
 }
 return dist
}
export function around(x,z,focus){
 let best=Infinity,place;
 for(const p of places){
  if(!p.wings&&(abs(p.x-x)>p.sx/2+54||abs(p.z-z)>p.sz/2+54))continue;
  let d=distanceToBuilding(p,x,z);
  if(d<best){best=d;place=p}
 }
 if(focus&&distanceToBuilding(focus,x,z)<=best+2.6)return {place:focus,d:distanceToBuilding(focus,x,z)};
 return {place,d:best};
}
export const streets=roads.map(r=>r.points);
// The Avenue centreline runs beneath the span. Keep the upper and lower
// sidewalks independent so that pedestrians use both ramps, never a sheer drop.
export const walks=paths.filter(line=>!line.some(p=>bridgeHeight(...p)>0)&&
 !(line[0][0]===350.4&&line[0][1]===39.7&&line[1][0]===357.4));
walks.push([nursingTop,nursingBottom],[nursingTop,bridgeXY(-98.8,-136.8),...bridgeTrail,bridgeXY(61.2,.4),bridgeXY(61.2,5.9)],
 [[354.5,130.6],[363.3,60.4]],[[383,62.7],[376.7,104.4],[367.3,182]],
 [terraceEntry,...terraceStairs,terraceSidewalk]);
const lookup=new WeakMap();
// Distance checks use at most a 12 m threshold. Index nearby line segments once.
function index(lines){
 const bins=new Map();
 for(const line of lines)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],s=[a,b,c,d];
  for(let col=Math.floor((min(a,c)-12)/20);col<=Math.floor((max(a,c)+12)/20);col++)
   for(let row=Math.floor((min(b,d)-12)/20);row<=Math.floor((max(b,d)+12)/20);row++){
    const k=col*1000+row;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s)
   }
 }
 lookup.set(lines,bins);return bins
}
export function distanceFrom(x,z,lines){
 let best=Infinity;
 const grid=lookup.get(lines)||index(lines);
 for(const s of grid.get(Math.floor(x/20)*1000+Math.floor(z/20))||[])best=min(best,segDist2(x,z,...s));
 return Math.sqrt(best)
}
function clearApproach(p){
 let best=Infinity,stand=null;
 for(const delta of [0,-4,4,-9,9,-15,15,-22,22,-29,29]){
  for(let gap=10;gap<=p.back+12;gap+=2){
   const spot=localToWorld(p,delta,p.d/2+gap);
   let score=abs(delta)*.48+abs(gap-p.back)+min(5,distanceFrom(...spot,walks));
   if(score>=best||collides(...spot,1.5))continue;
   for(let j=1;j<gap-1;j+=2){
    if(collides(...localToWorld(p,delta*j/gap,p.d/2+j),.22)){score+=100;break}
   }
   if(score<best){best=score;stand=spot}
  }
 }
 return stand||localToWorld(p,0,p.d/2+p.back)
}
for(const p of lots){
 p.front=localToWorld(p,0,p.d/2);
 if(p.feature==='admissions'){
  // The short end and the octagonal turret face the Admissions Circle.
  p.front=[-41.81,-438.97];p.spawn=[-20.38,-434.34];p.door=[-36.5,-437.3];
  p.yaw=Math.atan2(p.front[0]-p.spawn[0],p.spawn[1]-p.front[1]);continue;
 }
 p.spawn=p.id==='memorial'?[-356,51]:p.id==='rec'?recEntrance:clearApproach(p);
 p.yaw=Math.atan2(p.front[0]-p.spawn[0],p.spawn[1]-p.front[1]);
 const door=p.id==='stadium'?p.spawn:localToWorld(p,0,p.d/2+(p.id==='kirkland'?7.5:6));
 p.door=collides(...door,.9)?p.spawn:door;
}
// Follow the paved ring around the island and join it on the gate side.
export const admissionsCircle=Array.from({length:41},(_,i)=>[-21.75+9*cos(i*PI/20),-420+9*sin(i*PI/20)]);
export const admissionsDrive=[gateAt(0,23),gateAt(0,-21),admissionsCircle[30]];
export const recFields=[],crossings=[];
const straight=walks.filter(a=>a.length===2&&hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])>31);
export const routes=['kirkland','ingram','library','rand','wyatt','commons','stadium','zeppos','rec'].map(id=>{
 const p=byId[id];
 const dist=line=>hypot(line[0][0]-p.x,line[0][1]-p.z);
 return straight.reduce((a,b)=>dist(a)<dist(b)?a:b)
});
export function canAdvance(actor,x,z,r=.42){
 // Sweep the full displacement, even when sprinting, airborne or following
 // a companion. Commit bridge state only after all samples are valid.
 const dx=x-actor.x,dz=z-actor.z,n=max(1,Math.ceil(hypot(dx,dz)/.10));
 if(!Number.isFinite(n)||n>10000)return false;
 const probe={x:actor.x,z:actor.z,belowBridge:actor.belowBridge};
 const bellview=actor.x> -128&&actor.x< -110&&actor.z> -384&&actor.z< -365&&(!actor.mode||actor.mode==='walk');
 let galleryHeight=bellview?siteFloor(actor.x,actor.z,actor.siteElevation):0;
 let h=walkingTerrain(probe.x,probe.z)+lawnDatum(probe.x,probe.z);
 for(let i=1;i<=n;i++){
  const u=actor.x+dx*i/n,v=actor.z+dz*i/n;
  if((siteCells.get(Math.floor(u/16)*4096+Math.floor(v/16))||[]).some(o=>inside(o,u,v,r))||
     collides(u,v,r)||!bridgeStep(probe,u,v,r))return false;
  const next=walkingTerrain(u,v)+lawnDatum(u,v);
  if(['bike','scooter','skate'].includes(actor.mode)&&nursingSteps(u,v))return false;
  if(abs(next-h)>.255||(actor.mode==='cart'&&next>h+.08))return false;
  if(bellview){
   const surface=siteFloor(u,v,galleryHeight);
   if(Math.abs(surface-galleryHeight)>.28)return false;
   galleryHeight=surface
  }
  h=next;probe.x=u;probe.z=v;
 }
 actor.siteElevation=galleryHeight;actor.belowBridge=probe.belowBridge;
 return true;
}
