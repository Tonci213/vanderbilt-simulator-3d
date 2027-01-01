// Keep a high-detail world on phones without allocating an oversized
// multisampled framebuffer. Coarse pointers include iPad and landscape mode.
export function compactRenderer(win=globalThis){
 const nav=win.navigator||{};
 return !!win.matchMedia?.('(pointer:coarse),(max-width:800px)')?.matches||
  (Number(nav.deviceMemory)>0&&Number(nav.deviceMemory)<=4)
}
export function renderBudget(quality,compact=false){
 const q=Math.min(2,Math.max(0,quality|0));
 return {
  // Enforce framebuffer pixel count as well as DPR. A 3x phone screen or
  // high-density 4K desktop must not multiply fragment/shadow work unchecked.
  ratio:(compact?[1.25,1.6,1.85]:[1.35,1.85,2.0])[q],
  pixels:(compact?[605000,960000,1280000]:[720000,1800000,2600000])[q],
  terrain:compact?Math.min(1,q):q,
  terrainSize:q===0?2048:compact?(q===2?3072:2560):4096,
  foliage:compact?Math.min(1,q):q,
  shadowSize:compact?1024:(q===2?1536:1024),
  shadowScope:q===2?100:82,
  shadowInterval:compact?650:300
 }
}
export function pixelRatio(width,height,density,quality,scale=1,compact=false){
 const {ratio,pixels}=renderBudget(quality,compact);
 return Math.min(Math.max(1,density||1),ratio,Math.sqrt(pixels/Math.max(1,width*height)))*scale
}
// Detect sustained 20–26 fps or slower promptly; don't mistake a single
// background-tab pause or streaming hitch for thermal GPU overload.
export function adaptiveResolution(compact=false){
 let last=null,slow=0,fast=0,scale=1,stalls=0;
 return {
  get scale(){return scale},
  sample(now){
   if(last===null){last=now;return false}
   let dt=now-last;
   if(dt<4)return false;
   last=now;
   if(dt>350){if(++stalls===1){slow=0;fast=0;return false}dt=350}else stalls=0;
   slow=dt>39?slow+dt:Math.max(0,slow-2*dt);
   fast=dt<(compact?36:29)?fast+dt:Math.max(0,fast-4*dt);
   let next=scale;
   if(slow>=720)next=Math.max(.52,scale-.13);
   else if(fast>=4600)next=Math.min(1,scale+.13);
   if(Math.abs(next-scale)<.001)return false;
   scale=next;slow=0;fast=0;return true
  }
 }
}
// Tile names are a batching decision only: individual meshes keep their
// original world transforms/vertices, so footprints and elevation are intact.
export function geometryCell(x,z,span=160){
 return Math.floor(x/span)+':'+Math.floor(z/span)
}
