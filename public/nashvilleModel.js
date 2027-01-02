import {roofFits,noteCityFallback} from './roofGenerator.js';
import {motleyRoof} from './corridorFacades.js';
import {measuredRoof} from './nashvilleMeasured.js';
import {observedShape} from './nashvilleElevations.js';
import {temple} from './nashville.js';
// The peristyle sits on the measured Parthenon footprint. Shared faces keep the
// long colonnades, pediments and steps visible in both rendering modes.
const [cx,cz,dx,dz,L,W]=temple;
const at=(u,y,v)=>[cx+dx*u-dz*v,y,cz+dz*u+dx*v];
export const templeFaces=[];
function face(color,...p){templeFaces.push({color,pts:p.map(q=>at(...q))})}
function box(a,b,y,h,c){
 const q=[[-a,-b],[a,-b],[a,b],[-a,b]];
 face(c,...q.map(([x,z])=>[x,h,z]));
 // Short strips let the Canvas depth sorter interleave the wall correctly
 // with columns along the entire flank.
 for(let i=0;i<4;i++){
  const [x,z]=q[i],[u,v]=q[(i+1)%4],n=Math.ceil(Math.hypot(u-x,v-z)/3);
  const point=(t,Y)=>[x+(u-x)*t,Y,z+(v-z)*t];
  for(let j=0;j<n;j++)face(c,point(j/n,y),point((j+1)/n,y),point((j+1)/n,h),point(j/n,h))
 }
}
const A=L/2,B=W/2;
for(let i=0;i<4;i++)box(A-i*.38,B-i*.38,i*.32,(i+1)*.32,i%2?'#c3ac88':'#d0ba97');
// The park views show a deep shadow
// behind the freestanding columns. Bake the sheltered stone tone into the
// cella so phones without dynamic shadows retain the depth of the portico.
box(A-6.4,B-5.25,1.28,13.3,'#776347');
const ax=A-2.6,az=B-2.55;
function column(x,z){
 // Alternating ridges and inset flute centres run the full shaft height.
 const point=(j,y,r)=>[x+r*Math.cos(j*Math.PI/12),y,z+r*Math.sin(j*Math.PI/12)];
 for(let j=0;j<24;j++){
  const r=j%2?.90:.98,R=j%2?.705:.765,r2=j%2?.98:.90,R2=j%2?.765:.705;
  const lit=Math.sin(j*Math.PI/12-.82);
  const shaft=lit>.32?(j%2?'#e4d1ac':'#d2bc99'):lit<-.32?(j%2?'#b69e7f':'#a48d70'):(j%2?'#d3bb96':'#c2aa89');
  face(shaft,point(j,1.28,r),point(j+1,1.28,r2),point(j+1,11.98,R2),point(j,11.98,R))
 }
 for(let i=0;i<12;i++){
  const a=2*i,b=a+2;
  face('#c5ae8c',point(a,11.96,.77),point(b,11.96,.77),point(b,12.46,1.04),point(a,12.46,1.04));
 }
 const r=1.04;
 for(const [ux,uz,vx,vz] of [[-r,-r,r,-r],[r,-r,r,r],[r,r,-r,r],[-r,r,-r,-r]])
  face('#cab698',[x+ux,12.43,z+uz],[x+vx,12.43,z+vz],[x+vx,12.66,z+vz],[x+ux,12.66,z+uz]);
}
for(const v of [-az,az])for(let i=0;i<17;i++)column(-ax+2*ax*i/16,v);
for(const u of [-ax,ax])for(let i=1;i<7;i++)column(u,-az+2*az*i/7);
box(ax+1.16,az+1.18,12.65,14.8,'#cfba97');
face('#8a7558',[-ax-1.14,12.65,-az-1.16],[-ax-1.14,12.65,az+1.16],[ax+1.14,12.65,az+1.16],[ax+1.14,12.65,-az-1.16]);
box(ax+1.24,az+1.25,13.37,13.60,'#ddc9a9');
box(ax+1.45,az+1.45,14.8,15.45,'#d8c3a3');
// Triglyphs alternate with recessed stone panels around the entablature.
for(const end of [false,true])for(const sign of [-1,1]){
 const reach=end?az:ax,outer=end?ax+1.16:az+1.18,bays=end?14:32;
 const pos=(u,h,d)=>end?[sign*(outer+d),h,u]:[u,h,sign*(outer+d)];
 for(let i=0;i<=bays;i++){
  const m=-reach+2*reach*i/bays;
  face('#a59176',pos(m-.29,13.67,.035),pos(m+.29,13.67,.035),pos(m+.29,14.73,.035),pos(m-.29,14.73,.035));
  for(const d of [-.17,.05])face('#c5af8e',pos(m+d,13.68,.05),pos(m+d+.075,13.68,.05),pos(m+d+.075,14.73,.05),pos(m+d,14.73,.05))
 }
}
for(const s of [-1,1]){
 const u=s*(ax+1.4),half=az+1.4;
 const top=v=>15.45+4.15*(1-Math.abs(v)/half);
 for(let i=-12;i<12;i++){
  const v=half*i/12,V=half*(i+1)/12;
  face('#99836a',[u,15.45,v],[u,15.45,V],[u,top(V),V],[u,top(v),v])
 }
 const e=az+1.43,g=s*(ax+1.51);
 for(const side of [-1,1]){
  face('#e2cda9',[g,15.30,side*e],[g,15.63,side*e],[g,19.91,0],[g,19.55,0]);
  face('#a79174',[g,15.52,side*(e-.65)],[g,15.70,side*(e-.65)],[g,19.55,0],[g,19.38,0])
 }
 // Model shallow folds and irregular highlights in each sculpted tympanum.
 const relief=(v,y,depth)=>[s*(ax+1.42+depth),y,v];
 for(let i=-10;i<=10;i++){
  const v=i*1.24,r=.61,span=3.48*(1-Math.abs(v)/(az+1.2));
  const y=15.55,lean=Math.sin(i*2.04)*.22;
  face('#c0ab88',relief(v-r,y,.03),relief(v+.42,y,.04),relief(v+.30+lean,y+span*.68,.16),relief(v-.18+lean,y+span*.78,.19));
  face('#dcc4a1',relief(v-r,y,.04),relief(v-.21+lean,y+span*.81,.21),relief(v-.03+lean,y+span*.65,.22));
  const h=y+span*.82,rr=Math.min(.24,span*.15),m=v+lean;
  face('#d6be99',relief(m-rr,h,.15),relief(m-rr*.7,h+rr,.17),relief(m+.04,h+rr*1.35,.19),relief(m+rr,h+.03,.16),relief(m+.02,h-rr*.64,.17))
 }
 const door=s*(A-6.38);
 face('#554a3b',[door,1.28,-2.15],[door,1.28,2.15],[door,9.15,2.15],[door,9.15,-2.15]);
 const z=s*(az+1.55);face('#a89b89',[-ax-1.58,15.45,z],[ax+1.58,15.45,z],[ax+1.58,19.7,0],[-ax-1.58,19.7,0]);
}

