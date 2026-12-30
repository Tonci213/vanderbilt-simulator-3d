import {cores} from './campusData.js';
import {hankBays} from './hankFrame.js';
import * as T from './three.module.min.js';
import {hawkinsPassages} from './geography.js';

// All geometry is in the local frame of the lot, with the entrance at +Z.
// Use shared low-poly meshes so the district can bake these into its color batch.
const stone=0xdcc9aa, cream=0xf4e7d0, brick=0x99553f, darkBrick=0x803f30,
      slate=0x505861, iron=0x2c373d, copper=0x8ca8a2, glass=0x53778a,
      shade=0x243742, gold=0xd4aa58, white=0xfaf5dc, sides=[-1,1];
const {PI,sin,cos,min,max}=Math;
const disc=new T.CircleGeometry(1,24), spire=new T.ConeGeometry(1,1,8);
function faces(vertices) {
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
 mesh.computeVertexNormals();
 return mesh;
}
function ridge(q) {
 const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5];
 const l=[-q,1,0],r=[q,1,0];
 return faces([a,b,r, r,l,a, b,c,r, c,d,l, l,r,c, d,a,l, a,d,b, d,c,b]);
}
const hipped=ridge(.28), pitched=ridge(.5);
const arch=faces([[-.5,0,0],[.5,0,0],[.5,.65,0],
                  [-.5,0,0],[.5,.65,0],[-.5,.65,0],
                  [-.5,.65,0],[.5,.65,0],[.32,.85,0],
                  [-.5,.65,0],[.32,.85,0],[-.32,.85,0],
                  [-.32,.85,0],[.32,.85,0],[0,1,0]]);
