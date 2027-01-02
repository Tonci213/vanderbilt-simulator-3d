import {eaveStrip} from './worldFootprints.js';
import {corridorFace} from './corridorFacades.js';
import {requestMeasuredRoofs} from './nashvilleMeasured.js';
import {entryFaces,frontageModel,observedShape,faceFinish} from './nashvilleElevations.js';
import {streetDetails,streetTile} from './nashvilleStreet.js';
import {tilesAround,cityTreeHeight,surfaceColors,surfaceHeight,wallColors} from './nashville.js';
import {templeFaces,roofModel,crossingPaint,lanePaint} from './nashvilleModel.js';
const raised=(ring,h)=>ring.map(([x,z])=>[x,h,z]);
const face=(pts,color)=>({pts,bridge:color,x:pts.reduce((v,p)=>v+p[0],0)/pts.length,z:pts.reduce((v,p)=>v+p[2],0)/pts.length});
export function cityLite(viewDistance=380){
 const cache=new Map();
 const temple=templeFaces.map(f=>face(f.pts,f.color));
 function make(tile){
  const ground=tile.ground.map(o=>{const [pts,...holes]=o.rings.map(r=>raised(r,surfaceHeight[o.kind]));return {pts,holes,color:surfaceColors[o.kind]}});
  for(const line of tile.lanes)for(const pts of lanePaint(line))ground.push({pts,color:'#d2b369'});
  for(const crossing of tile.markings)for(const pts of crossingPaint(crossing))ground.push({pts,color:'#d9d5c5'});
  const walls=[],roofs=[],pitches=[];
  for(const f of streetDetails(tile)){
   if(f.ground)ground.push({pts:f.pts,color:f.color});else pitches.push(face(f.pts,f.color))
  }
  const measured=[];
  for(const b of tile.outlines||tile.houses){
   if(b.style===6)continue;
   const model=roofModel(b),h=model?.eave??observedShape(b)?.eave??b.h,style=b.style,fronts=frontageModel(b,h),doors=entryFaces(b);
   if(model?.skirts){
    const obj={b,model};measured.push(obj);
    for(const f of model.skirts){
     pitches.push(face(f.pts,f.color));
     if(f.upperStyle==null)continue;
     const [a,end,top]=f.pts,w=Math.hypot(end[0]-a[0],end[2]-a[2]),floors=Math.floor((top[1]-a[1])/3.7),columns=Math.max(1,Math.round(w/3.9));
     if(w<1.1)continue;
     const pt=(u,y)=>[a[0]+(end[0]-a[0])*u,y,a[2]+(end[2]-a[2])*u];
     for(let j=0;j<floors;j++)for(let i=0;i<columns;i++){
      const u=(i+.16)/columns,v=(i+.84)/columns,y=a[1]+(j+.21)*3.7;
      pitches.push({...face([pt(u,y),pt(v,y),pt(v,y+2.13),pt(u,y+2.13)],'#637581'),pane:true})
     }
    }
   }else if(model)for(const f of model.faces)pitches.push(face(f.pts,f.color));
   const rr=b.rings.map(r=>raised(r,h));roofs.push({x:b[0],z:b[1],pts:rr[0],holes:rr.slice(1),h,radius:b.radius,measured:!!model?.skirts});
   b.rings.forEach((ring,k)=>{
    const sign=(k?-1:1)*Math.sign(ring.reduce((sum,[x,z],i)=>{const [a,b]=ring.at(i-1);return sum+a*z-b*x},0));
    for(let i=0;i<ring.length;i++){
     const [x,z]=ring[i],[a,endZ]=ring[(i+1)%ring.length],len=Math.hypot(a-x,endZ-z);
     if(!len)continue;
     for(const strip of eaveStrip(x,z,a,endZ,h,b.flatParapet,-sign))pitches.push(face(strip.pts,strip.color));
     const seen=!k&&corridorFace(b,i);
     walls.push({x:(a+x)/2,z:(endZ+z)/2,nx:sign*(endZ-z)/len,nz:sign*(x-a)/len,len,H:h,base:0,anchor:0,
      type:Math.min(4,style),storeys:Math.max(1,Math.round(h/3.65)),column:0,bay:style===5?4.9:3.7,finish:seen?.finish||(b.profile?faceFinish(b):style<2?'brick':style===2?'stone':null),wallColor:seen?.wall||b.profile?.wall||wallColors[style],
      surveyed:k?null:doors?.[i]?.length?[...(fronts?.[i]||[]),...doors[i]]:fronts?.[i],plain:!!fronts,
      wall:[[x,0,z],[a,0,endZ],[a,h,endZ],[x,h,z]]});
    }
   })
  }
  const trees=[];
  for(const [x,z,h] of [...tile.trees,...(streetTile(tile.i,tile.j)?.trees||[])]){
   const size=cityTreeHeight(x,z,h);if(size>=2.1)trees.push({x,z,size,tree:true,index:Math.abs(Math.round(x+z))%3});
  }
  return {ground,walls,roofs,pitches,measured,trees,revision:tile.roofRevision||0}
 }
 return function draw(x,y,z,polygon,queue,enqueue){
  const near=new Set(tilesAround(x,z,viewDistance));
  for(const t of cache.keys())if(!near.has(t))cache.delete(t);
  for(const tile of near){
   requestMeasuredRoofs(tile);
   let batch=cache.get(tile);if(!batch||batch.revision!==(tile.roofRevision||0)){batch=make(tile);cache.set(tile,batch)}
   for(const f of batch.ground)polygon(f.pts,f.color,f.holes);
   for(const o of batch.walls){
    const u=x-o.x,v=z-o.z,normal=u*o.nx+v*o.nz;
    if(normal<0)continue;
    const dist=Math.hypot(normal,Math.max(0,Math.abs(u*o.nz-v*o.nx)-o.len*.5));
    if(dist<380)queue.push({o,dist,sort:dist})
   }
   for(const o of batch.pitches){const d=Math.hypot(o.x-x,o.z-z);if(d<350)queue.push({o,dist:d,sort:d-(o.pane?.13:.05)})}
   for(const group of batch.measured){
    const {b,model}=group,d=Math.hypot(b[0]-x,b[1]-z);
    if((y<model.eave-1.5&&d>165)||d>300)continue;
    if(!group.faces)group.faces=model.faces.filter(f=>f.finish==='orthoRoof').map(f=>Object.assign(face(f.pts,f.color),{photoRoof:true}));
    for(const o of group.faces){const dist=Math.hypot(o.x-x,o.z-z);queue.push({o,dist,sort:dist-.06})}
   }
   for(const o of batch.roofs)if(y>o.h){const dist=Math.hypot(o.x-x,o.z-z);queue.push({o:{cityRoof:o},dist,sort:dist-.01})}
   for(const tree of batch.trees)enqueue(tree);
  }
  if(Math.abs(x-temple[0].x)<360&&Math.abs(z-temple[0].z)<360)for(const o of temple){
   const d=Math.hypot(o.x-x,o.z-z);if(d<(o.text?65:285))queue.push({o,dist:d,sort:d-(o.text?1:0)})
  }
 }
}
