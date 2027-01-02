import {seasonSheet,drawSeasonSprite} from './seasonSprites.js';
import {reflectedSky,paintedPanes} from './skyReflection.js';
// Kept free of Three imports so the Canvas renderer can share the same weather.
const skies = {
  morning:{sky:['#508bd2','#a8daf2','#ffdfb2'],cloud:'#fff1d9',sun:'#ffda9e',ambient:'#e1edff',bounce:'#fff0d2',key:2.44,fill:1.72,lamps:0,az:1.66,alt:.42},
  day:{sky:['#246ec1','#82c8ef','#e6f4ff'],cloud:'#fffef4',sun:'#ffebcf',ambient:'#e6f2ff',bounce:'#f6dec6',key:2.25,fill:1.65,lamps:0,az:2.55,alt:1.31},
  sunset:{sky:['#584b97','#ef937e','#ffca83'],cloud:'#ffcca6',sun:'#ff9f57',ambient:'#eddffb',bounce:'#ffcdc0',key:2.66,fill:1.18,lamps:.42,az:-1.77,alt:.235},
  night:{sky:['#070e26','#243661','#506787'],cloud:'#576e96',sun:'#b4cbff',ambient:'#afc6ff',bounce:'#ad96a8',key:.67,fill:.83,lamps:1,az:-.54,alt:.52}
};
const overcast={
  morning:['#687f99','#9caec0','#e5d9c9'],
  day:['#667c99','#a9bbcc','#deebee'],
  sunset:['#555573','#a98586','#eab598'],
  night:['#0e182b','#283551','#485873']
};
const ground={
  spring:['#b2cc78','#8db848','#61883b'],
  summer:['#9cb269','#70a049','#49793f'],
  fall:['#c3b972','#9a9b4f','#747738'],
  winter:['#b4b8a1','#868952','#75714f']
};

// Approximate the sun's daily arc at Nashville's latitude. A representative
// declination per season keeps winter shadows longer at the same clock hour.
function sunshine(season,period,hour,base){
  if(!Number.isFinite(hour)||period==='night')return {az:base.az,alt:base.alt};
  const [declination,noon]=({spring:[.16,12.75],summer:[.36,12.85],fall:[-.18,12.2],winter:[-.38,11.88]})[season];
  const lat=.631,h=(hour-noon)*Math.PI/12;
  const vertical=Math.sin(lat)*Math.sin(declination)+Math.cos(lat)*Math.cos(declination)*Math.cos(h);
  const az=Math.atan2(-Math.sin(h),Math.cos(lat)*Math.tan(declination)-Math.sin(lat)*Math.cos(h));
  const alt=Math.tan(Math.max(.18,Math.asin(vertical)));
  return {az,alt};
}

export function skyConditions(season='fall',weather='clear',period='day',hour) {
  const base=skies[period]||skies.day;
  const wet=weather==='rain', snow=weather==='snow', night=period==='night';
  const cover=wet?.94:snow?.84:weather==='cloudy'?.71:0;
  const sky=cover?overcast[period]||overcast.day:base.sky;
  const grass=snow?['#f2f4fb','#dde7ef','#c5d1dc']:ground[season]||ground.fall;
  const particle=wet?'rain':snow?'snow':season==='fall'?'leaf':season==='spring'?'petal':null;
  return {
    ...base,...sunshine(season,period,hour,base),season,weather,period,hour,sky,grass,particle,wet,snow,night,cover,
    key:base.key*(1-.88*cover),
    fill:base.fill*(1+(night?.14:wet?.16:.32)*cover),
    haze:(night?.0034:period==='morning'?.0026:.00195)+(wet?.0031:snow?.0038:cover*.0012),
    lamps:Math.max(base.lamps,wet?.17:snow?.1:0)
  };
}

