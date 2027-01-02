import {cityTiles,tilesAround} from './nashville.js';
const fill=['#53805e','#6a7974','#79918a','#899995','#c6c7b0','#d8c9a9','#437786'];
function build(tile){
 const layers=Array.from({length:8},()=>new Path2D());
 for(const o of [...tile.ground,...(tile.outlines||tile.houses)]){
  const path=layers[o.kind??7];
  for(const ring of o.rings){
   path.moveTo(...ring[0]);for(let j=1;j<ring.length;j++)path.lineTo(...ring[j]);path.closePath()
  }
 }
 return layers
}
const loaded=new WeakMap();
export function cityMap(c,x,z,a,b){
 const tiles=a>1800||b>1500?cityTiles.values():tilesAround(x,z,Math.max(a,b)+150);
 for(const tile of tiles){
  const left=tile.i*192,top=tile.j*192;
  if(left>x+a+160||top>z+b+160||left+192<x-a-160||top+192<z-b-160)continue;
  let layers=loaded.get(tile);if(!layers){layers=build(tile);loaded.set(tile,layers)}
  for(let i=0;i<layers.length;i++){c.fillStyle=fill[i]||'#91a39a';c.fill(layers[i],'evenodd')}
 }
}
