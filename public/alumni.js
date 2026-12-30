import * as T from './three.module.min.js';
import {alumniApproach,alumniTurns} from './terrain.js';

// Lawn elevation faces local +Z. The dimensions below are in site metres.
// Vanderbilt's GIS perimeter, the Hibbs plans and elevations from NPS
// 11000418, and the 2013 terrace and elevator additions inform this model.
// https://npgallery.nps.gov/NRHP/GetAsset/NRHP/11000418_text
// https://admissions.vanderbilt.edu/vandybloggers/2013/09/campus-construction-update/
export function alumniHall({side,put,box,wall,col,plate,globe,arch,stairs,faceShape,surface}){
 const stone=0xdac9ae,cap=0xece0c7,shade=0xa28e75,base=0xab9882,oak=0x66432e;
 const copper=0x719895,patina=0x3c6563,iron=0x313838,shale=0x726e6b;
 const pairs=[-1,1],pi=Math.PI,front=4.82,rear=-4.38,deck=1.02;
 // Photo references for the 2013 work, restoration photographs and NE elevation:
 // https://cdn.vanderbilt.edu/vu-web/insidedores-wpcontent/20190418063656/alumni.jpg
 // https://www.reviewwindows.com/projects/vanderbilt-university-campus-alumni-hall/
 // https://upload.wikimedia.org/wikipedia/commons/d/d4/Alumni_Hall.png
 // https://news.vanderbilt.edu/files/9cf5c099ee089ff4788ce1a775c00a85-1200x900-c-default.png
 // The buff mortar is especially visible among the variegated red stretchers.
 const red=surface('alumni-bond',768,768,(g,w,h)=>{
  let n=5627;
  const random=()=>((n=n*16807%2147483647)/2147483647);
  const clay=['#894136','#904537','#99513e','#a4533d','#803932','#9e4839','#a85341','#a04b38','#843f35','#723938','#b05941','#954139'];
  g.fillStyle='#c09e88';g.fillRect(0,0,w,h);
  const u=w/20,v=h/50;
  for(let r=0;r<50;r++)for(let j=-1;j<20;j++){
   const x=u*(j+(r%2)*.5),y=v*r;
   g.fillStyle=clay[Math.floor(random()*clay.length)];g.fillRect(x,y,u-1.55,v-1.45);
   g.fillStyle='#5b251b88';g.fillRect(x,y,u-1.55,1.7);
   if(random()>.85){g.fillStyle='#f4b49442';g.fillRect(x+4,y+v-3.2,u-10,1.8)}
  }
  for(let i=0;i<18500;i++){
   g.fillStyle=random()<.5?'#4e211725':'#e1ceb621';
   g.fillRect(random()*w,random()*h,random()*6,1.24);
  }
 });
 const clayWall=(x,y,z,w,h,d)=>wall(x,y,z,w,h,d,red);
 // Each casement consists of rectangular leaded lights, three across.
 // Use the same map for illumination to preserve the lead grid after sunset.
 function glazing(id,rows){
  const m=surface('alumni-casement'+id,120,rows*34,(g,w,h)=>{
   const tint=g.createLinearGradient(0,0,w*.24,h);
   ['#1b2730','#506775','#4a616d','#273846','#3d504c','#192126'].forEach((c,i)=>tint.addColorStop(i/5,c));
   g.fillStyle=tint;g.fillRect(0,0,w,h);
   let seed=42;
   for(let j=0;j<rows;j++)for(let k=0;k<3;k++){
    const x=k*40,y=j*34;
    seed=seed*16807%2147483647;
    g.fillStyle=['#f8ecbf19','#62828f23','#a7bbc233','#0b17293e'][seed%4];g.fillRect(x,y,40,34);
    g.strokeStyle='#101b24c4';g.lineWidth=2.9;g.strokeRect(x,y,40,34);
    g.strokeStyle='#bdc1aac5';g.lineWidth=1.25;g.strokeRect(x+.5,y+.5,40,34);
   }
   g.fillStyle='#0d19257d';g.fillRect(0,0,w,14);g.fillRect(0,0,7,h);
   g.strokeStyle='#423e39';g.lineWidth=7;g.strokeRect(0,0,w,h);
  });
  m.name='glass';m.emissiveMap=m.map;
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    'vec3 pane=texture2D(emissiveMap,vEmissiveMapUv).rgb;totalEmissiveRadiance*=vec3(.07,.06,.05)+smoothstep(.009,.16,pane.g)*vec3(.39,.38,.29);');
  };
  return m;
 }
 const glass=glazing('great',12),simple=glazing('small',8);
 // Each oak door panel contains one decorative light, much smaller
 // than the stone-framed casement windows on either side.
 const doorGlass=surface('alumni-entry-glass',96,104,(g,w,h)=>{
  const tint=g.createLinearGradient(0,0,w*.35,h);
  tint.addColorStop(0,'#91a9ae');tint.addColorStop(.54,'#425e6a');tint.addColorStop(1,'#172c31');
  g.fillStyle=tint;g.fillRect(0,0,w,h);
  g.strokeStyle='#192125';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);
  g.beginPath();g.moveTo(w/2,4);g.lineTo(w-4,h/2);g.lineTo(w/2,h-4);g.lineTo(4,h/2);g.closePath();
  g.lineWidth=4;g.stroke();g.strokeStyle='#e5dcc185';g.lineWidth=1;g.stroke();
 });
 doorGlass.name='glass';doorGlass.emissiveMap=doorGlass.map;
 // The Memorial Room's casements light from behind the lead grid at dusk.
 const warm=glazing('memorial',12);warm.emissiveMap=null;
 warm.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
    'totalEmissiveRadiance*=.08+smoothstep(.01,.13,texture2D(map,vMapUv).g)*.87;');
 };
 const lanternGlass=surface('alumni-light',32,32,(g,w,h)=>{
  g.fillStyle='#efd9a7';g.fillRect(0,0,w,h);
  g.fillStyle='#f9e9c6';g.fillRect(7,4,18,24);
 });
 lanternGlass.name='glass';
 function trim(x,y,z,width,depth=.21,h=.15){
  box(stone,x,y,z,width,h,depth);
  box(cap,x,y+.47*h,z,width+.055,.044,depth+.042);
 }
 function sash(x,y,z,width,h,n=2,large=false){
  box(shade,x,y+h/2,z+.02,width+.22,h+.19,.06);
  box(stone,x,y+h/2,z+.077,width+.14,h+.11,.087);
  const t=width/n;
  for(let i=0;i<n;i++){
   const u=x+(i-(n-1)/2)*t;
   plate(large?(y>5?warm:glass):simple,u,y+h/2,z+.127,t-.091,h-.087);
   if(large){
    box(shade,u,y+h-.05,z+.148,t-.084,.069,.064);
    for(const q of pairs)box(0x665040,u+q*(t*.5-.079),y+h*.5,z+.134,.027,h-.095,.057);
   }
   if(i)box(cap,u-t/2,y+h/2,z+.154,.091,h+.01,.15);
  }
  trim(x,y-.025,z+.128,width+.28,.21,.098);
  box(stone,x,y+h*.539,z+.157,width,.082,.136);
  for(const s of pairs){
   box(cap,x+s*(width*.5+.02),y+h/2,z+.142,.109,h,.143);
   if(large)for(let i=0;i<3;i++)box(stone,x+s*(width*.5+.113),y+h*(.17+i*.33),z+.073,.19,.21,.135);
  }
 }
 // Projecting copper lanterns stand beside the main entrance and over each
 // of the other doorways. The small translucent lights inherit the night cycle.
 function lantern(x,y,z){
  const d=z+.379;
  box(iron,x,y+.267,z+.08,.121,.39,.15);
  box(iron,x,y+.428,z+.209,.055,.046,.445);
  col(iron,x,y+.311,d,.021,.238);
  box(lanternGlass,x,y,d,.195,.323,.195);
  for(const a of pairs)for(const b of pairs)box(iron,x+a*.103,y,d+b*.103,.021,.367,.021);
  box(iron,x,y-.191,d,.279,.061,.279);
  put(new T.ConeGeometry(.249,.135,4),iron,x,y+.228,d).rotation.y=pi/4;
  put(new T.ConeGeometry(.175,.127,4),iron,x,y-.278,d).rotation.set(pi,pi/4,0);
 }
 function entrance(x,z,main=false,y=deck){
  const w=main?1.22:1.54,rx=w/2;
  const frameWidth=w+.627;
  box(shade,x,y+1.346,z+.062,frameWidth+.055,2.742,.154);
  box(stone,x,y+1.338,z+.134,frameWidth,2.665,.116);
  // Layered Tudor arch and matching reveal into the oak door.
  box(0x342119,x,y+1.115,z+.203,w+.199,2.242,.052);
  arch(x,y+2.188,z+.199,rx+.104,.346,0,0x342119,.056,false);
  arch(x,y+2.19,z+.25,rx+.165,.42,.071,shade,.058,false);
  arch(x,y+2.19,z+.275,rx+.287,.552,.117,cap,.095,false);
  box(oak,x,y+1.105,z+.24,w,2.216,.067);
  arch(x,y+2.17,z+.233,rx,.254,0,oak,.043,false);
  for(const s of pairs){
   box(cap,x+s*(rx+.224),y+1.104,z+.261,.128,2.208,.214);
   box(shade,x+s*(rx+.132),y+1.104,z+.23,.062,2.208,.156);
   box(stone,x+s*(rx+.206),y+.14,z+.285,.22,.278,.262);
   for(let j=0;j<4;j++)box(stone,x+s*(rx+.37),y+.408+j*.589,z+.094,.223,.249,.196);
   if(main)lantern(x+s*1.82,y+2.354,z);
  }
  if(!main)lantern(x,y+2.96,z);
  const panes=main?3:4,step=(w-.139)/panes;
  for(let k=0;k<panes;k++)for(let r=0;r<5;r++){
   const u=x+(k-(panes-1)*.5)*step,v=y+.327+r*.417;
   box(0x8e623c,u,v,z+.282,step-.063,.344,.024);
   if(r>0)plate(doorGlass,u,v,z+.302,step-.121,.257);
   else box(0x513121,u,v,z+.297,step-.124,.25,.025);
  }
  if(!main)box(0x39251c,x,y+1.147,z+.304,.022,2.286,.017);
  for(const off of main?[rx-.039]:[-.056,.056]){
   box(0x513121,x+off,y+.96,z+.29,.084,.412,.045);
   for(const dy of [-.14,.14])box(0xb9874b,x+off,y+.96+dy,z+.325,.044,.052,.079);
   box(0xd9ac63,x+off,y+.96,z+.358,.034,.322,.037);
  }
  trim(x,y+2.697,z+.144,frameWidth+.074,.32,.092);
  box(base,x,y+.018,z+.208,frameWidth,.042,.456);
 }
 // A folded, shallow bay with canted flanks. Full-height bays are borne
 // directly on the foundation, while the oriels rest on carved corbels.
 function bay(x,z,n=3,kind='oriel'){
  const full=kind==='wing',wide=kind==='end';
  const width=full?3.63:wide?3.18:2.24,reach=full?.74:.92;
  const run=full?.699:wide?.87:.765,length=Math.hypot(run,reach);
  const floor=full?0:4.53,top=9.78;
  function bayFace(w,cols){
   clayWall(0,(floor+top)/2,-.09,w+.076,top-floor,.18);
   if(full){
    box(base,0,.59,-.019,w+.05,1.18,.12);
    sash(0,1.72,0,w-.08,2.2,cols,true);
   }
   sash(0,5.58,0,w-.073,3.19,cols,true);
   for(const y of full?[1.44,4.57,5.5,8.93,9.79]:[4.57,5.5,8.93,9.79])trim(0,y,.067,w+.11,.228,y===8.93?.198:.117);
  }
  side(x,z+reach,0,()=>bayFace(width,n));
  for(const s of pairs){
   side(x+s*(width+run)/2,z+reach/2,s*Math.atan2(reach,run),()=>bayFace(length,1));
  }
  // Copper cap covers the full polygon. Corbel tiers step toward the glazing.
  const q=new T.Shape();
  q.moveTo(-width/2-run,0);q.lineTo(width/2+run,0);q.lineTo(width/2,-reach);q.lineTo(-width/2,-reach);q.closePath();
  for(const y of [floor+.014,top-.04])faceShape(q,y>5?patina:shade,x,y,z,.055).rotation.x=-pi/2;
  if(!full){
   // Paired concave arches and individually stepped stone corbels under the sill.
   box(shade,x,4.422,z+reach*.46,width+.035,.158,reach+.045);
   for(const sign of pairs){
    arch(x+sign*width*.217,4.135,z+reach-.249,width*.202,.271,.091,stone,.216,false);
   }
   for(let i=-1;i<=1;i++){
    const xx=x+i*(width*.437);
    for(let j=0;j<4;j++)box(j===3?cap:stone,xx,3.948+j*.151,z+.27+j*.082,.238+j*.107,.158,.478+j*.15);
   }
  }
  box(shade,x,9.32,z+reach+.13,.15,.57,.19);
  box(stone,x,9.24,z+reach+.23,.222,.134,.188);
  box(stone,x,9.79,z+reach+.155,.16,.094,.13);
  if(!full){
   // Sculpted keystones and the projecting, canted window heads.
   for(const direction of pairs){
    const u=x+direction*(width/2-.146);
    box(shade,u,9.332,z+reach+.105,.164,.52,.173);
    box(cap,u,9.448,z+reach+.208,.141,.265,.117).rotation.z=pi/4;
    box(stone,u,9.77,z+reach+.116,.317,.127,.241);
    for(const y of [4.506,5.35,8.839,9.72]){
     side(x+direction*((width+run)/2+.075),z+reach/2+.079,direction*Math.atan2(reach,run),()=>{
       box(y===9.72?patina:cap,0,y,.132,length+.104,.08,.151);
     });
    }
   }
   box(patina,x,9.901,z+reach+.077,width+.169,.082,.173);
   for(let i=-1;i<=1;i++){
    const u=x+i*(width*.436);
    box(shade,u,4.262,z+reach+.023,.347,.157,.226);
    globe(stone,u,4.207,z+reach+.122,.093);
   }
  }
  if(x===0&&!full&&!wide){
   for(let i=0;i<8;i++)globe(cap,.09*Math.cos(i*pi/4),9.51+.09*Math.sin(i*pi/4),z+reach+.248,.049);
   globe(shade,0,9.51,z+reach+.26,.064);
  }
 }
 function roof(width,depth,y,rise){
  const span=Math.hypot(depth/2,rise),angle=Math.atan2(rise,depth/2);
  for(const s of pairs){
   box(copper,0,y+rise/2,s*depth*.25,width,.152,span+.25).rotation.x=s*angle;
   const count=Math.floor(width/.63);
   for(let j=0;j<count;j++)box(patina,(j+.5-count/2)*width/count,y+rise/2+.09,s*depth*.25,.036,.068,span+.185).rotation.x=s*angle;
   box(patina,0,y-.034,s*(depth/2+.123),width+.04,.18,.2);
  }
  box(patina,0,y+rise+.085,0,width+.08,.13,.21);
 }
 // Memorial Room and its two long elevations.
 clayWall(0,5.955,.22,19.64,11.91,9.2);
 box(base,0,.634,.22,19.68,1.268,9.29);
 side(0,.22,0,()=>roof(19.74,9.36,11.94,2.28));
 for(const s of pairs)side(0,s>0?front:rear,s>0?0:pi,()=>{
  for(const y of [1.45,4.59,8.77,11.79])trim(0,y,.052,19.66,.174,.175);
  for(let j=-2;j<=2;j++)sash(3.325*j,10.038,0,1.3,1.45);
  for(const j of [-2,-1,1,2])sash(j*3.325,1.762,0,1.44,2.142);
  for(const x of [-6.65,0,6.65])bay(x,0);
  if(s>0)entrance(0,0,true);
  else{
   entrance(0,0,false,.09);
   box(shade,0,.048,.381,2.72,.096,.825);
   trim(0,3.09,.258,2.66,.53,.202);
  }
  for(const b of pairs){
   col(patina,b*9.45,6.03,.245,.066,11.99);
   box(patina,b*9.45,11.59,.238,.288,.432,.274);
   put(new T.CylinderGeometry(.207,.093,.286,8),patina,b*9.45,10.879,.244);
   col(copper,b*9.45,11.06,.244,.228,.086);
   for(const y of [2.16,4.62,8.78])col(copper,b*9.45,y,.244,.093,.057);
   for(let i=0;i<11;i++){
     const x=b*(i+.5)*.87;
     box(shade,x,11.72,.132,.128,.151,.331);
     box(stone,x,11.79,.154,.189,.103,.371);
   }
  }
 });

 // Four-storey stair towers. Modern stair and elevator blocks behind them
 // are offset from one another to match the contemporary surveyed outline.
 for(const s of pairs){
  const axis=12.35*s,far=s<0?-10.63:-11.67;
  clayWall(axis,7.42,-.62,5.4,14.84,10.68);
  box(base,axis,.65,-.62,5.48,1.3,10.768);
  for(const y of [1.43,11.12,12.06,13.67,14.83])trim(axis,y,-.62,5.48,10.76,y===14.83?.14:.183);
  // A shallow parapet encloses the exposed flat roof.
  box(shale,axis,14.984,-.62,5.033,.06,10.312);
  for(const sign of pairs){
   box(base,axis+sign*2.603,15.024,-.62,.218,.198,10.72);
   box(cap,axis+sign*2.603,15.133,-.62,.243,.045,10.76);
   box(base,axis,15.022,-.62+sign*5.233,5.025,.191,.234);
   box(cap,axis,15.133,-.62+sign*5.233,5.034,.045,.264);
  }
  side(axis,4.72,0,()=>{
   entrance(0,0);
   // The upper landing is one short glazed band. The lower opening spans
   // two flights, separated by three blank stone panels.
   sash(0,5.086,0,2.13,2.922,3,true);
   sash(0,9.268,0,2.13,1.756,3);
   box(stone,0,8.673,.097,2.313,1.213,.19);
   for(const x of [-.71,0,.71]){
    box(shade,x,8.663,.194,.622,1.098,.04);
    box(0xc5b59c,x,8.663,.214,.526,1.009,.045);
   }
   sash(0,12.182,0,2.757,1.335,4);
   box(stone,0,14.86,.119,.153,.317,.181);
   box(shade,0,14.701,.244,.21,.096,.368);
  });
  side(axis+s*2.7,-.62,s*pi/2,()=>{
   for(const x of [-3.35,0,3.35])sash(x,11.956,0,1.72,1.547);
  });
  side(axis-s*2.7,-.62,-s*pi/2,()=>sash(4.14,12.324,0,1.2,1.284));
  const extX=s*11.82,depth=-5.72-far;
  clayWall(extX,5.829,far+depth/2,5.835,11.658,depth);
  box(base,extX,.66,far+depth/2,5.944,1.32,depth+.098);
  trim(extX,11.426,far+depth/2,5.989,depth+.175,.772);
  side(extX,far,pi,()=>{
   sash(0,1.62,0,2.46,8.866,3,true);
   for(let i=-1;i<=1;i++)box(iron,i*.817,6,.148,.074,8.745,.032);
  });
  // Short cross-wings, each with two stepped gables and full height bays.
  const wx=s*20.075,ww=10.214,center=.36;
  clayWall(wx,4.663,center,ww,9.326,18.704);
  box(base,wx,.644,center,ww+.083,1.288,18.764);
  for(const y of [1.45,8.89])trim(wx,y,center,ww+.149,18.879,.19);
  side(wx,center,pi/2,()=>roof(18.47,10.418,9.31,2.395));
  side(wx+s*ww/2,center,s*pi/2,()=>{
   for(const x of [-7.37,-4.24,4.24,7.37]){
    sash(x,1.782,0,2.129,2.147,3,true);
    sash(x,5.33,0,2.129,3.061,3,true);
    plate(simple,x,.621,.129,1.857,.886);
   }
   // Side stoops face the two garden paths. Both doors have an oriel,
   // whereas the end gables carry low bays on continuous masonry.
   bay(0,0,4,'end');
   entrance(0,0,false,1.048);
   box(base,0,.51,.393,3.257,1.02,.809);
   box(cap,0,1.013,.391,3.305,.082,.81);
   stairs(2.85,1.04,.79,1.562,6,true);
   for(const sign of pairs){
    const x=sign*8.774;
    col(patina,x,4.67,.174,.067,9.33);
    put(new T.CylinderGeometry(.194,.072,.279,8),patina,x,8.835,.177);
    col(copper,x,9.018,.174,.204,.099);
    clayWall(sign*1.619,.879,.43,.43,1.758,.818);
    trim(sign*1.619,1.773,.432,.505,.863,.112);
    globe(stone,sign*1.619,2.021,.424,.186);
    box(stone,sign*1.619,1.247,1.572,.452,.16,1.896).rotation.x=.588;
    for(let j=0;j<5;j++){
     const h=1.585-j*.207;
     clayWall(sign*1.619,h/2,.978+j*.314,.412,h,.323);
    }
   }
  });
  side(wx-s*ww/2,center,-s*pi/2,()=>{
   for(const x of [-6.94,6.94]){
    sash(x,1.79,0,2.762,2.18,3,true);
    sash(x,5.33,0,2.762,3.076,3,true);
   }
  });
  for(const end of pairs)side(wx,center+end*9.352,end<0?pi:0,()=>{
   const hw=ww/2;
   const points=[[-hw,9.24],[-hw,9.7],[-4.38,9.7],[-4.38,10.27],[-3.45,10.27],[0,12.18],[3.45,10.27],[4.38,10.27],[4.38,9.7],[hw,9.7],[hw,9.24]];
   const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
   const block=faceShape(shape,red,0,0,-.37,.43);
   const uv=block.geometry.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);
   for(let i=2;i<points.length-1;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    box(cap,(x+u)/2,(y+v)/2+.049,-.16,Math.hypot(u-x,v-y)+.061,.131,.553).rotation.z=Math.atan2(v-y,u-x);
   }
   bay(0,0,5,'wing');
   for(let i=-2;i<=2;i++)plate(simple,i*.677,.614,.798,.584,.981);
   trim(0,1.143,.794,3.569,.149,.097);
   box(iron,0,10.53,.076,.082,.52,.045);
   for(const p of pairs)box(stone,p*2.26,9.77,.068,.272,.198,.346);
  });
 }
 // Slate terrace, central twenty-foot stairs and limestone-capped cheeks.
 const {edge,top,run,steps,land,width,x:wing,ramp,rampWidth,sideWidth,parapets}=alumniApproach;
 const end=edge+land,start=wing+width/2;
 box(shale,0,.494,7.00,30.14,.988,4.66);
 box(0xab9d8c,0,.992,7.027,30.17,.062,4.63);
 for(let i=-14;i<=14;i++)box(0x877d6d,i,1.026,7.016,.014,.007,4.54);
 for(let j=0;j<4;j++)box(0x877d6d,0,1.026,5.337+j*1.085,30.08,.008,.018);
 side(0,edge,0,()=>stairs(6.1,deck,0,run,steps,true));
 // A long, gently sloping return along the right wing. The two handrails
 // follow its surface, leaving the entrance from the landing unobstructed.
 const wedge=new T.Shape();
 wedge.moveTo(0,0);wedge.lineTo(0,top);wedge.lineTo(ramp,0);wedge.closePath();
 faceShape(wedge,shade,start,0,end-rampWidth,rampWidth);
 const span=Math.hypot(ramp,top),pitch=-Math.atan2(top,ramp);
 for(const z of [end-rampWidth,end]){
  for(const y of [.04,.55,.9]){
   const curb=y<.1;
   box(curb?stone:iron,start+ramp/2,top/2+y,z,span,curb?.11:.052,curb?.105:.05).rotation.z=pitch;
  }
  for(let j=0;j<=12;j++)col(iron,start+ramp*j/12,top*(1-j/12)+.45,z,.034,.9);
 }
 for(let j=1;j<12;j++)box(shale,start+ramp*j/12,top*(1-j/12)+.002,end-rampWidth/2,.016,.005,rampWidth-.12).rotation.z=pitch;
 function balusters(u,z){
  const theta=Math.atan2(deck,run);
  box(iron,u,deck*.5+.822,z+run/2,.075,.063,Math.hypot(deck,run)+.18).rotation.x=theta;
  for(let j=0;j<steps;j++)col(iron,u,deck*(1-(j+.5)/steps)+.418,z+run*(j+.5)/steps,.016,.801);
  for(const t of [0,1])globe(iron,u,deck*(1-t)+.823,z+run*t,.067);
 }
 for(const {s,outside,mid,guards,end} of alumniTurns){
  for(const [u,w] of parapets){
   clayWall(s*u,.828,edge,w,1.656,.487);
   trim(s*u,1.687,edge,w+.05,.605,.143);
  }
  const depth=end-edge;
  clayWall(s*wing,.47,edge+depth/2,width,.94,depth);
  box(stone,s*wing,top-.05,edge+depth/2,width,.1,depth);
  for(let j=1;j<Math.ceil(depth);j++)box(shale,s*wing,top+.002,edge+depth*j/Math.ceil(depth),width,.005,.018);
  // The landing turns left or right, instead of repeating the front run.
  side(outside,mid,s*pi/2,()=>{
   stairs(sideWidth,deck,0,run,steps,true);
   for(const t of pairs)balusters(t*(sideWidth/2-.17),0);
  });
  for(const [x0,z0,x1,z1] of guards){
   const n=Math.ceil(Math.hypot(x1-x0,z1-z0));
   for(const y of [.55,.9])box(iron,(x0+x1)/2,top+y,(z0+z1)/2,Math.abs(x1-x0)+.05,.052,Math.abs(z1-z0)+.05);
   for(let j=0;j<=n;j++)col(iron,x0+(x1-x0)*j/n,top+.45,z0+(z1-z0)*j/n,.034,.9);
  }
  const x=s*3.362;
  for(let i=0;i<6;i++){
   const h=1.6-.17*i;
   clayWall(x,h/2,edge+.152+i*.302,.488,h,.321);
  }
  box(stone,x,1.26,edge+.944,.56,.158,2.09).rotation.x=.514;
  for(const [u,v,h] of [[x,edge,1.78],[x,edge+1.798,.785]]){
   box(stone,u,h-.234,v,.614,.466,.631);
   trim(u,h,v,.685,.724,.105);
   globe(cap,u,h+.336,v,.277);
  }
  balusters(s*2.88,edge);
  // Terrace furniture and two octagonal teal parasols.
  const xx=s*6.505,z=7.81;
  col(iron,xx,2.4,z,.035,2.81);
  put(new T.ConeGeometry(1.648,.627,8),0x116359,xx,3.626,z);
  put(new T.ConeGeometry(.816,.37,8),0x11776b,xx,3.826,z);
  put(new T.CylinderGeometry(1.63,1.63,.104,8),0x105958,xx,3.261,z);
  globe(iron,xx,4.019,z,.055);
  for(let i=0;i<8;i++){
   const a=(i+.5)*pi/4;
   side(xx+Math.sin(a)*1.513,z+Math.cos(a)*1.513,a,()=>{
     box(i%2?0x12665c:0x175c52,0,3.246,0,1.245,.151,.043);
     box(0x98b6a0,0,3.178,.022,1.247,.023,.046);
   });
  }
  col(iron,xx,1.76,z,.747,.069);
  // Seat two on each end. A clear aisle follows the wall between
  // both side landings and the main portal.
  for(const a of [pi/2,-pi/2])for(const along of [-.39,.39]){
   side(xx+Math.sin(a)*1.005,z+along,a,()=>{
    col(iron,0,1.465,0,.297,.049);
    for(let j=0;j<5;j++)box(iron,0,1.514+j*.093,.227,.476,.024,.027);
    for(const t of pairs)box(iron,t*.24,1.68,.051,.028,.038,.414);
    for(let i=-1;i<=1;i++)box(iron,i*.168,1.702,.234,.031,.457,.031);
    box(iron,0,1.943,.234,.477,.063,.039);
    for(const p of pairs)for(const q of pairs)box(iron,.17*p,1.228,.19*q,.04,.458,.037);
   });
  }
 }
 // The lawn-side sign is mounted on the right-hand brick retaining wall.
 // https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/151/2010/07/05153440/Student-Centers-Event-Spaces.pdf#page=6
 const wayfinding=surface('alumni-lawn-sign',512,218,(g,w,h)=>{
  g.fillStyle='#782b31';g.fillRect(0,0,w,h);
  g.font='bold 80px Georgia, serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#fff6e7';g.fillText('Alumni Hall',w*.5,h*.51,w-58);
  g.fillStyle='#c6a58c';for(const v of [.2,.8])g.fillRect(29,h*v,w-58,2);
 });
 const plaque=alumniApproach.plaque;
 box(iron,plaque.x,plaque.y,edge+.256,plaque.width+.045,plaque.height+.045,.057);
 plate(wayfinding,plaque.x,plaque.y,edge+.29,plaque.width,plaque.height);
}
