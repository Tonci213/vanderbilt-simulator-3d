import {worldParts,canopyHeight,campusTreeHeight} from './worldFootprints.js';
import {noteOutlineFallback} from './roofGenerator.js';
import {corridorBuildings} from './corridorFacades.js';
import entries from './nashvilleDoors.json' with {type:'json'};
import {setSurveyHeights} from './nashvilleMeasured.js';
import {westDetailCells} from './westLandscape.js';
import {streetObstacles} from './nashvilleStreet.js';
// Metro Nashville geography in the campus metre grid. Ring coordinates are stored
// as half-metre delta pairs to keep the mobile download small.
import {background} from './campusData.js';
import {observedFronts,streetStops} from './nashvilleElevations.js';
import survey from './nashvilleSurvey.json' with {type:'json'};
export const cityBounds=survey.bounds;
export const cellSize=survey.size;
export const surfaceColors=['#869d68','#918d85','#93918a','#686b70','#d5cbbb','#cbbca5','#648f9b'];
export const surfaceHeight=[.015,.027,.036,.046,.059,.067,.019];
export const wallColors=['#a56652','#be9377','#b5ada1','#a79d8d','#81929b','#b9aa93','#d3bd99'];
const replace=new Set(survey.replaceOrigins.map(p=>p.join(',')));
export const retainedWing=b=>!replace.has(b.rings[0][0].join(','));
// These pavement arrivals give pedestrians an oblique street-level view of
// the entrance, including both returns of the corner canopy or the door steps.
const streetArrivals={
 'centennial-park':[-961.5,-587.5],'papa-johns':[-180.3,-387.8],'elliston-place':[46.8,-854.2],
 'ryman':[2251.3,-1850.7],'old-gym-west-end':[1.5,-497.4]
};
const streetTargets={'old-gym-west-end':[-18.45,-519.8]};
export const cityStops=[...survey.stops,...streetStops].map(([id,name,address,target,original,pitch])=>{
 const [x,z]=streetTargets[id]||target,spawn=streetArrivals[id]||original;
 return {
 id,name,address,x,z,spawn,door:spawn,pitch,yaw:Math.atan2(x-spawn[0],spawn[1]-z),
 outside:true,survey:true,city:true,num:'',zone:2
}});
export const signs=survey.boards;
export const temple=survey.temple;
function decode(code){
 const raw=atob(code),result=[];let i=0,x=0,z=0;
 function delta(){
  let n=0,shift=0,b;
  do{b=raw.charCodeAt(i++);n|=(b&127)<<shift;shift+=7}while(b&128);
  return (n>>>1)^-(n&1)
 }
 while(i<raw.length){x+=delta();z+=delta();result.push([x*.5,z*.5])}
 return result
}
function polygon(encoded){
 return fromRings(encoded.map(decode))
}
function fromRings(rings){
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(const [x,z] of rings[0]){x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1)}
 const o=[(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0];
 return Object.assign(o,{rings,radius:Math.hypot(x1-x0,z1-z0)/2})
}
export const cityObstacles=[],cityTiles=new Map(),cityRoads=[],cityWalks=[];
const floor=Math.floor,key=(i,j)=>i*1000+j,blocks=new Map();
function obstacle(o){
 cityObstacles.push(o);
 for(let i=floor((o[0]-o[2]/2-3)/cellSize);i<=floor((o[0]+o[2]/2+3)/cellSize);i++)
 for(let j=floor((o[1]-o[3]/2-3)/cellSize);j<=floor((o[1]+o[3]/2+3)/cellSize);j++){
  const id=key(i,j);if(!blocks.has(id))blocks.set(id,[]);blocks.get(id).push(o)
 }
}
const frontageKey=ring=>ring[0].join(',')+';'+ring[1].join(',');
function fitOutline(original){
 const key=frontageKey(original.rings[0]),record=corridorBuildings[key];
 const o=record?.rings?fromRings(record.rings):original;
 o.profile=observedFronts[key];o.realigned=!!record?.rings;
 return o
}
for(const [i,j,records,ground,trees,markings=[],lanes=[]] of survey.tiles){
 const houses=records.map(([h,style,rings,roofType=0])=>Object.assign(fitOutline(polygon(rings)),{h,style,roofType}));

 cityTiles.set(key(i,j),{i,j,houses,trees,markings,lanes,ground:ground.map(([kind,rings])=>Object.assign(polygon(rings),{kind})).sort((a,b)=>surfaceHeight[a.kind]-surfaceHeight[b.kind])});
}
// Hand the same outline and collision contour to the detailed city renderer.
// Keep the original tile indices stable for the entry and roof survey packs.
const additions=b=>observedFronts[frontageKey(b.rings[0])]?.addedToCorridor?1:0;
for(const b of [...background].sort((a,b)=>additions(a)-additions(b))){
 const id=b.rings[0][0].join(','),profile=observedFronts[frontageKey(b.rings[0])];
 if(!profile||b.num||b.key||replace.has(id))continue;
 const o=Object.assign(fitOutline(fromRings(b.rings)),{h:b.h||8,style:b.t||0,roofType:0,profile});
 const i=floor(o[0]/cellSize),j=floor(o[1]/cellSize),tile=cityTiles.get(key(i,j));
 if(tile){tile.houses.push(o);replace.add(id)}
}
for(const tile of cityTiles.values()){
 setSurveyHeights(tile);
 tile.houses.forEach((house,i)=>{house.entries=house.realigned?undefined:entries[tile.i+'/'+tile.j+'/'+i]})
}
for(const tile of cityTiles.values()){
 tile.outlines=worldParts(tile,fromRings);
 for(const b of tile.outlines)obstacle(b);
 for(const b of tile.houses)if(b.outlineRepair)noteOutlineFallback(b,b.outlineRepair);
}
// Index the entire possible crown radius across tile boundaries once per tree.
export function cityTreeHeight(x,z,height){
 const reach=height*.51+.48,seen=new Set();
 for(let i=floor((x-reach)/cellSize);i<=floor((x+reach)/cellSize);i++)
 for(let j=floor((z-reach)/cellSize);j<=floor((z+reach)/cellSize);j++){
  for(const o of blocks.get(key(i,j))||[])seen.add(o);
 }
 return campusTreeHeight(x,z,canopyHeight(x,z,height,seen));
}
// Some athletic blocks belong entirely to the campus renderer. Make their
// separately surveyed street furnishings available to both renderers as well.
for(const [i,j] of westDetailCells){
 const id=key(i,j);
 if(!cityTiles.has(id))cityTiles.set(id,{i,j,houses:[],trees:[],markings:[],lanes:[],ground:[]})
}
for(const rings of streetObstacles())obstacle(fromRings(rings));
for(const rings of survey.water)if(rings.length)obstacle(polygon(rings));
for(const [index,kind,code] of survey.lines){
 if(!code)continue;
 const points=decode(code);
 if(kind===9)cityWalks.push(points);else cityRoads.push({name:survey.roads[index],points,kind})
}
export const cityObstaclesAt=(x,z)=>blocks.get(key(floor(x/cellSize),floor(z/cellSize)))||[];
export function* tilesAround(x,z,reach){
 for(let i=floor((x-reach)/cellSize);i<=floor((x+reach)/cellSize);i++)
 for(let j=floor((z-reach)/cellSize);j<=floor((z+reach)/cellSize);j++){
  const t=cityTiles.get(key(i,j));if(t)yield t
 }
}
export function groundKind(x,z,inside){
 const g=cityTiles.get(key(floor(x/cellSize),floor(z/cellSize)))?.ground;
 if(g)for(let i=g.length-1;i>=0;i--)if(inside(g[i],x,z,0))return g[i].kind;
 return -1
}
export function cityLabel(x,z){
 let nearest=null,best=90;
 for(const p of cityStops){const d=Math.hypot(x-p.spawn[0],z-p.spawn[1]);if(d<best){best=d;nearest=p}}
 return nearest?.name||(x<-950?'West End · Nashville':x>1450&&z< -600?'Downtown Nashville':x>845||z< -720||z>796?'Nashville':null)
}