// A single camera-centred, world-aligned volume. The particles wrap at its
// edges, so they pass behind buildings and respond naturally to camera turns.
export function precipitation(T,scene,quality) {
  const atlas=new T.CanvasTexture(seasonSheet());
  atlas.colorSpace=T.SRGBColorSpace;
  const uniforms={seasonAtlas:{value:atlas},clock:{value:0},kind:{value:0},brightness:{value:1}};
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
    uniform float clock,kind;
    varying vec2 coord;
    varying float opacity,variation;
    float randomAt(float n) {
      return fract(43758.5453*sin(n*47.37));
    }
    void main() {
      float id=float(gl_InstanceID)+1.;
      float a=randomAt(id), b=randomAt(id+1709.), c=randomAt(id+6329.);
      variation=c;
      bool rain=kind<.5, snow=kind>.5 && kind<1.5;
      vec3 span=vec3(35.,18.,35.);
      float phase=6.28*a;
      float speed=rain?12.+b*3.:snow?1.05+b*.87:.73+b*.57;
      float breeze=rain?2.3:snow?.62:.87;
      vec3 drift=vec3(clock*breeze,-clock*speed,clock*breeze*.21);
      if(!rain)drift+=vec3(sin(clock*1.53+phase)*.39,sin(clock+phase)*.19,cos(clock*.9+phase)*.56);
      vec3 offset=vec3(0.,3.,0.);
      vec3 delta=mod(vec3(a,b,c)*span+drift-cameraPosition-offset+span*.5,span)-span*.5+offset;
      vec3 world=delta+cameraPosition;
      vec4 eye=viewMatrix*vec4(world,1.);
      float dist=length(delta);
      opacity=smoothstep(1.,3.,dist)*(1.-smoothstep(12.,17.,dist))*smoothstep(.02,.58,world.y);
      if(eye.z>-.55)opacity=0.;
      coord=position.xy*2.;
      if(rain){
        vec3 line=mat3(viewMatrix)*vec3(-.155,1.,-.03);
        eye.xy+=line.xy*position.y*(.4+.24*c);
        eye.x+=position.x*(.013+.0021*dist);
        opacity*=.36+.21*a;
      } else {
        float size=snow?.032+.059*b:(kind>2.5?.071:.126)*(.85+.49*b);
        float angle=phase+clock*(1.+b);
        vec2 face=position.xy;
        if(!snow)face*=1.42;
        eye.xy+=size*mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*face;
      }
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader:`
    uniform float kind,brightness,clock;uniform sampler2D seasonAtlas;
    varying vec2 coord;
    varying float opacity,variation;
    void main(){
      vec3 tint=vec3(.9,.96,1.);
      float mask=1.-smoothstep(.23,1.,length(coord));
      if(kind<.5){
        mask=(1.-abs(coord.x))*(1.-coord.y*coord.y);
      }else if(kind>1.5){
        float frame=mod(floor(clock*8.+variation*8.),8.);
        vec2 local=clamp(coord*.5+.5,.02,.98);
        vec4 leaf=texture2D(seasonAtlas,vec2((frame+local.x)/8.,(local.y+float(kind<2.5))*.5));
        mask=leaf.a;tint=leaf.rgb*(.90+.18*variation);
        if(mask<.12)discard;
      }
      gl_FragColor=vec4(tint*brightness,opacity*mask);
      #include <colorspace_fragment>
    }`
  });
  material.addEventListener('dispose',()=>atlas.dispose());
  const maxDrops=[1150,1750,2300][quality];
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,maxDrops);
  batch.frustumCulled=false;
  batch.renderOrder=3;
  batch.name='Precipitation';
  scene.add(batch);
  const kind={rain:0,snow:1,leaf:2,petal:3};
  return (climate,time)=>{
    const type=kind[climate.particle];
    batch.visible=type!==undefined;
    if(!batch.visible)return;
    batch.count=Math.round(maxDrops*[1,.77,.082,.12][type]);
    uniforms.clock.value=time;
    uniforms.kind.value=type;
    uniforms.brightness.value=climate.night?.48:1;
  };
}

export function drawPrecipitation(g,w,h,climate,time,yaw) {
  const {particle,night}=climate;
  if(!particle)return;
  const rain=particle==='rain',snow=particle==='snow',petal=particle==='petal';
  const count=Math.round((rain?210:snow?153:22)*Math.min(1.8,w*h/880000));
  const wrap=n=>n-Math.floor(n);
  g.save();
  g.globalAlpha=night?.57:.81;
  if(rain){
    g.strokeStyle='#dfedff87';g.lineWidth=1;g.beginPath();
  }
  for(let i=1;i<=count;i++){
    const a=wrap(i*.618034),speed=.75+.6*a;
    const y=wrap(i*.789123+time*speed*(rain?1.25:snow?.137:.08))*(h+42)-22;
    const wave=rain?0:Math.sin(time*1.7+i)*.026;
    const x=wrap(Math.sin(i*12.9898)*43856.45+wave+time*(rain?.19:.04)-yaw/Math.PI)*(w+52)-26;
    if(rain){g.moveTo(x,y);g.lineTo(x+2*speed,y-14*speed);continue}
    g.fillStyle=snow?'#f7fcff':petal?'#ffdae6':i%2?'#ffbd43':'#e06725';
    const size=snow?1.83*speed:(petal?3.4:4.6)*speed;
    if(!snow){drawSeasonSprite(g,petal,time,a,x,y,size);continue}
    g.beginPath();
    g.ellipse(x,y,size,snow?size:size*(.2+.48*Math.abs(Math.sin(i+time*1.51))),time*1.23+i,0,Math.PI*2);
    g.fill();
  }
  if(rain)g.stroke();
  g.restore();
}

