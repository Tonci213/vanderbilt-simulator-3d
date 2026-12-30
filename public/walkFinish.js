// Bind fine detail to the GIS polygons, independent of the large ground
// texture and the two high-resolution district overlays. The patch moves
// only after crossing a 6 m boundary. The pattern itself is world-locked.
import {pave} from './campusData.js';
import {recGrade} from './recGrade.js';
import {keepOpen} from './grounds21.js';
import {stripes} from './pavements.js';

const {abs,min,max,floor,hypot,sin,cos}=Math;
const size=48;
const records=[];
for(const [key,color] of [['street','#0000ff'],['drive','#0000ff'],['athletic','#0000ff'],['parking','#0000ff'],['sidewalk','#ff0000'],['brick','#00ff00']]){
 for(const rings of pave[key]){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const [x,z] of rings[0]){
   l=min(l,x);r=max(r,x);t=min(t,z);b=max(b,z);
  }
  records.push({rings,color,l,r,t,b})
 }
}
function inside(p,x,z,d){
 return p.r>=x-d&&p.l<=x+d&&p.t<=z+d&&p.b>=z-d
}
function paint(c,items,x,z,res){
 const scale=res/size;
 c.setTransform(scale,0,0,scale,(size/2-x)*scale,(size/2-z)*scale);
 c.fillStyle='#000';c.fillRect(x-25,z-25,50,50);
 for(const {rings,color} of items){
  c.fillStyle=color;c.beginPath();
  for(const ring of rings){
   c.moveTo(...ring[0]);
   for(let i=1;i<ring.length;i++)c.lineTo(...ring[i]);
   c.closePath()
  }
  c.fill('evenodd')
 }
 // Exclude the raised trim and paving pattern from marked crossings.
 c.lineWidth=2.75;c.strokeStyle='#0000ff';c.beginPath();
 for(const line of stripes){
  c.moveTo(...line[0]);for(let i=1;i<line.length;i++)c.lineTo(...line[i])
 }
 c.stroke()
}
// Deterministic geometry does not consume the game's tree or NPC stream.
export function vergeSamples(items,x,z,at,quality,edge,tuft){
 for(const {rings,color} of items){
  if(color==='#0000ff')continue;
  for(const ring of rings)for(let i=0;i<ring.length;i++){
   const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
   if(min(a,c)>x+22||max(a,c)<x-22||min(b,d)>z+22||max(b,d)<z-22)continue;
   const du=c-a,dv=d-b,length=hypot(du,dv);
   if(length<.17)continue;
   const n=Math.ceil(length/.95),sx=du/length,sz=dv/length;
   for(let j=0;j<n;j++){
    const u=a+du*(j+.5)/n,v=b+dv*(j+.5)/n;
    if(abs(u-x)>21||abs(v-z)>21||recGrade(u,v))continue;
    const lo=at(u-sz*.24,v+sx*.24),hi=at(u+sz*.24,v-sx*.24);
    if(!((lo===0&&hi===1)||(lo===1&&hi===0)))continue;
    const sign=lo===0?1:-1,nx=-sz*sign,nz=sx*sign;
    edge(u,v,sx,sz,nx,nz,length/n);
    if(abs(u-x)>16||abs(v-z)>16||(z>0&&keepOpen(u,v)))continue;
    let seed=Math.imul(Math.round(u*100),11311)^Math.imul(Math.round(v*100),7589);
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let k=0;k<3+quality*2;k++){
     const l=(rand()-.5)*length/n,off=.22+rand()**2*1.32;
     const px=u+sx*l+nx*off,pz=v+sz*l+nz*off;
     const height=.051+rand()*.105,bend=rand()*6.28;
     if(at(px,pz)===0&&!recGrade(px,pz))tuft(px,pz,height,bend);
    }
   }
  }
 }
}
export function walkPatch(res){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=res;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 let cx=Infinity,cz=Infinity,pixels;
 const type=(x,z)=>{
  const k=4*(floor((x-cx+24)*res/size)+res*floor((z-cz+24)*res/size));
  return pixels[k+2]>36?3:pixels[k]>96?1:pixels[k+1]>96?2:0
 };
 const at=(x,z)=>{const t=type(x,z);return t===3?2:t?1:0};
 function move(x,z,quality,edge,tuft,force=false){
  const u=Math.round(x/6)*6,v=Math.round(z/6)*6;
  if(!force&&u===cx&&v===cz)return false;
  cx=u;cz=v;
  const items=records.filter(r=>inside(r,u,v,24));
  paint(ctx,items,u,v,res);
  pixels=ctx.getImageData(0,0,res,res).data;
  vergeSamples(items,u,v,at,quality,edge,tuft);
  return true
 }
 return {canvas,move,type,center:()=>[cx,cz]}
}

