// All parts of a street fixture use the same metre frame. The right-hand vector
// is perpendicular to travel; front faces look back towards the approaching driver.
import {approaches,streetLamps,cityCrossings,roadPhase} from './roadControls.js';
import mounts from './nashvilleMounts.json' with {type:'json'};
export const furnitureTiles=new Map();
export const fixtureCell=64;
const ground=.071,dark='#414747',rim='#292e30',metal='#848986',cream='#cdc7b6';

function add(kind,o,x,z){
 const shift=mounts[kind+'@'+x.toFixed(2)+','+z.toFixed(2)];
 if(shift===false)return;
 if(shift){x+=shift[0];z+=shift[1]}
 const i=Math.floor(x/fixtureCell),j=Math.floor(z/fixtureCell),k=i+','+j;
 if(!furnitureTiles.has(k))furnitureTiles.set(k,{i,j,items:[]});
 const prop={kind,o,x,z};furnitureTiles.get(k).items.push(prop);return prop
}
for(const l of approaches){
 if(l.kind===1)add('mast',l,l.mx,l.mz);else add('regulatory',l,l.px,l.pz);
 add('bar',l,l.x,l.z);
 if(l.oneWay)add('direction',l,l.px-l.dx*1.05,l.pz-l.dz*1.05);
 if(l.speedSign||l.turns.length||l.noRed)add('notice',l,l.px-l.dx*2.4,l.pz-l.dz*2.4)
}
const pedKeys=new Map();
for(const c of cityCrossings){
 for(const [x,z,dx,dz] of [[c.x,c.z,c.ux,c.uz],[c.a,c.b,-c.ux,-c.uz]]){
  const key=Math.round(x*2)+','+Math.round(z*2);
  if(pedKeys.has(key))continue;pedKeys.set(key,true);
  add('ramp',{dx,dz},x,z);
  if(!c.control)continue;
  // Set the pushbutton just outside the clear crossing width.
  const bx=x-dx*.44-dz*1.45,bz=z-dz*.44+dx*1.45;
  const p={dx:-dx,dz:-dz,control:c.control};add('ped',p,bx,bz)
 }
}
for(const l of streetLamps)add('lamp',l,l.x,l.z);
export function* fixtureFootings(){
 for(const t of furnitureTiles.values())for(const p of t.items){
  if(['mast','ped','regulatory','lamp','notice','direction'].includes(p.kind))yield [p.x,p.z,p.kind==='mast'?.23:.095]
 }
}
export function fixtureTilesNear(x,z,d){
 const out=[];for(let i=Math.floor((x-d)/fixtureCell);i<=Math.floor((x+d)/fixtureCell);i++)
 for(let j=Math.floor((z-d)/fixtureCell);j<=Math.floor((z+d)/fixtureCell);j++){const t=furnitureTiles.get(i+','+j);if(t)out.push(t)}
 return out
}
const high=new WeakMap(),low=new WeakMap();
export function releaseFixtures(tile){for(const p of tile.items){high.delete(p);low.delete(p)}}
export function fixtureFaces(p,fine=true){
 const cached=fine?high:low;
 if(cached.has(p))return cached.get(p);
 const {o,kind}=p,dx=o.dx,dz=o.dz,faces=[];
 const at=([u,y,v])=>[p.x-dz*u+dx*v,ground+y,p.z+dx*u+dz*v];
 function face(pts,color,extra){
  const world=pts.map(at),n=world.length;
  faces.push({pts:world,color,x:world.reduce((v,q)=>v+q[0],0)/n,y:world.reduce((v,q)=>v+q[1],0)/n,z:world.reduce((v,q)=>v+q[2],0)/n,...extra})
 }
 function tube(a,b,r,R,color,n=8){
  if(!fine)n=Math.min(5,n);
  const vec=b.map((v,i)=>v-a[i]),d=Math.hypot(...vec);if(!d)return;
  const u=vec.map(v=>v/d),v=Math.abs(u[1])>.88?[1,0,0]:[-u[2]/Math.hypot(u[0],u[2]),0,u[0]/Math.hypot(u[0],u[2])];
  const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const ring=(pt,r)=>Array.from({length:n},(_,j)=>pt.map((a,k)=>a+r*(v[k]*Math.cos(2*Math.PI*j/n)+w[k]*Math.sin(2*Math.PI*j/n))));
  const lo=ring(a,r),hi=ring(b,R);
  for(let i=0;i<n;i++)face([lo[i],lo[(i+1)%n],hi[(i+1)%n],hi[i]],Array.isArray(color)?color[i%color.length]:color);
  face(hi,Array.isArray(color)?color[0]:color)
 }
 const post=(u,v,lo,hi,r,R,c,n)=>tube([u,lo,v],[u,hi,v],r,R,c,n);
 function box(u,y,v,w,h,d,c){
  const a=u-w/2,b=u+w/2,l=y-h/2,t=y+h/2,f=v-d/2,r=v+d/2;
  face([[a,l,f],[b,l,f],[b,t,f],[a,t,f]],c);face([[b,l,r],[a,l,r],[a,t,r],[b,t,r]],c);
  face([[a,l,r],[a,l,f],[a,t,f],[a,t,r]],c);face([[b,l,f],[b,l,r],[b,t,r],[b,t,f]],c);
  face([[a,t,f],[b,t,f],[b,t,r],[a,t,r]],c);face([[a,l,r],[b,l,r],[b,l,f],[a,l,f]],c)
 }
 function stamp(u,y,v,w,h,label,extra={},reverse=false){
  const left=reverse?u+w/2:u-w/2,right=2*u-left;
  face([[left,y-h/2,v],[right,y-h/2,v],[right,y+h/2,v],[left,y+h/2,v]],'#ffffff',{label,normal:reverse?[dx,dz]:[-dx,-dz],...extra})
 }
 function footing(r,height){
  post(0,0,-.043,.11,r*1.72,r*1.72,'#a8a69a');post(0,0,.11,.19,r*1.39,r*1.39,'#7a807c');
  if(fine)for(const a of [.78,2.35,3.93,5.50])post(Math.cos(a)*r,Math.sin(a)*r,.18,.24,.034,.034,'#a6aba6',6);
  post(0,0,.17,height,r*.73,r*.48,[dark,'#535956','#606563',dark])
 }
 function board(u,y,v,w,h,label){
  box(u,y,v,w,h,.066,'#797f78');stamp(u,y,v-.036,w,h,label)
 }
 function head(u){
  const y=5.83;
  tube([u,6.84,0],[u,6.43,0],.075,.062,metal);
  box(u,y,0,.66,1.62,.32,rim);box(u,y,-.172,.71,1.67,.038,'#bd9e56');
  box(u,y,-.197,.65,1.60,.035,'#262b29');
  for(let k=0;k<3;k++){
   const mid=y+.47-k*.47,col=['#f33723','#ffbc29','#32e78b'][k];
   const layer=Array.from({length:14},(_,j)=>{const a=2*Math.PI*j/14;return [u+.168*Math.cos(a),mid+.168*Math.sin(a),-.232]});
   face(layer,col,{lamp:k,control:o,normal:[-dx,-dz]});
   // Curved open-bottom visor shares the lens rim and covers its top half.
   if(fine)for(let j=0;j<6;j++){
    const hood=(j,v)=>[u+.204*Math.cos(Math.PI*j/6),mid+.204*Math.sin(Math.PI*j/6),v];
    face([hood(j,-.207),hood(j+1,-.207),hood(j+1,-.444),hood(j,-.444)],j<3?'#303733':'#464c43')
   }
  }
 }
 if(kind==='bar'){
  const w=o.half*2;
  face([[-w/2,.025,-.20],[w/2,.025,-.20],[w/2,.025,.20],[-w/2,.025,.20]],'#e4e0ce')
 }else if(kind==='mast'){
  const span=Math.min(12.1,Math.max(4.45,o.half+3.65)),name=o.cross||o.road;
  footing(.265,7.34);post(0,0,6.62,7.04,.19,.19,dark);
  tube([0,6.87,0],[-span,6.87,0],.105,.065,[dark,'#525956']);
  tube([0,7.22,0],[-span*.68,6.87,0],.026,.021,metal);
  head(-span+.34);if(o.half>2.75)head(-span*.53);
  if(name){
   const u=-Math.min(2.16,span*.28),w=Math.min(3.0,Math.max(1.65,name.length*.144));
   for(const d of [-.30,.30])tube([u+d,6.85,.06],[u+d,6.43,.06],.034,.034,metal);
   board(u,6.34,.053,w,.49,'street:'+name)
  }
  box(.02,.87,.29,.40,.63,.22,'#656c66');box(.02,.87,.415,.34,.53,.04,'#7f857b')
 }else if(kind==='regulatory'){
  footing(.113,3.14);
  const stop=o.kind===2;
  const outline=stop?Array.from({length:8},(_,i)=>[.439*Math.cos((i+.5)*Math.PI/4),.439*Math.sin((i+.5)*Math.PI/4)]):[[-.404,.392],[.404,.392],[0,-.392]];
  for(let i=0;i<outline.length;i++){
   const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
   face([[a,2.72+b,-.074],[c,2.72+d,-.074],[c,2.72+d,.074],[a,2.72+b,.074]],metal)
  }
  for(const y of [2.54,2.9])box(0,y,0,.16,.045,.15,metal);
  stamp(0,2.72,-.077,.86,.86,o.kind===2?'STOP':'YIELD');
  stamp(0,2.72,.077,.86,.86,o.kind===2?'BACK8':'BACK3',{},true);
  if(o.cross)board(0,3.41,0,Math.min(2.55,Math.max(1.25,o.cross.length*.12)),.26,'street:'+o.cross);
  if(o.cross)tube([0,3.12,0],[0,3.46,0],.04,.04,metal)
 }else if(kind==='direction'){
  // Both sides of the blade point in the same physical direction down the street.
  footing(.092,3.53);
  const rect=(u,reverse,label)=>{
   const l=reverse?.72:-.72,r=-l;
   face([[u,3.06,l],[u,3.06,r],[u,3.48,r],[u,3.48,l]],'#ffffff',{label,normal:reverse?[dz,-dx]:[-dz,dx]})
  };
  box(0,3.27,0,.075,.42,1.44,dark);
  rect(.039,false,'one');rect(-.039,true,'oneBack');
  for(const y of [2.33,2.58])box(0,y,.022,.19,.05,.08,metal);
  stamp(0,2.45,.066,.67,.67,'noEntry',{},true)
 }else if(kind==='notice'){
  const labels=[...(o.speedSign?['speed:'+o.mph]:[]),...o.turns.map(k=>'turn:'+k),...(o.noRed?['noRed']:[])];
  const h=2.68+(labels.length-1)*.76;footing(.09,h+.13);
  labels.forEach((label,i)=>board(0,h-i*.76,-.069,.66,.72,label))
 }else if(kind==='ped'){
  footing(.14,3.21);
  box(0,2.67,-.08,.98,.78,.31,rim);
  box(0,3.09,-.16,1.04,.073,.51,'#404741');
  stamp(0,2.66,-.240,.91,.68,'hand',{ped:o.control});
  box(0,1.09,-.15,.21,.35,.19,'#d7a632');
  tube([0,1.08,-.24],[0,1.08,-.275],.066,.061,'#a8ada1',10);
  board(0,1.51,-.106,.24,.34,'push')
 }else if(kind==='ramp'){
  // Truncated domes and the tactile panel share the same base as the sidewalk.
  face([[-1.18,-.018,.32],[1.18,-.018,.32],[1.18,.047,-1.45],[-1.18,.047,-1.45]],'#b4afa0');
  for(const side of [-1,1])face([[side*1.18,-.018,.32],[side*1.18,.047,-1.45],[side*1.55,.047,-1.45]],'#b1ab9d');
  face([[-.73,.033,0],[.73,.033,0],[.73,.033,-.57],[-.73,.033,-.57]],'#b99b72',{tactile:true});
  if(fine)for(let j=0;j<3;j++)for(let i=0;i<9;i++){
   const u=-.64+i*.16,v=-.57+.09+j*.18;
   face([[u-.032,.036,v],[u,.044,v-.034],[u+.032,.036,v],[u,.036,v+.034]],'#887252')
  }
 }else if(kind==='lamp'){
  const decorative=o.style===1,park=o.style===2,h=decorative?6.1:park?4.3:8.15;
  footing(decorative?.24:.17,h);
  if(decorative||park){
   post(0,0,h-.14,h+.09,.14,.27,dark);post(0,0,h+.09,h+.67,.22,.34,'#ded7b5',6);
   const r=.32;if(fine)for(let j=0;j<6;j++){
    const a=j*Math.PI/3;tube([Math.cos(a)*.22,h+.09,Math.sin(a)*.22],[Math.cos(a)*r,h+.67,Math.sin(a)*r],.019,.019,dark,4)
   }
   post(0,0,h+.67,h+.85,.41,.055,dark,6);post(0,0,h+.84,h+.99,.055,.015,dark);
   face([[-.18,h+.16,-.22],[.18,h+.16,-.22],[.27,h+.61,-.28],[-.27,h+.61,-.28]],'#f6dba1',{night:true})
  }else{
   tube([0,h-.38,0],[0,h+.28,1.05],.083,.062,metal);tube([0,h+.28,1.05],[0,h+.38,2.0],.062,.041,metal);
   box(0,h+.31,2.08,.46,.21,.88,'#69716c');
   face([[-.20,h+.19,1.73],[.20,h+.19,1.73],[.20,h+.19,2.45],[-.20,h+.19,2.45]],'#f4e4bf',{night:true})
  }
  const v=decorative||park?0:2,r=park?3.6:5.8;
  face([[-r,.035,v-r],[r,.035,v-r],[r,.035,v+r],[-r,.035,v+r]],'#ffffff',{pool:true,label:'pool'})
 }
 cached.set(p,faces);return faces
}
export const lampOff=['#542d28','#504631','#234337'];
export function displayFace(f,t,night,clock){
 if(f.pool&&!night)return null;
 if(f.lamp!=null){
  const phase=clock?.get(f.control.id)||roadPhase(f.control,t);clock?.set(f.control.id,phase);
  return {color:['red','yellow','green'][f.lamp]===phase.vehicle?f.color:lampOff[f.lamp]}
 }
 if(f.ped){
  const phase=clock?.get(f.ped.id)||roadPhase(f.ped,t);clock?.set(f.ped.id,phase);
  return {label:phase.walk?'walk':phase.clearance?'count:'+phase.seconds:'hand'}
 }
 return f.night?{color:night?f.color:'#c7c6b8'}:f
}
