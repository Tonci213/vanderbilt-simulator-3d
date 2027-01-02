import {shadeMasonry} from './masonryWeathering.js';
import {triangulationRings,trimSide,eaveStrip} from './worldFootprints.js';
import {wetRoadShader} from './rainReflections.js';
import {reflectedSky} from './skyReflection.js';
import {streamSlice,nearestFirst} from './renderResolution.js';
import {corridorFace} from './corridorFacades.js';
import {cityAtlas} from './campusOrtho.js';
import {requestMeasuredRoofs} from './nashvilleMeasured.js';
import {entryFaces,frontageModel,observedShape,faceFinish} from './nashvilleElevations.js';
import {streetDetails,streetTile} from './nashvilleStreet.js';
import {cellSize,cityTreeHeight,tilesAround,surfaceColors,surfaceHeight,wallColors} from './nashville.js';
import {templeFaces,roofModel,crossingPaint,lanePaint} from './nashvilleModel.js';

export function addNashville(T,scene,{jobs=2,sky,rainUniforms,finish,wear}={}){
 const cityMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const night={value:0};
 const seasons={value:0},frost={value:0};
 const photoReady={value:0},photo=new T.TextureLoader().load(cityAtlas,()=>{photoReady.value=1});
 photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=4;
 cityMaterial.addEventListener('dispose',()=>photo.dispose());
 cityMaterial.onBeforeCompile=shader=>{
  shader.uniforms.cityNight=night;shader.uniforms.citySeason=seasons;shader.uniforms.cityFrost=frost;
  shader.uniforms.cityPhoto={value:photo};shader.uniforms.cityPhotoReady=photoReady;
  shader.vertexShader='varying vec3 cityFacade; attribute vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncityFacade=facade;');
  shader.fragmentShader='uniform float cityNight;uniform float citySeason;uniform float cityFrost;uniform sampler2D cityPhoto; uniform float cityPhotoReady; varying vec3 cityFacade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float paneMask=0.;
   if(cityFacade.z < -1.5){
    float kind=-cityFacade.z;
    vec2 uv=cityFacade.xy,fw=fwidth(uv);
    if(kind>11.5){
     if(citySeason>1.5)discard;
     float cluster=sin(uv.x*5.2)*sin(uv.y*4.7)+.35*sin(uv.x*12.+uv.y*15.);
     diffuseColor.rgb*=.96+.13*cluster*(1.-smoothstep(.12,.8,max(fw.x,fw.y)));
     if(citySeason>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.21,.07),.58);
    }else if(kind<4.5){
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
     if(kind<5.5){
      vec2 photoUV=vec2((uv.x+1984.)/5120.,1.-(uv.y+2752.)/3840.);
      float tone=dot(texture2D(cityPhoto,clamp(photoUV,0.,1.)).rgb,vec3(.2126,.7152,.0722));
      diffuseColor.rgb*=mix(1.,clamp(tone*1.75+.67,.80,1.20),cityPhotoReady*.45);
     }
     if(kind>5.5){
      vec2 p=abs(fract(uv/2.5)-.5),a=max(fwidth(uv/2.5),vec2(.002));
      diffuseColor.rgb*=1.-.23*max(smoothstep(.495-a.x,.499+a.x,p.x),smoothstep(.495-a.y,.499+a.y,p.y))*(1.-smoothstep(.16,.7,max(a.x,a.y)));
     }
    }else if(kind>10.5){
     paneMask=1.;
     vec2 pane=clamp(uv,0.,1.);
     float sky=smoothstep(.25,.95,pane.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.43,.49),.28*sky);
     float refl=smoothstep(.47,.51,pane.y+.10*pane.x)*(1.-smoothstep(.56,.61,pane.y+.10*pane.x));
     diffuseColor.rgb*=.78+.2*sky+.15*refl;
    }else if(kind>7.5){
     vec2 aerialUV=vec2((uv.x+1984.)/5120.,1.-(uv.y+2752.)/3840.);
     vec3 aerial=texture2D(cityPhoto,aerialUV).rgb;
     float mixAmount=kind<8.5?.92:kind<9.5?.80:.36;
     diffuseColor.rgb=mix(diffuseColor.rgb,aerial,mixAmount*cityPhotoReady);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.73,.73),cityFrost*(.65+.09*sin(uv.x*.42+uv.y*.31)));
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
    float frame=1.-smoothstep(.008,.029+fw.x,abs(p.x-.5));
    float sash=1.-smoothstep(.012,.033+fw.y,abs(p.y-.54));
    float sill=(1.-smoothstep(.012,.038+fw.y,abs(p.y-.164)))*step(.15,edge.x);
    diffuseColor.rgb*=1.+visible*sill*.24;
    paneMask=pane.x*pane.y*visible*(1.-.66*max(frame,sash));
    diffuseColor.rgb=mix(diffuseColor.rgb,glass,paneMask);
    if(kind>4.5){
     float slab=1.-smoothstep(.025,.08,abs(p.y-.15));
     float rail=(1.-smoothstep(.012,.035,abs(p.y-.36)))+step(.16,p.y)*step(p.y,.36)*(1.-smoothstep(.07,.19,abs(fract(p.x*8.)-.5)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.53,.47),visible*clamp(slab+rail,0.,1.));
    }
   }`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float roomHash=fract(sin(dot(floor(cityFacade.xy),vec2(17.27,41.13)))*935.41);
   totalEmissiveRadiance+=vec3(.40,.235,.105)*cityNight*step(.69,roomHash)*paneMask;`);
  finish?.apply(shader,'cityFacade.xy','float(cityFacade.z==-5. || cityFacade.z==-6. || cityFacade.z==-10.)');
  if(wear)shadeMasonry(shader,wear,'((cityFacade.z>=0. && cityFacade.z<3.) ? (1.-paneMask) : float(cityFacade.z<=-2. && cityFacade.z>=-4.))');
  reflectedSky(shader,sky,'paneMask');
  if(rainUniforms){
   shader.vertexShader='varying float roadReceiver;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nroadReceiver=float(abs(normal.y)>.94 && position.y<.09 && (facade.z==-5. || facade.z==-6. || facade.z==-10.));');
   shader.fragmentShader='varying float roadReceiver;\n'+shader.fragmentShader;
   wetRoadShader(shader,rainUniforms,'cityFacade.xy','roadReceiver>.99');
  }
 };
 const cache=new Map();
 const finishCode={brick:-2,ashlar:-3,stone:-4,asphalt:-5,slab:-6,siding:-7,orthoRoof:-8,lawn:-9,parking:-10,glass:-11};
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
   if(f.upperStyle!=null){
    const [a,b]=f.pts,d=Math.hypot(a[0]-b[0],a[2]-b[2])||1,dx=(b[0]-a[0])/d,dz=(b[2]-a[2])/d;
    face(f.pts,f.color,f.pts.map(([x,y,z])=>[(x*dx+z*dz)/3.75,y/3.7,f.upperStyle]));return
   }
   const code=finishCode[f.finish],p0=f.pts[0],p1=f.pts[1];
   if(code===-11&&f.pts.length===4){
    face(f.pts,f.color,[[0,0,code],[1,0,code],[1,1,code],[0,1,code]]);return
   }
   const dx=p1[0]-p0[0],dz=p1[2]-p0[2],l=Math.hypot(dx,dz)||1;
   const flat=f.pts.every(p=>p[1]===p0[1]);
   face(f.pts,f.color,code?f.pts.map(([x,y,z])=>flat||code===-8?[x,z,code]:[(x-p0[0])*dx/l+(z-p0[2])*dz/l,y,code]):undefined)
  }
  function cap(rings,y,c,finish){
   const rr=triangulationRings(rings).map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
   const tri=T.ShapeUtils.triangulateShape(rr[0],rr.slice(1));
   const pts=rr.flat().map(p=>[p.x,y,p.y]),code=finishCode[finish];
   const off=vertices(pts,c,code?pts.map(([x,,z])=>[x,z,code]):undefined);
   for(const [a,b,d] of tri)index.push(off+a,off+d,off+b)
  }
  for(const o of tile.ground)cap(o.rings,surfaceHeight[o.kind],surfaceColors[o.kind],['lawn','parking','parking','asphalt','slab','slab',''][o.kind]);
  for(const f of streetDetails(tile))detail(f);
  for(const line of tile.lanes)for(const pts of lanePaint(line))face(pts,'#d2b369');
  for(const crossing of tile.markings)for(const pts of crossingPaint(crossing))face(pts,'#d9d5c5');
  for(const o of tile.outlines||tile.houses){
   if(o.style===6){for(const f of templeFaces)face(f.pts,f.color);continue}
   const roof=roofModel(o),h=roof?.eave??observedShape(o)?.eave??o.h,k=o.style;
   const fronts=detailed&&frontageModel(o,h),entries=detailed&&entryFaces(o),finish=faceFinish(o);
   if(roof)for(const f of roof.faces)detail(f);
   cap(o.rings,roof?h-.045:h,k===4?'#778181':'#8e8882','orthoRoof');
   for(const ring of o.rings){
    const side=trimSide(ring,ring===o.rings[0]);
    for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length],w=Math.max(1,Math.round(Math.hypot(x-a,z-b)/(k===5?4.9:3.65))),floors=Math.max(1,Math.round(h/(k===5?3.52:3.7)));
    const pts=[[x,0,z],[a,0,b],[a,h,b],[x,h,z]];
    for(const strip of eaveStrip(x,z,a,b,h,o.flatParapet,side))face(strip.pts,strip.color);
    const seen=ring===o.rings[0]&&corridorFace(o,i);
    if(fronts){
     detail({pts,color:seen?.wall||o.profile.wall,finish:seen?.finish||finish});
     if(ring===o.rings[0])for(const f of fronts[i])detail(f);
    }else face(pts,seen?.wall||o.profile?.wall||wallColors[k],[[0,0,k],[w,0,k],[w,floors,k],[0,floors,k]]);
    if(entries&&ring===o.rings[0])for(const f of entries[i])detail(f)
    }
   }
  }
  for(const [x,z,originalHeight] of [...tile.trees,...(streetTile(tile.i,tile.j)?.trees||[])]){
   const h=cityTreeHeight(x,z,originalHeight);
   if(h<2.1)continue;
   const seed=Math.abs(Math.sin(x*12.47+z*7.16)),n=6,rot=seed*5;
   const point=(angle,y,r,ox=0,oz=0)=>[x+ox+Math.cos(angle)*r,y,z+oz+Math.sin(angle)*r];
   for(let j=0;j<n;j++){
    const a=rot+j*Math.PI*2/n,b=rot+(j+1)*Math.PI*2/n;
    face([point(a,0,.19),point(b,0,.19),point(b,h*.59,.12),point(a,h*.59,.12)],'#685d4e')
   }
   // Bare forks remain when the canopy drops in winter. All limbs join the tile batch.
   const limb=(a,b,r)=>{
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;
    const ex=-dz*r/len,ez=dx*r/len;
    const A=[a[0]+ex,a[1],a[2]+ez],B=[a[0]-ex,a[1],a[2]-ez],C=[a[0],a[1]+r*1.5,a[2]];
    const D=[b[0]+ex*.4,b[1],b[2]+ez*.4],E=[b[0]-ex*.4,b[1],b[2]-ez*.4],F=[b[0],b[1]+r*.55,b[2]];
    face([A,B,E,D],'#625950');face([B,C,F,E],'#716557');face([C,A,D,F],'#655a4c')
   };
   for(let j=0;j<5;j++){
    const angle=rot+j*2.4,base=[x,h*(.32+j*.048),z];
    const fork=point(angle,h*(.56+j*.043),h*.15),tip=point(angle+.21,h*(.79+j*.028),h*(.27-j*.012));
    limb(base,fork,h*.019);limb(fork,tip,h*.012);
    limb(fork,point(angle-.48,h*(.74+j*.032),h*.29),h*.008)
   }
   const foliage=(pts,color)=>face(pts,color,pts.map(([a,b,c])=>[a+c*.2,b+c*.4,-12]));
   // A flattened lower crown, rounded shoulders and offset apex distinguish broadleaf trees.
   const rings=[[.33,.11],[.46,.31],[.70,.38],[.89,.26],[.985,.085]];
   const leaf=seed>.66?['#465f45','#597748','#6c8656','#738e5a']:seed>.33?['#475a40','#687847','#7a8950','#87965f']:['#455f47','#547553','#668563','#74946b'];
   const crown=(j,band)=>{
    const [y,r]=rings[band],a=rot+j*2*Math.PI/n+.16*Math.sin(band*1.9);
    const spread=1+.12*Math.sin(j*4.6+rot+band);
    return point(a,h*(y+.023*Math.sin(2*a)),h*r*spread,(y-.3)*h*.1*Math.cos(rot),(y-.3)*h*.1*Math.sin(rot))
   };
   for(let j=0;j<n;j++){
    for(let k=0;k<4;k++)foliage([crown(j,k),crown(j,k+1),crown((j+1)%n,k+1),crown((j+1)%n,k)],leaf[k]);
    foliage([crown(j,4),[x+h*.06*Math.cos(rot),h,z+h*.06*Math.sin(rot)],crown((j+1)%n,4)],leaf[3])
   }
  }
  const geo=new T.BufferGeometry();for(const [name,data] of [['position',pos],['color',color],['facade',facade]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,cityMaterial);mesh.receiveShadow=true;mesh.castShadow=detailed;group.add(mesh);group.userData.streetDetail=detailed;group.userData.roofRevision=tile.roofRevision||0;scene.add(group);return group
 }
 function remove(tile,group){
  scene.remove(group);
  group.traverse(o=>{
   o.geometry?.dispose();
   if(o.material&&o.material!==cityMaterial){o.material.map?.dispose();o.material.dispose()}
  });
  cache.delete(tile)
 }
 let lastI,lastJ,lastUpdate=0,queue=[],roofs=[];
 return (p,climate)=>{
  seasons.value=climate?.season==='winter'?2:climate?.season==='fall'?1:0;
  night.value=climate?.period==='night'?1:climate?.period==='sunset'?.38:0;
  frost.value=climate?.snow?.56:climate?.season==='winter'&&!climate?.wet?.065:0;
  const i=Math.floor(p.x/cellSize),j=Math.floor(p.z/cellSize);
  const now=performance.now();
  const distance=tile=>Math.max(Math.abs(tile.i-i),Math.abs(tile.j-j));
  if(i!==lastI||j!==lastJ||now-lastUpdate>=650){
   lastUpdate=now;lastI=i;lastJ=j;
   for(const [tile,mesh] of cache){
    const d=distance(tile);mesh.visible=d<=4;
    if(d>5)remove(tile,mesh)
   }
   queue=[];roofs=[];
   const tiles=[...tilesAround(p.x,p.z,4*cellSize)].sort((a,b)=>nearestFirst(a,b,p.x,p.z,cellSize));
   for(const tile of tiles){
    const mesh=cache.get(tile),detailed=distance(tile)<=1&&tile.houses.some(b=>b.profile||b.entries);
    if(distance(tile)<=2&&tile.roofFile&&!tile.roofPending&&!tile.roofRevision&&!(tile.retryRoofAfter>Date.now()))roofs.push(tile);
    if(mesh&&mesh.userData.roofRevision===(tile.roofRevision||0)&&(!detailed||mesh.userData.streetDetail))continue;
    queue.push({tile,detailed})
   }
  }
  streamSlice(queue,({tile,detailed})=>{
   if(distance(tile)>4)return;
   const mesh=cache.get(tile);
   const next=build(tile,detailed);
   // Preserve the old tile until its replacement is ready; no missing
   // walls or sidewalks while a measured roof revision is loaded.
   if(mesh)remove(tile,mesh);
   cache.set(tile,next)
  },{jobs,ms:7});
  if(roofs.length)requestMeasuredRoofs(roofs.shift());
  return queue.length
 }
}
