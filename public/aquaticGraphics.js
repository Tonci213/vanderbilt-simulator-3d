// Real time pool ripples. The flow texture encodes a smooth 2D vector field;
// lanes stay on the existing 25-yard pool geometry. No authored beach scenery.
export function flowPixels(n=64){
 const p=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=x/n*Math.PI*2,b=y/n*Math.PI*2,i=(y*n+x)*4;
  p.set([Math.round(127.5+76*Math.sin(a+2*b)),Math.round(127.5+76*Math.cos(2*a-b)),Math.round(127.5+90*Math.sin(a+b)),255],i);
 }
 return p;
}
export function planarPool(T,renderer,compact=false){
 const height=-.16,clock={value:0},amount={value:0},mirrorTex={value:null},mirrorMatrix={value:new T.Matrix4()};
 const flow=new T.DataTexture(flowPixels(),64,64);flow.wrapS=flow.wrapT=T.RepeatWrapping;flow.minFilter=flow.magFilter=T.LinearFilter;flow.needsUpdate=true;
 let target,view,stage,water,last=-Infinity;
 const plane=new T.Plane(new T.Vector3(0,1,0),-height),pos=new T.Vector3(),look=new T.Vector3(),up=new T.Vector3();
 function bind(mesh){
  if(!mesh?.material?.map)return;
  const mat=mesh.material;mat.customProgramCacheKey=()=> 'rec-water-flow-mirror-v2';
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{poolTime:clock,poolReflection:amount,poolMirror:mirrorTex,poolMatrix:mirrorMatrix,poolFlow:{value:flow}});
   s.vertexShader='uniform mat4 poolMatrix; varying vec4 mirrorClip;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 poolWorld=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      poolWorld=instanceMatrix*poolWorld;
    #endif
    mirrorClip=poolMatrix*modelMatrix*poolWorld;
   `);
   s.fragmentShader='uniform float poolTime,poolReflection;uniform sampler2D poolMirror,poolFlow; varying vec4 mirrorClip;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
      vec2 flow=(texture2D(poolFlow,vMapUv*5.).rg-.5);
      float phase=poolTime*.12;
      vec2 ripple=flow*sin(phase*6.283+vMapUv.y*12.)*.008;
      float caustic=sin((vMapUv.x+ripple.x)*176.+poolTime*1.4)*sin((vMapUv.y+ripple.y)*112.-poolTime*1.1);
      diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv+ripple*.24).rgb,.35);
      diffuseColor.rgb+=vec3(.015,.055,.065)*pow(max(0.,caustic),3.);
      if(poolReflection>.01&&mirrorClip.w>.001){
       vec2 q=mirrorClip.xy/mirrorClip.w*.5+.5+ripple;
       if(all(greaterThan(q,vec2(.008)))&&all(lessThan(q,vec2(.992))))
        diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(poolMirror,q).rgb,poolReflection*(.32+.1*caustic));
      }
    `);
  };
  mat.needsUpdate=true;
 }
 function select(scene){
  if(stage===scene)return;stage=scene;water=null;amount.value=0;last=-Infinity;
  scene?.traverse(o=>{if(o.isMesh&&o.material?.name==='Rec animated pool water')water=o;});
  if(water)bind(water);
 }
 return {update(scene,camera,t,enabled){
  select(scene);if(!water)return;
  clock.value=t;amount.value=0;
  if(!enabled||camera.position.y<=height+.3)return;
  if(!target){
   target=new T.WebGLRenderTarget(compact?320:640,compact?224:384,{depthBuffer:true});target.texture.colorSpace=T.LinearSRGBColorSpace;
   view=new T.PerspectiveCamera();mirrorTex.value=target.texture;
  }
  // Refresh at most every 100 ms. Between passes the actual reflection is
  // retained and its ripples continue to evolve.
  if(t-last<.10){amount.value=.78;return;}
  last=t;camera.updateMatrixWorld();
  pos.copy(camera.position);pos.y=2*height-pos.y;
  camera.getWorldDirection(look);look.y=-look.y;
  up.set(0,1,0).applyQuaternion(camera.quaternion);up.y=-up.y;
  view.position.copy(pos);view.up.copy(up);view.lookAt(pos.clone().add(look));view.updateMatrixWorld();
  view.projectionMatrix.copy(camera.projectionMatrix);view.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirrorMatrix.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
  const old=renderer.getRenderTarget(),clip=renderer.clippingPlanes,visible=water.visible;
  try{
   water.visible=false;renderer.clippingPlanes=[plane];renderer.setRenderTarget(target);renderer.render(scene,view);amount.value=.78;
  }finally{renderer.setRenderTarget(old);renderer.clippingPlanes=clip;water.visible=visible;}
 },dispose(){target?.dispose();flow.dispose();stage=water=null;}};
}

// A slight volumetric-scattering approximation for the existing path lamps.
// Cone silhouettes are drawn only near the camera in damp/night conditions.
export function lampMist(T,scene,lamps,power,compact){
 const geometry=new T.CylinderGeometry(.11,2.15,3.85,12,1,true),mist={value:0};
 const material=new T.ShaderMaterial({uniforms:{power,mist},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 localPoint;varying float fade;void main(){
    localPoint=position;vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);fade=1.-smoothstep(15.,46.,-p.z);
    gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`uniform float power,mist;varying vec3 localPoint;varying float fade;void main(){
   float y=(localPoint.y+1.925)/3.85;
   float a=mist*power*fade*smoothstep(0.,.25,y)*(1.-smoothstep(.75,1.,y))*.055;
   gl_FragColor=vec4(1.,.71,.36,a);
  }`});
 const mesh=new T.InstancedMesh(geometry,material,compact?12:24);mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh);
 const m=new T.Matrix4();let oldX=1e9,oldZ=1e9;
 return (camera,climate,enabled)=>{
  mist.value=climate?.wet?.9:climate?.night?.30:0;
  mesh.visible=enabled&&power.value>.02&&mist.value>0;
  if(!mesh.visible)return;
  if(Math.hypot(camera.x-oldX,camera.z-oldZ)<3)return;oldX=camera.x;oldZ=camera.z;
  const closest=lamps.map(([x,z])=>({x,z,d:(x-camera.x)**2+(z-camera.z)**2})).filter(p=>p.d<46*46).sort((a,b)=>a.d-b.d).slice(0,mesh.instanceMatrix.count);
  mesh.count=closest.length;for(let i=0;i<closest.length;i++){const {x,z}=closest[i];mesh.setMatrixAt(i,m.makeTranslation(x,2.02,z));}mesh.instanceMatrix.needsUpdate=true;
 };
}
