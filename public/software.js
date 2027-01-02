import {weatheringTile,wearWidth,wearHeight} from './masonryWeathering.js';
import {cityTreeHeight} from './nashville.js';
import {overPixel} from './pixelBlend.js';
import {lensHeight} from './pathLamp.js';
import {siteCanvas} from './siteRendering.js';
import {createPracticeCast} from './practiceCast.js';
import {crewCanvas} from './rescueTeam.js';
import {galleryShrubs} from './colonnadePlanting.js';
import {subjectDistance} from './portraitLens.js';
import {galleryCamera} from './galleryCamera.js';
import {rainField,drawRainRoad} from './rainReflections.js';
import {gameViewport} from './viewport.js';
import {isPlayerOrbit,orbitResolver} from './playerCamera.js';
import {pixelRatio} from './renderResolution.js';
import {enqueueFurniture,drawRoadFixture} from './roadRender.js';
import {retainedWing} from './nashville.js';
import {cityLite} from './nashvilleLite.js';
import {photographedFront,facingStyle} from './streetFronts.js';
import {facadeLevels} from './buildingLevels.js';
import {admissionsSign,oldGymLamps} from './oldGymCourt.js';
import {architecturalY,wingDatum,lawnDatum} from './lawnRelief.js';
import {magnoliaBaseFaces} from './magnoliaBank.js';
import {nursingBanks,lawnBaseFaces,nursingGrade,onCourtyardPath} from './nursingWalk.js';
import {magnoliaWings,hasMagnoliaFacing} from './magnoliaExterior.js';
import {facade} from './exteriorMaterials.js';
import {arboretum} from './arboretum.js';
import {aerialImage,cityAerialImage,cityImageBounds} from './campusOrtho.js';
import {safeWings} from './roofGenerator.js';
import {measuredWings} from './surveyRoofs.js';
import {surveyGround} from './surveyGround.js';
import {ambulanceFaces} from './ambulanceModel.js';
import {deckId,decks} from './skate.js';
import {liveShoe} from './gearArt.js';
import {paintLite,shortSleeve,sleeveless} from './avatarArt.js';
import {liteVerge} from './walkFinish.js';
import {hankBays} from "./hankFrame.js";
import {liteTraffic,drawTraffic} from './trafficLite.js';
import {libraryFrame,libraryEntries,libraryRails} from './libraryFrame.js';
import {worksLite} from './worksLite.js';
import {streetDoor,clearLamp} from './frontage.js';
import {roomName} from './doors.js';
import {setTourTrees} from './visitFraming.js';
import {tourLane,tourLens} from './tourDrive.js';
import {recLite} from './recLite.js';
import {kirklandLite} from './kirklandSteps.js';
import {terraceLite} from './sarratt.js';
import {paintCart} from './tourCart.js';
import {fieldBanks,recGrade} from './recGrade.js';
import {groundPolygons,keepOpen,groundsFaces} from './grounds21.js';
import {exteriorFrame} from './entryMotion.js';
import {liteEntry,bakeCabin} from './liteEntry.js';
import {liteTransit,liteWindow,cameraState} from './transitScene.js';
import {flights,recess,terrainWalls,stairHeight,walkingTerrain,eyeFloor} from './terrain.js';
import {fleet,syncFleet,vehicleFaces} from './rentals.js';
import {alumniLite} from './alumniLite.js';
import {corridorWings} from './hyphens.js';
import {schoolFaces} from './schoolFacades.js';
import {cornerHeights} from './medicalCorner.js';
import {brickMaterial,grilleMaterial} from './godchauxPassage.js';
import {bridgeFaces,nearBridge,bridgeHeight,floorOf} from './bridge.js';
import {skinColors,hairColors,resolveWear,classmateLook,defaultLook} from './looks.js';
import {meetingLens,followDistance} from './meeting.js';
// Canvas fallback for machines without WebGL2. Geometry uses the same coordinates
// and collisions as the main world. Only leaves and moving people are sprites.
import {places,lots,obstacles,edges,collides,campusBounds as bounds,localToWorld,toLocal,distanceToBuilding} from './geography.js';
import {stripes as crosswalks,intersection,lanePaint,gardenBeds} from './pavements.js';
import {plantGardens,priorityGrove,approachLamps} from './streetscape.js';
import {buildings,background,pave,roads} from './campusData.js';
import {skyConditions,drawPrecipitation} from './atmosphere.js';
import {clearView} from './tourRoute.js';

