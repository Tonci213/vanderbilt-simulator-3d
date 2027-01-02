export function campusRoofMaterial(T,atlas,winter){
  const photographed=new T.MeshLambertMaterial({map:atlas,name:'NAIP campus roofs',polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  photographed.onBeforeCompile=shader=>{
   shader.uniforms.winterRoof=winter;
   shader.vertexShader='varying vec3 roofPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroofPoint=position;');
   shader.fragmentShader='uniform float winterRoof;varying vec3 roofPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 st=roofPoint.xz*vec2(3.2,5.4);
    st.x+=.5*mod(floor(st.y),2.);
    float edge=min(fract(st.y),1.-fract(st.y)),aa=fwidth(st.y);
    float row=(1.-smoothstep(.015,.058+aa,edge))*(1.-smoothstep(.15,.8,aa));
    float fleck=fract(sin(dot(floor(st),vec2(17.23,39.37)))*4315.);
    diffuseColor.rgb*=1.+(.07*(fleck-.5)-.12*row)*(1.-smoothstep(.2,1.,aa));
    float level=abs(normalize(cross(dFdx(roofPoint),dFdy(roofPoint))).y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.76,.77),winterRoof*smoothstep(.75,.97,level)*(.54+.16*sin(roofPoint.x*.7+roofPoint.z*.18)));
   `);
  };
  return photographed;
}
