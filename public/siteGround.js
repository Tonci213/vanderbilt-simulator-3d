import {phiPorch} from './recExteriorFront.js';
import {bellviewGallery} from './bellview.js';
// Vanderbilt Facilities, GreyscaleCampusMap/FeatureServer layers 1 and 4.
// Source XY is retained at 2 cm precision. Wall heights and stair rises are
// estimates fitted to the local USGS 3DEP surface, not measured dimensions.
import {steelFlights} from './surveyedExteriors.js';
import survey from './campusSiteSurvey.json' with {type:'json'};
const decode=points=>points.map(([x,z])=>[x/survey.scale,z/survey.scale]);
const cell=32, key=(x,z)=>Math.floor(x/cell)*8192+Math.floor(z/cell);
export const siteTiles=new Map();
const walking=new Map();
export const siteObstacles=[];
function index(map,ps,o,pad=0){
 const xs=ps.map(p=>p[0]),zs=ps.map(p=>p[1]);
 for(let i=Math.floor((Math.min(...xs)-pad)/cell);i<=Math.floor((Math.max(...xs)+pad)/cell);i++)
  for(let j=Math.floor((Math.min(...zs)-pad)/cell);j<=Math.floor((Math.max(...zs)+pad)/cell);j++){
   const k=i*8192+j;if(!map.has(k))map.set(k,[]);map.get(k).push(o)
  }
}
function draw(kind,points,data){
 const x=points.reduce((n,p)=>n+p[0],0)/points.length,z=points.reduce((n,p)=>n+p[1],0)/points.length;
 const k=key(x,z);if(!siteTiles.has(k))siteTiles.set(k,[]);
 siteTiles.get(k).push({kind,x,z,...data})
}
const midpoint=([a,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const add=(a,x,z)=>[a[0]+x,a[1]+z];
function inside(x,z,points){
 let hit=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[c,d]=points[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit
}
function barrier(a,b,r,top){
 if(length(a,b)<.02)return;
 const w=2*r,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
 const nx=-dz/len*r,nz=dx/len*r;
 siteObstacles.push({h:top,rings:[[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]]]})
}
for(const [,cm,encoded] of survey.walls){
 const rings=encoded.map(decode),h=cm/100;
 draw('wall',rings[0],{rings,h});
 if(h>=.45)for(const ring of rings)for(let i=0;i<ring.length;i++)barrier(ring[i],ring[(i+1)%ring.length],.018,h)
}
for(const [,kind,points] of survey.barriers){
 const run=decode(points);
 for(let i=1;i<run.length;i++){
  const a=run[i-1],b=run[i],segments=Math.ceil(length(a,b)/5);
  for(let j=0;j<segments;j++){
   const part=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   const p=part(j/segments),q=part((j+1)/segments);
   draw(kind,[p,q],{a:p,b:q,last:i===run.length-1&&j===segments-1});
  }
  barrier(a,b,.035,kind==='rail'?.95:1.25)
 }
}
function registerTread(a,b,low,high,apron=false,steel=false){
 const corners=[...a,b[1],b[0]],start=midpoint(a),end=midpoint(b);
 const dx=end[0]-start[0],dz=end[1]-start[1];
 const step={corners,start,dx,dz,squared:dx*dx+dz*dz,low,high,apron,steel};
 index(walking,corners,step);draw('step',corners,step);
}
for(const [source,rise,encoded] of survey.stairs){
 const edges=encoded.map(decode),steel=edges.length>10&&steelFlights.has(source),rh=steel?3.18/(edges.length-1):rise/100;
 for(let i=1;i<edges.length;i++)registerTread(edges[i-1],edges[i],(i-1)*rh,i*rh,false,steel);
 const last=edges.at(-1),a=midpoint(edges.at(-2)),b=midpoint(last),d=length(a,b);
 if(d<.08)continue;
 const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,h=(edges.length-1)*rh;
 const end=last.map(p=>add(p,dx*(steel?1.38:.56),dz*(steel?1.38:.56)));
 registerTread(last,end,h,h,true,steel);
 if(steel)draw('steelwork',[...edges[0],...end],{edges,end,h});
 // Stop at the landing. A flight on the survey does not imply a concrete
 // ramp continuing out into the courtyard or across a neighbouring path.
}
// The outer gallery returns to Bellview's upstairs door. Its open lower
// storey remains available to people on the ground beneath the platform.
const gallery={corners:[...bellviewGallery[0],...bellviewGallery[1].slice().reverse()],h:3.18};
export function siteFloor(x,z,previousHeight){
 if(previousHeight>2.85&&inside(x,z,gallery.corners))return gallery.h;
 let y=x>-296&&x<-284&&z>-144&&z<-128&&inside(x,z,phiPorch)?.495:0;
 for(const s of walking.get(key(x,z))||[]){
  if(!inside(x,z,s.corners))continue;
  const t=s.apron?Math.max(0,Math.min(1,((x-s.start[0])*s.dx+(z-s.start[1])*s.dz)/s.squared)):1;
  y=Math.max(y,s.low+(s.high-s.low)*t)
 }
 return y
}
