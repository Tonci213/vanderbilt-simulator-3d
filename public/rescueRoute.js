// Route the response vehicle along surveyed street centrelines. Road features
// sometimes meet in the middle of another feature rather than sharing a vertex.
import {roads} from './campusData.js';
import {paved,obstacles,inside,edges as outsideWorld} from './geography.js';
import {cityObstaclesAt} from './nashville.js';
import {roadAt} from './roadControls.js';
import data from './nashvilleControls.json' with {type:'json'};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
let network;
// Route searches need tens of thousands of clearance queries. Index the
// same campus hulls used by the walking engine so a phone does not scan
// every building for each candidate road edge.
let obstacleGrid=new Map(),indexedCount=-1;
function roadCollides(x,z,r){
 const cell=(a,b)=>Math.floor(a/24)+','+Math.floor(b/24);
 if(indexedCount!==obstacles.length){
  obstacleGrid=new Map();indexedCount=obstacles.length;
  for(const o of obstacles){
   const radius=(o.radius||Math.hypot(o[2],o[3])*.5)+3;
   for(let i=Math.floor((o[0]-radius)/24);i<=Math.floor((o[0]+radius)/24);i++)
    for(let j=Math.floor((o[1]-radius)/24);j<=Math.floor((o[1]+radius)/24);j++){
     const k=i+','+j;if(!obstacleGrid.has(k))obstacleGrid.set(k,[]);obstacleGrid.get(k).push(o)
    }
  }
 }
 return outsideWorld(x,z)||cityObstaclesAt(x,z).some(o=>inside(o,x,z,r))||
 (obstacleGrid.get(cell(x,z))||[]).some(o=>inside(o,x,z,r))
}
const onRoad=(x,z)=>{
 if(paved(x,z))return true;
 const r=roadAt(x,z);if(!r)return false;
 const at=Math.max(0,Math.min(r.length,(x-r.x)*r.dx+(z-r.z)*r.dz));
 return Math.hypot(x-r.x-r.dx*at,z-r.z-r.dz*at)<2.8
};
const clearPoint=p=>!roadCollides(p[0],p[1],1.30)&&onRoad(...p);
function streets(){
 if(network)return network;
 const nodes=[],adj=[],cells=new Map(),known=new Map();
 const cell=(x,z)=>Math.floor(x/3.5)+','+Math.floor(z/3.5);
 const source=[...roads,...data.roads.map(([name,mph,one,points])=>({name:data.names[name],points}))];
 function connect(a,b){if(a!==b){adj[a].push(b);adj[b].push(a)}}
 source.forEach((road,ri)=>{
  for(const lane of [0,-2.35,2.35]){
   let prev=-1;
   const add=(p,tangent)=>{
    const l=Math.hypot(...tangent)||1;
    p=[p[0]-tangent[1]/l*lane,p[1]+tangent[0]/l*lane];
    const k=p.map(x=>Math.round(x*5)).join(',');
    if(known.has(k)){const idx=known.get(k);if(prev>=0&&dist(nodes[prev].p,p)<4.5)connect(prev,idx);prev=idx;return}
    const idx=nodes.length;
    nodes.push({p,ri,named:!!road.name,lane});adj.push([]);known.set(k,idx);
    if(prev>=0&&dist(nodes[prev].p,p)<4.5)connect(prev,idx);
    for(const dx of [-3.5,0,3.5])for(const dz of [-3.5,0,3.5])
     for(const j of cells.get(cell(p[0]+dx,p[1]+dz))||[])
      if((nodes[j].ri!==ri||nodes[j].lane!==lane)&&dist(nodes[j].p,p)<3.35)connect(j,idx);
    const bucket=cell(...p);if(!cells.has(bucket))cells.set(bucket,[]);cells.get(bucket).push(idx);prev=idx
   };
   for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],d=dist(a,b);if(d<.1)continue;
    const tangent=[b[0]-a[0],b[1]-a[1]],n=Math.ceil(d/3);
    if(i===1)add(a,tangent);
    for(let j=1;j<=n;j++)add(lerp(a,b,j/n),tangent)
   }
  }
 });
 const valid=new Int8Array(nodes.length),edges=new Map();
 function nodeOK(i){return valid[i]===1||valid[i]===0&&((valid[i]=clearPoint(nodes[i].p)?1:-1)===1)}
 function edgeOK(a,b){
  if(!nodeOK(b))return false;
  const key=Math.min(a,b)*nodes.length+Math.max(a,b);if(edges.has(key))return edges.get(key);
  const p=nodes[a].p,q=nodes[b].p,ok=clearPoint(lerp(p,q,.5));
  edges.set(key,ok);return ok
 }
 network={nodes,adj,nodeOK,edgeOK};return network
}
class RouteHeap{
 constructor(){this.items=[]}
 push(i,priority,cost){const a=this.items,v={i,priority,cost};let k=a.length;a.push(v);while(k){const p=(k-1)>>1;if(a[p].priority<=priority)break;a[k]=a[p];k=p}a[k]=v}
 pop(){const a=this.items,v=a[0],last=a.pop();if(a.length){let k=0;while(k*2+1<a.length){let i=k*2+1;if(i+1<a.length&&a[i+1].priority<a[i].priority)i++;if(a[i].priority>=last.priority)break;a[k]=a[i];k=i}a[k]=last}return v}
 get size(){return this.items.length}
}
function* routeSearch(start,end){
 const {nodes,adj,nodeOK,edgeOK}=streets(),distance=new Float64Array(nodes.length).fill(Infinity);
 const starts=nodes.map(({p},i)=>[i,dist(p,start)]).sort((a,b)=>a[1]-b[1]);
 const first=starts.find(([i])=>nodeOK(i))?.[0];
 if(first==null)return [start];
 const parent=new Int32Array(nodes.length).fill(-1),open=new RouteHeap();distance[first]=0;
 open.push(first,dist(nodes[first].p,end),0);
 let last=first,near=dist(nodes[first].p,end),expanded=0;
 while(open.size){
  const item=open.pop(),at=item.i;if(item.cost!==distance[at])continue;expanded++;
  const separation=dist(nodes[at].p,end);if(separation<near){last=at;near=separation}
  if(near<=2.2||near<25&&expanded>14000||expanded>28000)break;
  for(const j of adj[at]){
   const base=dist(nodes[j].p,nodes[at].p),d=distance[at]+base*(nodes[j].named?1.0:1.12)+(nodes[j].lane!==nodes[at].lane?.18:0);
   if(d>=distance[j]||!edgeOK(at,j))continue;
   parent[j]=at;distance[j]=d;open.push(j,d+dist(nodes[j].p,end),d);
  }
  if(expanded%80===0)yield expanded
 }
 const result=[];
 for(let at=last;at!==-1;at=parent[at])result.push(nodes[at].p);
 return result.reverse()
}
export function streetRoute(start,end){const g=routeSearch(start,end);let v;do{v=g.next()}while(!v.done);return v.value}
export async function streetRouteAsync(start,end){
 const g=routeSearch(start,end);let v;
 do{v=g.next();if(!v.done)await new Promise(r=>setTimeout(r,0))}while(!v.done);
 return v.value
}
export function track(points){
 const p=[points[0]],d=[0];
 for(const v of points.slice(1)){const step=dist(p.at(-1),v);if(step>.01){p.push(v);d.push(d.at(-1)+step)}}
 const length=d.at(-1);
 function sample(m){
  m=Math.max(0,Math.min(length,m));let lo=1,hi=d.length-1;
  while(lo<hi){const mid=(lo+hi)>>1;if(d[mid]<m)lo=mid+1;else hi=mid}const i=lo;
  if(!length)return p[0];
  return lerp(p[i-1],p[i],(m-d[i-1])/(d[i]-d[i-1]));
 }
 function pose(m,offset=0){
  const [x,z]=sample(m),a=sample(m-2.2),b=sample(m+2.2),yaw=Math.atan2(b[0]-a[0],a[1]-b[1]);
  return {x:x+Math.cos(yaw)*offset,z:z+Math.sin(yaw)*offset,yaw}
 }
 return {length,pose,points:p};
}

