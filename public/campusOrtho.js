import {compactRenderer} from './renderResolution.js';
// Both orthophotos use the same local-metre grid. The campus layer has finer detail.
export const roofAtlas='campus-roofs-naip.webp';
export const cityAtlas=compactRenderer()?'nashville-aerial-2026r1-mobile.webp':'nashville-aerial-2026r1.webp';
export const cityImageBounds=[-1984,-2752,5120,3840];
export const roofUV=(x,z)=>[(x+1000)/2000,(1000-z)/2000];
const images=new Map(),pending=new WeakMap();
function load(url){
 if(!images.has(url)){const img=new Image();img.src=url;images.set(url,img)}
 return images.get(url)
}
export const aerialImage=()=>load(roofAtlas);
export const cityAerialImage=()=>load(cityAtlas);
export function drawAerial(canvas,c,X,Y){
 for(const [im,x,z,w,h] of [[cityAerialImage(),...cityImageBounds],[aerialImage(),-1000,-1000,2000,2000]]){
  if(im.complete&&im.naturalWidth){
   c.drawImage(im,X(x),Y(z),X(x+w)-X(x),Y(z+h)-Y(z));continue
  }
  if(!pending.has(canvas))pending.set(canvas,new WeakSet());
  if(pending.get(canvas).has(im))continue;
  pending.get(canvas).add(im);
  im.addEventListener('load',()=>{if(canvas.isConnected)canvas.repaintAerial?.()},{once:true})
 }
}
