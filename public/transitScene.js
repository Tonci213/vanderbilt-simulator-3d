import * as T from './three.module.min.js';
import {vandyLine,vandyStops} from './rideRoute.js';
import {boardingView} from './shuttleBoard.js';
import {cityFleet} from './cityBus.js';
import {busPoint} from './service.js';
import {paintShuttleTrim,makeStop,makeShuttle,setPassenger,shuttleFaces,seatViews} from './shuttleModel.js';
const {sin,cos,hypot,atan2,min,max}=Math;
export const colors={yellow:'#ffda28',green:'#23f888',blue:'#418eff',red:'#ff454f'};
const stationInfo=st=>{
 const [x,z]=vandyLine[st.at];return {...st,yaw:atan2(x-st.x,z-st.z)}
};
// Entrance readers belong to a physical frame. TransitScene owns bus
// stops and shuttles only, never freestanding readers on the pavement.
const boxGeo=new T.BoxGeometry(1,1,1);
export function reader3D(){
 const group=new T.Group(),black=new T.MeshStandardMaterial({color:0x0c1015}),silver=new T.MeshStandardMaterial({color:0x444c51});
 const lit=new T.MeshBasicMaterial({color:colors.yellow});
 const box=(x,y,z,w,h,d,mat)=>{
  const b=new T.Mesh(boxGeo,mat);b.position.set(x,y,z);b.scale.set(w,h,d);group.add(b)
 };
 group.name='Door jamb · Reader';
 box(0,1.3,0,.32,.5,.16,silver);box(0,1.3,.026,.31,.49,.16,black);
 box(0,1.48,.11,.236,.045,.013,lit);box(0,1.54,0,.24,.036,.138,lit);
 const white=new T.MeshBasicMaterial({color:0xdadee2});
 for(let i=0;i<4;i++){
  const arc=new T.Mesh(new T.TorusGeometry(.042+i*.025,.006,4,10,1.48),white);
  arc.rotation.z=-.74;arc.position.set(-.074,1.264,.114);group.add(arc)
 }
 return {group,lit,dispose(){
  group.removeFromParent();
  group.traverse(o=>{if(o.geometry&&o.geometry!==boxGeo)o.geometry.dispose()});
  for(const m of [black,silver,white,lit])m.dispose()
 }}
}
function makeCityBus(){
 const group=new T.Group(),positions=[],colors=[];
 for(const {color,pts} of shuttleFaces('wego',1)){
  const tint=new T.Color(color);
  for(let i=1;i<pts.length-1;i++)for(const p of [pts[0],pts[i],pts[i+1]]){positions.push(...p);colors.push(tint.r,tint.g,tint.b)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 group.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
 if(!globalThis.document?.createElement)return group;
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=64;
 const g=canvas.getContext('2d');g.fillStyle='#232434';g.fillRect(0,0,384,64);g.fillStyle='#ffde77';g.textAlign='center';g.font='bold 46px sans-serif';g.fillText('WeGo 3 · WEST END',192,48,368);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)});
 for(const side of [-1,1]){
  const sign=new T.Mesh(new T.PlaneGeometry(3.5,.48),mat);sign.position.set(side*1.23,2.88,.9);sign.rotation.y=side*Math.PI/2;group.add(sign)
 }
 group.name='WeGo · 3 West End';return group
}
export function createTransitScene(scene){
 const signs=vandyStops.map(st=>{
  const o=stationInfo(st),group=makeStop(st.name);
  group.position.set(o.x,0,o.z);group.rotation.y=o.yaw;scene.add(group);return group
 });
 const cityBuses=cityFleet.map(b=>{const mesh=makeCityBus();mesh.position.set(b.x,0,b.z);mesh.rotation.y=-b.yaw;scene.add(mesh);return mesh});
 const pool=[];
 const near=(obj,s,d)=>hypot(obj.position.x-s.x,obj.position.z-s.z)<d;
 return (s,t)=>{
  for(const obj of cityBuses)obj.visible=!!s.rentalsEnabled&&near(obj,s,145);
  for(const sign of signs)sign.visible=near(sign,s,115);
  for(const obj of pool)obj.visible=false;
  for(const b of s.fleet||[]){
   if(hypot(b.x-s.x,b.z-s.z)>148&&b!==s.onBus?.bus)continue;
   let obj=pool.find(x=>!x.visible&&x.busKind===b.kind);
   if(!obj){obj=makeShuttle(b.kind);obj.busKind=b.kind;pool.push(obj);scene.add(obj)}
   obj.visible=true;obj.position.set(b.x,0,b.z);obj.rotation.y=-b.yaw;
   obj.userData.openDoor(b.door);
   obj.userData.light?.(b.light||'yellow');if(near(obj,s,48))obj.userData.animate?.(t,s.climate,b);
   const ride=s.onBus?.bus===b?s.onBus:null;
   const seat=ride&&(ride.pose?ride.pose.sit>0:ride.progress>=.94)?ride.seat:-1;
   if(obj.seat!==seat&&obj.seat>=0)setPassenger(obj,obj.seat,null);
   if(seat>=0&&(obj.seat!==seat||ride.pose||obj.sitting)){
    setPassenger(obj,seat,s.avatar,s.climate,ride.pose)
   }
   obj.seat=seat;obj.sitting=!!ride?.pose;
   if(obj.userData.passenger)obj.userData.passenger.visible=!!ride?.pose||!!ride?.exterior;
  }
 }
}
function fromTo(p,q){
 const [x,y,z]=p,[u,v,w]=q;
 return {x,y:y-1.69,z,yaw:atan2(u-x,z-w),pitch:atan2(v-y,hypot(u-x,w-z)),zoom:1,first:true}
}
function lerp(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
export function cameraState(s,lite=false){
 if(s.drone)return {...s,...s.drone,first:true,zoom:1};
 if(!s.onBus)return s;
 if(s.onBus.pose){
  if(!lite||!s.onBus.pose.inside)return boardingView(s);
  // Canvas uses the seated window overlay inside the bus, rather than
  // displaying an aisle avatar against the exterior street geometry.
  s={...s,onBus:{...s.onBus,progress:1,pose:null}}
 }
 const {bus:b,seat:i,progress:p,exterior}=s.onBus;
 const {seat,lookAt}=seatViews[i];
 let view;
 if(exterior)view=fromTo(busPoint(b,[6.1,4.55,10.8]),busPoint(b,[0,1.52,-1.1]));
 else if(p>=1)view=fromTo(busPoint(b,seat),busPoint(b,lookAt));
 else {
  const path=[[3.3,1.66,-1.6],[1.33,1.76,-1.6],[.25,1.99,-1.6],[0,2.05,seat[2]],seat];
  const part=min(3,Math.floor(p*4)),u=p*4-part;
  const pos=lerp(path[part],path[part+1],u);
  const angle=[-1.57,-1.57,-2.65,-Math.PI,-2*Math.PI+atan2(lookAt[0]-seat[0],seat[2]-lookAt[2])];
  const theta=angle[part]+(angle[part+1]-angle[part])*u;
  view=fromTo(busPoint(b,pos),busPoint(b,[pos[0]+sin(theta),pos[1]-.075,pos[2]-cos(theta)]))
 }
 return {...s,...view,belowBridge:true,viewPreset:null}
}
export function liteTransit(){
 const props=vandyStops.map(st=>({...stationInfo(st),sign:true,size:3}));
 function collect(s,enqueue){
  for(const p of props)enqueue(p);
  if(s.rentalsEnabled)for(const bus of cityFleet)enqueue({x:bus.x,z:bus.z,bus,size:5});
  for(const b of s.fleet||[])if(!s.onBus||b!==s.onBus.bus||s.onBus.exterior||s.onBus.pose&&!s.onBus.pose.inside)enqueue({x:b.x,z:b.z,bus:b,size:5})
 }
 function draw(o,state,project,polygon,g,X,Y,Z){
  if(o.bus){
   const b=o.bus;
   const faces=shuttleFaces(b.kind,b.door).map(q=>{
    const pts=q.pts.map(p=>busPoint(b,p));
    const avg=pts.reduce((acc,p)=>acc+(X-p[0])**2+(Y-p[1])**2+(Z-p[2])**2,0)/pts.length;
    return {pts,avg,c:q.color}
   });
   faces.sort((a,b)=>b.avg-a.avg);
   g.globalAlpha=1;
   const dx=X-b.x,dz=Z-b.z;
   if(hypot(dx,dz)<53)polygon([[-1.224,.015,-3.695],[1.224,.015,-3.695],[1.224,.015,4.14],[-1.224,.015,4.14]].map(p=>busPoint(b,p)),'rgba(19,24,33,.27)');
   for(const f of faces)polygon(f.pts,f.c);
   if(hypot(dx,dz)<41){
    const c=cos(b.yaw),s=sin(b.yaw);
    if(b.kind==='wego'){
     const side=dx*c+dz*s<0?-1:1,q=project(...busPoint(b,[1.28*side,2.88,.65])),lo=project(...busPoint(b,[1.28*side,2.5,.65]));
     if(q&&lo){g.fillStyle='#241f37';const h=Math.max(2,lo.y-q.y);g.fillRect(q.x-3*h,q.y-h*.64,6*h,h*1.25);g.fillStyle='#ffdf79';g.font='bold '+h+'px sans-serif';g.textAlign='center';g.fillText('WeGo 3',q.x,q.y+h*.35,5.7*h)}
    }else paintShuttleTrim(b,project,g,[dx*c+dz*s,Y,dz*c-dx*s],p=>busPoint(b,p))
   }
   return
  }
  const p=project(o.x,2.34,o.z),base=project(o.x,0,o.z);
  if(!p||!base)return;
  const h=max(5,(base.y-p.y)*.48),w=h*.86;
  g.fillStyle='#222a2e';g.fillRect(p.x-w*.065,p.y,w*.13,base.y-p.y);
  g.fillStyle='#11161b';g.fillRect(p.x-w/2,p.y-h/2,w,h);
  g.fillStyle='#ebc878';
  g.fillRect(p.x-w*.42,p.y-h*.39,w*.84,h*.11);
  if(h>14){g.fillStyle='white';g.textAlign='center';g.font='bold '+h*.32+'px Arial';g.fillText('V',p.x,p.y+h*.16,w*.8)}
 }
 return {collect,draw}
}
export function liteWindow(g,w,h,ride){
 if(!ride||ride.exterior||ride.pose)return;
 const approach=min(1,max(0,((ride.progress??1)-.45)/.55));
 if(!approach)return;
 const front=ride.seat===0,bright='#f4d891',edge='#263037';
 g.save();
 g.globalAlpha=approach;
 const rect=(x,y,width,height,c,r=0)=>{
  g.fillStyle=c;
  if(!r)g.fillRect(x*w,y*h,width*w,height*h);
  else{g.beginPath();g.roundRect(x*w,y*h,width*w,height*h,r);g.fill()}
 };
 const metal=g.createLinearGradient(0,0,0,h*.082);
 for(const [n,c] of [[0,'#18242c'],[.39,'#65737b'],[.51,'#3f4b52'],[1,'#1b262d']])metal.addColorStop(n,c);
 rect(0,0,1,.079,metal);rect(.035,.017,.93,.004,'#adb9bb');
 for(const x of [0,.962]){
   rect(x,0,.038,1,edge);rect(x+.009,.012,.006,.793,'#586972')
 }
 rect(0,.797,1,.21,edge);rect(0,.794,1,.014,'#b99e69');rect(0,.818,1,.003,'#556774');
 if(front){
   rect(.303,.012,.394,.084,'#101a20',6);
   g.fillStyle=bright;g.textAlign='center';g.textBaseline='middle';
   g.font='bold '+min(26,h*.044)+'px monospace';
   g.fillText('K  •  VANDYRIDE',w*.5,h*.054,w*.339);
   rect(.194,.075,.103,.046,'#19212a',6);
   rect(.202,.082,.087,.029,'#697d83',3);
   rect(.231,.118,.023,.022,'#202e37');
   rect(.28,.832,.44,.057,'#141b20',7);
   for(let i=0;i<24;i++)rect(.305+.016*i,.837,.006,.039,'#435158')
 }else{
   rect(.035,.178,.93,.017,edge);rect(.035,.179,.93,.003,'#839598');
   rect(.495,.068,.013,.115,edge);
   rect(.035,.814,.93,.022,'#6e7f88')
 }
 for(const x of [-.107,.821]){
   const r=min(28,w*.038);
   rect(x+.045,.632,.197,.109,'#222d34',r*.54);
   rect(x+.062,.647,.163,.025,'#8f9b9f',r*.28);
   rect(x,.692,.286,.443,'#172831',r);
   rect(x+.009,.705,.268,.443,'#30475b',r);
   rect(x+.01,.73,.266,.019,bright);
   rect(x+.034,.822,.218,.174,'#283b4a',r*.43);
   rect(x+.044,.843,.198,.126,'#3d5464',r*.33)
 }
 g.restore()
}
