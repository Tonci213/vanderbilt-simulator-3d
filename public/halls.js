import {cores} from './campusData.js';
import * as T from './three.module.min.js';

// Additional halls in the same local coordinate system as the campus lots.
// Textures are drawn at runtime and shared by all repeated window bays.
const cache=new Map();
const stone=0xe0d5c0,cream=0xf3e7d1,slate=0x434448,bronze=0x473c36,
      pale=0xd3d3ca,iron=0x405057,shadow=0x242e33,night=0x142632;
const {PI,sin,cos,hypot,atan2}=Math;
const signs=[-1,1], sheet=new T.PlaneGeometry(),needle=new T.ConeGeometry(1,1,8);
function mesh(vertices){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
 g.computeVertexNormals();return g;
}
const roof=mesh([
 [-.5,0,.5],[.5,0,.5],[.5,1,0],[-.5,0,.5],[.5,1,0],[-.5,1,0],
 [.5,0,-.5],[-.5,0,-.5],[-.5,1,0],[.5,0,-.5],[-.5,1,0],[.5,1,0],
 [.5,0,.5],[.5,0,-.5],[.5,1,0],[-.5,0,-.5],[-.5,0,.5],[-.5,1,0]
]);
const triangle=mesh([[-.5,0,0],[.5,0,0],[0,1,0]]);
function paint(key,w,h,fn){
 if(cache.has(key))return cache.get(key);
 const el=document.createElement('canvas');el.width=w;el.height=h;
 fn(el.getContext('2d'),w,h);
 const map=new T.CanvasTexture(el);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map});
 if(String(key).startsWith('glass')){
   mat.name='glass';mat.emissiveMap=map;
 }
 cache.set(key,mat);
 return mat;
}
function brickFace(color){
 return paint(color,512,512,(ctx,w,h)=>{
  let seed=913,rand=()=>((seed=seed*48271%2147483647)/2147483647);
  ctx.fillStyle='#b4997b';ctx.fillRect(0,0,w,h);
  for(let row=0;row<48;row++)for(let j=-1;j<16;j++){
   let x=j*32+(row%2)*16, y=row*h/48;
   const f=.85+.3*rand();
   ctx.fillStyle='rgb('+[color>>16,(color>>8)&255,color&255].map(n=>Math.round(n*f)).join(',')+')';
   ctx.fillRect(x,y,31.3,h/48-.85);
   ctx.fillStyle='#330e052c';ctx.fillRect(x,y,31.25,1.7);
  }
 });
}
function fenestration(nx,ny,modern){
 return paint('glass'+nx+'x'+ny+modern,384,512,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,w*.28,h);
  const colors=modern?['#93acae','#758f8c','#395758','#273935']:['#617587','#3c525e','#273039','#1b2026'];
  colors.forEach((co,i)=>sky.addColorStop(i/3,co));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const ww=w/nx,hh=h/ny,x=i*ww,y=j*hh;
   c.fillStyle=(i*3+j*7)%4?'#00000018':'#eed9ad2c';c.fillRect(x,y,ww,hh);
   if(!modern){
    c.strokeStyle='#171d24';c.lineWidth=2.8;
    c.strokeRect(x,y,ww*.5,hh*.5);c.strokeRect(x+ww*.5,y+hh*.5,ww*.5,hh*.5);
    c.fillStyle='#14172133';c.fillRect(x,y,ww,hh*.105);
   }
   c.strokeStyle=modern?'#afb7b1':'#82786c';c.lineWidth=modern?4:9;c.strokeRect(x,y,ww,hh);
   c.strokeStyle=modern?'#3d555498':'#30231b';c.lineWidth=modern?3:5;c.strokeRect(x+3,y+3,ww-2,hh-2);
  }
 });
}
function facade(w,h){
 const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
 for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/4.4,uv.getY(i)*h/4.4);
 return g;
}
export function customHall(b,p,box,post,node){
 const {id,w,d}=p, f=d*.5;
 if(!['ingram','kissam','slc','blair','feather'].includes(id))return false;
 const red=({ingram:0x965e49,kissam:0xad7356,feather:0x89483d,slc:0xa05a42,blair:0x995a45})[id];
 const brick=brickFace(red);
 let parent=b;
 function local(x,z,yaw,fn){
  const prev=parent,g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;
  parent.add(g);parent=g;fn();parent=prev;
 }
 const B=(...args)=>box(parent,...args);
 const N=(...args)=>node(parent,...args);
 const P=(mat,x,y,z,width,height)=>N(sheet,mat,x,y,z,width,height,1);
 function line(m,x1,y1,x2,y2,z,height=.18,depth=.25){
  B(m,(x1+x2)*.5,(y1+y2)*.5,z,hypot(x2-x1,y2-y1),height,depth).rotation.z=atan2(y2-y1,x2-x1);
 }
 function masonry(x,z,width,height,depth,base=0){
  B(red,x,base+height/2,z,width-.06,height,depth-.06);
  for(const s of signs){
   N(facade(width,height),brick,x,base+height/2,z+s*depth/2,1,1,1).rotation.y=s<0?PI:0;
   N(facade(depth,height),brick,x+s*width/2,base+height/2,z,1,1,1).rotation.y=s*PI/2;
  }
 }
 function window(x,y,z,a,h,nx=2,ny=3,frame=stone,modern=false){
  if(frame)B(frame,x,y+h*.5,z+.052,a+.23,h+.24,.18);
  B(shadow,x,y+h*.5,z+.135,a+.072,h+.08,.08);
  P(fenestration(nx,ny,modern),x,y+h*.5,z+.18,a,h);
  if(frame&&!modern)B(frame,x,y-.05,z+.14,a+.36,.13,.33);
 }
 function pointed(x,y,z,a,h,n=2,frame=stone){
  const spring=y+h-a*.49;
  window(x,y,z,a,spring-y,n,3,frame);
  N(triangle,shadow,x,spring,z+.184,a,a*.49,1);
  for(let side of signs){
   const r=side*a*.5;
   line(frame,x+r,spring-.04,x+r*.62,spring+a*.29,z+.18,.19,.25);
   line(frame,x+r*.62,spring+a*.29,x,y+h,z+.18,.19,.25);
   N(triangle,shadow,x+r*.42,spring,z+.181,a*.56,a*.3,1);
  }
  B(frame,x,y+h*.5-.07,z+.25,.105,h-.13,.13);
 }
 function inscription(label,x,y,z,width,height,color='#292e31',bg='#c7c4b9'){
  const mat=paint(label,1536,112,(ctx,w,h)=>{
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle=color;ctx.font='500 77px Georgia,serif';ctx.fillText(label,w*.5,h*.52,w*.94);
  });
  P(mat,x,y,z,width,height);
 }
 function gable(x,y,z,width,rise,depth){
  N(roof,slate,x,y,z-depth/2,depth,rise,width+.25).rotation.y=PI/2;
  N(triangle,red,x,y,z+.012,width,rise,1);
  for(let s of signs)line(stone,x+s*width/2,y,x,y+rise,z+.04,.26,.42);
 }
 function entry(x,z,n,a,y=0,height=3.25,metal=iron){
  const width=n*a;
  B(shadow,x,y+height/2,z,width+.15,height+.12,.32);
  for(let i=0;i<n;i++){
   const u=x+(i-(n-1)*.5)*a;
   B(metal,u,y+height/2,z+.18,a-.01,height,.16);
   P(fenestration(1,1,true),u,y+height*.548,z+.27,a-.25,height-.58);
   B(cream,u+(i%2?-1:1)*(a*.5-.19),y+1.27,z+.32,.045,.62,.073);
  }
  B(metal,x,y+height,z+.18,width+.15,.14,.35);
 }
 function rear(z,front,top,levels,material=stone){
  function fill(width){
   const n=Math.floor(width/3.9);
   for(let i=0;i<n;i++)for(let j=0;j<levels;j++){
    const h=(top-.8)/levels, x=((i+.5)/n-.5)*width;
    P(fenestration(2,3,false),x,h*(j+.5)+.39,.035,1.52,h*.61);
    B(material,x,h*(j+.195)+.32,.07,1.85,.15,.26);
   }
  }
  local(0,z,PI,()=>fill(w));
  for(const s of signs)local(s*w/2,(z+front)*.5,s*PI/2,()=>fill(front-z));
 }
 function volume(top,depth,levels){
  const front=depth-f;
  masonry(0,depth/2-f,w,top,depth);
  B(stone,0,.37,depth/2-f,w+.2,.74,depth+.2);
  B(stone,0,top,depth/2-f,w+.4,.24,depth+.4);
  B(slate,0,top+.14,depth/2-f,w,.11,depth);
  rear(-f,front,top,levels);
  return front;
 }

 if(id==='ingram'){
  // Limestone-trimmed collegiate Gothic lawn elevation with an octagonal
  // lantern, deep paired tracery, and a second clock tower behind the ridge.
  const front=volume(9.9,d-6.2,2);
  N(roof,slate,0,10,front-8.5,w+.36,5.6,17.4);
  N(roof,slate,0,10,-f+8,w+.36,4.8,16.5);
  for(let y of [1.04,5.97,9.45])B(stone,0,y,front+.07,w,.22,.34);
  for(let i=0;i<13;i++){
   const x=(i-6)*5.42;
   if(Math.abs(x+15)<5||Math.abs(x+28)<5||Math.abs(x)<2)continue;
   pointed(x,1.46,front,2.82,4.13);
   window(x,6.72,front,1.72,2.02);
   if(i%3!==1){
    B(slate,x,11.38,front-1.64,2.65,2.52,3.1);
    window(x,10.49,front-.075,1.69,1.86);
    gable(x,12.63,front,2.82,1.65,3.82);
   }
  }
  for(const x of [-28,14,29]){
   masonry(x,front-.2,8.4,13.1,3.5);
   const z=front+1.56;
   gable(x,13.1,z,8.42,4.22,9);
   for(let s of [-1,0,1])window(x+s*2.3,10.01,z,1.12,2.6,1,3);
   window(x,14,z,.81,1.26,1,2);
   B(stone,x,5.02,z+.7,5.65,7.93,1.66);
   window(x,1.81,z+1.55,4.54,6.04,4,4,cream);
   for(let j of [-1,0,1])B(stone,x+j*1.13,4.88,z+1.78,.14,6.24,.2);
   B(cream,x,9.01,z+.82,6,.31,1.96);
  }
  for(let x of [-24,-8,21]){
   masonry(x,front-5,1.5,4.61,1.75,11.8);
   B(stone,x,16.35,front-5,1.78,.31,2);
  }
  pointed(0,.28,front,4.4,6.56);entry(0,front+.33,2,1.43,.09,3.59,bronze);
  for(let i=0;i<2;i++)window((i-.5)*1.93,7,front,1.36,1.83);
  // Keep both towers round or square after the shallow lawn facade is
  // fitted to the mapped footprint. The clock is set on the ridge behind.
  function towerFrame(x,z,fn){
    local(x,z,0,()=>{
      parent.scale.set(w/cores.ingram.w,1,d/cores.ingram.d);
      fn()
    })
  }
  towerFrame(-15,7.8,()=>{
  const tx=0,tz=0,rad=4.17;
  for(const [y,h,r,color] of [[10.8,21.6,rad,red],[.51,1,4.46,stone],[7.92,.27,4.37,cream],[18.76,.27,4.31,cream],[22,.45,4.39,stone],[24.77,5.18,4.11,shadow],[27.54,.32,4.35,cream]]){
   post(parent,color,tx,y,tz,r,h).rotation.y=PI/8;
  }
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   local(tx+sin(a)*3.86,tz+cos(a)*3.86,a,()=>{
    N(facade(3.42,21.6),brick,0,10.8,.015,1,1,1);
    window(0,1.72,.05,2.24,5.35,2,6);
    pointed(0,8.45,.05,2.29,9.67);
    for(const y of [10.78,13.19])B(stone,0,y,.32,2.42,.36,.28);
    for(let j of [-1,0,1]){
     B(stone,j*1.16,20.31,.085,.14,2.83,.21);
     B(stone,0,20.26+j*.83,.11,2.55,.134,.21);
    }
    pointed(0,22.18,-.04,2.44,3.82);
    for(const s of signs)pointed(.65*s,26.38,0,.92,.97,1);
    B(stone,-1.55,23.02,.06,.33,8.86,.42);
    N(needle,cream,-1.55,28.17,.06,.24,1.66,.24);
   });
  }
  });
  towerFrame(4,-4,()=>{
  const x=0,z=0;
  masonry(x,z,5.46,21.66,5.46);
  for(let y of [17.21,20.86,21.8])B(cream,x,y,z,5.78,.34,5.78);
  const clock=paint('clock',256,256,(c,w,h)=>{
   c.fillStyle='#ddd5c2';c.fillRect(0,0,w,h);
   c.translate(128,128);c.fillStyle='#3c464b';c.beginPath();c.arc(0,0,124,0,2*PI);c.fill();
   c.fillStyle='#eee4cf';c.beginPath();c.arc(0,0,109,0,2*PI);c.fill();
   c.fillStyle='#373c3c';
   for(let j=0;j<12;j++){c.fillRect(-3,-104,6,15);c.rotate(PI/6)}
   c.rotate(.85);c.fillRect(-4,-86,8,90);c.rotate(-2.1);c.fillRect(-5,-56,10,59);
  });
  for(let i=0;i<4;i++)local(x+sin(i*PI/2)*2.74,z+cos(i*PI/2)*2.74,i*PI/2,()=>{
   P(clock,0,15.86,.03,1.89,1.89);pointed(0,17.56,0,1.75,2.98);
   for(let u of [-2,0,2])B(stone,u,22.28,0,1.12,.72,.54);
  });
  });
 }
 if(id==='kissam'){
  // The residential courtyard has projecting gables, a stone oriel and
  // a glazed ground floor set back behind a shallow metal canopy.
  const z=volume(17.79,d-3.5,4);
  N(roof,slate,0,17.95,z-8,w+.4,4.3,16.3);
  N(roof,slate,0,17.95,-f+8,w+.4,4.32,16.39);
  for(let i=0;i<15;i++){
   const x=(i-7)*3.48;
   for(let j=0;j<4;j++)window(x,2+j*4.05,z,1.12,2.39,1,2,stone);
  }
  for(let y of [4.72,13.34])B(stone,0,y,z+.07,w,.22,.32);
  for(let x of [-19,-5,18]){
   const u=x===-5?f:f-1.3;
   masonry(x,u-2.13,8.16,18.4,4.26);
   gable(x,18.4,u+.03,8.2,4.55,9.78);
   for(const s of signs){
    B(red,x+s*3.91,8.94,u+.13,.4,17.86,.45);
    for(let j=0;j<3;j++)window(x+s*2.68,6.04+j*4.04,u,1.09,2.46,1,2);
   }
   for(let y of [4.72,13.34])B(stone,x,y,u+.12,8.37,.22,.37);
   B(stone,x,10.99,u+.19,2.9,11.77,.44);
   for(let j=0;j<3;j++)window(x,6.03+j*4.04,u+.42,2.33,2.61,2,2,cream);
   window(x,18.55,u,2.66,1.67,3,2);
   B(stone,x,2.85,u+.27,6.47,5.58,.61);
   window(x,.48,u+.59,5.97,4.99,5,3,cream,true);
   for(let j of [-1,0,1,2])B(stone,x+(j-.5)*1.18,2.98,u+.88,.13,5.15,.33);
  }
  window(5.77,.26,z,12.86,3.82,9,2,pale,true);
  entry(2,z+.42,2,1.29,.12,3.02,iron);
  B(slate,5.89,4.37,z+1.29,13.5,.25,3.22);
  for(let x of [-12.9,10.4,23]){
   masonry(x,z-6,1.41,5.41,1.93,17.6);
   for(let y of [21.31,22.88])B(stone,x,y,z-6,1.69,.27,2.18);
  }
 }

 if(id==='feather'){
  // Narrow paired Gothic arches step along the bottom storey below a
  // continuous belt of divided stone windows.
  const z=volume(13.38,d,3);
  for(let y of [4.73,8.13,9.56,12.47,13.23])B(stone,0,y,z+.065,w+.1,.185,.19);
  for(let i=0;i<15;i++){
   const x=(i-7)*4.48;
   pointed(x,.63,z,2.67,3.69,3,stone);
   for(let y of [5.46,9.82]){
    window(x,y,z,3.71,2.39,3,2,stone,true);
    for(let s of signs)B(stone,x+s*.62,y+1.2,z+.22,.13,2.45,.19);
   }
   if(i%3===0){
    B(bronze,x-2.15,6.58,z+.12,.11,13.16,.16);
    B(iron,x-2.15,12.79,z+.15,.35,.39,.31);
   }
   if(i%3===2){
    B(iron,x+2.1,2.41,z+.22,.24,.39,.32);
    B(cream,x+2.1,2.64,z+.3,.24,.19,.24);
   }
  }
  entry(0,z+.26,2,1.16,.08,2.81,bronze);
  B(bronze,0,13.68,0,w+.36,.3,d+.49);
  masonry(3,-1,47,1.71,20,13.6);
  B(slate,3,15.48,-1,47.58,.39,20.67);
 }
 if(id==='blair'){
  // The performing arts entrance is a silver curtain wall, with three
  // pairs of doors underneath the projecting band of lettering.
  const z=volume(10.41,d-5.25,2);
  masonry(9,-4,w*.58,5.83,d*.63,10.42);
  B(slate,9,16.45,-4,w*.58+.45,.47,d*.63+.52);
  for(const s of signs){
   const x=s*29.75;
   masonry(x,z+.95,35.3,12.52,3.3);
   B(0xb0aea6,x,12.66,z+.95,35.67,.33,3.61);
   for(let j=-3;j<=3;j++)for(let y of [1.13,6.27])window(x+j*4.38,y,z+2.6,2.08,3.93,2,3,bronze,true);
  }
  for(let i=0;i<12;i++){
   const x=(i-5.5)*1.8,y=13.33-.015*x*x;
   B(0xb4babb,x,y*.5,z-3.22,1.83,y,11.62);
   B(0xd5d7d8,x,y,z-3.22,1.8,.13,11.71);
  }
  local(0,f,0,()=>{
   function curtain(width,n){
    B(shadow,0,5.41,-.37,width,10.82,.58);
    window(0,.14,-.08,width-.13,10.28,n,3,null,true);
    for(let i=0;i<=n;i++)B(0xc1ccca,(i/n-.5)*width,5.31,.14,.103,10.46,.15);
    B(0xc8d0cf,0,6.93,.12,width,.14,.22);
    B(0xd1d6d5,0,10.96,-.14,width,1.31,.61);
    for(let i=0;i<n*2;i++)B(0xbcc2c3,(i/n*.5-.5)*width,10.96,.18,.046,1.27,.052);
   }
   curtain(24,10);
   for(let s of signs)local(s*11.8,-2.61,s*PI/2,()=>curtain(5.26,3));
   for(let x of [-4.03,0,4.03])entry(x,.16,2,1.29,.06,3.38,pale);
   B(iron,0,3.64,.71,21.87,.2,2.17);
   B(pale,0,4.14,.87,22.1,.88,2.29);
   inscription('MARTHA RIVERS INGRAM CENTER FOR THE PERFORMING ARTS',0,4.14,2.026,20.36,.79,'#30322f','#c9cecc');
  });
 }
 if(id==='slc'){
  // Layered slab edge, sun shades and raised entrance ramp run the
  // length of the Student Life Center.
  const z=volume(11.94,d-2.65,2);
  window(0,.73,z,w-1.1,6.58,26,2,null,true);
  for(let j=-7;j<=7;j++){
   const x=j*3.14;
   B(red,x,5.99,z+.32,.48,11.92,.77);
   if(j<7){
    const u=x+1.57;
    window(u,8.55,z,2.34,1.84,2,1,iron,true);
    B(pale,u,6.26,z+.53,2.44,2.74,.95);
    B(0xadb3ad,u,8.41,z+.93,2.38,.16,2.11);
    for(let k=-2;k<=2;k++)B(0xbdc1bd,u+k*.52,8.47,z+1.07,.11,.24,1.97);
   }
  }
  entry(.05,z+.75,2,1.32,.48,3.08,pale);
  for(let j=-3;j<=3;j++){
   let x=j*6.26+3.13;
   B(stone,x,2.61,f-.54,.59,5.11,.66);
   B(cream,x,4.88,f-.54,.88,.45,.87);
  }
  B(stone,0,5.15,f-1.2,w-.16,.44,4.34);
  B(iron,0,5.43,f-1.18,w,.16,4.46);
  for(let i=0;i<4;i++)B(pale,0,.06+i*.12,f+.14-i*.31,6.92,.12,1.8);
  B(stone,-8.2,.82,f-.08,8.25,1.64,.92);
  B(cream,-8.2,1.72,f-.08,8.51,.18,1.06);
  inscription('STUDENT LIFE CENTER',-8.2,1.14,f+.4,7.18,.59,'#2c3435','#d5ccba');
  line(pale,3.18,.39,19,.025,f+.34,.21,1.83);
  for(let side of signs){
   const zz=f+.36+side*.87;
   for(let i=0;i<7;i++){
    const x=3.2+2.63*i;
    B(iron,x,.96-.061*i,zz,.074,1.04,.074);
   }
   for(let y of [.98,1.49])line(iron,3.19,y,19,y-.37,zz,.065,.066);
  }
 }
 return true;
}
