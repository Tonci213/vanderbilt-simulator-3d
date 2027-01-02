import {lampLens} from './pathLamp.js';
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
 const waterBounds=new T.Box3(),frustum=new T.Frustum(),clipMatrix=new T.Matrix4(),reflectedLook=new T.Vector3();
 const plane=new T.Plane(new T.Vector3(0,1,0),-height),pos=new T.Vector3(),look=new T.Vector3(),up=new T.Vector3();
 function bind(mesh){
  if(!mesh?.material?.map)return;
  const mat=mesh.material;mat.customProgramCacheKey=()=> 'rec-water-flow-mirror-v3';
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{poolTime:clock,poolReflection:amount,poolMirror:mirrorTex,poolMatrix:mirrorMatrix,poolFlow:{value:flow}});
   s.vertexShader='uniform mat4 poolMatrix; varying vec4 mirrorClip; varying vec3 waterWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 poolWorld=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      poolWorld=instanceMatrix*poolWorld;
    #endif
    waterWorld=(modelMatrix*poolWorld).xyz;
    mirrorClip=poolMatrix*vec4(waterWorld,1.);
   `);
   s.fragmentShader='uniform float poolTime,poolReflection;uniform sampler2D poolMirror,poolFlow; varying vec4 mirrorClip; varying vec3 waterWorld;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
      vec2 flow=(texture2D(poolFlow,vMapUv*5.).rg-.5);
      float phase=poolTime*.12;
      vec2 ripple=flow*sin(phase*6.283+vMapUv.y*12.)*.008;
      float caustic=sin((vMapUv.x+ripple.x)*176.+poolTime*1.4)*sin((vMapUv.y+ripple.y)*112.-poolTime*1.1);
      diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv+ripple*.24).rgb,.35);
      diffuseColor.rgb+=vec3(.015,.055,.065)*pow(max(0.,caustic),3.);
      if(poolReflection>.01&&mirrorClip.w>.001){
       vec2 q=mirrorClip.xy/mirrorClip.w*.5+.5+ripple;
       if(all(greaterThan(q,vec2(.008)))&&all(lessThan(q,vec2(.992)))){
        vec3 eye=normalize(cameraPosition-waterWorld);
        vec3 rippleNormal=normalize(vec3(flow.x*.09,1.,flow.y*.09));
        float grazing=1.-clamp(dot(eye,rippleNormal),0.,1.);
        float fresnel=.025+.92*pow(grazing,5.);
        diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(poolMirror,q).rgb,poolReflection*fresnel);
       }
      }
    `);
  };
  mat.needsUpdate=true;
 }
 function select(scene){
  if(stage===scene)return;stage=scene;water=null;amount.value=0;last=-Infinity;
  scene?.traverse(o=>{if(o.isMesh&&o.material?.name==='Rec animated pool water')water=o;});
  if(water){bind(water);waterBounds.setFromObject(water);}
  else if(target){target.dispose();target=null;mirrorTex.value=null;}
 }
 return {update(scene,camera,t,enabled){
  select(scene);if(!water)return;
  clock.value=t;amount.value=0;
  if(!enabled||camera.position.y<=height+.3)return;
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(clipMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(!frustum.intersectsBox(waterBounds))return;
  if(!target){
   target=new T.WebGLRenderTarget(compact?320:640,compact?224:384,{depthBuffer:true});target.texture.colorSpace=T.LinearSRGBColorSpace;
   view=new T.PerspectiveCamera();mirrorTex.value=target.texture;
  }
  // Refresh at most every 100 ms. Between passes the actual reflection is
  // retained and its ripples continue to evolve.
  if(t-last<.10){amount.value=.78;return;}
  last=t;
  pos.copy(camera.position);pos.y=2*height-pos.y;
  camera.getWorldDirection(look);look.y=-look.y;
  up.set(0,1,0).applyQuaternion(camera.quaternion);up.y=-up.y;
  view.position.copy(pos);view.up.copy(up);view.lookAt(reflectedLook.copy(pos).add(look));view.updateMatrixWorld();
  view.projectionMatrix.copy(camera.projectionMatrix);view.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirrorMatrix.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
  const old=renderer.getRenderTarget(),clip=renderer.clippingPlanes,visible=water.visible;
  try{
   water.visible=false;renderer.clippingPlanes=[plane];renderer.setRenderTarget(target);renderer.render(scene,view);amount.value=.78;
  }finally{renderer.setRenderTarget(old);renderer.clippingPlanes=clip;water.visible=visible;}
 },dispose(){target?.dispose();flow.dispose();stage=water=null;}};
}

// Rain catches a little light immediately below the frosted glass.
export function lampMist(T,scene,lamps,power,compact){
 const material=new T.ShaderMaterial({uniforms:{power},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 coord;varying float fade;void main(){
   vec3 center=instanceMatrix[3].xyz; coord=uv;
   center.y-=.30+(1.-uv.y)*1.38;
   vec4 eye=viewMatrix*vec4(center,1.);
   eye.x+=position.x*1.10;fade=1.-smoothstep(12.,40.,-eye.z);
   gl_Position=projectionMatrix*eye;
  }`,
  fragmentShader:`uniform float power;varying vec2 coord;varying float fade;void main(){
   float x=(coord.x-.5)*2.,down=1.-coord.y;
   float mist=exp(-x*x/(.08+.14*down))*smoothstep(0.,.09,down)*exp(-3.8*down);
   mist*=(1.-smoothstep(.65,1.,down))*(1.-smoothstep(.65,1.,abs(x)));
   gl_FragColor=vec4(.99,.85,.66,.095*power*fade*mist);
  }`});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,compact?8:16);
 mesh.name='Rain around lantern glass';mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh);
 const sources=lamps.map(([x,z])=>({x,z,y:lampLens(x,z)})),near=[],matrix=new T.Matrix4();
 let oldX=Infinity,oldZ=Infinity;
 return (eye,climate,enabled)=>{
  mesh.visible=!!(enabled&&climate?.wet&&power.value>.02);
  if(!mesh.visible||Math.hypot(eye.x-oldX,eye.z-oldZ)<3)return;
  oldX=eye.x;oldZ=eye.z;near.length=0;
  for(const light of sources){light.d=(eye.x-light.x)**2+(eye.z-light.z)**2;if(light.d<46*46)near.push(light)}
  near.sort((a,b)=>a.d-b.d);mesh.count=Math.min(mesh.instanceMatrix.count,near.length);
  for(let i=0;i<mesh.count;i++){const {x,y,z}=near[i];mesh.setMatrixAt(i,matrix.makeTranslation(x,y,z))}
  mesh.instanceMatrix.needsUpdate=true;
 }
}
