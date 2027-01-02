import {mappedSiteSolids} from './geography.js';
import {nursingSteps} from './nursingWalk.js';
import {cityRoads,cityWalks,cityObstacles} from './nashville.js';
// Navigation uses metres in Vanderbilt GIS space, matching the campus renderers.
// Build a reusable cost grid once, including the trees added by the active renderer.
// Short segments are checked against actual contours before leaving the grid.
import {bounds,campusBounds,edges,obstacles,inside,walks,streets,admissionsDrive,admissionsCircle} from './geography.js';
import {stripes as crosswalks} from './pavements.js';
import {bridgeTrail,bridgeRail,nearBridge,bridgeHeight,bridgeStep,bridgeXY,terraceEntry,terraceSidewalk,terraceStairs,onTerraceStairs} from './bridge.js';
const {abs,min,max,round,ceil,floor,sqrt,hypot}=Math;
let L,R,T,B,H,W,Z,N,steps,land,wide;
function configure(city){
 if(wide===city)return;
 wide=city;[L,R,T,B]=city?bounds:campusBounds;H=city?3:2;
 W=floor((R-L)/H)+3;Z=floor((B-T)/H)+3;N=W*Z;
 steps=[1,-1,W,-W,W+1,W-1,1-W,-1-W];
 road=grid=null;land=new Uint16Array(N)
}
const X=i=>L+(i%W-1)*H,Y=i=>T+(floor(i/W)-1)*H;
const index=(x,z)=>round((x-L)/H)+1+(round((z-T)/H)+1)*W;
const at=i=>[X(i),Y(i)],distance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);

const bins=new Map(),key=(x,z)=>floor(x/16)*1000+floor(z/16);
let lastObj,numObjects,road,grid,closed,score,prev,stamp=0,radius,wheelRouting=false;

