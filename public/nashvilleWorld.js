import {cellSize,tilesAround,surfaceColors,surfaceHeight,wallColors,signs} from './nashville.js';
import {templeFaces,roofModel,crossingPaint,lanePaint,shopfront} from './nashvilleModel.js';

export function addNashville(T,scene){
 const cityMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 cityMaterial.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 cityFacade; attribute vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncityFacade=facade;');
  shader.fragmentShader='varying vec3 cityFacade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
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
 function build(tile){
  const pos=[],color=[],facade=[],index=[],paint=new T.Color();
  function vertices(pts,c,uv){
   paint.set(c);const offset=pos.length/3;
   pts.forEach((p,i)=>{pos.push(...p);color.push(paint.r,paint.g,paint.b);facade.push(...(uv?.[i]||[0,0,-1]))});return offset
  }
  function face(pts,c,uv){
   const n=vertices(pts,c,uv);
   for(let j=2;j<pts.length;j++)index.push(n,n+j-1,n+j)
  }
  function cap(rings,y,c){
   const rr=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
   const tri=T.ShapeUtils.triangulateShape(rr[0],rr.slice(1));
   const off=vertices(rr.flat().map(p=>[p.x,y,p.y]),c);
   for(const [a,b,d] of tri)index.push(off+a,off+d,off+b)
  }
  for(const o of tile.ground)cap(o.rings,surfaceHeight[o.kind],surfaceColors[o.kind]);
  for(const board of signs)if(Math.floor(board[2]/cellSize)===tile.i&&Math.floor(board[3]/cellSize)===tile.j)
   for(const f of shopfront(board))face(f.pts,f.color);
  for(const line of tile.lanes)for(const pts of lanePaint(line))face(pts,'#d2b369');
  for(const crossing of tile.markings)for(const pts of crossingPaint(crossing))face(pts,'#d9d5c5');
  for(const o of tile.houses){
   if(o.style===6){for(const f of templeFaces)face(f.pts,f.color);continue}
   const roof=roofModel(o),h=roof?.eave??o.h,k=o.style;
   if(roof)for(const f of roof.faces)face(f.pts,f.color);
   cap(o.rings,h,k===4?'#778181':'#8e8882');
   for(const ring of o.rings)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length],w=Math.max(1,Math.round(Math.hypot(x-a,z-b)/(k===5?4.9:3.65))),floors=Math.max(1,Math.round(h/(k===5?3.52:3.7)));
    face([[x,0,z],[a,0,b],[a,h,b],[x,h,z]],wallColors[k],[[0,0,k],[w,0,k],[w,floors,k],[0,floors,k]])
   }
  }
  for(const [x,z,h] of tile.trees){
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
  const mesh=new T.Mesh(geo,cityMaterial);mesh.receiveShadow=true;scene.add(mesh);return mesh
 }
 for(const [id,name,x,z,nx,nz,width] of signs){
  const c=document.createElement('canvas');c.width=768;c.height=128;const g=c.getContext('2d');
  g.fillStyle=id==='papa-johns'?'#f2ead8':id==='continental'?'#353b39':'#853b31';g.fillRect(0,0,c.width,c.height);
  g.strokeStyle='#c7ab79';g.lineWidth=4;g.strokeRect(6,6,756,116);
  g.fillStyle=id==='papa-johns'?'#9b362c':'#f2e0bc';g.textAlign='center';g.textBaseline='middle';g.font='bold 68px Georgia';g.fillText(name,384,66,710);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide});
  const mesh=new T.Mesh(new T.PlaneGeometry(width,width/6),mat);
  mesh.position.set(x,3.6,z);mesh.rotation.y=Math.atan2(nx,nz);scene.add(mesh)
 }
 let lastI,lastJ;
 return p=>{
  const i=Math.floor(p.x/cellSize),j=Math.floor(p.z/cellSize);if(i===lastI&&j===lastJ)return;
  lastI=i;lastJ=j;
  for(const [tile,mesh] of cache){
   const d=Math.max(Math.abs(tile.i-i),Math.abs(tile.j-j));
   mesh.visible=d<=4;
   if(d>5){scene.remove(mesh);mesh.geometry.dispose();cache.delete(tile)}
  }
  for(const tile of tilesAround(p.x,p.z,4*cellSize))if(!cache.has(tile))cache.set(tile,build(tile));
 }
}
