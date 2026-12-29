import * as T from './three.module.min.js';
import {colonnades} from './hyphens.js';

// Wyatt Center to East and West halls. The two colonnades follow different
// curves in the surveyed roof layer. The ground level is open to pedestrians.
// https://news.vanderbilt.edu/2011/06/16/birds-eye-view-2/
export function wyattWalks({side,box,put,col,wall,brick,faceShape}){
 const stone=0xe6dfd2,shade=0xb2a896,cap=0xf6edda,roof=0x777879,iron=0x373b3b;
 const level=2.71;
 const shaft=new T.CylinderGeometry(.244,.302,4.61,16);
 function span(a,b,fn){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  side((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-dz,dx),()=>fn(Math.hypot(dx,dz)));
 }
 function floor(p,q,y,h,m){
  const points=[p.edges[0],p.edges[1],q.edges[1],q.edges[0]].map(([x,z])=>new T.Vector2(x,-z));
  faceShape(new T.Shape(points),m,0,y,0,h).rotation.x=-Math.PI/2;
 }
 for(const line of colonnades){
  for(let j=0;j<line.length;j++){
   const p=line[j],q=line[j+1];
   if(q){
    floor(p,q,level-.25,.25,stone);
    floor(p,q,7.68,.52,stone);
    floor(p,q,8.2,.187,roof);
   }
   for(let k=0;k<2;k++){
    const [x,z]=p.edges[k];
    side(x,z,p.yaw,()=>{
     wall(0,1.255,0,.785,2.51,.805);
     box(shade,0,2.597,0,.887,.218,.855);
     box(cap,0,2.776,0,.792,.132,.806);
     col(shade,0,2.863,0,.393,.101);
     col(cap,0,2.966,0,.352,.138);
     put(shaft,stone,0,5.34,0);
     col(shade,0,7.526,0,.294,.109);
     col(stone,0,7.627,0,.346,.126);
     box(cap,0,7.734,0,.8,.151,.784);
    });
    if(!q)continue;
    span(p.edges[k],q.edges[k],width=>{
     const u=width*.5;
     const form=new T.Shape();
     form.moveTo(-u,2.532);form.lineTo(-u,1.97);
     form.quadraticCurveTo(0,2.666,u,1.97);
     form.lineTo(u,2.532);form.closePath();
     const block=faceShape(form,brick,0,0,-.4,.8);
     const uv=block.geometry.attributes.uv;
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);
     const railY=level+.853;
     box(stone,0,level-.104,0,width+.082,.212,.927);
     box(iron,0,railY,0,width,.059,.054);
     box(iron,0,level+.101,0,width,.045,.052);
     const count=Math.ceil((width-.59)/.197);
     for(let i=1;i<=count;i++)box(iron,(width-.465)*(i/(count+1)-.5),level+.47,0,.025,.789,.025);
     box(stone,0,7.971,0,width+.13,.485,.985);
     box(cap,0,8.186,0,width+.155,.081,1.096);
     box(roof,0,8.305,0,width+.152,.17,.976);
     box(shade,0,7.851,0,width+.132,.052,1);
    });
   }
  }
 }
}
