import {byId,features,inside,obstacles} from './geography.js';
import {plantGardens} from './streetscape.js';

// Camera in the campus map's metre grid. Use each official stop's curated
// approach and sight line separately from the vehicle's safe roadside halt.
// Other sites frame their mapped entrance. Special cases look over a quad,
// follow a roofline or show facilities that cannot fit in a street view.
// [eye east, height, south, subject east, height, south, lens multiplier]
const views={
 zerfoss:[168,6,30,177.6,5,52,1.06],
 bcm:[-144,5,-103,-153,4.6,-125,1.08],
 schulman:[-228,6,-64,-217.6,5,-41.3,1.02],
 clinic:[229,3.5,438,213.4,5.2,417,1.02],
 gate:[-45,3.2,-470,-36.44,2.65,-455.75,1.05],
 vu2:[-20,3,-434,-45,7.7,-435,1.17],
 vu4:[32,12,-393,32,14.1,-421,.9],
 vu3:[19,7,-280,9,1.6,-332,1.36],
 vu7:[202,9,-326,225,1,-341,1.27],
 vu10:[444,10,158,492,1,148,1.26],
 vu12:[635,12,418,586,2,418,1.26],
 vu15:[-393,4,378,-396,6.5,404,1.2],
 vu20:[-275.4,32,-186.2,-310.77,21,-245.5,1.04],
 vu25:[10,2.6,-279,24,5.6,-257,1.26],
 vu19:[-397,55,54.7,-307.92,8,-2.83,1.04],
 vu18:[-460,83,167,-448,3,65,1.14],
 hawkins:[-336,34,190,-328,3,114,1.23],
 fields:[-453,59,556,-444,0,616,1.08],
 track:[-477,55,377,-536,0,445,1.04],
 soccer:[-378,46,399,-379,1.2,331,1.04],
 bridge:[372,6.3,30,373,5.73,57.6,1.44],
 sgs:[443,4.5,131,424,7,130,1.08],
 wellness:[127,3.5,49,102,4,38,1.24],
 curb:[739,5,106,716,4,114,1.13],
 rothschild:[-222.7,38,-244.8,-226.47,17,-301.95,1.13],
 owen:[323.1,32,-311.5,381.69,9,-290.09,1.02],
 furman:[193,3,-353,220,8,-371,1.18],
 usn:[497,3.4,53,499,8,32,1.02],
 benton:[220,38,-233,261.04,16.7,-233.63,1.02]
};
export function stopShot(stop){
 const p=stop.p;
 const [a,b]=p.point||p.spawn, [u,v]=p.aim||p.front;
 const depth=Math.hypot(u-a,v-b);
 const h=Number.isFinite(p.pitch)?1.7+depth*Math.tan(p.pitch):.45*p.h;
 const [x,y,z,tx,ty,tz,zoom]=views[stop.id]||[a,2.9,b,u,h,v,p.zoom||1.18];
 const yaw=Math.atan2(tx-x,z-tz),pitch=Math.atan2(ty-y,Math.hypot(tx-x,tz-z));
 return {x,y,z,yaw,pitch,zoom,target:[tx,ty,tz]}
}