export function decorate(b,p,box,post,node) {
 const {w,d,h,id}=p, f=d/2;
 // Fit vertical openings to the *surveyed* bay width. A deep nave and a
 // shallow frontage use different subdivisions even at the same model size.
 let frame=b;
 const block=(...args)=>box(frame,...args), rod=(...args)=>post(frame,...args);
 const shape=(...args)=>node(frame,...args);
 function unscaled(x,z,draw){
   const parent=frame;
   frame=new T.Group();parent.add(frame);frame.position.set(x,0,z);
   frame.scale.set(w/cores[id].w,1,d/cores[id].d);draw();frame=parent;
 }
 if(id==='hawkins')return ballpark(w,d,block,rod,shape);

 function roof(rise,color=slate,hip=true){
  block(stone,0,h+.37,0,w+.84,.24,d+.84);
  shape(hip?hipped:pitched,color,0,h+.49,0,w+.8,rise,d+.8);
 }
 function gable(x,y,z,width,rise,depth,color=brick,trim=stone){
  shape(pitched,color,x,y,z-depth/2,depth,rise,width).rotation.y=PI/2;
  const run=width/2;
  for(const s of sides){
   block(trim,x+s*run/2,y+rise/2,z,Math.hypot(run,rise)+.25,.26,.38)
    .rotation.z=-s*Math.atan2(rise,run);
  }
  block(trim,x,y,z,width+.42,.32,.4);
 }
 function lancet(x,y,z,width,height,frame=cream){
  shape(arch,frame,x,y,z,width,height,1);
  shape(arch,shade,x,y+.1,z+.045,width-.44,height-.43,1);
  block(frame,x,y+height*.46,z+.08,.11,height*.85,.1);
  block(frame,x,y+height*.57,z+.08,width-.4,.12,.1);
  block(frame,x,y,z,width+.28,.24,.42);
 }
 function glazing(x,y,z,width,height,n,m,frame=iron){
  // Reflecting sky above a darker strip of glass at eye level.
  block(shade,x,y+height/2,z,width,height,.2);
  block(glass,x,y+height*.69,z+.11,width,height*.62,.09);
  for(let i=0;i<=n;i++)block(frame,x+width*(i/n-.5),y+height/2,z+.18,.13,height,.22);
  for(let i=0;i<=m;i++)block(frame,x,y+height*i/m,z+.19,width+.16,.14,.24);
 }
 function column(x,z,top,radius=.44,round=true){
  if(round)rod(cream,x,top*.5,z,radius,top);
  else block(stone,x,top*.5,z,radius*2,top,radius*2);
  for(const y of [.33,top-.26])block(stone,x,y,z,radius*2.7,.52,radius*2.7);
  block(cream,x,top-.62,z,radius*2.3,.21,radius*2.3);
 }
 function portico(width,height,n,pediment=true,reach=2.7){
  const spread=(width-2)/(n-1);
  for(let i=0;i<n;i++){
   let x=spread*(i-(n-1)/2);
   if(Math.abs(x)<1.9)x=Math.sign(x)*1.9;
   column(x,f+reach-.69,height,min(.59,height*.054));
  }
  block(stone,0,height+.24,f+reach/2,width,.75,reach+.45);
  block(cream,0,height+.72,f+reach/2,width+.5,.27,reach+.88);
  if(pediment){
   gable(0,height+.87,f+reach+.36,width+.4,width*.165,reach+1,stone,cream);
   shape(disc,0x947b57,0,height+.87+width*.057,f+reach+.42,.037*width,.037*width,1);
  } else block(slate,0,height+.9,f+reach/2,width+.2,.15,reach+.5);
 }
 function canopy(width,height,reach,top=stone,underside=iron){
  block(underside,0,height-.18,f+reach/2,width-.36,.34,reach);
  block(top,0,height+.1,f+reach/2,width,.37,reach+.35);
 }
 function tower(x,z,width,top,base=brick,pinnacles=false){
  const front=z+width/2;
  block(base,x,top/2,z,width,top,width);
  for(const y of [4.6,h-.95,top-1,top]){
   block(stone,x,y,z,width+.45,.31,width+.45);
  }
  for(const s of sides){
   block(stone,x+s*(width/2-.14),top/2,front,.42,top,.54);
   for(const t of sides){
    const xx=x+s*(width/2-.29),zz=z+t*(width/2-.29);
    block(base,xx,top+.49,zz,.86,1.15,.86);
    block(cream,xx,top+1.08,zz,.96,.22,.96);
    if(pinnacles)shape(spire,stone,xx,top+2.02,zz,.53,1.75,.53);
   }
   for(const t of sides){
    block(shade,x+s*width*.15,top-3.1,z+t*(width/2+.04),width*.18,2.9,.16);
    block(shade,x+t*(width/2+.04),top-3.1,z+s*width*.15,.16,2.9,width*.18);
   }
  }
  block(slate,x,top+.15,z,width-1,.17,width-1);
  for(let y=1.35;y<top-7.9;y+=4.2)lancet(x,y,front+.06,width*.52,3.03);
 }
 function dormers(count,roofHeight,material=brick){
  const span=min(4,w/(count+1)*.7);
  for(let i=1;i<=count;i++){
   const x=w*(i/(count+1)-.5), z=f*.84;
   block(material,x,h+1.42,z-1.34,span,2.55,2.7);
   gable(x,h+2.68,z+.05,span+.14,roofHeight*.35,2.98,material);
   glazing(x,h+.63,z+.09,span*.6,1.73,2,1,cream);
  }
 }
 function arcade(n,width,baseColor){
  for(let i=0;i<n;i++){
   const x=width*((i+.5)/n-.5);
   if(Math.abs(x)<2.8)continue;
   block(baseColor,x,2.66,f+.19,width/n+.02,5.3,.47);
   lancet(x,.88,f+.49,width/n-.56,3.8,stone);
  }
  block(stone,0,5.23,f+.32,width+.3,.32,.7);
 }
 // Door stile, transom and paired brass pull handles.
 if(id!=='magnolia'){
   // A vestibule with visible paired leaves, divided transom and kick
   // plates, sized to the existing jambs and kept on their mapped wall.
   const modern=['law','owen','wilson','bcc','memorial','stevenson'].includes(id);
   const jamb=modern?0x637378:0x664632;
   for(const u of id==='memorial'?[-9,-6,-3,0,3,6,9]:[0]){
    const z=f+(id==='memorial'?.865:.44);
    block(jamb,u,1.753,z,3,3.51,.062);
    for(const s of sides){
     const x=u+s*.72;
     block(glass,x,3.047,z+.042,1.305,.685,.045);
     block(0x263b41,x,1.407,z+.042,1.286,2.19,.051);
     block(0x48606a,x,2.034,z+.078,1.252,.819,.028);
     block(0x192d33,x,1.68,z+.103,1.234,.098,.028);
     block(modern?0xb7c3bf:gold,x,.169,z+.068,1.29,.204,.051);
     block(modern?0xdfdfd5:0xf3cb80,u+s*.19,1.27,z+.121,.069,.68,.091);
    }
   }
 }
 // Re-scale repeated glazing to real metres instead of stretching it as
 // much as fivefold. Keep the supplied front door and its reader untouched.
 if(!['magnolia'].includes(id)){
   const primary=cores[id],sx=w/primary.w,sz=d/primary.d;
   const stories=Math.max(1,Math.round(h/4.25)),step=h/stories;
   const traditional=!['law','owen','stevenson','memorial','wilson','bcc'].includes(id);
   for(const face of b.children.slice(0,12)){
     if(face.material?.name!=='facade')continue;
     const side=Math.abs(face.position.x)>0;
     const span=side?primary.d:primary.w;
     const count=Math.max(2,Math.round(span/3.65));
     const uv=face.geometry.attributes.uv;
     for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)?count:0);
     const s=Math.sign(side?face.position.x:face.position.z);
     const outward=side?sx:sz,across=side?sz:sx;
     const trim=(mat,u,y,depth,width,t,thick)=>{
       const a=u*across,distance=((side?w:d)*.5+depth*outward)*s;
       if(side)block(mat,distance,y,a,thick*outward,t,width*across);
       else block(mat,a,y,distance,width*across,t,thick*outward)
     }
     trim(0x655541,0,h-.47,.07,span,.18,.23);
     trim(stone,0,h-.29,.12,span+.18,.2,.36);
     if(span>=13)for(let i=0;i<=count;i++){
       if(i!==0&&i!==count&&i%(traditional?3:2)!==0)continue;
       const u=(i/count-.5)*(span-.44);
       if(!side&&s>0&&Math.abs(u)<5)continue;
       trim(traditional?0x954a37:0xb9b29f,u,h*.5,.017,.35,h-.5,.32);
       trim(cream,u,h-.69,.094,.49,.32,.32);
     }
     if(traditional&&span<98){
       for(let j=0;j<stories;j++)for(let i=0;i<count;i++){
         const u=span*((i+.5)/count-.5);
         if(!side&&s>0&&Math.abs(u)<5)continue;
         trim(stone,u,step*(j+.129),.061,span/count*.598,.136,.29)
       }
     }else for(let j=1;j<stories;j++)trim(0xc9c6b8,0,j*step,.067,span,.24,.37);
   }
 }
 switch(id){
  case 'benton':{
   roof(min(5.3,w*.2),copper,false);
   const span=min(5.3,w*.25);
   unscaled(-w*.5+span*.57,f-span*.55*d/cores[id].d,()=>{
   const x=0,z=0,top=h+10;
   block(brick,x,top/2,z,span,top,span);
   block(darkBrick,x,top-.5,z,span+.28,.86,span+.28);
   block(copper,x,top,z,span+.55,.29,span+.55);
   rod(iron,x,top+.58,z,1.12,1.02);
   shape(spire,copper,x,top+6.55,z,1.09,11.96,1.09);
   rod(gold,x,top+12.69,z,.09,1.32);
   for(const s of sides)for(let j=-1;j<=1;j++){
    block(shade,x+j*span*.22,top-3.48,z+s*(span/2+.04),span*.093,4.44,.18);
    block(shade,x+s*(span/2+.04),top-3.48,z+j*span*.22,.18,4.44,span*.093);
   }
   });
   for(let j=-1;j<=1;j++)lancet(j*1.94,4.4,f+.1,1.67,h-5.12,brick);
   const spanPorch=min(13,w*.64);
   canopy(spanPorch,4.07,2.3,copper,stone);
   for(const j of [-1,-.4,.4,1])block(brick,j*(spanPorch*.5-.32),2,f+1.85,.51,4,.54);
   break;
  }
  case 'buttrick':{
   const span=min(12,w*.55);
   block(brick,0,(h+1)/2+2,f+.12,span,h-3,1.45);
   gable(0,h+1,f+.91,span,span*.23,3);
   lancet(0,h*.59,f+.91,span*.48,h*.44);
   glazing(0,4.39,f+.9,span*.47,max(1.7,h*.57-4.38),3,1,stone);
   portico(5.9,4,2,true,1.61);
   for(const s of sides)block(stone,s*(span/2-.18),h*.52,f+.88,.37,h, .41);
   break;
  }
  case 'furman':{
   roof(4.6,slate,false);
   const r=min(2.12,w*.102),x0=min(6.4,w*.31);
   block(0xc3b6a6,0,(h+4)/2,f+.14,x0*2,h-4,.56);
   for(const s of sides){
    const x=s*x0,top=h+3.55;
    rod(0xc1b7a6,x,top/2,f-.11,r,top);
    for(const y of [1,4.6,h,top-.9,top])rod(stone,x,y,f-.11,r+.17,.29);
    for(let j=0;j<8;j++){
     const a=j*PI/4;
     block(stone,x+sin(a)*r*.85,top+.43,f-.11+cos(a)*r*.85,.67,.94,.55).rotation.y=a;
    }
    for(let j=-1;j<=1;j++){
     const a=j*PI/4;
     for(let y=2.88;y<h+1;y+=4.22)
      block(shade,x+sin(a)*r*.94,y,f-.11+cos(a)*r*.94,.57,2.56,.15).rotation.y=a;
    }
   }
   gable(0,h,f+.54,x0*1.83,2.72,3.3,0xb8ab9c,stone);
   lancet(0,4.09,f+.51,5.42,h-3.47);
   portico(6.45,3.97,2,false,1.17);
   break;
  }
  case 'wilson':{
   const span=w*.84;
   for(let i=0;i<=7;i++){
    const x=span*(i/7-.5);
    block(stone,x,2.49,f+1.51,.92,4.98,1.1);
    block(cream,x,6.53,f+1.51,.43,3.31,.78);
    block(stone,x,h-.63,f+.46,.32,1.24,1.32);
   }
   canopy(span+1.54,4.91,2.18,cream,stone);
   canopy(span+1.54,8.2,2.18,cream,stone);
   block(cream,0,h+.29,0,w+1.8,.31,d+2.38);
   break;
  }
  case 'neely':{
   roof(4.65,slate,false);
   const span=min(15.4,w*.78);
   gable(0,h,f+.38,span,3.68,d+.52,brick);
   for(const s of sides)lancet(s*span*.315,1.06,f+.11,span*.235,h-1.78);
   lancet(0,4.3,f+.14,4.61,h-4.12);
   canopy(span,4.15,2.54,cream,iron);
   for(const s of sides)column(s*(span/2-.39),f+2,4,.32,false);
   break;
  }
  case 'law':{
   const span=min(16,w*.58),top=h-2.44;
   glazing(0,4.05,f+.19,span*.58,top-4,5,3,cream);
   for(const s of sides){
    block(stone,s*span*.427,top/2,f+.51,span*.16,top,1.35);
    column(s*span*.262,f+1.29,top,.44);
   }
   canopy(span+.2,top,1.88,stone,cream);
   block(cream,0,top+1.1,f+.1,span*.74,1.38,.43);
   break;
  }
  case 'owen':{
   const span=w*.85;
   glazing(0,4.03,f+.25,span,h-3.94,12,4);
   for(const s of sides){
    glazing(s*(span+4)*.25,.36,f+.23,(span-4)*.5,3.65,5,1);
    block(0xad643b,s*span*.46,h*.55,f+.67,span*.086,h*.91,.93);
   }
   canopy(span+.6,4.09,2.42,0xbc7954,iron);
   canopy(span+.43,h+.12,1.59,stone,0x926141);
   block(iron,0,h+.7,0,w*.65,1.17,d*.56);
   block(0xbab4a1,0,h+1.38,0,w*.67,.36,d*.59);
   break;
  }
  case 'ingram':
   roof(5.35);dormers(4,5.35);arcade(9,w*.89,brick);
   tower(-w*.35,f-2.75,6.3,h+7.7,brick,true);
   portico(6.44,4.23,2,true,1.62);
   break;
  case 'slc':{
   const span=w*.83;
   glazing(0,4.19,f+.13,span,h-4.92,9,2);
   for(const s of sides){
    block(stone,s*span*.425,h/2,f+.46,span*.164,h,.9);
    for(const j of [1,3,5])column(s*j*span*.083,f+2.18,4.26,.34,false);
   }
   canopy(span+.91,4.32,2.91,iron,stone);
   break;
  }
  case 'memorial':{
   // Raised center of the arena and its lower stepped wings.
   for(let i=0;i<3;i++){
    const width=w*(.88-i*.18),depth=d*(.85-i*.05);
    block(brick,0,h+1.4+i*2,0,width,2.45,depth);
    block(0xa5aaa7,0,h+2.58+i*2,0,width+.66,.34,depth+.66);
   }
   for(const s of sides){
    block(brick,s*w*.342,h*.49,f+.17,w*.26,h*.98,.72);
    for(let j=0;j<4;j++){
     block(iron,s*w*(.25+.06*j),h*.55,f+.58,w*.038,h*.54,.16);
     block(stone,s*w*(.25+.06*j),h*.28,f+.69,w*.047,.21,.36);
    }
   }
   // Broad masonry panels and concrete eaves frame a dark bank of glass doors.
   block(brick,0,h*.5,f+.14,w*.45,h,.61);
   block(0x864636,0,h+1.15,f-2,w*.41,2.51,5.1);
   for (const s of sides) {
    block(darkBrick,s*17.51,10.85,f+.27,8.6,21.7,1.72);
    block(stone,s*17.51,21.71,f+.27,8.81,.21,1.86);
    block(brick,s*19.8,7.79,f+1.44,3.89,15.58,2.42);
    block(cream,s*19.8,15.6,f+1.44,4.13,.25,2.65);
   }
   glazing(0,.03,f+.53,23.42,4.64,14,2);
   canopy(27.62,4.88,5.36,cream,stone);
   block(cream,0,5.17,f+2.49,27.68,.51,6.12);
   for(const s of sides)for(const dx of [6.84,12.19])rod(stone,s*dx,2.36,f+4.65,.34,4.72);
   const panel=document.createElement('canvas');panel.width=1536;panel.height=150;
   const ctx=panel.getContext('2d');ctx.fillStyle='#924a38';ctx.fillRect(0,0,1536,150);
   ctx.fillStyle='#242429';ctx.font='bold 94px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('MEMORIAL GYMNASIUM',768,78,1410);
   const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   shape(new T.PlaneGeometry(),new T.MeshLambertMaterial({map}),0,7.08,f+.51,20,1.95,1);
   break;
  }
  case 'blair':{
   const span=min(21,w*.63);
   glazing(0,4.02,f+.15,span-1,h-4.83,7,2);
   for(const s of sides){
    block(brick,s*span*.5,h*.48,f+.66,1.95,h*.96,2.68);
    glazing(s*(span+4)*.25,.42,f+.14,(span-4)*.5,3.53,3,1);
   }
   canopy(span,4.13,2.06,stone,iron);
   block(stone,0,5.11,f+1.56,span,1.88,1.04);
   block(iron,0,6.04,f+1.56,span+.3,.18,1.22);
   block(brick,w*.2,h+1.67,-d*.18,w*.51,3.27,d*.5);
   block(slate,w*.2,h+3.35,-d*.18,w*.52,.24,d*.52);
   break;
  }
  case 'magnolia': break; // Built in its surveyed frame by medicalCorner and schoolFacades.
  case 'peabodyadmin':{
   const span=w*.58;
   for(const s of sides){
    block(stone,s*span*.5,h/2,f+.26,.93,h,.84);
    block(stone,s*(w*.5-.59),h/2,f+.2,.99,h,.71);
   }
   portico(span,h-1,8,false,2.86);
   block(stone,0,h+.65,f+.94,span+.61,.95,4.36);
   block(cream,0,h+1.16,f+.94,span+.92,.23,4.52);
   block(stone,0,h+1.28,f+2.58,5.87,.99,1.15);
   break;
  }
  case 'mayborn':
   roof(3.92);
   portico(7.4,7.1,2,true,2.13);
   glazing(0,4.26,f+.12,3.18,2.4,3,2,stone);
   for(const s of sides)for(let j=0;j<2;j++)
    block(stone,s*(w/2-.82-j*3.47),h*.49,f+.14,.57,h*.97,.55);
   block(cream,0,1.24,0,w+.51,.31,d+.49);
   break;
  case 'cohen':
   portico(w*.54,h-1.12,6,false,3.15);
   for(const s of sides){
    glazing(s*5.56,1.08,f+.2,2.97,h-3.01,3,8,0x81694e);
    block(stone,s*(w*.5-.59),h/2,f+.28,1.09,h,.84);
   }
   block(cream,0,h+.49,0,w+1.37,.42,d+1.42);
   block(stone,0,h+1,0,w+.27,.62,d+.27);
   break;
  case 'hank':{
   // The Commons end bays project above a flat parapet. The central block
   // has a stone base with a row of high windows and shallow white coping.
   for(const [dz,level] of [[.56,h+.53],[1.06,h+.88]])block(cream,0,level,0,w+dz,.21,d+dz);
   block(slate,0,h+.96,0,w-.27,.11,d-.27);
   for(const side of sides)for(const x of [-w*.33,-w*.11,w*.11,w*.33]){
     block(0x9c9f95,x,h+1.25,side*5.21,3.39,.72,4.04);
     block(0x455352,x,h+1.63,side*5.21,2.77,.08,3.21);
   }
   for(const s of sides)for(const y of [2.01,6.21,10.4,14.6,18.8]){
     block(0xe9dbbc,s*6.8,y,f+.15,2.25,2.76,.33);
     glazing(s*6.8,y-1.26,f+.32,1.94,2.52,2,4,cream);
   }
   unscaled(0,0,()=>{
    for(const {center,width,front,trim} of hankBays){
     gable(center,h,front+.07,width,3.12,front-cores.hank.d/2+.4,darkBrick,cream);
     for(const [x,z] of trim)block(cream,x,h*.5,z,.49,h,.28);
    }
   });
   block(stone,0,4.63,0,w+.63,.4,d+.62);
   portico(8.52,4.48,2,true,2.21);
   break;
  }
  case 'feather':{
   const span=8.32,x=-w*.355,z=f-span*.47;
   block(brick,x,(h+5.74)/2,z,span,h+5.74,span);
   glazing(x,2,z+span*.5+.11,span-1.43,h+2.94,4,8,0x8b7360);
   block(stone,x,h+5.74,z,span+.52,.4,span+.52);
   block(iron,0,h+1.21,-d*.06,w*.79,2.05,d*.64);
   block(0xb3a184,0,h+2.25,-d*.06,w*.83,.28,d*.68);
   for(const s of sides)for(let j=1;j<6;j++){
    const xx=s*w/12*j;
    if(Math.abs(xx-x)<span/2)continue;
    block(darkBrick,xx,h*.5,f+.13,.73,h,.65);
    block(stone,xx,h-1,f+.51,.88,.88,.19);
   }
   glazing(0,4.36,f+.19,9,h-5.24,5,4);
   canopy(11.76,4.43,2.51,stone,iron);
   break;
  }
  case 'stevenson':{
   // Concrete ribbons connect the laboratory blocks and brick service cores.
   for(const s of sides){
    const x=s*w*.38;
    block(brick,x,h*.5,f+.54,w*.23,h,1.76);
    block(stone,x,h-.16,f+.72,w*.24,.72,2.11);
    for(let y=4.2;y<h-1;y+=4){
     block(stone,x,y,f+1.48,w*.233,.25,.44);
     block(shade,x,y+.47,f+1.52,w*.066,.68,.26);
    }
   }
   for(let y=4.2;y<h-1;y+=4)block(0xb9b4a2,0,y,0,w+.55,.31,d+1.28);
   canopy(w*.46,4.13,2.77,0xc0b6a2);
   block(0x9b988f,-w*.18,h+1.8,0,w*.39,3.24,d*.84);
   block(iron,-w*.18,h+3.2,0,w*.4,.73,d*.86);
   break;
  }
  case 'rothschild':
   roof(5.86);dormers(5,5.86);
   unscaled(w*.34,4,()=>tower(0,0,8.06,h+10.26,brick,true));
   unscaled(-w*.32,7,()=>tower(0,0,6.73,h+5.66,brick,true));
   for(const s of sides){
    const x=s*w*.168;
    gable(x,h,f+.64,9.1,4.27,5.6);
    lancet(x,h-4.2,f+.11,4.48,4.23);
   }
   portico(8.51,4.45,2,true,2.17);
   break;
  case 'carmichael':{
   roof(6.62);dormers(4,6.62);
   arcade(13,w*.92,darkBrick);
   for(const s of sides){
    const x=s*w*.345,span=w*.185;
    gable(x,h,f+.58,span,6.73,11);
    glazing(x,h+.42,f+.67,3.56,2.86,3,1,stone);
    for(const j of sides)block(stone,x+j*span*.5,h*.5,f+.23,.46,h,.67);
   }
   canopy(6.46,4.38,1.9,stone,darkBrick);
   break;
  }
  case 'kissam':{
   roof(4.4);
   const span=w*.44;
   glazing(0,4.14,f+.28,span,h-4.55,12,4);
   for(const s of sides){
    gable(s*w*.355,h,f+.42,w*.21,4.26,6.91);
    glazing(s*w*.355,h+.21,f+.49,3.68,1.86,3,1,stone);
    glazing(s*(span+4)/4,.28,f+.23,(span-4)*.5,3.79,4,1);
    rod(iron,s*span*.42,2.09,f+2.18,.18,4.16);
   }
   canopy(span+1.04,4.25,2.91,iron,0xb4794c);
   canopy(span+1.82,h-.3,2.34,stone,0xaf7448);
   break;
  }
  case 'bcc':{
   // Shallow wave across the glazed lobby.
   const span=w*.79,n=12;
   glazing(0,4.05,f+.12,span,h-4.89,10,3,stone);
   for(const s of sides){
    glazing(s*(span+4)/4,.31,f+.12,(span-4)*.5,3.71,4,2,stone);
    rod(stone,s*span*.4,2.17,f+2.29,.16,4.34);
   }
   for(let i=0;i<n;i++){
    const x=span*((i+.5)/n-.5);
    const level=t=>4.83+.55*cos(t*2*PI);
    const a=level(i/n-.5),b=level((i+1)/n-.5);
    block(cream,x,(a+b)*.5,f+1.4,Math.hypot(span/n,b-a)+.042,.42,3.24)
     .rotation.z=Math.atan2(b-a,span/n);
   }
   break;
  }
  case 'divinity':{
   const x=w*.32,span=w*.27;
   block(brick,x,h/2,f+.21,span,h,.89);
   gable(x,h,f+.66,span,3.93,5.2,brick,darkBrick);
   for(let i=-2;i<=2;i++)glazing(x+i*span/6,2,f+.74,1.05,h-3.9,1,3,iron);
   for(const s of sides)block(stone,s*5.14,h*.4,f+.61,.96,h*.81,1.67);
   glazing(0,4.13,f+.18,9.44,h*.8-4,5,3);
   canopy(11.48,h*.8,1.95,stone,iron);
   canopy(5.47,4.09,2.25,iron);
   break;
  }
 }
}