// Orient roof ridges and the downtown tower crown to each surveyed outline.
export function roofModel(o){
 if(o.roofSamples)return measuredRoof(o);
 const shape=observedShape(o),form=o.profile?.form;
 if(o.profile?.roofPlanes||o.profile?.roofUnits){
  const eave=o.profile.height||o.h,faces=[];
  for(const [slope,vertices] of o.profile.roofPlanes||[]){
   faces.push({color:['#686c6d','#787b78','#858780','#727774'][slope],pts:vertices.map(([x,y,z])=>[x,eave+y,z])})
  }
  for(const [x,z] of o.profile.roofUnits||[]){
   const ring=o.rings[0],edges=ring.map(([a,b],i)=>[ring[(i+1)%ring.length][0]-a,ring[(i+1)%ring.length][1]-b]);
   const [dx,dz]=edges.reduce((l,r)=>Math.hypot(...l)>Math.hypot(...r)?l:r),len=Math.hypot(dx,dz)||1;
   const at=(u,y,v)=>[x+(u*dx-v*dz)/len,eave+y,z+(u*dz+v*dx)/len];
   const corners=[[-1.06,-.65],[1.06,-.65],[1.06,.65],[-1.06,.65]];
   for(let j=0;j<4;j++){
    const [a,b]=corners[j],[c,d]=corners[(j+1)%4];
    faces.push({color:j%2?'#9ca09c':'#898d89',pts:[at(a,0,b),at(c,0,d),at(c,.79,d),at(a,.79,b)]});
   }
   faces.push({color:'#bdbfb6',pts:corners.map(([u,v])=>at(u,.79,v))});
   for(const u of [-.5,.5])faces.push({color:'#727a78',pts:Array.from({length:8},(_,i)=>at(u+.33*Math.cos(Math.PI*i/4),.81,.33*Math.sin(Math.PI*i/4)))})
  }
  return {eave,faces}
 }
 if(form==='motley')return motleyRoof(o);
 if(form==='spire')return arenaTower(o);
 if(form==='continental'){
  const eave=o.h,faces=[],ox=-1416.6,oz=728.1,dx=.637,dz=-.771;
  const pt=(u,y,v)=>[ox+u*dx-dz*v,y,oz+u*dz+dx*v];
  function equipment(cx,cz,w,d,h){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[cx+x*w/2,cz+z*d/2]);
   const top=corners.map(([u,v])=>pt(u,eave+h,v));
   for(let j=0;j<4;j++){const a=corners[j],b=corners[(j+1)%4];faces.push({color:'#797c78',pts:[pt(a[0],eave,a[1]),pt(b[0],eave,b[1]),top[(j+1)%4],top[j]]})}
   faces.push({color:'#828883',pts:top})
  }
  equipment(3.8,-.8,8.0,4.65,1.85);equipment(-18,1.0,2.75,2.1,.85);
  return {eave,faces}
 }
 if(form==='pizzeria'||form==='honkytonk')return null;
 const bespoke=['ryman','porch'].includes(form);
 if(!o.roofType&&!bespoke)return null;
 const ring=o.rings[0];let longest=0,ax=1,az=0;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[a,b]=ring.at(i-1),d=Math.hypot(a-x,b-z);
  if(d>longest){longest=d;ax=(a-x)/d;az=(b-z)/d}
 }
 const u=ring.map(([x,z])=>(x-o[0])*ax+(z-o[1])*az),v=ring.map(([x,z])=>(z-o[1])*ax-(x-o[0])*az);
 const lo=Math.min(...u),hi=Math.max(...u),left=Math.min(...v),right=Math.max(...v),cu=(lo+hi)/2,cv=(left+right)/2;
 if(!bespoke&&!roofFits(o.rings,lo,hi,left,right)){noteCityFallback(o);return null}
 const world=(a,y,b)=>[o[0]+ax*a-az*b,y,o[1]+az*a+ax*b];
 const faces=[];
 const add=(color,...coords)=>faces.push({color,pts:coords.map(c=>world(...c))});
 if(o.roofType===3){
  const H=o.h,e=H*.76,A=(hi-lo)*.44,B=(right-left)*.36;
  function tier(y,top,halfX,halfZ,capX,capZ,cx){
   const p=[[-1,-1],[1,-1],[1,1],[-1,1]];
   for(let i=0;i<4;i++){const [a,b]=p[i],[c,d]=p[(i+1)%4];
    add('#637b8b',[cx+a*halfX,y,cv+b*halfZ],[cx+c*halfX,y,cv+d*halfZ],[cx+c*capX,top,cv+d*capZ],[cx+a*capX,top,cv+b*capZ])}
   add('#82949a',...p.map(([a,b])=>[cx+a*capX,top,cv+b*capZ]))
  }
  tier(e,H*.82,A,B,A*.75,B*.72,cu);
  for(const s of [-1,1]){
   const x=cu+s*A*.72;
   tier(H*.8,H*.93,A*.19,B*.67,A*.1,B*.3,x);
   tier(H*.93,H,A*.095,B*.23,.08,.08,x)
  }
  return {eave:e,faces}
 }
 const peak=bespoke?shape.top:o.h;
 const rise=bespoke?peak-shape.eave:Math.min(o.h*.37,(right-left)*.34),e=peak-rise;
 const hip=o.roofType===2?Math.min((hi-lo)*.35,(right-left)*.43):0;
 const a=lo+hip,b=hi-hip,c='#776e64';
 add(c,[lo,e,left],[hi,e,left],[b,peak,cv],[a,peak,cv]);
 add('#918579',[lo,e,right],[a,peak,cv],[b,peak,cv],[hi,e,right]);
 add(hip?c:'#b1957f',[lo,e,right],[lo,e,left],[a,peak,cv]);
 add(hip?c:'#b1957f',[hi,e,left],[hi,e,right],[b,peak,cv]);
 return {eave:e,faces}
}
export function crossingPaint([x,z,dx,dz,half,transverse]){
 const rect=(u,v)=>[x+dx*u-dz*v,.079,z+dz*u+dx*v];
 if(transverse)return [-1.45,1.45].map(u=>[rect(u,-half),rect(u+.16,-half),rect(u+.16,half),rect(u,half)]);
 const pts=[];
 for(let v=-half+.5;v<half-.4;v+=1.45)pts.push([rect(-1.65,v),rect(1.65,v),rect(1.65,v+.58),rect(-1.65,v+.58)]);
 return pts
}
export function lanePaint([x,z,a,b]){
 const len=Math.hypot(a-x,b-z)||1,nx=(b-z)/len,nz=(x-a)/len;
 const point=(u,v,d)=>[u+nx*d,.071,v+nz*d];
 return [-.17,.17].map(d=>[point(x,z,d-.06),point(a,b,d-.06),point(a,b,d+.06),point(x,z,d+.06)])
}

// The downtown arena footprint includes the short connecting wall and the
// circular glass entrance tower. Only the tapered mast reaches the survey peak.
function arenaTower(o){
 const faces=[],cx=2281.2,cz=-1739.4,H=o.h;
 const at=(a,y,r)=>[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r];
 function band(y,h,r,R,color,n=24){
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
   faces.push({color:typeof color==='string'?color:color[i%color.length],pts:[at(a,y,r),at(b,y,r),at(b,h,R),at(a,h,R)]})
  }
 }
 for(let i=0;i<9;i++){
  const a=8.4+i*2.6,b=a+2.6,r=9.3-i*.49,R=r-.49;
  band(a,b,r,R,['#365b74','#456a80','#55798c','#3c627b']);band(b-.13,b+.08,R+.04,R+.03,'#a6b2b1')
 }
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9;faces.push({color:'#c7c9bf',pts:[at(a,8.4,9.34),at(a+.012,8.4,9.34),at(a+.019,31.8,4.94),at(a,31.8,4.94)]})
 }
 band(31.8,36.5,4.94,2.0,'#a6adae');band(36.5,H-5,1.80,.28,'#9caab0',10);band(H-5,H,.30,.05,'#adb2ae',8);
 return {eave:8.4,faces}
}
