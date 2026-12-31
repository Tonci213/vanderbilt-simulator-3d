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
 for(let i=0;i<4;i++){const [x,z]=q[i],[u,v]=q[(i+1)%4];face(c,[x,y,z],[u,y,v],[u,h,v],[x,h,z])}
}
const A=L/2,B=W/2;
for(let i=0;i<4;i++)box(A-i*.38,B-i*.38,i*.32,(i+1)*.32,i%2?'#c3ac88':'#d0ba97');
box(A-6.4,B-5.25,1.28,13.3,'#b7a183');
const ax=A-2.6,az=B-2.55;
function column(x,z){
 function drum(y,r,h,top,c){
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5,b=(j+1)*Math.PI/5;
   face(j%2?c:'#b9a387',[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],
    [x+top*Math.cos(b),h,z+top*Math.sin(b)],[x+top*Math.cos(a),h,z+top*Math.sin(a)])
  }
 }
 drum(1.28,.95,11.9,.73,'#cebb98');drum(11.9,.73,12.65,1.04,'#d7c4a2');
}
for(const v of [-az,az])for(let i=0;i<17;i++)column(-ax+2*ax*i/16,v);
for(const u of [-ax,ax])for(let i=1;i<7;i++)column(u,-az+2*az*i/7);
box(ax+1.16,az+1.18,12.65,14.8,'#c9b493');
box(ax+1.45,az+1.45,14.8,15.45,'#e0caaa');
for(const s of [-1,1]){
 const u=s*(ax+1.4);face('#c7b092',[u,15.45,-az-1.4],[u,19.6,0],[u,15.45,az+1.4]);
 const z=s*(az+1.55);face('#a89b89',[-ax-1.58,15.45,z],[ax+1.58,15.45,z],[ax+1.58,19.7,0],[-ax-1.58,19.7,0]);
}

// Orient roof ridges and the downtown tower crown to each surveyed outline.
export function roofModel(o){
 if(!o.roofType)return null;
 const ring=o.rings[0];let longest=0,ax=1,az=0;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[a,b]=ring.at(i-1),d=Math.hypot(a-x,b-z);
  if(d>longest){longest=d;ax=(a-x)/d;az=(b-z)/d}
 }
 const u=ring.map(([x,z])=>(x-o[0])*ax+(z-o[1])*az),v=ring.map(([x,z])=>(z-o[1])*ax-(x-o[0])*az);
 const lo=Math.min(...u),hi=Math.max(...u),left=Math.min(...v),right=Math.max(...v),cu=(lo+hi)/2,cv=(left+right)/2;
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
 const rise=Math.min(o.h*.37,(right-left)*.34),e=o.h-rise;
 const hip=o.roofType===2?Math.min((hi-lo)*.35,(right-left)*.43):0;
 const a=lo+hip,b=hi-hip,c='#776e64';
 add(c,[lo,e,left],[hi,e,left],[b,o.h,cv],[a,o.h,cv]);
 add('#918579',[lo,e,right],[a,o.h,cv],[b,o.h,cv],[hi,e,right]);
 add(hip?c:'#b1957f',[lo,e,right],[lo,e,left],[a,o.h,cv]);
 add(hip?c:'#b1957f',[hi,e,left],[hi,e,right],[b,o.h,cv]);
 return {eave:e,faces}
}
export function crossingPaint([x,z,dx,dz,half,transverse]){
 const rect=(u,v)=>[x+dx*u-dz*v,.079,z+dz*u+dx*v];
 if(transverse)return [-1.45,1.45].map(u=>[rect(u,-half),rect(u+.16,-half),rect(u+.16,half),rect(u,half)]);
 const pts=[];
 for(let v=-half+.5;v<half-.4;v+=1.45)pts.push([rect(-1.65,v),rect(1.65,v),rect(1.65,v+.58),rect(-1.65,v+.58)]);
 return pts
}
export function shopfront([id,name,x,z,nx,nz,w]){
 const out=[];
 function panel(u,y,width,height,color,depth=0){
  const p=(v,h)=>[x+nz*v+nx*depth,h,z-nx*v+nz*depth];
  out.push({color,pts:[p(u,y),p(u+width,y),p(u+width,y+height),p(u,y+height)]})
 }
 if(id==='ryman')return out;
 const span=Math.min(14,w*1.16);
 panel(-span/2,.07,span,2.88,'#564d43');
 const bays=Math.max(3,Math.round(span/1.45)),unit=span/bays;
 for(let i=0;i<bays;i++){
  const u=-span/2+i*unit+.065,door=i===Math.floor(bays/2);
  panel(u,door?.12:.46,unit-.13,door?2.62:2.28,'#344952',.03);
  panel(u+.07,1.86,unit-.27,.68,'#66818a',.055);
  if(door)panel(u+.15,1.06,.45,.07,'#dacaad',.075)
 }
 panel(-span*.51,2.92,span*1.02,.18,id==='exit-in'?'#323332':'#c3ac89',.08);
 return out
}

export function lanePaint([x,z,a,b]){
 const len=Math.hypot(a-x,b-z)||1,nx=(b-z)/len,nz=(x-a)/len;
 const point=(u,v,d)=>[u+nx*d,.071,v+nz*d];
 return [-.17,.17].map(d=>[point(x,z,d-.06),point(a,b,d-.06),point(a,b,d+.06),point(x,z,d+.06)])
}