// Map each tour stop to its physical subject. The lawn, the Hall and both
// Ingram sites each have their own pivot. Three entrances share a building
// with other uses, so we take a shallow arc along the public elevation.
const subjects={vu1:'statue',vu2:'admissions',vu8:'benson',vu16:'science',vu21:'bookstore',vu22:'studio',vu24:'westrow'};
const {PI,abs,atan2,cos,sin,hypot,max,min}=Math;
const tau=PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Special subjects and large footprints with wings. Centre in map metres,
// framing width and depth, ridge height, then optional horizontal pivot angle.
const special={
 zerfoss:[181,69,40,35,15],bcm:[-159,-137,31,32,12],
 schulman:[-214,-26,38,36,12],clinic:[178,422,79,186,28],
 vu2:[-53,-431,33,22,19],vu4:[34,-439,82,47,25],vu3:[9,-332,64,91,1],
 vu7:[225,-342,35,35,1],vu10:[492,148,73,85,1],vu12:[598,418,66,58,2],
 vu15:[-404,454,161,112,19],vu18:[-448,65,174,154,27],
 vu24:[-191,-197,31,27,11],bridge:[373,57.6,48,5,8,-.118],
 hawkins:[-328,113,117,115,10],fields:[-444,616,175,110,1],
 track:[-536,445,91,162,1],soccer:[-379,331,71,109,1],
 curb:[715,115,20,22,9],wellness:[99,36,28,23,9],
 alumni:[59,-383,50,24,15],benton:[261,-234,35,12,30],
 vu9:[339,-135,54,56,19],vu11:[450,488,52,31,24],
 vu17:[82,-23,42,88,19],vu20:[-311,-248,80,36,49],
 vu25:[33,-235,66,60,16],vu6:[199,-548,54,41,18],vu8:[171,-289,35,21,14],
 law:[317,-387,74,54,17],owen:[376,-290,71,51,18],stevenson:[230,-80,78,39,24],
 divinity:[294,-239,56,28,15],vu21:[-451,-172,72,54,29],vu23:[-172,13,49,51,14],rothschild:[-227,-307,79,23,24]
};
const arc={gate:.32,usn:.56,sgs:.54};
let gardens=[],paths=new WeakMap();
plantGardens((x,z,h)=>gardens.push([x,z,h]),()=>{});
// Foliage is baked once at startup. Refresh this data if the visitor
// changes graphics quality or switches to the lightweight renderer.
export function setTourTrees(trees){
 gardens=trees.map(t=>[t.x,t.z,t.h??t.size]);
 paths=new WeakMap()
}
function subject(stop){
 const id=subjects[stop.id]||stop.place?.id||stop.id;
 const lot=byId[id]||features[id]||stop.p;
 const [x,z,w,d,h,a]=special[stop.id]||[];
 return {id,x:x??lot.x,z:z??lot.z,w:w??lot.w,d:d??lot.d,h:h??lot.h,a:a??lot.a??0}
}
function aim(x,y,z,target,zoom){
 const [a,b,c]=target;
 return {x,y,z,zoom,target,yaw:atan2(a-x,z-c),pitch:atan2(b-y,hypot(a-x,c-z))}
}
function entrance(start,t,width){
 const [a,b,c]=start.target,dx=start.x-a,dz=start.z-c;
 const angle=width*sin(t*tau)*sin(PI*t),rise=sin(PI*t)**2;
 return aim(a+dx*cos(angle)+dz*sin(angle),start.y+3*rise,c+dz*cos(angle)-dx*sin(angle),
  start.target,start.zoom*(1-.08*rise))
}
function profile(stop){
 const {id,x,z,w,d,h,a}=subject(stop);
 const start=stopShot(stop),[ax,ay,az]=start.target;
 const theta=atan2(start.x-x,start.z-z);
 const span=hypot(w,d);
 const radius=max(13,span*.72+5,h*1.24);
 const elevation=max(stop.id==='alumni'?30:12,h+5,span*.29+h*.52);
 const level=stop.id==='bridge'?5.7:h*.53;
 const reach=max(radius,hypot(start.x-x,start.z-z))+9;
 const blocks=obstacles.filter(o=>o.h>3&&abs(o[0]-x)<reach+o.radius&&abs(o[1]-z)<reach+o.radius);
 const trees=gardens.filter(([u,v])=>hypot(u-x,v-z)<reach);
 const own=new Set(blocks.filter(b=>b.id===id||inside(b,x,z,.12)));
 // Pull up before crossing a neighbouring roof. Sample the line of sight
 // in map space so irregular and U-shaped hall outlines keep their voids.
 function clearance(ex,ez,tx,tz,ty){
  const dx=ex-tx,dz=ez-tz,l=hypot(dx,dz),sq=l*l;
  let result=0;
  for(const o of blocks){
   if(inside(o,ex,ez,1.65))result=max(result,o.h+5);
   if(own.has(o))continue;
   const u=o[0]-tx,v=o[1]-tz,k=(u*dx+v*dz)/sq;
   if(abs(u*dz-v*dx)>(o.radius+2)*l)continue;
   const length=(o.radius+2)/l;
   const until=min(1,k+length);
   for(let p=max(.06,k-length);p<=until;p+=.8/l){
    if(!inside(o,tx+dx*p,tz+dz*p,1.1))continue;
    result=max(result,ty+(o.h+2.4-ty)/p);break
   }
  }
  for(const [u,v,height] of trees){
   const t=((u-tx)*dx+(v-tz)*dz)/sq;
   if(t<.095||t>1.15)continue;
   const distance=hypot(tx+t*dx-u,tz+t*dz-v);
   if(distance>height*.37)continue;
   result=max(result,ty+(height+2-ty)/max(.08,t-.045))
  }
  return result
 }
 const count=144,frames=[];
 for(let i=0;i<=count;i++){
  const u=i/count,t=min(u,1-u),rise=smooth(t/.153),pull=smooth((t-.019)/.14);
  const pivot=smooth((t-.033)/.138);
  const angle=theta+tau*(u-sin(tau*u)*.51/tau);
  const tx=mix(ax,x,pivot),ty=mix(ay,level,pivot),tz=mix(az,z,pivot);
  const ex=mix(start.x,x+radius*sin(angle),pull),ez=mix(start.z,z+radius*cos(angle),pull);
  const h0=mix(start.y,elevation,rise);
  const needed=min(clearance(ex,ez,tx,tz,ty),max(elevation+38,radius*1.92));
  frames.push({ex,ez,tx,ty,tz,h0,pull,needed})
 }
 // Anticipate occluders on both sides of a ray. No per-frame ray casting.
 for(let i=0;i<=count;i++){
  const f=frames[i];
  f.height=f.h0;
  for(let j=max(0,i-14);j<=min(count,i+14);j++){
   const k=smooth((14-abs(i-j))/12);
   f.height=max(f.height,mix(f.h0,frames[j].needed,k))
  }
 }
 return frames.map(({ex,ez,tx,ty,tz,h0,pull},i)=>{
  let height=0;
  for(let k=-2;k<=2;k++)height+=frames[min(count,max(0,i+k))].height*(3-abs(k))/9;
  const ey=mix(h0,height,smooth(min(i,count-i)/9));
  const r=hypot(ex-tx,ez-tz),dist=hypot(r,ey-ty),c=atan2(ex-tx,ez-tz)-a;
  const u=cos(c),v=sin(c);
  const horizontal=hypot(u*w,v*d),depth=hypot(u*d,v*w);
  const vertical=(abs(ey-ty)*depth+r*h)/dist;
  const target=max(horizontal,vertical,.71*max(w,d,h));
  const zoom=min(2.65,max(1.02,1.13*dist/target));
  return [ex,ey,ez,tx,ty,tz,mix(start.zoom,zoom,pull)]
 })
}
export function exteriorShot(stop,progress){
 if(!Number.isFinite(progress)||progress<=0||progress>=1)return stopShot(stop);
 if(arc[stop.id])return entrance(stopShot(stop),progress,arc[stop.id]);
 let path=paths.get(stop);
 if(!path){path=profile(stop);paths.set(stop,path)}
 const end=path.length-1,u=progress*end,i=Math.floor(u),k=u-i;
 const [x,y,z,tx,ty,tz,zoom]=path[i].map((value,j)=>mix(value,path[i+1][j],k));
 return aim(x,y,z,[tx,ty,tz],zoom)
}