// Emergency trips use road centres. Do not interpolate sideways through a
// building or take a shortcut off the paved street. Reduce speed at bends.
export const rescueMaxSpeed=8.5; // 19 mph; a simulation, not emergency instructions
export function rescueSpeed(route,m){
 const p=route.pose(m),before=route.pose(Math.max(0,m-5)),after=route.pose(Math.min(route.length,m+8));
 const turn=Math.abs(Math.atan2(Math.sin(after.yaw-before.yaw),Math.cos(after.yaw-before.yaw)));
 const posted=(roadAt(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))?.mph||20)*.44704;
 return Math.min(rescueMaxSpeed,posted,turn>.9?2.8:turn>.38?4.6:rescueMaxSpeed);
}
export function rescueFootprintClear(p){
 for(const offset of [-2.6,-1.3,0,1.3,2.6]){
  if(roadCollides(p.x+Math.sin(p.yaw)*offset,p.z-Math.cos(p.yaw)*offset,1.16))return false;
 }
 return onRoad(p.x,p.z);
}
export function rescueStep(route,meters,speed,dt,traffic=[]){
 dt=Math.min(.2,Math.max(0,dt));const remaining=Math.max(0,route.length-meters),here=route.pose(meters);
 traffic=traffic.filter(c=>Math.abs(c.x-here.x)<34&&Math.abs(c.z-here.z)<34);
 let wanted=Math.min(rescueSpeed(route,meters),Math.sqrt(6*remaining)),obstruction=Infinity;
 // Look ahead along the intended curved path; do not drive through a
 // vehicle which has not finished pulling aside.
 for(let d=0;d<=Math.min(27,remaining);d+=1.1){
  const q=route.pose(meters+d);
  if(traffic.some(c=>Math.hypot(c.x-q.x,c.z-q.z)<((c.half||2.36)+2.9)&&Math.abs((c.x-q.x)*Math.cos(q.yaw)+(c.z-q.z)*Math.sin(q.yaw))<(c.width||.99)+1.16+.20)){
   obstruction=Math.max(0,d-1.15);break
  }
 }
 wanted=Math.min(wanted,Math.sqrt(6*obstruction));
 const nextSpeed=Math.min(wanted,speed+dt*2.1),advance=Math.min(remaining,obstruction,nextSpeed*dt);
 let next=meters+advance;
 if(advance&& !rescueFootprintClear(route.pose(next))){next=meters;return {meters:next,speed:0,blocked:true}}
 return {meters:next,speed:nextSpeed,blocked:false};
}

