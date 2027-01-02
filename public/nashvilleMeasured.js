import {noteOutlineFallback} from './roofGenerator.js';
// Detailed USGS 3DEP returns are fetched regionally. Heights remain available offline in the bundle.
import survey from './nashvilleHeights.json' with {type:'json'};
const [heights,regions]=survey,requests=new Map(),models=new WeakMap();
export function setSurveyHeights(tile){
 const key=tile.i+','+tile.j;
 for(const [idx,h] of heights[key]||[]){
  const b=tile.houses[idx];if(!b||b.realigned||b.profile?.form==='honkytonk')continue;
  b.h=h;b.roofType=0;b.measuredHeight=true
 }
 tile.roofFile=regions[key]
}
export function applyRoofRegion(tile,region){
 for(const [index,data] of Object.entries(region[tile.i+','+tile.j]||{})){
  const b=tile.houses[index];if(b&&b.measuredHeight)b.roofSamples=data
 }
 tile.roofRevision=(tile.roofRevision||0)+1
}
export function requestMeasuredRoofs(tile){
 if((tile.retryRoofAfter||0)>Date.now()||!tile.roofFile||tile.roofPending||tile.roofRevision||typeof document==='undefined'||typeof DecompressionStream==='undefined')return;
 const file=tile.roofFile;
 if(!requests.has(file)){
  const request=fetch(file).then(r=>{
   if(!r.ok)throw Error(r.status);
   return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
  }).catch(()=>{requests.delete(file);return null});
  requests.set(file,request)
 }
 tile.roofPending=true;
 requests.get(file).then(region=>{
  if(region)applyRoofRegion(tile,region);else tile.retryRoofAfter=Date.now()+30000;
  tile.roofPending=false
 })
}
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
// Podiums and high-rise roofs have piecewise-level decks. Trace level sets across
// adjacent triangles so the whole floorplate meets one continuous vertical facade.
function towerLevels(v,base){
 const heights=v.map(p=>p[1]).sort((a,b)=>a-b),top=heights[Math.floor((heights.length-1)*.96)];
 if(top-base<3.6)return;
 const bins=new Map();
 for(const y of heights){const k=Math.round((y-base)/1.5);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(y)}
 const modes=[base];
 for(const group of [...bins.values()].sort((a,b)=>b.length-a.length)){
  const y=group[group.length>>1];
  if(group.length<Math.max(3,v.length*.053)||modes.some(h=>Math.abs(h-y)<3.2))continue;
  modes.push(y);if(modes.length>=5)break
 }
 if(modes.every(h=>Math.abs(h-top)>3.6))modes.push(top);
 modes.sort((a,b)=>a-b);return modes.length>1?modes:null
}
function cutRoof(points,h,above){
 const inside=p=>above?p[1]>=h:p[1]<=h,out=[];
 for(let i=0;i<points.length;i++){
  const a=points.at(i-1),b=points[i];
  if(inside(a)!==inside(b)){
   const t=(h-a[1])/(b[1]-a[1]);out.push([a[0]+t*(b[0]-a[0]),h,a[2]+t*(b[2]-a[2])])
  }
  if(inside(b))out.push(b)
 }
 return out
}
export function measuredRoof(o){
 if(!o.roofSamples)return;
 if(models.has(o))return models.get(o);
 const [eave,data,triangles,lengths]=o.roofSamples,points=new DataView(bytes(data).buffer);
 const origin=o.rings[0][0],v=[],faces=[],skirts=[];
 function flat(reason){
  o.flatParapet=true;noteOutlineFallback(o,reason);
  // Render a narrow positive-height coping. Both renderers triangulate the
  // flat deck with its original courtyards in their shared building path.
  const level=Math.max(2,o.h),faces=[];
  for(const ring of o.rings)for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
   faces.push({color:'#918a81',pts:[[x,level,z],[a,level,b],[a,level+.18,b],[x,level+.18,z]]});
  }
  const roof={eave:level,faces,fallback:true};models.set(o,roof);return roof;
 }
 if(!Number.isFinite(eave)||points.byteLength%6||!points.byteLength)return flat('invalid measured vertices');
 for(let i=0;i<points.byteLength;i+=6)v.push([origin[0]+points.getInt16(i,true)/2,eave+points.getInt16(i+4,true)/5,origin[1]+points.getInt16(i+2,true)/2]);
 if(v.some(([x,y,z])=>Math.abs(x-o[0])>o[2]/2+1.6||Math.abs(z-o[1])>o[3]/2+1.6||
  y<-.3||y>Math.max(o.h+26,o.h*1.65)))return flat('measured roof outside envelope');
 const levels=o.h>20?towerLevels(v,eave):null;
 const steps=levels?.slice(1).map((v,i)=>(v+levels[i])/2);
 const wallColor=o.profile?.wall||['#aa7360','#b89980','#b4ada0','#a69f93','#8196a1','#b5a58d'][o.style]||'#aaa292';
 const shell=(a,b,low,high)=>{
  if(high-low<.04||Math.hypot(a[0]-b[0],a[2]-b[2])<.03)return;
  const f={pts:[[a[0],low,a[2]],[b[0],low,b[2]],[b[0],high,b[2]],[a[0],high,a[2]]],color:wallColor,upperStyle:high-low>3.3?o.style:null};
  skirts.push(f);faces.push(f)
 };
 const idx=new DataView(bytes(triangles).buffer),wide=v.length>=256,step=wide?2:1,at=i=>wide?idx.getUint16(i,true):idx.getUint8(i);
 if(!idx.byteLength||idx.byteLength%(3*step)||lengths.reduce((n,v)=>n+v,0)>v.length)return flat('invalid measured faces');
 for(let i=0;i<idx.byteLength;i+=3*step){
  // Delaunay is CCW in x/z. Reverse it for upward normals in Three.js.
  const pts=[v[at(i)],v[at(i+2*step)],v[at(i+step)]];
  if(pts.some(p=>!p))return flat('invalid measured index');
  if(levels){
   for(let n=0;n<levels.length;n++){
    const low=steps[n-1],high=steps[n];
    let clip=low===undefined?pts:cutRoof(pts,low,true);
    if(high!==undefined)clip=cutRoof(clip,high,false);
    if(clip.length<3)continue;
    faces.push({pts:clip.map(p=>[p[0],levels[n],p[2]]),color:'#9a9a93',finish:'orthoRoof'});
    if(low===undefined)continue;
    const edge=clip.filter(p=>Math.abs(p[1]-low)<.00001);
    if(edge.length===2)shell(edge[0],edge[1],levels[n-1],levels[n])
   }
   continue
  }
  const byHeight=[...pts].sort((a,b)=>a[1]-b[1]),[l,m,h]=byHeight;
  const rise=h[1]-l[1],span=Math.hypot(l[0]-h[0],l[2]-h[2]);
  if(o.h<15||rise<4.8||rise<span*1.28){
   faces.push({pts,color:'#a39e96',finish:'orthoRoof'});continue
  }
  // Across a sharp return, connect the two terraces with a vertical riser.
  const odd=m[1]-l[1]>h[1]-m[1]?l:h,j=pts.indexOf(odd),a=pts[(j+1)%3],b=pts[(j+2)%3];
  const mid=(p,y)=>[(p[0]+odd[0])*.5,y,(p[2]+odd[2])*.5];
  const au=mid(a,odd[1]),bu=mid(b,odd[1]),av=mid(a,a[1]),bv=mid(b,b[1]);
  for(const deck of [[odd,au,bu],[av,a,b,bv]])faces.push({pts:deck,color:'#a39e96',finish:'orthoRoof'});
  const riser={pts:[au,av,bv,bu],color:o.profile?.wall||'#9a9387'};
  faces.push(riser);skirts.push(riser)
 }
 let start=0;
 for(const n of lengths){
  for(let i=0;i<n;i++){
   const a=v[start+i],b=v[start+(i+1)%n];
   if(levels){
    const cuts=[0,1];
    for(const step of steps){const t=(step-a[1])/(b[1]-a[1]);if(t>0&&t<1)cuts.push(t)}
    cuts.sort((x,z)=>x-z);const point=t=>a.map((v,j)=>v+(b[j]-v)*t);
    for(let j=1;j<cuts.length;j++){
     const p=point(cuts[j-1]),q=point(cuts[j]),y=(p[1]+q[1])/2;
     shell(p,q,eave,levels[steps.filter(s=>y>=s).length])
    }continue
   }
   if(Math.max(a[1],b[1])<=eave+.04)continue;
   const f={pts:[[a[0],eave,a[2]],[b[0],eave,b[2]],b,a],color:o.profile?.wall||'#a09180'};
   skirts.push(f);faces.push(f)
  }start+=n
 }
 const roof={eave,faces,skirts};models.set(o,roof);return roof
}
