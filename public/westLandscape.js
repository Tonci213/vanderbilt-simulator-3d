// Surveyed pieces around the playing fields, Centennial Park and West End.
import record from './nashvilleCorridor.json' with {type:'json'};
import {campusWallFaces} from './nashvilleElevations.js';
const cells=new Map(),solids=[];
const key=(x,z)=>Math.floor(x/192)+','+Math.floor(z/192);
function locate(x,z,draw){
 const id=key(x,z);
 if(!cells.has(id))cells.set(id,[]);
 cells.get(id).push(draw)
}
function frame(x,z,dx,dz){
 return (u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v]
}
function cuboid(out,at,l,r,b,t,n,f,color,finish){
 if(r<=l||t<=b)return;
 const points=[at(l,b,n),at(r,b,n),at(r,b,f),at(l,b,f)],top=[at(l,t,n),at(r,t,n),at(r,t,f),at(l,t,f)];
 for(let i=0;i<4;i++){
  const j=(i+1)%4;out.push({pts:[points[i],points[j],top[j],top[i]],color,finish})
 }
 out.push({pts:top,color})
}
function solid(at,l,r,a,b){
 solids.push([[[l,a],[r,a],[r,b],[l,b]].map(([u,v])=>{const [x,,z]=at(u,0,v);return [x,z]})])
}
for(const [kind,x,z,X,Z] of record.westBoundaries){
 const d=Math.hypot(X-x,Z-z),at=frame(x,z,(X-x)/d,(Z-z)/d);
 solid(at,0,d,-.12,.12);
 locate((x+X)/2,(z+Z)/2,out=>{
  const box=(l,r,b,t,n,f,c,finish)=>cuboid(out,at,l,r,b,t,n,f,c,finish);
  if(kind==='limestone'){
   box(0,d,.08,.27,-.21,.21,'#b9b5a6','ashlar');
   box(0,d,.71,.83,-.22,.22,'#cac6b8','stone');
   const bays=Math.max(1,Math.round(d/.94)),span=d/bays;
   for(let i=0;i<bays;i++)box(i*span,i*span+Math.min(.27,span),.26,.72,-.16,.16,'#bcb9aa','stone');
  }else if(kind==='brick'){
   box(0,d,.07,1.78,-.16,.16,'#a5654e','brick');
   box(0,d,1.78,1.85,-.18,.18,'#b08a73','stone')
  }else{
   const bays=Math.max(1,Math.round(d/3.05));
   for(let i=0;i<bays;i++)box(i*d/bays,i*d/bays+.06,.06,2.01,-.036,.036,'#737a72');
   box(0,d,.12,1.89,-.016,.016,'#393d38');
   box(0,d,1.90,1.95,-.035,.035,'#63665c')
  }
 })
}
for(const [kind,x,z,angle] of record.parkFurniture){
 const a=angle*Math.PI/180,at=frame(x,z,Math.cos(a),Math.sin(a));
 const bench=kind==='bench';
 solid(at,bench?-.87:-.48,bench?.87:.48,-.22,.22);
 locate(x,z,out=>{
  const box=(l,r,b,t,n,f,c)=>cuboid(out,at,l,r,b,t,n,f,c);
  if(bench){
   for(const u of [-.66,.59]){
    box(u,u+.075,.07,.49,-.22,.22,'#414b46');
    box(u,u+.075,.46,.91,.13,.20,'#414b46')
   }
   for(let i=0;i<4;i++)box(-.93,.93,.46,.52,-.27+i*.134,-.15+i*.134,'#806448');
   for(let i=0;i<3;i++)box(-.93,.93,.60+.13*i,.70+.13*i,.14,.20,'#806448');
  }else{
   for(const v of [-.35,.35]){
    for(const u of [-.42,.36])box(u,u+.06,.06,.84,v,v+.065,'#788083');
    box(-.42,.42,.80,.87,v,v+.065,'#949c9d')
   }
  }
 })
}
for(const o of Object.values(record.westCampus)){
 for(const [edge,finish] of Object.entries(o.faces)){
  const i=Number(edge),a=o.ring[i],b=o.ring[(i+1)%o.ring.length];
  locate((a[0]+b[0])/2,(a[1]+b[1])/2,out=>{
   for(const f of campusWallFaces(o.ring,i,o.height,finish))out.push(f)
  })
 }
}
export const westDetailCells=[...cells.keys()].map(id=>id.split(',').map(Number));
export const westObstacles=solids;
export function westStreetDetails(i,j){
 const out=[];
 for(const draw of cells.get(i+','+j)||[])draw(out);
 return out
}