let mainland;
const edgeCells=(x,z)=>bins.get(key(x,z));
// Fill a thin strip around a segment. A disk sweep for long diagonal lines
// bounds runtime by the length of the sidewalk instead of its bounding box.
function stroke(a,b,width,paint){
 const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
 const r=width/H;
 const x0=(a[0]-L)/H+1,y0=(a[1]-T)/H+1,x1=x0+dx/H,y1=y0+dz/H;
 for(let j=max(1,ceil(min(y0,y1)-r));j<=min(Z-2,floor(max(y0,y1)+r));j++){
  const cx=dz?x0+dx*(j-y0)/dz:x0,span=dz?r*sqrt(l2)/abs(dz):Infinity;
  const lo=ceil(max(1,min(x0,x1)-r,cx-span)),hi=floor(min(W-2,max(x0,x1)+r,cx+span));
  for(let i=lo;i<=hi;i++){
   const x=(i-x0)*H,z=(j-y0)*H,t=max(0,min(1,(x*dx+z*dz)/(l2||1)));
   const d=(x-t*dx)**2+(z-t*dz)**2;
   if(d<=width*width)paint(i+j*W,d);
  }
 }
}
function makeRoads(){
 road=new Uint8Array(N).fill(29);
 const paint=(lines,w,cb)=>{for(const line of lines)for(let j=1;j<line.length;j++)stroke(line[j-1],line[j],w,cb)};
 paint([...streets,...cityRoads.map(r=>r.points)],5,i=>road[i]=61);
 paint([...walks,...cityWalks,...crosswalks,admissionsCircle,admissionsDrive],2.8,(i,d)=>road[i]=min(road[i],d<1.6?10:d<3.6?13:20));
 score=new Float32Array(N);prev=new Int32Array(N);closed=new Int32Array(N);
}
// Even-odd scanlines preserve holes in interior courtyards. Expand each edge
// by the half-diagonal of a grid cell to leave room between two clear centres.
function wall(i){grid[i]=0}
function footprint(o){
 const [cx,cz,w,d]=o,c=o.c??1,s=o.s??0;
 const margin=H*.708+radius*(o.rings?1:1.42)+.06;
 // Trunks and pillars benefit from a direct box test.
 if(!o.rings){
  const hx=abs(c)*w/2+abs(s)*d/2+margin*1.42,hz=abs(s)*w/2+abs(c)*d/2+margin*1.42;
  for(let j=max(1,ceil((cz-hz-T)/H)+1);j<=min(Z-2,floor((cz+hz-T)/H)+1);j++)
   for(let i=max(1,ceil((cx-hx-L)/H)+1);i<=min(W-2,floor((cx+hx-L)/H)+1);i++){
    const a=L+(i-1)*H-cx,b=T+(j-1)*H-cz;
    if(abs(a*c-b*s)<w/2+margin&&abs(a*s+b*c)<d/2+margin)grid[i+j*W]=0
   }
  return;
 }
 const rows=[];
 for(const ring of o.rings)for(let a=ring.at(-1),i=0;i<ring.length;a=ring[i++]){
  const b=ring[i];stroke(a,b,margin,wall);
  const z0=max(1,ceil((min(a[1],b[1])-T)/H)+1),z1=min(Z-1,ceil((max(a[1],b[1])-T)/H)+1);
  for(let j=z0;j<z1;j++){
   const x=a[0]+(T+H*(j-1)-a[1])*(b[0]-a[0])/(b[1]-a[1]);
   (rows[j]??=[]).push((x-L)/H+1);
  }
 }
 rows.forEach((r,j)=>{
  r.sort((a,b)=>a-b);
  for(let k=1;k<r.length;k+=2){
   const a=max(1,ceil(r[k-1])),b=min(W-2,floor(r[k]));
   if(b>=a)grid.fill(0,j*W+a,j*W+b+1);
  }
 });
}
function rebuild(r,mode){
 const wheels=['bike','scooter','skate'].includes(mode);
 if(!road)makeRoads();
 if(grid&&obstacles.length===numObjects&&obstacles.at(-1)===lastObj&&r===radius&&wheels===wheelRouting)return;
 numObjects=obstacles.length;lastObj=obstacles.at(-1);radius=r;wheelRouting=wheels;grid=road.slice();bins.clear();
 grid.fill(0,0,W);grid.fill(0,N-W);
 for(let j=1;j<Z-1;j++)grid[j*W]=grid[j*W+W-1]=0;
 for(const o of [...obstacles,...cityObstacles,...mappedSiteSolids]){
  const reach=(o.radius||1)+3;
  const rx=o.rings?o[2]/2+3:reach,rz=o.rings?o[3]/2+3:reach;
  if(o[0]+rx<L||o[0]-rx>R||o[1]+rz<T||o[1]-rz>B)continue;
  for(let i=floor((o[0]-rx)/16);i<=floor((o[0]+rx)/16);i++)
   for(let j=floor((o[1]-rz)/16);j<=floor((o[1]+rz)/16);j++){
    const k=i*1000+j;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);
   }
  footprint(o);
 }
 // Ground paths cannot merge with the upper deck halfway across.
 for(let i=1;i<bridgeTrail.length;i++)stroke(bridgeTrail[i-1],bridgeTrail[i],3.36,wall);
 stroke(...terraceStairs,2.26,wall);
 if(wheelRouting)for(let x=296;x<=382;x+=.5)for(let z=-106;z<=-87;z+=.5)if(nursingSteps(x,z)){const i=index(x,z);if(i>W&&i<N-W)grid[i]=0}
 // A few courtyards have narrow pedestrian entrances. Identify them once
 // instead of exhausting the entire main-campus search for each such goal.
 land.fill(0);let largest=0,component=0;
 for(let i=0;i<N;i++)if(grid[i]&&!land[i]){
  prev[0]=i;let n=1;land[i]=++component;
  for(let a=0;a<n;a++)for(let k=0;k<8;k++){
   const b=prev[a]+steps[k];
   if(grid[b]&&!land[b]){prev[n++]=b;land[b]=component}
  }
  if(n>largest){largest=n;mainland=component}
 }
}
function blocked(x,z,r=radius){
 if(edges(x,z)||x<L||x>R||z<T||z>B)return true;
 const list=edgeCells(x,z);if(list)for(const o of list)if(inside(o,x,z,r))return true;
 return false;
}
function visible(a,b){
 const n=max(1,ceil(distance(a,b)/.25)),dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n;
 for(let i=1;i<=n;i++){
  const x=a[0]+dx*i,z=a[1]+dz*i,r=radius+min(.13,.055*min(i,n-i));
  if(blocked(x,z,r)||bridgeRail(x,z,r)||wheelRouting&&(nursingSteps(x,z)||onTerraceStairs(x,z)))return false;
 }
 return true
}
function anchor(p){
 const center=index(...p);let best=Infinity,id=-1;
 for(let r=0;r<8;r++){
  for(let k=-r;k<=r;k++)for(let j=-r;j<=r;j++){
   if(max(abs(k),abs(j))!==r)continue;
   const i=center+j+k*W;if(!grid[i]||abs(X(i)-p[0])>r*H+H)continue;
   const d=distance(p,at(i))+.09*grid[i];
   if(d<best&&visible(p,at(i))){best=d;id=i}
  }
  if(best<r*H+H*.5)break;
 }
 return id;
}
// A binary min-heap with lazy deletion keeps repeated reroutes inexpensive.
const heap=[],weights=[];
function push(i,c){
 let a=heap.length;
 while(a){
  const p=(a-1)>>1;
  if(weights[p]<=c)break;
  heap[a]=heap[p];weights[a]=weights[p];a=p;
 }
 heap[a]=i;weights[a]=c
}
function pop(){
 const v=heap[0],x=heap.pop(),c=weights.pop(),n=heap.length;
 if(!n)return v;
 let a=0;
 while(a*2+1<n){
  let b=a*2+1;
  if(b+1<n&&weights[b+1]<weights[b])b++;
  if(weights[b]>=c)break;
  heap[a]=heap[b];weights[a]=weights[b];a=b;
 }
 heap[a]=x;weights[a]=c;return v
}
function search(start,end){
 if(start<0||end<0)return [];
 if(++stamp>=2147483647){closed.fill(0);stamp=1}
 heap.length=weights.length=0;
 const gx=end%W,gz=floor(end/W);
 push(start,0);score[start]=0;closed[start]=stamp;
 while(heap.length){
  const i=pop();
  if(i===end){
   const a=[];
   for(let j=end;j!==start;j=prev[j])a.push(at(j));
   a.push(at(start));return a.reverse();
  }
  if(closed[i]===-stamp)continue;
  closed[i]=-stamp;
  for(let k=0;k<8;k++){
   const j=i+steps[k];
   if(!grid[j]||closed[j]===-stamp)continue;
   const cost=score[i]+(k<4?.5:.707107)*(grid[j]+grid[i]);
   if(closed[j]===stamp&&cost>=score[j]-.001)continue;
   score[j]=cost;prev[j]=i;closed[j]=stamp;
   const a=abs(j%W-gx),b=abs(floor(j/W)-gz);
   // Slightly weighted octile distance keeps the focus on the destination.
   push(j,cost+11*(max(a,b)+.41421356*min(a,b)));
  }
 }
 return [];
}
function simplify(path){
 const out=[path[0]];
 for(let i=0;i<path.length-1;){
  let next=i+1;
  outer:for(let j=min(i+20,path.length-1);j>i+1;j--){
   const a=path[i],b=path[j],dx=b[0]-a[0],dz=b[1]-a[1],limit=1.8*hypot(dx,dz);
   for(let k=i+1;k<j;k++)if(abs((path[k][0]-a[0])*dz-(path[k][1]-a[1])*dx)>limit)continue outer;
   if(visible(a,b)){next=j;break}
  }
  if(distance(out.at(-1),path[next])>.05)out.push(path[next]);
  i=next;
 }
 out[out.length-1]=path.at(-1);
 return out
}
// For tight stairways and courtyards only, search locally at 0.65 metre
// resolution until a clear connection to the main grid is found.
function access(p,id){
 if(id>=0&&land[id]===mainland)return {id,points:[p]};
 const queue=[{p,cell:0}],seen=new Set([0]);
 for(let i=0;i<queue.length&&i<9600;i++){
  const u=queue[i],cell=index(...u.p);
  if(land[cell]===mainland&&visible(u.p,at(cell))){
   const points=[];
   for(let k=u;k;k=k.parent)points.push(k.p);
   return {id:cell,points:points.reverse()};
  }
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
   const cell=u.cell+j+2048*k;
   if(seen.has(cell))continue;
   const v=[u.p[0]+j*.65,u.p[1]+k*.65];
   if(blocked(...v,radius+.09)||bridgeRail(...v,radius+.09)){seen.add(cell);continue}
   if(!visible(u.p,v))continue;
   seen.add(cell);queue.push({p:v,cell,parent:u});
  }
 }
 return null;
}
function ground(a,b){
 if(distance(a,b)<22&&visible(a,b))return [a,b];
 const i=anchor(a),j=anchor(b);
 if(i>=0&&j>=0&&land[i]===land[j]){
  const points=search(i,j);
  return points.length?simplify([a,...points,b]):[];
 }
 const A=access(a,i),B=access(b,j);if(!A||!B)return [];
 const points=search(A.id,B.id);
 return points.length?simplify([...A.points,...points,...B.points.reverse()]):[];
}
function extension(a,b){
 const d=2.1/distance(a,b);return [a[0]+(a[0]-b[0])*d,a[1]+(a[1]-b[1])*d];
}
const west=extension(bridgeTrail[0],bridgeTrail[1]),east=extension(bridgeTrail.at(-1),bridgeTrail.at(-2));
const deck=[west,...bridgeTrail,east];
const [bridgeX,bridgeZ]=bridgeXY(0);
const eastSide=([x,z])=>x+(2.3/19.4)*(z-bridgeZ)>bridgeX;
const sideWalk=terraceSidewalk;
function snap(p){
 let best=Infinity,point,order;
 for(let i=0;i<deck.length-1;i++){
  const [x,z]=deck[i],dx=deck[i+1][0]-x,dz=deck[i+1][1]-z;
  const t=min(1,max(0,((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz)));
  const q=[x+dx*t,z+dz*t],d=distance(p,q);
  if(d<best){point=q;order=i+t;best=d}
 }
 return {point,order};
}
function onDeck(p){
 return nearBridge(...p,1)&& (onTerraceStairs(...p)||bridgeHeight(...p)>.000001||distance(p,bridgeTrail[0])<.1||distance(p,bridgeTrail.at(-1))<.1)
}
function span(a,b){
 // Join the short stair spur at the MRB terrace, never diagonally across
 // the handrails at its southern corner.
 const sa=onTerraceStairs(...a),sb=onTerraceStairs(...b);
 if(sa&&sb)return [a,b];
 if(sa)return join([a,terraceStairs[0]],span(terraceEntry,b));
 if(sb)return join(span(a,terraceEntry),[terraceStairs[0],b]);
 const A=snap(a),B=snap(b);
 if(B.order<A.order)return span(b,a).reverse();
 return [a,A.point,...deck.filter((_,i)=>i>A.order&&i<B.order),B.point,b];
}
function join(...parts){
 if(parts.some(a=>!a.length))return [];
 const result=[];
 for(const part of parts)for(const p of part)if(!result.length||distance(result.at(-1),p)>.045)result.push(p);
 result[result.length-1]=parts.at(-1).at(-1);return result;
}
export function routeTo(s,dest){
 if(!s||!dest||!Number.isFinite(s.x+s.z+dest[0]+dest[1]))return [];
 const a=[s.x,s.z],b=[dest[0],dest[1]];
 configure([a,b].some(([x,z])=>x<campusBounds[0]+4||x>campusBounds[1]-4||z<campusBounds[2]+4||z>campusBounds[3]-4));
 rebuild(s.mode==='cart'?.89:.42,s.mode);
 if(blocked(...a)||blocked(...b))return [];
 if(distance(a,b)<.05&&!s.belowBridge)return [a,b];
 // Leave the underpass along 21st before heading to either ramp.
 if(s.belowBridge&&nearBridge(...a,3.5)){
  const {point}=snap(a);
  const sign=b[1]>point[1]?1:-1;
  for(const dir of [sign,-sign]){
   const q=[point[0]-.71*dir,point[1]+6*dir],actor={x:a[0],z:a[1],belowBridge:true};
   let ok=true;
   for(let i=1;i<=40;i++){
    const x=a[0]+(q[0]-a[0])*i/40,z=a[1]+(q[1]-a[1])*i/40;
    if(blocked(x,z)||!bridgeStep(actor,x,z,radius)){ok=false;break}
    actor.x=x;actor.z=z;
   }
   if(!ok)continue;
   const path=routeTo({...s,x:q[0],z:q[1],belowBridge:false},b);
   if(path.length)return join([a,q],path);
  }
  return [];
 }
 const onA=onDeck(a),onB=onDeck(b);
 if(onA&&onB)return join(span(a,b));
 const start=eastSide(a)?east:west,end=eastSide(b)?east:west;
 if(onA&&onTerraceStairs(...a)&&!eastSide(b)&&distance(b,sideWalk)<distance(b,west)){
  const path=join([a,terraceStairs[1],sideWalk],ground(sideWalk,b));
  if(path.length)return path;
 }
 if(onB&&onTerraceStairs(...b)&&!eastSide(a)&&distance(a,sideWalk)<distance(a,west)){
  const path=join(ground(a,sideWalk),[sideWalk,terraceStairs[1],b]);
  if(path.length)return path;
 }
 if(onA)return join(span(a,end),ground(end,b));
 if(onB)return join(ground(a,start),span(start,b));
 // Use the bridge for trips between the main quadrangles and Peabody.
 // For trips farther south, e.g. Blair to the Commons, prefer local walks.
 if(start!==end&&min(a[1],b[1])<210&&max(a[1],b[1])>-50&&distance(a,b)>55){
  const path=join(ground(a,start),span(start,end),ground(end,b));
  if(path.length)return path;
 }
 return ground(a,b);
}