// One draw for every light on campus. The upper billboards are depth-tested
// behind façades, while the lower circles follow the ground at each post.
export function pathLights(T,scene,lamps,power) {
  const material=new T.ShaderMaterial({
    uniforms:{power},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
    varying vec2 coord;
    varying float fade,isBulb;
    void main(){
      vec3 center=instanceMatrix[3].xyz;
      coord=position.xy*2.;
      isBulb=step(1.,center.y);
      vec4 p=viewMatrix*vec4(center,1.);
      fade=1.-smoothstep(85.,234.,-p.z);
      if(isBulb>.5){
        p.xy+=position.xy*3.5;
        p.z+=.3;
      }else{
        p=viewMatrix*vec4(center+vec3(position.x,0.,-position.y)*9.6,1.);
      }
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`
    uniform float power;
    varying vec2 coord;
    varying float fade,isBulb;
    void main(){
      float d=length(coord),intensity=1.-smoothstep(.0,.98,d);
      float glow=.26*intensity*intensity;
      if(isBulb>.5){
        glow+=.66*(1.-smoothstep(.057,.175,d))+.24*pow(intensity,6.);
      }
      gl_FragColor=vec4(1.,.74,.36,power*glow*fade);
    }`
  });
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,lamps.length*2);
  const matrix=new T.Matrix4();
  lamps.forEach(([x,z],i)=>{
    batch.setMatrixAt(i*2,matrix.setPosition(x,.038,z));
    batch.setMatrixAt(i*2+1,matrix.setPosition(x,4.04,z));
  });
  batch.name='Path lighting';
  batch.frustumCulled=false;
  scene.add(batch);
  return batch;
}

// Each elevation texture contains either one window or three across by two
// high. Give individual rooms a stable pattern of warm light after dark.
export function litWindows(scene,power,sky) {
  const finished=new Set();
  for(const {material:m} of scene.children){
    if(!m||!['facade','campus-elevation','glass','window-pane'].includes(m.name)||finished.has(m))continue;
    finished.add(m);
    const previousCompile=m.onBeforeCompile;
    m.customProgramCacheKey=()=>m.name+'-skylight';
    m.onBeforeCompile=(shader,renderer)=>{
      previousCompile.call(m,shader,renderer);
      reflectedSky(shader,sky,m.name==='window-pane'?'1.0':paintedPanes);
      if(m.name==='glass'||m.name==='window-pane')return;
      shader.uniforms.lampPower=power;
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float glassDepth=smoothstep(.014,.095,diffuseColor.b-diffuseColor.r);
        vec3 surfaceDx=dFdx(-vViewPosition),surfaceDy=dFdy(-vViewPosition);
        vec3 tx=cross(surfaceDy,normal),ty=cross(normal,surfaceDx);
        float det=dot(surfaceDx,tx);
        vec3 grad=dFdx(glassDepth)*tx+dFdy(glassDepth)*ty;
        float edgeWeight=1.-smoothstep(12.,65.,length(vViewPosition));
        normal=normalize(normal+.018*edgeWeight*sign(det)*grad/max(.0002,abs(det)));
      `);
      const grid=m.name==='facade'?'vec2(1.)':'vec2(3.,2.)';
      shader.fragmentShader='uniform float lampPower;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        if(lampPower>.0 && diffuseColor.b>1.31*diffuseColor.r && diffuseColor.b>.033){
          vec2 room=floor(vMapUv*`+grid+`);
          float r=fract(sin(dot(room,vec2(38.65,118.64)))*9327.);
          float lightness=smoothstep(.029,.118,diffuseColor.b);
          totalEmissiveRadiance+=lampPower*step(.58,r)*(.22+.6*lightness)*vec3(.99,.57,.23);
        }
      `);
    };
  }
}
