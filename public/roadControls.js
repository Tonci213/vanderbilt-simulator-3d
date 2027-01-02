// City controls in the simulator's metre grid. Vehicle lamps, WALK indications,
// AI braking and player stop-line checks all read this same approach record.
import data from './nashvilleControls.json' with {type:'json'};
export const controlNames=data.names;
export const junctions=data.sites.map(([x,z,groups,offset],id)=>({x,z,groups,offset,id,clear:14}));
export const approaches=data.legs.map(([site,axis,kind,x,z,dx,dz,half,px,pz,mx,mz,road,cross,mph,oneWay,turns,noRed,speedSign],id)=>
 ({id,site:junctions[site],axis,kind,x,z,dx,dz,half,px,pz,mx,mz,road:controlNames[road],cross:controlNames[cross],mph,oneWay,turns,noRed,speedSign}));
export const streetLamps=data.lamps.map(([x,z,dx,dz,style,measured])=>({x,z,dx,dz,style,measured}));
export const cityCrossings=data.cross.map(([x,z,a,b,id])=>{
 const length=Math.hypot(a-x,b-z),control=approaches[id]||null;
 if(control)control.site.clear=Math.max(control.site.clear,Math.ceil(length/1.15));
 return {x,z,a,b,ux:(a-x)/length,uz:(b-z)/length,length,control}
});
const key=(i,j)=>i+','+j;
function grid(){return new Map()}
function insert(map,item,x,z,a,b){
 for(let i=Math.floor(x/64);i<=Math.floor(a/64);i++)for(let j=Math.floor(z/64);j<=Math.floor(b/64);j++){
  const k=key(i,j);if(!map.has(k))map.set(k,[]);map.get(k).push(item)
 }
}
const at=(map,x,z)=>map.get(key(Math.floor(x/64),Math.floor(z/64)))||[];
const stopGrid=grid(),roadGrid=grid(),pedGrid=grid();
for(const l of approaches)insert(stopGrid,l,l.x-50,l.z-50,l.x+50,l.z+50);
for(const c of cityCrossings)insert(pedGrid,c,Math.min(c.x,c.a)-3,Math.min(c.z,c.b)-3,Math.max(c.x,c.a)+3,Math.max(c.z,c.b)+3);
for(const [name,mph,one,points] of data.roads){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[a,b]=points[i],length=Math.hypot(a-x,b-z);if(length<.4)continue;
  const r={x,z,dx:(a-x)/length,dz:(b-z)/length,length,name:controlNames[name],mph,one};
  insert(roadGrid,r,Math.min(x,a)-11,Math.min(z,b)-11,Math.max(x,a)+11,Math.max(z,b)+11)
 }
}
export function roadAt(x,z,vx=0,vz=0){
 let score=100,best=null;
 for(const r of at(roadGrid,x,z)){
  const u=Math.min(r.length,Math.max(0,(x-r.x)*r.dx+(z-r.z)*r.dz));
  const d=(x-r.x-u*r.dx)**2+(z-r.z-u*r.dz)**2+3*(1-Math.abs(vx*r.dx+vz*r.dz));
  if(d<score){score=d;best=r}
 }
 return best
}
export function inCityCrossing(x,z){return at(pedGrid,x,z).some(q=>{
 const dx=x-q.x,dz=z-q.z,u=dx*q.ux+dz*q.uz;
 return u>=-.4&&u<=q.length+.4&&Math.abs(dx*q.uz-dz*q.ux)<1.83
})}
export function roadPhase(l,t){
 const site=l.site,pedStart=22*site.groups,cycle=pedStart+6+site.clear+2;
 const phase=((t+site.offset)%cycle+cycle)%cycle,local=phase-22*l.axis;
 const vehicle=local>=0&&local<16?'green':local>=16&&local<19?'yellow':'red';
 const walk=phase>=pedStart&&phase<pedStart+6,clearance=phase>=pedStart+6&&phase<pedStart+6+site.clear;
 const untilWalk=walk?0:Math.ceil((pedStart-phase+cycle)%cycle);
 return {vehicle,walk,clearance,untilWalk,seconds:Math.max(0,Math.ceil(walk?pedStart+6-phase:clearance?pedStart+6+site.clear-phase:phase<pedStart?pedStart-phase:cycle+pedStart-phase))}
}
export function approachingLine(x,z,vx,vz,nose=0){
 let nearest=null,best=43;
 for(const l of at(stopGrid,x,z)){
  const alignment=vx*l.dx+vz*l.dz;if(alignment<.80)continue;
  const ax=l.x-x,az=l.z-z,d=(ax*l.dx+az*l.dz)/alignment-nose;
  if(d<-.60||d>best)continue;
  const u=x+(d+nose)*vx-l.x,v=z+(d+nose)*vz-l.z;
  if(Math.abs(v*l.dx-u*l.dz)>l.half+.24)continue;
  nearest=l;best=d
 }
 return nearest?{l:nearest,d:best}:null
}
export function conflictAt(l,actor,traffic,people=[]){
 const {x,z}=l.site;
 for(const p of traffic){
  if(p===actor||p.id!=null&&p.id===actor?.id)continue;
  const vx=p.vx??Math.sin(p.yaw||0),vz=p.vz??-Math.cos(p.yaw||0);
  const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
  if(d>42||Math.abs(vx*l.dx+vz*l.dz)>.82)continue;
  const ahead=-dx*vx-dz*vz;
  if(d<5.9||ahead>0&&ahead<Math.max(5,(p.speed||0)*2.2)&&Math.abs(dx*vz-dz*vx)<8)return true
 }
 return people.some(p=>Math.hypot(p.x-x,p.z-z)<22&&inCityCrossing(p.x,p.z)&&!p.room&&!p.onBus&&!(p.y>1.5)&&!(p.roadClearance>1.7))
}
const driverStops=new WeakMap();
export function roadBraking(actor,time,traffic,people,half){
 const vx=actor.vx??Math.sin(actor.yaw),vz=actor.vz??-Math.cos(actor.yaw);
 const hit=approachingLine(actor.x,actor.z,vx,vz,half);
 if(!hit){driverStops.delete(actor);return null}
 const {l,d}=hit;
 if(d<-.16)return null;
 if(l.kind===1){
  const phase=roadPhase(l,time).vehicle;
  if(phase==='green'||phase==='yellow'&&d<(actor.speed||0)**2/10)return null;
  return {remaining:Math.max(0,d),reason:phase==='yellow'?'yellow':'red'}
 }
 let state=driverStops.get(actor);
 if(state?.id!==l.id){state={id:l.id,arrival:Infinity,permit:false};driverStops.set(actor,state)}
 if(state.permit)return null;
 if(l.kind===2){
  if(d<1.15&&(actor.speed||0)<.25&&state.arrival===Infinity)state.arrival=time;
  if(time-state.arrival<.85)return {remaining:Math.max(0,d),reason:'stop'};
  if(traffic.some(q=>{
   const other=driverStops.get(q);if(q===actor||!other||approaches[other.id].site!==l.site||other.permit)return false;
   return other.arrival<state.arrival||other.arrival===state.arrival&&(q.id??Infinity)<(actor.id??Infinity)
  }))return {remaining:Math.max(0,d),reason:'yield'}
 }
 if(conflictAt(l,actor,traffic,people))return {remaining:Math.max(0,d),reason:'yield'};
 if(d<1.2)state.permit=true;
 return null
}
export const turnType=(l,dx,dz)=>{
 const dot=l.dx*dx+l.dz*dz,cross=l.dx*dz-l.dz*dx;
 return dot<-.68?'u':dot>.75?'straight':cross>0?'right':'left'
};
export function forbidden(l,turn){
 return l.turns.some(k=>[null,turn==='left',turn==='right',turn==='u',turn!=='right',turn!=='straight',turn==='straight',turn!=='left'][k])
}
export function riderRules(){
 let stopped=null,entry=null,prev=null,wrong=0,reported=false;
 function reset(){stopped=entry=prev=null;wrong=0;reported=false}
 function step(s,oldX,oldZ,t,dt,traffic=[],people=[]){
  const dx=s.x-oldX,dz=s.z-oldZ,d=Math.hypot(dx,dz),changed=prev&&(Math.hypot(prev.x-oldX,prev.z-oldZ)>2||prev.mode!==s.mode);
  if(changed)reset();prev={x:s.x,z:s.z,mode:s.mode};
  const vx=d>.002?dx/d:Math.sin(s.face??s.yaw),vz=d>.002?dz/d:-Math.cos(s.face??s.yaw),events=[];
  const road=roadAt(s.x,s.z,vx,vz);
  if(d>.002){
   if(road?.one&&road.one*(vx*road.dx+vz*road.dz)<-.73){wrong+=d;if(wrong>=7&&!reported){events.push('oneWay');reported=true}}
   else{wrong=0;reported=false}
  }
  if(entry){
   const ax=s.x-entry.l.x,az=s.z-entry.l.z;
   if(d>.002&&Math.hypot(ax,az)>entry.exit){
    const turn=turnType(entry.l,vx,vz);
    if(entry.red&&!(turn==='right'&&entry.stopped&&!entry.l.noRed&&!entry.conflict))events.push('red');
    if(forbidden(entry.l,turn))events.push('turn');
    entry=null
   }
  }
  const nose=s.mode==='cart'?1.85:s.mode==='vandy'?2.6:.48;
  const hit=approachingLine(oldX,oldZ,vx,vz,nose);
  if(!hit){stopped=null;return events}
  const {l,d:gap}=hit;
  if(stopped?.id!==l.id)stopped={id:l.id,held:0,done:false};
  if(gap>=-.03&&gap<2.4&&(dt>0?d/dt:0)<.23){stopped.held+=dt;if(stopped.held>=.5)stopped.done=true}
  else stopped.held=0;
  if(gap>=-.001&&gap<d+.0001&&d>.002&&!entry){
   const conflict=conflictAt(l,s,typeof traffic==='function'?traffic():traffic,people),red=l.kind===1&&roadPhase(l,t).vehicle==='red';
   if(l.kind===2&&!stopped.done)events.push('stop');
   if((l.kind===2||l.kind===3)&&conflict)events.push('yield');
   entry={l,red,stopped:stopped.done,conflict,exit:Math.max(10,Math.hypot(l.site.x-l.x,l.site.z-l.z)+8)}
  }
  return events
 }
 return {step,reset}
}
