// Use the outdoor sky colours already interpolated by the weather system.
// Evaluate only on panes, after Lambert lighting and before fog/tone mapping.
export function reflectedSky(shader,sky,mask){
 if(!sky)return;
 const hdr=!!sky.hdrImage;
 shader.vertexShader='varying vec3 glassPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nglassPosition=(modelMatrix*vec4(position,1.)).xyz;');
 for(const name of ['horizon','mid','zenith','sunDir','cover','stars','hdrImage']){
  if(sky[name])shader.uniforms['glass_'+name]=sky[name];
 }
 shader.fragmentShader=`varying vec3 glassPosition;uniform vec3 glass_horizon,glass_mid,glass_zenith,glass_sunDir;
 uniform float glass_cover,glass_stars;
 ${hdr?'uniform sampler2D glass_hdrImage;':''}
 `+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float paneCoverage=clamp(${mask},0.,1.);
 if(paneCoverage>.005){
  vec3 eye=normalize(vViewPosition);
  vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
  vec3 worldEye=inverseTransformDirection(eye,viewMatrix);
  vec3 tangent=vec3(worldNormal.z,0.,-worldNormal.x);
  float incidence=max(.28,abs(dot(worldEye,worldNormal)));
  vec2 interiorUV=vec2(dot(glassPosition,tangent),glassPosition.y)-.46*vec2(dot(worldEye,tangent),worldEye.y)/incidence;
  float reveals=smoothstep(.02,.12,abs(fract(interiorUV.x/2.6)-.5));
  float transom=smoothstep(.025,.125,abs(fract(interiorUV.y/2.8)-.5));
  outgoingLight*=1.-.21*(1.-reveals*transom)*paneCoverage;
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float height=clamp(ray.y,0.,1.);
  vec3 skyColour=mix(glass_horizon,glass_mid,smoothstep(-.04,.31,height));
  skyColour=mix(skyColour,glass_zenith,smoothstep(.15,.93,height));
  vec3 reflected=mix(glass_mid*.12,skyColour,smoothstep(-.08,.12,ray.y));
  ${hdr?'vec2 envUV=vec2(atan(ray.z,ray.x)/6.2831853+.5,asin(clamp(ray.y,-1.,1.))/3.14159265+.5); vec4 env=texture2D(glass_hdrImage,envUV); reflected=mix(reflected,env.rgb*env.a*8.,.57);':''}
  float sheen=pow(max(0.,dot(ray,glass_sunDir)),64.)*(1.-glass_cover)*(1.-glass_stars);
  float grazing=1.-abs(dot(eye,normal));
  float weight=(.18+.39*grazing*grazing)*paneCoverage*(1.-.65*glass_stars);
  outgoingLight=mix(outgoingLight,reflected*.76+sheen*vec3(.53,.44,.32),weight);
 }
 #include <opaque_fragment>`);
}
// Textured elevations have cool glazing and neutral or warm masonry/mullions.
export const paintedPanes='smoothstep(.006,.040,diffuseColor.b-diffuseColor.r)*smoothstep(.012,.05,diffuseColor.b)';
