// Render the world once into colour and depth only when a close subject is selected.
// Controls and dialogue live outside the scene canvas.
export function subjectDistance(state, orbit) {
  if (state.meeting) return Math.max(.65, state.meeting.distance);
  if (!state.portrait || !orbit || state.entry || state.boardCamera) return 0;
  return Math.max(.65, Math.hypot(orbit.back, orbit.lift));
}

export function portraitPass(T, renderer) {
  const size = new T.Vector2();
  let target, material, screen, lens;
  function init() {
    target = new T.WebGLRenderTarget(1, 1, {depthBuffer:true});
    target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
    target.texture.colorSpace = T.LinearSRGBColorSpace;
    material = new T.ShaderMaterial({
      depthTest:false, depthWrite:false,
      uniforms:{sceneColor:{value:target.texture}, sceneDepth:{value:target.depthTexture},
        pixel:{value:new T.Vector2()}, clip:{value:new T.Vector2()}, focusMeters:{value:4}},
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 st;
        uniform sampler2D sceneColor,sceneDepth;
        uniform vec2 pixel,clip;
        uniform float focusMeters;
        float meters(vec2 uv){
          float d=texture2D(sceneDepth,uv).r;
          return clip.x*clip.y / (clip.y-d*(clip.y-clip.x));
        }
        void main(){
          float depth=meters(st);
          float radius=clamp((abs(depth-focusMeters)-.7)/max(.5,depth),0.,1.)*3.6;
          vec3 sum=texture2D(sceneColor,st).rgb; float weight=1.;
          if(radius>.12){
            for(int i=0;i<10;i++){
              float angle=float(i)*2.39996;
              vec2 q=st+vec2(cos(angle),sin(angle))*pixel*radius*sqrt((float(i)+.5)/10.);
              float neighbor=meters(q);
              float w=1.-smoothstep(.72,2.4,max(0.,depth-neighbor)/max(1.,neighbor)*4.);
              sum+=w*texture2D(sceneColor,q).rgb;weight+=w;
            }
          }
          gl_FragColor=vec4(sum/weight,1.);
          #include <colorspace_fragment>
        }`
    });
    lens = new T.Camera();
    screen = new T.Mesh(new T.PlaneGeometry(2,2),material);
    screen.frustumCulled = false;
  }
  function render(scene,camera,focus) {
    if (!target) init();
    renderer.getDrawingBufferSize(size);
    if (size.x!==target.width || size.y!==target.height) target.setSize(size.x,size.y);
    material.uniforms.pixel.value.set(1/size.x,1/size.y);
    material.uniforms.clip.value.set(camera.near,camera.far);
    material.uniforms.focusMeters.value=focus;
    const previous=renderer.getRenderTarget();
    try { renderer.setRenderTarget(target); renderer.render(scene,camera); }
    finally { renderer.setRenderTarget(previous); }
    renderer.render(screen,lens);
  }
  return {render,dispose(){target?.dispose();material?.dispose();screen?.geometry.dispose();}};
}