const {sin,cos,hypot,PI,abs,max,min} = Math, tau = PI*2;
const resolveOrbit=orbitResolver();
const palettes = [
 ['#722d28','#ba4530','#e86735','#ffa45d'],
 ['#884525','#ce7425','#eda835','#ffdb70'],
 ['#324830','#52703b','#879a44','#bac85b'],
 ['#3c5031','#687b31','#9eab41','#ecd35e'],
 ['#633c26','#b65c1e','#ef8622','#ffc24e'],
 ['#213e34','#365837','#567836','#9aa84b']
];
function foliage(palette,r) {
 const image=document.createElement('canvas');
 image.width=384;image.height=440;
 const g=image.getContext('2d');
 function oval(x,y,w,h,c,tilt=0) {
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,tilt,0,tau);g.fill();
 }
 function limb(x,y,u,v,w) {
   g.lineWidth=w;g.strokeStyle='#483432';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
   g.lineWidth=w*.3;g.strokeStyle='#896044';g.moveTo(x+w*.26,y);g.lineTo(u+w*.26,v);g.stroke();
 }
 const groups=[];
 for(let i=0;i<23;i++) {
   const a=tau*i/23, radius=i%2 ? 103+13*r():65*r();
   const x=192+cos(a)*radius,y=171+sin(a)*radius*.9;
   const b=321-r()*39;
   limb(192,b,(x+192)*.5,y+67,5+r()*5);
   limb((x+192)*.5,y+67,x,y,3);
   groups.push({x,y,size:42+r()*27});
 }
 limb(192,435,192,311,20);limb(192,314,189,140,13);
 for(let i=-2;i<3;i++)limb(192,387,192+10*i,431,5);
 if(!palette){
   for(const {x,y} of groups){
     for(const k of [-1,1]){
       const u=x+k*(12+r()*27),v=y-20-r()*15;
       limb(x,y,u,v,2.37);
       limb(u,v,u+k*17,v-18,1.5);limb(u,v,u-k*12,v-16,1.1);
     }
   }
   return image;
 }
 for(const a of groups)oval(a.x,a.y,a.size,a.size,palette[0]);
 groups.sort((a,b)=>b.y-a.y);
 for(const {x,y,size} of groups) {
   for(let i=0;i<100;i++) {
    const a=r()*tau, rad=Math.sqrt(r())*size, u=cos(a)*rad, v=sin(a)*rad;
    const b=min(3,max(0,Math.floor(1.4-v/size+u/size*.3+(.5-y/310)*2+r()*.8)));
    oval(x+u,y+v,8+r()*7,5+r()*7,palette[b],a);
   }
   for(let i=0;i<260;i++){
    const a=r()*tau,rad=Math.sqrt(r())*(size+13);
    oval(x+cos(a)*rad,y+sin(a)*rad,2+r()*3,1+r()*2,
      palette[min(3,max(0,Math.floor(1.55+r()*1.6-sin(a)-y/260)))],r()*PI);
   }
 }
 return image;
}
export function software(canvas,quality=1,mobileRescue=false) {
 const g=canvas.getContext('2d',{alpha:false});
 let roadFilm,blurLayer;
 function softenBackground(){
   blurLayer??=document.createElement('canvas');
   const bw=Math.max(1,Math.round(w*.24)),bh=Math.max(1,Math.round(h*.24));
   if(blurLayer.width!==bw||blurLayer.height!==bh){blurLayer.width=bw;blurLayer.height=bh}
   blurLayer.getContext('2d').drawImage(canvas,0,0,bw,bh);
   g.save();g.globalAlpha=1;g.imageSmoothingEnabled=true;g.drawImage(blurLayer,0,0,w,h);g.restore();
 }
 let w,h,f,s,co,sp,cp,X,Y,Z,night,dusk,now,centerX,centerY,climate,canopy;
 const resize=()=>{
   const size=gameViewport(canvas);w=size.width;h=size.height;
   const scale=pixelRatio(w,h,window.devicePixelRatio,quality,1,mobileRescue);
   const cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
   if(canvas.width!==cw)canvas.width=cw;if(canvas.height!==ch)canvas.height=ch;
   g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   f=h/(2*Math.tan((w<h?80:71)*PI/360));
 };
 resize();
 let outdoorLawn=false;
 function project(x,y,z) {
   if(outdoorLawn)y+=lawnDatum(x,z);
   const dx=x-X,dz=z-Z,d=dx*s-dz*co,dy=y-Y;
   const t=d*cp+dy*sp;
   return t<.09 ? null : {depth:t,x:centerX+(dx*co+dz*s)*f/t,y:centerY-(dy*cp-d*sp)*f/t};
 }
 // Clip against the camera near plane before rasterizing the projected polygon.
 const U=[],V=[],D=[];
 function trace(pts,hole=false) {
   const n=pts.length;
   let inside=0,flags=15;
   for(let i=0;i<n;i++){
     const p=pts[i],x=p[0]-X,y=p[1]-Y+(outdoorLawn?lawnDatum(p[0],p[2]):0),z=p[2]-Z,d=x*s-z*co;
     U[i]=(x*co+z*s)*f;V[i]=(d*sp-y*cp)*f;D[i]=d*cp+y*sp;
     if(D[i]>.11)inside++;
     const a=centerX*D[i],b=centerY*D[i];
     flags&=(U[i]<-a?1:0)|(U[i]>(w-centerX)*D[i]?2:0)|(V[i]<-b?4:0)|(V[i]>(h-centerY)*D[i]?8:0);
   }
   if(!inside||flags)return;
   if(!hole)g.beginPath();
   let start=hole;
   for(let i=0,j=n-1;i<n;j=i++) {
     if((D[i]>.11)!==(D[j]>.11)) {
       const q=(.11-D[j])/(D[i]-D[j]);
       const x=centerX+(U[j]+(U[i]-U[j])*q)/.11,y=centerY+(V[j]+(V[i]-V[j])*q)/.11;
       if(start){g.moveTo(x,y);start=false}else g.lineTo(x,y);
     }
     if(D[i]>.11){
       const x=centerX+U[i]/D[i],y=centerY+V[i]/D[i];
       if(start){g.moveTo(x,y);start=false}else g.lineTo(x,y);
     }
   }
   return true;
 }
 function polygon(pts,color,holes) {
   if(!trace(pts))return false;
   g.fillStyle=color;
   if(holes?.length){
     for(const ring of holes)trace(ring,true);
     g.fill('evenodd');
   }else g.fill();
   return true;
 }
 let seed=58;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const images=palettes.map(p=>foliage(p,r));
 const seasons={fall:images};
 function seasonImages(season){
   if(seasons[season])return seasons[season];
   let seed=2239;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   if(season==='winter'){
     const tree=foliage(null,rand);
     return seasons[season]=[tree,tree,tree,tree,tree,images[5]];
   }
   const greens=[['#244937','#3b7034','#649035','#98be50'],['#344f30','#51883b','#7dac41','#b9d25b'],
     ['#274938','#477832','#679139','#9fa944'],palettes[2],['#353c29','#477237','#82a843','#b0c65f'],palettes[5]];
   if(season==='spring'){
     greens[0]=['#8a5569','#be818f','#eeacbf','#ffd5d9'];
     greens[3]=['#5c7735','#83a33e','#b6c852','#e2d985'];
     greens[4]=['#9b7275','#d59793','#f4bfc2','#ffe3db'];
   }
   return seasons[season]=greens.map(p=>foliage(p,rand));
 }

 const updateVerge=liteVerge(g,quality,project);
 const drawCity=cityLite(mobileRescue?155:380),drawSite=siteCanvas();
 const surfaces=[],objects=[],clouds=[],stars=[],span=bridgeFaces().concat(schoolFaces());
 // Shared architecture also contains public art well beyond the crossing.
 // Index stationary faces once so distant pieces cost no draw calls.
 const detailCells=new Map(),cellWidth=64;
 for(const face of span){
  const k=Math.floor(face.x/cellWidth)+','+Math.floor(face.z/cellWidth);
  if(!detailCells.has(k))detailCells.set(k,[]);
  detailCells.get(k).push(face);
 }

 function flat(pts,c,range=500,holes) {
   // Include the whole segment in culling, even on long avenues.
   let x=0,z=0,r=0;
   for(const p of pts){x+=p[0];z+=p[2]}
   x/=pts.length;z/=pts.length;
   for(const p of pts)r=max(r,(p[0]-x)**2+(p[2]-z)**2);
   surfaces.push({pts,c,holes,range2:(range+Math.sqrt(r))**2,x,z,radius:Math.sqrt(r)});
 }
 function ground(p,u,v) {
   const [x,z]=localToWorld(p,u,v);
   return [x,0,z];
 }
 function shade(x,z,radius) {
   flat(Array.from({length:12},(_,i)=>[x+cos(i*tau/12)*radius,0,z+sin(i*tau/12)*radius*.68]),'#243b3652',136);
 }
 const [xmin,xmax,zmin,zmax]=bounds;
 // A temporary two-metre grid keeps trees, lights and shrubs off mapped paths
 // without testing each candidate against thousands of surveyed segments.
 const mask=document.createElement('canvas');
 mask.width=Math.ceil((xmax-xmin)/2);mask.height=Math.ceil((zmax-zmin)/2);
 const ctx=mask.getContext('2d',{willReadFrequently:true});
 ctx.setTransform(.5,0,0,.5,-xmin*.5,-zmin*.5);
 ctx.lineWidth=1.2;ctx.lineJoin='round';
 const lift=y=>ring=>ring.map(([x,z])=>[x,y,z]);
 magnoliaBaseFaces(quad=>flat(quad,'#73894f',220));
 lawnBaseFaces(quad=>flat(quad,'#73894f',240));
 for(const [color,rings] of surveyGround){const [r,...holes]=rings.map(lift(.008));flat(r,color,130,holes)}
 const colors={athletic:'#548454',parking:'#8c8983',drive:'#857e74',street:'#64666a',sidewalk:'#d9c9af',brick:'#b7795c'};
 for(const [kind,c] of Object.entries(colors)){
  if(kind==='parking'){
   fieldBanks((ring,color)=>flat(ring,color,380));
   const lawn=ring=>ring.map(([x,z])=>[x,recGrade(x,z),z]);
   groundPolygons((r,color,hole)=>flat(lawn(r),color,380,hole?[lawn(hole)]:undefined));
  }
  for(const rings of pave[kind]){
   const [outer,...holes]=rings.map(lift(0));
   flat(outer,c,360,holes);
   ctx.beginPath();
   for(const ring of rings){
     ctx.moveTo(...ring[0]);
     for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);
     ctx.closePath();
   }
   ctx.fill('evenodd');ctx.stroke();
  }
 }
 let grid=ctx.getImageData(0,0,mask.width,mask.height).data;
 const paved=(x,z)=>grid[4*(Math.floor((z-zmin)*.5)*mask.width+Math.floor((x-xmin)*.5))+3]>80;
 // Lane dashes follow the road centreline. Each crosswalk polyline can
 // include several legs around one intersection, including the Old Gym gate.
 function markings(line,crossing){
   const step=crossing?1.05:8,span=crossing?1.49:.08,dash=crossing?.43:2.8;
   let at=0;
   for(let i=1;i<line.length;i++){
     const [x,z]=line[i-1],[a,b]=line[i],len=hypot(a-x,b-z);
     if(!len)continue;
     const u=(a-x)/len,v=(b-z)/len;
     const P=(m,k)=>[x+u*m+v*k,0,z+v*m-u*k];
     for(;at+dash<len;at+=step){
       if((crossing||!intersection(x+u*at,z+v*at))&&paved(x+u*at,z+v*at))flat([P(at,-span),P(at,span),P(at+dash,span),P(at+dash,-span)],crossing?'#eee7d3':'#e1bc61',95);
     }
     at=max(0,at-len);
   }
 }
 for(const road of roads)if(/^(West End Ave|21st Ave S|Natchez Trace|Blakemore Ave|31st Ave S|Wedgewood Ave)$/.test(road.name))markings(road.points,false);
 for(const line of crosswalks)markings(line,true);
 const bankFace=pts=>{
  const x=pts.reduce((s,p)=>s+p[0],0)/4,z=pts.reduce((s,p)=>s+p[2],0)/4;
  flat(pts,paved(x,z)||onCourtyardPath(x,z)?'#c4b5a3':'#71874d',170);
 };
 nursingBanks(bankFace);
 const addPavement=(p,c)=>flat(p.map(([x,z])=>[x,.006,z]),c,115);
 lanePaint(addPavement);gardenBeds(addPavement);
 const stone='#e4ceac',cream='#fff0ce',trim='#b29c81',pane='#2f414b';
 const isField=p=>p.id==='stadium'||p.id==='hawkins';
 const fields=places.filter(isField);
 function football(p) {
   // Stadium axes follow the long side of its footprint. The entrance faces +X on this grid.
   const grid={...p,a:p.a-PI/2};
   const P=(u,v)=>ground(grid,u*p.d/88,v*p.w/110);
   const strip=(u,v,w,d,c)=>flat([P(u-w,v-d),P(u+w,v-d),P(u+w,v+d),P(u-w,v+d)],c);
   strip(0,0,28,41,'#477849');
   for(let i=-5;i<5;i++)strip(0,(i+.5)*6.5,18,3.25,i%2?'#428552':'#478c56');
   for(const sign of [-1,1]){
     strip(0,sign*35.75,18,3.25,'#19222c');
     strip(0,sign*38.9,18,.14,'#fffbe0');
     strip(sign*18,0,.14,39,'#fffbe0');
     strip(0,sign*38.28,16,.11,'#dfbb69');
     strip(0,sign*33.1,16,.11,'#dfbb69');
   }
   for(let j=-10;j<=10;j++)strip(0,j*3.25,18,.085,'#fffbe0');
   for(const sign of [-1,1]){
     for(const [k,c] of [[1,'#f7e9bd'],[.89,'#202634'],[.64,'#d5a859']]){
       flat([[4,0],[-4,sign*3.85],[-4,sign*1.5],[.7,0]].map(([u,v])=>P(k*u,k*v)),c);
     }
   }
 }
 function baseball(p) {
   // Share the diamond layout with the WebGL field. Home plate is nearest the entrance.
   const W=p.modelW||p.w,D=p.modelD||p.d;
   const P=(u,v)=>ground(p,u*p.w/W,v*p.d/D);
   const patch=(points,color)=>flat(points.map(([u,v])=>P(u,v)),color);
   const mound=(u,v,r,color)=>patch(Array.from({length:20},(_,i)=>[u+r*cos(i*tau/20),v+r*sin(i*tau/20)]),color);
   const arc=Array.from({length:41},(_,i)=>{
     const a=(i-20)*PI/80,r=49*Math.SQRT2+3.4*cos(2*a);
     return [r*sin(a),30-r*cos(a)];
   });
   const fan=(k,c)=>patch([[0,30],...arc.map(([u,v])=>[k*u,30+k*(v-30)])],c);
   patch([[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]],'#497646');
   fan(1.04,'#bf8352');
   for(let j=10;j>=5;j--)fan(j/10,j%2?'#4f9255':'#46834d');
   fan(.465,'#be7844');
   patch([[0,27],[-11,16],[0,5],[11,16]],'#478248');
   mound(0,16,2.4,'#b96e45');mound(0,30,3,'#c37e4b');
   for(const sign of [-1,1]){
     patch([[0,30.16],[sign*49,-18.84],[sign*49,-19.16],[0,29.84]],'#fffce3');
   }
   for(const [u,v] of [[0,2],[-14,16],[14,16],[0,30]]){
     patch([[u-.8,v],[u,v-.8],[u+.8,v],[u,v+.8]],'#fffbe4');
   }
   patch([[-.6,15.85],[.6,15.85],[.6,16.15],[-.6,16.15]],'#fffbe4');
 }
 for(const p of fields)if(p.id==='stadium')football(p);else baseball(p);
 const onField=(x,z)=>keepOpen(x,z)||paved(x,z)||fields.some(p=>distanceToBuilding(p,x,z)<4);
 function treeIndex(habit,index){
   if(habit===3)return 5;
   if(habit===2)return index%2===0?0:4;
   if(habit===1)return 1+index%3;
   return index;
 }
 function plant(x,z,height,index) {
   height=cityTreeHeight(x,z,height);if(height<2.1)return;
   if(priorityGrove(x,z)||clearView(x,z)||nearBridge(x,z,5.6)||tourLane(x,z,3.23))return;
   objects.push({x,z,size:height,tree:true,index});
   shade(x-height*.17,z-height*.08,height*.42);
 }
 const planted=new Set();
 for(const [x,z,height,habit] of arboretum){
   if(planted.size>=820)break;
   if(x<xmin||x>xmax||z<zmin||z>zmax||edges(x,z)||collides(x,z,1.2)||onField(x,z))continue;
   const tile=Math.floor(x/7)+','+Math.floor(z/7);
   if(planted.has(tile)||priorityGrove(x,z)||clearView(x,z)||nearBridge(x,z,5.6)||tourLane(x,z,3.23))continue;
   planted.add(tile);plant(x,z,height,treeIndex(habit,Math.floor(r()*6)));
 }
 for(let i=0;i<26;i++)clouds.push({a:r()*tau,v:.07+r()*.47,w:.06+r()*.15});
 for(let i=0;i<180;i++)stars.push({a:r()*tau,v:r()*1.5,size:.3+r()*1.2});

 // Only place a lamp in a lawn verge, well away from steps or a bus lane.
 const vergeLights=[...oldGymLamps,...approachLamps];
 for(const p of places){
   if(isField(p))continue;
   for(const k of [-1,1]){
     const [x,z]=localToWorld(p,k*10.1,p.d/2+19);
     if(onField(x,z)||clearView(x,z)||tourLane(x,z,3.5)||!clearLamp(x,z,vergeLights))continue;
     vergeLights.push([x,z]);
   }
 }
 for(const [x,z] of vergeLights){
   objects.push({x,z,size:4,lamp:true});shade(x,z,.56);
 }
 // A faceted section is baked once and clipped just like an ordinary wall.
 // Profiles are [height, radius, color, optional horizontal offset].
 function profile(p,faces,n,profileRows,depth=1,trimFace) {
   const point=(i,[y,r,,u=0])=>{
     const angle=(i-.5)*tau/n;
     const [x,z]=localToWorld(p,u+r*sin(angle),depth*r*cos(angle));
     return [x,y,z];
   };
   for(let i=0;i<n;i++){
     const a=i*tau/n, v=sin(a),b=cos(a)/depth;
     const dirx=cos(p.a)*v+sin(p.a)*b,dirz=cos(p.a)*b-sin(p.a)*v;
     const list=[];
     for(let j=1;j<profileRows.length;j++){
       const lo=profileRows[j-1],hi=profileRows[j],color=hi[2];
       const c=Array.isArray(color)?color[Math.round((1+sin(a+.45))*1.49)]:color;
       list.push([c,[point(i,lo),point(i+1,lo),point(i+1,hi),point(i,hi)],210]);
     }
     if(trimFace)trimFace(i,list);
     const center=point(i,profileRows[0]);
     faces.push({dirx,dirz,center,list});
   }
 }
 function sculpture(p) {
   const faces=[],copper=['#242e2b','#3b4740','#526356','#8c8b68'];
   const granite=['#797778','#9e9990','#bfb7a8','#ded6c6'];
   const P=(u,y,v)=>{const [x,z]=localToWorld(p,u,v);return [x,y,z]};
   function tier(y0,y1,half,c,plaque=false) {
     const corners=[[-half,half],[half,half],[half,-half],[-half,-half]];
     faces.push({top:y1,roof:corners.map(([u,v])=>P(u,y1,v))});
     for(let i=0;i<4;i++){
       const a=i*PI/2,dirx=sin(p.a+a),dirz=cos(p.a+a);
       const Q=(u,y)=>P(half*sin(a)+u*cos(a),y,half*cos(a)-u*sin(a));
       const list=[];
       const rect=(u,v,y,h,c)=>list.push([c,[Q(u,y),Q(v,y),Q(v,y+h),Q(u,y+h)],165]);
       rect(-half,half,y0,y1-y0,c);
       rect(-half,-half+.045,y0,y1-y0,'#d5d0bc');
       if(plaque){
         for(let j=0;j<3;j++)rect(-half,half,y0+.24*j,.012,'#8f8b82');
         if(i===0){
           rect(-.53,.53,1.08,.52,'#594b37');rect(-.49,.49,1.11,.45,'#343b36');
           rect(-.39,.39,1.21,.012,'#c5af78');
           for(const k of [-1,1])rect(k*.41-.012,k*.41+.012,1.47,.028,'#cdb175');
           list.push(['label',[Q(-.45,1.36),Q(.45,1.36),Q(0,1.43)],45,'VANDERBILT']);
         }
       }
       faces.push({center:Q(0,0),dirx,dirz,list});
     }
   }
   // Plantings wrap the steps, leaving the central inscription unobstructed.
   shade(p.x,p.z,2.82);
   for(let i=0;i<20;i++){
     const a=(i+.5)*tau/20,u=1.68*sin(a),v=1.68*cos(a);
     if(abs(u)<.75)continue;
     const [x,z]=localToWorld(p,u,v);
     const shrub={x,z,a:p.a},rise=.39+.12*sin(5*a);
     profile(shrub,faces,7,[[.01,.37],[rise*.64,.41,'#35482c'],[rise,.22,'#60763e'],[rise+.08,0,'#9aab5a']]);
     for(let k=0;k<3;k++){
       const [fx,fz]=localToWorld(shrub,.19*sin(k*2.2+a),.19*cos(k*2.2+a));
       profile({x:fx,z:fz,a:p.a},faces,5,[[rise-.04,.05],[rise+.06,.086,k===1?'#e0a348':'#f3e8ad'],[rise+.10,0,'#f7d877']]);
     }
   }
   tier(0,.17,1.40,granite[0]);tier(.17,.32,1.20,granite[2]);
   tier(.32,.48,1.01,granite[1]);tier(.48,.59,.88,granite[3]);
   tier(.59,.81,.80,granite[1]);tier(.81,1.82,.68,granite[2],true);
   tier(1.82,1.94,.76,granite[1]);tier(1.94,2.06,.91,granite[3]);
   tier(2.06,2.19,.78,granite[0]);tier(2.19,2.29,.63,copper[0]);
   // Fixed, abstract cast bronze. Broad planes suggest drapery, with no facial features.
   for(const k of [-1,1]){
     const [x,z]=localToWorld(p,k*.225,.07*k);
     profile({x,z,a:p.a},faces,8,[[2.29,.19],[2.40,.19,copper],[2.48,.137,copper],[3.38,.18,copper,-k*.068]],1.24);
   }
   profile(p,faces,10,[[3.05,.54],[3.22,.525,copper],[3.96,.38,copper,.045],
     [4.55,.49,copper,.025],[4.75,.42,copper,.02],[4.88,.16,copper,-.02]],.75);
   for(const k of [-1,1]){
     const [x,z]=localToWorld(p,k*.46,.025);
     profile({x,z,a:p.a},faces,7,[[3.52,.087],[3.65,.128,copper],[3.76,.129,copper],
      [4.15,.159,copper,k*.082],[4.56,.154,copper],[4.72,.075,copper,-k*.055]],.96);
   }
   profile(p,faces,9,[[4.81,.15],[4.98,.14,copper],[5.08,.235,copper,-.018],
      [5.34,.244,copper,-.04],[5.47,.14,copper,-.04],[5.51,0,copper,-.04]],.94);
   objects.push({x:p.x,z:p.z,size:5.6,faces,low:faces,H:p.h,top:p.h,footprint:p});
 }
 function oldGymTower(p) {
   const [x,z]=localToWorld(p,-6.5,12.05);
   const tower={x,z,a:p.a,w:5.34,d:5.34},faces=[];
   const clay=['#692d26','#8a3b30','#a34d3c','#bf6647'];
   const slate=['#293237','#343e45','#465661','#687780'];
   profile(tower,faces,8,[[0,2.71],[.72,2.71,trim],[.82,2.67,stone],[8,2.67,clay],
    [8.15,2.81,stone],[8.3,2.83,trim],[12.42,2.67,clay],[12.61,2.84,stone],
    [12.82,2.93,cream],[13,3.01,slate],[13.86,2.37,slate],[15.54,1.965,slate],
    [16.77,1.852,slate],[17.11,1.97,'#2e4049'],[17.93,.53,slate],[18.13,.58,slate],[18.53,.045,'#524a35']],1,(i,list)=>{
      const frame={x,z,a:p.a+tau*i/8};
      const Q=(u,y)=>{const [xx,zz]=localToWorld(frame,u,2.67*cos(PI/8));return [xx,y,zz]};
      const rect=(u,y,w,h,c)=>list.push([c,[Q(u,y),Q(u+w,y),Q(u+w,y+h),Q(u,y+h)],104]);
      for(let y=1.34;y<12.4;y+=.33)rect(-.99,y,1.98,.023,'#f8bd8a4a');
      for(const y of i%2?[1.78]:[1.78,8.67]){
        rect(-.36,y,.72,2.9,stone);rect(-.29,y+.1,.58,2.71,'light');
        rect(-.04,y+.13,.08,2.66,trim);
        for(const i of [1,2,3])rect(-.31,y+i*.7,.62,.068,trim);
        rect(-.43,y-.055,.86,.12,cream);
      }
    });
   objects.push({x,z,size:20,H:18.53,top:18.53,footprint:tower,faces,low:faces});
 }
 // West End approach. Sort the individual piers and fence wings separately
 // so the player can pass through the opening and look back at the gate.
 function admissionsWayfinder(){
   const marker=admissionsSign,{x,z,a,w,d,h}=marker;
   const P=(u,y,v)=>{const [X,Z]=localToWorld(marker,u,v);return [X,y,Z]};
   const rect=(col,l,b,r,t,v)=>[col,[P(l,b,v),P(r,b,v),P(r,t,v),P(l,t,v)],120];
   const faces=[1,-1].map(side=>{
     const v=side*d/2,list=[];
     for(const k of [-1,1])list.push(rect('#534b43',k*w*.44-.024,0,k*w*.44+.024,h,0));
     list.push(rect('#724743',-w/2,h-1.02,w/2,h,v));
     if(side===1){
       list.push(rect('#665c4c',-w/2,h-.35,w/2,h,v+.002));
       for(const [line,y] of [['Vanderbilt',h-.17],['Undergraduate',h-.53],['Admissions',h-.69],['Old Gym',h-.9]]){
         list.push(['label',[P(-w*.46,y,v+.004),P(w*.46,y,v+.004),P(0,y+.062,v+.004)],85,line]);
       }
     }
     return {dirx:side*sin(a),dirz:side*cos(a),center:P(0,h/2,v),list};
   });
   objects.push({x,z,faces,low:faces,footprint:marker,size:1.6,H:h,top:h});
 }
 admissionsWayfinder();
 // Bake elevations as local polygons. Each face can be culled as one unit.
 function building(p) {
  if(p.id==='stevenson')return;
  if(p.id==='rand')return terraceLite(p,objects,flat);
  if(p.id==='rec')return recLite(p,objects,flat);
  if(p.id==='alumni')return alumniLite(p,objects,flat);
  if(p.id==='library'){
   // Sort the two projecting towers and the narrow bays separately. Flat
   // painted towers would disappear from oblique views of the library.
   const {hall,bays,towers}=libraryFrame();
   for(const section of [...bays,...towers]){
    const [x,z]=localToWorld(p,section.x,section.z),tower=towers.includes(section);
    building({x,z,w:section.w,d:section.d,a:p.a,h:tower?17.96*1.22:12*1.22,
     feature:tower?'libraryTower':'libraryBay',towerSide:Math.sign(section.x),t:0})
   }
   p={...p,w:hall.w,modelW:50}
  }
  if(p.feature==='statue')return sculpture(p);
  if(p.feature==='westrow'){
   const sx=p.w/29,sz=p.d/29;
   for(const sign of [-1,1]){
    const [x,z]=localToWorld(p,sign*7.49*sx,-sign*1.45*sz);
    building({...p,x,z,w:11.6*sx,d:17.21*sz,modelW:11.6,modelD:17.21,feature:'house',mainPorch:sign<0,h:7.1});
   }
   return;
  }
  const face=recess[p.id||p.feature];
  if(face!=null){
   const [x,z]=localToWorld(p,0,(face-p.d/2)/2);
   p={...p,x,z,d:face+p.d/2};
  }
  if(p.feature==='admissions'){
    // Face the Admissions circle from the narrow northeast end. Keep the
    // surveyed volume centred and use metres for the tower and dormers.
    p={...p,a:p.a+PI/2,w:p.d,d:p.w,modelW:p.d,modelD:p.w};
    oldGymTower(p);
    for(const [u,v,yaw] of [[6.1,11.6,PI/4],[6,-12.78,3*PI/4],[-6,-12.78,-3*PI/4]]){
      const [x,z]=localToWorld(p,u,v);
      building({x,z,a:p.a+yaw,w:3.96,d:2.55,h:8.28,feature:'gymBay'});
    }
  }
  const {x,z,a=0,id}=p, W=p.modelW||p.w,B=p.modelD||p.d,A=W/2,L=B/2,ca=cos(a),sa=sin(a);
  const scaleU=p.w/W,scaleV=p.d/B;
  // p.h includes the top of towers and domes. Keep their lower façades separate.
  const H=({kirkland:14,wyatt:19.3,zeppos:19,benton:15})[id]||({admissions:8.28,benson:14.4,studio:9.4,science:24,bookstore:10,westrow:7.1})[p.feature]||p.h||14;
  const world=(u,y,v)=>[x+ca*u*scaleU+sa*v*scaleV,y,z+ca*v*scaleV-sa*u*scaleU];
  const civic=['wyatt','peabodylib','peabodyadmin','cohen','mayborn'].includes(id);
  const gothic=['kirkland','zeppos','ingram','rothschild','carmichael'].includes(id);
  const base=({kirkland:'#ae5340',library:'#974f3d',stand:'#65707b'})[id]||
    ['#a45845','#ad714d','#b49d84','#807973'][p.t||0];
  const faces=[];
  function block(cx,cz,hw,hd,bottom,top,tower=false) {
   const verts=[[-hw,hd],[hw,hd],[hw,-hd],[-hw,-hd]];
   const roof=verts.map(([u,v])=>world(cx+u,top,cz+v));
   faces.push({roof,top});
   for(let k=0;k<4;k++) {
    const len=k%2?hd:hw, dirx=sin(a+k*PI/2),dirz=cos(a+k*PI/2);
    const center=world(cx+(k===1?hw:k===3?-hw:0),0,cz+(k===0?hd:k===2?-hd:0));
    const scale=k%2?scaleV:scaleU;
    const P=(u,y)=>[center[0]+dirz*u*scale,y,center[2]-dirx*u*scale];
    const list=[];
    const poly=(color,points,maxD=460)=>list.push([color,points.map(([u,y])=>P(u,y)),maxD]);
    const box=(u,y,b,h,c,range)=>poly(c,[[u,y],[u+b,y],[u+b,y+h],[u,y+h]],range);
    const end=(y,h,c)=>box(-len,y,len*2,h,c);
    const plaque=(label,x,y,width,h)=>{
      box(x-width/2,y-h/2,width,h,'#1d302f');
      for(const s of [-1,1])box(x-width*.48,y+s*h*.4,width*.96,h*.035,'#dfa952',80);
      list.push(['label',[P(x-width*.46,y),P(x+width*.46,y),P(x,y+h*.31)],88,label]);
    };
    const glazedDoors=(x,y,n,w,h)=>{
      box(x-n*w*.5-.08,y,n*w+.16,h,'#263d49');
      for(let i=0;i<n;i++){
        const left=x+(i-n*.5)*w;
        box(left+.06,y+.23,w-.12,h-.36,'light');
        box(left+.06,y+h*.68,w-.12,.09,'#263d49');
        box(left+w*(i%2?.14:.8),y+.72,.056,.72,'#edd8a5');
      }
    };
    faces.push({center,dirx,dirz,list});
    end(bottom,top-bottom,base);
    if(id==='fence'){
      end(0,top,'#304339');end(top-.18,.18,'#d7af56');
      continue;
    }
    if(id==='gate'){
      end(0,top,'#262e32');
      for(const u of [-len,0,len-.75]){
        box(u,0,.75,top,'#8e4732');box(u-.08,top,.91,.2,stone);
      }
      continue;
    }
    if(id==='scoreboard'){
      end(0,top,'#1d2c37');
      if(k===0){
        for(const y of [1,top-1])end(y,.3,'#dcb66c');
        list.push(['label',[P(-10,9),P(10,9),P(0,10.3)],180,p.name.toUpperCase()]);
        for(let i=-4;i<=4;i++)box(i*2-.6,4.5,1.2,.3,'#dcb66c');
      }
      continue;
    }
    if(id!=='stand'&&p.t!==2){
      for(let level=bottom+.3;level<top;level+=.41)box(-len,level,2*len,.027,'#ffdbad35',46);
    }
    end(bottom,.8,trim);end(top-.38,.38,cream);end(top-.7,.32,trim);
    if(tower) {
     for(const u of [-len,len-.35])box(u,bottom,.35,top-bottom,trim);
     for(const y of [top-7.5,top-1.8,top-1])end(y,.28,stone);
     box(-.8,top-6.9,1.6,4.45,pane);
     for(let i=0;i<11;i++)box(-.77,top-6.8+i*.37,1.54,.1,'#ad9579',110);
     if(id==='benton'){
       end(top-.2,.43,'#87a99f');
       poly('#71958b',[[-1.25,top],[0,top+12],[1.25,top]]);
       box(-.09,top+11.6,.18,1.46,'#e3bd6b');
     }else for(let i=-2;i<=2;i++)box(i*.94-.28,top-.01,.56,.63,stone);
     if(id==='kirkland') {
       for(const radius of [1.47,1.19])poly(radius>1.2?pane:cream,Array.from({length:20},(_,i)=>[radius*cos(i*tau/20),top-10+radius*sin(i*tau/20)]));
       box(-.07,top-10,.14,1,pane);box(0,top-10,.85,.14,pane);
       box(-.4,top-21,.8,2.8,pane);
     }
     continue;
    }
    if(p.feature==='bookstore'&&bottom>=10){
     for(let j=0;j<10;j++){
      end(10+j*3.2,2.59,'#638396');
      end(10.05+j*3.2,.13,trim);
     }
     for(let j=-len;j<len;j+=2.15)box(j,10,.12,32,base);
     continue;
    }
    if(id==='stand'&&p.natchezStand&&k===3){
      end(0,top,'#545d60');end(0,1.36,'#945f50');
      end(1.34,.14,'#b9b9ae');
      const bays=Math.max(1,Math.round(len*2/7.2)),span=2*len/bays;
      for(let i=0;i<bays;i++){
        const l=-len+i*span,r=l+span;
        poly('#9da9ad',[[l,1.48],[l+.19,1.48],[r,top-.2],[r-.19,top-.2]]);
        poly('#b6c1c4',[[l,top-.2],[l+.19,top-.2],[r,1.48],[r-.19,1.48]]);
        box(l,1.44,.19,top-1.44,'#c0c7c8');
        for(let j=1;j<9;j++)box(l+j*span/9,1.46,.05,1.21,'#9da3a1')
      }
      for(const y of [2.66,5.51,top-.18])end(y,.14,'#bdc7c9');
      continue
    }
    if(id==='stand'){
      end(.7,top-1.4,'#8b5544');
      const bays=max(1,Math.round(len/4)),bay=2*len/bays;
      for(let j=0;j<bays;j++){
        const u=-len+j*bay;
        for(const y of [.75,top*.52])box(u+.4,y,bay-.8,top*.34,'#2d3844');
        box(u,.75,.32,top-1.45,stone);
      }
      end(top*.43,.3,cream);end(top*.5,.24,'#ceb077');
      if(k===p.signSide){
        const width=min(9,len*.84),center=p.offset*(len-width-1.4);
        box(center-width,top*.49,width*2,4,'#17242e');
        for(const y of [top*.49,top*.49+3.8])box(center-width,y,width*2,.2,'#d9b06a');
        list.push(['label',[P(center-width+.65,top*.49+2),P(center+width-.65,top*.49+2),P(center,top*.49+3.1)],160,p.name]);
      }
      continue;
    }
    if(p.feature==='admissions'||p.feature==='gymBay'){
      const bay=p.feature==='gymBay',iron='#2f403e',slate='#3e4b54',green='#224741';
      end(0,top,'#984735');
      for(let y=.8;y<7.9;y+=.33)end(y,.02,'#eead874a');
      end(0,.7,stone);end(.7,.12,cream);
      for(const [y,c] of [[7.92,trim],[8.06,cream],[8.2,stone],[8.34,iron]])end(y,.139,c);
      const sash=(x,b)=>{
        box(x-b*.7,1.82,b*1.4,4.43,stone);
        box(x-b*.5,1.95,b,4.15,'light');
        box(x-.034,1.95,.068,4.15,iron);
        for(const y of [3.01,4.05,5.08])box(x-b*.5,y,b,.055,iron);
        for(const j of [-1,0,1])box(x+j*b*.38-.09,7.21,.18,.55,'#ae573e');
        box(x-b*.82,1.74,b*1.64,.135,cream);
      };
      const crest=bay?12.14:11.39;
      poly(slate,[[-len,8.4],[-len*.79,11.28],[len*.79,11.28],[len,8.4]]);
      if(bay){
        poly(slate,[[-len*.78,11.25],[-.35,crest],[.35,crest],[len*.78,11.25]]);
        box(-.054,crest,.108,1.38,iron);
        if(!k)sash(0,1);
      }else if(k%2){
        for(let j=-2;j<=2;j++)sash(j*3.87,1.10);
        for(let j=-1.5;j<=1.5;j++){
          const u=j*3.87;
          box(u-.28,.8,.56,6.86,'#ac573f');
          box(u-.72,8.47,1.44,1.79,cream);box(u-.45,8.64,.9,1.41,'light');
          box(u-.043,8.62,.086,1.44,iron);box(u-.45,9.35,.9,.075,iron);
          poly(stone,[[u-.77,10.26],[u,10.84],[u+.77,10.26]]);
        }
      }else if(k===2){
        for(const j of [-1,0,1])sash(j*2.69,1.1);
      }else{
        for(const j of [-1,1])sash(j*2.86,.84);
        box(-1.72,.4,3.44,7.9,'#9e4e38');
        for(const [r,c] of [[1.94,stone],[1.83,'#9e4e38']])poly(c,[[-r,8.28],[0,8.28+r*1.13],[r,8.28]]);
        for(const j of [-1,1])box(j*1.59-.16,.3,.32,8.05,'#b56147');
        for(const [r,c] of [[1.09,stone],[.95,'#542f2c'],[.85,'light'],[.27,stone]]){
          poly(c,Array.from({length:24},(_,i)=>[r*cos(i*tau/24),6.25+r*sin(i*tau/24)]));
        }
        for(let i=0;i<8;i++){
          const a=i*tau/8,u=cos(a),v=sin(a);
          poly(stone,[[0,6.25],[.9*u-.062*v,6.25+.9*v+.062*u],[.9*u+.062*v,6.25+.9*v-.062*u]]);
        }
        box(-1.15,.9,2.3,3.78,cream);box(-1.07,.89,2.14,3.8,'#613931');
        box(-1,.92,2,3,green);
        for(const j of [-1,1]){
          const u=j*.509;
          box(u-.46,4.02,.92,.5,'light');
          for(const offset of [-.204,.204])box(u+offset-.133,2.13,.266,1.49,'light');
          box(j*.137-.03,1.92,.06,.48,'#ddbb6d');
        }
        for(let j=0;j<6;j++)box(-1.73,.156*j,3.46,.156,j%2?stone:trim);
        plaque('Old Gym · Admissions',0,4.89,2.76,.32);
      }
      continue;
    }
    const rows=max(2,Math.round((top-1)/4)),n=max(3,Math.floor(len*2/3.2)),step=2*len/n;
    const feature=p.feature;
    const front=k===0&&(!!id||!!feature);
    if(feature==='libraryTower'||feature==='libraryBay'){
      if(k)continue;
      if(feature==='libraryTower'){
       for(const y of [1,2.36,14,17.6,20.15,21.8])end(y,.21,stone);
       for(const s of [-1,1])for(const y of [2.6,8.46]){
        box(s*2.32-.56,y+(s>0?2.6:0),1.12,2.21,cream);
        box(s*2.32-.48,y+.08+(s>0?2.6:0),.96,2.05,pane);
       }
       for(const y of [5.1,10.76,17.77])box(-.62,y,1.24,y>10&&y<14?2.94:2.12,pane);
       poly(cream,[[-.82,13.7],[0,15.4],[.82,13.7]]);
       poly(pane,[[-.61,13.67],[0,14.96],[.61,13.67]]);
       const u=p.towerSide*2.08, sill=libraryEntries[0].top;
       box(u-1.06,sill,2.12,3.72,stone);
       box(u-.92,sill,1.84,3.52,'#53382c');
       for(const sign of [-1,1]){
        box(u+sign*.45-.34,sill+1.12,.68,2.14,pane);
        box(u+sign*.1-.024,sill+1.18,.048,.43,'#d8ac55')
       }
      }else{
       for(const y of [2.25,7.93]){
        for(let i=0;i<(len>4?2:1);i++){
         const mid=len>4?(i-.5)*3.77:0;
         box(mid-1.13,y-.1,2.26,4.03,cream);
         for(const s of [-1,1])box(mid+s*.53-.48,y,.96,3.84,pane)
        }
       }
       for(const y of [1.73,12.26,14.1])end(y,.19,stone)
      }
      continue
    }
    if(front&&feature==='benson'){
     end(0,3.2,'#bdb6a7');end(3.2,.26,cream);
     poly('#5a5e62',[[-len,top],[-len+3,top+3],[len-3,top+3],[len,top]]);
     for(const side of [-1,1]){
      for(const [n,y,ht] of [[3,.28,2.4],[3,4.1,4.1],[4,9.22,3.49]]){
       for(let i=0;i<n;i++){
        const x=side*(5.53+i*8.1/(n-1));
        box(x-.97,y-.14,1.94,ht+.28,cream);box(x-.8,y,1.6,ht,pane);
        box(x-.8,y+ht/2,1.6,.095,'#725949');box(x-.04,y,.08,ht,trim);
       }
      }
      box(side*9.6-1.56,top,3.12,1.81,cream);box(side*9.6-1.23,top,2.46,1.57,pane);
      box(side*9.6-.1,top,.2,1.63,cream);
     }
     box(-2.6,0,5.2,20.52,'#974832');
     for(const [y,ht] of [[3.2,3.1],[8.9,3.7],[15,1.8],[18,1.9]]){
      const arch=(r,c)=>poly(c,[[-r,y],[r,y],...Array.from({length:15},(_,i)=>[r*cos(i*PI/14),y+ht+r*sin(i*PI/14)])]);
      arch(1.41,cream);arch(1.15,y<4?'#442c23':pane);
      box(-.06,y,.12,ht,stone);
     }
     box(-2.89,20.51,5.78,.38,cream);
     poly('#505862',[[-2.72,20.89],[0,27.26],[2.72,20.89]]);
     for(let j=0;j<16;j++)box(-2.64+j*.041,j*.2,5.28-j*.082,.207,j%2?trim:cream);
     plaque('Benson Hall',0,8.37,4.54,.45);
     continue;
    }
    if(front&&feature==='house'){
     poly('#713b2a',[[-5.9,top],[0,top+3.08],[5.9,top]]);
     box(-.85,.4,1.7,2.54,pane);box(-1.59,3.02,3.18,.28,'#393634');
     if(p.mainPorch)plaque('WEST END NEIGHBORHOOD',0,3.47,3.59,.4);
     for(let j=-1;j<=1;j++)for(const y of [1.1,4.34])if(j||y>2){
      box(j*3.2-.77,y-.08,1.54,2.02,stone);box(j*3.2-.62,y,1.24,1.86,pane);
     }
     box(-1.5,top+2.3,.97,1.4,base);
     continue;
    }
    if(front&&feature==='science'){
     end(0,5.23,'#395865');
     for(let j=-6;j<=6;j++)box(j*4-.26,0,.52,5.26,stone);
     end(5.24,.31,stone);
     for(let i=0;i<9;i++)for(const y of [6.12,9.63,13.17,16.54]){
      box(-8.3+i*3.14,y,1.47,y>15?6.46:2.84,'#537b93');
     }
     for(const [x,width,y,ht] of [[-len,16.5,3.4,10.18],[16.7,len-16.7,5.4,18.52]]){
      box(x,y,width,ht,'#548297');
      for(let i=0;i<=8;i++)box(x+i*width/8,y,.165,ht,stone);
      for(let j=0;j<=5;j++)box(x,y+ht*j/5,width,.15,stone);
     }
     glazedDoors(-3.71,.9,4,1.21,2.52);
     plaque(roomName(p),-3.71,4.64,6.06,.56);
     continue;
    }
    if(front&&feature==='studio'){
      for(let j=0;j<3;j++)for(let t=0;t<2;t++)box(3.28+j*4.18+t*1.94,4.5,1.52,1.82,pane);
      box(3.13,7.93,12.57,1.33,pane);
      box(3.11,9.43,13.24,1.41,'#4c545b');
      for(const dx of [-7.23,-4.68,-1.84])box(dx,0,.61,3.15,base);
      box(-7.98,3.05,7.79,8.65,'#834636');
      for(let j=0;j<3;j++)for(const y of [4.18,7.43])box(-7.73+2.61*j,y,2.1,y>6?3.35:1.86,pane);
      box(-8.15,11.68,8.13,.24,'#42434b');
      box(-.48,0,3.91,9.04,'#d6c2b0');
      glazedDoors(1.47,.02,2,1.05,3.45);
      plaque(roomName(p),-4.12,3.74,4.42,.56);
      continue;
    }
    for(let j=0;j<rows;j++) {
     const y=1.42+j*(top-1.45)/rows;
     if(gothic||p.t===2)end(y-.52,.16,stone);
     for(let i=0;i<n;i++) {
      const u=-len+step*(i+.5),b=step*(p.t===2?.34:.207);
      if(front&&abs(u)<3.1&&j<2)continue;
      const l=2.05;
      box(u-b-.13,y-.1,b*2+.28,l+.24,stone,122);
      box(u-b,y,b*2,l,r()>.68?'light':pane,249);
      if(gothic)poly(pane,[[u-b,y+l-.06],[u+b,y+l-.06],[u,y+l+.57]],160);
      box(u-b,y+l*.6,b*2,.09,trim,75); box(u-.04,y,.08,l,trim,75);
      box(u-b-.23,y-.2,b*2+.46,.16,cream,102);
     }
    }
    if(k===0&&gothic) {
     for(const u of [-len,-6.3,5.9,len-.4]){
       box(u,.8,.41,top-1.33,'#743424');
       box(u+.09,.8,.32,top-1.33,'#c46d49');
       for(const y of [1,5.6,10,top-.88])box(u-.07,y,.54,.26,stone);
     }
    }
    if(gothic)for(let u=-len;u<len-.8;u+=1.72)box(u,top-.01,.85,.49,base,165);
    if(!front)continue;
    if(feature==='bookstore'&&bottom<1){
      const width=len*.84;
      box(-width,.54,2*width,4.42,'#355164');
      for(let j=0;j<17;j++)box(width*(j/8-1)-.1,.57,.2,4.42,stone);
      for(let j=0;j<12;j++){
        const x=width*(j/6-1)+.13;
        box(x,.73,width/6-.26,.88,['#a28d5b','#70352d','#677e78'][j%3]);
      }
      box(-width,4.85,width*2,.65,'#183e35');box(-width,4.79,width*2,.1,'#d6b976');
    }
    if(id==='buttrick'||id==='neely'||id==='furman') {
      const span=id==='neely'?7.7:6;
      poly(stone,[[-span,top-.2],[0,top+3.7],[span,top-.2]]);
      poly(base,[[-span+.7,top],[0,top+3.15],[span-.7,top]]);
      box(-.95,top+.25,1.9,1.35,pane);
      for(const x of [-span,span]){
        box(x-.38,.4,.76,top-.4,stone);
        if(id==='furman'){
          box(x-1.9,.4,3.8,top+3,trim);
          for(let n=2;n<top;n+=4.2)box(x-.53,n,1.06,2.42,pane);
          for(let j=-1;j<=1;j++)box(x+1.5*j-.38,top+3.4,.76,.86,stone);
          box(x-2.01,top+2.6,4.02,.32,stone);
        }
      }
    }
    const span=({law:5,owen:len*.76,slc:len*.64,memorial:len*.39,blair:10,feather:4.5,kissam:len*.44,bcc:len*.79,divinity:4.72})[id];
    if(span) {
      const cap=top-(id==='law'?2.4:.8);
      box(-span,4.3,span*2,cap-4.3,'#42535c');
      for(let y=4.5;y<cap-.6;y+=3.5){
        box(-span,y,span*2,min(1.6,cap-y),'#627f8e');
        box(-span,y,span*2,.18,'#273943');
      }
      const count=Math.round(span/1.7);
      for(let j=0;j<=count;j++)box(-span+j*(2*span)/count-.08,4.3,.16,cap-4.3,'#20303b');
      for(const side of [-1,1])box(span*side-.5,.8,1,cap-.8,id==='owen'?'#ba7552':stone);
      for(const y of [4.4,cap])box(-span-.6,y,2*span+1.2,.43,cream);
    }
    if(id==='carmichael'||id==='hank'||id==='kissam'){
      const m=id==='carmichael'?6.7:id==='hank'?3.12:4.26;
      for(const k of [-1,1]){
        const bay=id==='hank'&&hankBays[k===1?1:0];
        const center=bay?bay.center:k*W*.35,a=bay?bay.width*.5:W*.107;
        poly(stone,[[center-a,top-.15],[center,top+m],[center+a,top-.15]]);
        poly(base,[[center-a+.8,top],[center,top+m-.5],[center+a-.8,top]]);
        box(center-1.45,top+.21,2.9,1.41,pane);
        for(const x of [center-a,center+a])box(x-.22,.65,.44,top-.65,stone);
      }
    }
    if(id==='stevenson'){
      for(const k of [-1,1]){
        box(k*W*.38-len*.23,.8,len*.46,top-1.4,'#985749');
        for(let y=4.2;y<top-1;y+=4)box(k*W*.38-len*.066,y+.12,len*.132,.69,pane);
      }
    }
    if(id==='wilson'){
      for(const y of [4.75,8.08])box(-len*.86,y,len*1.72,.37,cream);
      for(let n=0;n<=7;n++)box((n/7-.5)*len*1.68-.34,.5,.68,7.6,stone);
    }
    box(-2.8,.3,5.6,4.9,stone);
    box(-2.1,.3,4.2,4.45,'#462f2b');
    box(-1.84,1.5,3.68,2.9,pane);
    box(-.08,.6,.16,3.95,'#996542');
    if(gothic) {
     for(const j of [3.14,2.52,2.18])poly(j>3?cream:j>2.4?trim:pane,[[-j,4.55],[0,4.55+j*.94],[j,4.55]]);
    }
    for(let j=0;j<4;j++)box(-3.6+.2*j,.21*j,7.2-j*.4,.18,j%2?stone:trim);
    if(id==='wyatt'||id==='library'){
     const wyatt=id==='wyatt';
     end(0,top,wyatt?'#ded0b6':base);
     if(wyatt){
      box(-len*.66,1.1,len*1.32,12.73,'#854531');
      for(let j=-4;j<=4;j++) {
       const x=j*4.24;
       box(x-1.42,8.17,2.84,4.42,cream);box(x-1.21,8.37,2.42,4,pane);
       box(x-1.15,1.2,2.3,4.64,cream);box(x-.97,1.2,1.94,4.46,pane);
       if(abs(j)<=2)poly(pane,Array.from({length:16},(_,n)=>[x+1.1*cos(n*PI/15),5.75+1.1*sin(n*PI/15)]));
      }
      for(const s of [-1,1])for(let j=0;j<3;j++)box(s*(8+j*4.37)-.81,15.14,1.62,2.26,pane);
      for(let i=0;i<10;i++){
       const x=(i-4.5)*4.24;
       box(x-.61,.89,1.22,12.94,trim);box(x-.43,.89,.87,12.94,cream);
       for(const y of [1,13.21])box(x-.83,y,1.66,.51,stone);
      }
      end(13.71,.93,cream);end(18.73,.49,cream);
      for(let j=0;j<4;j++)box(-len+.42*j,j*.25,2*len-.84*j,.265,j%2?trim:cream);
     } else {
      for(const s of [-1,1]){
       for(const mid of s<0?[-4.4,-8.8]:[4.4])for(const y of [2.25,7.93]){
        box(mid-1.13,y-.1,2.26,4.03,cream);
        for(const side of [-1,1])box(mid+side*.53-.48,y,.96,3.84,pane);
       }
       for(let i=0;i<5;i++)box(s*(1.6+3.2*i)-.38,14.1,.76,1.8,pane);
      }
      for(const y of [2,7,12.6,17.2,18.94])end(y,.25,stone);
      box(-2.9,.49,5.8,12.86,cream);box(-1.81,.75,3.62,4.51,pane);
      poly(pane,[[-1.81,5.26],[0,7.3],[1.81,5.26]]);
      plaque('CENTRAL LIBRARY',0,7.7,5.47,.72);
     }
     continue;
    }
    if(civic){
     const breadth=id==='peabodyadmin'||id==='cohen'?len*.55:len*.8;
     const count=id==='cohen'?6:8;
     for(let j=0;j<count;j++){
       const u=-breadth+2*breadth*j/(count-1);
       box(u-.5,.68,1,10.55,trim);box(u-.31,.68,.69,10.55,cream);
       for(const y of [.65,10.52])box(u-.74,y,1.48,.49,stone);
     }
     end(11,1.3,stone);end(12.25,.25,cream);
    }
    const sign=p.name||(feature==='bookstore'?'Vanderbilt Bookstore':'');
    if(sign&&id!=='magnolia') {
      const y=civic||id==='library'?11.6:gothic?9.34:6.86;
      plaque(sign.toUpperCase(),0,y,min(11,Math.max(4.4,sign.length*.39)),.71);
    }
   }
  }
  block(0,0,A,L,0,H);
  if(p.feature==='bookstore')block(-W*.094,-2.45,W*.274,7.22,10.16,43);
  if(id==='kirkland')block(-W*.2,L-2.39,2.4,2.4,H-.15,38.5,true);
  if(id==='zeppos')block(-W*.187,-B*.174,5,5,H-.05,p.h-1,true);
  if(id==='benton')block(-A+2.8,L-2.8,2.8,2.8,H-.1,H+10,true);
  if(id==='ingram')block(-15,L-4,4,4,H-.1,H+7.7,true);
  if(id==='rothschild'){
    block(W*.34,L-4,4,4,H-.1,H+10.26,true);
    block(-W*.32,L-3.4,3.4,3.4,H-.1,H+7.7,true);
  }
  if(id==='wyatt') {
    for(let i=0;i<24;i++){
      const u=i*tau/24,v=(i+1)*tau/24;
      const ring=(a,k)=>world(W*.19*cos(a)*cos(k),H+8.7*sin(k),B*.34*sin(a)*cos(k));
      const list=[];
      for(let j=0;j<5;j++){
        const l=j*PI/10,m=l+PI/10;
        list.push([['#cbc9c2','#cfcecc','#d4d5d3','#e1e3de','#a9b0aa'][j],[ring(u,l),ring(v,l),ring(v,m),ring(u,m)],300]);
      }
      faces.push({center:world(0,0,0),dirx:cos(u-a),dirz:sin(u-a),list});
    }
  }
  const shadow=[[-A,L],[A,L],[A,-L],[-A,-L]].map(([u,v])=>{
    const [x,,z]=world(u,0,v);return [x-3.5,0,z-1.8];
  });
  flat(shadow,'#29373d45',160);
  const footprint=p.wings?{...p,wings:null}:p;
  objects.push({x,z,faces,footprint,low:faces.length>5?[...faces.slice(5),...faces.slice(0,5)]:faces,size:hypot(p.w,p.d)*.5+10,H,top:p.h||H});
 }
 // Keep each surveyed wing as one culling unit. Its walls sort separately so
 // that a projecting wing or courtyard can overlap a detailed central façade.
 const wings=[];
 const elevationColors=['#9f5240','#ad7751','#bdb7a9','#656970','#989389'];
 const roofColors=['#686666','#776f67','#868885','#666e73','#99938b'];
 const bayWidths=[3.62,3.55,3.35,3.14,5.65];
 for(const b of safeWings(corridorWings(magnoliaWings(background.length?background.filter(retainedWing):buildings.filter(b=>!b.key))).flatMap(b=>b.magnoliaShell?[b]:measuredWings(b)))){
   if(b.key==='alumni')continue;
   if(b.works){worksLite(b,objects,flat);continue}
   const entrance=b.scienceShell||b.roofTier||b.magnoliaShell?null:streetDoor(b);
   if(entrance){
     const {x,z,nx,nz,height,name,width}=entrance;
     const P=(u,y)=>[x+nz*u*width/2.8+nx*.114,y,z-nx*u*width/2.8+nz*.114];
     const list=[];
     const rect=(u,y,w,h,color)=>list.push([color,[P(u,y),P(u+w,y),P(u+w,y+h),P(u,y+h)],115]);
     rect(-1.43,0,2.86,height-.26,'#dccbb1');
     rect(-1.28,.02,2.56,height-.49,'#483935');
     for(const u of [-1.19,.052]){
       rect(u,.32,1.137,height-1.39,'#233a41');
       rect(u,height-1,1.137,.425,'#5b7175');
       rect(u+.09,1.06,.957,.079,'#e6b979');
     }
     if(name){
       rect(-1.54,height-.448,3.08,.45,'#193031');
       list.push(['label',[P(-1.42,height-.225),P(1.42,height-.225),P(0,height-.087)],55,name]);
     }
     const faces=[{center:P(0,0),dirx:nx,dirz:nz,list}];
     const depth=1.56;
     objects.push({x,z,H:height,top:height,size:3,faces,low:faces,lot:{x,z,d:depth,a:Math.atan2(nx,nz),w:2.8}});
   }
   if(b.num==='261')continue; // the bleachers replace the opaque GIS roof
   const outer=b.rings[0],anchor=wingDatum(outer);
   if(!outer||outer.length<3)continue;
   const H=b.h>0?cornerHeights(b).h:12;
   const {type,wall:wallColor,upper}=facade(b),observation=photographedFront(b);
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
   const walls=[];
   for(const [index,ring] of b.rings.entries()){
     let area=0;
     for(let i=0,j=ring.length-1;i<ring.length;j=i++){
       const [x,z]=ring[i],[a,d]=ring[j];
       area+=a*z-x*d;
       x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z);
     }
     const sign=(index?-1:1)*Math.sign(area);
     for(let i=0,j=ring.length-1;i<ring.length;j=i++){
       const [x,z]=ring[j],[a,d]=ring[i],len=hypot(a-x,d-z);
       if(len<.05||b.magnoliaShell&&hasMagnoliaFacing(x,z,a,d))continue;
       // Split long walls on bay boundaries so their nearer end does not
       // hide foreground objects farther along the street, such as gate posts.
       const nx=sign*(d-z)/len,nz=sign*(x-a)/len;
       const style=facingStyle(observation,(x+a)/2,(z+d)/2,nx,nz),bay=style?.bay||bayWidths[type];
       const count=max(1,Math.round(len/bay)),step=max(1,Math.round(8/bay));
       for(let j=0;j<count;j+=step){
         const end=min(j+step,count),u=x+(a-x)*j/count,v=z+(d-z)*j/count;
         const c=x+(a-x)*end/count,f=z+(d-z)*end/count;
         walls.push({x:(u+c)/2,z:(v+f)/2,len:len*(end-j)/count,H,type:style?.type??type,bay,anchor,storeys:facadeLevels(b,[3.92,3.86,4.03,4.25,3.33][type]),wallColor:b.undercroft&&b.num==='23C'?'#b7afa1':style?.wall||wallColor,baseColor:style?.base,upper,plain:style?.blank||b.undercroft&&b.num==='23C'||b.magnoliaShell||b.passageBase,nx,nz,column:j,
           base:b.base||0,wall:[[u,b.base||0,v],[c,b.base||0,f],[c,H,f],[u,H,v]]});
       }
     }
   }
   const x=(x0+x1)/2,z=(z0+z1)/2,radius=hypot(x1-x0,z1-z0)/2;
   const raised=(x,y,z)=>[x,architecturalY(x,y,z,anchor),z];
   const [roof,...holes]=b.rings.map(ring=>ring.map(([u,v])=>raised(u,H,v)));
   for(const w of walls)w.wall=w.wall.map(p=>raised(...p));
   const planes=[];
   if(b.hip){
     const [vertices,triangles]=b.hip,points=vertices.map(([u,v,rise])=>raised(u,H+rise,v));
     for(const face of triangles)planes.push(face.map(i=>points[i]));
     for(const [i,j] of b.eaveEdges||[]){
       const [a,d]=[vertices[i],vertices[j]];
       if(Math.max(a[2],d[2])>.08)planes.push([raised(a[0],H,a[1]),raised(d[0],H,d[1]),points[j],points[i]]);
     }
   }
   wings.push({x,z,radius,walls,H,roof,holes,type,planes,anchor});
   const [shadow,...courts]=b.rings.map(r=>r.map(([x,z])=>[x-3.5,0,z-1.8]));
   flat(shadow,'#29373d45',135,courts);
 }
 // Cache detail only on nearby, visible walls. Blank returns and short parapets
 // have no windows. Distant façades use one flat silhouette each.
 function detailWall(o){
   const {type,len,nx,nz,x,z,base}=o,H=o.H-base;
   const point=(u,y)=>{const X=x+nz*u,Z=z-nx*u;return [X,architecturalY(X,y+base,Z,o.anchor),Z]};
   const box=(u,y,w,h)=>[point(u,y),point(u+w,y),point(u+w,y+h),point(u,y+h)];
   const trim=min(.28,H*.09),sill=min(.79,H*.057);
   const panes=[],lit=[],sills=[];
   const details=[['#e0d2bb',[box(-len/2,H-trim,len,trim)]],[o.baseColor||'#b2a18c',[box(-len/2,0,len,sill)]],
     [type===4?'#263039':'#3b5260',panes],['light',lit],['#dfcdb4',sills,58]];
   const bay=o.bay||bayWidths[type];
   if(len<bay*.6||H<2.6)return details;
   const floors=max(1,o.storeys);
   const columns=max(1,Math.round(len/bay)),du=len/columns,dy=(H-sill-trim)/floors;
   if(o.upper&&floors>1)details.unshift([o.upper,[box(-len/2,sill+dy,len,H-trim-sill-dy)]]);
   const width=du*[.43,.48,.72,.88,.88][type];
   for(let i=0;i<columns;i++)for(let j=0;j<floors;j++){
     const u=du*(i+.5)-len/2-width/2,y=sill+dy*(j+.21);
     (type===4||(o.column+i+j*3)%7?panes:lit).push(box(u,y,width,dy*.58));
     if(type<2)sills.push(box(u-.12,y-.12,width+.24,.12));
   }
   return details;
 }
 const brickPatterns=new Map();
 function masonryFinish(o,dist){
  if(!['brick','stone','ashlar','grille'].includes(o.finish)||dist>54||o.len<1||o.H<.5)return;
  const base=o.wall[0],end=o.wall[1],u=(end[0]-base[0])/o.len,v=(end[2]-base[2])/o.len;
  const cx=o.x,cz=o.z,mid=o.mid??Math.min(o.H/2,3.0),a=project(cx,mid,cz),b=project(cx+u,mid,cz+v),c=project(cx,mid+1,cz);
  if(!a||!b||!c||Math.hypot(b.x-a.x,b.y-a.y)<4||!trace(o.wall))return;
  let pattern=brickPatterns.get(o.finish);
  if(!pattern){
   const brick=o.finish==='brick',tile=document.createElement('canvas');tile.width=128;tile.height=128;
   const ctx=tile.getContext('2d'),rows=brick?16:5,cols=brick?6:3;
   for(let j=0;j<rows;j++)for(let k=-1;k<cols;k++){
    const x=(k+(j%2)*.5)*128/cols,y=j*128/rows,val=(17*j+47*k+123)%19;
    ctx.fillStyle=val%2?'rgba(52,40,31,'+(.03+val/165)+')':'rgba(245,237,214,'+(.02+val/200)+')';
    ctx.fillRect(x+.5,y+.5,128/cols-.5,128/rows-.65);
    ctx.fillStyle=brick?'rgba(235,219,188,.34)':'rgba(75,67,53,.32)';
    ctx.fillRect(x,y,128/cols,brick?.85:.62);ctx.fillRect(x,y,brick?.66:.53,128/rows)
   }
   if(o.finish==='grille'){
    ctx.clearRect(0,0,128,128);
    for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){
     ctx.fillStyle='#97a5a677';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32,y);ctx.lineTo(x+16,y+16);ctx.fill();
     ctx.fillStyle='#1c272873';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+16,y+16);ctx.lineTo(x,y+32);ctx.fill();
    }
   }
   pattern=g.createPattern(tile,'repeat');brickPatterns.set(o.finish,pattern)
  }
  const k=o.finish==='grille'?.0046:o.finish==='brick'?.012:.040;
  g.save();g.clip();g.transform((b.x-a.x)*k,(b.y-a.y)*k,(a.x-c.x)*k,(a.y-c.y)*k,a.x,a.y);
  g.fillStyle=pattern;g.fillRect(-o.len/k,-(o.H+3)/k,2*o.len/k,(2*o.H+10)/k);g.restore()
 }
 // One gradient per visible glazed facade. Keep street signs and trim opaque.
 function windowWash(o,high,low){
   const dx=X-o.x,dz=Z-o.z;
   const facing=Math.abs(dx*o.nx+dz*o.nz)/Math.max(1,Math.hypot(dx,dz));
   const horizon=Math.max(.28,Math.min(.78,.52+(Y-(o.base||0)-o.H*.42)/Math.max(10,Math.hypot(dx,dz))));
   const tint=g.createLinearGradient(high.x,high.y,low.x,low.y);
   const sky=climate.sky[1],strength=climate.night?.12:.27+.20*(1-Math.min(1,facing));
   tint.addColorStop(0,sky+Math.round(strength*255).toString(16).padStart(2,'0'));
   tint.addColorStop(horizon,climate.sky[2]+'33');
   tint.addColorStop(Math.min(.95,horizon+.15),'#31404322');
   tint.addColorStop(1,'#2028313a');
   g.fillStyle=tint;g.fill();
 }
 let weatherPattern;
 function splashMarks(o,dist){
   if(dist>40||o.base>.15||o.type>2||o.finish==='grille')return;
   const foot=project(o.x,0,o.z),side=project(o.x+o.nz,0,o.z-o.nx),up=project(o.x,1,o.z);
   if(!foot||!side||!up||!trace(o.wall))return;
   weatherPattern??=g.createPattern(weatheringTile(),'repeat-x');
   const sx=wearWidth/128,sy=wearHeight/64;
   const phase=((o.x*o.nz-o.z*o.nx)/sx)%128;
   g.save();g.clip();
   g.transform((side.x-foot.x)*sx,(side.y-foot.y)*sx,(foot.x-up.x)*sy,(foot.y-up.y)*sy,foot.x,foot.y);
   g.translate(-phase,-64);g.globalAlpha*=Math.min(1,(40-dist)/8);
   g.fillStyle=weatherPattern;g.fillRect(phase-o.len/sx,0,2*o.len/sx,64);g.restore();
 }
 function drawWall(o,dist) {
   const haze=min(13,max(0,Math.floor((dist-34)/17)));
   const light=haze||((o.nx*.65+o.nz)<0?-1:0);
   if(!polygon(o.wall,tint(o.wallColor||elevationColors[o.type],light)))return false;
   if(dist<75){
     const a=project(...o.wall[0]),b=project(...o.wall[3]);
     if(a&&b&&a.y>b.y+3){
       const tone=g.createLinearGradient(0,a.y,0,b.y);
       tone.addColorStop(0,'rgba(45,36,29,.21)');tone.addColorStop(.25,'rgba(83,66,53,.035)');
       tone.addColorStop(.92,'rgba(255,238,211,.055)');tone.addColorStop(1,'rgba(54,45,38,.10)');
       g.fillStyle=tone;g.fill();
     }
   }
   if(o.finish)masonryFinish(o,dist);
   splashMarks(o,dist);
   if(dist>120||o.plain)return true;
   // Batch all matching panes on this face into a single Canvas paint.
   for(const [color,panes,limit=120] of o.details??(o.details=detailWall(o))){
     if(dist>limit)continue;
     let started=false;
     for(const pts of panes)if(trace(pts,started))started=true;
     if(!started)continue;
     g.fillStyle=color==='light'?(night||dusk?'#ffdf94':'#587783'):tint(color,light);
     g.fill();
     if(color==='#3b5260'&&dist<62){
       const high=project(...o.wall[3]),low=project(...o.wall[0]);
       if(high&&low&&Math.abs(high.y-low.y)>3)windowWash(o,high,low);
     }
   }
   return true;
 }
 for(const lot of lots)if(!isField(lot)&&lot.id!=='magnolia')building(lot);
 // Draw the same treads that support the student in 3D. Split surfaces
 // into small spans so a near riser never paints over the whole student.
 function surfaceFace(pts,color){
  const x=pts.reduce((a,p)=>a+p[0],0)/pts.length,z=pts.reduce((a,p)=>a+p[2],0)/pts.length;
  objects.push({bridge:color,pts,x,z,size:3});
 }
 groundsFaces(surfaceFace);
 const library=places.find(p=>p.id==='library');
 for(const e of libraryEntries){
  const xyz=([u,y,v])=>{const [x,z]=localToWorld(library,u,v);return [x,y,z]};
  libraryRails(e,([u,a,z],[,b,v],r)=>{
   const q=z===v?[0,r]:[r,0];
   surfaceFace([[u,a-q[0],z-q[1]],[u,b-q[0],v-q[1]],[u,b+q[0],v+q[1]],[u,a+q[0],z+q[1]]].map(xyz),'#293334');
   if(z===v)surfaceFace([[u-r,a,z],[u-r,b,v],[u+r,b,v],[u+r,a,z]].map(xyz),'#343e3e')
  })
 }
 const hallK=places.find(p=>p.id==='kirkland');
 kirklandLite((points,colour)=>surfaceFace(points.map(([u,y,v])=>{
  const [x,z]=localToWorld(hallK,u,v);return [x,y,z]
 }),'#'+colour.toString(16).padStart(6,'0')));
 for(const t of flights){
  if(t.id==='alumni'&&t.n===1)continue; // terrace built by alumniLite
  const P=(u,y,v)=>[t.x+t.c*u+t.s*v,y,t.z-t.s*u+t.c*v];
  const parts=Math.ceil(t.half*.8),steps=t.n||1;
  const edge=(i,u)=>t.curve?(t.length+(i-steps)*t.curve)*(1-(u/t.half)**2):t.length*i/steps;
  for(let k=0;k<parts;k++){
   const l=t.half*(2*k/parts-1),r=t.half*(2*(k+1)/parts-1);
   for(let i=0;i<steps;i++){
    const y=t.base+t.rise*(1-i/steps),bottom=y-t.rise/steps;
    const a=P(l,y,i?edge(i,l):-t.back),b=P(r,y,i?edge(i,r):-t.back);
    const c=P(r,t.n?y:bottom,edge(i+1,r)),d=P(l,t.n?y:bottom,edge(i+1,l));
    if(t.n>1&&!t.curve){
     const m=P(l,y,edge(i+1,l)-.035),n=P(r,y,edge(i+1,r)-.035);
     surfaceFace([a,b,n,m],i%2?'#dfd4c1':'#e9dfd1');
     surfaceFace([m,n,c,d],'#a9947d');
    }else surfaceFace([a,b,c,d],i%2?'#e1d7c5':'#e9dfd1');
    surfaceFace([c,d,[d[0],bottom,d[2]],[c[0],bottom,c[2]]],'#a3907c');
   }
  }
 }
 for(const t of terrainWalls){
  if(t.curved||t.id==='usn'||t.id==='rand'||t.id==='alumni'||t.id==='library'||t.w>2.5||t.w<.1)continue;
  const P=(u,y,v)=>[t.x+t.c*u+t.s*v,y,t.z-t.s*u+t.c*v];
  const top=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>P(u*t.w/2,t.h,v*t.d/2));
  for(let i=0;i<4;i++){
   const a=top[i],b=top[(i+1)%4];
   surfaceFace([a,b,[b[0],0,b[2]],[a[0],0,a[2]]],i%2?'#b4987b':'#b6a286');
  }
  surfaceFace(top,'#e1d7c5');
 }
 for(const p of fields){
   for(const row of obstacles)if(!row.rings&&row.id===p.id){
     const [x,z,w,d,a=0]=row;
     if(p.id==='stadium'){
       const [u,v]=toLocal(p,x,z);
       building({x,z,w,d,a,h:12,id:'stand',natchezStand:d>p.w*.72&&w<p.d*.23,name:u<0?p.name:'VANDERBILT',signSide:v>p.d/4?1:undefined,offset:-Math.sign(u)});
     }else{
       const id=d>5&&w>5?'stand':w<10&&d<2?'gate':'fence';
       building({x,z,w,d,a,h:row.h,id});
     }
   }
   if(p.id==='hawkins'){
     const [x,z]=localToWorld(p,0,2-p.d/2);
     building({x,z,w:22.5,d:1.56,a:p.a,h:14,id:'scoreboard',name:p.name});
   }
 }

 let n=0;
 plantGardens((x,z,h,habit)=>{h=cityTreeHeight(x,z,h);if(h<2.1)return;objects.push({x,z,size:h,tree:true,index:treeIndex(habit,(n++)%3)});shade(x,z,h*.36)},
 (x,z,h)=>objects.push({x,z,size:h,shrub:images[5]}));
 for(const {x,z,h,baseY} of galleryShrubs)objects.push({x,z,size:h,baseY,shrub:images[5]});
 setTourTrees(objects.filter(o=>o.tree));
 grid=null;mask.width=mask.height=0;
 function skyBackground(yaw) {
   const horizon=centerY+f*sp/cp;
   const gradient=g.createLinearGradient(0,horizon-1.12*f,0,horizon);
   const colors=climate.sky;
   gradient.addColorStop(0,colors[0]);gradient.addColorStop(.72,colors[1]);gradient.addColorStop(1,colors[2]);
   g.fillStyle=gradient;g.fillRect(0,0,w,h);
   function skyPoint(a,v) {
     const u=cos(a-yaw), k=u*cp+v*sp;
     return k>.1 ? [centerX+sin(a-yaw)*f/k,centerY+(u*sp-v*cp)*f/k] : null;
   }
   if(night&&!climate.cover)for(const star of stars){
     const point=skyPoint(star.a,star.v);
     if(point){
       g.fillStyle='#fff5d1';g.fillRect(point[0],point[1],star.size,star.size);
     }
   }
   const sun=climate.cover?null:skyPoint(climate.az,climate.alt);
   if(sun) {
     const [x,y]=sun;
     const glow=g.createRadialGradient(x,y,0,x,y,.32*f);
     glow.addColorStop(0,night?'#eeefff75':'#ffefbccc');glow.addColorStop(1,'#fff1cb00');
     g.fillStyle=glow;g.fillRect(x-f*.32,y-f*.32,f*.64,f*.64);
     g.beginPath();g.arc(x,y,(dusk?.071:.043)*f,0,tau);g.fillStyle='#fff9df';g.fill();
   }
   if(!night||climate.cover)for(const cloud of clouds) {
     const point=skyPoint(cloud.a+now*(.001+.003*climate.cover),cloud.v);
     if(!point)continue;
     const [x,y]=point, t=cloud.w*f*(1+.8*climate.cover);
     g.fillStyle=climate.cloud+(climate.cover?'48':dusk?'55':'98');
     g.beginPath();
     for(let i=-2;i<=2;i++) {
       g.moveTo(x+i*t*.38,y);g.ellipse(x+i*t*.38,y,.5*t,t*(.27-.08*abs(i)),0,0,tau);
     }
     g.fill();
   }
   if(horizon>-20&&horizon<h+f*.42) {
     const start=Math.floor(yaw/.018);
     for(let i=start-68;i<=start+68;i++) {
       const p=skyPoint(i*.018,.022+sin(i*.7)*.007+sin(i*.14)*.01);
       if(p){
         g.fillStyle=night?'#273544':dusk?'#8c7658':'#8ba47e';
         g.fillRect(p[0]-.022*f,p[1],.046*f,horizon-p[1]+2);
       }
     }
   }
   if(horizon<h){
     const grd=g.createLinearGradient(0,Math.max(-h,horizon),0,h);
     const grass=climate.grass;
     grd.addColorStop(0,grass[0]);grd.addColorStop(.36,grass[1]);grd.addColorStop(1,grass[2]);
     g.fillStyle=grd;g.fillRect(0,max(0,horizon)-.5,w,h);
   }
 }
 // Match the WebGL horizon and exponential visibility using cached Canvas colours.
 const haze=new Map();
 let horizonRGB=[183,202,211];
 function tint(c,level) {
   if(!level||c.length!==7)return c;
   let table=haze.get(level);
   if(!table){table={};haze.set(level,table)}
   if(!table[c]){
     const distance=Math.max(0,level)*17+34;
     const fog=1-Math.exp(-((distance*climate.haze)**2));
     const v=parseInt(c.slice(1),16),a=level>0?Math.min(.89,fog):0,k=level<0?.8:1-a;
     table[c]='rgb('+[v>>16,(v>>8)&255,v&255].map((x,i)=>Math.round(k*x+a*horizonRGB[i])).join(',')+')';
   }
   return table[c];
 }
 function architecture(o,dist) {
   const level=min(13,max(0,Math.floor((dist-34)/17)));
   for (const face of Y<o.H?o.low:o.faces) {
     if(face.roof){if(Y>face.top)polygon(face.roof,tint(face.color||'#837b70',level));continue}
     const [x,,z]=face.center;
     if((X-x)*face.dirx+(Z-z)*face.dirz<0)continue;
     const light=level||((face.dirx*.65+face.dirz)<0?-1:0);
     for(const [color,pts,cutoff,text] of face.list){
       if(dist>cutoff)continue;
       if(color==='label'){
         const a=project(...pts[0]),b=project(...pts[1]),d=project(...pts[2]);
         if(!a||!b||!d||b.x-a.x<42)continue;
         g.save();g.translate((a.x+b.x)/2,(a.y+b.y)/2);
         g.rotate(Math.atan2(b.y-a.y,b.x-a.x));g.fillStyle='#fff2cb';
         g.textAlign='center';g.textBaseline='middle';
         g.font='bold '+max(6,min(54,(a.y+b.y-2*d.y)))+'px Georgia';
         g.fillText(text,0,0,hypot(a.x-b.x,a.y-b.y));g.restore();
       }else polygon(pts,color==='light'?(night||dusk?'#ffdf94':'#587783'):tint(color,light));
     }
   }
 }
 function drawVehicle(o,dist){
   g.globalAlpha=1;
   const light=min(6,Math.floor(dist/21));
   for(const part of vehicleFaces(o))polygon(part.points,tint(part.color,light),part.holes)
 }
 function lamppost(o) {
   const base=nursingGrade(o.x,o.z),p=project(o.x,base,o.z),q=project(o.x,base+lensHeight,o.z);
   if(!p||!q||q.y>=p.y)return;
   const t=hypot(q.x-p.x,p.y-q.y)/88.5;
   if(climate.lamps>.02){
    const edge=(x,z)=>project(x,nursingGrade(x,z)+.045,z);
    const a=edge(o.x+3.6,o.z),b=edge(o.x,o.z+3.6);
    if(a&&b&&p.depth>3.7){
     g.save();g.transform(a.x-p.x,a.y-p.y,b.x-p.x,b.y-p.y,p.x,p.y);
     const pool=g.createRadialGradient(0,0,0,0,0,1);pool.addColorStop(0,'#ffe5ac4c');pool.addColorStop(.52,'#ffe5ac22');pool.addColorStop(1,'#ffe5ac00');
     g.globalAlpha=climate.lamps;g.fillStyle=pool;g.fillRect(-1,-1,2,2);g.restore()
    }
   }
   g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(q.x-p.x,p.y-q.y));g.scale(t,t);
   const metal='#243235';
   g.fillStyle=metal;
   g.fillRect(-1.45,-84,2.9,84);g.fillRect(-3.2,-20,6.4,20);g.fillRect(-4.5,-3,9,3);
   g.fillRect(-6,-96,12,15);g.fillRect(-8,-97,16,3);
   g.beginPath();g.moveTo(-8,-96);g.lineTo(0,-104);g.lineTo(8,-96);g.fill();
   if(o.flag){
     g.save();g.scale(o.flag,1);g.fillStyle='#19252c';g.fillRect(1,-75,17,32);
     g.fillStyle='#e8c071';g.fillRect(2,-74,15,1);g.fillRect(2,-46,15,1);
     g.font='bold 15px Georgia';g.textAlign='center';g.fillText('V',9,-55);g.restore();
   }
   g.fillStyle=night||dusk?'#ffda70':'#fff4cd';g.fillRect(-4.6,-94,9.2,11);
   if(climate.wet&&climate.lamps>.02){
     const glow=g.createRadialGradient(0,-84,0,0,-84,16);
     glow.addColorStop(0,'#ffe5bc35');glow.addColorStop(1,'#ffe0ad00');
     g.fillStyle=glow;g.fillRect(-31,-119,62,62);
   }
   g.restore();
 }
 const steps=new Map();
 function footSwing(o){
   const key=o.player?'player':o.variant??o.i;
   let step=steps.get(key);
   if(!step){step={x:o.x,z:o.z,phase:(o.i||0)*2.3,time:now,weight:0};steps.set(key,step)}
   const dt=Math.min(.14,Math.max(0,now-step.time)),delta=Math.hypot(o.x-step.x,o.z-step.z);
   const distance=delta<1.25?Math.min(delta,(o.speed||0)*dt*1.3):0;
   step.phase=(step.phase+distance*5.95)%tau;
   step.weight+=((dt?Math.min(1,distance/dt):0)-step.weight)*(1-Math.exp(-dt*15));
   step.x=o.x;step.z=o.z;step.time=now;
   return Math.sin(step.phase)*step.weight;
 }
 function person(o) {
   const p=project(o.x,o.y||0,o.z), q=project(o.x,(o.y||0)+1.83,o.z);
   if (!p||!q||q.y>=p.y)return;
   const t=(p.y-q.y)/100*(o.familyLook?.scale??1);
   if(t>h*.04)return;
   g.save();g.translate(p.x,p.y);g.scale(t,t);
   const bike=o.mode==='bike', cart=o.mode==='cart', board=o.mode==='scooter',skate=o.mode==='skate',walk=!bike&&!cart&&!board&&!skate;
   const swing=skate?0:walk?footSwing(o):sin(now*8+o.i)*min(1,abs(o.speed||0)*.9);
   const look=o.player?o.avatar||defaultLook:o.familyLook||classmateLook(o.variant);
   const raincoat=(bike||board||skate)&&climate.wet;
   const clothes=resolveWear(look,climate);
   const coat=raincoat?'#ffbf32':clothes.color,skin=skinColors[look.skin],hair=hairColors[look.hairColor];
   const summer=shortSleeve(clothes.top),winter=clothes.top==='winter';
   const sleeve=sleeveless(clothes.top)?skin:clothes.top==='fall'||clothes.top==='vest'?'#fff1d8':coat;
   const skort=clothes.bottom==='skort',skirt=skort||clothes.bottom==='skirt';
   const bare=clothes.bottom==='shorts'||clothes.bottom==='boardshorts'||skirt&&!clothes.winter;
   const heading=o.player?o.face:o.yaw;
   const face=!!o.chat||(s*sin(heading)+co*cos(heading))<0;
   const waving=walk&&!o.chat&&(o.waving||o.waveUntil>now);
   const ellipse=(x,y,w,h,c)=>{g.beginPath();g.fillStyle=c;g.ellipse(x,y,w,h,0,0,tau);g.fill()};
   function block(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
   g.beginPath();g.ellipse(0,0,cart?57:21,6,0,0,tau);g.fillStyle='#27293466';g.fill();
   if(o.player&&o.incident?.fall){
     const k=o.incident.fall;g.translate(0,-12*k);g.rotate(-k*1.47)
   }
   const kick=skate?Math.sin(Math.PI*(o.skatePhase||0))**2:0;
   if(skate){
     const finish=decks[deckId(o.skateFinish)];
     for(const n of [-1,1]){
       for(const j of [-1,1]){
         ellipse(n*15+j*2.5,-2.3,2.7,2.7,finish.wheel);
         ellipse(n*15+j*2.5,-2.3,1.3,1.3,finish.base)
       }
       block(n*15-3,-6,6,3,'#797e86')
     }
     ellipse(0,-6,25,3,finish.edge);ellipse(0,-7.5,24,2,finish.grip);
     for(const n of [-1,1]){
       block(n*17-1.5,-8.5,3,3,finish.edge);
       g.save();g.translate(n*2,-7.5);g.rotate(-n*.85);block(-2.7,-.7,5.4,1.4,finish.edge);g.restore()
     }
     g.translate(0,-7)
   }
   if(board){
     const tint=o.rentalColor||'#26c7ab';
     block(-9,-13,18,9,'#1f222b');
     block(-9,-8,18,3,tint);
     block(-4,-10,8,11,'#20242a');
     block(-2,-61,4,47,tint);
     block(-26,-64,52,5,'#22262b');
     block(-20,-65,40,3,tint);
     block(-24,-64,3,4,tint);block(21,-64,3,4,tint);
     g.translate(0,-9)
   }
   if(bike) {
     block(-3,-43,6,41,'#181f24');block(-25,-54,50,4,'#242832');
     const tint=o.rentalColor||'#ace445';
     block(-5,-39,10,24,tint);block(-9,-43,18,6,tint);block(-22,-56,44,3,tint);
     block(-3,-36,6,4,'#cf4c31');
   }
   if(!cart){
   for(const k of [-1,1]){
     const dx=skate?k*8+(k>0?kick*3:0):board?k*4:k*7+(walk?0:k*2),dy=skate?(k>0?kick*7:0):board?-1:k*swing*(walk?5:10)-(bike?10:0);
     const fabric=skirt&&clothes.winter?'#302f41':clothes.bottomColor;
     const leg=clothes.bottom==='wide'?7:clothes.bottom==='cargo'?6:5;
     block(dx-leg,-43,leg*2,bare?18:39+dy,fabric);
     if(clothes.bottom==='cargo'){
       block(dx+(k===1?0:-8),-32,8,10,fabric);
       block(dx+(k===1?0:-8),-31,8,2,'#17203b66')
     }
     if(clothes.bottom==='joggers'){
       block(dx+k*3-1,-42,2,30+dy,'#fff4df');
       block(dx-5,-11+dy,10,4,'#17203b55')
     }
     if(bare)block(dx-4,-25,8,19+dy,skin);
     if(clothes.bottom==='shorts')block(dx-5,-28,10,1.5,'#e6d4b6');
     if(clothes.bottom==='boardshorts'){
       block(dx-5,-30,10,8,fabric);
       block(dx-5,-26,10,1.5,'#ffefd4');block(dx-5,-24,10,2,'#171a2d6c');
       block(dx+k*4-1,-41,2,17,'#ffefd4')
     }
     liveShoe(block,clothes,dx,dy,skin,bare,k,ellipse);
     if(board){
       block(k*15-3,-71,6,18,sleeve);ellipse(k*15,-53,3.8,4.8,winter?'#263644':skin)
     }else if(skate){
       g.save();g.translate(k*13,-70);g.rotate(-k*(.38+.35*min(1,o.speed)+kick*.2));
       block(-3,0,6,26,sleeve);if(summer)block(-3,11,6,15,skin);
       ellipse(0,27,3.7,4.7,skin);g.restore()
     }else if(waving&&k===(face?-1:1)){
       g.save();g.translate(k*14,-70);g.rotate(-k*1.89);
       block(-3,-1,6,16,sleeve);g.translate(0,14);g.rotate(-k*(1.12+.37*sin(now*9)));
       block(-3,-2,6,17,summer?skin:sleeve);ellipse(0,17,4.2,5,skin);g.restore()
     }else{
       block(k*15-3,-71,6,28-dy*.55,sleeve);if(summer)block(k*15-3,-59,6,15-dy*.55,skin);
       ellipse(k*15,-41-dy*.55,3.8,4.8,skin);
     }
   }
   if(skirt){
     g.save();
     const hem=bike?-28:skort?-27:-21,flare=skort?15:bike?16:18,shift=walk?swing*1.3:0;
     g.fillStyle=clothes.bottomColor;g.beginPath();g.moveTo(-11,-44);g.lineTo(11,-44);g.lineTo(flare+shift,hem);
     g.quadraticCurveTo(shift,hem+4,-flare+shift,hem);g.closePath();g.fill();
     if(!skort)for(const j of [-2,-1,0,1,2]){
      g.fillStyle='#14203f44';g.beginPath();g.moveTo(j*3.5,-42);g.lineTo(j*5+shift-1.7,hem);g.lineTo(j*5+shift+1,hem);g.fill()
     }
     g.strokeStyle='#f5e6ca';g.lineWidth=1.15;g.beginPath();g.moveTo(-flare+shift+1,hem-2);
     g.quadraticCurveTo(shift,hem+2,flare+shift-1,hem-2);g.stroke();g.restore()
   }
   paintLite(g,look,clothes,face,bike||board||skate,o.talking);
   if(raincoat){
     g.fillStyle=coat;g.beginPath();
     for(const [x,y] of [[-16,-72],[0,-79],[16,-72],[18,-36],[-18,-36]])g.lineTo(x,y);
     g.closePath();g.fill();
     block(-17,-57,34,3,'#fffada');block(-18,-42,36,3,'#fffada');
     ellipse(0,-72,15,12,'#bf7421');ellipse(0,-74,14,12,coat);
     g.strokeStyle='#fffada';g.lineWidth=1.4;g.beginPath();g.moveTo(-6,-73);g.lineTo(0,-65);g.lineTo(6,-73);g.stroke();
   }
   if(bike||board||skate){
     ellipse(0,-100,14.5,10,raincoat?'#21303b':coat);block(-14,-99,28,3,'#1c2b3c');
     if(board){ellipse(0,.33,5.35,3.32,'#26303a');block(-4,-.56,8,2.44,'#ff6442')}
     for(const k of [-1,1])ellipse(k*4,-106,1.61,2.6,'#1c2b3c')
   }
   if(walk&&climate.wet&&!o.chat&&!interior){block(16,-115,1.5,71,'#4a4142');ellipse(3,-115,35,7,coat)}
   }
   if(cart){
     const curve=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
     // The lightweight renderer views the same two-tone runabout from behind.
     curve(-35,-101,70,24,12,'#f6f1de');
     for(const k of [-1,1]){
       curve(k*34-5,-24,10,24,4,'#202631');
       curve(k*41-7,-61,14,8,4,'#f8efd8');
     }
     curve(-38,-99,76,80,15,'#252e38');
     curve(-34,-94,68,45,11,'#3a5b70');
     curve(-35,-96,70,9,4,'#f8eed5');
     curve(-12,-89,24,3,1,'#ff4d35');
     for(const k of [-1,1]){
       curve(k*17-12,-69,24,26,7,'#1e2c38');
       curve(k*17-8,-73,16,10,4,'#202b34')
     }
     ellipse(-17,-77,8,8,hair);
     curve(-41,-52,82,40,10,'#dcaa46');
     curve(-41,-25,82,13,6,'#1c252e');
     curve(-32,-20,64,2,1,'#b5c1ca');
     curve(-15,-42,30,12,2,'#273544');
     block(-11,-40,22,8,'#f7f0ce');
     for(let j=-3;j<=3;j++)block(j*2.6,-38,1.2,4,'#364342');
     for(const k of [-1,1]){
       curve(k*30-7,-47,14,13,4,'#932f30');
       curve(k*30-6,-45,12,5,2,'#ff5144');
       block(k*30-4,-38,8,2,'#ffcb8d')
     }
   }
   g.restore();
 }
 // The room meshes are static. Bake instance matrices and directional shading
 // once, then use a small inverse-depth buffer for the moving camera. Reuse
 // the canvas textures for signs, artwork, glazing, floorboards and shadows.
 let interior=null;
 function bakeRoom(room){
   const batches=[],maps=new Map(),surface=document.createElement('canvas');
   const rgb=v=>min(255,Math.round(255*(v<.00313?12.92*v:1.055*v**(1/2.4)-.055)));
   for(const mesh of room.scene.children){
     if(!mesh.isInstancedMesh)continue;
     const geo=mesh.geometry,mat=mesh.material,img=mat.map?.image;
     if(img&&!maps.has(img)){
       const {width,height}=img;
       const data=img.getContext('2d').getImageData(0,0,width,height).data;
       maps.set(img,{width,height,pixels:new Uint32Array(data.buffer)});
     }
     const tex=maps.get(img),{position:p,uv}=geo.attributes,index=geo.index.array;
     const m=mesh.instanceMatrix.array,c=mesh.instanceColor?.array;
     const coords=new Float32Array(mesh.count*p.count*3),colors=new Uint32Array(mesh.count*index.length/3);
     const bounds=new Float32Array(mesh.count*4);
     for(let i=0;i<mesh.count;i++){
       const b=i*16,base=i*p.count*3;
       const red=rgb(mat.color.r*(c?c[i*3]:1)),green=rgb(mat.color.g*(c?c[i*3+1]:1)),blue=rgb(mat.color.b*(c?c[i*3+2]:1));
       let radius=0;
       for(let j=0;j<p.count;j++){
         const a=base+j*3,x=p.getX(j),y=p.getY(j),z=p.getZ(j);
         let r=0;
         for(let k=0;k<3;k++){
           const d=x*m[b+k]+y*m[b+4+k]+z*m[b+8+k];
           r+=d*d;coords[a+k]=d+m[b+12+k];
         }
         radius=max(radius,r);
       }
       bounds.set([m[b+12],m[b+13],m[b+14],Math.sqrt(radius)],i*4);
       if(tex)continue;
       for(let j=0;j<index.length;j+=3){
         const a=base+index[j]*3,d=base+index[j+1]*3,e=base+index[j+2]*3;
         const ax=coords[d]-coords[a],ay=coords[d+1]-coords[a+1],az=coords[d+2]-coords[a+2];
         const bx=coords[e]-coords[a],by=coords[e+1]-coords[a+1],bz=coords[e+2]-coords[a+2];
         const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
         const length=hypot(nx,ny,nz)||1;
         const light=mat.isMeshBasicMaterial?1:.755+.26*max(0,(-.61*nx+.78*ny-.08*nz)/length)+.17*max(0,(.55*nx+.32*ny+.76*nz)/length);
         colors[(i*index.length+j)/3]=(mat.opacity*255<<24)|(min(255,blue*light)<<16)|(min(255,green*light)<<8)|min(255,red*light);
       }
     }
     batches.push({coords,index,uv,colors,tex,transparent:mat.transparent,bounds,count:p.count});
   }
   batches.sort((a,b)=>Number(a.transparent)-Number(b.transparent));
   return {room,batches,surface,ctx:surface.getContext('2d')}
 }
 function rasterize(cache,key,dynamic,finish=0,closed=false,exiting=false){
   const scale=min(1,Math.sqrt([255000,396000,610000][quality]/(w*h)));
   const W=max(1,Math.round(w*scale)),H=max(1,Math.round(h*scale));
   const {surface,ctx,batches}=cache;
   if(!cache.frame||surface.width!==W||surface.height!==H){
     surface.width=W;surface.height=H;
     cache.frame=ctx.createImageData(W,H);cache.depth=new Float32Array(W*H);
     cache.pixels=new Uint32Array(cache.frame.data.buffer)
   }
   const {pixels,depth}=cache;
   depth.fill(0);pixels.fill(exiting?0:0xffb4d0e4);
   const fx=f*W/w,fy=f*H/h,cx=centerX*W/w,cy=centerY*H/h,near=.09;
   const vertices=Array.from({length:4},()=>({})),clipped=Array.from({length:4},()=>({}));
   // Interpolate inverse depth and texture coordinates over each scanline.
   function triangle(a,b,c,color,tex,blend){
     if((b.x-a.x)*(c.y-a.y)>=(c.x-a.x)*(b.y-a.y))return;
     let tmp;
     if(b.y<a.y){tmp=b;b=a;a=tmp}
     if(c.y<b.y){tmp=b;b=c;c=tmp}
     if(b.y<a.y){tmp=b;b=a;a=tmp}
     const y0=max(0,Math.ceil(a.y)),y1=min(H,Math.ceil(c.y));
     if(y0>=y1)return;
     for(let y=y0;y<y1;y++){
       const lo=y<b.y?a:b,hi=y<b.y?b:c;
       const t=(y-a.y)/(c.y-a.y),q=(y-lo.y)/(hi.y-lo.y);
       const xL=a.x+t*(c.x-a.x),xR=lo.x+q*(hi.x-lo.x);
       const start=max(0,Math.ceil(min(xL,xR))),end=min(W,Math.ceil(max(xL,xR)));
       if(start>=end)continue;
       const left=a.d+t*(c.d-a.d);
       const step=(lo.d+q*(hi.d-lo.d)-left)/(xR-xL);
       let d=left+step*(start-xL);
       let du=0,dv=0,u=0,v=0;
       if(tex){
         u=a.u+t*(c.u-a.u);v=a.v+t*(c.v-a.v);
         du=(lo.u+q*(hi.u-lo.u)-u)/(xR-xL);dv=(lo.v+q*(hi.v-lo.v)-v)/(xR-xL);
         u+=du*(start-xL);v+=dv*(start-xL)
       }
       for(let at=y*W+start,to=y*W+end;at<to;at++,d+=step,u+=du,v+=dv){
         if(depth[at]>=d)continue;
         let col=color;
         if(tex){
           const tx=min(tex.width-1,max(0,u/d|0)),ty=min(tex.height-1,max(0,v/d|0));
           col=tex.pixels[ty*tex.width+tx]
         }
         if(!blend){pixels[at]=col;depth[at]=d}
         else{
           pixels[at]=overPixel(col,pixels[at]);

         }
       }
     }
   }
   const kx=max(cx,W-cx)/fx,ky=max(cy,H-cy)/fy;
   // Foreground leaves use the same inverse-depth tests as the room. During
   // entry the avatar is skinned, then eases back to the lighter room sprite.
   // While the opaque doors are closed they hide every interior surface.
   const draw=dynamic?(closed?dynamic:[...batches,...dynamic]).sort((a,b)=>
     Number(a.transparent)-Number(b.transparent)||Number(!!a.avatar)-Number(!!b.avatar)):batches;
   for(const {coords,index,uv,colors,tex,transparent,bounds,count,avatar} of draw){
     let saved;
     if(avatar&&finish){
       if(!cache.saved||cache.saved.length!==pixels.length)cache.saved=new Uint32Array(pixels.length);
       saved=cache.saved;saved.set(pixels)
     }
     for(let i=0;i<bounds.length;i+=4){
       const dx=bounds[i]-X,dy=bounds[i+1]-Y,dz=bounds[i+2]-Z,r=bounds[i+3];
       const ahead=dx*s-dz*co,z=ahead*cp+dy*sp;
       if(z+r<near||abs(dx*co+dz*s)>r+(z+r)*kx||abs(ahead*sp-dy*cp)>r+(z+r)*ky)continue;
       const base=i/4*count*3;
       for(let j=0;j<index.length;j+=3){
         let n=0,mask=15;
         for(let k=0;k<3;k++){
           const m=index[j+k],at=base+3*m,x=coords[at]-X,y=coords[at+1]-Y,z=coords[at+2]-Z,t=x*s-z*co,p=vertices[k];
           p.x=(x*co+z*s)*fx;p.y=(t*sp-y*cp)*fy;p.d=t*cp+y*sp;
           p.u=tex?uv.getX(m)*tex.width:0;p.v=tex?(1-uv.getY(m))*tex.height:0;
           if(p.d>=near)n++;
           mask&=(p.x<-cx*p.d?1:0)|(p.x>(W-cx)*p.d?2:0)|(p.y<-cy*p.d?4:0)|(p.y>(H-cy)*p.d?8:0);
         }
         if(!n||mask)continue;
         let points=vertices;
         if(n!==3){
           points=clipped;n=0;
           for(let k=0;k<3;k++){
             const a=vertices[(k+2)%3],b=vertices[k];
             if((a.d<near)!==(b.d<near)){
               const p=clipped[n++],t=(near-a.d)/(b.d-a.d);
               p.x=a.x+(b.x-a.x)*t;p.y=a.y+(b.y-a.y)*t;p.d=near;
               p.u=a.u+(b.u-a.u)*t;p.v=a.v+(b.v-a.v)*t
             }
             if(b.d>=near)Object.assign(clipped[n++],b);
           }
         }
         for(let k=0;k<n;k++){
           const p=points[k];
           p.d=1/p.d;p.x=p.x*p.d+cx;p.y=p.y*p.d+cy;p.u*=p.d;p.v*=p.d;
         }
         const col=colors[(i/4*index.length+j)/3];
         triangle(points[0],points[1],points[2],col,tex,transparent);
         if(n===4)triangle(points[0],points[2],points[3],col,tex,transparent)
       }
     }
     if(saved){
       const k=Math.round(256*finish),j=256-k;
       for(let at=0;at<pixels.length;at++){
         const a=saved[at],b=pixels[at];
         if(a!==b)pixels[at]=0xff000000|((((a&0xff00ff)*k+(b&0xff00ff)*j)>>>8)&0xff00ff)|((((a&0xff00)*k+(b&0xff00)*j)>>>8)&0xff00)
       }
     }
   }
   ctx.putImageData(cache.frame,0,0);cache.key=key;
 }
 // Draw an aerial roof patch only when all of its perimeter is in front
 // of the camera. The solid roof remains available at grazing angles.
 function roofPhoto(o,city=false){
  const [ox,oz,width,height]=city?cityImageBounds:[-1000,-1000,2000,2000];
  const image=city?cityAerialImage():aerialImage();if(!image.complete||!image.naturalWidth)return;
  if(!Number.isFinite(o.radius)||!Number.isFinite(o.H))return;
  const points=[o.roof,...(o.holes||[])].map(r=>r.map(p=>project(...p)));
  if(points.some(r=>r.some(p=>!p)))return;
  const cx=o.x,cz=o.z,a=project(cx,o.H,cz),b=project(cx+1,o.H,cz),c=project(cx,o.H,cz+1);
  if(!a||!b||!c)return;
  g.save();g.beginPath();
  for(const r of points){g.moveTo(r[0].x,r[0].y);for(const p of r.slice(1))g.lineTo(p.x,p.y);g.closePath()}
  g.clip('evenodd');g.transform(b.x-a.x,b.y-a.y,c.x-a.x,c.y-a.y,a.x,a.y);
  const radius=o.radius+1,left=Math.max(ox,cx-radius),top=Math.max(oz,cz-radius);
  const w=Math.min(ox+width,cx+radius)-left,h=Math.min(oz+height,cz+radius)-top,k=image.naturalWidth/width;
  if(w>0&&h>0)g.drawImage(image,(left-ox)*k,(top-oz)*k,w*k,h*k,left-cx,top-cz,w,h);
  g.restore()
 }
 let cityRoofPalette;
 function roofTone(o){
  if(!cityRoofPalette){
   const image=cityAerialImage();if(!image.complete||!image.naturalWidth)return o.bridge;
   const c=document.createElement('canvas');c.width=1024;c.height=768;
   const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,c.width,c.height);
   cityRoofPalette=ctx.getImageData(0,0,c.width,c.height).data
  }
  const i=4*(1024*Math.max(0,Math.min(767,Math.floor((o.z+2752)/5)))+Math.max(0,Math.min(1023,Math.floor((o.x+1984)/5))));
  return o.tone||=(('#'+[0,1,2].map(c=>cityRoofPalette[i+c].toString(16).padStart(2,'0')).join('')))
 }
 function indoor(state,npcs,chat,follow,back,dynamic=null){
   if(interior?.room!==state.room)interior=bakeRoom(state.room);
   const key=[X,Y,Z,s,co,cp,sp,centerX,centerY,w,h,f].join(',');
   const closed=dynamic&&state.entry.open===0&&Z>12.2;
   if(dynamic||interior.key!==key)rasterize(interior,key,dynamic,state.entry?.finish,closed,state.entry?.exit);
   const {surface,depth}=interior,W=surface.width,H=surface.height;
   g.drawImage(surface,0,0,w,h);
   if(chat)softenBackground();
   if(state.crewPose?.body&&state.crewPose.responders)drawPractice(state.crewPose,now);
   else if(state.crewPose)crewCanvas(state.crewPose,now,project,g);
   if(closed)return;
   const actors=[],speaking=chat&&performance.now()<chat.until;
   npcs.forEach((o,i)=>{
     const focused=o===chat?.person;
     if(chat&&!focused&&hypot(o.x-chat.midX,o.z-chat.midZ)<5)return;
     actors.push({...o,i,y:0,chat:focused,talking:focused&&speaking&&!chat.me})
   });
   if(!state.boardSeated&&(chat||follow&&back>=.45))actors.push({...state,i:0,player:true,y:chat?0:state.y||0,chat:!!chat,talking:speaking&&chat.me});
   for(const a of actors)a.depth=(a.x-X)*s-(a.z-Z)*co;
   actors.sort((a,b)=>b.depth-a.depth);
   for(const o of actors){
     const p=project(o.x,o.y,o.z),q=project(o.x,o.y+1.83,o.z);
     if(!p||!q||q.y>=p.y)continue;
     // Clip each sprite against the depth image so desks and bookcases can
     // hide feet and bodies without hiding a visible face.
     const size=p.y-q.y,L=max(0,Math.floor((p.x-size*.44)*W/w)),R=min(W,Math.ceil((p.x+size*.44)*W/w));
     if(L>=R)continue;
     g.save();g.beginPath();
     const top=max(0,Math.floor((p.y-size*1.21)*H/h)),bottom=min(H,Math.ceil((p.y+size*.1)*H/h));
     for(let y=top;y<bottom;y+=2){
       const d=(cp+(y*h/H-centerY)*sp/f)/max(.06,o.depth-.08);
       let start=-1;
       for(let x=L;x<=R;x++){
         if(x<R&&depth[y*W+x]<d){if(start<0)start=x}
         else if(start>=0){g.rect(start*w/W,y*h/H,(x-start)*w/W,2*h/H+.35);start=-1}
       }
     }
     g.clip();person(o);g.restore();
   }
 }
 // During a door approach, preserve the exterior frame under the threshold
 // while the reader, doors, moving camera and avatar share the room origin.
 let entryView;
 function clearEntry(){
   if(!entryView)return;
   entryView.model.dispose();entryView=null;interior=null;
 }
 function capture(){
   const layer=document.createElement('canvas');
   layer.width=canvas.width;layer.height=canvas.height;
   layer.getContext('2d').drawImage(canvas,0,0);return layer
 }
 function entrance(state,npcs,time){
   const e=state.entry,a=e.actor,c=e.camera;
   if(entryView?.entry!==e){
     clearEntry();
     const outdoor=capture();
     interior=null;
     entryView={entry:e,outdoor,model:liteEntry(e,state.avatar,{...state.climate,weather:'clear'})};
   }
   if(e.exit){
     const frame=exteriorFrame(state,e);
     const owner=entryView,room=interior;
     entryView=null;
     // Transparent pixels in the threshold layer reveal this live frame.
     try{
       render({...frame.state,entry:{camera:frame.camera}},state.outdoorCrowd||[],time);
     }finally{entryView=owner;interior=room}
     if(frame.outside)return;
   }
   const alpha=e.blend??1;
   if(alpha>=1&&!e.block)entryView.outdoor=null;
   X=c.x;Y=c.y;Z=c.z;s=sin(c.yaw);co=cos(c.yaw);sp=sin(c.pitch);cp=cos(c.pitch);
   f=h/(2*Math.tan((w<h?80:71)*PI/360))*(c.zoom||1);
   centerX=w*.5;centerY=h*.5;
   const dynamic=entryView.model.update(time);
   const visitors=e.npcs||(state.room===e.room?npcs:e.room.readers)||[];
   const target={...state,room:e.room,mode:'walk',first:false,...a};
   g.save();
   indoor(target,visitors,null,!!e.exit,4.16,dynamic);
   if(e.finish>0){
     g.globalAlpha=e.finish;
     person({...target,i:0,player:true})
   }
   // Dissolve only the original frame. Two half-transparent passes reveal
   // the daylight behind even a closed hall and cause a short white flash.
   if(alpha<1&&entryView.outdoor){
    g.globalAlpha=1-alpha;g.drawImage(entryView.outdoor,0,0,w,h)
   }
   g.restore()
 }
 let practice;
 function drawPractice(pose,time){
   if(!practice){
     const cast=createPracticeCast(false),surface=document.createElement('canvas');
     practice={cast,compile:bakeCabin(cast.group),surface,ctx:surface.getContext('2d'),batches:[],time:-Infinity}
   }
   if(pose.inside)return;
   if(!pose.practice||pose.mobility||practice.step!==pose.step||time-practice.time>=1/22||practice.w!==w||practice.h!==h||time<practice.time){
     practice.cast.update(pose,time);
     rasterize(practice,'cpr',practice.compile(),0,true,true);
     Object.assign(practice,{step:pose.step,time,w,h})
   }
   // Contact shadows are projected onto the pavement underneath the cast.
   for(const [x,z,r] of pose.practice&&!pose.mobility?[[0,0,.23],[-.85,-.30,.14],...(pose.aed?[[.85,-.37,.14]]:[])]:[]){
     const a=project(pose.body.x+x,.081,pose.body.z+z),b=project(pose.body.x+x+r,.081,pose.body.z+z);
     if(!a||!b)continue;
     const rr=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
     g.save();g.fillStyle='rgba(40,36,31,.14)';g.beginPath();g.ellipse(a.x,a.y,rr*1.45,rr*.8,0,0,Math.PI*2);g.fill();g.restore()
   }
   g.drawImage(practice.surface,0,0,w,h)
 }
 const transport=liteTransit(),traffic=liteTraffic();
 function render(state,npcs,time,day) {
   outdoorLawn=false;
   const cab=state.liftRide?.cabin;
   if(cab){
     const c=cab.view;
     X=c.x;Y=c.y;Z=c.z;s=sin(c.yaw);co=cos(c.yaw);sp=sin(c.pitch);cp=cos(c.pitch);
     f=h/(2*Math.tan((w<h?80:71)*PI/360))*(c.zoom||1);centerX=w*.5;centerY=h*.5;
     const cache=cab.cache??=bakeRoom({scene:{children:[]}});
     const batches=cab.compile??=bakeCabin(cab.scene);
     rasterize(cache,'lift',batches());g.drawImage(cache.surface,0,0,w,h);
     return
   }
   state=cameraState(state,true);
   if(!state.room&&!state.entry?.local)traffic.tick(state,npcs,time);
   // Match the absolute stop camera in the WebGL renderer. First-person
   // suppresses both the chase offset and rendering the player's vehicle.
   const shot=state.tourShot;
   if(shot)state={...state,...shot,first:true};
   const chat=state.meeting,lens=chat?meetingLens(chat,w,h):null;
   const comparing=state.compare&&w>h,ride=tourLens(state,w,h);
   centerY=h*(.5-(ride?.y??0));
   centerX=w*(.5-(state.incident?.shift??ride?.x??(comparing?.176:0)));
   f=h/(2*Math.tan((w<h?80:71)*PI/360))*(state.zoom||1)*(ride?.zoom??(comparing?.895:1));
   const {season='fall',weather='clear',period=day||'day',hour}=state.climate||{};
   if(!climate||climate.hour!==hour||climate.season!==season||climate.period!==period||climate.weather!==weather){
     const next=skyConditions(season,weather,period,hour);
     if(!climate||next.haze!==climate.haze||next.sky[2]!==climate.sky[2]){
       const rgb=parseInt(next.sky[2].slice(1),16);
       horizonRGB=[rgb>>16,(rgb>>8)&255,rgb&255];haze.clear();
     }
     climate=next;
     canopy=seasonImages(season);
   }
   now=time;night=climate.night;dusk=period==='sunset';
   if(state.entry?.local&&state.entry.room)return entrance(state,npcs,time);
   clearEntry();
   const approach=state.entry;
   const visitor=state.mode==='vandy',cart=visitor||state.mode==='cart',follow=!state.first;
   s=sin(state.yaw);co=cos(state.yaw);
   let pitch=state.pitch||0;
   const cameraFloor=state.room?0:floorOf(state)+(state.y||0);
   const blocked=(a,b,eye=-Infinity)=>state.room?!state.room.clear(a,b,.16):collides(a,b,.16,cameraFloor+eye);
   const orbit=galleryCamera(state,blocked) || (isPlayerOrbit(state)?resolveOrbit(state,blocked):null);
   let back=orbit?.back??(visitor&&follow?7.15:followDistance(state));
   if(!orbit&&follow)for(let d=.32;d<back;d+=.22) {
     if(blocked(state.x-s*d,state.z+co*d)){back=max(.05,d-.34);break}
   }
   X=orbit?.x??state.x-s*back;Z=orbit?.z??state.z+co*back;
   if(orbit){s=sin(orbit.yaw);co=cos(orbit.yaw);pitch=orbit.pitch}
   if(visitor&&!follow&&!shot){
    X+=sin(state.face)*1.08-.317*cos(state.face);
    Z-=cos(state.face)*1.08+.317*sin(state.face)
   }
   Y=shot?shot.y:(state.room||state.drone||state.onBus?0:eyeFloor(state,floorOf(state)))+(state.y||0)+(!follow?(cart?1.47:1.69):(cart?2.65:1.8))+max(0,-sin(pitch)*back);
   if(orbit)Y=(state.room?0:floorOf(state))+(state.y||0)+orbit.target+orbit.lift+(state.room?0:lawnDatum(state.x,state.z)-lawnDatum(X,Z));
   if(chat){
    centerX=lens.centerX;centerY=lens.centerY;f=lens.focal;
    X=chat.x;Z=chat.z;Y=(state.room?0:floorOf(state))+chat.head;
    s=sin(chat.yaw);co=cos(chat.yaw);pitch=chat.pitch;
   }
   if(approach?.camera||state.boardCamera){
     const c=state.boardCamera||approach.camera;
     X=c.x;Y=c.y;Z=c.z;s=sin(c.yaw);co=cos(c.yaw);pitch=c.pitch;
     f=h/(2*Math.tan((w<h?80:71)*PI/360))*(c.zoom||1)
   }
   pitch=max(-1.51,min(1.51,pitch));sp=sin(pitch);cp=cos(pitch);
   if(state.room)return indoor(state,npcs,chat,follow,back);
   interior=null;outdoorLawn=true;Y+=lawnDatum(X,Z);
   skyBackground(state.boardCamera?.yaw??approach?.camera?.yaw??chat?.yaw??orbit?.yaw??state.yaw);
   for (const floor of surfaces) {
     const dx=floor.x-X,dz=floor.z-Z;
     if(dx*dx+dz*dz>=floor.range2)continue;
     const depth=(dx*s-dz*co)*cp-Y*sp;
     if(depth < -floor.radius || abs(dx*co+dz*s)>max(0,depth)*max(centerX,w-centerX)/f+floor.radius*(1+w/f))continue;
     polygon(floor.pts,floor.c,floor.holes);
   }
   updateVerge(X,Y,Z,climate.snow);
   const queue=[];
   function enqueue(o) {
     const x=o.x-X,z=o.z-Z,d=x*s-z*co,t=x*co+z*s;
     const radius=o.size||2,depth=d*cp+((o.top||radius)*.5-Y)*sp;
     if(depth<-radius*1.4||abs(t)>max(0,depth)*.5*w/f+radius*2.1)return;
     const dist=o.footprint?distanceToBuilding(o.footprint,X,Z):hypot(x,z);
     if(dist>(o.faces?390:o.tree?260:o.shrub?93:105))return;
     let sort=o.player&&approach?.camera?-2:dist;
     const house=o.lot;
     if(house&&(X-house.x)*sin(house.a)+(Z-house.z)*cos(house.a)>house.d/2){
       sort=distanceToBuilding(house,X,Z)-.2+dist*.0001;
     }
     queue.push({o,dist,sort});
   }
   const slope=max(centerX,w-centerX)/f;
   drawCity(X,Y,Z,polygon,queue,enqueue);
   if(climate.wet&&!approach){
    roadFilm??=rainField(256);
    roadFilm.update(X,Y,Z,time,climate);
    if(roadFilm.active)drawRainRoad(g,roadFilm,project,X,Z);
   }
   drawSite(X,Z,enqueue);
   enqueueFurniture(X,Z,queue);
   for(const b of wings){
     const dx=b.x-X,dz=b.z-Z;
     if(dx*dx+dz*dz>(390+b.radius)**2)continue;
     const depth=(dx*s-dz*co)*cp+(b.H/2-Y)*sp,r=b.radius+b.H*.5;
     if(depth < -r||abs(dx*co+dz*s)>depth*slope+r*(1+slope))continue;
     let closest=Infinity;
     for(const o of b.walls){
       const u=X-o.x,v=Z-o.z;
       const normal=u*o.nx+v*o.nz;
       if(normal<0)continue;
       const tangent=max(0,abs(u*o.nz-v*o.nx)-o.len*.5);
       const dist=Math.sqrt(normal*normal+tangent*tangent);
       if(dist>390)continue;
       closest=min(closest,dist);
       queue.push({o,dist,sort:dist});
     }
     if(Y>b.H+b.anchor||(b.planes.length&&closest<180)){
       const dist=min(closest,hypot(dx,dz));
       queue.push({o:b,dist,sort:dist-.01});
     }
   }
   for(let i=Math.floor((X-205)/cellWidth);i<=Math.floor((X+205)/cellWidth);i++)
   for(let j=Math.floor((Z-205)/cellWidth);j<=Math.floor((Z+205)/cellWidth);j++)
   for(const o of detailCells.get(i+','+j)||[]){
    const dx=o.x-X,dz=o.z-Z,d2=dx*dx+dz*dz;
    if(d2>(o.detail?105**2:205**2)||(dx*s-dz*co)<-12)continue;
    const dist=Math.sqrt(d2);
    // A deck polygon can extend under the feet although its centre
    // sorts in front of the player. Draw the support before its occupant.
    const support=orbit&&cameraFloor>0&&dist<12&&o.pts.every(q=>q[1]<=cameraFloor+.06);
    queue.push({o,dist,sort:support?Math.max(orbit.back+.02,dist):dist+(o.text?-.22:0)});
   }
   if(state.crewPose&&!state.crewPose.inside)enqueue({...state.crewPose.body,size:2.6,crew:state.crewPose});
   if(state.ambulance)ambulanceFaces(state.ambulance,enqueue);
   traffic.collect(enqueue);
   transport.collect(state,enqueue);
   syncFleet(state.rentalsEnabled);
   const parked=state.tourParked||state.gateCart;
   if(parked&&!visitor&&!state.room)enqueue(parked);
   if(state.rentalsEnabled)for(const vehicle of fleet)if(!vehicle.taken)enqueue(vehicle);
   for(const o of objects)enqueue(o);
   npcs.forEach((person,i)=>{
    if(person.family&&hypot(X-person.x,Z-person.z)<.71)return;
    if(chat&&person!==chat.person&&hypot(person.x-chat.midX,person.z-chat.midZ)<5)return;
    enqueue({...person,i,y:floorOf(person)+(person.boardY||0),chat:chat?.person===person});
   });
   if(approach?.actor)enqueue({...state,...approach.actor,i:0,mode:'walk',player:true});
   else if(!state.boardSeated&&(state.boardCamera||chat||!!orbit||follow&&back>(visitor?2.09:1.15)))enqueue({...state,i:0,player:true,boarding:!!state.boardCamera&&!visitor||undefined,y:floorOf(state)+(chat?0:state.y),...(chat?{mode:'walk',chat:true,speed:0}:{})});
   queue.sort((a,b)=>b.sort-a.sort);
   let blurBoundary=subjectDistance(state,orbit);
   if(blurBoundary)blurBoundary=blurBoundary*1.75+1;
   for(const {o,dist,sort} of queue) {
     if(blurBoundary&&sort<blurBoundary){softenBackground();blurBoundary=0}
     g.globalAlpha=max(.23,1-max(0,dist-56)*.003);
     if(o.crew?.body&&o.crew.responders)drawPractice(o.crew,time);
     else if(o.crew)crewCanvas(o.crew,time,project,g);
     else if(o.fixture){g.globalAlpha=1;drawRoadFixture(o.fixture,X,Y,Z,polygon,project,g,time,night||dusk)}
     else if(o.bridge){
       g.globalAlpha=1;
       if(!o.text){
        const painted=polygon(o.pts,tint(o.photoRoof?roofTone(o):o.bridge,min(9,Math.floor(dist/23))));
        if(painted&&dist<35&&(o.bridge===brickMaterial||o.bridge===grilleMaterial)){
         const [a,b,c]=o.pts,len=hypot(b[0]-a[0],b[2]-a[2]),height=c[1]-b[1];
         if(height>.4)masonryFinish({finish:o.bridge===brickMaterial?'brick':'grille',wall:o.pts,len,H:height,mid:(c[1]+b[1])/2,x:o.x,z:o.z},dist);
        }
       }
       else{
        const [a,b,d]=o.pts.map(p=>project(...p));
        if(!a||!b||!d||b.x-a.x<6)continue;
        g.save();g.translate((a.x+b.x)/2,(a.y+b.y)/2);g.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        const h=max(7,min(62,((a.y+b.y)*.5-d.y)*2)),w=hypot(b.x-a.x,b.y-a.y);
        g.fillStyle=o.bridge;g.fillRect(-w/2,-h/2,w,h);g.fillStyle=o.bridge==='#f2dfb8'?'#765a32':'#ecca81';
        g.textAlign='center';g.textBaseline='middle';g.font='bold '+h*.86+'px Georgia';g.fillText(o.text,0,0,w*.95);g.restore();
       }
     }
     else if(o.cityRoof){g.globalAlpha=1;polygon(o.cityRoof.pts,'#898780',o.cityRoof.holes);if(dist<265)roofPhoto({...o.cityRoof,roof:o.cityRoof.pts,H:o.cityRoof.h},true)}
     else if(o.wall){
       g.globalAlpha=1;const visible=drawWall(o,dist);
       if(visible&&o.surveyed&&dist<205)for(const f of o.surveyed){
        if(!f.text){
         if(!polygon(f.pts,tint(f.color,min(9,Math.floor(dist/25))))||f.finish!=='glass'||dist>57)continue;
         const low=project(...f.pts[0]),high=project(...f.pts[3]);
         if(!low||!high||low.y-high.y<4)continue;
         windowWash(o,high,low);continue
        }
        polygon(f.pts,f.color);const [a,b,,top]=f.pts.map(q=>project(...q));
        if(!a||!b||!top||b.x<a.x+4)continue;
        const height=Math.max(1,hypot(a.x-top.x,a.y-top.y)),width=hypot(b.x-a.x,b.y-a.y);
        g.save();g.translate((top.x+b.x)/2,(top.y+b.y)/2);g.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        g.font='bold '+Math.max(3,height*.76)+'px Arial';g.fillStyle=f.ink;
        g.textAlign='center';g.textBaseline='middle';g.fillText(f.text,0,0,width*.93);g.restore()
       }
     }
     else if(o.roof){
       g.globalAlpha=1;
       const level=min(13,max(0,Math.floor((dist-34)/17)));
       polygon(o.roof,tint(roofColors[o.type],level),o.holes);
       if(dist<210)roofPhoto(o);
       if(o.planes.length&&dist<180){
         for(const face of o.planes){
           const [a,b,c]=face,nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
           const brightness=Math.max(0,Math.min(6,Math.round(2+nx/Math.max(2,Math.hypot(c[0]-a[0],c[2]-a[2]))*.18)));
           polygon(face,tint(roofColors[o.type],Math.min(13,level+brightness)));
         }
       }
     }
     else if(o.faces){g.globalAlpha=1;architecture(o,dist)}
     else if(o.patch){
       const level=min(6,Math.floor(dist/24));
       for(const [pts,color] of o.patch)polygon(pts,tint(color,level))
     }
     else if(o.auto)drawTraffic(o,X,Y,Z,polygon,time,dist,project,g);
     else if(o.bus||o.sign)transport.draw(o,state,project,polygon,g,X,Y,Z);
     else if(o.rental)drawVehicle(o,dist);
     else if(o.lamp)lamppost(o);
     else if(o.shrub) {
       const base=o.baseY??nursingGrade(o.x,o.z),p=project(o.x,base+.47*o.size,o.z);
       if(!p)continue;
       const v=o.size*f/((o.x-X)*s*cp-(o.z-Z)*co*cp+(base+.47*o.size-Y)*sp);
       if(v>0&&v<h*.97)g.drawImage(o.shrub,0,0,384,311,p.x-.77*v,p.y-v*.57,v*1.54,v);
     }
     else if(o.tree){
       const base=nursingGrade(o.x,o.z),p=project(o.x,base+.45*o.size,o.z);
       if(!p||dist<.85)continue;
       const d=(o.x-X)*s-(o.z-Z)*co;
       const scale=o.size*f/(d*cp+(base+.45*o.size-Y)*sp);
       const b=project(o.x,base,o.z),a=project(o.x,base+o.size,o.z);
       if(!b||!a||scale<.1)continue;
       const v=max(scale*.78,b.y-a.y);
       g.drawImage(canopy[o.index],p.x-scale*.44,(b.y+a.y-v)*.5,scale*.88,v);
     } else if(o.mode==='vandy')paintCart(o,project,polygon,g,X,Y,Z);
     else person(o);
   }
   g.globalAlpha=1;
   if(climate.cover||night||dusk||period==='morning'){
     g.fillStyle=night?'rgba(11,21,52,.49)':climate.wet?'rgba(38,59,78,.29)':dusk?'rgba(247,116,52,.14)':
       climate.cover?'rgba(83,110,134,.12)':'rgba(253,199,114,.105)';
     g.fillRect(0,0,w,h);
   }
   drawPrecipitation(g,w,h,climate,time,state.yaw);
   liteWindow(g,w,h,state.onBus);
   if(state.drone?.vehicle){
    const heli=state.drone.vehicle==='heli';
    g.save();g.translate(w*.5,h*.696+3*sin(time*2));const k=min(w/580,h/580);g.scale(k,k);
    const body=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fill()};
    const blade=(x,y,r)=>{g.save();g.translate(x,y);g.scale(1,.29);g.rotate(time*18);g.fillStyle='#1a2938';g.fillRect(-r,-4,2*r,8);g.fillStyle='#ffbf52';g.fillRect(-r,-4,10,8);g.fillRect(r-10,-4,10,8);g.restore()};
    if(heli){
     g.fillStyle='#172330';g.fillRect(-4,-60,8,63);
     body(0,1,39,45,'#eeb34a');body(0,-6,37,29,'#254455');body(0,9,34,27,'#fff1d8');
     g.fillStyle='#1c2b36';g.fillRect(-6,8,12,85);g.fillRect(-26,81,52,4);
     blade(0,-52,117);blade(0,87,24)
    }else{
     g.fillStyle='#1c2b36';g.fillRect(-67,-3,134,7);body(0,0,26,17,'#fffaeb');
     for(const a of [-1,1]){body(a*64,0,9,10,a<0?'#f75548':'#2fd69e');blade(a*64,-8,52)}
    }
    g.restore()
   }
 }
 return {resize,render,releaseRoom:clearEntry,project:(x,y,z)=>project(x,y+(interior?0:bridgeHeight(x,z)||walkingTerrain(x,z)),z),dispose(){clearEntry();interior=null;syncFleet(false);detailCells.clear();span.length=0;wings.length=0;objects.length=0;surfaces.length=0;for(const arr of Object.values(seasons))arr.length=0}};
}
