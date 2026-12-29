// A desk, bed and window in a miniature room, with independent student upgrades.
// The room sleeps between camera movements and does not run the main campus loop.
const pi=Math.PI, sin=Math.sin,cos=Math.cos;
function furnish(T,scene,has,climate,redraw){
 const night=climate.period==='night',sunset=climate.period==='sunset';
 const dark='#284054',cream='#fff1cd',oak='#bd7648',veneer='#e6a166',trim='#633c30',gold='#ffb94c',sea='#327b7b',rust='#b4553b';
 const shapes=[new T.BoxGeometry(),new T.SphereGeometry(1,16,12),new T.CylinderGeometry(1,1,1,24),new T.CylinderGeometry(.57,1,1,24)];
 const mats=new Map();
 function material(c){
  if(typeof c!=='string')return c;
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  return mats.get(c);
 }
 function mesh(g,c,x,y,z,w,h,d){
  const m=new T.Mesh(g,material(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;
  scene.add(m);return m;
 }
 const box=(...p)=>mesh(shapes[0],...p),ball=(...p)=>mesh(shapes[1],...p),cyl=(...p)=>mesh(shapes[2],...p);
 function rod(c,a,b,r=.025){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),p=u.clone().lerp(v,.5);
  const m=cyl(c,...p.toArray(),r,u.distanceTo(v),r);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());
  return m;
 }
 const glowing=color=>new T.MeshBasicMaterial({color}),bulb=glowing('#fff1ae');
 // Open-front cutaway. The oak rim hides the seams between floorboards.
 box(trim,0,-.145,.02,8.28,.26,3.66);
 for(let i=0;i<12;i++)box(['#cb9166','#d99a6c','#e2a978','#db9d70'][i%4],0,-.011,-1.63+.30*i,8.16,.035,.291);
 box(veneer,0,-.143,1.86,8.32,.094,.037);
 box(night?'#657c88':'#90aeb1',0,1.42,-1.77,8.24,2.84,.16);
 box('#416770',-4.065,1.42,0,.15,2.84,3.54);
 box(cream,0,.12,-1.655,8.08,.21,.08);
 box(cream,-3.964,.12,0,.08,.21,3.45);
 box(veneer,0,2.85,-1.77,8.33,.09,.22);
 box(veneer,-4.07,2.85,0,.222,.09,3.62);
 for(const x of [-4.07,4.056])box(oak,x,1.415,x<0?1.747:-1.76,.184,2.9,.195);
 for(const [r,f,c] of [[1,.018,'#2b4151'],[.95,.023,cream],[.9,.028,rust],[.79,.033,'#f3c47d'],[.745,.038,sea],[.41,.043,'#519496'],[.29,.047,'#e4ae60']])
  cyl(c,.4,f,.74,1.95*r,.008,.931*r);
 for(let i=0;i<30;i++){
  const a=i*2*pi/30;
  box(cream,.4+cos(a)*1.18,.047,.74+sin(a)*.547,.07,.006,.071).rotation.y=pi/4;
 }
 // The bed has a thick duvet, double pillows, a knitted throw and under-bed drawer.
 const bx=-2.755;
 box(trim,bx,.38,.02,1.89,.61,2.92);
 box(veneer,bx,.40,1.49,1.73,.444,.072);
 rod(trim,[bx-.17,.405,1.57],[bx+.17,.405,1.57],.035);
 box(oak,bx,.69,-1.505,1.97,1.35,.135);
 for(let i=0;i<5;i++)box(veneer,bx+(i-2)*.362,.96,-1.422,.306,.66,.03);
 box(cream,bx,.774,.012,1.84,.257,2.88);
 for(const x of [bx-.415,bx+.415]){
  const p=ball('#fff4dd',x,1.065,-1.094,.459,.21,.41);p.rotation.x=.41;
 }
 box(sea,bx,.879,.423,1.916,.284,2.18);
 for(const s of [-1,1]){
  cyl(sea,bx+s*.943,.99,.422,.079,2.18,.079).rotation.x=pi/2;
  box('#215966',bx+s*.963,.761,.409,.116,.392,2.172);
 }
 box('#7fbfb0',bx,1.045,-.57,2.025,.125,.376);
 box('#eb9b3d',bx,1.071,1.071,2.1,.106,.503);
 for(let i=0;i<3;i++)box(cream,bx,1.13,.947+i*.125,2.081,.015,.027);
 for(const s of [-1,1])box(gold,bx+s*1.023,.91,1.07,.047,.39,.513);
 ball(gold,bx,1.17,-.724,.355,.295,.13).rotation.x=.32;
 // Campus pennant, pinboard, photographs and a string of tiny lamps.
 const flag=new T.Shape();flag.moveTo(-3.41,2.63);flag.lineTo(-2.17,2.63);flag.lineTo(-2.17,1.87);flag.lineTo(-2.79,1.51);flag.lineTo(-3.41,1.87);flag.closePath();
 const flagGeo=new T.ShapeGeometry(flag);shapes.push(flagGeo);
 mesh(flagGeo,dark,0,0,-1.62,1,1,1);
 rod(veneer,[-3.56,2.66,-1.588],[-2.02,2.66,-1.588],.044);
 for(const side of [-1,1])rod(gold,[-2.79,1.848,-1.585],[-2.79+side*.324,2.464,-1.585],.068);
 box(oak,-1.25,2.01,-1.596,1.303,.956,.101);
 box('#b57845',-1.25,2.01,-1.532,1.195,.87,.054);
 for(let i=0;i<5;i++){
  const x=-1.63+(i%3)*.36,y=2.207-Math.floor(i/3)*.389;
  box([cream,'#bce5dd',gold,'#e99580',cream][i],x,y,-1.48,.289,.291,.022).rotation.z=(i%2?-.12:.144);
  ball(rust,x,y+.092,-1.447,.027,.027,.018);
  if(i%2===0)box(dark,x,y-.023,-1.464,.212,.111,.015).rotation.z=.144;
 }
 let prev;
 for(let i=0;i<13;i++){
  const pt=[-3.911+.291*i,2.804-.244*sin(pi*i/12),-1.287];
  if(prev)rod(trim,prev,pt,.011);prev=pt;
  ball(bulb,pt[0],pt[1]-.072,pt[2],.047,.067,.047);
 }
 // Campus view, shutters and sill. Use the project's existing cover as the vista.
 const pane=glowing(night?'#6281b9':sunset?'#ffd0a2':'#ffffff');
 const windowPhoto=new T.TextureLoader().load('kirkland.webp',()=>redraw());
 windowPhoto.colorSpace=T.SRGBColorSpace;pane.map=windowPhoto;
 box(pane,.84,1.948,-1.611,2.205,1.431,.042).castShadow=false;
 for(const x of [-.341,.844,2.025])box(cream,x,1.945,-1.544,.097,1.546,.102);
 for(const y of [1.205,1.955,2.674])box(cream,.84,y,-1.556,2.424,.084,.112);
 box(veneer,.84,1.154,-1.481,2.66,.106,.38);
 for(const end of [-.32,2.025])for(let i=-1;i<=1;i++)cyl([cream,'#dc8555','#d46643'][i+1],end+i*.111,1.946,-1.422,.083,1.59,.095);
 const bookColors=[rust,sea,'#33546c',gold,cream,'#7f4e56',sea];
 const book=(x,y,z,i)=>box(bookColors[i%bookColors.length],x,y,z,.106,.269+(i%3)*.072,.285);
 for(const y of [1.774,2.352]){
  box(oak,3.135,y,-1.462,1.54,.083,.431);
  for(let i=0;i<8;i++)book(2.545+i*.128,y+.192+(i%3)*.036,-1.438,i+(y>2?2:0));
  ball(y>2?gold:sea,3.655,y+.161,-1.436,.13,.133,.133);
 }
 // Work area. The desk is present from the first day, upgrades are additive.
 for(const s of [-1,1])for(const r of [-1,1])box(trim,s*1.52+.628,.456,-.953+r*.414,.111,.911,.11);
 box(trim,.627,.86,-.954,3.464,.154,1.164);
 box(veneer,.627,.952,-.952,3.57,.106,1.244);
 box(oak,1.90,.507,-.993,.689,.761,.899);
 for(let i=0;i<3;i++){
  box(veneer,1.90,.253+i*.238,-.536,.62,.214,.055);
  ball(trim,1.9,.254+i*.238,-.482,.063,.042,.048);
 }
 for(let i=0;i<3;i++)box(bookColors[i],1.924,1.06+.083*i,-.85,.564,.081,.423).rotation.y=i*.13;
 cyl(cream,1.316,1.133,-1.12,.101,.244,.101);
 for(let i=0;i<4;i++)rod(bookColors[i+1],[1.31,1.104,-1.134],[1.2+i*.056,1.414+(i%2)*.046,-1.123],.015);
 if(has('laptop')){
  box('#333346',.40,1.042,-.893,.988,.053,.558);
  box('#7c8396',.4,1.07,-.958,.858,.016,.28);
  box('#292836',.4,1.349,-1.153,1.004,.664,.063).rotation.x=-.11;
  box(glowing('#79c3de'),.4,1.359,-1.113,.928,.558,.019).rotation.x=-.11;
  for(let i=0;i<3;i++)box(cream,.357,1.451-i*.087,-1.086,.508+.105*(i%2),.035,.023);
  const blue=new T.PointLight('#8ae9ff',.25,1.3);blue.position.set(.404,1.37,-.908);scene.add(blue);
 }else{
  for(const side of [-1,1])box(cream,.34+side*.217,1.031,-.811,.42,.044,.566).rotation.z=side*.05;
  rod(rust,[.475,1.085,-1.078],[.71,1.085,-.656],.019);
 }
 if(has('lamp')){
  cyl(dark,-.725,1.045,-.915,.209,.073,.209);
  rod(dark,[-.725,1.082,-.917],[-.856,1.74,-.92],.039);
  rod(gold,[-.856,1.74,-.92],[-.419,1.875,-.895],.046);
  mesh(shapes[3],gold,-.414,1.731,-.88,.26,.278,.26).rotation.z=.265;
  ball(bulb,-.376,1.611,-.86,.18,.103,.178);
  const point=new T.PointLight('#ffb255',2.35,2.18,2);point.position.set(-.366,1.53,-.819);scene.add(point);
 }
 if(has('chair')){
  const x=.43,z=.182;
  for(let i=0;i<5;i++){
   const a=i*2*pi/5,px=x+cos(a)*.485,pz=z+sin(a)*.485;
   rod(dark,[x,.23,z],[px,.184,pz],.046);ball('#261f29',px,.112,pz,.079,.082,.086);
  }
  cyl(dark,x,.40,z,.101,.418,.101);
  ball('#1b4954',x,.573,z,.504,.132,.421);
  ball(sea,x,1.008,z+.365,.443,.523,.141).rotation.x=.087;
  ball('#225768',x,1.448,z+.39,.321,.152,.149);
  for(const side of [-1,1]){
   box(dark,x+side*.417,.74,z,.08,.302,.094);
   box(dark,x+side*.417,.911,z,.134,.074,.49);
  }
 }else{
  cyl(oak,.417,.532,.161,.372,.119,.372);
  for(const side of [-1,1])for(const d of [-1,1])box(trim,.417+side*.197,.272,.161+d*.18,.071,.472,.071);
 }
 if(has('plant')){
  const x=3.184,z=.22;
  mesh(shapes[3],rust,x,.414,z,.477,.72,.477).rotation.z=pi;
  cyl(cream,x,.766,z,.496,.124,.496);
  cyl(trim,x,.838,z,.454,.031,.454);
  for(let i=0;i<14;i++){
   const a=i*2.399,f=.225+.456*(i%4)/3,y=1.37+(i%5)*.235;
   const pt=[x+cos(a)*f,y,z+sin(a)*f];
   rod('#326444',[x,.745,z],pt,.022);
   const leaf=ball(['#33684d','#5e984b','#89b95b'][i%3],...pt,.171,.372,.104);
   leaf.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(cos(a)*.89,.52,sin(a)*.89).normalize());
  }
 }
 const hemi=new T.HemisphereLight(night?'#c1d4ff':'#fff2e3','#fdc396',night?1.33:1.683);scene.add(hemi);
 const main=new T.DirectionalLight(night?'#ffb878':'#ffdcaa',night?1.062:2.135);
 main.position.set(2.1,5.14,3.8);main.castShadow=true;main.shadow.mapSize.set(1024,1024);
 Object.assign(main.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:17});main.shadow.normalBias=.016;main.shadow.bias=-.00034;scene.add(main);
 const accent=new T.PointLight('#ffbb67',night?2.2:.76,3.3);accent.position.set(-2.703,2.223,-.612);scene.add(accent);
 return ()=>{windowPhoto.dispose();main.shadow.dispose()};
}


