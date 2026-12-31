import {magnoliaBankFaces} from './magnoliaBank.js';
import {nursingBanks,lawnBaseFaces} from './nursingWalk.js';
// North of the Rec, the playing surface sits below the arrival walk.
// Campus Viewer positions and building 261 supply the plan. Depth, seat
// modules and rises are visual estimates, not a survey or an accessible route.
const C=Math.cos(.115913),S=Math.sin(.115913);
export const recPoint=(u,v)=>[-400.86+C*u-S*v,445.4+S*u+C*v];
export const fieldDrop=1.6;
export const stand={start:-30.64,end:-44.15,north:-159,south:-72,rise:.17,run:.43,steps:24};
export function seatLevel(u){
 const {start,rise,run,steps}=stand;
 return rise*Math.min(steps,Math.max(0,Math.ceil((start-u)/run)))
}
export function recGrade(x,z){
 if(x< -450||x> -312||z<245||z>400)return 0;
 const u=(x+400.86)*C+(z-445.4)*S;
 const v=-(x+400.86)*S+(z-445.4)*C;
 if(u<stand.start&&u>=stand.end&&v>=stand.north&&v<=stand.south)return seatLevel(u);
 return localGrade(u,v)
}
// The four sloping panels are planar trapezoids. The same signed distances
// determine the 3D vertices, lower-detail renderer, feet and camera.
const outer=[-30,-178,46.45,-58.65],inner=[-26.6,-171,44.6,-61.25];
export function localGrade(u,v){
 const t=Math.min(1,(u-outer[0])/(inner[0]-outer[0]),(outer[2]-u)/(outer[2]-inner[2]),
   (v-outer[1])/(inner[1]-outer[1]),(outer[3]-v)/(outer[3]-inner[3]));
 return t<=0?0:-fieldDrop*t
}
function rim([l,n,r,s],y){
 return [[l,n],[l,s],[r,s],[r,n]].map(([u,v])=>{const [x,z]=recPoint(u,v);return [x,y,z]})
}
const lip=rim(outer,0),turf=rim(inner,-fieldDrop);
export function fieldBanks(paint){
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  paint([lip[i],lip[j],turf[j],turf[i]],['#668744','#8aa856','#617c3d','#749642'][i])
 }
}
// Keep the exact original 2km UV projection everywhere. Insert a hole
// only around the soccer bowl. Independent panel normals keep the rim crisp.
export function recLandscape(T){
 const pos=[],uv=[],index=[];
 function quad(vertices){
  const n=pos.length/3;
  for(const [x,y,z] of vertices){pos.push(x,y,z);uv.push((x+1075)/2000,(1030-z)/2000)}
  index.push(n,n+1,n+2,n,n+2,n+3);
 }
 const world=[[-1075,0,-970],[-1075,0,1030],[925,0,1030],[925,0,-970]];
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  quad([world[i],world[j],lip[j],lip[i]])
 }
 fieldBanks(quad);quad(turf);lawnBaseFaces(quad);nursingBanks(quad);magnoliaBankFaces(quad);
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.setIndex(index);mesh.computeVertexNormals();
 return mesh
}
