// A walk-through entrance in metres. The inside of the room is in -Z.
// Leaf hinges, frame stops, landing and the room-facing reveal share the
// same origin. Lighting comes from the room, including in the short approach.
import * as T from './three.module.min.js';

const {PI,cos,sin,hypot,atan2,min,max}=Math;
const hinge=1.48;
const styles={
  peabodylib:'ionic',peabodyadmin:'ionic',benson:'ionic',wyatt:'ionic',cohen:'ionic',mayborn:'ionic',
  alumni:'tudor',ingram:'tudor',carmichael:'tudor',zeppos:'tudor',rothschild:'tudor',
  admissions:'gym',kirkland:'victorian',furman:'victorian',benton:'victorian',neely:'victorian',
  rand:'metal',rec:'metal',feather:'metal',owen:'metal',hank:'metal',science:'metal',
  stadium:'metal',hawkins:'metal',memorial:'metal',stevenson:'metal',studio:'metal',bookstore:'metal'
};
const sides=[-1,1];
const cream=0xf1e7d2,light=0xfff4da,dark=0x242628,gold=0xddb167,brass=0x926021;
const keys={
  // Leaf, recessed moulding, lighter edge, masonry, surround
  ionic:[0xae7338,0x6b3c1f,0xd99854,0x8f4838,0xe7decb],
  tudor:[0x66432e,0x422819,0x996437,0x934f3d,0xdac9ae],
  gym:[0x23483e,0x102c26,0x46705c,0x934936,0xe4d7c2],
  victorian:[0x5e3525,0x3d211a,0x915331,0xa54f3a,0xe3c9ac],
  metal:[0x35434b,0x1f272d,0x617079,0x8c503e,0xbeb7ab],
  classic:[0x74432e,0x472416,0xa76b45,0x8a4937,0xe4d2b7]
};
const hex=n=>'#'+n.toString(16).padStart(6,'0');

