// Local navigation only. Build a route once on request, smooth the corners,
// and recheck each step against the room, seated readers and mission partner.
const {hypot,atan2,sin,cos,abs,min,max,PI}=Math;
const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const dir=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const free=(room,point,people,buffer=0)=>
 room.clear(point.x,point.z,.42+buffer)&&!people.some(p=>dist(point,p)<.78+buffer);
function visible(room,a,b,people){
 // Sample a slightly wider corridor than the avatar. This prevents a
 // shortcut accepted between samples from clipping a track railing.
 const n=Math.ceil(dist(a,b)/.09);
 for(let i=1;i<=n;i++)if(!free(room,{x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n},people,room.bounds ? .055 : 0))return false;
 return true
}
export function roomRoute(s,people=[],destination=null){
 const room=s.room;
 const [x,z]=room.level?room.lift:room.exit;
 // Cut over to the authored door motion before reaching the actual wall.
 const goal=destination||{x,z:room.level?z-.23:z-.88};
 if(visible(room,s,goal,people))return [goal];
 // Expanded sports halls need coarser spacing to cover the entire floor.
 const todo=[{x:s.x,z:s.z}],seen=new Set(),size=room.bounds ? .55 : .28;
 for(let i=0;i<todo.length&&i<(room.bounds?12000:7000);i++){
  const a=todo[i];
  if(dist(a,goal)<1.6&&visible(room,a,goal,people)){
   const chain=[goal];let t=a;
   while(t.prev){chain.push(t);t=t.prev}
   chain.reverse();
   const out=[];
   for(let j=0;j<chain.length;){
    let k=chain.length-1;
    while(k>j&&!visible(room,out.at(-1)||s,chain[k],people))k--;
    out.push({x:chain[k].x,z:chain[k].z});j=k+1
   }
   return out
  }
  for(const [dx,dz] of [[0,1],[-1,0],[1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]]){
   const p={x:a.x+size*dx,z:a.z+size*dz,prev:a};
   const key=Math.round((p.x-s.x)/size)*200+Math.round((p.z-s.z)/size);
   if(seen.has(key)||!visible(room,a,p,people))continue;
   seen.add(key);todo.push(p)
  }
 }
 return []
}

export function roomWalker({s,actors,approach,open,clear,notice,tr}){
 let route=null,room=null,prior=0,goal=null;
 const cancel=()=>{if(route){s.steer=s.speed=0}goal=room=route=null};
 const stalled=()=>{
  cancel();notice(tr('Path blocked. Step into the aisle and try again.','Jalur terhalang. Geser ke lorong lalu coba lagi.','Paso bloqueado. Ve al pasillo e inténtalo otra vez.'))
 };
 function start(destination=null){
  if(route)return cancel();
  if(!s.room||s.entry||s.liftRide||s.meeting)return;
  clear();room=s.room;goal=destination;route=roomRoute(s,actors(),goal);prior=0;
  if(!route.length)stalled()
 }
 function advance(dt){
  if(!route)return false;
  if(room!==s.room||s.entry||s.meeting||s.liftRide){cancel();return false}
  const point=route[0],d=dist(s,point);
  const target=d<.04&&route.length===1?(goal?.yaw??(goal?s.yaw:PI)):dir(s,point);
  const change=atan2(sin(target-s.yaw),cos(target-s.yaw));
  s.yaw+=max(-dt*3.7,min(dt*3.7,change));s.face=s.yaw;
  s.speed=0;s.steer=0;s.y=max(0,s.y-3*dt);
  if(abs(change)>.18||s.y>0)return true;
  if(d<.04){
   if(route.length>1){
    if(room.bounds&&free(room,point,actors())){s.x=point.x;s.z=point.z}
    route.shift();return true
   }
   const lift=room.level,assigned=goal;cancel();
   if(assigned){assigned.done?.();return true}
   if(lift)open();else approach();
   return true
  }
  prior=min(3.28,prior+dt*6);
  const length=min(prior*dt,d);
  const p={x:s.x+sin(target)*length,z:s.z-cos(target)*length};
  if(!free(room,p,actors())){stalled();return true}
  s.x=p.x;s.z=p.z;s.speed=prior;
  if(!goal&&!room.level&&route.length===1&&s.z>=9.15&&abs(s.x)<.82&&cos(s.yaw)<-.7){
   approach();if(s.entry)cancel()
  }
  return true
 }
 return {start,cancel,advance,get active(){return !!route}}
}