function* validatedTrack(points){
 const raw=track(points);let last=0,count=0;
 for(let m=0;m<=raw.length;m+=.85){
  if(!rescueFootprintClear(raw.pose(m)))break;
  last=m;if(++count%80===0)yield count
 }
 if(rescueFootprintClear(raw.pose(raw.length))&&last>=raw.length-.86)return raw;
 const finish=Math.min(raw.length,last);
 return {...raw,length:finish,pose(m,offset=0){return raw.pose(Math.min(finish,m),offset)}}
}
export function safeRescueTrack(points){const g=validatedTrack(points);let v;do{v=g.next()}while(!v.done);return v.value}
export async function safeRescueTrackAsync(points){
 const g=validatedTrack(points);let v;
 do{v=g.next();if(!v.done)await new Promise(r=>setTimeout(r,0))}while(!v.done);
 return v.value
}

// Use the widths projected onto both vehicles' axes, including diagonal buses.
function bodyClearance(p,car){
 const dx=car.x-p.x,dz=car.z-p.z,a=p.yaw,b=car.yaw??Math.atan2(car.vx||0,-(car.vz??-1));
 const align=Math.abs(Math.cos(b-a)),cross=Math.abs(Math.sin(b-a));
 const h=car.half||2.36,w=car.width||.99;
 const af=Math.sin(a),ar=Math.cos(a),bf=Math.sin(b),br=Math.cos(b);
 return Math.max(
  Math.abs(dx*af-dz*ar)-2.93-h*align-w*cross,
  Math.abs(dx*ar+dz*af)-1.16-h*cross-w*align,
  Math.abs(dx*bf-dz*br)-h-2.93*align-1.16*cross,
  Math.abs(dx*br+dz*bf)-w-2.93*cross-1.16*align);
}
export function vehicleOverlap(p,car,margin=.20){return bodyClearance(p,car)<=margin}
export function responseDrive(route,state,dt,traffic,clear=rescueFootprintClear){
 const m=state.meters,offset=state.offset||0,here=route.pose(m,offset),remaining=Math.max(0,route.length-m);
 const nearby=traffic.filter(c=>Math.hypot(c.x-here.x,c.z-here.z)<35);
 // At pickup a queued bumper can already touch the departure envelope.
 // Permit increasing separation from an existing contact, while preventing
 // deeper contact or entry into a new occupied footprint.
 const contacts=nearby.map(car=>bodyClearance(here,car));
 function occupied(p,margin=.20){
  return nearby.some((car,i)=>{
   const gap=bodyClearance(p,car);
   return gap<=margin&&(contacts[i]>margin||gap<=contacts[i]+.000001);
  });
 }
 const look=Math.min(22,remaining);
 const approach=(from,to,delta)=>from+Math.sign(to-from)*Math.min(delta,Math.abs(to-from));
 function room(goal){
  for(let d=.45;d<look+.45;d+=1){
   const advance=Math.min(d,remaining);
   const p=route.pose(m+advance,approach(offset,goal,advance*.48+.08));
   if(!clear(p)||occupied(p))return advance-.45;
  }
  return look;
 }
 // Retain a clear passing line until the rear of the ambulance has cleared
 // the obstacle. A small preference for the centre brings it back gradually.
 let chosen=0,space=nearby.length?room(0):look;
 if(space<look-.1||offset){
  let best=space-.25*Math.abs(offset);
  for(const goal of [state.goal||0,1.4,-1.4,2.8,-2.8,3.55,-3.55,4.30,-4.30,5.15,-5.15]){
   const gap=room(goal),score=gap-.16*Math.abs(goal)-.25*Math.abs(goal-offset);
   if(score>best+.035){best=score;chosen=goal;space=gap}
  }
 }
 dt=Math.min(.2,Math.max(0,dt));
 // If the nose is boxed in, let the steering use the remaining paved
 // shoulder before asking for another forward step. Check the whole sweep.
 if(space<1.1&&nearby.length){
  let best=space;
  for(const side of [-1,1]){
   for(let lateral=.24;lateral<=1.45;lateral+=.24){
    const nextOffset=offset+side*lateral;
    if(Math.abs(nextOffset)>5.25)break;
    const sidePose=route.pose(m,nextOffset);
    if(!clear(sidePose)||occupied(sidePose,.08))break;
    let reach=0;
    for(let d=.25;d<=Math.min(8,remaining);d+=.5){
     const p=route.pose(m+d,nextOffset);
     if(!clear(p)||occupied(p,.16))break;
     reach=d;
    }
    if(reach-lateral*.30>best+.10){best=reach-lateral*.30;chosen=nextOffset}
   }
  }
 }
 const limit=Math.min(rescueSpeed(route,m),Math.sqrt(6*remaining),Math.sqrt(5*Math.max(0,space)),chosen?4.5:Infinity);
 const speed=approach(state.speed||0,limit,dt*(limit<(state.speed||0)?5:2.1));
 const step=Math.min(remaining,Math.max(0,space),speed*dt);
 const nextOffset=approach(offset,chosen,dt*(.58+speed*.22));
 const next=route.pose(m+step,nextOffset);
 if(!clear(next)||occupied(next,.06)){
  return {meters:m,speed:0,offset,goal:chosen};
 }
 return {meters:m+step,speed,offset:nextOffset,goal:chosen};
}
