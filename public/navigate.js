import {rideGround} from './bikeSafety.js';
import {routeTo} from './walking.js';
import {bridgeHeight,nearBridge,bridgeRail} from './bridge.js';
import {roads} from './campusData.js';
import {obstacles,inside,atOldGymGate} from './geography.js';
const {abs,sqrt,hypot,atan2,max,min,cos,sin,round}=Math;
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const relative=r=>atan2(sin(r),cos(r));
const angle=(a,b)=>atan2(b[0]-a[0],a[1]-b[1]);
const project=(p,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const ratio=min(1,max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));
 const x=a[0]+dx*ratio,z=a[1]+dz*ratio;
 return {x,z,ratio,d:(p[0]-x)**2+(p[1]-z)**2};
};
const named=roads.filter(r=>r.name).flatMap(({points,name})=>points.slice(1).map((b,i)=>({name,a:points[i],b})));
function streetAt(p){
 let d=15*15,found=null;
 for(const road of named){
  const q=project(p,road.a,road.b);
  if(q.d<d){d=q.d;found=road.name}
 }
 return found;
}
let current,display,marks,turn,needle,message,meterText;
function setup(){
 turn=document.getElementById('turn');
 turn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L21 21L12 17L3 21Z"/></svg><span></span><b></b>';
 needle=turn.querySelector('svg');message=turn.querySelector('span');meterText=turn.querySelector('b');
 display=document.createElement('div');display.id='pathDots';display.setAttribute('aria-hidden','true');
 marks=Array.from({length:8},()=>{const d=document.createElement('i');display.append(d);return d});
 document.getElementById('hud').prepend(display);
}
function plan(s,dest,t){
 const path=routeTo(s,dest),ends=[0];
 for(let j=1;j<path.length;j++)ends[j]=ends[j-1]+dist(path[j],path[j-1]);
 let wheelStop=null;
 if(['bike','scooter','skate'].includes(s.mode))outer:for(let j=1;j<path.length;j++){
  const [a,b]=[path[j-1],path[j]],d=dist(a,b),n=Math.max(1,Math.ceil(d/.45));
  for(let k=1;k<=n;k++){const f=k/n,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;if(!rideGround(s,x,z)){wheelStop=ends[j-1]+d*(k-1)/n;break outer}}
 }
 return {path,ends,length:ends.at(-1),dest:[...dest],origin:[s.x,s.z],mode:s.mode,wheelStop,time:t,last:-1,station:0,index:0,
  trail:path.length>1?path:null,mesh:obstacles.at(-1),street:null};
}
function sample(r,pos){
 if(pos>=r.length)return r.path.at(-1);
 let i=r.index;
 while(i>0&&r.ends[i]>pos)i--;
 while(i<r.path.length-2&&r.ends[i+1]<pos)i++;
 const a=r.path[i],b=r.path[i+1],k=(pos-r.ends[i])/max(.001,r.ends[i+1]-r.ends[i]);
 return [a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])];
}
function locate(r,s,t){
 const p=[s.x,s.z];let best=Infinity,id=0,f;
 // Use nearby segments only. The route may overlap itself at different levels.
 for(let i=max(0,r.index-4);i<min(r.index+8,r.path.length-1);i++){
  const q=project(p,r.path[i],r.path[i+1]);
  if(q.d<best){best=q.d;id=i;f=q}
 }
 if(best>12.25&&t-r.time>.65||best>100)return false;
 r.index=id;r.station=r.ends[id]+(r.ends[id+1]-r.ends[id])*f.ratio;
 r.left=r.length-r.station+sqrt(best);
 r.trail=[[f.x,f.z],...r.path.slice(id+1)];
 r.aim=sample(r,r.station+min(5,max(1.8,r.ends[id+1]-r.station)));
 r.bearing=angle(p,r.aim);
 r.bridge=!s.belowBridge&&(bridgeHeight(...p)>.02||nearBridge(...p,12)&&bridgeHeight(...sample(r,r.station+9))>.02);
 r.crossing=!r.bridge&&r.trail.some(([x,z])=>bridgeHeight(x,z)>4);
 r.street=streetAt(p);
 r.bend=null;
 for(let j=id+1;j<r.path.length-1&&r.ends[j]-r.station<=38;j++){
  const m=r.ends[j]-r.station;
  if(m<3)continue;
  const a=sample(r,max(r.station,r.ends[j]-7)),b=sample(r,r.ends[j]+7),v=r.path[j];
  const rad=relative(angle(v,b)-angle(a,v));
  if(abs(rad)>.78){r.bend={left:rad<0,m:round(m)};break}
 }
 r.last=t;r.p=p;
 // Occlusion candidates are collected only when walking into a new area.
 if(!r.center||dist(r.center,p)>8){
  r.center=p;r.blocks=obstacles.filter(o=>abs(o[0]-p[0])<34+(o.radius||1)&&abs(o[1]-p[1])<34+(o.radius||1));
 }
 return true
}
function directions(s,lang){
 const tr=(...lines)=>lines[lang]||lines[0],r=current;
 if(!r?.trail)return {say:tr('Let’s check your next stop on the map.','Kita cek tujuanmu di peta dulu, yuk.','Veamos tu próxima parada en el mapa.')};
 const rad=relative(r.bearing-s.yaw),n=r.bend,left=rad<0,road=r.street;
 if(r.wheelStop!=null&&r.wheelStop-r.station<4.5)return {label:tr('Park your ride · Continue walking','Parkir kendaraan · Lanjut berjalan','Estaciona · Continúa a pie'),rad:0,say:tr('This part of the route is pedestrian-only. Park here and continue on foot.','Jalur berikutnya khusus pejalan kaki. Parkir kendaraan dan lanjut berjalan.','El siguiente tramo es peatonal. Estaciona y continúa a pie.')};
 const far=abs(rad)>2.43,side=abs(rad)>.55;
 const place=r.bridge?tr('Peabody bridge','Jembatan Peabody','Puente de Peabody'):road;
 const heading=far?tr('Turn around','Balik arah','Da la vuelta'):side?left?tr('Turn left','Belok kiri','Gira a la izquierda'):tr('Turn right','Belok kanan','Gira a la derecha'):tr('Straight ahead','Lurus','Sigue recto');
 const next=n?(n.left?tr('Left in '+n.m+' m',n.m+' m lagi, belok kiri','Izquierda en '+n.m+' m'):tr('Right in '+n.m+' m',n.m+' m lagi, belok kanan','Derecha en '+n.m+' m')):null;
 const label=(!side&&next)||heading+(place?' · '+place:'');
 const start=far?tr('Turn around first.','Balik badan dulu, ya.','Primero da la vuelta.'):side?left?tr('Go left from here.','Dari sini ambil kiri.','Desde aquí ve a la izquierda.'):tr('Go right from here.','Dari sini ambil kanan.','Desde aquí ve a la derecha.'):tr('Keep going straight.','Jalan lurus dulu.','Sigue todo recto.');
 const corner=n?tr('In about '+n.m+' meters, turn '+(n.left?'left':'right')+'.','Sekitar '+n.m+' meter lagi, belok '+(n.left?'kiri':'kanan')+', ya.','En unos '+n.m+' metros, gira a la '+(n.left?'izquierda':'derecha')+'.'):tr('Follow the gold dots on the path.','Ikuti titik-titik emas di jalan.','Sigue los puntos dorados del camino.');
 const intro=r.bridge?tr('Stay on the Peabody bridge path.','Tetap di jalur jembatan Peabody, ya.','Sigue el camino del puente de Peabody.'):road?tr('We’re near '+road+'.','Kita dekat '+road+'.','Estamos cerca de '+road+'.'):'';
 const first=atOldGymGate(s.x,s.z)&&r.aim[1]>s.z&&r.dest[1]>-448;
 const detail=first?tr('Walk through the gate. Old Gym will be on your right.','Lewat gerbang itu, ya. Old Gym ada di sebelah kananmu.','Pasa por la entrada. Old Gym estará a tu derecha.'):
  r.crossing&&!n?tr('Up ahead, take the footbridge over 21st Avenue.','Nanti lewat jembatan Peabody yang melintasi 21st Avenue.','Más adelante, cruza el puente de Peabody sobre 21st Avenue.'):corner;
 return {label,rad,say:r.left<3?tr('You’re practically there!','Sudah dekat banget, kok!','¡Ya casi llegas!'):[first?'':intro,start,detail].filter(Boolean).join(' ')};
}
export function remaining(){return current?.trail&&Number.isFinite(current.left)?Math.round(current.left):null}
export function hint(s,lang=1){return directions(s,lang).say}

