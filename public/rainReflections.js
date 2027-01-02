// Paint a small, top-down reflection map shared by WebGL and Canvas.
// A mirrored point is drawn where the ray from the eye crosses the water.
import {background} from './campusData.js';
import {distanceFrom,pavingNear} from './geography.js';
import {lawnDatum} from './lawnRelief.js';
import {retainedWing,tilesAround,wallColors} from './nashville.js';
import {approachLamps} from './streetscape.js';
import {lampLens} from './pathLamp.js';
import {oldGymLamps} from './oldGymCourt.js';
import {stripes} from './pavements.js';
import {fixtureFaces,fixtureTilesNear} from './roadFurniture.js';
import {inCityCrossing,roadPhase} from './roadControls.js';
import {recGrade} from './recGrade.js';
import {walkingTerrain} from './terrain.js';

const span=48,half=span/2,spacing=4.8;
const tau=Math.PI*2;
const campus=background.filter(retainedWing);
const toKey=v=>Math.floor(v/6)*6;
const phases=['red','yellow','green'];

export function mirrorPoint(eye,x,height,z){
 const t=eye.height/(eye.height+Math.max(0,height));
 return [eye.x+(x-eye.x)*t,eye.z+(z-eye.z)*t];
}

function rng(i,j){
 let n=Math.imul(i+127,73856093)^Math.imul(j-87,19349663);
 return ()=>((n=Math.imul(n^(n>>>13),1597334677)+937>>>0)/4294967296);
}
const pathCache=new WeakMap();
function footprint(rings){
 let path=pathCache.get(rings);
 if(path)return path;
 path=new Path2D();
 for(const ring of rings){
  path.moveTo(...ring[0]);
  for(let i=1;i<ring.length;i++)path.lineTo(...ring[i]);
  path.closePath();
 }
 pathCache.set(rings,path);
 return path;
}
// Rasterize nearby surveyed polygons once per tile. Samples along the rim are
// then just byte reads, including holes and the curb between street and lawn.
function receiverMask(ctx,cx,cz,size,scale){
 ctx.clearRect(cx-half,cz-half,span,span);
 ctx.fillStyle='#fff';
 for(const o of pavingNear(cx,cz,half)){
  if(o.type!=='athletic')ctx.fill(footprint(o.rings),'evenodd');
 }
 for(const tile of tilesAround(cx,cz,half+12))for(const o of tile.ground){
  ctx.globalCompositeOperation=o.kind>=1&&o.kind<=5?'source-over':'destination-out';
  ctx.fill(footprint(o.rings),'evenodd');
 }
 ctx.globalCompositeOperation='source-over';
 const pixels=ctx.getImageData(0,0,size,size).data;
 return (x,z)=>{
  const u=Math.floor((x-cx+half)*scale),v=Math.floor((z-cz+half)*scale);
  return u>=0&&v>=0&&u<size&&v<size&&pixels[(v*size+u)*4+3]>245;
 };
}
export function puddlesNear(cx,cz,receives){
 const pools=[];
 for(let i=Math.floor((cx-half)/spacing);i<=Math.floor((cx+half)/spacing);i++){
  for(let j=Math.floor((cz-half)/spacing);j<=Math.floor((cz+half)/spacing);j++){
   const random=rng(i,j);
   if(random()<.26)continue;
   const x=(i+.18+.64*random())*spacing,z=(j+.18+.64*random())*spacing;
   if(!receives(x,z)||inCityCrossing(x,z)||Math.abs(recGrade(x,z))>.02||Math.abs(walkingTerrain(x,z))>.05)continue;
   const wide=.58+random()*1.68,deep=.35+random()*.79,angle=random()*tau;
   if(distanceFrom(x,z,stripes)<wide+1.45)continue;
   const ring=[],y=lawnDatum(x,z);
   const twist=random()*tau;
   for(let k=0;k<16;k++){
    const a=k*tau/16,edge=.88+.14*Math.sin(3*a+twist)+.1*Math.cos(5*a-twist);
    const u=wide*edge*Math.cos(a),v=deep*edge*Math.sin(a);
    ring.push([x+Math.cos(angle)*u-Math.sin(angle)*v,z+Math.sin(angle)*u+Math.cos(angle)*v]);
   }
   if(ring.some(([a,b])=>!receives(a,b)||inCityCrossing(a,b)||Math.abs(lawnDatum(a,b)-y)>.055))continue;
   pools.push({x,z,ring,radius:Math.max(wide,deep)*1.16,phase:random(),y});
  }
 }
 return pools;
}
function nearbyScene(x,z){
 const buildings=[],lamps=[];
 function add(ring,height,color){
  const [a,b]=ring[0];
  // Large facades can cross the local area even with the first corner outside it.
  if(Math.hypot(x-a,z-b)>135&&!ring.some(([u,v])=>Math.hypot(x-u,z-v)<125))return;
  const winding=Math.sign(ring.reduce((sum,[u,v],k)=>{const [px,pz]=ring.at(k-1);return sum+px*v-u*pz},0));
  buildings.push({ring,height:height||8,color:color||'#737d81',winding,distance:Math.hypot(x-a,z-b)});
 }
 for(const b of campus)add(b.rings[0],b.h,wallColors[b.t]);
 for(const tile of tilesAround(x,z,130)){
  for(const b of tile.outlines||tile.houses)add(b.rings[0],b.h,b.profile?.wall||wallColors[b.style]);
 }
 for(const tile of fixtureTilesNear(x,z,80))for(const p of tile.items){
  if((p.kind!=='mast'&&p.kind!=='lamp')||Math.hypot(p.x-x,p.z-z)>80)continue;
  for(const f of fixtureFaces(p,false)){
   if(f.lamp!=null||f.night&&!f.pool)lamps.push(f);
  }
 }
 for(const [u,v] of [...oldGymLamps,...approachLamps])if(Math.hypot(u-x,v-z)<75)lamps.push({x:u,z:v,y:lampLens(u,v)-lawnDatum(x,z),color:'#ffe5ad',night:true});
 return {buildings:buildings.sort((a,b)=>b.distance-a.distance),lamps};
}
function loop(ctx,points){
 ctx.beginPath();ctx.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
 ctx.closePath();
}
export function rainField(size=384){
 const canvas=document.createElement('canvas'),mask=document.createElement('canvas');
 canvas.width=canvas.height=mask.width=mask.height=size;
 const g=canvas.getContext('2d'),m=mask.getContext('2d',{willReadFrequently:true}),scale=size/span;
 const backdrop=document.createElement('canvas');backdrop.width=backdrop.height=size;const bg=backdrop.getContext('2d');
 let capturedX=Infinity,capturedY=Infinity,capturedZ=Infinity;
 let cx=Infinity,cz=Infinity,items=[],sources=null,last=-Infinity,lastPeriod='',active=false;
 function position(ctx){
  ctx.setTransform(scale,0,0,scale,(half-cx)*scale,(half-cz)*scale);
 }
 function update(x,y,z,time,climate){
  const height=y-lawnDatum(x,z);
  active=false;
  if(!climate?.wet||height<.12||height>16){last=-Infinity;return false}
  const moved=toKey(x)!==cx||toKey(z)!==cz;
  if(moved){
   cx=toKey(x);cz=toKey(z);
   position(m);
   items=puddlesNear(cx,cz,receiverMask(m,cx,cz,size,scale));
   sources=items.length?nearbyScene(cx,cz):null;
   position(m);m.clearRect(cx-half,cz-half,span,span);
   for(const p of items){
    const softness=m.createRadialGradient(p.x,p.z,0,p.x,p.z,p.radius);
    softness.addColorStop(0,'#fff');softness.addColorStop(.55,'#ffffffec');softness.addColorStop(1,'#ffffff30');
    m.fillStyle=softness;loop(m,p.ring);m.fill();
   }
  }
  if(!items.length)return false;
  active=true;
  if(!moved&&time>=last&&time-last<.12&&climate.period===lastPeriod)return false;
  const repaint=moved||lastPeriod!==climate.period||Math.hypot(x-capturedX,z-capturedZ)>.62||Math.abs(height-capturedY)>.22;
  last=time;lastPeriod=climate.period;
  const eye={x,z,height},glow=climate.night||climate.period==='sunset';
  if(repaint){
   capturedX=x;capturedY=height;capturedZ=z;
  position(bg);bg.globalCompositeOperation='source-over';
  bg.globalAlpha=1;bg.fillStyle=climate.sky[2];bg.fillRect(cx-half,cz-half,span,span);
  const sky=bg.createRadialGradient(x,z,0,x,z,24);
  sky.addColorStop(0,climate.sky[0]);sky.addColorStop(.38,climate.sky[1]);sky.addColorStop(1,climate.sky[2]);
  bg.fillStyle=sky;bg.fillRect(cx-half,cz-half,span,span);
  for(const b of sources.buildings){
   const top=b.ring.map(([a,c])=>mirrorPoint(eye,a,b.height,c));
   for(let k=0,j=b.ring.length-1;k<b.ring.length;j=k++){
    const [ax,az]=b.ring[j],[bx,bz]=b.ring[k],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
    if((dz*(x-ax)-dx*(z-az))*b.winding<=0||len<.2)continue;
    loop(bg,[top[j],top[k],b.ring[k],b.ring[j]]);
    bg.fillStyle=climate.night?'#202c41':b.color;bg.globalAlpha=.71;bg.fill();
    // The low glazing bands usually occupy more reflection pixels than the roof.
    if(len<3.2)continue;
    const rows=Math.min(3,Math.floor(b.height/3.4)),bays=Math.min(18,Math.max(1,Math.floor(len/4.2)));
    bg.fillStyle=glow?'#c5ada0':'#4c6778';bg.globalAlpha=glow?.67:.73;bg.beginPath();
    for(let row=0;row<rows;row++){
     const lo=height/(height+row*3.4+.8),hi=height/(height+row*3.4+2.7);
     for(let bay=0;bay<bays;bay++){
      const u=(bay+.15)/bays,v=(bay+.82)/bays,ux=ax+dx*u-x,uz=az+dz*u-z,vx=ax+dx*v-x,vz=az+dz*v-z;
      bg.moveTo(x+ux*lo,z+uz*lo);bg.lineTo(x+vx*lo,z+vz*lo);
      bg.lineTo(x+vx*hi,z+vz*hi);bg.lineTo(x+ux*hi,z+uz*hi);bg.closePath();
     }
    }
    bg.fill();
   }
  }
  }
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(backdrop,0,0);position(g);
  for(const l of sources.lamps){
   if(l.night){
    const [a,b]=mirrorPoint(eye,l.x,l.y,l.z);
    g.strokeStyle=glow?'#343c4b':'#58636b';g.lineWidth=.14;g.globalAlpha=.7;
    g.beginPath();g.moveTo(l.x,l.z);g.lineTo(a,b);g.stroke();
    if(!glow)continue;
   }
   if(l.lamp!=null&&(phases[l.lamp]!==roadPhase(l.control,time).vehicle||(x-l.x)*l.normal[0]+(z-l.z)*l.normal[1]<=0))continue;
   const [a,b]=mirrorPoint(eye,l.x,l.y,l.z);
   const dir=Math.atan2(l.z-z,l.x-x),width=l.lamp!=null?.15:.23,length=l.lamp!=null?.43:.78;
   g.save();g.translate(a,b);g.rotate(dir);g.scale(length,width);
   const light=g.createRadialGradient(0,0,0,0,0,1.8);
   light.addColorStop(0,l.color);light.addColorStop(.34,l.color+'c0');light.addColorStop(1,l.color+'00');
   g.globalAlpha=.95;g.fillStyle=light;g.fillRect(-1.8,-1.8,3.6,3.6);g.restore();
  }
  for(const p of items){
   const age=(time*.88+p.phase)%1;
   if(age>.67)continue;
   g.strokeStyle=climate.night?'#b6c4d6':'#e0e8e7';
   g.globalAlpha=.43*(1-age/.67);g.lineWidth=.038;
   g.beginPath();g.arc(p.x,p.z,.025+.39*age,0,tau);g.stroke();
  }
  g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);
  g.globalCompositeOperation='source-over';return true;
 }
 return {canvas,update,get active(){return active},get x(){return cx},get z(){return cz},get items(){return items},scale,span};
}

