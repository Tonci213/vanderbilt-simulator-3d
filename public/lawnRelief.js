// Library Lawn is the high ground west of 21st Avenue. Keep Central Library
// and its public approaches on a level terrace. Blend the outer edges into
// the remaining campus grade; actual local stairs and landings are retained.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// Central Library core and facing direction match campusData.cores.library.
// u spans the frontage, v points towards Library Lawn. The terrace includes
// the rear of the building, both side entries and the full player approach.
const library={x:328.72,z:-135.81,a:-1.67819};
const lc=Math.cos(library.a),ls=Math.sin(library.a);
function libraryLevelFactor(x,z){
 const dx=x-library.x,dz=z-library.z,u=lc*dx-ls*dz,v=ls*dx+lc*dz;
 const across=smooth((u+62)/28)*(1-smooth((u-34)/28));
 const along=smooth((v+50)/18)*(1-smooth((v-100)/45));
 return 1-across*along;
}
export function lawnDatum(x,z){
 if(x<31||x>340||z< -368||z>12)return 0;
 const v=(z+100.1-(x-296)*.108)/Math.hypot(1,.108);
 const u=x+v*.108/Math.hypot(1,.108);
 return 8.3*smooth((u-65)/166)*(1-smooth((u-291)/28))*
  smooth((v+215)/161)*(1-smooth((v-8)/67))*libraryLevelFactor(x,z);
}
// Keep floor lines and ridges horizontal. The plinth meets the local grade.
export function architecturalY(x,y,z,anchor){
 return y+Math.min(1,Math.max(0,y/3.7))*(anchor-lawnDatum(x,z));
}
export function wingDatum(ring){
 let x=0,z=0;for(const p of ring){x+=p[0];z+=p[1]}
 return lawnDatum(x/ring.length,z/ring.length);
}
// All exterior materials share the same world-space displacement, including
// instanced foliage and the shadow depth pass. Interior and city scenes use
// their original projection.
const shaderDatum=`
float campusLawnDatum(vec2 p) {
 if(p.x<31.0 || p.x>340.0 || p.y< -368.0 || p.y>12.0) return 0.0;
 vec2 d=p-vec2(${library.x},${library.z});
 float lu=${lc.toFixed(10)}*d.x-(${ls.toFixed(10)})*d.y;
 float lv=${ls.toFixed(10)}*d.x+(${lc.toFixed(10)})*d.y;
 float level=1.0-smoothstep(-62.0,-34.0,lu)*(1.0-smoothstep(34.0,62.0,lu))*
  smoothstep(-50.0,-32.0,lv)*(1.0-smoothstep(100.0,145.0,lv));
 float v=(p.y+100.1-(p.x-296.0)*.108)/1.00581509;
 float u=p.x+v*.108/1.00581509;
 return 8.3*smoothstep(65.0,231.0,u)*(1.0-smoothstep(291.0,319.0,u))*
 smoothstep(-215.0,-54.0,v)*(1.0-smoothstep(8.0,75.0,v))*level;
}`;
export function installLawnProjection(T,scene){
 const enabled={value:0},seen=new WeakSet();
 const bind=mat=>{
  if(!mat||seen.has(mat)||mat.isShaderMaterial||mat.isRawShaderMaterial)return;
  seen.add(mat);
  const previous=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
  mat.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   shader.uniforms.lawnProjection=enabled;
   shader.vertexShader='uniform float lawnProjection;\n'+shaderDatum+'\n'+shader.vertexShader.replace('#include <project_vertex>',
    T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',
     'vec4 campusWorld=modelMatrix*mvPosition; campusWorld.y+=lawnProjection*campusLawnDatum(campusWorld.xz); mvPosition=viewMatrix*campusWorld;'))
    .replace('#include <worldpos_vertex>',T.ShaderChunk.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;',
     'worldPosition = modelMatrix * worldPosition; worldPosition.y+=lawnProjection*campusLawnDatum(worldPosition.xz);'));
  };
  mat.customProgramCacheKey=()=>cache+'/library-lawn-2-level-terrace';mat.needsUpdate=true;
 };
 const bindObject=o=>{
  if(Array.isArray(o.material))o.material.forEach(bind);else bind(o.material);
  if(o.castShadow&&o.isMesh){
   if(!o.customDepthMaterial)o.customDepthMaterial=depth;
   bind(o.customDepthMaterial);
  }
 };
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 scene.traverse(bindObject);
 const added=e=>e.child.traverse(bindObject);
 scene.addEventListener('childadded',added);
 scene.onBeforeRender=()=>{enabled.value=1};
 scene.onAfterRender=()=>{enabled.value=0};
 return ()=>{scene.removeEventListener('childadded',added);depth.dispose()};
}