function plot(r,s){
 const samples=[];
 const first=Math.ceil((r.station+1.6)/3.15)*3.15;
 for(let d=first;d<=min(r.station+24,r.length-.24,r.wheelStop??Infinity)&&samples.length<8;d+=3.15){
  const [x,z]=sample(r,d),dx=x-s.x,dz=z-s.z;
  const distance=hypot(dx,dz);
  if(distance<1.22)continue;
  // Keep dots on this side of a corner, never shining through a building.
  if(r.blocks.some(o=>{
   const extent=(o.radius||1)+.5;
   if(abs(x-o[0])>extent+abs(dx)||abs(z-o[1])>extent+abs(dz))return false;
   for(let i=1;i<distance;i+=.9)if(inside(o,s.x+dx*i/distance,s.z+dz*i/distance,.03))return true;
   return false;
  }))break;
  // A centered straight path can be entirely hidden by the third-person avatar.
  // Precompute a parallel line of ground lights within the walkable path.
  const h=bridgeHeight(x,z),offsets=[];
  const [ax,az]=sample(r,d-.38),[bx,bz]=sample(r,d+.38);
  const nx=bz-az,nz=ax-bx,w=Math.hypot(nx,nz)||1;
  if(distance>1.5)for(const k of [.94,-.94]){
   const u=x+nx*k/w,v=z+nz*k/w;
   if(!s.belowBridge&&(bridgeRail(u,v,.18)||abs(h-bridgeHeight(u,v))>.35))continue;
   if(r.blocks.some(o=>inside(o,u,v,.19)))continue;
   offsets.push([u,s.belowBridge?.16-bridgeHeight(u,v):.16,v]);
  }
  samples.push({x,z,distance,height:s.belowBridge?.16-h:.16,offsets});
 }
 r.samples=samples
}
function hide(){
 if(turn&&!turn.hidden)turn.hidden=true;
 if(display&&!display.hidden)display.hidden=true;
}
export function guide({s,engine,lang=1,target,point,active,t=0}){
 if(!active||!point||!target){
  current=null;hide();return null
 }
 if(!turn)setup();
 const here=[s.x,s.z];
 if(!current||dist(current.dest,point)>.12||current.mode!==s.mode||t<current.time||
  current.mesh!==obstacles.at(-1)||(!current.trail&&dist(current.origin,here)>2.5&&t-current.time>1)){
  current=plan(s,point,t);
 }
 if(!current.trail){hide();return null}
 const moved=!current.p||dist(current.p,here)>.13;
 if(current.last<0||moved&&(t-current.last>=.069||dist(current.p,here)>1.3)){
  if(!locate(current,s,t)){
   current=plan(s,point,t);
   if(!current.trail||!locate(current,s,t)){hide();return null}
  }
  plot(current,s)
 }
 const r=current;
 if(r.left<1.65){hide();return r.trail}
 if(turn.hidden)turn.hidden=false;
 if(display.hidden)display.hidden=false;
 if(r.yaw==null||abs(s.yaw-r.yaw)>.015||r.dirAt!==r.last||r.lang!==lang){
  r.dirAt=r.last;r.yaw=s.yaw;r.lang=lang;
  const {rad,label}=directions(s,lang);
  needle.style.transform='rotate('+rad+'rad)';
  if(message.textContent!==label)message.textContent=label;
  const meters=s.rentalsEnabled&&(target.host||target.via)?'':round(r.left)+' m';
  meterText.hidden=!meters;
  if(meterText.textContent!==meters)meterText.textContent=meters;
 }
 for(let i=0;i<marks.length;i++){
  const node=marks[i],q=r.samples[i];
  let p=q&&engine.project(q.x,q.height,q.z);
  if(p&&!s.first&&Math.abs(p.x-innerWidth*.5)<innerHeight*.076&&p.y>innerHeight*.41&&p.y<innerHeight*.85){
   const span=p.y>innerHeight*.61?.049:.068;
   p=q.offsets.map(a=>engine.project(...a)).find(o=>o&&Math.abs(o.x-innerWidth*.5)>innerHeight*span);
  }
  if(!p||p.x<-20||p.x>innerWidth+20||p.y<0||p.y>innerHeight+15){
   if(!node.hidden)node.hidden=true;
   continue;
  }
  if(node.hidden)node.hidden=false;
  const scale=Math.max(.31,Math.min(1.15,7.8/(q.distance+3.2)));
  const transform='translate3d('+round(p.x)+'px,'+round(p.y)+'px,0) scale('+scale.toFixed(2)+')';
  if(node.style.transform!==transform)node.style.transform=transform;
 }
 return r.trail;
}
