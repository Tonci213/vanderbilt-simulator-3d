// Surveyed street polylines and parking polygons from the FIS dataset,
// in metres. Routing offsets, density and speeds are simulation choices.
import {roads,pave} from './campusData.js';
import {collides,walks,streets,distanceFrom} from './geography.js';
import {bridgeXY} from './peabodyFrame.js';
const {min,max,hypot,cos,sin,atan2,abs,round,PI}=Math;
function inLot(rings,x,z){
 let inside=false;
 for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j];
   if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
 }
 return inside
}
export const withinBay=(lot,x,z)=>inLot(pave.parking[lot],x,z);
// Orient rows along the predominant curb. Preserve a two-way aisle every
// pair of rows. Test the whole bay against holes, entrances and walks.
export function parking(clearTour){
 let spaces=[];
 for(const [lot,rings] of pave.parking.entries()){
   const edge=rings[0];
   let longest=0,x0,z0,yaw;
   for(let i=0;i<edge.length;i++){
     const [x,z]=edge.at(i-1),[a,b]=edge[i],len=hypot(a-x,b-z);
     if(len>longest){longest=len;x0=x;z0=z;yaw=atan2(b-z,a-x)}
   }
   if(longest<6)continue;
   const cosA=cos(yaw),sinA=sin(yaw),u=[],v=[];
   for(const [x,z] of edge){u.push((x-x0)*cosA+(z-z0)*sinA);v.push((z-z0)*cosA-(x-x0)*sinA)}
   let count=0;
   for(let j=min(...v)+2.88,row=0;j<=max(...v)-2.72;j+=row++%2?5.67:11.85){
     const valid=[];
     for(let k=min(...u)+1.54;k<=max(...u)-1.38;k+=2.95){
       const x=x0+k*cosA-j*sinA,z=z0+k*sinA+j*cosA;
       if(x>477&&x<545&&z>474&&z<541||x>1&&x<90&&z>35&&z<114)continue;
       if(!inLot(rings,x,z)||distanceFrom(x,z,walks)<3.52||distanceFrom(x,z,streets)<6||clearTour(x,z,5.65))continue;
       let good=true;
       for(const a of [-1.42,-1.18,0,1.18,1.42])for(const b of [-2.69,-2.37,-1.42,0,1.42,2.37,2.69])if(!inLot(rings,x+a*cosA-b*sinA,z+a*sinA+b*cosA))good=false;
       if(!good||collides(x,z,2.79))continue;
       valid.push({x,z,yaw:-yaw+(row%2?PI:0),lot})
     }
     valid.forEach((p,i)=>{
       if(count>=44||![valid[i-1],valid[i+1]].some(q=>q&&hypot(p.x-q.x,p.z-q.z)<3.01))return;
       const status=(count*19+lot*11+row*13)%27;
       p.occupied=status>=7;p.kind=(status+lot)%3;p.color=(lot+count*3+row*17)%13;
       spaces.push(p);count++
     })
   }
 }
 return spaces
}
const road=i=>roads[abs(i)].points.slice()[i<0?'reverse':'slice']();
function lane(name,points,offset,mph){
 const line=[],head=[];
 let total=0;
 for(let i=0;i<points.length-1;i++){
   const [x,z]=points[i],[a,b]=points[i+1],len=hypot(a-x,b-z);
   if(len<.01)continue;
   head.push({x,z,s:(a-x)/len,c:(b-z)/len,len});
 }
 for(let i=0;i<head.length;i++){
   const {x,z,s,c,len}=head[i],prev=head[i-1]||head[i],next=head[i+1]||head[i];
   const a=x-offset*.5*(prev.c+c),b=z+offset*.5*(prev.s+s);
   const u=x+s*len-offset*.5*(next.c+c),v=z+c*len+offset*.5*(next.s+s);
   const dx=u-a,dz=v-b,L=hypot(dx,dz);
   line.push({x:a,z:b,dx:dx/L,dz:dz/L,d:total,len:L});total+=L
 }
 const point=d=>{
   const part=line.find(p=>p.d+p.len>=d)||line.at(-1);
   return [part.x+(d-part.d)*part.dx,part.z+(d-part.d)*part.dz]
 };
 function place(p){
   [p.x,p.z]=point(p.d);
   const [a,b]=point(p.d-1.8),[c,d]=point(p.d+1.8);
   p.yaw=atan2(c-a,b-d);p.vx=sin(p.yaw);p.vz=-cos(p.yaw)
 }
 return {name,line,total,mph,point,place}
}
export function avenues(){
 const paths=[];
 function make(list,offset,limit,back=true,trim=0){
   const r=list.flatMap(road);
   // The two local centreline surveys end at West End's median. End
   // local traffic before the arterial's curb rather than on the median.
   if(trim){
     const [u,v]=r.at(-2),[x,z]=r.at(-1),k=trim/hypot(x-u,z-v);
     r[r.length-1]=[x+k*(u-x),z+k*(v-z)]
   }
   paths.push(lane(roads[abs(list[0])].name,r,offset,limit));
   if(back)paths.push(lane(roads[abs(list[0])].name,r.reverse(),offset,limit));
 }
 make([51,-36,35],2.05,25);
 make([51,-36,35],5.43,25);
 make([99,87,17,72,15,96,68],1.98,25);
 make([99,87,17,72,15,96,68],5.55,25,false);
 make([20,97,19],1.78,20,true,18);
 make([91],1.76,20,true,17);
 make([44,60],1.8,20);
 // Edgehill westbound turns south into the outer lane on 21st.
 const elbow=[[68,-14.4],[18,-14.56],[9,-14.56],[5,-14.33],[1,-13],[-2.2,-10.7],[-4.4,-7.6],[-5.84,-3.5],[-6.03,0],[-6.16,80]];
 paths.push(lane('Edgehill Ave',[[860,105.7],[691.4,82.2],...elbow.map(e=>bridgeXY(...e)),[350.6,189.5],[337.1,300],[323.3,419],[312,518],[297.9,651],[286,766],[281,810]],0,20));
 return paths
}
