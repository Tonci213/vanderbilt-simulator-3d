// Limit framebuffer area independently from the display density on large screens.
// A short stall while streaming the next block must not lower the rest of a tour.
export function pixelRatio(width,height,density,quality,scale=1){
 const maxRatio=[1.35,1.85,2.5][quality],budget=[720000,1800000,3850000][quality];
 return Math.min(Math.max(1,density||1),maxRatio,Math.sqrt(budget/Math.max(1,width*height)))*scale
}
export function adaptiveResolution(){
 let last=0,slow=0,fast=0,scale=1,stalls=0;
 return {
  get scale(){return scale},
  sample(now){
   let dt=now-last;
   if(dt<4)return false;
   last=now;
   if(dt>350){if(++stalls===1){slow=0;fast=0;return false}dt=350}else stalls=0;
   slow=dt>48?slow+dt:Math.max(0,slow-2*dt);
   fast=dt<29?fast+dt:Math.max(0,fast-4*dt);
   let next=scale;
   if(slow>=1700)next=Math.max(.60,scale-.14);
   else if(fast>=5200)next=Math.min(1,scale+.14);
   if(next===scale)return false;
   scale=next;slow=0;fast=0;return true
  }
 }
}
