// Library Lawn is the high ground west of 21st Avenue. Apply its long grade
// to the whole exterior, including the buildings, rather than piling a bank
// on top of a flat path. The local mesh supplies the actual treads and landings.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function lawnDatum(x,z){
 if(x<31||x>340||z< -368||z>12)return 0;
 const v=(z+100.1-(x-296)*.108)/Math.hypot(1,.108);
 const u=x+v*.108/Math.hypot(1,.108);
 return 8.3*smooth((u-65)/166)*(1-smooth((u-291)/28))*
  smooth((v+215)/161)*(1-smooth((v-8)/67));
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
 float v=(p.y+100.1-(p.x-296.0)*.108)/1.00581509;
 float u=p.x+v*.108/1.00581509;
 return 8.3*smoothstep(65.0,231.0,u)*(1.0-smoothstep(291.0,319.0,u))*
 smoothstep(-215.0,-54.0,v)*(1.0-smoothstep(8.0,75.0,v));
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
  mat.customProgramCacheKey=()=>cache+'/library-lawn-1';mat.needsUpdate=true;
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
