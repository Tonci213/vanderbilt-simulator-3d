// Tile a height field before differencing it so adjacent patches have identical seams.
export function aggregatePixels(size=128) {
  const height=new Float32Array(size*size), rgba=new Uint8Array(size*size*4);
  let seed=2371;
  for(let i=0;i<height.length;i++){
    seed=Math.imul(seed,1664525)+1013904223|0;
    const grain=(seed>>>0)/4294967296;
    height[i]=grain>.81 ? .49+grain*.35 : grain*.32;
  }
  const at=(x,y)=>height[((y+size)%size)*size+(x+size)%size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4, dx=(at(x-1,y)-at(x+1,y))*.63, dz=(at(x,y-1)-at(x,y+1))*.63;
    const inv=1/Math.hypot(dx,dz,1);
    rgba.set([Math.round(127.5*(1+dx*inv)),Math.round(127.5*(1+dz*inv)),Math.round(127.5*(1+inv)),Math.round(255*at(x,y))],i);
  }
  return rgba;
}
export function groundLighting(T,buildings) {
  const grains=new T.DataTexture(aggregatePixels(),128,128);
  grains.wrapS=grains.wrapT=T.RepeatWrapping;
  grains.generateMipmaps=true;grains.minFilter=T.LinearMipmapLinearFilter;
  grains.magFilter=T.LinearFilter;grains.needsUpdate=true;
  const image=document.createElement('canvas');image.width=image.height=768;
  const g=image.getContext('2d');g.fillStyle='white';g.fillRect(0,0,768,768);
  g.scale(768/2000,768/2000);g.translate(1075,970);
  g.lineJoin=g.lineCap='round';g.globalCompositeOperation='darken';
  // A height-dependent skylight bake around each surveyed wall, including courtyards.
  // Omit the elevated wings spanning open public walkways.
  for(const b of buildings){
    if(b.base || b.num==='23C' || b.num==='22' || b.num==='131' || !(b.h>2))continue;
    g.beginPath();
    for(const ring of b.rings){g.moveTo(...ring[0]);for(const pt of ring.slice(1))g.lineTo(...pt);g.closePath();}
    const reach=Math.min(10,1.5+b.h*.19);
    for(const [width,tone] of [[2,247],[1.25,236],[.65,219],[.31,199]]){
      g.strokeStyle='rgb('+tone+' '+tone+' '+tone+')';g.lineWidth=width*reach;g.stroke();
    }
  }
  const exposure=new T.CanvasTexture(image);exposure.colorSpace=T.NoColorSpace;
  function apply(shader,position,amount){
    shader.uniforms.roadNormal={value:grains};shader.uniforms.wallExposure={value:exposure};
    shader.fragmentShader='uniform sampler2D roadNormal, wallExposure;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec2 surfacePoint=${position};float roughCoverage=clamp(${amount},0.,1.);
        vec4 stoneSample=texture2D(roadNormal,surfacePoint/.94);
        vec2 relief=(stoneSample.rg*2.-1.)*roughCoverage;
        vec3 delta=mat3(viewMatrix)*vec3(relief.x,0.,relief.y);
        normal=normalize(normal+delta-normal*dot(normal,delta));`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        vec2 lightUV=vec2((surfacePoint.x+1075.)/2000.,(1030.-surfacePoint.y)/2000.);
        float exposure=texture2D(wallExposure,clamp(lightUV,0.,1.)).r;
        reflectedLight.indirectDiffuse*=mix(1.,exposure,roughCoverage);
        reflectedLight.directDiffuse*=1.+(stoneSample.a-.35)*.20*roughCoverage;`);
  }
  return {apply,dispose(){grains.dispose();exposure.dispose();}};
}
