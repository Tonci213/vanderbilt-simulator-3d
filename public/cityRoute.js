// Simplified WeGo Route 3 GTFS shapes. East is +x and south is +z.
// The city blocks are compressed to 40% of their measured ground distance.
const outbound=[[-2.8,-3],[256.5,-160.5],[310.4,-181.3],[698.4,-386.4],[659.6,-462],[628,-519.4],[571.8,-626.1],[706,-696.8],[698.1,-712.2],[724.7,-728.1]];
const inbound=[outbound.at(-1),[732,-732.9],[732.4,-736.1],[730,-740.4],[726.4,-742],[692.1,-723.8],[706,-696.8],[661,-673.3],[752.8,-494],[667.1,-447.3],[698.4,-386.4],[310.4,-181.3],[256.5,-160.5],[13.4,-13.2]];
export const streets=[outbound.slice(0,4),outbound.slice(3,8),outbound.slice(7),inbound.slice(0,7),inbound.slice(7,11)];
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
function buildPath(points){
 const line=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1],ab=length(a,b),bc=length(b,c),r=Math.min(6,ab*.28,bc*.28);
  const enter=mix(b,a,r/ab),leave=mix(b,c,r/bc);line.push(enter);
  for(let n=1;n<=6;n++){const t=n/6;line.push(mix(mix(enter,b,t),mix(b,leave,t),t))}
 }
 line.push(points.at(-1));
 // Use the right-hand lane on each leg. Use the same berth for arrival and departure.
 const lane=line.map(([x,z],i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)],d=length(a,b);
  return [x-(b[1]-a[1])/d*2.1,z+(b[0]-a[0])/d*2.1]
 });
 const dist=[0];lane.slice(1).forEach((p,i)=>dist.push(dist[i]+length(lane[i],p)));
 function at(m){
  let i=1;while(i<dist.length-1&&dist[i]<m)i++;
  const [x,z]=mix(lane[i-1],lane[i],Math.min(1,Math.max(0,(m-dist[i-1])/(dist[i]-dist[i-1]||1))));
  return {x,z}
 }
 return {total:dist.at(-1),sample(m){
  const a=at(m-1.4),b=at(m+1.4);
  return {...at(m),yaw:Math.atan2(b.x-a.x,a.z-b.z)}
 }}
}
export const cityRoutes={out:buildPath(outbound),back:buildPath(inbound)};
export const dock=cityRoutes.out.sample(cityRoutes.out.total);
export const door={x:2.95,z:-2.15},lobby={x:13.8,z:-17};
export const furniture=[];
for(const z of [-23,-8,7,22])for(const x of [4.35,17.55])furniture.push({x,z,w:.48,d:.48,type:'column'});
for(const z of [-13,0,13])for(const x of [7.8,14.6])furniture.push({x,z,w:1.05,d:3.35,type:'bench'});
furniture.push({x:11.8,z:-22.4,w:5.6,d:1.25,type:'counter'},{x:16.55,z:17.5,w:1.2,d:1,type:'kiosk'});
export function terminalMove(p,dx,dz){
 const free=(x,z)=>x>=2.1&&x<=19.2&&Math.abs(z)<=26.8&&!furniture.some(q=>Math.abs(x-q.x)<q.w/2+.28&&Math.abs(z-q.z)<q.d/2+.28);
 if(free(p.x+dx,p.z))p.x+=dx;
 if(free(p.x,p.z+dz))p.z+=dz
}
export const atDoor=p=>Math.hypot(p.x-door.x,p.z-door.z)<2.55;
export function terminalPoint(x,z){return {x:dock.x+Math.cos(dock.yaw)*x-Math.sin(dock.yaw)*z,z:dock.z+Math.sin(dock.yaw)*x+Math.cos(dock.yaw)*z}}
export function restoreTrip(trip){
 if(!trip||!['out','back','terminal','outArrived','backArrived'].includes(trip.phase))return null;
 if(trip.phase==='terminal'){
  const pos=trip.person;
  if(!pos||![pos.x,pos.z,pos.yaw].every(Number.isFinite)||pos.x<2.1||pos.x>19.2||Math.abs(pos.z)>26.8)trip.person={...door,yaw:.50};
 }else{
  const dir=trip.phase.startsWith('back')?'back':'out',total=cityRoutes[dir].total;
  if(trip.meters==null&&Number.isFinite(trip.started)){
   trip.meters=total*Math.min(1,Math.max(0,(Date.now()-trip.started)/8000));delete trip.started
  }
  trip.meters=trip.phase.endsWith('Arrived')?total:Math.max(0,Math.min(total,Number(trip.meters)||0));
  if(trip.meters===total)trip.phase=dir+'Arrived'
 }
 return trip
}