// World-space mortar courses remain aligned across district tile borders.
// fwidth suppresses moiré on distant rows and at a shallow viewing angle.
export const jointShader=`
 vec2 pavementWorld=vec2(uv.x-1075.0,1030.0-uv.y);
 vec2 nearUV=(pavementWorld-walkCenter)/48.+.5;
 vec2 mapWeights=texture2D(walkMask,vec2(nearUV.x,1.-nearUV.y)).rg;
 float coverage=(1.-smoothstep(.33,.49,max(abs(nearUV.x-.5),abs(nearUV.y-.5))))*clamp(mapWeights.r+mapWeights.g,0.,1.);
 vec2 localP=mat2(.994,-.109,.109,.994)*pavementWorld;
 float isClay=step(mapWeights.r,mapWeights.g);
 vec2 pitch=mix(vec2(.68,.36),vec2(.285,.1425),isClay);
 vec2 units=localP/pitch;
 vec2 footprint=max(fwidth(units),vec2(.0001));
 units.x+=mod(floor(units.y),2.)*.5;
 float variation=fract(52.982*fract(dot(floor(units),vec2(.06711,.00584))))-.5;
 vec2 jointP=fract(units);
 vec2 gap=min(jointP,1.-jointP)*pitch;
 vec2 spread=footprint*pitch*.55;
 vec2 grout=1.-smoothstep(.006-spread,.008+spread,gap);
 float shade=max(grout.x,grout.y);
 vec2 bevel=1.-smoothstep(vec2(.007),.018+spread,gap);
 float lip=dot(sign(.5-jointP)*bevel,vec2(.25,.16));
 vec3 face=mix(vec3(.68,.597,.48),vec3(.492,.191,.101),isClay);
 face*=1.+variation*mix(.16,.32,isClay);
 face=mix(face*(1.+lip),mix(vec3(.19,.158,.13),vec3(.15,.088,.065),isClay),shade);
 float detail=coverage*(1.-smoothstep(.31,.87,max(footprint.x,footprint.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,face,detail*.94);
`;