function flatRoom(has,night){
 return '<svg viewBox="0 0 450 240" style="width:100%;height:100%" role="img" aria-label="Vanderbilt">'+
 '<rect x="12" y="8" width="426" height="169" rx="5" fill="'+(night?'#395568':'#668c93')+'"/><path fill="#c78655" d="M12 166H438L450 230H0Z"/><path stroke="#784434" stroke-width="8" d="M0 230H450"/>'+
 '<path fill="#193349" d="M50 25H121V69L86 89L50 69Z"/><path stroke="#f4b955" stroke-width="7" d="M67 36L85 68L103 36" fill="none"/>'+
 '<rect x="18" y="99" width="129" height="91" rx="7" fill="#7c4632"/><rect x="21" y="92" width="124" height="53" rx="16" fill="#fff1d4"/><rect x="18" y="115" width="129" height="49" rx="7" fill="#196767"/><path stroke="#fabb57" stroke-width="17" d="M20 143H146"/>'+
 '<rect x="169" y="21" width="130" height="78" fill="'+(night?'#25334a':'#afdff2')+'" stroke="#ffefd3" stroke-width="6"/><path d="M234 22V95M169 61H300" stroke="#ffefd3" stroke-width="4"/><path stroke="#754835" stroke-width="10" d="M167 171V132H341V171"/><path stroke="#e8aa70" stroke-width="9" d="M157 126H351"/><ellipse cx="246" cy="197" rx="91" ry="22" fill="#23716c" stroke="#f6c576" stroke-width="7"/>'+
 (has('lamp')?'<path d="M174 120V78H189" fill="none" stroke="#223545" stroke-width="5"/><path d="M180 76H199L211 96H170Z" fill="#ffba47"/>':'')+
 (has('laptop')?'<rect x="219" y="84" width="61" height="38" rx="5" fill="#84d2f4" stroke="#223447" stroke-width="6"/>':'<rect x="220" y="117" width="55" height="5" fill="ivory"/>')+
 '<path d="M251 158V188M228 190H274" stroke="#273645" stroke-width="7"/>'+
 (has('chair')?'<rect x="223" y="122" width="55" height="50" rx="15" fill="#245361" stroke="#55a59f" stroke-width="6"/>':'<ellipse cx="251" cy="151" rx="26" ry="10" fill="#936044"/>')+
 (has('plant')?'<path d="M383 147V83" stroke="#375b38" stroke-width="5"/><g fill="#83b44c"><ellipse cx="382" cy="85" rx="12" ry="31"/><ellipse cx="363" cy="111" rx="22" ry="13"/><ellipse cx="402" cy="103" rx="19" ry="12"/></g><path d="M355 132H409L401 176H362Z" fill="#ca6e47"/>':'')+
 '</svg>';
}
export function mountDorm(container,upgrades=[],climate={}){
 const has=k=>upgrades.includes(k);
 climate=climate||{};
 const night=climate.period==='night';
 const stage=document.createElement('div');
 stage.style.cssText='position:relative;overflow:hidden;width:100%;height:100%;display:grid;place-items:center;background:radial-gradient(ellipse at 45% 65%,'+(night?'#6b5554,#1c2c42':'#e2bb8f,#768c97')+')';
 stage.innerHTML=flatRoom(has,night);container.replaceChildren(stage);
 let dead=false,renderer,release,scene,observer,raf=0;
 const dialog=container.closest('dialog');
 const removal=new MutationObserver(()=>{if(!stage.isConnected||(dialog&&!dialog.open))cleanup()});
 removal.observe(document.body,{childList:true,subtree:true});
 if(dialog)removal.observe(dialog,{attributes:true,attributeFilter:['open']});
 function clear(){
  observer?.disconnect();cancelAnimationFrame(raf);release?.();release=null;
  const geos=new Set(),mats=new Set();
  scene?.traverse(m=>{if(m.geometry)geos.add(m.geometry);if(m.material)mats.add(m.material)});
  geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());scene=null;
  renderer?.dispose();renderer?.forceContextLoss();renderer=null;
 }
 function cleanup(){
  if(dead)return;dead=true;removal.disconnect();clear();stage.remove();
 }
 import('./three.module.min.js').then(T=>{
  if(dead)return;
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
  if(!gl)return;
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  scene=new T.Scene();
  const camera=new T.OrthographicCamera(-5,5,3,-3,.05,60);
  let angle=.275,tilt=.335,drag=null,lastWidth=0,lastHeight=0;
  function draw(){
   raf=0;
   if(dead||!renderer||!stage.clientHeight)return;
   const w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h)return;
   const aspect=w/h,width=8.34*cos(angle)+3.72*sin(angle);
   const height=3.17*cos(tilt)+(3.69*cos(angle)+8.34*sin(angle))*sin(tilt);
   const size=Math.max(width/aspect,height)*.522;
   Object.assign(camera,{left:-size*aspect,right:size*aspect,top:size,bottom:-size});
   camera.position.set(15*sin(angle)*cos(tilt),1.265+15*sin(tilt),15*cos(angle)*cos(tilt));
   camera.lookAt(0,1.265,0);camera.updateProjectionMatrix();
   if(w!==lastWidth||h!==lastHeight){renderer.setSize(w,h,false);lastWidth=w;lastHeight=h}
   renderer.render(scene,camera);
  }
  function redraw(){if(renderer&&!dead&&!raf)raf=requestAnimationFrame(draw)}
  release=furnish(T,scene,has,climate,redraw);
  canvas.style.cssText='width:100%;height:100%;display:block;position:absolute;inset:0;touch-action:none;cursor:grab;outline-offset:-4px';
  canvas.tabIndex=0;
  const text=({id:'Geser untuk memutar kamar',es:'Arrastra para girar la habitación'})[document.documentElement.lang]||'Drag to rotate your room';
  canvas.setAttribute('aria-label',text);canvas.title=text;
  const move=(a,b)=>{angle=Math.max(.018,Math.min(1.22,a));tilt=Math.max(.165,Math.min(.83,b));redraw()};
  canvas.onpointerdown=e=>{
   if(!e.isPrimary)return;
   drag={x:e.clientX,y:e.clientY,angle,tilt};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{if(drag&&canvas.hasPointerCapture(e.pointerId))move(drag.angle+(drag.x-e.clientX)*.007,drag.tilt+(e.clientY-drag.y)*.005)};
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;canvas.style.cursor='grab'};
  canvas.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home'].includes(e.key))return;
   e.preventDefault();if(e.key==='Home')move(.275,.335);else move(angle+(e.key==='ArrowRight'?.13:e.key==='ArrowLeft'?-.13:0),tilt+(e.key==='ArrowDown'?-.065:e.key==='ArrowUp'?.065:0));
  };
  draw();stage.replaceChildren(canvas);
  observer=new ResizeObserver(redraw);observer.observe(stage);
 }).catch(()=>{if(!dead){clear();stage.innerHTML=flatRoom(has,night)}});
 return cleanup;
}

