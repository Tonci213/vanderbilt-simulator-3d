// One bounded full-screen pass on capable High desktop devices. The compact
// renderer keeps the same materials, local reflections and lamp halos without
// allocating an extra full-screen framebuffer.
export function cinematicSettings({quality,compact,scale,wet=false,night=false,speed=0,mode='walk',room=false,reduced=false,transition=false}){
 const enabled=quality===2&&!compact&&scale>=.86&&!room&&!transition;
 return {enabled,reflection:enabled&&wet?1:0,bloom:enabled?(night?.28:.13):0,
  motion:enabled&&!reduced&&mode!=='walk'?Math.min(.004,Math.max(0,(Math.abs(speed)-3)*.00042)):0};
}
export function cinematicPass(T,renderer){
 let target,screen,material,camera;const size=new T.Vector2();
 function init(){
  // A half-float target preserves light values above white for bloom; the
  // ordinary RGBA target is a deterministic fallback on other hardware.
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,type:hdr?T.HalfFloatType:T.UnsignedByteType});
  target.texture.colorSpace=T.LinearSRGBColorSpace;
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const uniforms={image:{value:target.texture},depth:{value:target.depthTexture},pixel:{value:new T.Vector2()},
   inverseProjection:{value:new T.Matrix4()},projection:{value:new T.Matrix4()},cameraWorld:{value:new T.Matrix4()},
   rainMap:{value:null},rainOrigin:{value:new T.Vector2()},reflection:{value:0},bloom:{value:0},motion:{value:0}};
  material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 st;
    uniform sampler2D image,depth,rainMap;
    uniform vec2 pixel,rainOrigin;uniform mat4 inverseProjection,projection,cameraWorld;
    uniform float reflection,bloom,motion;
    vec3 viewPosition(vec2 uv,float z){
     vec4 p=inverseProjection*vec4(uv*2.-1.,z*2.-1.,1.);return p.xyz/p.w;
    }
    vec3 highlight(vec2 uv){return max(texture2D(image,uv).rgb-vec3(.78),vec3(0.));}
    void main(){
     vec3 c=texture2D(image,st).rgb;
     if(motion>0.){
      vec2 dir=(st-.5)*motion; // subtle peripheral blur; keep centre and HUD sharp
      c=mix(c,(texture2D(image,st-dir).rgb+texture2D(image,st-dir*2.).rgb)*.5,.40);
     }
     if(reflection>.5){
      float d=texture2D(depth,st).r;
      vec3 p=viewPosition(st,d);
      vec3 world=(cameraWorld*vec4(p,1.)).xyz;
      vec2 uv=(world.xz-rainOrigin)/48.+.5;
      // Only measured, wet road receivers, not building roofs or grass.
      if(d<.99999&&max(abs(uv.x-.5),abs(uv.y-.5))<.45&&world.y<.30&&world.y>-.35&&length(p)<42.){
       float wet=texture2D(rainMap,vec2(uv.x,1.-uv.y)).a;
       vec3 n=normalize(mat3(cameraWorld)*cross(dFdx(p),dFdy(p)));
       if(wet>.06&&abs(n.y)>.86){
        vec3 normal=transpose(mat3(cameraWorld))*vec3(0.,1.,0.);
        vec3 ray=normalize(reflect(normalize(p),normal));
        // Probe the real colour/depth buffer, so moving vehicles and lights
        // can appear in puddles. The existing map covers off-screen objects.
        float travel=.3;
        for(int i=0;i<12;i++){
         travel+=.40+float(i)*.19;
         vec3 q=p+normal*.07+ray*travel;
         vec4 proj=projection*vec4(q,1.);
         if(proj.w<.1)break;
         vec2 at=proj.xy/proj.w*.5+.5;
         if(any(lessThan(at,vec2(.02)))||any(greaterThan(at,vec2(.98))))break;
         float sampleDepth=texture2D(depth,at).r;
         if(sampleDepth>=.99999)continue;
         vec3 hit=viewPosition(at,sampleDepth);
         float delta=hit.z-q.z;
         if(delta>0.&&delta<.75+travel*.045){
          vec3 hitWorld=(cameraWorld*vec4(hit,1.)).xyz;
          if(hitWorld.y>world.y+.25){
           float grazing=1.-abs(dot(normalize(p),normal));
           float edge=1.-smoothstep(.38,.49,max(abs(at.x-.5),abs(at.y-.5)));
           c=mix(c,texture2D(image,at).rgb*.85,wet*edge*(.12+.30*grazing));break;
          }
         }
        }
       }
      }
     }
     vec2 spread=pixel*4.;
     vec3 glow=highlight(st+vec2(spread.x,0.))+highlight(st-vec2(spread.x,0.))
      +highlight(st+vec2(0.,spread.y))+highlight(st-vec2(0.,spread.y));
     c+=glow*bloom*.25;
     // Gentle highlight shoulder and restrained colour grade; retain the
     // Vanderbilt brick, autumn foliage and accurate road markings.
     c=c/(1.+max(c-vec3(.74),vec3(0.))*.38);
     float luma=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(luma),c,1.045);
     c=mix(c,c*vec3(1.035,1.005,.975),smoothstep(.12,.75,luma));
     gl_FragColor=vec4(max(c,vec3(0.)),1.);
     #include <colorspace_fragment>
    }`});
  camera=new T.Camera();screen=new T.Mesh(new T.PlaneGeometry(2,2),material);screen.frustumCulled=false;
 }
 return {render(scene,view,settings,rain){
  if(!target)init();
  renderer.getDrawingBufferSize(size);
  if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);
  const u=material.uniforms;u.pixel.value.set(1/size.x,1/size.y);
  view.updateMatrixWorld();u.cameraWorld.value.copy(view.matrixWorld);u.projection.value.copy(view.projectionMatrix);
  u.inverseProjection.value.copy(view.projectionMatrixInverse);
  u.rainMap.value=rain.rainRoadMap.value||target.texture;u.rainOrigin.value.copy(rain.rainOrigin.value);
  u.reflection.value=settings.reflection*rain.rainVisible.value;u.bloom.value=settings.bloom;u.motion.value=settings.motion;
  const before=renderer.getRenderTarget();
  try{renderer.setRenderTarget(target);renderer.render(scene,view);}finally{renderer.setRenderTarget(before);}
  renderer.render(screen,camera);
 },dispose(){target?.dispose();material?.dispose();screen?.geometry.dispose();target=screen=material=null;}};
}

// Thin leaf transmission, based on the light's actual direction and colour.
// No new geometry, light probes or shadow passes.
export function leafTransmission(material){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
    float thin=smoothstep(.12,.90,dot(-normal,directionalLights[0].direction));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.24,.30,.10)*thin;
   #endif
  `);
 };
 material.customProgramCacheKey=()=> 'vanderbilt-thin-leaves-v1';
 return material;
}

