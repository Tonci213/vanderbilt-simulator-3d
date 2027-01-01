import {streamSlice,nearestFirst} from './renderResolution.js';
import {fixtureTilesNear,fixtureFaces,fixtureCell,releaseFixtures,displayFace} from './roadFurniture.js';
import {signAtlas,signCell,signUV} from './roadSigns.js';
const dynamic=f=>f.lamp!=null||f.ped||f.night;
const squared=(a,b)=>a*a+b*b;
export function addRoadRender(T,scene,quality=1,{jobs=2}={}){
 const map=new T.CanvasTexture(signAtlas());map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const body=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const ink=new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide,transparent:false,alphaTest:.46});
 const glow=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const clock=new Map(),loaded=new Map(),tint=new T.Color();
 function batch(faces,material){
  const xyz=[],color=[],uv=[],index=[],changing=[];
  for(const f of faces){
   const off=xyz.length/3,tex=signUV(f.label||'white');tint.set(f.color);
   for(let i=0;i<f.pts.length;i++){xyz.push(...f.pts[i]);color.push(tint.r,tint.g,tint.b);uv.push(...tex[i%4])}
   for(let i=1;i<f.pts.length-1;i++)index.push(off,off+i,off+i+1);
   if(dynamic(f))changing.push({off,f,previous:''})
  }
  const geometry=new T.BufferGeometry();geometry.setIndex(index);
  for(const [name,data,size] of [['position',xyz,3],['color',color,3],['uv',uv,2]])geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const m=new T.Mesh(geometry,material);m.userData.changing=changing;m.receiveShadow=material===body;
  return m
 }
 function build(tile,fine){
  const all=tile.items.flatMap(p=>fixtureFaces(p,fine)),g=new T.Group();g.userData.fine=fine;
  for(const [faces,mat] of [[all.filter(f=>!f.label&&!dynamic(f)),body],[all.filter(f=>!f.pool&&(f.label||dynamic(f))),ink],[all.filter(f=>f.pool),glow]]){
   if(faces.length){const m=batch(faces,mat);if(mat===glow)m.renderOrder=1;g.add(m)}
  }
  scene.add(g);loaded.set(tile,g);return g
 }
 let bucketX,bucketZ,last=-1,lastNight=false,queue=[],desired=[];
 return (pos,t,night)=>{
  const i=Math.floor(pos.x/32),j=Math.floor(pos.z/32),tick=Math.floor(t*4);
  const changed=bucketX!==i||bucketZ!==j,lighting=last!==tick||lastNight!==night;
  bucketX=i;bucketZ=j;last=tick;lastNight=night;
  if(changed){
   desired=[...fixtureTilesNear(pos.x,pos.z,quality===0?118:166)].sort((a,b)=>nearestFirst(a,b,pos.x,pos.z,fixtureCell));
   const near=new Set(desired);
   const fine=tile=>Math.hypot((tile.i+.5)*fixtureCell-pos.x,(tile.j+.5)*fixtureCell-pos.z)<(quality===0?68:95);
   for(const [tile,g] of loaded)if(!near.has(tile)){
    scene.remove(g);for(const m of g.children)m.geometry.dispose();loaded.delete(tile);releaseFixtures(tile)
   }
   queue=desired.filter(tile=>!loaded.has(tile)||loaded.get(tile).userData.fine!==fine(tile)).map(tile=>({tile,fine:fine(tile)}))
  }
  const built=streamSlice(queue,({tile,fine})=>{
   const old=loaded.get(tile);
   if(old){
    scene.remove(old);for(const m of old.children)m.geometry.dispose();loaded.delete(tile);releaseFixtures(tile)
   }
   build(tile,fine)
  },{jobs,ms:5});
  if(!changed&&!lighting&&!built)return;
  clock.clear();
  for(const g of loaded.values()){
   for(const m of g.children){
    if(m.material===glow){m.visible=night;continue}
    const {color,uv}=m.geometry.attributes;let changedColor=false,changedUV=false;
    for(const ch of m.userData.changing){
     const {f,off}=ch,appearance=displayFace(f,t,night,clock),status=appearance.label||appearance.color;
     if(ch.previous===status)continue;ch.previous=status;
     if(appearance.label){
      const tex=signUV(appearance.label);
      for(let i=0;i<4;i++)uv.setXY(off+i,...tex[i]);changedUV=true
     }else{
      tint.set(appearance.color);for(let i=0;i<f.pts.length;i++)color.setXYZ(off+i,tint.r,tint.g,tint.b);changedColor=true
     }
    }
    if(changedColor)color.needsUpdate=true;if(changedUV)uv.needsUpdate=true
   }
  }
 }
}
let softwareTiles=new Set();
export function enqueueFurniture(x,z,queue){
 const next=new Set(fixtureTilesNear(x,z,150));
 for(const tile of softwareTiles)if(!next.has(tile))releaseFixtures(tile);
 softwareTiles=next;
 for(const tile of next)for(const p of tile.items){
  const d=Math.hypot(x-p.x,z-p.z);
  if(d<150)queue.push({o:{fixture:p},dist:d,sort:d+(p.kind==='bar'||p.kind==='ramp'?.45:0)})
 }
}
function graphic(g,points,label){
 const [a,b,,c]=points;if(!a||!b||!c)return;
 const [u,v,w,h]=signCell(label),width=Math.hypot(b.x-a.x,b.y-a.y);
 if(width<1.3)return;
 g.save();g.clip();
 g.transform((b.x-a.x)/w,(b.y-a.y)/w,(a.x-c.x)/h,(a.y-c.y)/h,c.x,c.y);
 g.drawImage(signAtlas(),u,v,w,h,0,0,w,h);g.restore()
}
export function drawRoadFixture(p,X,Y,Z,polygon,project,g,t,night){
 const d=Math.hypot(X-p.x,Z-p.z),all=fixtureFaces(p,d<64);
 // A fixture is drawn at its position in the world's depth order. Within it the
 // lens, hood, brackets, street blade and pole are sorted from the same eye.
 const list=all.filter(f=>(!f.normal||(X-f.x)*f.normal[0]+(Z-f.z)*f.normal[1]>0)&&(!f.pool||night));
 for(const f of list)f.eye=squared(f.x-X,f.z-Z)+(f.y-Y)**2;
 list.sort((a,b)=>{
  // A visible legend is attached to the viewer-facing surface of its own sign.
  const aFront=!!a.label&&!!a.normal,bFront=!!b.label&&!!b.normal;
  return aFront!==bFront?Number(aFront)-Number(bFront):b.eye-a.eye
 });
 const clock=new Map();
 for(const f of list){
  const a=displayFace(f,t,night,clock);if(!a)continue;
  if(f.label||f.ped){
   const pts=f.pts.map(q=>project(...q));if(pts.some(q=>!q))continue;
   if(!f.pool&&d>95&&!f.ped&&f.label!=='STOP'&&f.label!=='YIELD'&&!f.label?.startsWith('street:'))continue;
   if(!polygon(f.pts,'rgba(0,0,0,0)'))continue;
   graphic(g,pts,a.label||f.label);continue
  }
  polygon(f.pts,a.color)
 }
}
