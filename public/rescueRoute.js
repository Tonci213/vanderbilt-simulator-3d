// Route the response vehicle along surveyed street centrelines. Road features
// sometimes meet in the middle of another feature rather than sharing a vertex.
import {roads} from './campusData.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
let network;
function streets(){
 if(network)return network;
 const nodes=[],adj=[],cells=new Map();
 const cell=(x,z)=>Math.floor(x/4)+','+Math.floor(z/4);
 function connect(a,b){adj[a].push(b);adj[b].push(a)}
 roads.forEach((road,ri)=>{
  let prev=-1;
  function add(p){
   const idx=nodes.length;
   nodes.push({p,ri});adj.push([]);
   if(prev>=0)connect(prev,idx);
   for(const dx of [-4,0,4])for(const dz of [-4,0,4]){
    for(const j of cells.get(cell(p[0]+dx,p[1]+dz))||[])
     if(nodes[j].ri!==ri&&dist(nodes[j].p,p)<3.35)connect(j,idx);
   }
   const k=cell(...p);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(idx);prev=idx;
  }
  add(road.points[0]);
  for(let i=1;i<road.points.length;i++){
   const a=road.points[i-1],b=road.points[i],n=Math.ceil(dist(a,b)/3);
   for(let j=1;j<=n;j++)add(lerp(a,b,j/n));
  }
 });
 network={nodes,adj};return network;
}
export function streetRoute(start,end){
 const {nodes,adj}=streets(),distance=new Float64Array(nodes.length).fill(Infinity);
 let first=0;
 nodes.forEach(({p},i)=>{if(dist(p,start)<dist(nodes[first].p,start))first=i});
 const parent=new Int32Array(nodes.length).fill(-1),open=new Set([first]);distance[first]=0;
 let last=first;
 while(open.size){
  let at=-1;for(const i of open)if(at<0||distance[i]<distance[at])at=i;
  open.delete(at);
  if(dist(nodes[at].p,end)<dist(nodes[last].p,end))last=at;
  for(const j of adj[at]){
   const d=distance[at]+dist(nodes[j].p,nodes[at].p);
   if(d<distance[j]){parent[j]=at;distance[j]=d;open.add(j)}
  }
 }
 const result=[];
 for(let at=last;at!==-1;at=parent[at])result.push(nodes[at].p);
 return result.reverse();
}
export function track(points){
 const p=[points[0]],d=[0];
 for(const v of points.slice(1)){const step=dist(p.at(-1),v);if(step>.01){p.push(v);d.push(d.at(-1)+step)}}
 const length=d.at(-1);
 function sample(m){
  m=Math.max(0,Math.min(length,m));let i=1;
  while(i<d.length-1&&d[i]<m)i++;
  if(!length)return p[0];
  return lerp(p[i-1],p[i],(m-d[i-1])/(d[i]-d[i-1]));
 }
 function pose(m,offset=0){
  const [x,z]=sample(m),a=sample(m-2.2),b=sample(m+2.2),yaw=Math.atan2(b[0]-a[0],a[1]-b[1]);
  return {x:x+Math.cos(yaw)*offset,z:z+Math.sin(yaw)*offset,yaw}
 }
 return {length,pose,points:p};
}
