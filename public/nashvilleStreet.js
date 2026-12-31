import {westObstacles,westStreetDetails} from './westLandscape.js';
import {approaches} from './roadControls.js';
import {fixtureFootings} from './roadFurniture.js';
// Public sidewalk / road boundaries and crosswalk clearances from Metro's
// pavement survey. The front parking court and small patios follow the views.
import rows from './nashvilleStreetEdges.json' with {type:'json'};
const tiles=new Map(rows.map(([key,curbs,lanes,fixtures,trees])=>[key,{curbs,lanes,fixtures,trees}]));
export const streetTile=(i,j)=>tiles.get(i+','+j);
const forecourts=[
 // x,z, outward normal, width parallel to the frontage, visible depth, finish
 [-1425.5,721.75,-.772,-.636,68.5,26.1,'asphalt'],
 [-178.25,-425.25,.491,.871,10.8,6.8,'slab'],
 [61.5,-820.75,-.733,-.680,11.7,4.4,'slab'],
 [-27.75,-758.25,.594,.805,14.3,3.9,'slab'],
 [2269.25,-1853,-.889,.457,35.8,3.4,'slab']
];
const width=(a,u)=>Math.abs(u)<a[4]/2;
function orientation(a,x,z){
 return [(x-a[0])*a[3]-(z-a[1])*a[2],(x-a[0])*a[2]+(z-a[1])*a[3]]
}
const courtGrade=v=>Math.max(0,Math.min(.80,(v-20)*.10));
export function streetGrade(x,z){
 if(x< -1350&&x> -1490&&z>650&&z<790){
  const a=forecourts[0],[u,v]=orientation(a,x,z);
  if(width(a,u)&&v>20&&v<28.20){
   if(u>=-2&&u<=1.1&&v>=26.5)return Math.max(.08,Math.min(.80,.16*(1+Math.floor((28.2-v)/.30))));
   return courtGrade(v)*Math.min(1,(a[4]/2-Math.abs(u))/3)
  }
 }
 if(x>2245&&x<2285&&z> -1880&&z< -1825){
  const [u,v]=orientation(forecourts[4],x,z),bay=35.8/8;
  if(v>=0&&v<2.05&&[-.5*bay,1.5*bay].some(c=>Math.abs(u-c)<bay*1.23*.53))
   return Math.min(1.38,.23*(1+Math.floor((2.05-v)/.29)))
 }
 return 0
}
export function streetObstacles(){
 const a=forecourts[0],out=[...westObstacles];
 for(const [l,r] of [[-a[4]/2+2,-2],[1.1,a[4]/2-3.3]]){
  const ring=[[l,27.75],[r,27.75],[r,28.21],[l,28.21]].map(([u,d])=>{const [x,,z]=local(a,u,0,d);return [x,z]});
  out.push([ring])
 }
 for(const [x,z,r] of fixtureFootings())out.push([[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]]);
 for(const data of tiles.values()){
  const items=[...data.trees.map(([x,z])=>[x,z,.20]),...data.fixtures.filter(f=>!['fence','bollards'].includes(f[0])).map(f=>[f[1],f[2],.11])];
  for(const [x,z,r] of items)out.push([[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]])
 }
 return out
}
const local=(a,u,y,d)=>[a[0]+a[3]*u+a[2]*d,y,a[1]-a[2]*u+a[3]*d];
function within(a,x,z){
 const u=(x-a[0])*a[3]-(z-a[1])*a[2],v=(x-a[0])*a[2]+(z-a[1])*a[3];
 return Math.abs(u)<a[4]/2&&v>=0&&v<a[5]
}
export const onForecourt=(x,z)=>forecourts.some(a=>within(a,x,z));
function rect(out,pts,color,finish,ground=false){out.push({pts,color,finish,ground})}
function strip(out,x,z,a,b,y,width,color,ground=true){
 const d=Math.hypot(a-x,b-z)||1,nx=(b-z)*width/(2*d),nz=(x-a)*width/(2*d);
 rect(out,[[x-nx,y,z-nz],[a-nx,y,b-nz],[a+nx,y,b+nz],[x+nx,y,z+nz]],color,'plain',ground)
}
function post(out,x,z,low,h,r,color,n=6){
 for(let j=0;j<n;j++){
  const a=j*Math.PI*2/n,b=(j+1)*Math.PI*2/n;
  const p=(angle,y)=>[x+r*Math.cos(angle),y,z+r*Math.sin(angle)];
  rect(out,[p(a,low),p(b,low),p(b,h),p(a,h)],color)
 }
}
function beam(out,a,b,width,color){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dz)||1;
 const X=dz/d*width/2,Z=-dx/d*width/2,H=width*.5;
 rect(out,[[a[0]+X,a[1]-H,a[2]+Z],[b[0]+X,b[1]-H,b[2]+Z],[b[0]+X,b[1]+H,b[2]+Z],[a[0]+X,a[1]+H,a[2]+Z]],color);
 rect(out,[[a[0]-X,a[1]+H,a[2]-Z],[b[0]-X,b[1]+H,b[2]-Z],[b[0]+X,b[1]+H,b[2]+Z],[a[0]+X,a[1]+H,a[2]+Z]],color);
}
function fixtures(out,[kind,x,z,bearing]){
 const a=bearing*Math.PI/180,dx=Math.sin(a),dz=-Math.cos(a);
 if(kind==='bollards'){
  for(let i=-2;i<=2;i++)post(out,x+i*dx*1.55,z+i*dz*1.55,.08,.97,.085,'#858780');
  return
 }
 if(kind==='fence'){
  for(let i=0;i<5;i++){
   const X=x+i*dx*2.25,Z=z+i*dz*2.25;post(out,X,Z,.08,1.84,.045,'#5e6664',5);
   if(i===4)break;rect(out,[[X,.12,Z],[X+2.25*dx,.12,Z+2.25*dz],[X+2.25*dx,1.56,Z+2.25*dz],[X,1.56,Z]],'#414745','screen')
  }return
 }
 const wood=kind==='utility',signal=kind==='signal',height=wood?10.5:signal?6.35:7.5;
 post(out,x,z,.04,height,wood?.17:.11,wood?'#827666':'#434b4c');
 if(wood){
  beam(out,[x-dz*.95,9.63,z+dx*.95],[x+dz*.95,9.63,z-dx*.95],.15,'#8b7c67');
  for(const k of [-.71,0,.71])post(out,x+dz*k,z-dx*k,9.68,9.90,.065,'#a9aeaa',5)
 }else{
  const length=signal?7.2:1.55;
  beam(out,[x,height,z],[x+dx*length,height+.14,z+dz*length],signal?.14:.10,'#566062');
  if(signal){
   for(const t of [.60,.97]){
    const X=x+dx*length*t,Z=z+dz*length*t;
    post(out,X,Z,height-1.04,height,.18,'#353c3a',4);
    for(let j=0;j<3;j++)post(out,X+.07*dz,Z-.07*dx,height-.87+j*.29,height-.72+j*.29,.13,'#4b4e44',6)
   }
  }else post(out,x+dx*length,z+dz*length,height-.13,height+.22,.28,'#9b9f99',8)
 }
}
function forecourt(out,a){
 const [x,z,nx,nz,width,depth,finish]=a,at=(u,y,d)=>local(a,u,y,d),w=width/2;
 const pave=(l,r,v,V,y,color,material)=>rect(out,[at(l,y,v),at(r,y,v),at(r,y,V),at(l,y,V)],color,material,true);
 pave(-w,w,.01,depth,.081,finish==='asphalt'?'#696762':'#bbbab0',finish);
 if(finish!=='asphalt')return;
 pave(-w,w,0,2.45,.09,'#c9c5b9','slab');
 for(let i=-5;i<=5;i++){
  const u=i*3.12;
  for(const d of [3.0,18.4])pave(u,u+.11,d,d+4.8,.10,'#c8c6b4','plain')
 }
 const edge=28.2;
 for(const [l,r] of [[-w+2,-2.0],[1.1,w-3.3]]){
  rect(out,[at(l,0,edge),at(r,0,edge),at(r,.81,edge),at(l,.81,edge)],'#a7a393','ashlar');
  rect(out,[at(l,.81,edge-.55),at(r,.81,edge-.55),at(r,.81,edge+.04),at(l,.81,edge+.04)],'#beb8a8','stone');
 }
 for(const [l,r] of [[-w+2,-2],[1.1,w-3.3]])rect(out,[at(l,.081,20),at(r,.081,20),at(r,.81,28.1),at(l,.81,28.1)],'#8d975c','plain',true);
 for(let j=0;j<5;j++){
  const v=edge-j*.30,y=.16*(j+1);
  pave(-1.99,1.08,v-.30,v,y,'#b7b1a0','stone');
  rect(out,[at(-1.99,y-.16,v),at(1.08,y-.16,v),at(1.08,y,v),at(-1.99,y,v)],'#a29b8b','stone');
 }
}
export function streetDetails(tile){
 const out=westStreetDetails(tile.i,tile.j),data=streetTile(tile.i,tile.j);
 if(data){
  for(const [x,z,a,b,nx,nz] of data.curbs){
   const p=(X,Z,h,d)=>[X+nx*d,h,Z+nz*d];
   rect(out,[p(x,z,.07,-.09),p(a,b,.07,-.09),p(a,b,.207,.00),p(x,z,.207,.00)],'#96948b','stone');
   rect(out,[p(x,z,.207,0),p(a,b,.207,0),p(a,b,.18,.19),p(x,z,.18,.19)],'#c5c0b3','stone');
   strip(out,x-nx*.24,z-nz*.24,a-nx*.24,b-nz*.24,.069,.27,'#96958c');
  }
  for(const [x,z,a,b] of data.lanes)strip(out,x,z,a,b,.083,.125,'#e6e3d5');
  for(const q of data.fixtures){
   if(q[0]==='signal'&&approaches.some(l=>l.kind===1&&Math.hypot(l.site.x-q[1],l.site.z-q[2])<45))continue;
   fixtures(out,q)
  }
 }
 for(const a of forecourts)if(Math.floor(a[0]/192)===tile.i&&Math.floor(a[1]/192)===tile.j)forecourt(out,a);
 return out
}
