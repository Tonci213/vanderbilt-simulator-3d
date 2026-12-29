// Each zone uses a single fenced, solid collision perimeter shared by
// the walk model, map and tour cameras. Structural progress is illustrative.
import * as T from './three.module.min.js';
const {PI,hypot,atan2}=Math;
const panel=new T.PlaneGeometry();
function banner(label){
 const el=document.createElement('canvas');el.width=1024;el.height=256;
 const c=el.getContext('2d');
 c.fillStyle='#10212a';c.fillRect(0,0,1024,256);
 for(let i=-1;i<20;i++){
   let x=i*58;c.fillStyle='#ebc473';c.beginPath();c.moveTo(x,0);c.lineTo(x+26,0);c.lineTo(x+2,25);c.lineTo(x-24,25);c.fill()
 }
 c.fillStyle='#fbedd6';c.font='bold 73px Georgia,serif';c.textAlign='center';c.fillText(label,512,126,956);
 c.font='bold 40px sans-serif';c.fillStyle='#ffdc88';c.fillText('CONSTRUCTION AREA    /    NO ENTRY',512,208,948);
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshLambertMaterial({map});
}
export function workSite(g,p,box,node){
 const {w,d,a,x,z,stage}=p;
 function add(parent,x,z,r){
  const b=new T.Group();b.position.set(x,0,z);b.rotation.y=r;parent.add(b);return b;
 }
 const base=add(g,x,z,a),B=(...q)=>box(base,...q),sign=banner(p.name);
 const mesh=0x34454a,teal=0x2e4449,rail=0xb7b8b0,white=0xeee9d6,orange=0xe66d32,
      steel=0x6e787b,yellow=0xd89931,slab=0xc8bdab,rust=0xa2603b,timber=0xcd9359;
 B(0xab8761,0,.045,0,w,.074,d);
 for(let i=0;i<4;i++){
  const width=i%2?d:w,side=add(base,i===1?w/2:i===3?-w/2:0,i===0?d/2:i===2?-d/2:0,i*PI/2);
  const bar=(...q)=>box(side,...q),count=Math.ceil(width/3.1);
  bar(i%2?mesh:teal,0,1.07,0,width,1.99,.06);
  for(let j=0;j<count;j++)bar(rail,width*(j/count-.5),1.1,0,.074,2.2,.15);
  for(let y of [.23,2.04])bar(rail,0,y,0,width,.071,.11);
  bar(0xd7b272,0,1.79,.048,width,.086,.04);
  node(side,panel,sign,0,1.12,.1,5,1.25,1);
  for(let side of [-1,1]){
   const x=side*(width*.5-1.2);
   bar(orange,x,.52,.11,.75,.92,.25);
   for(let y of [.35,.69])bar(white,x,y,.25,.77,.13,.08);
   bar(steel,x,.1,.13,.93,.19,.36);
   if(i===0){
    const beam=bar(rail,side*1.97,1.09,.061,4.33,.071,.056);
    beam.rotation.z=side*.443;
   }
  }
 }
 // Exposed floor plates, foundation and core cast within the fenced area.
 const n=stage==='foundation'?1:stage==='frame'?3:4;
 const u=w*.75,v=d*.52,f=stage==='foundation'?2.6:3.62;
 for(let j=0;j<=n;j++){
  const y=.19+j*f;
  B(slab,0,y,0,u,.32,v);
  if(j<n){
   for(let k=0;k<=6;k++)for(let t of [-1,0,1])B(0xada593,(k/6-.5)*(u-.62),y+f/2,t*(v-.62)/2,.49,f,.49);
   if(stage==='enclosure'&&j<n-1){
    B(0x884432,0,y+f/2,0,u-.17,f-.08,v-.17);
    for(let k=-4;k<=4;k++)for(let t of [-1,1]){
     B(0xe3ccaa,k*u/10,y+f*.55,t*v/2,1.67,2.27,.24);
     B(0x283842,k*u/10,y+f*.55,t*(v/2+.07),1.45,2.01,.18);
    }
    for(let t of [-1,1])for(let k=-1;k<=1;k++)B(0x283842,t*u/2,y+f*.55,k*v/4,.21,2.04,1.55)
   }
  }
  if(j>0){
   for(let t of [-1,1]){
    B(orange,0,y+.61,t*v/2,u,.81,.09);
    B(rail,0,y+1.06,t*v/2,u,.09,.1);
    B(orange,t*u/2,y+.61,0,.09,.81,v);
    for(let k=0;k<=6;k++)B(steel,(k/6-.5)*(u-.16),y+.66,t*v/2,.077,1.12,.12);
   }
  }
 }
 B(0x9b9486,.18*u,(n*f+2.9)/2,0,5,n*f+2.9,4.18);
 for(let i=0;i<9;i++)B(rust,.18*u+(i-4)*.5,n*f+3.41,1.98,.06,1.6,.06);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)B(i%2?timber:rust,.24*u*s,.26+i*.26,v*.69,6,.23,1.53);
  for(let k=-1;k<=1;k++)B(steel,.24*u*s+k*2.36,.63,v*.69,.11,1.19,1.68)
 }
 if(stage==='enclosure'){
  // Scaffold with orange debris screening around one end of the house.
  for(let i=0;i<4;i++){
   const y=.17+i*f;
   B(0xd79465,-u*.33,y+1.27,-v/2-.91,u*.3,2.1,.07);
   B(timber,-u*.33,y,-v/2-.5,u*.3,.18,1.1);
   for(let j=0;j<4;j++)B(rail,(-.48+.1*j)*u,y+f/2,-v/2-.98,.085,f,.085)
  }
  return
 }
 const mast=add(base,-.16*w,-.37*d,.11);
 const M=(...q)=>box(mast,...q);
 const height=stage==='foundation'?23:30;
 for(let i of [-1,1])for(let j of [-1,1])M(yellow,i*.67,height/2,j*.67,.155,height,.155);
 for(let i=0;i<height-2;i+=2){
  for(const s of [-1,1]){
   M(yellow,0,i+1,s*.67,2.41,.12,.12).rotation.z=i%4?.98:-.98;
   M(yellow,s*.67,i+1,0,.12,.12,2.41).rotation.x=i%4?.98:-.98;
  }
  M(yellow,0,i,0,1.54,.15,1.54)
 }
 M(steel,0,height-.86,0,2.2,.5,2.4);
 M(white,1.53,height+.12,0,1.43,2,1.68);
 M(0x31424d,1.6,height+.33,0,1.44,1.31,1.73);
 for(let i of [-1,1]){
  for(let j of [0,1])M(yellow,6,height+1.63+j*1.36,i*.58,29,.16,.14);
  for(let j=0;j<20;j++)M(yellow,-7.78+j*1.45,height+2.31,i*.57,2,.115,.11).rotation.z=j%2?.76:-.76
 }
 for(let j=0;j<4;j++)M(0xa09d96,-7.96+j*.7,height+.71,0,.65,2.04,1.52);
 M(yellow,0,height+5,0,.52,4,.52);
 for(let j of [-7,17]){
  M(steel,j/2,height+4.94,0,hypot(j,4),.078,.078).rotation.z=atan2(-4,j)
 }
 M(yellow,w*.39,height+1.36,0,1.4,.4,1.48);
 for(let i of [-1,1])M(steel,w*.39+i*.235,height-2.8,0,.054,8.15,.054);
 M(orange,w*.39,height-6.94,0,.63,.51,.39);
}
