import {weatheringMap,shadeMasonry} from './masonryWeathering.js';
import {lensHeight} from './pathLamp.js';
import {siteMeshes} from './siteRendering.js';
import {planarPool,lampMist} from './aquaticGraphics.js';
import {roofAtlas} from './campusOrtho.js';
import {cinematicPass,cinematicSettings,hdrSkyTexture,tireSpray} from './cinematic.js';
import {crewRenderer} from './rescueTeam.js';
import {galleryShrubs} from './colonnadePlanting.js';
import {groundLighting} from './surfaceLight.js';
import {portraitPass,subjectDistance} from './portraitLens.js';
import {galleryCamera} from './galleryCamera.js';
import {rainField,wetRoadShader} from './rainReflections.js';
import {gameViewport} from './viewport.js';
import {isPlayerOrbit,orbitResolver} from './playerCamera.js';
import {pixelRatio,adaptiveResolution,compactRenderer,renderBudget,geometryCell,foliageTier,visibleActor,shadowWarmup} from './renderResolution.js';
import {addRoadRender} from './roadRender.js';
import {addNashville} from './nashvilleWorld.js';
import {retainedWing} from './nashville.js';
import {architecturalY,lawnDatum,installLawnProjection} from './lawnRelief.js';
import {courtyardPaths,nursingGrade} from './nursingWalk.js';
import {arboretum} from './arboretum.js';
import {surveyGround} from './surveyGround.js';
import {jointShader,installVerge} from './walkFinish.js';
import {ambulanceMesh} from './ambulanceModel.js';
import {createTraffic} from './traffic.js';
import {setTourTrees} from './visitFraming.js';
import {tourLane,tourLens} from './tourDrive.js';
import {aircraft} from './flight.js';
import {vacantCart} from './tourCart.js';
import {exteriorFrame} from './entryMotion.js';
import {createThreshold} from './threshold.js';
import {createTransitScene,cameraState,reader3D,colors} from './transitScene.js';
import {stairHeight,walkingTerrain,eyeFloor} from './terrain.js';
import {buildBridge,nearBridge,bridgeHeight,floorOf} from './bridge.js';
import {meetingLens,followDistance} from './meeting.js';
import {createFleet,fleet,syncFleet} from './rentals.js';
import {mouth} from './speaker.js';
import {medicalCorner,cornerHeights} from './medicalCorner.js';
import {plantGardens,priorityGrove,streetFurniture} from './streetscape.js';
import {stripes as crosswalks,tiles,districtSurface} from './pavements.js';
import {pave,background} from './campusData.js';
import {addSurroundings} from './surroundings.js';
import {skyConditions,precipitation,pathLights,litWindows} from './atmosphere.js';
import {paved} from './geography.js';
import * as T from './three.module.min.js';
import {landmark} from './architecture.js';
import {secondary} from './secondary.js';
import {stadium} from './stadium.js';
import {makeRider,releaseGuest} from './riders.js';
import {walkingShadow} from './walkingShadow.js';
import {grove,dressGrove} from './nature.js';
import {clearView} from './tourRoute.js';
import {clearLamp} from './frontage.js';
import {doorPanels} from './doorPanels.js';
import {entrance} from './entrance.js';
import {tourBuilding} from './tourBuildings.js';
import {decorate,customHall} from './details.js';
import {recLandscape} from './recGrade.js';
import {paintCampusGrounds,fieldProps,keepOpen} from './grounds21.js';
import {localToWorld,toLocal,distanceToBuilding,streets,walks,lots,places,obstacles,collides,distanceFrom} from './geography.js';
const {sin,cos,PI,abs,max,min,floor,hypot}=Math;
const color=v=>new T.Color(v);
let seed=1379;
function rand(){return (seed=48271*seed%2147483647)/2147483647}
function canvas(w,h,paint){
 let c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 return tex;
}
const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,8),plane=new T.PlaneGeometry(),mats=new Map();
function getMat(c){
 if(c.isMaterial)return c;
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c);
}
function node(g,geo,c,x,y,z,w,h,d){
 let m=new T.Mesh(geo,getMat(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
}
const box=(g,c,...args)=>node(g,cube,c,...args);
const post=(g,c,x,y,z,r,h)=>node(g,pole,c,x,y,z,r,h,r);
function group(g,x,z,a=0){const p=new T.Group();g.add(p);p.position.set(x,0,z);p.rotation.y=a;return p}
// Static vertices are already placed in metres. Keep the mortar bond aligned
// across separate wall segments, and filter the joints away at a distance.
function masonry(power,wear) {
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 wallPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwallPos = position;');
   shader.uniforms.lampPower=power;
   shader.fragmentShader='uniform float lampPower; varying vec3 wallPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 baseWall=diffuseColor.rgb;
     vec3 brickSlope=vec3(0.);
     vec2 brickUV = vec2(wallPos.x+wallPos.z*.86,wallPos.y)*vec2(3.66,10.9);
     vec2 fw = fwidth(brickUV);
     if (baseWall.r>.104 && baseWall.r<.55 && baseWall.r>baseWall.g*2.07 && baseWall.b < baseWall.g*1.08) {
       brickUV.x+=.5*mod(floor(brickUV.y),2.);
       float tint=fract(sin(dot(floor(brickUV),vec2(137.7,41.57)))*4375.258);
       vec2 seam=abs(fract(brickUV)-.5);
       vec2 joint=smoothstep(vec2(.465,.442)-fw*.37,vec2(.499)+fw*.37,seam);
       float v=1.-smoothstep(.55,1.85,max(fw.x,fw.y));
       vec3 unitColor=mix(baseWall*(.82+.35*tint),vec3(.48,.391,.312),.46*max(joint.x,joint.y));
       diffuseColor.rgb=mix(baseWall,unitColor,v);
       // Recess the mortar optically by 3 mm. The bevel follows the same
       // running bond as the colour, and fades before it can shimmer.
       vec2 bevelWidth=vec2(.035,.065);
       vec2 bevel=clamp((seam-(vec2(.5)-bevelWidth))/bevelWidth,0.,1.);
       vec2 slope=-.003*6.*bevel*(1.-bevel)/bevelWidth;
       slope*=sign(fract(brickUV)-.5)*vec2(3.66,10.9);
       slope*=1.-smoothstep(.04,.28,max(fw.x,fw.y));
       brickSlope=vec3(slope.x*(1.-joint.y),slope.y*(1.-joint.x),.86*slope.x*(1.-joint.y));
     }else if(baseWall.r>.27 && baseWall.g<baseWall.r*1.05 && baseWall.b<baseWall.r*.94 && baseWall.b>baseWall.r*.56){
       vec2 block=vec2(wallPos.x*.86+wallPos.z*.77,wallPos.y*2.2);
       block.x+=.5*mod(floor(block.y),2.);
       vec2 edge=abs(fract(block)-.5),aa=max(fwidth(block),vec2(.0005));
       float seam=max(smoothstep(.489-aa.x,.499+aa.x,edge.x),smoothstep(.484-aa.y,.499+aa.y,edge.y));
       float nearWall=1.-smoothstep(.12,.64,max(aa.x,aa.y));
       float fleck=fract(sin(dot(floor(block),vec2(17.131,43.82)))*15931.34);
       diffuseColor.rgb*=1.+nearWall*((fleck-.5)*.09-seam*.16);
     }
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 slopeView=mat3(viewMatrix)*brickSlope;
     normal=normalize(normal-(slopeView-normal*dot(slopeView,normal)));
   `).replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     // The glass swatches used by Old Gym and the campus models, in linear RGB.
     if(lampPower>0. && (distance(baseWall,vec3(.0212,.0452,.0612))<.0005 ||
        distance(baseWall,vec3(.0296,.0578,.0999))<.0005 ||
        distance(baseWall,vec3(.0395,.0999,.1413))<.0005)) {
       float room=.6+.38*cos(floor(wallPos.y/4.)*1.67);
       totalEmissiveRadiance+=lampPower*room*vec3(.91,.49,.18);
     }
   `);
   shadeMasonry(shader,wear,'float(baseWall.r>.104 && baseWall.r>baseWall.g*1.08 && baseWall.b<baseWall.g*1.08)');
 };
 return mat;
}
// Batch static pieces by spatial cell and material. Frustum and shadow cameras
// can cull unseen districts instead of submitting the whole campus for every draw.
const windowColours=new Set([0x304147,0x36474c,0x293b40,0x26393e,0x4d5853,0x283c46,0x3a545d,0x304357,0x355565,0x31414a,0x73919a]);
function flatten(scene,root,glass){
 const buckets=new Map(),materials=new Map(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const map=o.material.map,m=o.material;
  const pane=!map&&windowColours.has(m.color.getHex())&&Math.min(o.scale.x,o.scale.z)<.4;
  const lens=m.name==='path-lens';
  const key=map||(lens?'path-lens':pane?'window-pane':'flat');
  if(!materials.has(key)){
   const material=map||lens?m:masonry(scene.userData.lampPower,scene.userData.masonryWear);
   if(pane)material.name='window-pane';
   materials.set(key,material);
  }
  if((lens||m.name==='glass')&&m.emissive)glass.add(m);
  const pos=o.matrixWorld.elements,cell=geometryCell(pos[12],pos[14]),k=(map?map.id:key)+'|'+cell;
  if(!buckets.has(k))buckets.set(k,{mat:materials.get(key),pos:[],normals:[],uv:[],colors:[],ids:[]});
  const b=buckets.get(k),a=o.geometry.attributes,idx=o.geometry.index;
  const start=b.pos.length/3;nm.getNormalMatrix(o.matrixWorld);
  let frame=o;
  while(frame&&frame.userData.lawnBase===undefined)frame=frame.parent;
  const anchor=frame?.userData.lawnBase;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);
   b.pos.push(v.x,anchor===undefined?v.y:architecturalY(v.x,v.y,v.z,anchor),v.z);
   if(a.normal)n.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);else n.set(0,1,0);
   b.normals.push(n.x,n.y,n.z);
   if(map)b.uv.push(a.uv?.getX(i)||0,a.uv?.getY(i)||0);
   else b.colors.push(m.color.r,m.color.g,m.color.b);
  }
  if(idx)for(let i=0;i<idx.count;i++)b.ids.push(start+idx.getX(i));
  else for(let i=0;i<a.position.count;i++)b.ids.push(start+i);
 });
 for(const b of buckets.values()){
  const geo=new T.BufferGeometry();
  for(const [id,array,dim] of [['position',b.pos,3],['normal',b.normals,3],['color',b.colors,3],['uv',b.uv,2]])if(array.length)geo.setAttribute(id,new T.Float32BufferAttribute(array,dim));
  geo.setIndex(b.ids);geo.computeBoundingSphere();
  // Library lawn projection shifts vertices up by up to 8.3 metres.
  geo.boundingSphere.radius+=9;
  const m=new T.Mesh(geo,b.mat);m.castShadow=m.receiveShadow=true;scene.add(m);
 }
}
function terrain(scene,quality,land,rainUniforms,finish,size=quality===0?2048:4096){
 const updateVerge=installVerge(T,scene,quality,land);
 const tex=canvas(size,size,(c,w,h)=>{
  c.scale(w/2000,h/2000);c.translate(1075,970);
  c.fillStyle='#829d50';c.fillRect(-1075,-970,2000,2000);
  for(let i=0;i<42000;i++){
   c.fillStyle=rand()<.5?'#4167270c':'#dfd46c10';c.beginPath();c.arc(rand()*2000-1075,rand()*2000-970,rand()*7+.2,0,2*PI);c.fill()
  }
  function stroke(lines,width,fill,dash=[]){
   c.lineWidth=width;c.strokeStyle=fill;c.setLineDash(dash);c.lineCap='round';c.lineJoin='round';
   c.beginPath();for(const line of lines){c.moveTo(...line[0]);for(const p of line.slice(1))c.lineTo(...p)}c.stroke()
  }
  // Surface polygons retain the true curb profile and the islands in each drive.
  for(const [color,rings] of surveyGround){
   c.fillStyle=color;c.beginPath();
   for(const ring of rings){c.moveTo(...ring[0]);for(const q of ring.slice(1))c.lineTo(...q);c.closePath()}
   c.fill('evenodd');
  }
  for(const [surface,fill,edge,lw] of [
   ['athletic','#578955','#a0b57a',.44],['parking','#797975','#b1aa92',.65],
   ['street','#686867','#d5d0b7',.87],['drive','#878580','#cdc3af',.55],
   ['sidewalk','#ded2bd','#bbae94',.24],['brick','#c48568','#b97a5a',.34]
  ]){
   if(surface==='parking')paintCampusGrounds(c);
   c.fillStyle=fill;c.lineWidth=lw;c.strokeStyle=edge;c.lineJoin='round';
   for(const rings of pave[surface]){
    c.beginPath();
    for(const r of rings){
     c.moveTo(...r[0]);for(const [x,z] of r)c.lineTo(x,z);c.closePath()
    }
    c.stroke();c.fill('evenodd');
   }
  }
  stroke(courtyardPaths,4.4,'#bcac97');
  stroke(streets,.23,'#e7ca85',[4.5,3]);
  c.lineCap='butt';c.setLineDash([.57,.63]);c.strokeStyle='#eeeadd';c.lineWidth=2.6;
  for(const line of crosswalks){
   c.beginPath();c.moveTo(...line[0]);for(const p of line.slice(1))c.lineTo(...p);c.stroke()
  }
  c.setLineDash([]);
  for(const place of lots){
   if(['hawkins','stadium'].includes(place.id))continue;
   c.save();c.translate(place.x,place.z);c.rotate(-place.a);
   for(let d=0;d<8;d++){
    c.fillStyle='#2d211209';c.fillRect(-place.w/2-d*.29,-place.d/2-d*.29,place.w+d*.58,place.d+d*.58)
   }
   c.restore()
  }
 });
 const noise=canvas(512,512,(c,w,h)=>{
  c.fillStyle='#e7e5de';c.fillRect(0,0,w,h);
  for(let i=0;i<49000;i++){
   c.fillStyle=rand()<.55?'#77624858':'#fffbe370';c.fillRect(rand()*w,rand()*h,rand()*3+.6,rand()*5+.5)
  }
 });
 noise.colorSpace=T.NoColorSpace;
 const [edgehill,alumni]=districtSurface(canvas,quality);
 const districtMaps=[edgehill,alumni];
 const area=tiles.map(([x,z,w])=>new T.Vector3(x+1075,1030-z-w,w));
 let mat=new T.MeshLambertMaterial({map:tex});
 // Public-domain NAIP orthophotography provides the real campus pavement's
 // broad tone. Keep the surveyed markings and micro-texture independent.
 const photoReady={value:0},photo=new T.TextureLoader().load(roofAtlas,()=>{photoReady.value=1});
 photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=2;
 mat.addEventListener('dispose',()=>[noise,photo,...districtMaps,land.walkMask.value].forEach(tex=>tex.dispose()));
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,land);
  s.uniforms.detailMap={value:noise};s.uniforms.campusPhoto={value:photo};s.uniforms.campusPhotoReady=photoReady;
  s.uniforms.edgehill={value:edgehill};s.uniforms.alumni={value:alumni};
  s.uniforms.tile0={value:area[0]};s.uniforms.tile1={value:area[1]};
  s.fragmentShader='uniform sampler2D detailMap, edgehill, alumni, walkMask, campusPhoto; uniform float campusPhotoReady; uniform vec2 walkCenter; uniform vec3 tile0, tile1; uniform vec3 meadow; uniform float frost,wet;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 uv=vMapUv*2000.0;
 vec2 q=(uv-tile0.xy)/tile0.z;
 vec2 edge=min(q,1.-q);
 float hit=smoothstep(.0,.036,min(edge.x,edge.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(edgehill,q).rgb,hit);
 q=(uv-tile1.xy)/tile1.z;
 edge=min(q,1.-q);
 float front=smoothstep(.0,.046,min(edge.x,edge.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(alumni,q).rgb,front);
 ${jointShader}
 vec2 campusUV=vec2((uv.x-75.)/2000.,(uv.y-30.)/2000.);
 // Match only neutral paved areas and use luminance variation rather than
 // painting an aerial tree or car over the actual 3D street.
 vec3 aerial=texture2D(campusPhoto,clamp(campusUV,0.,1.)).rgb;
 float pavement=1.-smoothstep(.018,.065,abs(diffuseColor.r-diffuseColor.g));
 float photoTone=clamp(dot(aerial,vec3(.2126,.7152,.0722))*1.75+.67,.80,1.20);
 diffuseColor.rgb*=mix(1.,photoTone,campusPhotoReady*pavement*.45);
 float gr=texture2D(detailMap,uv/6.0).r;
 if(diffuseColor.g>diffuseColor.r*1.1){
 diffuseColor.rgb=mix(diffuseColor.rgb*meadow,vec3(.69,.78,.86),frost*.92);
 diffuseColor.rgb*=.1+1.09*pow(gr,2.2)+.17*texture2D(detailMap,uv/30.).r;
 }else{
 if(wet>0.){
   float pools=smoothstep(.91,.998,texture2D(detailMap,uv/58.).r);
   diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.57,.59,.63),vec3(.26,.31,.38),.38*pools);
 }
 diffuseColor.rgb*=.5+.58*gr;
 }`);
  finish.apply(s,'pavementWorld','(1.-frost)*(1.-smoothstep(.025,.095,abs(diffuseColor.r-diffuseColor.g)))*.76+coverage*.30');
  wetRoadShader(s,rainUniforms,'pavementWorld','true');
 };
 const ground=new T.Mesh(recLandscape(T),mat);ground.receiveShadow=true;scene.add(ground);
 // Draw the distant ground before the measured road tiles. Subdividing the
 // horizon mesh also avoids kilometre-long triangles crossing the near plane.
 const ext=new T.Mesh(new T.PlaneGeometry(10000,10000,64,64),new T.MeshLambertMaterial({color:0x708446,depthWrite:false}));
 ext.renderOrder=-90;ext.rotation.x=-PI/2;ext.position.y=-.12;scene.add(ext);
 return updateVerge;
}
function elevation(style){
 const tex=canvas(512,512,(c,w,h)=>{
  const base=['#a15c46','#af967c','#bab8aa','#71594c'][style];
  c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let y=0;y<32;y++)for(let x=-1;x<16;x++){
   c.fillStyle=rand()>.5?'#7a4a321c':'#fff4d71f';c.fillRect(x*32+(y%2)*16,y*16,31,15)
  }
  const x=[127,89,11,105][style],y=[76,78,43,50][style];
  c.fillStyle='#5c403b99';c.fillRect(x-20,y,552-2*x,544-2*y);
  c.fillStyle='#e8d6b8';c.fillRect(x-15,y-15,542-2*x,542-2*y);
  const gr=c.createLinearGradient(0,0,100,h);gr.addColorStop(0,'#536673');gr.addColorStop(.52,'#829698');gr.addColorStop(.54,'#364550');gr.addColorStop(1,'#1b2931');
  c.fillStyle=gr;c.fillRect(x,y,512-x*2,512-y*2);c.fillStyle='#d2c2a2';
  c.fillRect(252,y,8,512-y*2);c.fillRect(x,247,512-x*2,7);
  c.fillRect(x-24,512-y+4,560-x*2,14);
 });
 return new T.MeshLambertMaterial({map:tex,name:'facade'});
}
function neighborhood(scene,glass,roofWinter){
 const walls=[0,1,2,3].map(elevation);
 const g=new T.Group();g.userData.roofWinter=roofWinter;
 function side(parent,x,z,w,h,a,mat){
  let geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.round(w/3.7),uv.getY(i)*Math.round(h/4.25));
  node(parent,geo,mat,x,h/2,z,1,1,1).rotation.y=a;
 }
 entrance(g,box,post,node,group);
 buildBridge(g,T,{box,node,canvas,group});
 medicalCorner(g,T,{box,post,group,node,canvas});
 for(const lot of lots.slice(10)){
  const p={...lot,w:lot.modelW,d:lot.modelD};
  if(p.feature==='statue'||p.feature==='admissions'||p.id==='magnolia'||p.id==='stevenson')continue;
  let {x,z,w,h,d,t,a}=p;let b=group(g,x,z,a);b.userData.lawnBase=lawnDatum(x,z);b.scale.set(lot.w/p.w,1,lot.d/p.d);
  if(p.id==='hawkins'){decorate(b,p,box,post,node);continue}
  if(p.id&&customHall(b,p,box,post,node))continue;
  if(['benson','science','studio','westrow','bookstore'].includes(p.feature)){tourBuilding(b,p,box,post,node);continue}
  if(p.id==='benton')h=15;
  box(b,'#a4785e',0,h/2,0,w-.09,h,d-.09);
  for(let s of [-1,1]){
   side(b,0,s*d/2,w,h,s>0?0:PI,walls[t]);
   side(b,s*w/2,0,d,h,s*PI/2,walls[t]);
  }
  box(b,'#d4c2a5',0,h,0,w+.5,.6,d+.5);
  box(b,'#544f49',0,h+.32,0,w-.4,.24,d-.4);
  box(b,'#a9a397',0,h+.65,0,w*.26,1.6,d*.4);
  box(b,'#e3d4bb',0,.55,0,w+.27,1.1,d+.27);
  if(!['magnolia','memorial'].includes(p.id)){
   box(b,'#dac8ac',0,2.05,d/2,4,4.1,.7);
   box(b,'#2c383d',0,1.75,d/2+.36,3,3.5,.12);
  }
  if(p.id)decorate(b,{...p,h},box,post,node);
  if(p.feature)tourBuilding(b,p,box,post,node);
  if(!p.id&&!p.feature&&t===0)for(let s of [-1,1]){
    box(b,'#97604b',s*(w*.5-1),h,0,1.2,4.9,2);
    box(b,'#d5c5ab',s*(w*.5-1),h+2.5,0,1.5,.3,2.2);
  }
 }
 addSurroundings(g,background.filter(item=>retainedWing(item)&&item.key!=='alumni'&&item.num!=='261').map(cornerHeights),box,post,node);
 flatten(scene,g,glass);

}
import {cityTreeHeight} from './nashville.js';
function grounds(scene,quality,glass,device){
 const trees=[],bushes=[],g=new T.Group();
 let localSeed=745;
 const localPlant=list=>(x,z,h,habit)=>list.push({x,z,h,habit,seed:(localSeed=48271*localSeed%2147483647)/2147483647});
 plantGardens(localPlant(trees),localPlant(bushes));bushes.push(...galleryShrubs);
 for(const {x,y,z,w,h,d,a,color} of fieldProps)box(g,color,x,y,z,w,h,d).rotation.y=a;
 function tree(x,z,h,habit){
  if(fleet.some(p=>Math.hypot(x-p.x,z-p.z)<4.4))return;
  if(keepOpen(x,z)||priorityGrove(x,z))return;
  if(clearView(x,z)||paved(x,z)||nearBridge(x,z,5.8)||tourLane(x,z,3.23))return;
  if(collides(x,z,Math.max(2,h*.48+.42))||distanceFrom(x,z,walks)<2.35||distanceFrom(x,z,streets)<7||trees.some(t=>Math.hypot(t.x-x,t.z-z)<7))return;
  if(places.some(p=>Math.hypot(p.spawn[0]-x,p.spawn[1]-z)<6||Math.hypot(p.door[0]-x,p.door[1]-z)<6))return;
  if(places.some(p=>{
   if(abs(x-p.x)>135||abs(z-p.z)>135)return false;
   if((p.id==='stadium'||p.id==='hawkins')&&distanceToBuilding(p,x,z)<2)return true;
   const [u,v]=toLocal(p,x,z);
   return abs(u)<min(22,max(9,p.w*.365))&&v>0&&v<p.d/2+33
  }))return;
  trees.push({x,z,h,habit,seed:rand()});
 }
 const treeLimit=[930,1240,1470][quality];
 for(const [x,z,h,habit] of arboretum){
  if(trees.length>=treeLimit)break;
  tree(x,z,h,habit)
 }
 for(let i=trees.length-1;i>=0;i--){const t=trees[i];t.h=cityTreeHeight(t.x,t.z,t.h);if(t.h<2.1)trees.splice(i,1)}
 for(let t of trees)obstacles.push([t.x,t.z,.64,.64]);
 setTourTrees(trees);
 grove(scene,trees,bushes,device.foliage,quality===2);
 // Scatter small patches of fallen leaves below the canopy.
 const points=[],tints=[];
 for(const tree of trees){
  for(let k=0;k<(device.foliage===2?30:18);k++){
   const a=rand()*PI*2,d=rand()**.62*tree.h*.57,x=tree.x+cos(a)*d,z=tree.z+sin(a)*d;
   const h=.04+rand()*.084, col=color(['#dda336','#af6326','#b98942','#dbb65b','#ab5529'][floor(rand()*5)]);
   points.push(x-h,.025,z,x,.025,z+h,x+h,.045,z,x-h,.025,z,x+h,.045,z,x,.025,z-h*.55);
   for(let j=0;j<6;j++)tints.push(col.r,col.g,col.b)
  }
 }
 const fallenGeo=new T.BufferGeometry();
 fallenGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));fallenGeo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 fallenGeo.computeVertexNormals();
 const fallen=new T.Mesh(fallenGeo,new T.MeshLambertMaterial({vertexColors:true}));fallen.receiveShadow=true;scene.add(fallen);

 const iron='#283236',wood='#8d4e2a';
 const lamps=[];
 const lens=new T.MeshLambertMaterial({color:0xffefce});lens.name='path-lens';
 function lamp(x,z){
  lamps.push([x,z]);
  const base=nursingGrade(x,z);
  post(g,iron,x,base+1.95,z,.068,3.9);post(g,iron,x,base+.36,z,.14,.72);post(g,iron,x,base+.11,z,.22,.21);
  post(g,iron,x,base+3.69,z,.28,.16);post(g,lens,x,base+lensHeight,z,.24,.63);post(g,iron,x,base+4.38,z,.34,.11);
  node(g,new T.ConeGeometry(.35,.34,8),iron,x,base+4.58,z,1,1,1)
 }
 function bench(x,z,a){
  let b=group(g,x,z,a);b.position.y=nursingGrade(x,z);
  for(let j=0;j<4;j++)box(b,wood,0,.53,.15*j-.21,2.44,.09,.13);
  for(let j=0;j<3;j++)box(b,wood,0,.76+.14*j,-.28,2.44,.12,.065);
  for(let s of [-1,1]){
   box(b,iron,s*.94,.55,-.23,.095,1.1,.08);box(b,iron,s*.94,.24,.19,.09,.48,.09);
   box(b,iron,s*.94,.435,0,.09,.09,.58);
  }
 }
 const banner=new T.MeshLambertMaterial({map:canvas(128,256,(c,w,h)=>{
  c.fillStyle='#191d21';c.fillRect(0,0,w,h);c.strokeStyle='#efc982';c.lineWidth=7;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#efc982';c.textAlign='center';c.font='bold 113px Georgia';c.fillText('V',64,157);
  c.font='24px Georgia';c.fillText('✦',64,209);
 }),side:T.DoubleSide});
 streetFurniture(g,T,{box,post,node,group,canvas,lamp,bench});
 for(let line of walks){
  if(rand()>.25)continue;
  const s=rand()>.5?1:-1;
  for(let j=1;j<line.length;j++){
   let [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z),a=Math.atan2(u-x,v-z);
   for(let l=9;l<d-3;l+=24){
    const X=x+sin(a)*l+s*cos(a)*2.87,Z=z+cos(a)*l-s*sin(a)*2.87;
    if(tourLane(X,Z)||keepOpen(X,Z)||priorityGrove(X,Z)||nearBridge(X,Z,4.4)||clearView(X,Z)||paved(X,Z)||collides(X,Z,1)||distanceFrom(X,Z,walks)<2.4||distanceFrom(X,Z,streets)<8)continue;
    if(!clearLamp(X,Z,lamps)||trees.some(t=>hypot(t.x-X,t.z-Z)<3.2))continue;
    lamp(X,Z);
    if(rand()<.36){
      const q=group(g,X,Z,a);
      box(q,iron,s*.51,3.49,0,1.14,.05,.05);
      node(q,plane,banner,s*.571,2.57,0,.93,1.78,1)
    }
    if(rand()>.55){
     const x=X+sin(a)*4,z=Z+cos(a)*4;
     if(!keepOpen(x,z)&&!paved(x,z)&&!tourLane(x,z,3.53)&&!collides(x,z,1.25)&&!stairHeight(x,z))bench(x,z,a-s*PI/2);
    }
   }
  }
 }
 doorPanels(g,background,lots,{box,node,group,canvas});
 flatten(scene,g,glass);
 return {fallen,lamps};
}

function skyDome(scene){
 const clouds=canvas(1024,512,(c,w,h)=>{
  for(let i=0;i<145;i++){
   let u=rand()*w,v=h*.13+rand()*h*.31;
   for(let m=0;m<17;m++){
    const x=u+rand()*88,y=v+rand()*9,r=2+rand()*10;
    // Tile the cloud field continuously across the sky sphere.
    const u0=x%w;
    for(const cx of [u0,...(u0<1.5*r?[u0+w]:u0>w-1.5*r?[u0-w]:[])]){
     c.save();c.translate(cx,y);c.scale(1.45,.82);
     const grad=c.createRadialGradient(0,0,0,0,0,r);
     grad.addColorStop(0,'#ffffff54');grad.addColorStop(1,'#ffffff00');
     c.fillStyle=grad;c.fillRect(-r,-r,r*2,r*2);c.restore();
    }
   }
  }
 });
 let uniforms={clock:{value:0},cover:{value:0},stars:{value:0},mid:{value:color('#b7daf7')},clouds:{value:clouds},zenith:{value:color('#2478c8')},horizon:{value:color('#ffefd0')},light:{value:color('#fff6ec')},sunDir:{value:new T.Vector3(1,1,.7).normalize()}};
 let mat=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;varying vec2 uvv;void main(){dir=position;uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`varying vec3 dir;varying vec2 uvv;uniform vec3 zenith,horizon,mid,light,sunDir;
 uniform float clock,cover,stars;uniform sampler2D clouds;
 void main(){vec3 d=normalize(dir);float height=clamp(d.y,0.,1.);
 float ray=clamp(dot(sunDir,d),0.,1.);
 vec3 sky=mix(horizon,mid,smoothstep(-.04,.31,height));
 sky=mix(sky,zenith,smoothstep(.15,.93,height));
 vec2 uv=uvv+vec2(clock*(.00064+cover*.001),0.);
 float cloud;
 // Cloud sheets use different altitudes. Translation and wind both shift the lower bank faster.
 vec2 bankOffset=cameraPosition.xz*.000032;
 cloud=texture2D(clouds,uv+bankOffset).a;
 cloud+=(.16+.42*cover)*texture2D(clouds,uv*vec2(2.,.83)+vec2(.37+clock*.00043,.093)+bankOffset*2.4).a;
 if(stars>0.){
   vec2 cell=uvv*vec2(1030.,515.);
   float h=fract(sin(dot(floor(cell),vec2(51.34,23.78)))*35973.);
   float point=(1.-smoothstep(.0,.42,length(fract(cell)-.5)))*smoothstep(.984,1.,h);
   sky+=vec3(point*stars*smoothstep(.07,.26,height));
 }
 vec3 disc=mix(vec3(1.,.88,.59),vec3(.8,.91,1.),stars);
 float halo=pow(ray,20.)*.41+pow(ray,510.)*.55;
 sky+=disc*(1.-cover)*(halo*mix(1.,.09,stars)+smoothstep(.9993,.99981,ray));
 sky=mix(sky,light,min(.95,cloud*(.68+cover*.19))*smoothstep(.01,.16,height));
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`});
 let sky=new T.Mesh(new T.SphereGeometry(1260,45,22),mat);sky.renderOrder=-99;sky.frustumCulled=false;scene.add(sky);return {sky,uniforms};
}
export async function build(canvasEl,quality,gl,profile=null,progress=()=>new Promise(resolve=>setTimeout(resolve,0))){
 seed=1379;
 const count=obstacles.length,compact=compactRenderer(),device=renderBudget(quality,compact);
 const renderer=new T.WebGLRenderer({canvas:canvasEl,context:gl,antialias:false,alpha:false,powerPreference:'high-performance'});
 let shaderFailure=false;
 renderer.debug.onShaderError=(ctx,program,vertex,fragment)=>{shaderFailure=true;console.error('3D shader compilation failed',ctx.getProgramInfoLog(program),ctx.getShaderInfoLog(vertex),ctx.getShaderInfoLog(fragment))};
 renderer.shadowMap.enabled=quality>0;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.09,1800),glass=new Set();
 const {sky,uniforms}=skyDome(scene);
 const hdr=hdrSkyTexture(T);uniforms.hdrImage={value:hdr.texture};
 const sun=new T.DirectionalLight(0xffe4bb,2.18),hemi=new T.HemisphereLight(0xe6f5ff,0xffdfc3,1.62);
 let warmShadow=quality>0?shadowWarmup():null,shadowCooldown=0,shadowEnabledAt=-Infinity;
 sun.castShadow=false;sun.shadow.mapSize.setScalar(device.shadowSize);
 const scope=device.shadowScope;
 Object.assign(sun.shadow.camera,{left:-scope,right:scope,top:scope,bottom:-scope,near:1,far:425});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.056;sun.shadow.bias=-.00024;sun.shadow.radius=2.1;
 scene.add(hemi,sun,sun.target);
 const wear=scene.userData.masonryWear=weatheringMap(T);
 const power=scene.userData.lampPower={value:0};
 const land={meadow:{value:new T.Color()},wet:{value:0},frost:{value:0}};
 const rainUniforms={rainRoadMap:{value:null},rainOrigin:{value:new T.Vector2()},rainVisible:{value:0}};
 let roadFilm;
 const finish=groundLighting(T,background),portrait=portraitPass(T,renderer),cinema=cinematicPass(T,renderer),aquatic=planarPool(T,renderer,compact);
 const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
 const survey=siteMeshes(scene);
 const updateVerge=terrain(scene,device.terrain,land,rainUniforms,finish,device.terrainSize);await progress(64);
 const roofWinter={value:0};neighborhood(scene,glass,roofWinter);await progress(72);
 const updateCity=addNashville(T,scene,{jobs:device.streamJobs,sky:uniforms,rainUniforms,finish,wear}),updateControls=addRoadRender(T,scene,quality,{jobs:device.streamJobs});
 const updateAmbulance=ambulanceMesh(T,scene),updateCrew=crewRenderer(T,scene);
 const traffic=createTraffic(scene,T,quality);
 const parkedVehicles=createFleet(scene,T,{box,node,flatten});
 for(let p of places.slice(0,10)){
  const [w,d]=[[42,22],[50,25],[44,24],[32,20],[53,25],[53,26],[110,88],[68,40],[38,21],[44,23]][p.i];
  let model=p.id==='stadium'?stadium():p.i<4?landmark(p.id,w,d):secondary(p.id,w,d);
  if(p.id==='stadium'){
   model.scale.set(p.d/88,1,p.w/110);model.rotation.y=p.a-PI/2
  }else{
   model.scale.set(p.w/w,1,p.d/d);model.rotation.y=p.a
  }
  model.userData.lawnBase=lawnDatum(p.x,p.z);model.position.set(p.x,0,p.z);flatten(scene,model,glass);
  if(p.i%3===2)await progress(73+p.i)
 }
 const {fallen,lamps}=grounds(scene,quality,glass,device);await progress(86);
 const pathGlow=pathLights(T,scene,lamps,power),beams=lampMist(T,scene,lamps,power,compact);
 litWindows(scene,power,uniforms);
 const treated=new Set();
 for(const mesh of scene.children){
  const mat=mesh.material;
  if(!mat||treated.has(mat)||!(mat.name.startsWith('brick#')||mat.name==='facade'||mat.name==='campus-elevation'))continue;
  treated.add(mat);
  const compile=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey();
  const mask=mat.name.startsWith('brick#')?'1.0':'(1.-smoothstep(.0,.035,diffuseColor.b-diffuseColor.r))';
  mat.onBeforeCompile=(shader,renderer)=>{compile.call(mat,shader,renderer);shadeMasonry(shader,wear,mask)};
  mat.customProgramCacheKey=()=>cacheKey+'-masonry-wear';
 }
 const disposeLawn=installLawnProjection(T,scene);
 const animateWeather=precipitation(T,scene,quality),spray=tireSpray(T,scene,compact);
 const shade=scene.getObjectByName('Canopy shade');
 // Retain all nearby shadow casters, trim distant tree instances outside the view.
 const foliage=scene.children.filter(o=>o.userData.botany).map(o=>{
   o.frustumCulled=false;
   // Decorative sprays and small shrubs still render in full fidelity, but
   // need not be drawn again inside the shadow camera.
   if(o.userData.botany.part==='edges'||compact&&o.userData.botany.small)o.castShadow=false;
   const rgb=o.instanceColor.array.slice();
   return {o,mat:o.instanceMatrix.array.slice(),rgb,original:o.userData.botany.small?rgb.slice():null};
 });
 let lastX=1e4,lastZ=1e4,lastA=0,lastY=0;
 function trim(x,z,y,yaw){
   if(Math.hypot(x-lastX,z-lastZ)<3.4&&abs(Math.atan2(Math.sin(lastA-yaw),Math.cos(lastA-yaw)))<.15&&abs(lastY-y)<5)return;
   lastX=x;lastZ=z;lastA=yaw;lastY=y;
   const sy=sin(yaw),cy=cos(yaw);
   for(const {o,mat,rgb,skip} of foliage){
    if(!o.visible)continue;
    let count=0;
    for(let i=0;i<mat.length/16;i++){
     if(skip?.[i])continue;
     const dx=mat[16*i+12]-x,dz=mat[16*i+14]-z,tier=foliageTier(dx,dz,y,yaw,device.nearFoliage,sy,cy);
     if(tier<0||(o.userData.botany.tier>=0&&tier!==o.userData.botany.tier))continue;
     o.instanceMatrix.array.set(mat.subarray(i*16,i*16+16),count*16);
     o.instanceColor.array.set(rgb.subarray(i*3,i*3+3),count*3);
     count++
    }
    o.count=count;o.instanceColor.needsUpdate=o.instanceMatrix.needsUpdate=true;
   }
 }
 const blob=new T.MeshBasicMaterial({map:canvas(64,64,(c)=>{
   let r=c.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#1a1109b0');r.addColorStop(.55,'#140d094d');r.addColorStop(1,'#140c0900');c.fillStyle=r;c.fillRect(0,0,64,64)
 }),transparent:true,depthWrite:false});
 function actor(mode,i=0,relative=null){
   // The lawn projection lifts actor vertices on the GPU, while Three's CPU
   // frustum still sees the original bounding sphere. Keep explicitly visible
   // actors and their contact shadows submitted, including in close-up dialogue.
   // Crowd distance/view budgets below remain responsible for NPC visibility.
   const rider=makeRider(mode,i,i?relative:profile);rider.group.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true}});
   const shadow=new T.Mesh(plane,blob);shadow.frustumCulled=false;shadow.rotation.x=-PI/2;shadow.scale.set(mode==='busTour'?3.1:mode==='vandy'?2.84:mode==='cart'?3:1.45,mode==='busTour'?5.41:mode==='vandy'?5.23:mode==='walk'?1.1:mode==='skate'?1.52:2.9,1);
   scene.add(rider.group,shadow);return {...rider,shadow};
 }
 function shadowAt(plane,x,z,floor,face,lift){
   plane.position.set(x,floor+lift,z);
   let ax=0,az=0;
   if(floor>0){
    ax=(bridgeHeight(x+.08,z)-bridgeHeight(x-.08,z))/.16;
    az=(bridgeHeight(x,z+.08)-bridgeHeight(x,z-.08))/.16;
    if(abs(ax)>.33)ax=0;if(abs(az)>.33)az=0;
   }
   plane.rotation.set(-PI/2-Math.atan(az),-Math.atan(ax),-face,'XYZ');
 }
 // Fit the two shoes independently to the tread or to the sloping deck.
 // Never project the upper bridge onto a student in the underpass.
 function feet(actor,ground,face){
   if(actor.belowBridge||actor.y>.08)return null;
   const {x,z}=actor,c=cos(face),s=sin(face);
   return (u,v)=>{
     const a=x+c*u-s*v,b=z+s*u+c*v;
     const y=(bridgeHeight(a,b)||walkingTerrain(a,b))-ground;
     return y<-.36||y>.48?0:y;
   };
 }
 const sunShadow=walkingShadow(T,scene);
 const people=[],modes={walk:actor('walk')};
 function changePlayer(next){
   if(profile===next)return;
   profile=next;
   for(const mode of Object.keys(modes)){
    const old=modes[mode];
    old.group.removeFromParent();old.shadow.removeFromParent();
    old.group.traverse(mesh=>{if(mesh.name==='Visitor cart sign'){mesh.material.map.dispose();mesh.material.dispose()}mesh.skeleton?.dispose();if(mesh.geometry)mesh.geometry.dispose()});
    modes[mode]=actor(mode);
   }
 }
 const fillLight=new T.PointLight(0xffe1bd,0,8,1.6);
 scene.add(fillLight);
 let climate,ss=999,sz=999,lastShadow=-Infinity;
 const phaseTargets={};
 let transition=1,previousTime=0,viewX=0,viewZ=0;
 scene.fog=new T.FogExp2(0xe3f2fc,.00192);
 function switchClimate(season,weather,period,hour,t){
   const changeLeaves=!climate||climate.season!==season||climate.snow!==(weather==='snow');
   // Ease changes while walking. A new scene should already have the correct light on its first frame.
   transition=climate&&t>previousTime&&Math.hypot(ss-viewX,sz-viewZ)<30?0:1;
   previousTime=t;
   climate=skyConditions(season,weather,period,hour);
   const c=climate;
   if(changeLeaves){
     dressGrove(foliage,c);
     if(shade)shade.material.opacity=c.season==='winter'?.12:.32;
     fallen.visible=season==='fall'&&!c.snow;
     lastX=1e4;
   }
   const greens={spring:[.92,1.2,.86],summer:[.74,1.04,.77],fall:[1.23,1.,.8],winter:[1.12,.83,.86]};
   land.meadow.value.setRGB(...(greens[season]||greens.fall)).multiplyScalar(c.wet?.76:1);
   land.frost.value=+c.snow;roofWinter.value=c.snow?.71:c.season==='winter'&&!c.wet?.11:0;
   land.wet.value=+c.wet;
   skyVec.set(sin(c.az),c.alt,-cos(c.az)).normalize();
   uniforms.sunDir.value.copy(skyVec);
   hdr.update(c,skyVec);
   ss=1e4;
   const colors={zenith:c.sky[0],mid:c.sky[1],horizon:c.sky[2],light:c.cloud};
   for(const name in colors)phaseTargets[name]=color(colors[name]);
   phaseTargets.glass=color('#f6b264').multiplyScalar(c.lamps);
   phaseTargets.sun=color(c.sun);
   phaseTargets.hemi=color(c.ambient);
   phaseTargets.bounce=color(c.bounce);
 }
 function updateSky(s,t,day){
   viewX=s.x;viewZ=s.z;
   const {season='fall',weather='clear',period=day||'day',hour}=s.climate||{};
   if(!climate||climate.hour!==hour||climate.season!==season||climate.weather!==weather||climate.period!==period)
     switchClimate(season,weather,period,hour,t);
   const c=climate;
   if(transition<=1){
     const dt=Math.max(0,t-previousTime);
     transition+=dt;
     const k=transition>=.95?1:1-Math.exp(-dt*5.6);
     const blend=(a,b)=>a+(b-a)*k;
     for(const name of ['zenith','mid','horizon','light'])uniforms[name].value.lerp(phaseTargets[name],k);
     uniforms.stars.value=blend(uniforms.stars.value,+c.night);
     uniforms.cover.value=blend(uniforms.cover.value,c.cover);
     scene.fog.color.copy(uniforms.horizon.value);
     hemi.color.lerp(phaseTargets.hemi,k);
     hemi.groundColor.lerp(phaseTargets.bounce,k);
     hemi.intensity=blend(hemi.intensity,c.fill);
     sun.color.lerp(phaseTargets.sun,k);
     sun.intensity=blend(sun.intensity,c.key);
     power.value=blend(power.value,c.lamps);
     pathGlow.visible=power.value>.003;
     for(const m of glass)m.emissive.lerp(phaseTargets.glass,k);
     if(k===1)transition=2;
   }
   uniforms.clock.value=previousTime=t;
   scene.fog.density=c.haze*Math.max(.39,1-s.y/390);
   animateWeather(c,t);
 }
 const v=new T.Vector3(),skyVec=new T.Vector3();
 const resolution=adaptiveResolution(compact,quality===2?.68:compact?.78:.87),resolveOrbit=orbitResolver();
 let offset=null,viewportKey='',viewWidth=1,viewHeight=1;
 function resize(){
   const {width:w,height:h}=gameViewport(canvasEl),ratio=pixelRatio(w,h,devicePixelRatio,quality,resolution.scale,compact);
   const key=[w,h,ratio.toFixed(3)].join('|');if(key===viewportKey)return;viewportKey=key;viewWidth=w;viewHeight=h;
   offset=null;const aspect=w/h;
   camera.aspect=aspect;camera.fov=aspect<1?80:71;camera.updateProjectionMatrix();
   renderer.setDrawingBufferSize(w,h,ratio)
 }
 resize();
 const transitScene=createTransitScene(scene);
 const aircraftModel=aircraft();scene.add(aircraftModel.base);
 let entrance=null;
 function disposeEntrance(){
  if(!entrance)return;
  if(entrance.outdoor){entrance.outdoor.width=entrance.outdoor.height=1;entrance.outdoor.remove()}
  for(const [light,value] of entrance.lights)light.intensity=value;
  entrance.reader.dispose();entrance.door.dispose();entrance=null
 }
 // Capture only a view of this building's own surroundings. No external
 // texture, pre-rendered scene or global backdrop replaces the actual exit.
 function capture(){
  const layer=document.createElement('canvas');
  layer.width=canvasEl.width;layer.height=canvasEl.height;
  layer.getContext('2d').drawImage(canvasEl,0,0);return layer
 }
 function assertContext(){if(gl.isContextLost?.())throw Error('WebGL context lost');if(shaderFailure)throw Error('A 3D shader failed to compile')}
 function ready(){return !shaderFailure&&!gl.isContextLost?.()&&canvasEl.width>1&&canvasEl.height>1&&renderer.info.render.calls>0}
 function render(s,npcs,t,day,exterior=null){
  assertContext();
  if(s.liftRide?.cabin){
   const {scene:shaft,view}=s.liftRide.cabin;
   camera.clearViewOffset();offset='';camera.zoom=view.zoom;camera.updateProjectionMatrix();
   camera.position.set(view.x,view.y,view.z);camera.rotation.set(view.pitch,-view.yaw,0,'YXZ');
   renderer.render(shaft,camera);assertContext();
   return
  }
  const e=s.entry;
  if(!exterior&&entrance&&entrance.motion!==e)disposeEntrance();
  if(e?.local){
   if(!entrance){
    if(e.exit)e.room.setEntranceOpen(false);
    render({...s,entry:null},npcs,t,day);
    const outdoor=capture();
    if(e.exit)e.room.setEntranceOpen(true);
    const door=createThreshold(e.id,e.name,s.climate,e.exit,e),reader=reader3D();
    door.group.position.z=11.7;
    reader.group.position.set(e.reader.x,0,e.reader.z-.125);
    e.room.scene.add(door.group,reader.group);
    outdoor.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    canvasEl.after(outdoor);
    const lights=e.exit?e.room.scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity]):[];
    entrance={motion:e,door,reader,outdoor,lights}
   }
   if(entrance.outdoor){
    entrance.outdoor.style.opacity=1-e.blend;
    if(e.blend>=1&&!e.block){entrance.outdoor.width=entrance.outdoor.height=1;entrance.outdoor.remove();entrance.outdoor=null}
   }
   entrance.door.update(e.open);
   if(e.exit){
    const frame=exteriorFrame(s,e);
    const night=s.climate?.period==='night',dusk=s.climate?.period==='sunset';
    const outsideLight=1-(night?.64:dusk?.35:.13)*Math.min(1,Math.max(0,(e.actor.z-11.4)/2.2));
    for(const [light,value] of entrance.lights)light.intensity=value*outsideLight;
    // Render the live outside once. The second pass draws just the room,
    // swinging door and student; no saved screenshot or second set of lights.
    render(frame.state,s.outdoorCrowd||[],t,day,frame);
    if(frame.outside)return;
   }
   entrance.reader.lit.color.set(colors[e.light]);
   npcs=e.npcs;
   s={...s,...e.actor,room:e.room,mode:'walk',steer:0,face:e.actor.yaw,
     zoom:e.camera.zoom,pitch:e.camera.pitch,first:false,compare:false,meeting:null,waveUntil:0}
  }
  updateAmbulance(s.ambulance);updateCrew(s.crewPose,t,s.room?.scene||scene);
  s=cameraState(s);if(!s.room){survey.update(s.x,s.z);transitScene(s,t);parkedVehicles(s);traffic.tick(s,npcs,t)}
  // A narrated stop has its own absolute camera coordinates. Keep the
  // physical vehicle state where it parked until driving resumes.
  const shot=s.tourShot;
  if(shot)s={...s,...shot,first:true};
  const {x,y,z,yaw,mode,pitch}=s;
  const now=performance.now();
  if(!exterior&&resolution.sample(now))resize();
  if(s.avatar)changePlayer(s.avatar);
  const chat=s.meeting, lens=chat?meetingLens(chat,viewWidth,viewHeight):null;
  const ride=tourLens(s,viewWidth,viewHeight);
  const shift=s.incident?.shift??(lens?.5-lens.centerX/viewWidth:ride?.x??(s.compare&&viewWidth>viewHeight?.176:0));
  const vertical=lens?.5-lens.centerY/viewHeight:ride?.y??0,offsetKey=shift+'|'+vertical;
  if(offsetKey!==offset){
   offset=offsetKey;
   if(shift||vertical)camera.setViewOffset(viewWidth,viewHeight,viewWidth*shift,viewHeight*vertical,viewWidth,viewHeight);
   else camera.clearViewOffset();
  }
  const zoom=s.boardCamera?.zoom??(lens?lens.focal*2*Math.tan(camera.fov*Math.PI/360)/viewHeight:(s.zoom||1)*(ride?.zoom??(shift?.895:1)));
  if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
  const stage=s.room?.scene||scene,clothes=s.room?{...s.climate,weather:'clear'}:s.climate;
  if(!s.room)updateSky(s,t,day);
  if(fillLight.parent!==stage)stage.add(fillLight);
  if(!s.room&&(Math.hypot(x-ss,z-sz)>8||sun.castShadow&&now-lastShadow>device.shadowInterval*2)&&(!sun.castShadow||now-lastShadow>=device.shadowInterval)){
   lastShadow=now;
   ss=x;sz=z;sun.target.position.set(x,0,z);sun.position.copy(skyVec).multiplyScalar(198).add(sun.target.position);if(sun.castShadow)renderer.shadowMap.needsUpdate=true
  }
  const visitor=mode==='vandy',cart=visitor||mode==='cart';
  const vehicle=s.tourVehicle==='busTour'?'busTour':mode;
  const parked=!visitor&&!s.room&&(s.tourParked||s.gateCart);
  const parkMode=parked&&(parked.tourVehicle==='busTour'?'busTour':'vandy');
  if(['walk','cart','bike','scooter','skate','vandy','busTour'].includes(vehicle)&&!modes[vehicle])modes[vehicle]=actor(vehicle);
  if(parkMode&&!modes[parkMode])modes[parkMode]=actor(parkMode);
  const height=s.first?(cart?1.47:1.69):(cart?2.65:1.8);
  const cameraFloor=s.room?0:floorOf(s)+(s.y||0);
  const blocked=(a,b,eye=-Infinity)=>s.room?!s.room.clear(a,b,.16):collides(a,b,.16,cameraFloor+eye);
  const orbit=galleryCamera(s,blocked) || (isPlayerOrbit(s)?resolveOrbit(s,blocked):null);
  let back=orbit?.back??(visitor&&!s.first?7.15:followDistance(s));
  if(!orbit&&!s.first)for(let b=.32;b<back;b+=.22)if(blocked(x-sin(yaw)*b,z+cos(yaw)*b)){back=max(.05,b-.34);break}
  const floor=s.room?0:floorOf(s);
  const cy=orbit?floor+y+orbit.target+orbit.lift+(s.room?0:lawnDatum(x,z)-lawnDatum(orbit.x,orbit.z)):shot?y:(s.drone||s.onBus?0:eyeFloor(s,floor))+y+height+max(0,-sin(pitch)*back);
  camera.position.set(orbit?.x??x-sin(yaw)*back,cy,orbit?.z??z+cos(yaw)*back);
  camera.rotation.set(orbit?.pitch??pitch,-(orbit?.yaw??yaw),0,'YXZ');
  if(s.boardCamera){
   const c=s.boardCamera;
   camera.position.set(c.x,c.y,c.z);
   camera.rotation.set(c.pitch,-c.yaw,0,'YXZ')
  }
  if(visitor&&s.first&&!shot){
   camera.position.x+=sin(s.face)*1.08-.317*cos(s.face);
   camera.position.z-=cos(s.face)*1.08+.317*sin(s.face)
  }
  if(e?.local||exterior){
   const c=(exterior||e).camera;
   camera.position.set(c.x,c.y,c.z);
   camera.rotation.set(c.pitch,-c.yaw,0,'YXZ')
  }
  if(chat){
    camera.position.set(chat.x,floor+chat.head,chat.z);
    camera.rotation.set(chat.pitch,-chat.yaw,0,'YXZ');
  }
  if(!s.room)camera.position.y+=lawnDatum(camera.position.x,camera.position.z);
  if(!s.room&&!exterior){
   trim(camera.position.x,camera.position.z,camera.position.y,-camera.rotation.y);
   const left=updateCity(camera.position,climate);
   updateControls(camera.position,t,['night','sunset'].includes(s.climate?.period));
   // The directional map is an optional high-quality enhancement after
   // input becomes responsive; cheap contact shadows are visible first.
   if(warmShadow&&sun.castShadow&&resolution.scale<=.56&&now-shadowEnabledAt>1800){
    // Preserve high-resolution models/texture and contact shadows if real-time
    // shadow rendering turns out to exceed the current graphics budget.
    sun.castShadow=false;renderer.shadowMap.needsUpdate=false;shadowCooldown=now+12000;warmShadow=shadowWarmup();
    if(shade)shade.visible=true
   }
   if(warmShadow&&!sun.castShadow&&warmShadow(now)&&left===0&&resolution.scale>=.86&&now>=shadowCooldown){
    sun.castShadow=true;shadowEnabledAt=now;renderer.shadowMap.needsUpdate=true;
    ss=x;sz=z;lastShadow=now;
    if(shade)shade.visible=false
   }
  }
  rainUniforms.rainVisible.value=0;
  if(climate.wet&&!s.room&&!e&&!exterior){
   if(!roadFilm){
    roadFilm=rainField(compact?256:384);
    const tex=new T.CanvasTexture(roadFilm.canvas);
    tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
    rainUniforms.rainRoadMap.value=tex;
   }
   const eye=camera.position;
   if(roadFilm.update(eye.x,eye.y,eye.z,t,climate)){
    rainUniforms.rainRoadMap.value.needsUpdate=true;
    rainUniforms.rainOrigin.value.set(roadFilm.x,roadFilm.z);
   }
   rainUniforms.rainVisible.value=Number(roadFilm.active);
  }
  updateVerge(camera.position,!s.room);
  sky.position.copy(camera.position);
  fillLight.position.copy(camera.position);fillLight.position.y+=1.2;
  fillLight.intensity=chat?(s.climate?.period==='night'?9:6):s.onBus&&!s.onBus.exterior?2.5:s.first?0:3;
  const speaking=chat&&performance.now()<chat.until;
  const amplitude=speaking?mouth():undefined,talkingTime=performance.now()*.001;
  for(let [m,p] of Object.entries(modes)){
   if(m===parkMode){
    const c=parked;
    p.group.visible=p.shadow.visible=true;
    if(p.group.parent!==scene)scene.add(p.group,p.shadow);
    p.group.position.set(c.x,0,c.z);p.group.rotation.y=-c.face;
    p.update(t,0,0,clothes,c.boarding?c:{familySize:vacantCart});
    shadowAt(p.shadow,c.x,c.z,0,c.face,.065);continue
   }
   const visible=(chat||e?.local)?m==='walk':vehicle===m&&!s.boardSeated&&(s.boardCamera||!!orbit||!s.first&&back>=(visitor?2.09:1.15));
   p.group.visible=p.shadow.visible=visible;
   const face=chat?.facing??s.face;
   if(visible){
    if(p.group.parent!==stage)stage.add(p.group,p.shadow);
    p.group.position.set(x,floor+(chat||m==='skate'?0:y),z);p.group.rotation.y=-face;
    p.group.userData.feet=m==='walk'&&!s.room?feet(s,floor,face):null;
    p.update(chat?talkingTime:t,chat?0:s.speed,chat?0:s.steer,clothes,{boarding:!!s.boardCamera,fall:s.incident?.fall,talking:speaking&&chat.me,waving:!chat&&s.waveUntil>t,conversation:!!chat,viseme:speaking&&chat.me?amplitude:undefined,gaze:chat?chat.facing-chat.bearing:0,skateFinish:s.skateFinish,skatePhase:s.skatePhase??0,rentalColor:s.rentalColor,familySize:s.familySize,familyRoles:s.familyRoles,reverse:s.reverse},e||s.busTap);
    shadowAt(p.shadow,x,z,e?.exit?y:floor,face,.065);
   }
  }
  sunShadow.update(modes.walk,modes.walk.group.visible&&!s.room&&!e&&!s.belowBridge&&floor<.08,
    skyVec,climate,now,floor);
  for(const actor of people)if(actor)actor.group.visible=actor.shadow.visible=false;
  let createdGuests=0;
  for(const p of npcs){
   const focused=chat?.person===p;
   if(p.family&&hypot(camera.position.x-p.x,camera.position.z-p.z)<.71)continue;
   if(!focused&&(hypot(p.x-x,p.z-z)>110||(chat&&hypot(p.x-chat.midX,p.z-chat.midZ)<5)))continue;
   if(!focused&&!p.host&&!p.family&&!p.reader&&!p.partner&&!p.departing&&!p.online&&!visibleActor(
    p.x-camera.position.x,p.z-camera.position.z,-camera.rotation.y,compact))continue;
   const i=p.online?40+p.slot:p.variant-1;
   const relative=p.familyLook,activity=p.family&&p.mode==='bike'?'bike':'walk';
   // These four slots are stable, but a visitor can change companions mid-tour.
   const old=people[i];
   if(old&&(old.activity!==activity||old.group.userData.familyRole!==relative?.role||old.group.userData.familySkin!==relative?.skin)){
    releaseGuest(old.group);old.shadow.removeFromParent();people[i]=null
   }
   if(!people[i]&&!focused&&!p.host&&!p.family&&!p.reader&&!p.partner&&
      Math.hypot(p.x-x,p.z-z)>12&&createdGuests>=device.streamJobs)continue;
   if(!people[i])createdGuests++;
   const obj=people[i]??(people[i]=actor(activity,p.variant,relative));
   obj.activity=activity;
   if(obj.group.parent!==stage)stage.add(obj.group,obj.shadow);
   obj.group.visible=obj.shadow.visible=true;
   const ground=s.room?0:floorOf(p);
   obj.group.position.set(p.x,ground+(p.boardY||0),p.z);
   obj.group.rotation.y=-(focused?chat.other:p.yaw);
   obj.group.userData.feet=s.room?null:feet(p,ground,focused?chat.other:p.yaw);
   obj.update(focused?talkingTime:t,focused?0:p.speed,p.steer||0,clothes,focused?{talking:speaking&&!chat.me,conversation:true,viseme:speaking&&!chat.me?amplitude:undefined,gaze:chat.other-chat.bearing-Math.PI}:p);
   shadowAt(obj.shadow,p.x,p.z,ground,p.yaw,.046);
  }
  aircraftModel.update(s.drone,t,camera);
  beams(camera.position,climate,!s.room);
  aquatic.update(s.room?stage:null,camera,t,quality===2&&!compact&&resolution.scale>=.86&&!e&&!exterior);
  spray(s,climate,t,s.room?0:floorOf(s)+lawnDatum(s.x,s.z));
  if(e?.exit){
   const background=stage.background,auto=renderer.autoClear;
   try{
    stage.background=null;renderer.autoClear=false;renderer.clearDepth();
    renderer.render(stage,camera);
   }finally{renderer.autoClear=auto;stage.background=background}
  }else {
   const focus=subjectDistance(s,orbit);
   const cinemaSettings=cinematicSettings({quality,compact,scale:resolution.scale,wet:climate?.wet,night:climate?.night,speed:s.speed,mode:s.mode,room:!!s.room,reduced:reducedMotion,transition:!!e||!!exterior});
   if(focus)portrait.render(stage,camera,focus);
   else if(cinemaSettings.enabled)cinema.render(stage,camera,cinemaSettings,rainUniforms);
   else renderer.render(stage,camera);
  }
  assertContext()
 }
 function project(x,y,z){
   v.set(x,y+lawnDatum(x,z)+(bridgeHeight(x,z)||walkingTerrain(x,z)),z).project(camera);
   if(v.z>1||v.z< -1)return null;
   return {x:(v.x+1)*viewWidth/2,y:(1-v.y)*viewHeight/2};
 }
 function dispose(){
  survey.dispose();portrait.dispose();cinema.dispose();aquatic.dispose();wear.dispose();hdr.dispose();finish.dispose();disposeLawn();disposeEntrance();syncFleet(false);obstacles.splice(count);
  const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();
  try{
   scene.traverse(o=>{if(o.skeleton)skeletons.add(o.skeleton);if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[])){materials.add(m);if(m.map)textures.add(m.map)}});
   for(const sk of skeletons)sk.dispose();for(const g of geometries)g.dispose();for(const tex of textures)tex.dispose();for(const m of materials)m.dispose();
   rainUniforms.rainRoadMap.value?.dispose();uniforms.clouds.value.dispose();sun.shadow.dispose();
  }finally{renderer.dispose();canvasEl.onwebglcontextlost=null;renderer.forceContextLoss()}
 }
 function releaseRoom(){
  disposeEntrance();
  for(const p of [...Object.values(modes),...people])if(p&&p.group.parent!==scene)scene.add(p.group,p.shadow);
  if(fillLight.parent!==scene)scene.add(fillLight);
 }
 return {resize,render,ready,project,dispose,releaseRoom,renderCity:(scene,camera)=>{assertContext();renderer.render(scene,camera);assertContext()}};
}
