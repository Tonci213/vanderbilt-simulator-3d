import {frontageModel,observedShape} from './nashvilleElevations.js';
import {streetDetails,streetTile} from './nashvilleStreet.js';
import {tilesAround,surfaceColors,surfaceHeight,wallColors} from './nashville.js';
import {templeFaces,roofModel,crossingPaint,lanePaint} from './nashvilleModel.js';
const raised=(ring,h)=>ring.map(([x,z])=>[x,h,z]);
const face=(pts,color)=>({pts,bridge:color,x:pts.reduce((v,p)=>v+p[0],0)/pts.length,z:pts.reduce((v,p)=>v+p[2],0)/pts.length});
export function cityLite(){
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
  for(const b of tile.houses){
   if(b.style===6)continue;
   const model=roofModel(b),h=model?.eave??observedShape(b)?.eave??b.h,style=b.style,fronts=frontageModel(b,h);
   if(model)for(const f of model.faces)pitches.push(face(f.pts,f.color));
   const rr=b.rings.map(r=>raised(r,h));roofs.push({x:b[0],z:b[1],pts:rr[0],holes:rr.slice(1),h});
   b.rings.forEach((ring,k)=>{
    const sign=(k?-1:1)*Math.sign(ring.reduce((sum,[x,z],i)=>{const [a,b]=ring.at(i-1);return sum+a*z-b*x},0));
    for(let i=0;i<ring.length;i++){
     const [x,z]=ring[i],[a,endZ]=ring[(i+1)%ring.length],len=Math.hypot(a-x,endZ-z);
     if(!len)continue;
     walls.push({x:(a+x)/2,z:(endZ+z)/2,nx:sign*(endZ-z)/len,nz:sign*(x-a)/len,len,H:h,base:0,anchor:0,
      type:Math.min(4,style),storeys:Math.max(1,Math.round(h/3.65)),column:0,bay:style===5?4.9:3.7,wallColor:b.profile?.wall||wallColors[style],
      surveyed:fronts&&!k?fronts[i]:null,plain:!!fronts,
      wall:[[x,0,z],[a,0,endZ],[a,h,endZ],[x,h,z]]});
    }
   })
  }return {ground,walls,roofs,pitches}
 }
 return function draw(x,y,z,polygon,queue,enqueue){
  const near=new Set(tilesAround(x,z,380));
  for(const t of cache.keys())if(!near.has(t))cache.delete(t);
  for(const tile of near){
   let batch=cache.get(tile);if(!batch){batch=make(tile);cache.set(tile,batch)}
   for(const f of batch.ground)polygon(f.pts,f.color,f.holes);
   for(const o of batch.walls){
    const u=x-o.x,v=z-o.z,normal=u*o.nx+v*o.nz;
    if(normal<0)continue;
    const dist=Math.hypot(normal,Math.max(0,Math.abs(u*o.nz-v*o.nx)-o.len*.5));
    if(dist<380)queue.push({o,dist,sort:dist})
   }
   for(const o of batch.pitches){const d=Math.hypot(o.x-x,o.z-z);if(d<350)queue.push({o,dist:d,sort:d-.05})}
   for(const o of batch.roofs)if(y>o.h){const dist=Math.hypot(o.x-x,o.z-z);queue.push({o:{cityRoof:o},dist,sort:dist-.01})}
   for(const [a,b,size] of [...tile.trees,...(streetTile(tile.i,tile.j)?.trees||[])])enqueue({x:a,z:b,size,tree:true,index:Math.abs(a+b)%3});
  }
  if(Math.abs(x-temple[0].x)<360&&Math.abs(z-temple[0].z)<360)for(const o of temple){
   const d=Math.hypot(o.x-x,o.z-z);if(d<(o.text?65:285))queue.push({o,dist:d,sort:d-(o.text?1:0)})
  }
 }
}
