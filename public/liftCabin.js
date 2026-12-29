import * as T from './three.module.min.js';
import {makeRider} from './riders.js';

const {min,max,abs,PI}=Math;
const mix=(a,b,k)=>a+(b-a)*k;
const ease=v=>{v=min(1,max(0,v));return v*v*(3-2*v)};
const heights={B:0,G:0,S2:.5,L:1,S5:2.5};
export const heightOf=f=>heights[f]??Number(f);
const unit=3.65;
function route(levels){
 const stops=Array.from(new Set(levels)).sort((a,b)=>heightOf(a)-heightOf(b));
 const floors=[];
 for(const floor of stops){
  const last=floors.at(-1);
  if(last!=null)for(let n=Math.floor(heightOf(last))+1;n<heightOf(floor);n++)floors.push(n);
  floors.push(floor)
 }
 return floors
}

// Cutaway view. Tower structure stays put while the cabin and its passenger
// move together. Half floors are used for the Peabody stack decks.
export function createCabin(s,from,to,levels){
 const home=heightOf(from),end=heightOf(to),delta=end-home,same=!delta;
 const stops=route(levels),reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const transit=(reduced?.95:2.08)+abs(delta)*(reduced?.15:.54);
 const ascend=2.23,arrive=ascend+transit,depart=arrive+.78;
 const duration=same?2.36:depart+1.61;
 const scene=new T.Scene(),car=new T.Group(),view={yaw:PI,pitch:-.08,zoom:1.34};
 scene.background=new T.Color('#17222e');scene.add(car);car.name='Cabin';
 const ambient=new T.HemisphereLight(0xfff7e5,0xb4d8f4,1.65),spot=new T.DirectionalLight(0xffedd1,2.05);
 spot.position.set(2,5,-2);scene.add(ambient,spot);
 const cube=new T.BoxGeometry(),materials=new Map(),maps=[],geometries=new Set([cube]);
 function surface(color){
  if(color?.isMaterial)return color;
  if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));
  return materials.get(color)
 }
 function box(parent,x,y,z,w,h,d,color){
  const m=new T.Mesh(cube,surface(color));
  m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m
 }
 function flat(color,alpha=1){
  const mat=new T.MeshBasicMaterial({color,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1});
  materials.set(mat.uuid,mat);return mat
 }
 function plate(parent,x,y,z,w,h,text,bg,fg){
  const c=document.createElement('canvas');c.height=128;c.width=Math.round(128*w/h);
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle=fg;ctx.font='800 87px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(String(text),c.width/2,67,c.width-8);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;maps.push(map);
  const mat=flat(0xffffff);mat.map=map;
  const geom=new T.PlaneGeometry(w,h);geometries.add(geom);
  const p=new T.Mesh(geom,mat);p.position.set(x,y,z);p.rotation.y=PI;parent.add(p);return p
 }
 const navy=0x1e3544,metal=0x8e9c9f,copper=0xb8844f,dark=0x29282a,
 gold=flat(0xffcd73),light=flat(0xfff4cf),glass=flat(0x9ad8e8,.07),lit=flat(0x7cffe1);
 const build=(...args)=>box(car,...args);
 const low=heightOf(stops[0])-1,high=heightOf(stops.at(-1))+1;
 const height=(high-low)*unit,mid=(high+low)*unit/2;
 const walls=same?0x9b6549:0x233849;
 box(scene,0,mid,3.8,32,height,1,walls);
 for(const side of [-1,1]){
  box(scene,side*4.4,mid,1.37,5.6,height,2,walls);
  for(const col of [1.9,2.05,3.8,4.08]){
   box(scene,side*col,mid,.29,.085,height,.21,metal);
   box(scene,side*(col+.032),mid,.169,.02,height,.022,0xb6c9cd)
  }
  for(let n=low;n<=high;n++){
   const y=n*unit;
   box(scene,side*4.2,y-.24,.078,4.72,.34,.32,0x142b38);
   box(scene,side*4.2,y-.075,-.09,4.72,.032,.03,0x6f7f88);
   box(scene,side*3.2,y+1.32,.31,.04,1.38,.09,light);
   box(scene,side*3.35,y+1.32,.31,.04,1.38,.09,light);
   box(scene,side*2.5,y+2.81,.29,.9,.11,.16,metal)
  }
 }
 for(const level of stops){
  const y=unit*heightOf(level);
  for(const side of [-1,1]){
   box(scene,side*2.57,y+1.3,.267,.78,.95,.12,copper);
   plate(scene,side*2.57,y+1.3,.19,.7,.86,level,'#152935','#ffe6a5')
  }
 }
 // Only the two landings extend into the view, and they retract to the
 // edge of the cutaway while moving so they never cover the passenger.
 const aprons=[];
 for(const n of new Set([home,end])){
  const landing=new T.Group();scene.add(landing);landing.position.y=n*unit;aprons.push(landing);
  for(let i=-6;i<=6;i++){
   box(landing,i*.94,-.081,-2.24,.932,.156,4.43,i%2?0xb69a74:0xc1a47c)
  }
  box(landing,0,-.009,-.19,3.27,.028,.25,metal);
  for(let i=0;i<4;i++)box(landing,0,.008,-.09-.05*i,3.22,.006,.013,dark)
 }
 build(0,-.136,1.2,3.48,.27,2.43,navy);
 build(0,-.09,-.019,3.5,.068,.04,copper);
 build(0,1.36,2.405,3.34,2.72,.12,navy);
 build(0,2.79,1.17,3.5,.21,2.51,navy);
 build(0,2.65,1.21,2.55,.045,1.63,light);
 build(0,2.59,2.25,3.21,.055,.08,gold);
 for(let j=0;j<9;j++){
  build(-1.4+j*.35,1.44,2.312,.338,2.21,.082,[0x8a5336,0x945c3d,0x815036][j%3]);
  build(-1.4+j*.35,.024,1.17,.344,.043,2.33,j%2?0x4f6268:0x52666d)
 }
 build(0,.971,2.185,3.1,.066,.09,metal);
 build(0,.996,2.13,3.1,.015,.022,light);
 build(0,.313,2.25,3.16,.055,.085,copper);
 build(0,1.63,2.241,1.75,.55,.05,copper);
 plate(car,0,1.63,2.21,1.68,.48,'VANDERBILT','#1a303a','#fbe1a6');
 const leaves=[];
 for(const side of [-1,1]){
  build(side*1.62,1.365,1.185,.16,2.73,2.44,navy);
  for(let j=0;j<5;j++)build(side*1.529,1.38,.36+j*.42,.043,2.36,.404,j%2?0x9e6444:0xaa714e);
  build(side*1.45,.974,1.29,.08,.071,1.95,metal);
  for(const j of [.41,2.21])build(side*1.436,1.34,j,.058,2.4,.065,light);
  build(side*1.47,1.31,.075,.49,2.6,.16,metal);
  build(side*1.488,1.31,-.01,.355,2.6,.035,navy);
  build(side*1.635,1.31,-.052,.038,2.6,.085,gold);
  build(side*1.227,1.31,-.03,.044,2.6,.08,copper);
  const leaf=new T.Group();car.add(leaf);leaves.push(leaf);
  box(leaf,side*.605,1.29,.105,1.21,2.5,.024,glass);
  box(leaf,side*.605,.15,.08,1.21,.24,.07,metal);
  box(leaf,side*.605,.272,.064,1.21,.026,.08,gold);
  box(leaf,side*.605,2.426,.08,1.21,.25,.07,metal);
  box(leaf,side*.022,1.32,.06,.042,2.52,.075,copper);
  box(leaf,side*.031,1.32,.018,.008,2.52,.022,light)
 }
 build(0,2.693,.001,3.5,.345,.25,navy);
 build(0,2.836,-.144,3.47,.039,.03,gold);
 build(0,2.516,-.142,3.45,.035,.026,light);
 build(-1.46,1.35,-.075,.27,1.02,.084,dark);
 const display=stops.map((level,j)=>{
  const button=build(-1.46+(j%2?.059:-.059),1.59-.133*(j>>1),-.136,.079,.076,.02,level===to?lit:metal);
  const panel=plate(car,0,2.675,-.137,.648,.24,(same?'':delta>0?'▲ ':'▼ ')+level,'#070f13','#ffda86');
  return {panel,button,level}
 });
 plate(car,-1.46,1.746,-.125,.239,.17,to,'#132c34','#8bffe8');
 const avatar=makeRider('walk',0,s.avatar);
 car.add(avatar.group);
 const shadow=flat(0x15131a,.38);
 const ellipse=new T.CircleGeometry(.45,20);geometries.add(ellipse);
 const contact=new T.Mesh(ellipse,shadow);car.add(contact);
 contact.rotation.x=-PI/2;contact.scale.y=.63;
 const climate={...s.climate,weather:'clear'};
 let current;
 function step(t){
  const enter=ease(t/1.38),turn=ease((t-1.11)/.56),move=ease((t-ascend)/transit);
  const leave=ease((t-depart)/1.58),door=same?0:ease((t-1.58)/.65)-ease((t-arrive-.08)/.65);
  const y=unit*mix(home,end,move);
  car.position.y=y;
  const visible=stops.reduce((a,b)=>abs(heightOf(a)*unit-y)<abs(heightOf(b)*unit-y)?a:b);
  for(const l of display)l.panel.visible=l.level===visible;
  for(const a of aprons)a.visible=abs(a.position.y-y)<.006;
  leaves.forEach((leaf,i)=>{leaf.position.x=(i?1:-1)*(1-door)*1.217;leaf.visible=door>.003});
  const z=same?mix(-1.26,1.58,ease(t/duration)):mix(-1.13,1.13,enter)-2.45*leave;
  avatar.group.position.set(.32-.43*turn,.055,z);
  avatar.group.rotation.y=same?PI:PI*(1-turn);
  const speed=same?1.65:(t<1.38?2.28*Math.sin(PI*t/1.38):t>=depart&&leave<1?2.32*Math.sin(PI*(t-depart)/1.58):0);
  avatar.update(t,max(0,speed),0,climate,{});
  contact.position.set(avatar.group.position.x,.06,z);
  const frame=enter-leave;
  view.x=reduced?0:mix(.59,-.24,frame);
  view.z=-4.36+1.28*frame;view.y=y+1.66-.08*frame;
  view.yaw=PI+Math.atan2(view.x,.65-view.z);
  view.pitch=-.113+.045*frame;
  const portrait=globalThis.innerWidth<globalThis.innerHeight;
  view.zoom=portrait?1.02:1.23+.055*frame;
  current={level:visible,y,door,move,phase:same?'hall':t<1.58?'in':t<ascend?'close':t<arrive?'travel':t<depart?'open':'out'};
  return current
 }
 function dispose(){
  avatar.group.traverse(o=>{if(o.isMesh)geometries.add(o.geometry);if(o.isSkinnedMesh)o.skeleton.dispose()});
  geometries.forEach(g=>g.dispose());maps.forEach(m=>m.dispose());materials.forEach(m=>m.dispose());
  scene.clear()
 }
 step(0);
 return {scene,view,car,duration,step,dispose,same,delta,get current(){return current}}
}