export function wetRoadShader(shader,uniforms,world,mask){
 Object.assign(shader.uniforms,uniforms);
 shader.fragmentShader='uniform sampler2D rainRoadMap; uniform vec2 rainOrigin; uniform float rainVisible;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 if(rainVisible>.5 && (${mask})){
  vec2 rainUV=(${world}-rainOrigin)/48.0+.5;
  float d=max(abs(rainUV.x-.5),abs(rainUV.y-.5));
  if(d<.49){
   vec4 water=texture2D(rainRoadMap,vec2(rainUV.x,1.-rainUV.y));
   float fade=1.-smoothstep(.34,.49,d);
   float grazing=1.-abs(dot(normalize(vViewPosition),normal));
   // Water film lowers microsurface roughness in each puddle. Dry patches
   // retain diffuse aggregate, and damp edges never become a perfect mirror.
   float roughness=mix(.86,.19,smoothstep(.04,.82,water.a));
   outgoingLight=mix(outgoingLight,water.rgb*.79,(.16+.45*grazing)*(1.-roughness*.47)*fade*water.a);
  }
 }
 #include <opaque_fragment>`);
}

// Local affine projection per puddle. The reflection's rays were already
// intersected with the road in metres and do not rotate with the camera.
export function drawRainRoad(g,field,project,x,z){
 const {span,scale,canvas}=field;
 for(const p of field.items){
  const edge=Math.max(Math.abs(p.x-field.x),Math.abs(p.z-field.z))/span;
  if(edge>.47)continue;
  const a=project(p.x,.06,p.z),b=project(p.x+.15,.06,p.z),c=project(p.x,.06,p.z+.15);
  if(!a||!b||!c||Math.abs(a.x)>g.canvas.width*2||Math.abs(a.y)>g.canvas.height*2)continue;
  const r=p.radius,u=(p.x-field.x+span/2)*scale,v=(p.z-field.z+span/2)*scale;
  g.save();g.globalAlpha=(.24+.25*Math.min(1,Math.hypot(p.x-x,p.z-z)/8))*Math.min(1,(.49-edge)/.15);
  g.transform((b.x-a.x)/.15,(b.y-a.y)/.15,(c.x-a.x)/.15,(c.y-a.y)/.15,a.x,a.y);
  g.drawImage(canvas,u-r*scale,v-r*scale,2*r*scale,2*r*scale,-r,-r,2*r,2*r);
  g.restore();
 }
}
