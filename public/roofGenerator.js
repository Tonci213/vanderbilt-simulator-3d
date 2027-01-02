import clipping from './vendor/polygon-clipping.js';
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.015;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const area=r=>r.reduce((sum,p,i)=>sum+cross(r[0],p,r[(i+1)%r.length]),0)*.5;
function clean(r,outer){
 const pts=[];
 for(const p of r||[])if(Number.isFinite(p[0])&&Number.isFinite(p[1])&&(!pts.length||!near(p,pts.at(-1))))pts.push(p);
 if(pts.length>1&&near(pts[0],pts.at(-1)))pts.pop();
 if(pts.length>2&&(area(pts)>0)!==outer)pts.splice(1,pts.length-1,...pts.slice(1).reverse());
 return pts
}
function contains(r,x,z){
 let inside=false;
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const a=r[j],b=r[i];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside
}
export const roofFallbacks=new Map();
function report(b,reason){
 const key=(b.num||b.key||b.surveyId||b.id||'city')+'@'+b.rings[0][0].join(',');
 if(roofFallbacks.has(key))return;
 roofFallbacks.set(key,reason);
 if(typeof window!=='undefined'){
  window.vanderbiltRoofFallbacks=roofFallbacks;
  if(new URLSearchParams(location.search).has('roofAudit'))console.info('[roof fallback]',key,reason)
 }
}
function checkRidges(b,rings){
 if(!b.hip)return;
 if(!Array.isArray(b.hip[0])||!Array.isArray(b.hip[1])||!b.hip[1].length)return 'missing ridge faces';
 const [vertices,faces]=b.hip;
 for(const f of faces){
  if(!Array.isArray(f)||f.length!==3)return 'invalid face';
  const [a,d,c]=f.map(i=>vertices[i]);
  if(!a||!d||!c||![...a,...d,...c].every(Number.isFinite))return 'invalid ridge vertex';
  const u=(a[0]+d[0]+c[0])/3,v=(a[1]+d[1]+c[1])/3;
  const footprintArea=Math.abs(cross(a,d,c));
  const dy=Math.max(a[2],d[2],c[2])-Math.min(a[2],d[2],c[2]);
  const longest=Math.max(Math.hypot(a[0]-d[0],a[1]-d[1]),Math.hypot(d[0]-c[0],d[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]));
  if(Math.min(a[2],d[2],c[2])<-.1)return 'ridge below eave';
  if(Math.max(a[2],d[2],c[2])>Math.max(22,b.h*1.9)||dy>4.5&&longest*dy>100*Math.max(.04,footprintArea))return 'ridge height or sliver';
  // Vertical gable-end faces legitimately sit on the measured footprint edge.
  if(footprintArea>.04){
   for(const [p,q] of [[a,d],[d,c],[c,a]])for(const ring of rings)for(let j=0;j<ring.length;j++){
    const v=ring[j],w=ring[(j+1)%ring.length];
    const side1=cross(p,q,v),side2=cross(p,q,w),side3=cross(v,w,p),side4=cross(v,w,q);
    // Ignore fitted eaves that deviate slightly from the survey at corners.
    const t=.13*Math.max(1,Math.hypot(q[0]-p[0],q[1]-p[1])),s=.13*Math.max(1,Math.hypot(w[0]-v[0],w[1]-v[1]));
    if(Math.min(side1,side2)<-t&&Math.max(side1,side2)>t&&Math.min(side3,side4)<-s&&Math.max(side3,side4)>s)return 'ridge crosses perimeter'
   }
  }
  if(footprintArea>4.5&&(!contains(rings[0],u,v)||rings.slice(1).some(r=>contains(r,u,v))))return 'ridge outside footprint'
 }
}
const box=r=>r.reduce(([x,z,X,Z],p)=>[Math.min(x,p[0]),Math.min(z,p[1]),Math.max(X,p[0]),Math.max(Z,p[1])],[Infinity,Infinity,-Infinity,-Infinity]);
const overlaps=(a,b)=>a[0]<b[2]-.01&&a[2]>b[0]+.01&&a[1]<b[3]-.01&&a[3]>b[1]+.01;
// Boolean operations happen once per campus build, never in the render loop.
// Clip only shapes on the same floor and roof plane. Bridges and towers over
// lower wings remain independent; inner rings retain their open courtyards.
export function safeWings(records){
 const bins=new Map(),out=[];
 for(const b of records){
  if(b.works||!b.rings?.[0]?.length){out.push(b);continue}
  const rings=b.rings.map((r,i)=>clean(r,i===0)).filter(r=>r.length>=3);
  if(!rings.length){report(b,'empty outline');continue}
  const group=[Math.round((b.base||0)*100),Math.round(b.h*100)].join('/');
  const others=bins.get(group)||[];bins.set(group,others);
  const bounds=box(rings[0]),nearby=others.filter(p=>overlaps(bounds,p.bounds));
  let polys;
  try{polys=clipping.union(rings)}catch{report(b,'unusable outline');continue}
  let clipped=false;
  for(const p of nearby){
   if(!polys.length)break;
   const common=clipping.intersection(polys,p.poly);
   if(common.some(poly=>Math.abs(area(poly[0]))>.04)){polys=clipping.difference(polys,p.poly);clipped=true}
  }
  const origArea=Math.abs(area(rings[0]))-rings.slice(1).reduce((n,r)=>n+Math.abs(area(r)),0);
  const net=polys.reduce((n,p)=>n+Math.abs(area(p[0]))-p.slice(1).reduce((h,r)=>h+Math.abs(area(r)),0),0);
  const reason=clipped?'coplanar overlap':polys.length!==1||Math.abs(origArea-net)>.12?'repaired perimeter':checkRidges(b,rings);
  if(reason)report(b,reason);
  if(!polys.length)continue;
  others.push({bounds,poly:polys});
  for(const poly of polys){
   const fixed=poly.map((r,i)=>clean(r,i===0));
   if(Math.abs(area(fixed[0]))<.035)continue;
   // Keep original index ordering for surveyed facades whenever it is usable.
   out.push(reason?{...b,rings:fixed,hip:undefined,eaveEdges:undefined,flatParapet:true}:{...b,rings})
  }
 }
 return out
}
export function roofFits(rings,lo,hi,left,right){
 const A=(hi-lo)*(right-left);
 return rings.length===1&&A>.15&&Math.abs(area(rings[0]))/A>.94
}
export const noteOutlineFallback=report;
export function noteCityFallback(b){b.flatParapet=true;report(b,'pitched envelope crosses footprint')}
