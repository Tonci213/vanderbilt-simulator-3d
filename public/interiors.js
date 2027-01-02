import {encloseExamRoom} from './interiorLayout.js';
import * as T from './three.module.min.js';
import {buildRecRoom,recBounds,welcomeRec} from './recInterior.js';
import {furnishDorm} from './dormActivity.js';
import {buildDorm} from './dormRooms.js';
import {floors,upperFloor} from './floorCatalog.js';
import {localClimate} from './climate.js';

// Original, compressed game spaces. Each evokes a public room or its approach.
// Large Rec Center spaces have independent footprints. Sizes are illustrative.
// https://www.library.vanderbilt.edu/about/quiet-study/
// https://www.library.vanderbilt.edu/peabody/floorplans/
// https://newsonline.library.vanderbilt.edu/2023/08/peabody-library-unveils-renovated-fireside-reading-room/
// https://www.vanderbilt.edu/studentcenters/wp-content/uploads/sites/151/EAV-Event-Spaces.pdf
// https://www.greshamsmith.com/projects/vanderbilt-university-rand-hall-sarratt-student-center-master-plan-and-renovation/
// https://www.gilmc.com/Projects/Jean%26AlexanderHeardCentralLibrary
// https://news.vanderbilt.edu/2010/12/06/of-time-and-the-clock-tower/
// program, architectural character, upholstery, local room name
const rooms = {
  zerfoss:['health','modern',0x427c79,'Student health reception|Resepsionis klinik mahasiswa|Recepción de salud estudiantil'],
  'ed-reception':['health','modern',0x477783,'Emergency reception|Penerimaan IGD|Recepción de urgencias'],
  peabodylib:['cafe','peabody',0x386876,'Iris Café · Stack 3|Kafe Iris · Rak tingkat 3|Café Iris · Estanterías 3'],
  library:['books','oak',0x744050,'Library lobby|Lobi perpustakaan|Vestíbulo de la biblioteca'],
  alumni:['hearth','gothic',0x803f31,'Café and lounge|Kafe dan lounge|Café y salón'],
  rand:['dine','glass',0x5f8450,'Rand Dining Center|Ruang makan Rand|Comedor Rand'],
  admissions:['welcome','victorian',0x2b5557,'Admissions lobby|Lobi penerimaan mahasiswa|Vestíbulo de admisiones'],
  kirkland:['welcome','classic',0x314965,'Main lobby|Lobi utama|Vestíbulo principal'],
  wyatt:['rotunda','marble',0x2e6270,'Wyatt Rotunda|Rotunda Wyatt|Rotonda Wyatt'],
  zeppos:['hearth','timber',0x35504f,'Great Room|Balai utama|Gran salón'],
  stadium:['stands','sport',0x393834,'Football concourse|Koridor stadion|Pasillo del estadio'],
  rec:['climb','sport',0x467ca1,'Lobby · Climbing wall|Lobi · Dinding panjat|Vestíbulo · Rocódromo'],
  commons:['hearth','modern',0x445878,'Fireside Lounge|Lounge perapian|Salón de la chimenea'],
  benton:['chapel','timber',0x8d2d39,'Chapel nave|Ruang utama kapel|Nave de la capilla'],
  buttrick:['class','classic',0x47706e,'Seminar room · 344|Ruang seminar · 344|Aula de seminarios · 344'],
  furman:['class','oak',0x7f3938,'Center for Languages · 001|Pusat bahasa · 001|Centro de idiomas · 001'],
  wilson:['lab','modern',0x4c7087,'Psychology classroom|Kelas psikologi|Aula de psicología'],
  neely:['stage','black',0x8c3d4a,'Theatre|Teater|Teatro'],
  law:['books','classic',0x284c57,'Law library lobby|Lobi perpustakaan hukum|Vestíbulo de la biblioteca de derecho'],
  owen:['cafe','glass',0x466374,'Management Hall café|Kafe Management Hall|Café de Management Hall'],
  ingram:['hearth','timber',0x6d394b,'Great Room|Balai utama|Gran salón'],
  slc:['welcome','modern',0x3f5879,'Commodore Ballroom foyer|Lobi Commodore Ballroom|Vestíbulo del Commodore Ballroom'],
  memorial:['court','sport',0x2e2b2d,'Basketball court|Lapangan basket|Cancha de baloncesto'],
  hawkins:['stands','sport',0x365944,'Baseball concourse|Koridor lapangan bisbol|Pasillo del campo de béisbol'],
  blair:['stage','oak',0x894343,'Ingram Hall|Ingram Hall|Ingram Hall'],
  magnolia:['welcome','modern',0x526d95,'Welcome area|Ruang penerima tamu|Recepción'],
  peabodyadmin:['welcome','peabody',0x3c5857,'Academic Services · 215|Layanan akademik · 215|Servicios académicos · 215'],
  mayborn:['welcome','marble',0x475d76,'Entrance hall|Aula masuk|Vestíbulo'],
  cohen:['gallery','marble',0x4b746e,'Vanderbilt Museum of Art|Museum Seni Vanderbilt|Museo de Arte Vanderbilt'],
  murray:['lounge','modern',0x526b74,'House lounge|Ruang bersama asrama|Sala común'],
  hank:['lounge','modern',0x6e5375,'House lounge|Ruang bersama asrama|Sala común'],
  feather:['lab','glass',0x31637b,'Design Studio · 131A|Studio desain · 131A|Estudio de diseño · 131A'],
  stevenson:['books','modern',0x36647f,'Science library entrance|Pintu perpustakaan sains|Entrada de la biblioteca de ciencias'],
  rothschild:['stage','black',0x514e5a,'Black Box Theater|Teater Black Box|Teatro Black Box'],
  carmichael:['hearth','gothic',0x36556b,'Great Room|Balai utama|Gran salón'],
  kissam:['dine','oak',0x995640,'Kissam Kitchen|Dapur Kissam|Cocina Kissam'],
  bcc:['gallery','oak',0x953f31,'Cultural gallery|Galeri budaya|Galería cultural'],
  divinity:['chapel','oak',0x775343,'Chapel|Kapel|Capilla'],
  wellness:['lounge','classic',0x477764,'Wellbeing lounge|Ruang rehat|Sala de bienestar'],
  curb:['class','modern',0x426984,'Writing Studio · 130|Studio menulis · 130|Taller de escritura · 130'],
  studio:['gallery','glass',0x5b6571,'Space 204|Space 204|Space 204'],
  benson:['class','peabody',0x446457,'Seminar room|Ruang seminar|Aula de seminarios'],
  bookstore:['books','modern',0x393739,'Bookshop|Toko buku|Librería'],
  science:['lab','glass',0x346777,'Cleanroom viewing area|Area pengamatan ruang bersih|Mirador de la sala limpia'],
  westrow:['lounge','classic',0x743749,'Common room|Ruang bersama|Sala común']
};
export const roomLabels=Object.fromEntries(Object.entries(rooms).map(([k,v])=>[k,v[3].split('|')]));
const {PI,sin,cos,abs,max}=Math;
const tau=PI*2, half=PI/2, sides=[-1,1];
const gold=0xc49a56, ivory=0xf7eddb, white=0xfffcf1, ink=0x23313b, iron=0x333537, brass=0x96713b;
const palettes={
  // plaster, panelling, millwork, furniture, flooring, ceiling height
  peabody:  [0xf2ebdb,0xc29a74,0xf1e5cf,0xb98055,0xc8b9a4,5.8],
  oak:      [0xf3e7cb,0xad6d43,0x79472e,0xc08650,0xd6ac76,5.4],
  glass:    [0xf2f0e9,0xc59c71,0x405259,0xd2a46e,0xd3cfc3,6.2],
  modern:   [0xf2e9dc,0xd1a978,0x74543c,0xb68358,0xb9b4a7,4.8],
  classic:  [0xf2e2ca,0xc9b395,0x784933,0xa36b45,0xd8bc96,5.6],
  gothic:   [0xf3e3c4,0x995331,0x693b29,0xa2613d,0xd6a068,7.4],
  timber:   [0xeee0c4,0x905533,0x603825,0xa26a42,0xc28e5c,8.3],
  victorian:[0xf0ddc0,0x915436,0x693d2c,0xbc784a,0xd3a372,7.5],
  marble:   [0xf6eacf,0xe1d5be,0xfbf2dd,0xa37048,0xe7d9be,7],
  sport:    [0xcccac3,0x989795,0x3c4246,0xb48c62,0xbfbdb4,8],
  black:    [0x34333c,0x27262c,0x161921,0x804c3c,0x42444b,7.5]
};
export function createInterior(id,name,climate=localClimate(),level=null){
  const hasDorm=['murray','hank','ingram','carmichael','zeppos','rothschild'].includes(id);
  const dormKey=hasDorm&&typeof level==='string'&&level.startsWith(id+'-')?level:null;
  const upper=floors[id]?.find(item=>item.key===level);
  const bounds=id==='rec'?recBounds(upper?.kind):null;
  const lift=hasDorm||!!floors[id];
  const [program,style,accent]=rooms[id] || rooms.kirkland;
  const [plaster,panel,trim,wood,ground,H]=palettes[style];
  let seed=Array.from(id).reduce((s,c)=>s*31+c.charCodeAt(0)|0,17);
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const is=(...names)=>names.includes(id);
  const modern=['glass','modern','sport','black'].includes(style), lofty=['gothic','timber','victorian'].includes(style);
  const dark=style==='black', night=climate?.period==='night', dusk=climate?.period==='sunset';
  const cafe=id==='peabodylib', timber=style==='timber';
  const scene=new T.Scene(), objects=[], owned=new Set(), batches=new Map(), pose=new T.Object3D();
  scene.name='Interior · '+id;
  scene.background=new T.Color(dark?0x24222a:plaster);
  const keep=o=>(owned.add(o),o);
  const diffuse=keep(new T.MeshLambertMaterial()),lit=keep(new T.MeshBasicMaterial());
  const cube=keep(new T.BoxGeometry()),tube=keep(new T.CylinderGeometry(1,1,1,18));
  const flat=keep(new T.PlaneGeometry()),orb=keep(new T.SphereGeometry(1,12,8));
  const spout=keep(new T.CylinderGeometry(.75,1,1,18));
  const band=keep(new T.TorusGeometry(1,.034,7,40));
  let atEntrance=false,deck=0;
  const exitMeshes=[];
  function put(geo,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const key=geo.id+'_'+mat.id+(atEntrance?'_exit':'');
    if(!batches.has(key))batches.set(key,{geo,mat,items:[],exit:atEntrance});
    pose.position.set(x,y-deck,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();
    batches.get(key).items.push([pose.matrix.clone(),color]);
  }
  function box(x,y,z,w,h,d,c,ry=0,rz=0,rx=0,mat=diffuse){put(cube,mat,c,x,y,z,w,h,d,rx,ry,rz)}
  function cyl(x,y,z,r,h,c,geo=tube,mat=diffuse){put(geo,mat,c,x,y,z,r,h,r)}
  function ball(x,y,z,rx,ry,rz,c,rot=0,mat=diffuse){put(orb,mat,c,x,y,z,rx,ry,rz,0,0,rot)}
  function ring(x,y,z,r,c,vertical=false){put(band,diffuse,c,x,y,z,r,r,r,vertical?0:half)}
  function sheet(x,y,z,w,h,mat,theta=0,lay=false){put(flat,mat,0xffffff,x,y,z,w,h,1,lay?-half:0,theta)}
  function texture(w,h,paint,glow=false,translucent=false){
    if(typeof document==='undefined')return glow?lit:diffuse;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const map=keep(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const Material=glow?T.MeshBasicMaterial:T.MeshLambertMaterial;
    return keep(new Material({map,transparent:translucent,depthWrite:!translucent}));
  }
  const css=n=>'#'+n.toString(16).padStart(6,'0');
  function plaque(x,y,z,w,h,text,bg=0x23323b,reverse=false){
    const ratio=w/h;
    const paint=texture(1024,max(80,Math.round(1024/ratio)),(ctx,W,L)=>{
      ctx.fillStyle=css(bg);ctx.fillRect(0,0,W,L);ctx.strokeStyle='#d2ae71';ctx.lineWidth=3;
      ctx.strokeRect(8,8,W-16,L-16);ctx.fillStyle='#fff4d8';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='600 '+Math.floor(.52*L)+'px '+(modern?'Arial, sans-serif':'Georgia, serif');
      ctx.fillText(text,W/2,L*.54,W*.91);
    },true);
    box(x,y,z,w+.06,h+.06,.08,gold);
    sheet(x,y,z+(reverse?-.043:.043),w,h,paint,reverse?PI:0)
  }
  const ao=texture(128,128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#25160979');g.addColorStop(.47,'#2317094d');g.addColorStop(1,'#25160900');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  },true,true);
  function shadow(x,z,w,d){sheet(x,.024,z,w,d,ao,0,true)}
  // The lower court fixtures remain visible from the upper track but never obstruct runners.
  function block(x,z,w,d){if(!deck)objects.push([x,z,w*.5,d*.5])}
  function solid(x,z,w,d){block(x,z,w,d);shadow(x,z,w*1.3+.36,d*1.3+.36)}
  function clear(x,z,r=.34){
    if(bounds){
      if(abs(x)+r>bounds.half-.3||z-r<bounds.back+.24||z+r>bounds.front)return false
    }else if(abs(x)+r>8.64||abs(z)+r>11.72)return false;
    for(const [cx,cz,dx,dz] of objects)if(abs(cx-x)<dx+r&&abs(cz-z)<dz+r)return false;
    return true
  }
  const hemi=new T.HemisphereLight(dark?0xffdfce:0xfff8ec,0xffdfc8,dark?1.6:night?1.95:2.17);
  const key=new T.DirectionalLight(dusk?0xffd1a4:night?0xffe3c8:0xfff8ed,dark?.68:1.55);
  key.position.set(-7,9,-1);
  const fill=new T.DirectionalLight(0xdbeeff,dark?.48:.82);fill.position.set(5,3,7);
  const pool=new T.PointLight(0xffdfb0,dark?38:22,12,1.8);
  pool.position.set(.2,3.8,-5.9);scene.add(hemi,key,fill,pool);
  // Paint plank joints and fibers once on entry rather than drawing thousands
  // of separate floor meshes. Window trees and shadows use the campus season.
  const boards=(!modern&&style!=='marble'&&!cafe)||id==='memorial';
  const floor=texture(768,1024,(g,w,h)=>{
    const color=id==='memorial'?0xd9ae78:ground;
    g.fillStyle=css(color);g.fillRect(0,0,w,h);
    const a=boards?13:32,b=boards?107:32;
    for(let x=0;x<w;x+=a)for(let y=boards?-rand()*b:0;y<h;y+=b){
      g.fillStyle=rand()<.49?'#502912':'#fff9eb';g.globalAlpha=.035+rand()*.092;g.fillRect(x,y,a,b);
      g.strokeStyle='#352219';g.lineWidth=.7;g.globalAlpha=.25;g.strokeRect(x,y,a,b);
      if(boards)for(let j=0;j<7;j++){
        g.globalAlpha=rand()*.14;g.fillRect(x+rand()*a,y+rand()*b,.6,rand()*42)
      }
    }
    g.globalAlpha=.4;
    for(const [x,y,dx,dy] of [[0,0,48,0],[w,0,-48,0],[0,h,0,-48],[0,0,0,48]]){
      const grad=g.createLinearGradient(x,y,x+dx,y+dy);
      grad.addColorStop(0,'#2d1305');grad.addColorStop(1,'#2d130500');g.fillStyle=grad;g.fillRect(0,0,w,h)
    }
  });
  // The old full rectangle extended 60 cm through the open exit,
  // obscuring a descending walker. Terminate the central strip at
  // the sill, and keep the floor under the wall on either side.
  if(!bounds){
    sheet(0,0,-.30,18.6,24,floor,0,true);
    for(const side of [-1,1])sheet(5.5*side,0,12,7.6,.6,floor,0,true);
    box(0,H+.13,0,18.5,.26,24.2,modern?dark?iron:white:ivory);
  }
  function carpet(x,z,w,d){
    const pattern=texture(256,512,(g,W,L)=>{
      g.fillStyle=css(accent);g.fillRect(0,0,W,L);
      g.strokeStyle='#d4af73';
      for(const n of [4,10,24,27]){
        g.lineWidth=n===4?4:1.6;g.strokeRect(n,n,W-2*n,L-2*n)
      }
      if(modern)return;
      for(let i=0;i<15;i++)for(let j=0;j<31;j++){
        if(i>0&&i<14&&j>0&&j<30&&(i+j)%3)continue;
        g.save();g.translate(16+16*i,16+16*j);g.rotate(PI/4);
        g.globalAlpha=i===0||i===14||j===0||j===30?.85:.2;g.strokeRect(-3,-3,6,6);g.restore()
      }
    });
    sheet(x,.012,z,w,d,pattern,0,true)
  }
  if(!dormKey&&(['hearth','books','lounge','welcome','chapel'].includes(program)||cafe))carpet(0,.8,3.45,17.6);
  const leaded=id==='benton';
  const view=texture(512,768,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,night?'#12274a':dusk?'#93a9c2':'#94cff3');
    sky.addColorStop(.52,night?'#435479':dusk?'#ffd5a3':'#fffcf1');
    sky.addColorStop(1,night?'#253344':'#f1eac7');g.fillStyle=sky;g.fillRect(0,0,w,h);
    if(leaded){
      for(let j=0;j<24;j++)for(let i=0;i<16;i++){
        g.fillStyle=pick(['#81bbda','#eec072','#7c93ce','#db7677','#3983a4','#7b6097']);
        g.fillRect(i*32,j*32,30,30)
      }
      return
    }
    g.fillStyle=night?'#1f2c3e':'#dab49a';g.fillRect(0,382,w,290);
    for(let i=0;i<7;i++)for(let j=0;j<3;j++){
      g.fillStyle=night?(rand()>.44?'#ffd480':'#243652'):'#91a4ac';g.fillRect(14+i*75,400+j*92,34,60)
    }
    g.fillStyle=night?'#2d4040':climate?.weather==='snow'?'#eff9fc':'#b5c88f';g.fillRect(0,658,w,110);
    const foliage=night?['#172d33','#273940','#152734']:climate?.season==='fall'?['#d68c3d','#d1a752','#a96639']:climate?.season==='winter'?['#748574','#887f62','#abb79a']:['#7eac61','#9dbf73','#55835c'];
    for(const x of [20,455,245]){
      g.strokeStyle=night?'#212e35':'#766349';g.lineWidth=x===245?14:22;
      g.beginPath();g.moveTo(x,674);g.lineTo(x,468);g.lineTo(x+100,315);g.moveTo(x,500);g.lineTo(x-105,370);g.stroke();
      for(let j=0;j<157;j++){
        g.fillStyle=pick(foliage);g.globalAlpha=.5+rand()*.4;
        g.beginPath();g.arc(x+(rand()-.5)*275,360+(rand()-.5)*220,rand()*42+4,0,tau);g.fill()
      }
    }
    g.fillStyle=night?'#d9deef':'#fff9ee';g.globalAlpha=night?.09:.33;g.fillRect(0,0,w,h)
  },true);
  function pane(x,z,theta,w,base,top){
    const h=top-base,y=.5*(top+base),color=modern?trim:lofty?0x71422d:ivory;
    box(x,y,z,w+.24,h+.24,.12,color,theta);
    const sx=sin(theta),sz=cos(theta);
    sheet(x+.066*sx,y,z+.066*sz,w,h,view,theta);
    for(let i=-1;i<=1;i++){
      const off=i*w/4;
      box(x+off*sz+.088*sx,y,z-off*sx+.088*sz,i?.03:.066,h,.055,color,theta)
    }
    const rows=modern?3:5;
    for(let i=1;i<rows;i++)box(x+sx*.087,base+i*h/rows,z+sz*.087,w,i===2?.075:.04,.06,color,theta);
    box(x,base-.092,z,w+.39,.1,.35,modern?ivory:color,theta)
  }
  function pillar(x,z,h=H){
    const col=style==='marble'||style==='classic'||style==='peabody'?ivory:trim;
    if(!modern&&!lofty)cyl(x,h/2,z,.215,h,col);
    else box(x,h/2,z,.39,h,.4,col);
    for(const y of [.21,h-.18]){
      box(x,y,z,.56,.32,.56,col);
      box(x,y+(y>1?-.17:.17),z,.61,.057,.61,col)
    }
    solid(x,z,.56,.56)
  }
  function arch(x,y,z,r,c){
    for(let i=0;i<20;i++){
      const a=(i+.5)*PI/20;
      box(x+r*cos(a),y+r*sin(a),z,r*.16,.155,.26,c,0,a+half)
    }
  }
  const back=-11.87,high=lofty?2.76:style==='oak'?1.83:1.03;
  if(!bounds)for(const s of sides){
    box(s*9.11,H*.5,0,.22,H,24.2,plaster);atEntrance=s===1;box(0,H*.5,s*12.11,18.25,H,.22,plaster);atEntrance=false;
    box(s*8.955,high/2,0,.09,high,24,panel);
    atEntrance=s===1;box(0,high/2,s*11.955,18,high,.09,panel);atEntrance=false;
    for(const [height,y,col] of [[.17,.085,trim],[.09,high,trim],[.16,H-.18,trim],[.08,H-.065,modern?iron:ivory]]){
      box(s*8.885,y,0,.15,height,24,col);atEntrance=s===1;box(0,y,s*11.885,18,height,.15,col);atEntrance=false;
    }
    if(!modern)for(let i=-8;i<=8;i++){
      box(s*8.893,high/2,i*1.37,.053,high,.08,trim);atEntrance=s===1;box(i*1.035,high/2,s*11.893,.08,high,.053,trim);atEntrance=false
    }
    for(let i=-2;i<=2;i++){
      const z=4.65*i;
      if(!dark&&!(program==='stage'&&i===-2)&&!(id==='alumni'&&i===0)){
        pane(s*8.789,z,-s*half,modern?3.62:lofty?2.74:2.35,modern?.48:1.03,H-.68);
        if(!night&&!leaded&&s<0){
          const sun=textureSunlight();
          sheet(-5.90,.019,z+1,5.35,2.38,sun,-.24,true)
        }
      }
    }
    for(let i=-2;i<=1;i++){
      const z=(i+.5)*4.65;
      box(s*8.79,H/2,z,.29,H,.33,trim);
      if(!dark){
        box(s*8.596,2.54,z,.14,.72,.19,brass);
        cyl(s*8.48,2.69,z,.13,.47,0xffe4a3,tube,lit)
      }
    }
    if(!dark){
      pane(s*5.82,11.18,PI,lift&&s<0?2.39:3.36,1.09,H-.75);
      if(!['stage','climb','stands','court'].includes(program)&&!cafe)pane(s*5.72,-11.797,0,3.22,1.09,H-.85)
    }
    for(const z of [-7,-2.32,2.32,7]){
      if(timber){
        box(s*6.33,H-1.16,z,5.4,.26,.28,trim,0,-s*.33);
        box(s*7.84,H-1.84,z,3.48,.24,.26,trim,0,-s*.76)
      }
    }
  }
  function textureSunlight(){
    return textureSunlight.m ||= texture(256,128,(g)=>{
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
        g.fillStyle=dusk?'#ffd49d56':'#fff2c64a';g.fillRect(i*51,j*32,47,30)
      }
    },true,true)
  }
  if(!bounds)for(let i=-2;i<=2;i++){
    box(i*3.46,H-.076,0,.18,.17,24,modern?plaster:trim)
  }
  if(!bounds)for(let i=-2;i<=2;i++)box(0,H-.12,4.65*i+2.3,18,.22,.23,modern?plaster:trim);
  function chandelier(x,z,y,r){
    cyl(x,(H+y)/2,z,.035,H-y,iron);
    ring(x,y,z,r,iron);
    for(let i=0;i<8;i++){
      const a=i*tau/8,X=x+cos(a)*r,Z=z+sin(a)*r;
      cyl(X,y+.04,Z,.096,.17,brass);
      cyl(X,y+.286,Z,.122,.365,0xffedbf,tube,lit);
      if(i%2===0)box((X+x)/2,y,(Z+z)/2,r,.06,.065,iron,-a)
    }
  }
  if(lofty||style==='marble'||id==='library'){
    for(const z of [-6.6,0,6.6])chandelier(0,z,H-2.04,id==='wyatt'?1.53:.94)
  }else if(!bounds){
    for(const x of [-5,0,5])for(const z of [-9,-4.5,0,4.5,9]){
      box(x,H-.29,z,2,.123,.49,trim);
      box(x,H-.36,z,1.9,.04,.414,dark?0xf8bc75:0xfff5dc,0,0,0,lit)
    }
  }
  atEntrance=true;
  // Keep the exit readable from deep inside the hall.
  for(const s of sides){
    box(s*.742,1.48,11.773,1.45,2.96,.17,trim);
    pane(s*.742,11.651,PI,1.09,.74,2.74);
    box(s*.182,1.25,11.47,.045,.47,.075,gold);
    box(s*1.61,1.53,11.76,.21,3.06,.37,trim)
  }
  box(0,3.07,11.74,3.57,.18,.38,trim);
  plaque(0,3.45,11.65,1.24,.44,level?'LIFT':'EXIT',level?0x283847:0x1c664e,true);
  atEntrance=false;
  if(lift){
    const a=-3.12;
    solid(a,11.428,2.66,1.12);
    box(a,1.56,11.099,2.46,3.12,.29,0x243241);
    for(const s of sides){
      box(a+s*.507,1.42,10.935,.986,2.84,.06,s>0?0x808e96:0x98a5af);
      box(a+s*1.09,1.48,10.875,.078,2.96,.094,0xcead6e);
      box(a+s*.427,1.44,10.890,.037,2.78,.012,0x9daeb5);
      box(a+s*.51,2.756,10.875,.926,.026,.016,0xffe8b7,0,0,0,lit)
    }
    box(a,3.06,10.935,2.35,.28,.19,ink);
    box(a-1.27,1.22,10.925,.17,.49,.1,ink);
    for(const y of [1.28,1.14])ball(a-1.27,y,10.845,.046,.046,.033,gold,0,lit);
    plaque(a,3.057,10.825,1.32,.286,'▲    LIFT    ▼',ink,true)
  }
  atEntrance=true;
  if(!modern&&H>5.1)arch(0,3.08,11.76,1.54,trim);
  atEntrance=false;
  // Furniture carries its own feet, contact shadow, and collision footprint.
  function palm(x,z,tall=1.6){
    const r=tall*.163;
    cyl(x,r,z,r*.81,r*2,modern?ivory:0xa56345);
    cyl(x,r*2,z,r*.9,.076,modern?white:0xc88157);cyl(x,r*2.04,z,r*.79,.08,0x563f30);
    cyl(x,tall*.51,z,.047,tall*.82,0x574731);
    for(let i=0;i<17;i++){
      const a=i*2.39,y=tall*(.6+rand()*.46);
      put(orb,diffuse,pick([0x316144,0x528057,0x699357,0x397155]),x+.185*tall*cos(a),y,z+.185*tall*sin(a),.052*tall,.19*tall,.043*tall,0,-a,-1.28+rand()*.9);
    }
    solid(x,z,r*2.3,r*2.3)
  }
  function seat(x,z,a,c=accent){
    const X=sin(a),Z=cos(a);
    for(const l of sides)for(const f of sides)
      box(x+.21*(l*Z+f*X),.215,z+.21*(f*Z-l*X),.047,.43,.047,modern?iron:trim,a);
    box(x,.46,z,.56,.116,.53,c,a);
    box(x-X*.238,.715,z-Z*.238,.54,.489,.069,c,a,0,-.09);
    box(x-X*.264,.974,z-Z*.264,.548,.045,.075,modern?iron:wood,a);
    solid(x,z,.565,.565)
  }
  function couch(x,z,face=1,w=2.6){
    const a=face===1?0:PI;
    box(x,.22,z,w,.26,.97,trim);
    box(x,.64,z-.41*face,w,.81,.23,accent);
    for(const s of sides){
      box(x+s*w*.247,.461,z+.094*face,w*.48,.229,.78,accent);
      box(x+s*w*.46,.54,z,.21,.45,.96,accent);
      box(x+s*w*.289,.803,z-.145*face,.47,.457,.18,s<0?ivory:gold,a,s*.18,-.21)
    }
    solid(x,z,w,.98)
  }
  function book(x,y,z,width=.37,rot=0){
    const c=pick([0x294e56,0x2f4963,0x953e3c,0xa47138,0x475944,0x6a3853]);
    box(x,y+.037,z,width,.072,.255,c,rot);
    box(x,y+.038,z,width-.01,.043,.275,ivory,rot)
  }
  function screen(x,y,z,face=1){
    box(x,y+.024,z,.56,.045,.39,0x485061);
    box(x,y+.038,z,.5,.027,.265,iron);
    box(x,y+.21,z-.22*face,.578,.392,.04,0x394252,0,0,-.145*face);
    box(x,y+.21,z-.19*face,.533,.35,.022,0x9bcbd5,0,0,-.145*face,lit);
    for(let i=0;i<4;i++)box(x-.043,y+.29-.036*i,z-(.169+.009-i*.006)*face,.34,.013,.018,white,0,0,0,lit)
  }
  function mug(x,y,z){
    cyl(x,y+.078,z,.063,.156,ivory,spout);
    cyl(x,y+.16,z,.056,.02,iron);cyl(x,y+.18,z,.047,.023,iron)
  }
  function lamp(x,y,z){
    cyl(x,y+.03,z,.15,.057,brass);cyl(x,y+.27,z,.024,.5,brass);
    if(modern){
      cyl(x,y+.56,z,.173,.225,0xffe1a0,spout,lit)
    }else{
      ball(x,y+.52,z,.265,.105,.133,0x308263);
      box(x,y+.463,z,.389,.044,.173,0xffe196,0,0,0,lit)
    }
  }
  function table(x,z,w=2.66,d=1.17,h=.797){
    for(const s of sides)for(const t of sides){
      box(x+s*(w*.5-.124),h*.48,z+t*(d*.5-.128),.093,h*.96,.093,modern?iron:trim)
    }
    box(x,h-.105,z,w-.19,.086,d-.16,trim);box(x,h-.05,z,w,.1,d,wood);
    solid(x,z,w,d)
  }
  function desk(x,z,devices=false,w=2.66){
    table(x,z,w);
    for(const s of sides)for(const t of sides)seat(x+w*.244*s,z+t*.86,t<0?0:PI,modern?accent:wood);
    if(devices){screen(x-.62,.8,z-.13);screen(x+.62,.8,z+.13,-1)}
    else{
      book(x-.6,.8,z,.46,.11);book(x-.58,.873,z,.38,-.13);
      book(x+.63,.8,z+.19,.382,-.23);mug(x+.94,.8,z-.055);
      if(!['lab','class'].includes(program))lamp(x,.8,z)
    }
  }
  function group(x,z){
    cyl(x,.04,z,.41,.06,iron);cyl(x,.386,z,.066,.744,iron);
    cyl(x,.738,z,.797,.1,wood);
    mug(x+.28,.794,z);mug(x-.35,.795,z+.15);
    if(cafe)screen(x-.03,.79,z-.26);
    else book(x,.79,z-.25,.35,.22);
    solid(x,z,1.55,1.55);
    for(const s of sides){
      seat(x+s*1.01,z,s<0?half:-half);seat(x,z+1.01*s,s<0?0:PI)
    }
  }
  function lounge(x,z){
    couch(x,z-1.42);couch(x,z+1.42,-1);
    table(x,z,1.73,.86,.45);mug(x-.47,.46,z+.13);book(x+.255,.454,z,.51,.14)
  }
  const bookColors=[0xb06143,0x445971,0xc99451,0x873c3c,0x466757,0x725171,0xd3b89a,0x405969,0x6b4842];
  function shelf(x,z,w=2.4,rows=5,theta=0){
    const h=.35*rows+.23,X=cos(theta),Z=sin(theta);
    function part(u,y,v,a,b,d,c){box(x+u*X+v*Z,y,z-u*Z+v*X,a,b,d,c,theta)}
    part(0,h/2,-.165,w,h,.064,0x4e3427);
    for(const s of sides)part(s*(w*.5-.048),h/2,0,.096,h,.445,trim);
    for(let k=0;k<=rows;k++){
      const y=.12+k*.35;
      part(0,y,0,w,.055,.432,wood);
      if(k===rows)break;
      let t=-w*.5+.127;
      while(t<w*.5-.232){
        const bw=.062+rand()*.078,bh=.206+rand()*.102;
        part(t+bw/2,y+.03+bh*.5,.018,bw,bh,.299,pick(bookColors));
        if(rand()>.61)part(t+bw/2,y+.06,.17,bw*.78,.018,.012,gold);
        t+=bw+.006
      }
    }
    part(0,h-.057,0,w+.098,.115,.498,wood);
    solid(x,z,abs(w*X)+abs(.49*Z),abs(.49*X)+abs(w*Z))
  }
  function art(x,z,angle,y=2.3,w=2,h=2.6){
    const X=sin(angle),Z=cos(angle);
    box(x,y,z,w+.13,h+.13,.113,modern?iron:gold,angle);
    box(x+X*.066,y,z+Z*.066,w,h,.038,ivory,angle);
    const picture=texture(256,320,(g,W,L)=>{
      const colors=[css(accent),'#e49863','#e6bf67','#1d434b','#415d8c','#ead4b2','#992f25'];
      g.fillStyle=pick(colors);g.fillRect(0,0,W,L);
      if(['gallery','welcome'].includes(program)&&modern||id==='bcc'){
        for(let i=0;i<10;i++){
          g.fillStyle=pick(colors);
          if(i%2)g.fillRect(rand()*W,rand()*L,15+rand()*110,25+rand()*150);
          else{g.beginPath();g.arc(rand()*W,rand()*L,15+rand()*75,0,tau);g.fill()}
        }
      }else{
        g.fillStyle='#f8d5a1';g.fillRect(0,0,W,L);g.fillStyle='#ec9f5a';
        g.beginPath();g.arc(W*(.27+.45*rand()),80,36,0,tau);g.fill();
        for(let j=0;j<6;j++){
          g.fillStyle=pick(colors);g.beginPath();g.moveTo(0,L);
          for(let n=0;n<=16;n++)g.lineTo(n*16,152+j*26-rand()*40);
          g.lineTo(W,L);g.fill()
        }
      }
    });
    sheet(x+X*.088,y,z+Z*.088,w-.163,h-.163,picture,angle)
  }
  function hearth(z,w=3.8){
    const c=modern?0xc6baa8:0xe6d4b3;
    box(0,1.85,z,w,3.7,.78,c);box(0,.846,z+.402,w*.57,1.37,.05,0x292323);
    for(const s of sides){
      box(s*w*.358,.897,z+.51,.34,1.76,.25,ivory);
      box(s*w*.358,.24,z+.53,.47,.45,.282,c);
      box(s*w*.358,1.59,z+.53,.473,.19,.282,c)
    }
    box(0,1.79,z+.458,w,.147,.65,ivory);
    box(0,.099,z+.47,w,.19,1.06,c);
    for(let i=0;i<7;i++){
      const x=(i-3)*.219;
      cyl(x,.33,z+.55,.098,.22,0x543328);
      ball(x,.396,z+.612,.103,.117+rand()*.173,.061,0xffb059,-.26,lit)
    }
    art(0,z+.441,0,2.72,1.36,1.29);solid(0,z+.12,w,1.75)
  }
  function counter(x,z){
    box(x,.527,z,3.874,1.05,1.207,panel);box(x,1.082,z,4.08,.099,1.304,ivory);
    box(x,.58,z+.62,3.82,.637,.05,accent);
    for(let i=-8;i<=8;i++)box(x+i*.22,.58,z+.666,.026,.621,.036,gold);
    if(cafe||id==='owen'){
      box(x-.446,1.47,z,.893,.67,.62,iron);box(x-.446,1.5,z+.291,.851,.19,.18,0xb1b6b6);
      for(let i=0;i<4;i++)mug(x+.43+i*.19,1.14,z+.12);
      for(let i=0;i<2;i++)cyl(x-.664+i*.41,1.956,z,.145,.29,0x6f5241);
    }else{
      screen(x-.48,1.136,z,-1);book(x+.5,1.14,z);lamp(x+1.54,1.14,z);
    }
    solid(x,z,4.08,1.31)
  }
  function food(x,z){
    box(x,.48,z,3.61,.96,1.48,wood);
    box(x,.979,z,3.85,.121,1.58,ivory);
    box(x,.58,z+.747,3.575,.541,.068,accent);
    for(let i=-5;i<=5;i++){
      for(let j=0;j<2;j++)box(x+i*.31,.45+j*.26,z+.788,.298,.238,.026,pick([0x91a669,accent,0xa5ae89]))
    }
    for(const s of sides)box(x+s*1.674,1.48,z+.35,.054,.958,.054,iron);
    box(x,1.955,z+.145,3.74,.07,.92,iron);box(x,1.911,z+.14,3.52,.045,.686,0xffecb4,0,0,0,lit);
    for(let i=0;i<5;i++){
      const u=x+(i-2)*.628;
      box(u,1.093,z,.564,.096,.999,0x898c8b);
      for(let j=0;j<16;j++){
        ball(u+(j%3-1)*.136,1.183+rand()*.065,z+.145*(Math.floor(j/3)-2.5),.094,.085,.095,[0x619151,0xd05a32,0xe0a441,0x84aa56,0xbc662f][i])
      }
    }
    solid(x,z,3.86,1.6)
  }
  function piano(x,z){
    box(x,.757,z,1.7,.37,1.337,iron);
    cyl(x,.765,z-.644,.84,.354,iron);
    for(const s of sides)box(x+s*.684,.316,z+.438,.084,.632,.084,iron);
    box(x,.323,z-1.158,.093,.646,.092,iron);
    for(let i=0;i<32;i++){
      const u=x-.704+i*.045;
      box(u,.753,z+.738,.043,.075,.273,ivory);
      if(![2,6].includes(i%7))box(u+.021,.818,z+.684,.031,.071,.152,iron)
    }
    box(x-.087,1.27,z-.19,1.68,.046,1.71,iron,0,.418);
    box(x+.472,1.263,z+.423,.036,.631,.03,brass);
    box(x,.36,z+1.23,.76,.455,.37,iron);solid(x,z,1.786,2.95)
  }
  function clock(x,y,z,r){
    put(tube,diffuse,trim,x,y,z,r,.12,r,half);
    put(tube,diffuse,ivory,x,y,z+.065,r*.916,.07,r*.916,half);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      box(x+.79*r*cos(a),y+.79*r*sin(a),z+.11,.124*r,.049*r,.024,ink,0,a)
    }
    for(const [a,l] of [[(climate?.hour||10)*tau/12,.5],[(climate?.hour||10)*tau,.747]]){
      box(x+.5*l*r*sin(a),y+.5*l*r*cos(a),z+.128,.053*r,r*l,.027,iron,0,-a)
    }
  }
  function glazed(x,z,w,h,a=0,amber=false){
    const glass=keep(new T.MeshBasicMaterial({color:amber?0xff930b:0x78cfe3,opacity:amber?.47:.132,transparent:true,depthWrite:false}));
    const X=cos(a),Z=sin(a),n=Math.ceil(w/1.77);
    for(let i=0;i<=n;i++){
      const d=w*(i/n-.5);
      box(x+d*X,h/2,z-d*Z,.086,h,.084,trim,a)
    }
    for(const t of [.12,.85,h-.16])box(x,t,z,w,.126,.115,trim,a);
    sheet(x,h*.5,z,w,h,glass,a);
    solid(x,z,abs(w*X)+.115,abs(w*Z)+.115)
  }
  function chandelierHall(){
    // A circular clerestory evokes Wyatt and Mayborn's distinct skylights.
    const may=id==='mayborn',r=may?3.43:4.86;
    const dome=texture(512,512,(g,w,h)=>{
      g.translate(w/2,h/2);g.strokeStyle=may?'#4e3324':'#a6804f';g.lineWidth=2;
      for(let k=7;k>0;k--)for(let i=0;i<32;i++){
        g.fillStyle=may?pick(['#f8d785','#839875','#deb56a','#a0ae8a']):pick(['#ffe0aa','#fbf1dc','#eff2eb']);
        g.beginPath();g.moveTo(0,0);g.arc(0,0,36.5*k,tau*i/32,tau*(i+1)/32);g.closePath();g.fill();g.stroke()
      }
    },true);
    put(flat,dome,0xffffff,0,H-.434,0,r*2,r*2,1,half);
    // A diffuse solid medallion surrounds the backlit glass.
    cyl(0,H-.304,0,r+.2,.23,ivory);
    ring(0,H-.443,0,r,gold);
    if(!may){
      for(let i=0;i<12;i++){
        const a=(i+.5)*tau/12,x=cos(a)*6.326,z=sin(a)*6.326;
        box(x,H-1.16,z,.497,1.46,3.46,ivory,-a);
        box(x,H-1.91,z,.66,.169,3.54,gold,-a);
        if(abs(x)>2)pillar(x,z,H-1.94)
      }
      ring(0,.028,0,5.83,0xb89d68);
      for(const s of sides){palm(s*3.5,7.06,2);couch(s*4.4,-.63)}
    }
  }
  const named=name||roomLabels[id]?.[0]||'Vanderbilt University';
  let signY=H-1.01,signZ=-11.668,sign=named,signW=5.32;
  const tools={clock,ring,block,elevation:y=>{deck=y},box,cyl,ball,sheet,texture,solid,shadow,pane,plaque,palm,seat,couch,book,screen,mug,lamp,table,art,lit,H,desk,shelf};
  if(dormKey)sign=buildDorm(dormKey,tools);
  else if(id==='rec'&&upper&&buildRecRoom(upper.kind,tools)){
    sign=bounds?null:upper.label[0];
    signW=7.23
  }
  else if(upper&&upper.kind!=='memorial')sign=upperFloor(upper,tools);
  else if(id==='alumni'&&!upper)sign=upperFloor({kind:'cafe',label:['Alumni Hall']},tools);
  else if(cafe){
    // Conversation stays in the café. The quiet reading room is seen through
    // a glazed partition instead of sending chatting players into it.
    for(const s of sides){
      pane(s*5.48,-11.798,0,3.01,1.26,4.78);
      shelf(s*3.19,-11.459,1.92,6);
      couch(s*4.52,-9.82);couch(s*6.87,-8.754,-1,1.95);
      table(s*4.508,-8.612,1.55,.702,.486);
      book(s*4.453,.49,-8.601);
      pillar(s*2.99,-7.757);
      palm(s*2.81,-6.888,1.52);
      shelf(s*7.896,2.14,3.74,5,-s*half);
      desk(s*4.16,-4.462,s===1);
      group(s*4.352,.422);
      palm(s*7.555,9.322,1.943);
    }
    // The university's first-floor plan places the quiet room beyond
    // the study rooms. A compressed sight line keeps it visible through glass.
    // https://cdn.library.vanderbilt.edu/peabody/wp-content/uploads/sites/8/2023/08/Peabody-First-floor-recolored_tn.jpg
    box(0,1.815,-11.747,4,3.631,.199,ivory);
    box(0,.848,-11.634,2.353,1.696,.17,0x50372a);
    box(0,.742,-11.537,1.85,1.482,.057,0xd5c6b4);
    box(0,.589,-11.5,1.558,1.178,.047,0x352c25);
    box(0,1.724,-11.494,2.843,.132,.442,0x4b3429);
    box(0,.071,-11.431,2.842,.142,.676,0x7b6b57);
    for(const s of sides){
      for(const i of [0,1]){
        const x=s*(1.768+i*1.151);
        box(x,.47,-9.995,.899,.691,.783,0xb68452);
        box(x,.961,-10.343,.899,.483,.181,0xb68452)
      }
      box(s*5.109,3.678,-9.645,4.181,.098,.193,0xfffae3,0,0,0,lit)
    }
    table(0,-9.242,2.112,1.121);box(0,.818,-9.242,2.133,.063,1.162,white);
    glazed(0,-7.735,17.65,3.89);
    box(0,4.767,-7.74,17.9,1.951,.229,plaster);
    box(0,3.876,-7.739,17.87,.16,.316,wood);
    arch(0,2.36,-7.614,2.883,ivory);
    plaque(0,3.245,-7.633,3.96,.449,'Fireside Reading Room  ·  Quiet',0x4b5d56);
    signY=4.41;signZ=-7.479;
    counter(-5.78,5.69);lounge(4.727,5.797);
    for(let i=0;i<3;i++){
      const x=-7.15+i*1.32;
      cyl(x,4.26,5.659,.019,3.072,iron);
      cyl(x,2.741,5.659,.266,.282,accent,spout);cyl(x,2.593,5.659,.239,.056,0xffe4a2,tube,lit)
    }
  }else if(program==='health'){
    // A compact playable treatment suite, with distinct desk, triage, examination
    // and care-plan stations. No real facility layout is implied.
    const careDesk=(x,z,w=3.0)=>{
     box(x,.51,z,w,1.02,.84,0x527675);box(x,1.07,z,w+.13,.12,.96,0xe1e7dc);solid(x,z,w,.84);
     box(x-.64,1.34,z-.09,.66,.43,.095,0x264047);
     box(x+.62,1.16,z+.16,.33,.03,.45,0xf5f4d9)
    };
    careDesk(-3.7,5.8,3.15);plaque(-3.7,2.74,4.65,2.9,.46,'01 · RECEPTION',0x2b6264);
    careDesk(4.65,.5,2.15);plaque(4.65,2.72,-.6,2.82,.46,'02 · TRIAGE',0x2b6264);
    careDesk(5.5,-6.3,2.8);plaque(5.5,2.74,-7.6,3.2,.46,'04 · CARE PLAN',0x2b6264);
    encloseExamRoom(box,solid);
    // Examination couch, curtain on the far side, stool, examination lamp.
    box(-5.5,.54,-4.4,1.34,.25,3.05,0x73888b);box(-5.5,.79,-4.4,1.45,.27,3.11,0xd8e5df);solid(-5.5,-4.4,1.45,3.11);
    box(-5.5,.96,-5.48,1.18,.14,.58,0xf1f4e8);
    for(const z of [-5.53,-3.3])for(const x of [-5.98,-5.02])box(x,.31,z,.09,.62,.09,0x57716f);
    box(-7.8,1.52,-4.4,.06,3.04,4.6,0x7daba5);solid(-7.8,-4.4,.11,4.6);
    cyl(-7.26,1.14,-5.81,.069,2.28,0x73888b);cyl(-7.26,2.35,-5.81,.32,.19,0xdcebe4);
    plaque(-4.85,3.04,-7.4,3.35,.49,'03 · EXAMINATION',0x2b6264);
    for(const z of [4.4,6.45])seat(6.45,z,-half,accent);
    plaque(0,3.63,-10.75,6.7,.75,name,0x2b6264);
    for(const x of [-4.6,4.6]){
      box(x,1.28,-10.6,1.55,2.56,.12,0x7c9992);box(x,1.75,-10.47,.62,.73,.04,0xbed4cc)
    }
  }else if(program==='books'){
    const store=id==='bookstore';
    for(let i=-2;i<=2;i++)shelf(i*2.08,-11.456,1.915,store?6:7);
    for(const s of sides){
      for(const z of [-7.86,-2.527,3.1])shelf(s*8.095,z,3.12,store?6:4,-s*half);
      if(store){
        for(const z of [-5.3,-1.47,2.26]){
          shelf(s*4.46,z,3.62,4);shelf(s*4.46,z-.53,3.62,4,PI)
        }
      }else{
        desk(s*4.23,-4.69,s===1||id==='stevenson');
        desk(s*4.23,.05,s<0||id==='law');
        if(id==='law'||id==='stevenson'){
          for(const z of [-4.69,.05])box(s*4.23,1.045,z,2.65,.49,.072,trim)
        }
        if(id==='library')pillar(s*3.52,-8.824);
      }
      if(s===1&&store)counter(s*4.914,6.586);else lounge(s*4.876,6.248);
      palm(s*7.575,9.257)
    }
    if(id==='library'){
      arch(0,1.056,-8.82,3.533,trim);
      for(const s of sides)box(s*3.517,.562,-8.82,.605,1.123,.64,panel)
    }
    signY=3.515;signZ=-11.093;
  }else if(program==='hearth'||program==='lounge'){
    const fireside=program==='hearth'&&!is('ingram','carmichael','alumni');
    if(fireside){
      hearth(-11.259);
      if(id==='zeppos')ring(0,4.445,-11.694,.466,brass,true)
    }else if(id==='alumni'){
      // The two facing stone mantels are central to Memorial Room.
      for(const s of sides){
        box(s*8.496,2.137,0,.723,4.274,4.049,0xdac9b2);
        box(s*8.121,.864,0,.069,1.6,2.206,0x39291e);
        for(const t of sides){
          box(s*8.107,.958,t*1.304,.401,1.918,.297,ivory);
          box(s*8.106,.173,t*1.309,.486,.347,.465,ivory)
        }
        box(s*8.071,1.907,0,.639,.251,3.756,ivory);
        box(s*8.094,.121,0,1.101,.249,3.985,ivory);
        box(s*8.113,3.122,0,.076,1.558,3.063,0xbeae98);
        for(let j=0;j<11;j++)for(let k=0;k<4;k++)
          box(s*8.044,2.582+j*.108,(k-1.5)*.709,.015,.021,.486,brass);
        solid(s*8.15,0,1.194,4.086)
      }
      pane(0,-11.8,0,5.411,1.096,5.948);
      signY=6.498;signZ=-11.425
    }else if(id==='carmichael'||id==='ingram'){
      for(let i=-1;i<=1;i++){
        pane(2.165*i,back+.094,0,1.617,1.194,H-2.076);
        arch(2.165*i,H-2.076,back+.16,.858,trim)
      }
      chandelier(0,0,H-2.528,1.942);
      signY=1.718;signZ=-11.518
    }else{
      for(let i=-1;i<=1;i++)art(i*2.007,-11.604,0,2.024,1.61,2.317);
      signY=3.896
    }
    for(const s of sides){
      palm(s*2.791,-8.523,1.998);palm(s*7.61,9.62);
      if(lofty||id==='commons')desk(s*4.59,-4.417);
      else lounge(s*4.365,-4.156);
      if(id==='ingram'||id==='zeppos')pillar(s*6.96,-.157);
      if(id==='wellness')group(s*4.416,.987);
      else if(s===-1&&is('zeppos','carmichael','alumni'))piano(-4.667,.286);
      else group(s*4.286,.606);
      if(lofty)for(const z of [-7,2.32,7])pillar(s*7.647,z);
      else if(!is('hank','wellness'))shelf(s*8.034,.712,2.91,4,-s*half);
      lounge(s*4.815,6.124)
    }
    if(id==='alumni'){
      for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++)for(let k=0;k<6;k++){
        const a=k*PI/3;
        box(i*2.64+1.129*cos(a)+(j%2)*1.32,H-.264,j*2.28+1.129*sin(a),1.36,.128,.112,ivory,-a-half)
      }
    }
  }else if(program==='dine'||program==='cafe'){
    for(const s of sides){
      if(program==='dine')food(s*3.43,-8.631);else counter(s*3.791,-8.685);
      for(const z of [-4.359,.752,5.799])group(s*4.584,z);
      palm(s*7.456,9.424,1.93);
      for(let i=0;i<3;i++){
        const x=s*3.43+i*.99-.99;
        cyl(x,(H+2.83)/2,-8.684,.019,H-2.83,iron);
        cyl(x,2.74,-8.684,.227,.276,accent,spout);
        cyl(x,2.588,-8.684,.213,.042,0xffefbf,tube,lit)
      }
    }
    if(id==='rand'){
      // A rounded tiled island completes the salad counter.
      for(let i=-7;i<=7;i++){
        const a=i*.108;
        box(3.43+2.292*sin(a),.513,-9.569+2.292*cos(a),.255,.963,.13,i%2?accent:0x9ba964,a);
        box(3.43+1.809*sin(a),1.028,-9.569+1.809*cos(a),.289,.086,1.292,ivory,a)
      }
      solid(3.43,-7.589,3.358,.862);
      plaque(3.43,2.37,-8.391,2.831,.462,'salad',0x5b7142)
    }
    if(id==='owen')shelf(7.817,.464,4.664,3,-half);
    signY=3.797
  }else if(program==='rotunda'){
    chandelierHall();clock(0,2.76,-11.516,1.034);
    for(const s of sides){
      pillar(s*3.553,-8.971);pillar(s*3.553,8.971);
      art(s*6.282,-9.811,0,2.062,1.91,2.866);solid(s*6.282,-9.811,2.045,.281);
      couch(s*4,-5.027)
    }
    signY=4.32
  }else if(program==='welcome'){
    const isMay=id==='mayborn',adm=id==='admissions';
    if(isMay)chandelierHall();
    if(adm||id==='kirkland'||isMay){
      clock(0,3.579,-11.603,.753);signY=H-.843;
      arch(0,2.133,-11.557,2.312,trim);
      for(const s of sides)box(s*2.312,1.064,-11.552,.149,2.128,.256,trim)
    }else if(id==='slc'){
      for(let j=-1;j<=1;j++){
        box(j*1.84,1.501,-11.648,1.735,3,.177,trim);
        box(j*1.84,1.501,-11.519,1.6,2.869,.094,wood);
        for(const s of sides)box(j*1.84+s*.133,1.3,-11.403,.042,.467,.078,gold)
      }
      sign='Commodore Ballroom';signY=3.643
    }else{
      for(let j=-1;j<=1;j++)art(j*2.137,-11.598,0,1.987,1.625,2.284);
      signY=3.979
    }
    for(const s of sides){
      if(!isMay)counter(s*4.486,-5.013);
      else{
        for(let i=0;i<13;i++){
          const h=.188*(i+1);
          box(s*5.61,h/2,-6.585-i*.322,3.61,h,.33,ivory);
          box(s*5.61,h,-6.569-i*.322,3.65,.041,.351,trim);
          for(const n of sides){
            box(s*5.61+n*1.683,h+.458,-6.57-i*.322,.05,.92,.042,iron);
            box(s*5.61+n*1.683,h+.929,-6.57-i*.322,.12,.092,.409,wood,0,0,.526)
          }
        }
        solid(s*5.61,-8.514,3.676,4.314)
      }
      if(!modern){
        for(const z of [-8.774,-.038,8.784])pillar(s*3.013,z)
      }
      if(adm){
        for(let j=0;j<3;j++)for(let n=0;n<4;n++)seat(s*(3.641+n*1.026),-1.53+1.462*j,PI)
      }else if(id==='magnolia')group(s*4.513,-.384);
      else couch(s*4.973,-.22);
      lounge(s*4.714,5.678);palm(s*7.775,9.659,2.057);palm(s*7.45,-6,1.88)
    }
    if(isMay)signY=4.912
  }else if(program==='class'||program==='lab'){
    const science=id==='science';
    const chalk=is('buttrick','benson');
    box(0,2.18,-11.648,6.44,2.48,.124,trim);
    box(0,2.18,-11.551,6.29,2.327,.078,chalk?0x2c5247:0xe5e6df);
    signY=3.982;
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const len=.716+rand()*.875;
      box(-2.781+i*2.091+len/2,2.914-j*.263,-11.5,len,.033,.011,chalk?ivory:ink)
    }
    for(const s of sides){
      if(science&&s===-1){
        glazed(-5.764,0,22.274,4.617,half,true);
        box(-5.764,5.414,0,.174,1.626,22.274,plaster);
        for(let i=-2;i<=2;i++){
          table(-7.191,i*4.3,1.839,2.733,.991);
          box(-7.49,1.678,i*4.3,1.151,1.36,1.517,ivory);
          put(tube,diffuse,0x88959c,-7.27,3.88,i*4.3,.359,3.887,.359);
          for(let j=0;j<3;j++)cyl(-6.692,1.305,i*4.31+j*.413-.44,.173,.716,0x787778)
        }
        continue
      }
      for(const z of [-4.688,-.138,4.546]){
        desk(s*4.24,z,is('wilson','furman','science','feather')||z===-.138,id==='curb'?2.46:3.471);
        if(is('feather','wilson'))for(let j=0;j<4;j++)box(s*4.241,.86+.109*j,z,.55-j*.08,.108,.521,j%2?gold:accent,PI*j/7)
      }
      if(!science)shelf(s*7.97,-1.991,3.819,4,-s*half);
      palm(s*7.454,9.211,1.823)
    }
    if(!science){table(-4.417,-8.784);screen(-4.421,.8,-8.78,-1)}
  }else if(program==='gallery'){
    for(const s of sides){
      for(const z of [-6.92,0,6.92]){
        box(s*6.135,1.846,z,.213,3.683,4.678,ivory);
        solid(s*6.135,z,.247,4.727);
        for(const j of sides)art(s*5.976,z+j*1.131,-s*half,1.981,1.682,2.182);
        box(s*6.131,3.766,z,.251,.112,4.768,trim);
        for(const j of sides){
          cyl(s*5.268,H-1.252,z+j*1.128,.146,.28,iron);
          cyl(s*5.268,H-1.402,z+j*1.128,.132,.059,0xffecac,tube,lit)
        }
      }
      for(const z of [-4.735,3.616]){
        const x=s*3.576;
        box(x,.563,z,1.134,1.125,1.132,plaster);solid(x,z,1.161,1.161);
        if(id==='cohen'){
          cyl(x,1.206,z,.314,.196,brass);ball(x,1.606,z,.391,.471,.347,0xb37348);
          cyl(x,2.021,z,.173,.221,0xba805b,spout);cyl(x,2.149,z,.183,.081,0x643d25)
        }else for(let j=0;j<3;j++){
          box(x,1.322+j*.39,z,.841,.419,.328,j===1?gold:accent,j*1.253)
        }
      }
      couch(s*3.691,-.679);palm(s*7.714,10.366)
    }
    for(let i=-1;i<=1;i++)art(i*2.271,-11.629,0,2.036,1.991,2.476);
    signY=4.109
  }else if(program==='stage'||program==='chapel'){
    const chapel=program==='chapel';
    const h=chapel?.242:.679;
    box(0,h/2,-9.684,15.36,h,4.26,wood);solid(0,-9.684,15.361,4.261);
    if(!chapel){
      for(let i=-22;i<=22;i++)cyl(i*.376,H/2,-11.41,.254+rand()*.055,H,dark?0x3e3444:0x7c2638);
      for(const s of sides){
        for(let i=0;i<6;i++)cyl(s*(5.24+i*.521),H/2,-7.944,.34,H,dark?0x2a2932:0x922d34);
        for(const z of [-5.518,.57,5.46]){
          box(s*5.37,H-.973,z,6.791,.126,.126,iron);
          for(let j=0;j<6;j++){
            cyl(s*(2.57+j*1.108),H-1.346,z,.212,.576,iron);
            cyl(s*(2.57+j*1.108),H-1.638,z,.18,.033,j%2?0xffdc94:0x9fbdde,tube,lit)
          }
        }
      }
      if(id==='blair'){
        box(0,h+.761,-9.383,2.419,.483,1.727,iron);
        for(const s of sides)box(s*.966,h+.263,-8.91,.09,.532,.09,iron);
        box(.016,h+1.431,-9.382,2.47,.07,1.706,iron,0,.352)
      }else{
        for(let i=0;i<4;i++)box(-3.45+i*2.306,h+.274,-9.617,1.18,.567,1.19,accent,i*.334)
      }
      signZ=-10.834
    }else{
      box(0,2.958,-11.579,5.327,5.836,.291,id==='benton'?0x994a3b:0xb7845b);
      box(0,1.041,-9.207,3.618,.294,1.131,ivory);
      for(const s of sides){
        box(s*1.341,.606,-9.207,.197,.744,.99,ivory);
        for(const z of [-8.757,8.731])pillar(s*3.63,z)
      }
      if(id==='benton'){
        box(0,2.683,-11.352,.119,2.898,.165,gold);
        for(const s of sides)for(let i=0;i<4;i++){
          const y=2.22+i*.523;
          box(s*.71,y,-11.323,1.612,.075,.085,brass,0,s*.392);
          for(let j=0;j<4;j++)ball(s*(.53+j*.296),y+.078+j*.113,-11.285,.118,.189,.069,gold,-s*.42)
        }
      }
      signZ=-11.118
    }
    for(const s of sides)for(let i=0;i<8;i++){
      const z=-4.731+i*1.617;
      if(chapel){
        box(s*4.721,.456,z,4.74,.12,.591,wood);box(s*4.721,.698,z+.262,4.74,.674,.103,trim);
        for(const j of sides)box(s*4.721+j*2.302,.449,z,.125,.898,.686,wood);
        solid(s*4.721,z,4.74,.71)
      }else for(let j=0;j<6;j++)seat(s*(2.727+j*.863),z,PI)
    }
    signY=H-.924
  }else if(program==='climb'){
    // Displace the decorative hold mesh, not the collision-tested panels.
    const hold=keep(new T.SphereGeometry(1,14,10)),points=hold.getAttribute('position');
    for(let k=0;k<points.count;k++){
      const x=points.getX(k),y=points.getY(k),z=points.getZ(k);
      const r=1+.10*Math.sin(x*8.2+y*6.4)*Math.cos(z*7.6)+.045*Math.sin(z*15.+x*12.);
      points.setXYZ(k,x*r,y*r,z*r);
    }
    hold.computeVertexNormals();
    for(const s of sides){
      for(let i=0;i<5;i++){
        const x=s*(.783+i*1.65),col=pick([0xcb916b,0xb89674,0x939697]);
        box(x,3.754,-10.711,1.647,7.504,.479,col,0,0,-.087);
        for(let k=0;k<18;k++){
          const y=rand()*6.538+.553;
          put(hold,diffuse,pick([gold,0x7d3753,0x3c7357,0x306483,white]),x+(rand()-.5)*1.222,y,-10.425-(y-3.754)*.087,.126,.085,.152,0,0,rand()*PI)
        }
      }
    }
    welcomeRec(tools);
    box(0,4.719,-10.232,16.356,.05,.06,0xffd43a);
    box(0,.128,-9.693,16.3,.256,3.44,accent);solid(0,-9.692,16.36,3.91);
    sign='DAVID WILLIAMS II    /    THE REC';signZ=-9.92;signY=7.015;signW=7.33
  }else{
    const court=program==='court',baseball=id==='hawkins';
    const field=texture(768,1024,(g,w,h)=>{
      if(!court){
        g.fillStyle='#528858';g.fillRect(0,0,w,h);
        g.fillStyle='#7ca36b';for(let i=0;i<10;i++)g.fillRect(0,102.4*i,w,51)
      }
      g.strokeStyle=court?'#2b2727':'#fff7e3';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);
      if(baseball){
        g.translate(w/2,h/2);g.rotate(PI/4);g.fillStyle='#c38a59';g.fillRect(-245,-245,490,490);g.fillStyle='#528357';g.fillRect(-193,-193,386,386);
        for(const s of sides)for(const n of sides){g.fillStyle='white';g.fillRect(s*222-17,n*222-17,34,34)}
      }else if(court){
        g.beginPath();g.arc(w/2,h/2,122,0,tau);g.stroke();g.beginPath();g.moveTo(10,512);g.lineTo(758,512);g.stroke();
        for(const y of [0,1024]){
          g.strokeRect(w/2-122,y-222,244,444);g.beginPath();g.arc(w/2,y,294,0,tau);g.stroke()
        }
      }else for(let j=1;j<10;j++){g.fillStyle='#f8eed5';g.fillRect(10,j*102.4,w-20,5)}
    },true,court);
    sheet(0,.011,0,11.214,18.748,field,0,true);
    for(const s of sides){
      for(let j=0;j<5;j++){
        const x=s*(5.914+j*.59),h=.392+j*.465;
        box(x,h/2,0,.631,h,19.883,iron);
        for(let k=-13;k<=13;k++)box(x,h+.063,k*.721,.551,.134,.628,(j+k)%4?accent:gold)
      }
      solid(s*7.116,0,3.062,19.884);
      if(s===1)continue;
      if(court){
        box(0,1.879,s*10.181,.211,3.758,.26,iron);
        box(0,3.41,s*9.807,1.933,1.253,.125,ivory);
        box(0,3.156,s*9.721,.741,.514,.071,iron);box(0,3.156,s*9.667,.681,.455,.071,ivory);
        ring(0,3.039,s*9.412,.272,0xe36126);solid(0,s*10.18,.341,.341)
      }else if(!baseball){
        box(0,1.538,s*10.436,.145,3.076,.145,gold);
        box(0,3.034,s*10.436,4.838,.145,.145,gold);
        for(const j of sides)box(j*2.346,4.546,s*10.436,.143,3.163,.145,gold);
        solid(0,s*10.436,.21,.21)
      }
    }
    sign='Vanderbilt   ·   '+named;signY=5.464;signW=7.271
  }
  if(sign)plaque(0,signY,signZ,signW,.648,sign);
  for(const {geo,mat,items,exit} of batches.values()){
    const mesh=keep(new T.InstancedMesh(geo,mat,items.length));
    const color=new T.Color();
    items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))});
    if(exit)exitMeshes.push(mesh);
    scene.add(mesh)
  }
  batches.clear();
  // Swap the closed rear wall for the actual hinged entrance during crossing.
  function setEntranceOpen(open){
    for(const mesh of exitMeshes){
      if(open)mesh.removeFromParent();
      else if(mesh.parent!==scene)scene.add(mesh)
    }
  }
  function dispose(){
    for(const item of owned){if(item.isInstancedMesh)scene.remove(item);item.dispose()}
    owned.clear()
  }
  const seatSide=cafe?1.84:['books','class','lab','dine','lounge'].includes(program)?1.45:-1.34;
  const meet=[seatSide,-4.6];
  const paintDorm=dormKey&&furnishDorm(T,scene,dormKey,keep);
  return {paintDorm,scene,clear,bounds,setEntranceOpen,level:upper?.key||dormKey||null,lift:lift?[-3.1,10.2]:null,dormKey,spawn:[0,9.35],host:clear(...meet,.55)?meet:[1,-4.6],exit:[0,11.25],label:roomLabels[id]||roomLabels.kirkland,dispose}
}
