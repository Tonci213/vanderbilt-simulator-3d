import {frontageModel,observedShape,faceFinish} from './nashvilleElevations.js';
import {streetDetails,streetTile} from './nashvilleStreet.js';
import {cellSize,tilesAround,surfaceColors,surfaceHeight,wallColors} from './nashville.js';
import {templeFaces,roofModel,crossingPaint,lanePaint} from './nashvilleModel.js';

export function addNashville(T,scene){
 const cityMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 cityMaterial.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 cityFacade; attribute vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncityFacade=facade;');
  shader.fragmentShader='varying vec3 cityFacade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(cityFacade.z < -1.5){
    float kind=-cityFacade.z;
    vec2 uv=cityFacade.xy,fw=fwidth(uv);
    if(kind<4.5){
     vec2 brick=uv*(kind<2.5?vec2(4.3,13.0):kind<3.5?vec2(1.05,2.7):vec2(.58,.89));
     brick.x+=.5*mod(floor(brick.y),2.);
     vec2 gap=abs(fract(brick)-.5),aa=max(fwidth(brick)*.65,vec2(.008));
     float seam=max(smoothstep(.472-aa.x,.492+aa.x,gap.x),smoothstep(.456-aa.y,.492+aa.y,gap.y));
     float grain=fract(sin(dot(floor(brick),vec2(13.27,41.05)))*4375.16);
     float fade=1.-smoothstep(.42,1.45,max(aa.x,aa.y));
     diffuseColor.rgb*=1.+fade*((grain-.5)*.16+seam*.25);
    }else if(kind<6.5){
     float visible=1.-smoothstep(.065,.28,max(fw.x,fw.y));
     float grain=fract(sin(dot(floor(uv*35.),vec2(87.7,19.1)))*6943.21);
     diffuseColor.rgb*=1.+(grain-.5)*.22*visible;
     if(kind>5.5){
      vec2 p=abs(fract(uv/2.5)-.5),a=max(fwidth(uv/2.5),vec2(.002));
      diffuseColor.rgb*=1.-.23*max(smoothstep(.495-a.x,.499+a.x,p.x),smoothstep(.495-a.y,.499+a.y,p.y))*(1.-smoothstep(.16,.7,max(a.x,a.y)));
     }
    }else{
     float rows=uv.y*5.15,aa=max(fwidth(rows),.003);
     float seam=1.-smoothstep(.014,.046+aa,fract(rows));
     diffuseColor.rgb*=1.-.16*seam*(1.-smoothstep(.27,1.2,aa));
    }
   }
   if(cityFacade.z>=0.0){
    vec2 p=fract(cityFacade.xy),fw=max(fwidth(cityFacade.xy),vec2(.002));
    float kind=cityFacade.z;
    vec2 edge=min(p,1.-p);
    vec2 pane=smoothstep(vec2(kind>3.5?.09:.19,.18)-fw,vec2(kind>3.5?.09:.19,.18)+fw,edge);
    float visible=1.-smoothstep(.38,1.,max(fw.x,fw.y));
    float room=fract(sin(dot(floor(cityFacade.xy),vec2(17.27,41.13)))*935.41);
    vec3 glass=mix(vec3(.074,.133,.165),vec3(.22,.32,.36),p.y*.58+room*.42);
    diffuseColor.rgb=mix(diffuseColor.rgb,glass,pane.x*pane.y*visible);
    if(kind>4.5){
     float slab=1.-smoothstep(.025,.08,abs(p.y-.15));
     float rail=(1.-smoothstep(.012,.035,abs(p.y-.36)))+step(.16,p.y)*step(p.y,.36)*(1.-smoothstep(.07,.19,abs(fract(p.x*8.)-.5)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.53,.47),visible*clamp(slab+rail,0.,1.));
    }
   }`);
 };
 const cache=new Map();
 const finishCode={brick:-2,ashlar:-3,stone:-4,asphalt:-5,slab:-6,siding:-7};
 function signMesh(f){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(Math.min(512,Math.max(32,512*f.h/f.w)));
  const g=c.getContext('2d');g.fillStyle=f.color;g.fillRect(0,0,c.width,c.height);g.fillStyle=f.ink;
  g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.min(c.height*.78,c.width*.72)+'px Arial, sans-serif';
  g.fillText(f.text,c.width/2,c.height*.53,c.width*.91);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(f.w,f.h),new T.MeshLambertMaterial({map:texture}));
  m.position.set(...f.pts[0].map((v,i)=>(v+f.pts[2][i])/2));m.rotation.y=Math.atan2(f.nx,f.nz);return m
 }
 function build(tile,detailed){
  const group=new T.Group();
  const pos=[],color=[],facade=[],index=[],paint=new T.Color();
  function vertices(pts,c,uv){
   paint.set(c);const offset=pos.length/3;
   pts.forEach((p,i)=>{pos.push(...p);color.push(paint.r,paint.g,paint.b);facade.push(...(uv?.[i]||[0,0,-1]))});return offset
  }
  function face(pts,c,uv){
   const n=vertices(pts,c,uv);
   for(let j=2;j<pts.length;j++)index.push(n,n+j-1,n+j)
  }
  function detail(f){
   if(f.text){group.add(signMesh(f));return}
   const code=finishCode[f.finish],p0=f.pts[0],p1=f.pts[1];
   const dx=p1[0]-p0[0],dz=p1[2]-p0[2],l=Math.hypot(dx,dz)||1;
   const flat=f.pts.every(p=>p[1]===p0[1]);
   face(f.pts,f.color,code?f.pts.map(([x,y,z])=>flat?[x,z,code]:[(x-p0[0])*dx/l+(z-p0[2])*dz/l,y,code]):undefined)
  }
  function cap(rings,y,c,finish){
   const rr=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
   const tri=T.ShapeUtils.triangulateShape(rr[0],rr.slice(1));
   const pts=rr.flat().map(p=>[p.x,y,p.y]),code=finishCode[finish];
   const off=vertices(pts,c,code?pts.map(([x,,z])=>[x,z,code]):undefined);
   for(const [a,b,d] of tri)index.push(off+a,off+d,off+b)
  }
  for(const o of tile.ground)cap(o.rings,surfaceHeight[o.kind],surfaceColors[o.kind],['', 'asphalt','asphalt','asphalt','slab','slab',''][o.kind]);
  for(const f of streetDetails(tile))detail(f);
  for(const line of tile.lanes)for(const pts of lanePaint(line))face(pts,'#d2b369');
  for(const crossing of tile.markings)for(const pts of crossingPaint(crossing))face(pts,'#d9d5c5');
  for(const o of tile.houses){
   if(o.style===6){for(const f of templeFaces)face(f.pts,f.color);continue}
   const roof=roofModel(o),h=roof?.eave??observedShape(o)?.eave??o.h,k=o.style;
   const fronts=detailed&&frontageModel(o,h),finish=faceFinish(o);
   if(roof)for(const f of roof.faces)face(f.pts,f.color);
   cap(o.rings,h,k===4?'#778181':'#8e8882');
   for(const ring of o.rings)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length],w=Math.max(1,Math.round(Math.hypot(x-a,z-b)/(k===5?4.9:3.65))),floors=Math.max(1,Math.round(h/(k===5?3.52:3.7)));
    const pts=[[x,0,z],[a,0,b],[a,h,b],[x,h,z]];
    if(fronts){
     detail({pts,color:o.profile.wall,finish});
     if(ring===o.rings[0])for(const f of fronts[i])detail(f);
    }else face(pts,o.profile?.wall||wallColors[k],[[0,0,k],[w,0,k],[w,floors,k],[0,floors,k]])
   }
  }
  for(const [x,z,h] of [...tile.trees,...(streetTile(tile.i,tile.j)?.trees||[])]){
   for(let j=0;j<7;j++){
    const a=j*Math.PI*2/7,b=(j+1)*Math.PI*2/7;
    const point=(angle,y,r)=>[x+Math.cos(angle)*r,y,z+Math.sin(angle)*r];
    face([point(a,0,.22),point(b,0,.22),point(b,h*.65,.13),point(a,h*.65,.13)],'#705847');
    const r=h*.35;face([point(a,h*.34,r*.46),point(b,h*.34,r*.46),point(b,h*.68,r),point(a,h*.68,r)],'#536f4a');
    face([point(a,h*.68,r),point(b,h*.68,r),[x,h,z]],j%3?'#638252':'#6d8857')
   }
  }
  const geo=new T.BufferGeometry();for(const [name,data] of [['position',pos],['color',color],['facade',facade]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,cityMaterial);mesh.receiveShadow=true;group.add(mesh);group.userData.streetDetail=detailed;scene.add(group);return group
 }
 function remove(tile,group){
  scene.remove(group);
  group.traverse(o=>{
   o.geometry?.dispose();
   if(o.material&&o.material!==cityMaterial){o.material.map?.dispose();o.material.dispose()}
  });
  cache.delete(tile)
 }
 let lastI,lastJ;
 return p=>{
  const i=Math.floor(p.x/cellSize),j=Math.floor(p.z/cellSize);
  if(i===lastI&&j===lastJ)return;
  lastI=i;lastJ=j;
  const distance=tile=>Math.max(Math.abs(tile.i-i),Math.abs(tile.j-j));
  for(const [tile,mesh] of cache){
   const d=distance(tile);mesh.visible=d<=4;
   if(d>5)remove(tile,mesh)
  }
  for(const tile of tilesAround(p.x,p.z,4*cellSize)){
   const mesh=cache.get(tile),detailed=distance(tile)<=1&&tile.houses.some(b=>b.profile);
   if(mesh&&(!detailed||mesh.userData.streetDetail))continue;
   if(mesh)remove(tile,mesh);
   cache.set(tile,build(tile,detailed))
  }
 }
}
