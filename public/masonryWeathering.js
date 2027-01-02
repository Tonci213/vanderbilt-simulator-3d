// Metres per tile. Only the horizontal axis repeats. The top fades to clear.
export const wearWidth=7.2, wearHeight=3.2;

export function weatheringTile(){
 const canvas=document.createElement('canvas');
 canvas.width=128;canvas.height=64;
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(canvas.width,canvas.height);
 const wave=(turns)=>Math.cos(2*Math.PI*turns);
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
  const u=(x+.5)/canvas.width,h=(1-(y+.5)/canvas.height)*wearHeight;
  const shelter=.50+.21*wave(u)+.16*wave(3*u+.16)+.12*wave(7*u-.21);
  const runoff=Math.max(0,wave(5*u+.19*wave(2*u))*.58+.42*wave(11*u-.11));
  const splash=Math.exp(-h/(.13+.45*shelter));
  const stain=.38*splash+.21*runoff*runoff*Math.max(0,1-h/(.35+2.7*shelter))**2;
  const offset=(y*canvas.width+x)*4;
  pixels.data.set([54+20*(1-shelter),58+11*shelter,39,Math.round(255*stain)],offset);
 }
 ctx.putImageData(pixels,0,0);return canvas;
}

export function weatheringMap(T){
 const map=new T.CanvasTexture(weatheringTile());
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;
 return map;
}

// All static batches have world-aligned vertices. Project along each wall's
// tangent so the stain joins across tiles and turns with oblique façades.
export function shadeMasonry(shader,map,mask){
 shader.uniforms.masonryWear={value:map};
 shader.vertexShader='varying vec3 wearCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec2 along=vec2(normal.z,-normal.x);
  wearCoord=vec3(dot(position.xz,along)/${wearWidth},position.y/${wearHeight},1.-smoothstep(.12,.48,abs(normal.y)));
 `);
 shader.fragmentShader='uniform sampler2D masonryWear; varying vec3 wearCoord;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
  #include <alphamap_fragment>
  if(wearCoord.z>.01 && wearCoord.y>=-.03 && wearCoord.y<1. && (${mask})>.01){
   vec4 patina=texture2D(masonryWear,vec2(wearCoord.x,clamp(wearCoord.y,0.,1.)));
   diffuseColor.rgb=mix(diffuseColor.rgb,patina.rgb,patina.a*wearCoord.z*(${mask}));
  }
 `);
}