export function createThreshold(id,name,climate={},exiting=false,exitWalk=null){
 const style=styles[id]||'classic',modern=style==='metal',old=style==='tudor',gym=style==='gym';
 const [wood,inset,lip,brick,stone]=keys[style];
 const jamb=modern?0x465156:stone,iron=modern?dark:0x412c22;
 const back=modern?0x92887c:0xbd9f80;
 const night=climate?.period==='night',dusk=climate?.period==='sunset';
 const group=new T.Group(),own=new Set(),batches=new Map(),doors=[];
 group.name='Threshold · '+id;
 const keep=o=>(own.add(o),o);
 const cube=keep(new T.BoxGeometry()),tube=keep(new T.CylinderGeometry(1,1,1,12));
 const flat=keep(new T.PlaneGeometry()),ball=keep(new T.SphereGeometry(1,10,6));
 const diffuse=keep(new T.MeshLambertMaterial()),lit=keep(new T.MeshBasicMaterial());
 const pose=new T.Object3D();
 const fresh=(seed)=>()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 const rand=fresh(127+id.length);
 // Batch trim on the static surround and separately on each swinging leaf.
 function add(parent,geo,color,x,y,z,w,h,d,rz=0,rx=0,mat=diffuse){
  const key=parent.id+' '+geo.id+' '+mat.id;
  if(!batches.has(key))batches.set(key,{parent,geo,mat,items:[]});
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,0,rz);pose.updateMatrix();
  batches.get(key).items.push([pose.matrix.clone(),color])
 }
 const box=(parent,color,x,y,z,w,h,d,rz=0,mat=diffuse)=>add(parent,cube,color,x,y,z,w,h,d,rz,0,mat);
 const block=(...args)=>box(group,...args);
 const rod=(parent,color,x,y,z,r,h,horizontal=false)=>add(parent,tube,color,x,y,z,r,h,r,0,horizontal?PI/2:0);
 const bead=(parent,color,x,y,z,r)=>add(parent,ball,color,x,y,z,r,r,r);
 function rail(x,y,u,v,z,w,d,c){
  block(c,(x+u)/2,(y+v)/2,z,hypot(x-u,y-v)+.006,w,d,atan2(v-y,u-x))
 }
 // Painted detail reuses UVs on every panel. No external images or fonts.
 function paint(w,h,base,draw,glow=false,alpha=false){
  const Material=glow?T.MeshBasicMaterial:T.MeshLambertMaterial;
  const canvas=typeof document!=='undefined'&&document.createElement('canvas');
  if(canvas){
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');
   if(ctx){
    draw(ctx,w,h);
    const map=keep(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return keep(new Material({map,transparent:alpha,depthWrite:!alpha}))
   }
  }
  return keep(new Material({color:base,transparent:alpha,opacity:alpha?0:1,depthWrite:!alpha}))
 }
 function plane(parent,label,mat,x,y,z,w,h,rx=0,ry=0){
  const node=new T.Mesh(flat,mat);node.position.set(x,y,z);node.rotation.set(rx,ry,0,'YXZ');node.scale.set(w,h,1);
  node.name=label;parent.add(node);return node
 }
 const bond=paint(1024,768,brick,(g,w,h)=>{
  const spread=modern?32:24,rise=modern?16:12;
  g.fillStyle=hex(brick);g.fillRect(0,0,w,h);
  g.fillStyle=modern?'#271e17aa':'#fce2bd73';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=rise)for(let x=(y/rise)%2?-spread/2:0;x<w;x+=spread){
   g.fillStyle=hex(brick);g.fillRect(x,y,spread-1,rise-1);
   g.fillStyle=rand()>.48?'#332521':'#ffc986';g.globalAlpha=.045+rand()*.13;
   g.fillRect(x,y,spread-1,rise-1);g.globalAlpha=1;
   g.fillStyle='#30140030';g.fillRect(x,y,spread-1,1);
   g.fillStyle='#ffefb91c';g.fillRect(x,y+rise-2,spread-1,.76)
  }
  for(let k=0;k<16000;k++){g.fillStyle=rand()>.5?'#eed5a714':'#31130616';g.fillRect(rand()*w,rand()*h,1+rand()*2,1)}
 });
 // Separate rigid wall pieces leave a full-sized hole, including below the
 // transom. The edges recess to clear the outward travel of the hinge heels.
 for(const side of sides){
  block(back,side*8.34,5,-.31,13.32,10,.36);
  plane(group,'Masonry',bond,side*8.34,5,-.128,13.32,10);
  block(stone,side*8.34,.175,-.04,13.32,.35,.19);
  block(cream,side*8.34,.373,.029,13.32,.062,.136)
 }
 block(stone,0,6.49,-.305,3.365,7.02,.37);
 plane(group,'Masonry',bond,0,7.04,-.117,3.37,5.92);
 block(stone,0,4.71,-.046,30,.113,.195);
 block(cream,0,4.785,.012,30,.038,.114);

 // Interior finish is visible from the hall when walking out.
 for(const side of sides){
  block(wood,side*1.585,1.53,-.309,.209,3.06,.388);
  block(inset,side*1.551,1.53,-.515,.06,3.06,.052);
  block(wood,side*5.28,.475,-.528,7.21,.95,.09);
  for(const y of [.077,.91])block(inset,side*5.28,y,-.602,7.21,.086,.089);
  for(let i=0;i<7;i++)block(inset,side*(1.898+1.111*i),.497,-.595,.053,.80,.042)
 }
 block(wood,0,3.017,-.198,3.555,.096,.631);
 block(iron,0,3.44,-.525,1.27,.462,.073);
 const exitSign=paint(400,146,0x1c664e,(g,w,h)=>{
  g.fillStyle='#135b41';g.fillRect(0,0,w,h);
  g.strokeStyle='#d6ffe4';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);
  g.fillStyle='#e7ffef';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 98px Arial';g.fillText('EXIT',w/2,h*.55)
 },true);
 plane(group,'Exit',exitSign,0,3.44,-.568,1.22,.431,0,PI);
 // Fixed mounting bracket on the stone jamb, clear of the moving leaves.
 block(iron,1.682,1.30,.195,.336,.526,.065);
 // The exterior pass supplies the path. The room camera only needs the
 // measured stair faces between the sill and the last physical nosing.
 if(exiting&&exitWalk?.stairs?.length){
  const {stairs,heights,len}=exitWalk;
  const tones=night?[0x555959,0x56595a,0x595c5b]:[0x92928b,0x909089,0x96958e];
  let z=0,y=0;
  for(const edge of stairs){
   const end=Math.min(edge,len);
   const next=heights[Math.min(180,Math.round(edge*180/len))]-heights[0];
   const run=end-z,drop=y-next;
   if(run>.005&&drop>.012){
    // Stone joints and darker risers catch the grazing light. Stop at the
    // actual grade, with no sheet projecting out onto the campus pavement.
    const halfWidth=1.72,span=halfWidth/2;
    block(night?0x414649:0x757771,0,(y+next)/2,(z+end)/2,halfWidth*2,drop,run);
    for(let i=0;i<4;i++)block(tones[(i+Math.round(end*10))%3],-halfWidth+(i+.5)*span,y-.004,(z+end)/2,span-.006,.014,run-.004);
   }
   z=end;y=next;
  }
 }
 if(!exiting){
  const pavement=paint(1536,512,0xc8b8a2,(g,w,h)=>{
   g.fillStyle='#988575';g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=48)for(let x=0;x<w;x+=96){
    g.fillStyle=modern?'#aaa8a5':'#c9bbaa';g.fillRect(x,y,95,47);
    g.fillStyle=rand()>.4?'#5b4333':'#fff5da';g.globalAlpha=.035+rand()*.09;
    g.fillRect(x,y,95,47);g.globalAlpha=1;g.fillStyle='#fff8e43c';g.fillRect(x,y,95,1);
   }
   for(let n=0;n<17000;n++){
    g.fillStyle=rand()>.5?'#372f2a14':'#fff5e721';g.fillRect(rand()*w,rand()*h,rand()+.5,rand()+.5)
   }
   const ao=g.createLinearGradient(0,0,0,h*.25);
   ao.addColorStop(0,'#321e16a4');ao.addColorStop(.15,'#412f224b');ao.addColorStop(1,'#4d352400');
   g.fillStyle=ao;g.fillRect(0,0,w,h)
  });
  block(0x978875,0,-.11,7.5,30,.216,15.1);
  plane(group,'Landing',pavement,0,.001,7.5,30,15.01,-PI/2);
 }
 block(0x685849,0,.014,-.023,3.367,.024,.326);
 for(let i=-3;i<=3;i++)block(i===-3||i===3?gold:0xb8afa1,0,.027,i*.041-.023,3.35,.009,.023);
 const mat=paint(768,360,dark,(g,w,h)=>{
  g.fillStyle=modern?'#28333a':'#2d3330';g.fillRect(0,0,w,h);
  g.fillStyle='#0003';for(let i=0;i<h;i+=6)g.fillRect(0,i,w,2);
  g.strokeStyle='#bc955d';g.lineWidth=4;g.strokeRect(14,14,w-28,h-28);g.lineWidth=1.2;g.strokeRect(22,22,w-44,h-44);
  g.fillStyle='#c1a878';g.font='bold 205px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('V',w/2,h*.54);
  for(const s of sides){
   g.fillRect(w/2+s*211-96,h/2,192,2);
   g.save();g.translate(w/2+s*115,h/2);g.rotate(PI/4);g.fillRect(-6,-6,12,12);g.restore()
  }
 });
 // The interior mat overlaps the join but sits above both thin tile meshes.
 plane(group,'Mat',mat,0,.019,-.815,2.79,1.305,-PI/2);

 const panes=paint(400,640,0x52616b,(g,w,h)=>{
  const tint=g.createLinearGradient(0,0,0,h);
  tint.addColorStop(0,night?'#112637':dusk?'#665369':'#536776');
  tint.addColorStop(.42,night?'#263438':dusk?'#b3896a':'#819498');
  tint.addColorStop(.72,night?'#343638':'#506264');
  tint.addColorStop(1,night?'#171f23':'#293738');
  g.fillStyle=tint;g.fillRect(0,0,w,h);
  // Paint the muted reflections in the textured glass itself. This also
  // leaves the design independent of the geometry behind closed doors.
  for(let i=0;i<5;i++){
   const x=w*(.15+rand()*.77),y=h*(.08+rand()*.21);
   const halo=g.createRadialGradient(x,y,0,x,y,80);
   halo.addColorStop(0,night?'#ffeabfc5':'#ffeed39a');halo.addColorStop(1,'#ffd98b00');
   g.fillStyle=halo;g.fillRect(x-80,y-80,160,160)
  }
  g.fillStyle=night?'#0a121726':'#132c3436';
  g.fillRect(w*.16,h*.46,w*.035,h*.54);
  g.fillRect(w*.68,h*.52,w*.042,h*.48);
  for(let i=0;i<65;i++){
   const a=i%2===0?.18:.72;g.beginPath();g.arc(w*(a+rand()*.34-.17),h*(.45+rand()*.22),rand()*62+7,0,PI*2);g.fill()
  }
  g.fillStyle='#dbe9ef1c';for(const [x,d] of [[.45,.18],[.69,.038],[1.26,.07]]){
   g.beginPath();g.moveTo(w*x,0);g.lineTo(w*(x+d),0);g.lineTo(w*(x+d-.7),h);g.lineTo(w*(x-.7),h);g.fill()
  }
  g.lineWidth=19;g.strokeStyle='#101d2a3d';g.strokeRect(0,0,w,h)
 },true);
 const sign=paint(1024,144,stone,(g,w,h)=>{
  const darkSign=old||modern||gym;
  g.fillStyle=darkSign?(gym?'#19362d':'#223338'):'#e8ddc5';g.fillRect(0,0,w,h);
  g.strokeStyle=darkSign?'#dbb16e':'#95764e';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18);
  g.textAlign='center';g.textBaseline='middle';
  const label=String(name||'Vanderbilt').toUpperCase().replace(' · ADMISSIONS','');
  g.font='bold '+(label.length<17?78:label.length<25?66:54)+'px Georgia,serif';
  g.fillStyle=darkSign?'#f2dbab':'#514233';g.fillText(label,w/2,h*.54,w*.925)
 },true);
 const glow=paint(128,128,gold,(g,w,h)=>{
  const halo=g.createRadialGradient(64,64,0,64,64,63);
  halo.addColorStop(0,'#fff9e2a8');halo.addColorStop(.26,'#ffda8246');halo.addColorStop(1,'#ffd18100');
  g.fillStyle=halo;g.fillRect(0,0,w,h)
 },true,true);

 // Opaque glazed sashes flanking the portal continue the existing facade.
 function sash(x,base,w,h,rows){
  const y=base+h/2,c=modern?lip:cream;
  block(jamb,x,y,-.064,w+.28,h+.29,.15);
  block(inset,x,y,.028,w+.055,h+.055,.05);
  plane(group,'Sash',panes,x,y,.056,w,h);
  for(let j=1;j<rows;j++)block(c,x,base+j*h/rows,.089,w,.031,.064);
  for(const s of [-1,0,1])block(c,x+s*w/4,y,.088,s===0?.059:.03,h,.063);
  block(cream,x,base-.116,.04,w+.42,.098,.29);
  block(stone,x,base+h+.139,.037,w+.372,.114,.28);
  if(!modern)block(light,x,base+h+.222,.096,w+.54,.065,.284)
 }
 for(const s of sides){
  for(let j=0;j<4;j++){
   const x=s*(3.73+j*3.075);
   sash(x,.746,modern?2.33:1.61,2.53,modern?3:5);
   sash(x,5.43,modern?2.33:1.61,2.51,modern?3:5)
  }
 }

 // Raised limestone, recessed shadow lines, projecting lanterns.
 for(const s of sides){
  const x=s*1.59;
  block(iron,x,1.49,-.036,.22,2.98,.23);
  block(jamb,s*1.666,1.521,.049,.254,3.042,.264);
  block(inset,s*1.518,1.48,.11,.068,2.96,.067);
  block(modern?lip:cream,s*1.764,1.481,.156,.078,2.962,.116);
  block(modern?lip:light,s*1.57,1.52,.188,.048,3.04,.068);
  block(stone,s*1.677,.15,.142,.367,.3,.256);
  if(!modern){
   block(cream,s*1.677,.34,.158,.408,.07,.27);
   block(cream,s*1.68,2.94,.162,.4,.132,.256);
   for(let j=0;j<5;j++){
    block(old?stone:0xbfb29e,s*1.826,.62+j*.521,.058,.186,old?.265:.025,.195)
   }
  }
  const l=s*2.147;
  block(iron,l,2.132,.009,.154,.396,.256);
  block(iron,l,2.338,.219,.066,.059,.474);
  rod(group,brass,l,2.263,.417,.022,.188);
  box(group,night?0xffd28f:0xffedc5,l,2.002,.417,.226,.38,.22,0,lit);
  for(const a of sides)for(const b of sides)block(iron,l+a*.117,2.005,.417+b*.116,.019,.407,.019);
  for(const t of sides){
   block(iron,l,2.004+t*.211,.417,.299,.051,.293);
   block(brass,l,2.004+t*.244,.417,.261,.024,.249)
  }
  if(!modern){
   for(const t of sides)block(iron,l+.085*t,2.285,.417,.209,.04,.304,-t*.502);
   bead(group,brass,l,1.714,.417,.053)
  }
  if(night&&!exiting)plane(group,'Lantern glow',glow,l,2.035,.596,night?1.37:.838,night?1.55:.982)
 }
 block(jamb,0,3.011,.033,3.613,.107,.338);
 block(lip,0,2.991,.21,3.128,.046,.051);
 // Fans, Tudor compound mouldings, steel framing and the Old Gym wheel.
 function arc(cx,cy,rx,ry,peak,z,w,c){
  const pts=[];
  for(let j=0;j<=28;j++){
   const t=j*PI/28;
   const x=cx+rx*cos(t),y=cy+ry*sin(t)+peak*(1-Math.abs(cos(t)));
   if(pts.length)rail(...pts.at(-1),x,y,z,w,w*.96,c);
   pts.push([x,y])
  }
 }
 const fan=old||style==='victorian';
 plane(group,'Transom',panes,0,3.309,.044,3.012,.497);
 if(fan){
  for(let k=0;k<28;k++){
   const x=1.5*((k+.5)/14-1);
   const t=x/1.5,y=.36*Math.sqrt(1-t*t)+.127*(1-Math.abs(t));
   block(stone,x,3.06+(y+.54)/2,.078,.115,.541-y,.045)
  }
  for(let j=1;j<9;j++){
   const t=j*PI/9;rail(0,3.07,1.5*cos(t),3.06+.36*sin(t)+.127*(1-Math.abs(cos(t))),.106,.029,.04,lip)
  }
  arc(0,3.061,1.488,.353,.13,.156,.068,inset);
  arc(0,3.079,1.627,.396,.149,.182,.13,cream);
 }else{
  for(let k=-3;k<=3;k++)block(wood,k*.375,3.302,.112,k?.035:.074,.515,.088);
  for(const s of sides)block(jamb,s*1.595,3.308,.072,.195,.518,.227);
  block(wood,0,3.555,.124,3.088,.065,.106)
 }
 block(jamb,0,3.641,.075,3.92,.141,.369);
 block(modern?lip:cream,0,3.735,.125,4,.058,.384);
 block(stone,0,4.002,.068,3.76,.521,.332);
 plane(group,'Entrance name',sign,0,4.002,.238,3.688,.488);
 block(modern?lip:light,0,4.296,.125,3.971,.096,.362);
 if(gym){
  const wheel=keep(new T.CircleGeometry(.865,48));
  add(group,wheel,0x233743,0,5.75,-.018,1,1,1);
  for(const s of sides)arc(0,5.75,.88,.88*s,0,.102,.184,stone);
  for(let i=0;i<8;i++){
   const a=PI*i*.25;
   rail(0,5.75,.836*cos(a),5.75+.836*sin(a),.143,.052,.054,cream);
   bead(group,gold,.52*cos(a),5.75+.52*sin(a),.145,.051)
  }
  bead(group,stone,0,5.75,.147,.185)
 }else if(!modern)sash(0,5.43,1.52,2.51,4);

 function leaf(s){
  const leaf=new T.Group();leaf.name=s>0?'Right door':'Left door';
  leaf.position.set(s*hinge,0,0);group.add(leaf);doors.push([s,leaf]);
  const width=hinge-.006,mid=width/2,railW=modern?.092:.157;
  const windowW=width-2*railW,bottom=modern?.314:old?.701:.896,top=2.769,H=top-bottom,C=(top+bottom)/2;
  function slab(c,x,y,z,w,h,d,mat){box(leaf,c,-s*x,y,z,w,h,d,0,mat)}
  // Shallow bevels stand proud of the broad rails and recessed kick panel.
  slab(wood,mid,1.491,0,width,2.917,.097);
  // Flexible weather strips cover the meeting stile and the lower seam
  // without sharing surfaces or opening up a gap in the closed view.
  if(s<0)slab(iron,width+.006,1.494,0,.012,2.94,.035);
  slab(iron,mid,.032,0,width,.018,.064);
  slab(iron,mid,2.955,0,width,.015,.064);
  for(const edge of [railW/2,width-railW/2]){
   slab(wood,edge,1.49,.043,railW,2.914,.053);
   slab(lip,edge-railW*.393,1.49,.07,.012,2.914,.009)
  }
  slab(inset,mid,C,.057,windowW+.035,H+.048,.025);
  plane(leaf,'Exterior glass',panes,-s*mid,C,.073,windowW,H);
  plane(leaf,'Interior glass',panes,-s*mid,C,-.05,windowW,H,0,PI);
  const n=modern?1:old?3:2,rows=old?4:gym||modern?1:2;
  for(let k=0;k<=n;k++){
   const x=mid+windowW*(k/n-.5),w=k===0||k===n?.044:.032;
   slab(wood,x,C,.093,w,H+.038,.036);slab(lip,x+.012,C,.114,.01,H,.009);
   slab(inset,x,C,-.062,w,H+.028,.036)
  }
  for(let k=0;k<=rows;k++){
   const y=bottom+k*H/rows;
   slab(wood,mid,y,.094,windowW+.036,.044,.041);slab(lip,mid,y+.015,.115,windowW,.011,.01);
   slab(inset,mid,y,-.062,windowW+.04,.044,.036)
  }
  if(!modern){
   const count=old?3:2,span=windowW/count;
   for(let i=0;i<count;i++){
    const x=mid+span*(i+.5-count/2),h=bottom-.328,y=.198+h/2;
    slab(inset,x,y,.056,span-.036,h,.042);
    slab(lip,x,y,.076,span-.069,h-.038,.032);
    slab(wood,x,y+.012,.091,span-.109,h-.083,.031);
    slab(inset,x,y-.012,.103,span-.16,h-.138,.012);
    slab(wood,x,y-.022,.112,span-.188,h-.179,.019)
   }
  }
  slab(modern?0x9d998f:brass,mid,.113,.072,width-.065,.125,.022);
  slab(gold,mid,.172,.085,width-.074,.012,.008);
  for(const x of [.075,mid,width-.075])bead(leaf,iron,-s*x,.121,.089,.009);
  // Three hinges, brass backing plates, spindle mounts and pull handles.
  for(const y of [.329,1.497,2.615])rod(leaf,brass,0,y,.01,.026,.184);
  const grip=width-(modern?.113:.13);
  slab(brass,grip,1.273,.118,.094,.7,.031);
  slab(gold,grip,1.273,.136,.079,.686,.013);
  for(const y of [1.041,1.503]){
   rod(leaf,brass,-s*grip,y,.149,.045,.054,true);
   rod(leaf,gold,-s*grip,y,.194,.026,.128,true);
   bead(leaf,gold,-s*grip,y,.249,.031)
  }
  rod(leaf,gold,-s*grip,1.272,.249,.029,.462);
  slab(0xffda91,grip-.01,1.272,.276,.009,.427,.004,lit);
  rod(leaf,iron,-s*grip,.967,.137,.022,.026,true);
  slab(iron,mid,1.098,-.122,width-.18,.094,.094);
  slab(brass,mid,1.127,-.173,width-.233,.017,.012)
 }
 for(const s of sides)leaf(s);
 for(const {parent,geo,mat,items} of batches.values()){
  const mesh=keep(new T.InstancedMesh(geo,mat,items.length)),color=new T.Color();
  mesh.name='Joinery · '+parent.name;
  items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))});
  parent.add(mesh)
 }
 batches.clear();
 function update(openFraction){
  const angle=max(0,min(1,Number(openFraction)||0))*(exiting?82:102)*PI/180;
  for(const [s,leaf] of doors)leaf.rotation.y=(exiting?1:-1)*s*angle
 }
 function dispose(){
  group.removeFromParent();group.clear();
  for(const obj of own)obj.dispose();own.clear()
 }
 return {group,update,dispose}
}