export function installVerge(T,scene,quality,land){
 const patch=walkPatch(quality?768:512),map=new T.CanvasTexture(patch.canvas);
 map.minFilter=map.magFilter=T.LinearFilter;map.generateMipmaps=false;
 const origin=new T.Vector2();
 land.walkMask={value:map};land.walkCenter={value:origin};
 const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.name='Walkway edges and grass';
 scene.add(mesh);
 let previousFrost;
 function move({x,y,z},visible){
  mesh.visible=visible&&y<18;
  if(!mesh.visible)return;
  const pos=[],rgb=[];
  function tri(a,b,c,color,tint=color){
   pos.push(...a,...b,...c);rgb.push(...color,...color,...tint)
  }
  function edge(u,v,sx,sz,nx,nz,len){
   const pt=(k,d,h)=>[u+sx*k+nx*d,h,v+sz*k+nz*d];
   const l=len*.5-.007,a=pt(-l,.046,.045),b=pt(l,.046,.045),c=pt(l,-.092,.045),d=pt(-l,-.092,.045);
   const stone=[.55,.472,.347],shadow=[.24,.19,.13];
   tri(a,b,c,stone);tri(a,c,d,stone);
   for(const [p,q,k] of [[a,b,.046],[d,c,-.092]]){
    const i=pt(-l,k,0),j=pt(l,k,0);
    tri(p,q,j,shadow);tri(p,j,i,shadow)
   }
  }
  function tuft(u,v,h,bend){
   if(land.frost.value)return;
   for(let j=0;j<4;j++){
    const a=bend+j*1.93,c=cos(a),s=sin(a),x=u+.044*c,z=v+.044*s;
    const tip=[x+.04*c,h*(1-j*.11),z+.04*s];
    tri([x-.016*s,.001,z+.016*c],[x+.016*s,.001,z-.016*c],tip,[.073,.142,.027],[.32,.46,.102]);
   }
  }
  if(!patch.move(x,z,quality,edge,tuft,previousFrost!==land.frost.value))return;
  previousFrost=land.frost.value;
  origin.set(...patch.center());map.needsUpdate=true;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  mesh.geometry.dispose();mesh.geometry=geo
 }
 return move
}

// Canvas fallback. Project the staggered joints in perspective, rather than
// applying a flat screen-space hatch. Short runs are generated once per cell.
export function liteVerge(g,quality,project){
 const patch=walkPatch(512),stone=[],brick=[],rims=[],grass=[];
 function update(x,z){
  const edges=[],tufts=[];
  if(!patch.move(x,z,quality,(...p)=>edges.push(p),(...p)=>tufts.push(p)))return;
  stone.length=brick.length=rims.length=grass.length=0;
  const [cx,cz]=patch.center(),c=.994,s=.109;
  const a=c*cx+s*cz,b=c*cz-s*cx,inv=1/(c*c+s*s);
  const xy=(u,v)=>[(u*c-v*s)*inv,.008,(u*s+v*c)*inv];
  const kindAt=(u,v)=>patch.type((u*c-v*s)*inv,(u*s+v*c)*inv);
  for(const [rows,w,h,d,kind] of [[stone,.68,.36,12,1],[brick,.285,.1425,9,2]]){
   for(let j=floor((b-d)/h);j*h<b+d;j++){
    const v=h*j;
    for(let i=floor((a-d)/w);i*w<a+d;i++){
     const u=w*(i-(j&1)*.5);
     if(kindAt(u,v)!==kind)continue;
     if(kindAt(u+w,v)===kind)rows.push([xy(u,v),xy(u+w,v)]);
     if(kindAt(u,v+h)===kind)rows.push([xy(u,v),xy(u,v+h)])
    }
   }
  }
  for(const [u,v,sx,sz,nx,nz,l] of edges)rims.push([[u-sx*l/2,.043,v-sz*l/2],[u+sx*l/2,.043,v+sz*l/2]]);
  for(const [u,v,h,a] of tufts)grass.push([[u,.002,v],[u+.046*cos(a),h,v+.046*sin(a)]])
 }
 function draw(lines,x,z,r,color,w){
  g.beginPath();
  for(const [p,q] of lines){
   if((x-p[0])**2+(z-p[2])**2>r*r)continue;
   const a=project(...p),b=project(...q);
   if(!a||!b||abs(a.x-b.x)+abs(a.y-b.y)<1.2)continue;
   g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)
  }
  g.strokeStyle=color;g.lineWidth=w;g.stroke()
 }
 return (x,y,z,snow)=>{
  if(y>12)return;
  update(x,z);
  g.save();
  draw(stone,x,z,9,'#62564370',.95);
  draw(brick,x,z,6.4,'#623c2ea6',.82);
  draw(rims,x,z,15,'#796545b8',3.4);
  draw(rims,x,z,15,'#f9ebcbcc',1.52);
  if(!snow)draw(grass,x,z,9,'#43681cb3',1.16);
  g.restore()
 }
}