// Small generated HDR environment image. RGBM encodes radiance above 1 in an
// ordinary texture, avoiding float-texture requirements on older phones.
export function hdrSkyTexture(T){
 const w=128,h=64,pixels=new Uint8Array(w*h*4);
 const texture=new T.DataTexture(pixels,w,h);texture.wrapS=T.RepeatWrapping;
 texture.minFilter=texture.magFilter=T.LinearFilter;
 const a=new T.Color(),b=new T.Color(),c=new T.Color(),sun=new T.Color(),rgb=new T.Color();
 const smooth=(lo,hi,x)=>{const f=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return f*f*(3-2*f)};
 return {texture,update(climate,direction){
  a.set(climate.sky[2]);b.set(climate.sky[1]);c.set(climate.sky[0]);sun.set(climate.sun);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const lat=((y+.5)/h-.5)*Math.PI,lon=((x+.5)/w-.5)*Math.PI*2;
   const yy=Math.sin(lat),xx=Math.cos(lat)*Math.cos(lon),zz=Math.cos(lat)*Math.sin(lon);
   const ray=Math.max(0,xx*direction.x+yy*direction.y+zz*direction.z);
   rgb.copy(a).lerp(b,smooth(-.04,.31,yy)).lerp(c,smooth(.15,.93,yy));
   if(yy<0)rgb.multiplyScalar(.22+.68*smooth(-.28,0,yy));
   const energy=(Math.pow(ray,18)*.42+Math.pow(ray,460)*4.6)*(1-climate.cover)*(climate.night?.10:1);
   rgb.r+=sun.r*energy;rgb.g+=sun.g*energy;rgb.b+=sun.b*energy;
   const m=Math.max(1/255,Math.min(1,Math.ceil(Math.max(rgb.r,rgb.g,rgb.b)/8*255)/255));
   const i=(y*w+x)*4;
   pixels.set([Math.round(255*Math.min(1,rgb.r/(m*8))),Math.round(255*Math.min(1,rgb.g/(m*8))),Math.round(255*Math.min(1,rgb.b/(m*8))),Math.round(m*255)],i);
  }
  texture.needsUpdate=true;
 },dispose(){texture.dispose()}};
}

// Fine tyre spray is emitted only by a moving ride in rain. A single tiny
// instanced draw; no collision particles, smoke or obscuring the avatar.
export function tireSpray(T,scene,compact){
 const u={origin:{value:new T.Vector3()},heading:{value:new T.Vector2()},speed:{value:0},clock:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`uniform vec3 origin;uniform vec2 heading;uniform float speed,clock;
   varying vec2 xy;varying float alpha;
   void main(){
    float id=float(gl_InstanceID);float seed=fract(sin((id+1.)*32.182)*15731.743);
    float age=fract(clock*2.2+id*.6180339);
    vec2 side=vec2(heading.y,-heading.x);
    float width=(fract(id*.5)<.25?-1.:1.)*(.12+age*(.18+seed*.42));
    vec2 back=-heading*(.5+age*min(3.,speed*.35));
    vec3 pos=origin+vec3(back.x+side.x*width,.04+age*(1.-age)*(.32+seed*.48),back.y+side.y*width);
    vec4 v=viewMatrix*vec4(pos,1.);xy=position.xy*2.;
    v.xy+=position.xy*(.03+age*.08);alpha=(1.-age)*.25;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`varying vec2 xy;varying float alpha;void main(){
   float fade=1.-smoothstep(.08,1.,length(xy));gl_FragColor=vec4(.73,.82,.88,fade*alpha);
   #include <colorspace_fragment>
  }`});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,compact?22:42);mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 return (state,climate,t,height)=>{
  mesh.visible=Boolean(climate?.wet&&!state.room&&!state.entry&&!state.drone&&['bike','scooter','cart','vandy','busTour','skate'].includes(state.mode)&&state.speed>2.5);
  if(!mesh.visible)return;
  u.origin.value.set(state.x,height,state.z);u.heading.value.set(Math.sin(state.face),-Math.cos(state.face));
  u.speed.value=state.speed;u.clock.value=t;
 };
}