// A compact baseball park. The diamond sits behind the open home-plate gate.
function ballpark(w,d,block,rod,shape){
 const edge=w/2,back=-d/2,clay=0xb77453,turf=0x527a48,wall=0x304339;
 function patch(c,x,y,z,r){
  shape(disc,c,x,y,z,r,r,1).rotation.x=-PI/2;
 }
 function strip(c,x,z,xx,zz,y,width,height){
  const m=block(c,(x+xx)*.5,y,(z+zz)*.5,Math.hypot(xx-x,zz-z),height,width);
  m.rotation.y=Math.atan2(z-zz,xx-x);
 }
 // The field has narrow mowing stripes, a warning track and a clay infield.
 block(clay,0,-.033,0,w,.12,d);
 for(let i=0;i<12;i++)
  block(i%2?turf:0x5a834e,(i-5.5)*8,-.006,0,8,.086,d-6);
 patch(clay,0,.054,13,19.5);
 block(turf,0,.055,16,15.68,.026,15.68).rotation.y=PI/4;
 patch(clay,0,.078,16,2.37);
 block(white,0,.093,16,.95,.034,.26);
 block(white,0,.087,2,1.15,.09,1.15).rotation.y=PI/4;
 patch(clay,0,.063,30,2.91);
 block(white,0,.094,30,.84,.1,.84).rotation.y=PI/4;
 // The two passages retain the original outfield wall and gold coping
 // overhead. Stone jambs sit outside the clear width of each opening.
 block(wall,edge-.52,1.565,-22.37,.85,3.13,45.16);
 block(gold,edge-.52,3.13,-22.37,.88,.17,45.16);
 for(const {side,offset,start,end,center,height,thickness,half,sections} of hawkinsPassages){
  const clear=3.45;
  function panel(color,u,y,width,h,depth){
   block(color,side?offset:u,y,side?u:offset,side?depth:width,h,side?width:depth)
  }
  for(const [a,b] of sections)panel(wall,(a+b)/2,height/2,b-a,height,thickness);
  panel(wall,center,(height+clear)/2,2*half,height-clear,thickness);
  panel(gold,(start+end)/2,height,end-start,.17,thickness+.04);
  panel(stone,center,clear+.115,2*half+.9,.23,thickness+.34);
  panel(gold,center,clear+.265,2*half+1,.09,thickness+.42);
  panel(0xbbb5a6,center,.083,2*half,.064,thickness+2.1);
  for(const s of sides){
   const u=center+s*(half+.19);
   panel(stone,u,clear/2,.38,clear,thickness+.28);
   panel(iron,u,.223,.4,.446,thickness+.33);
   panel(gold,u,3.27,.396,.104,thickness+.31)
  }
 }
 for(const s of sides){
  strip(white,0,30,s*49,-19,.096,.22,.035);
  block(white,s*14,.123,16,1.15,.11,1.15).rotation.y=PI/4;
  for(const j of [.79,1.86])block(white,s*j,.089,30,.095,.035,2.43);
  for(const j of sides)block(white,s*1.32,.089,30+j*1.18,1.1,.035,.095);
  patch(clay,s*12,.06,26,1.59);
  rod(gold,s*49,7,-19,.135,14);
  // Beneath the banks of seats a straight aisle remains clear at x=0.
  for(let row=0;row<9;row++){
   const off=.78*row, y=.89+row*.48;
   const a=(4.45+off)*s, b=(41.55+off)*s;
   strip(0x797771,a,34.6+off,b,-2.5+off,y/2,1.18,y);
   strip(row===4?gold:iron,a,34.6+off,b,-2.5+off,y+.14,.92,.28);
  }
  strip(brick,11*s,41.15,48.1*s,4.05,2.72,1.19,5.44);
  strip(stone,11*s,41.15,48.1*s,4.05,5.52,1.31,.23);
  // Field-facing covered dugouts run parallel to the first and third base paths.
  strip(wall,11*s,26,24*s,13,1.1,.65,2.2);
  strip(iron,10.52*s,25.52,23.52*s,12.52,2.32,2.31,.28);
  for(let j=0;j<=4;j++)rod(iron,(9.86+j*3.25)*s,1.15,24.86-j*3.25,.095,2.3);
  // Iron railings and brick gate pillars.
  for(let j=0;j<3;j++){
   block(brick,s*(3.48+j*4),1.96,42.18,1.08,3.92,1.11);
   block(stone,s*(3.48+j*4),3.96,42.18,1.24,.27,1.29);
   block(iron,s*7.48,.42+j*1.25,42.18,8,.14,.14);
  }
  for(let j=0;j<15;j++)block(iron,s*(3.98+j*.5),1.46,42.18,.081,2.93,.087);
  // Four floodlight towers lean visually toward the playing surface.
  for(const [x,z] of [[43,-39],[31,29]]){
   rod(0x858784,s*x,10.64,z,.28,21.28);
   const angle=s*(z<0?-PI*.24:-PI*.72);
   block(iron,s*x,21.45,z,5.8,2.42,.54).rotation.y=angle;
   for(let j=-2;j<=2;j++)for(const k of sides){
    const dx=j*1.08*cos(angle)+.34*sin(angle),dz=-j*1.08*sin(angle)+.34*cos(angle);
    block(white,s*x+dx,21.45+k*.57,z+dz,.88,.78,.19).rotation.y=angle;
   }
  }
 }
 block(iron,0,4.314,42.18,8.15,.79,.66);
 for(const s of sides)block(iron,s*7.7,5.64,back+2,1.29,11.28,1.22);
 block(iron,0,9.05,back+2,22.5,9.9,1.16);
 block(0x1d2b2d,0,9.11,back+2.67,21.43,8.94,.27);
 for(const y of [5.04,13.14])block(gold,0,y,back+2.9,20.65,.16,.11);
 for(const s of sides)block(gold,-6.44+s*.95,9,back+2.97,.77,5.99,.12).rotation.z=-s*.345;
 for(let j=0;j<6;j++)for(const k of sides){
  const x=-2.14+j*2.02;
  block(0x405451,x,9.08+1.33*k,back+2.91,1.64,1.95,.15);
  block(k<0?gold:cream,x,9.08+1.33*k,back+3.01,.63,.24,.12);
 }
}

export {customHall} from './halls.js';
