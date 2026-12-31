// Public-domain USDA NAIP via USGS National Map. A 2 km square centered on
// the simulator origin, exported in Web Mercator with local scale correction.
export const roofAtlas='campus-roofs-naip.webp';
export const roofUV=(x,z)=>[(x+1000)/2000,(1000-z)/2000];
let aerial;
export function aerialImage(){
 if(!aerial){aerial=new Image();aerial.src=roofAtlas}
 return aerial
}
export function drawAerial(canvas,c,X,Y){
 aerialImage();
 if(!aerial.complete||!aerial.naturalWidth){
  if(!canvas.awaitAerial){
   canvas.awaitAerial=true;
   aerial.addEventListener('load',()=>{canvas.awaitAerial=false;if(canvas.isConnected)canvas.repaintAerial?.()},{once:true})
  }return
 }
 c.drawImage(aerial,X(-1000),Y(-1000),X(1000)-X(-1000),Y(1000)-Y(-1000));
}
