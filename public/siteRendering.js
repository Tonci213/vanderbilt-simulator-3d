import {stopElevation} from './recExteriorFront.js';
import {bellviewElevation} from './bellview.js';
import * as T from './three.module.min.js';
import {siteTiles} from './siteGround.js';
import {walkingTerrain} from './terrain.js';
import {exteriorPieces,facadePieces} from './surveyedExteriors.js';
const tile=32,id=(i,j)=>i*8192+j;
const center=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
for(const row of exteriorPieces){
 const [,x,z]=row,k=id(Math.floor(x/tile),Math.floor(z/tile));
 if(!siteTiles.has(k))siteTiles.set(k,[]);
 siteTiles.get(k).push({kind:'facade',row,x,z})
}
function tileFaces(items,lite){
 const faces=[];
 const face=(pts,color,finish=0)=>faces.push({pts,color,finish});
 function beam(a,b,height,width,color){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  if(len<.002){
   const x=a[0],z=a[2],h=width/2,bottom=Math.min(a[1],b[1]),top=Math.max(a[1],b[1]);
   if(top-bottom<.002)return;
   const corners=[[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z+h]];
   for(let i=0;i<4;i++){
    const [x1,z1]=corners[i],[x2,z2]=corners[(i+1)%4];
    face([[x1,bottom,z1],[x2,bottom,z2],[x2,top,z2],[x1,top,z1]],color)
   }
   return
  }
  const nx=-dz/len*width/2,nz=dx/len*width/2;
  const base=[[a,-1],[b,-1],[b,1],[a,1]].map(([p,i])=>[p[0]+i*nx,p[1]-height/2,p[2]+i*nz]);
  const top=base.map(([x,y,z])=>[x,y+height,z]);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([base[i],base[j],top[j],top[i]],color)}
  face(top,color)
 }
 // Wall footprints may contain holes, including around planting beds.
 for(const s of items){
  if(s.kind==='facade'){
   if(s.row[0].startsWith('bell-'))bellviewElevation(s.row[0],beam,face);
   else if(['rec-end','rec-bays','phi-portico'].includes(s.row[0]))stopElevation(s.row[0],beam,face);
   else facadePieces(s.row,beam);
   continue
  }
  if(s.kind==='wall'){
   const rings=s.rings.map(r=>r.map(p=>new T.Vector2(...p)));
   const tris=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),vs=rings.flat();
   const brick=Math.hypot(s.x-641,s.z-464)<43||Math.hypot(s.x-574,s.z-432)<19;
   for(const tri of tris)face(tri.map(i=>[vs[i].x,s.h+.052,vs[i].y]),'#beb6a7',1);
   for(const ring of s.rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],pt=(p,y)=>[p[0],y,p[1]];
    face([pt(a,-.06),pt(b,-.06),pt(b,s.h),pt(a,s.h)],brick?'#925a49':'#a69e8e',brick?2:1);
    face([pt(a,s.h),pt(b,s.h),pt(b,s.h+.052),pt(a,s.h+.052)],'#c4bcac');
   }
  }else if(s.kind==='steelwork'){
   const {edges,end,h}=s,base=edges[0],last=edges.at(-1);
   const point=(p,y)=>[p[0],y,p[1]];
   for(const side of [0,1]){
    for(const level of [-.115,.96]){
     beam(point(base[side],Math.max(.08,level)),point(last[side],h+level),level<0?.15:.05,.051,'#424744');
     beam(point(last[side],h+level),point(end[side],h+level),.058,.056,'#434844');
    }
    for(let i=0;i<edges.length;i++){
     const p=edges[i][side],v=h*i/(edges.length-1);
     beam([p[0]-.018,v+.43,p[1]],[p[0]+.018,v+.43,p[1]],.87,.032,'#444945')
    }
    for(const p of [end[side],last[side]])beam([p[0]-.035,(h+.97)/2,p[1]],[p[0]+.035,(h+.97)/2,p[1]],h+.97,.065,'#484b48');
   }
   for(const level of [-.1,.97])beam(point(end[0],h+level),point(end[1],h+level),.06,.055,'#494e4b');
  }else if(s.kind==='step'){
   const p=s.corners,upper=s.apron?[s.low,s.low,s.high,s.high]:[s.high,s.high,s.high,s.high];
   const verts=p.map(([x,z],i)=>[x,upper[i]+.017,z]);
   if(s.steel){
    face(verts,'#60635e');
    const front=s.apron?verts.slice(2):verts.slice(0,2);
    face([front[0],front[1],...front.slice().reverse().map(([x,y,z])=>[x,y-.057,z])],'#484c49');
    continue
   }
   face(verts,'#c2b8a6',1);
   if(!s.apron){
    face([[p[0][0],s.low,p[0][1]],[p[1][0],s.low,p[1][1]],verts[1],verts[0]],'#968b7b');
    const a=center(p[0],p[3],.095),b=center(p[1],p[2],.095);
    face([verts[0],verts[1],[b[0],s.high+.019,b[1]],[a[0],s.high+.019,a[1]]],'#d1c8b5')
   }
   if(s.apron)face([verts[2],verts[3],[p[3][0],0,p[3][1]],[p[2][0],0,p[2][1]]],'#aba08e');
   for(const [i,j] of [[0,3],[2,1]])face([[p[i][0],-.016,p[i][1]],[p[j][0],-.016,p[j][1]],verts[j],verts[i]],'#a69a87')
  }else{
   const {a,b,kind}=s,d=Math.hypot(a[0]-b[0],a[1]-b[1]);
   if(d<.045)continue;
   const nx=(b[0]-a[0])/d,nz=(b[1]-a[1])/d,h=kind==='rail'?.91:kind==='wood'?1.62:1.13;
   const pos=(t,y)=>{const [x,z]=center(a,b,t);return [x,walkingTerrain(x,z)+y,z]};
   const metal=kind==='wood'?'#7f705b':kind==='rail'?'#575b56':'#434947';
   function spindle(t,w,high){
    const [x,y,z]=pos(t,high/2);beam([x-nx*w/2,y,z-nz*w/2],[x+nx*w/2,y,z+nz*w/2],high,w,metal)
   }
   for(const y of [kind==='rail'?.49:.17,h])beam(pos(0,y),pos(1,y),.047,.058,metal);
   const bays=Math.max(1,Math.ceil(d/1.9));
   for(let i=0;i<bays;i++)spindle(i/bays,.06,h+.035);
   if(s.last)spindle(1,.06,h+.035);
   if(kind==='iron'||kind==='wood'){
    const count=Math.ceil(d/(kind==='wood'?.17:lite?.24:.14));
    for(let i=0;i<count;i++)spindle((i+.5)/count,kind==='wood'?.15:.024,h-.04)
   }
  }
 }
 return faces
}
function near(x,z,callback){
 const a=Math.floor(x/tile),b=Math.floor(z/tile);
 for(let i=a-3;i<=a+3;i++)for(let j=b-3;j<=b+3;j++){
  const k=id(i,j),items=siteTiles.get(k);
  if(items)callback(k,items,i,j)
 }
}
// World-space finishes keep a continuous brick bond around short returns.
// Derivative filtering fades individual joints beyond the resolving distance.
function finishMaterial(){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   attribute float siteFinish;
   varying float vSiteFinish;
   varying vec3 vSitePoint;`).replace('#include <begin_vertex>',`#include <begin_vertex>
   vSiteFinish=siteFinish;
   vSitePoint=position;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying float vSiteFinish;
   varying vec3 vSitePoint;
   float siteNoise(vec2 p){return fract(sin(dot(p,vec2(31.7,127.1)))*4375.83);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   if(vSiteFinish>0.5){
    vec3 n=normalize(cross(dFdx(vSitePoint),dFdy(vSitePoint)));
    vec2 axis=normalize(vec2(-n.z,n.x)+vec2(0.00001));
    if(axis.x<0.)axis=-axis;
    vec2 uv=abs(n.y)>.7?vSitePoint.xz:vec2(dot(vSitePoint.xz,axis),vSitePoint.y);
    float grain=siteNoise(floor(uv*180.));
    diffuseColor.rgb*=1.+(grain-.5)*.14*(1.-smoothstep(.002,.018,length(fwidth(uv))));
    if(vSiteFinish>1.5){
     vec2 course=uv/vec2(.213,.072);
     course.x+=mod(floor(course.y),2.)*.5;
     vec2 uvCell=fract(course);
     vec2 edge=min(uvCell,1.-uvCell)*vec2(.213,.072);
     float d=min(edge.x,edge.y),filterWidth=min(.035,max(fwidth(uv.x),fwidth(uv.y)));
     float mortar=(1.-smoothstep(.001,.005+filterWidth,d))*(1.-smoothstep(.008,.036,filterWidth));
     diffuseColor.rgb*=(.90+.20*siteNoise(floor(course)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.31,.235),mortar*.72);
    }
   }`);
 };
 return material
}
// Keep recently crossed cells in memory and admit nearby features first.
// A cold neighbourhood must not block a single animation frame.
function streamTiles(append,finish,remove,visibility){
 const cache=new Map();let previous,queue=[],visible=[];
 function update(x,z){
  const key=id(Math.floor(x/tile),Math.floor(z/tile));
  if(key!==previous){
   previous=key;const wanted=new Set();queue=[];visible=[];
   near(x,z,(k,items,i,j)=>{
    wanted.add(k);let row=cache.get(k);
    if(!row){row={items,index:0,faces:[],done:false};cache.set(k,row)}
    else {cache.delete(k);cache.set(k,row)}
    row.distance=((i+.5)*tile-x)**2+((j+.5)*tile-z)**2;
    visibility(row,true);visible.push(row);if(!row.done)queue.push(row)
   });
   for(const [k,row] of cache)if(!wanted.has(k)){
    visibility(row,false);if(cache.size>64){remove(row);cache.delete(k)}
   }
   queue.sort((a,b)=>a.distance-b.distance);
  }
  if(queue.length){
   const until=performance.now()+2;
   do{
    const row=queue[0];append(row,row.items[row.index++]);
    if(row.index===row.items.length){finish(row);row.done=true;queue.shift()}
   }while(queue.length&&performance.now()<until)
  }
  return visible
 }
 return {update,dispose(){for(const row of cache.values())remove(row);cache.clear();queue=[];visible=[]}}
}
export function siteMeshes(scene){
 const material=finishMaterial(),paint=new T.Color();
 const stream=streamTiles((row,item)=>{
  const xyz=row.xyz??=[],colors=row.colors??=[],finishes=row.finishes??=[];
  for(const {pts,color,finish} of tileFaces([item],false)){
   paint.set(color);
   const a=pts[0],b=pts[1],c=pts[2];
   const reverse=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0;
   for(let j=1;j<pts.length-1;j++)for(const p of reverse?[a,pts[j+1],pts[j]]:[a,pts[j],pts[j+1]]){
    xyz.push(p[0],p[1],p[2]);colors.push(paint.r,paint.g,paint.b);finishes.push(finish)
   }
  }
 },row=>{
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(row.xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(row.colors,3));
  geo.setAttribute('siteFinish',new T.Float32BufferAttribute(row.finishes,1));geo.computeVertexNormals();geo.computeBoundingSphere();
  geo.boundingSphere.radius+=9;row.xyz=row.colors=row.finishes=null;
  row.mesh=new T.Mesh(geo,material);row.mesh.receiveShadow=true;scene.add(row.mesh)
 },row=>{if(row.mesh){scene.remove(row.mesh);row.mesh.geometry.dispose()}},(row,on)=>{if(row.mesh)row.mesh.visible=on});
 return {update:stream.update,dispose(){stream.dispose();material.dispose()}}
}
export function siteCanvas(){
 const stream=streamTiles((row,item)=>{
  for(const {pts,color} of tileFaces([item],true)){
   let x=0,z=0;
   for(const p of pts){x+=p[0];z+=p[2]}x/=pts.length;z/=pts.length;
   const size=Math.max(1,...pts.map(p=>Math.hypot(p[0]-x,p[2]-z)));
   row.faces.push({x,z,size,pts,bridge:color});
   row.left=Math.min(row.left??Infinity,x-size);row.right=Math.max(row.right??-Infinity,x+size);
   row.front=Math.min(row.front??Infinity,z-size);row.back=Math.max(row.back??-Infinity,z+size)
  }
 },()=>{},()=>{},()=>{});
 return (x,z,enqueue)=>{
  for(const row of stream.update(x,z)){
   if(x+47<row.left||x-47>row.right||z+47<row.front||z-47>row.back)continue;
   for(const f of row.faces)if(Math.abs(f.x-x)<47+f.size&&Math.abs(f.z-z)<47+f.size)enqueue(f)
  }
 }
}
