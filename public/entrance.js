import {oldGymBoundary} from './oldGymCourt.js';
import * as T from './three.module.min.js';
import {features,oldGymGate} from './geography.js';

// All dimensions are metres. Both landmarks face local +Z.
export function entrance(g,box,post,node,group){
 const {sin,cos,PI}=Math,around=2*PI;
 admissionsEntrance(g,box,post,node,group);
 const {statue,admissions}=features;
 const memorial=group(g,statue.x,statue.z,statue.a);
 const gym=group(g,admissions.x,admissions.z,admissions.a+PI/2);
 const sphere=new T.SphereGeometry(1,10,7),leaf=new T.IcosahedronGeometry(1,0);
 const round=(o,c,x,y,z,w,h,d)=>node(o,sphere,c,x,y,z,w,h,d);
 const cylinder=(o,c,x,y,z,top,bottom,h,n=12,a=0,span=around)=>
  node(o,new T.CylinderGeometry(top,bottom,h,n,1,false,a,span),c,x,y,z,1,1,1);
 function taper(o,c,x,y,z,w,h,d,top){
  const shape=new T.BoxGeometry(w,h,d),pos=shape.attributes.position;
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>0)pos.setXYZ(i,pos.getX(i)*top,pos.getY(i),pos.getZ(i)*top);
  shape.computeVertexNormals();
  return node(o,shape,c,x,y,z,1,1,1)
 }
 function beam(o,c,a,b,w,d=w){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,start.distanceTo(end),d);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());return m
 }

 // Stepped foundation, sloped granite shaft, cornice and bronze footplate.
 const stone=0xaaa99c,light=0xd8d3c2,edge=0xbdbab0,shade=0x888e89;
 const rock=(y,w,h,c)=>box(memorial,c,0,y,0,w,h,w*.84);
 rock(.095,2.04,.19,shade);rock(.235,1.85,.09,light);rock(.35,1.70,.14,stone);
 taper(memorial,edge,0,1.01,0,1.60,1.18,1.344,.82);
 rock(1.605,1.40,.06,light);rock(1.72,1.35,.17,stone);rock(1.84,1.42,.07,shade);
 taper(memorial,edge,0,1.94,0,1.4,.14,1.176,1.12);
 rock(2.048,1.62,.086,light);rock(2.16,1.29,.14,stone);
 taper(memorial,edge,0,2.29,0,1.25,.12,1.05,.86);
 rock(2.406,1.04,.112,0x4c4438);
 if(typeof document!=='undefined'){
  const tablet=document.createElement('canvas');tablet.width=768;tablet.height=184;
  const t=tablet.getContext('2d');
  t.fillStyle='#bfbbb0';t.fillRect(0,0,768,184);t.textAlign='center';
  t.fillStyle='#383832';t.font='bold 45px Georgia, serif';t.fillText('CORNELIUS VANDERBILT',384,90);
  t.fillRect(207,121,354,4);
  const map=new T.CanvasTexture(tablet);map.colorSpace=T.SRGBColorSpace;
  const panel=node(memorial,new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map}),0,1.04,.616,1.11,.267,1);
  panel.rotation.x=-.102;
 }
 // A static cast-bronze figure with a long open coat, one forearm bent
 // across the waist. The head is intentionally an unmarked sculptural form.
 const bronze=0x584632,fold=0x392f26,patina=0x69563a,glint=0x987447,dark=0x282521;
 const figure=group(memorial,0,0);figure.position.y=2.46;
 for(const s of [-1,1]){
  const leg=group(figure,s*.173,s*.046,s*.10);
  round(leg,dark,0,.071,.092,.128,.076,.235);
  box(leg,fold,0,.037,.09,.216,.049,.38);
  cylinder(leg,bronze,0,.51,0,.142,.122,.84,9).scale.z=1.08;
  cylinder(leg,fold,0,.155,0,.124,.131,.083,9);
  cylinder(leg,bronze,0,1.07,-.014,.177,.148,.52,9).scale.z=1.09;
  beam(leg,patina,[0,.185,.124],[0,.91,.158],.012,.011)
 }
 cylinder(figure,fold,0,1.49,0,.30,.29,.90).scale.z=.74;
 cylinder(figure,bronze,0,2.115,0,.372,.301,.73).scale.z=.68;
 round(figure,bronze,0,2.415,-.01,.406,.15,.244);
 cylinder(figure,bronze,0,1.378,0,.326,.443,1.05,22,.375,around-.75).scale.z=.76;
 for(const s of [-1,1]){
  beam(figure,patina,[s*.161,.875,.314],[s*.122,1.91,.227],.035,.028);
  beam(figure,patina,[s*.127,1.91,.225],[s*.28,2.41,.189],.085,.047);
  beam(figure,bronze,[s*.234,2.394,.21],[s*.105,2.534,.173],.116,.056);
  beam(figure,glint,[s*.263,2.425,.218],[s*.13,1.9,.25],.012,.012);
  beam(figure,patina,[s*.272,1.877,.158],[s*.342,.87,.207],.026,.038);
  const arm=group(figure,s*.397,-.008);
  round(arm,bronze,0,2.353,0,.135,.161,.164);
  const elbow=[s*.085,1.924,s===1?.056:.135];
  const wrist=s===1?[.034,1.435,.217]:[.201,1.867,.339];
  function sleeve(a,b,r1,r2){
   const u=new T.Vector3(...a),v=new T.Vector3(...b),m=u.clone().lerp(v,.5);
   const sleeve=cylinder(arm,bronze,m.x,m.y,m.z,r1,r2,u.distanceTo(v),9);
   sleeve.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());
   return sleeve
  }
  sleeve([0,2.36,0],elbow,.137,.117);
  round(arm,bronze,...elbow,.12,.123,.121);
  const fore=sleeve(elbow,wrist,.12,.09);
  const cuff=cylinder(arm,patina,...wrist,.088,.086,.065,10);cuff.quaternion.copy(fore.quaternion);
 }
 round(figure,patina,.407,1.314,.22,.073,.13,.078).rotation.z=-.15;
 round(figure,bronze,.354,1.359,.27,.041,.068,.035);
 round(figure,patina,-.063,1.883,.344,.14,.076,.07);
 round(figure,bronze,-.073,1.934,.366,.098,.032,.048);
 for(let i=0;i<5;i++)round(figure,glint,0,1.984+.084*i,.254,.017,.017,.012);
 cylinder(figure,fold,0,2.576,0,.102,.149,.19);
 cylinder(figure,patina,0,2.529,0,.163,.179,.078).scale.z=.92;
 for(const s of [-1,1])round(figure,fold,s*.067,2.499,.183,.081,.056,.046);
 round(figure,bronze,0,2.806,.017,.164,.223,.181);
 round(figure,fold,0,2.898,-.041,.171,.144,.171);
 round(figure,patina,0,2.966,-.048,.153,.077,.149);
 for(const s of [-1,1]){
  round(figure,fold,s*.144,2.84,-.076,.044,.115,.092);
  round(figure,bronze,s*.159,2.788,.006,.03,.056,.044)
 }

 // Low clipped planting bed. Keep the entry path in front of the plinth open.
 let seed=7127;
 const next=()=>((seed=seed*16807%2147483647)/2147483647);
 const leaves=[0x305a39,0x456b34,0x4c743c,0x678745],petals=[0xf1d187,0xffefdc,0xc57365];
 const bed=post(memorial,0x6a5742,0,.034,0,3.98,.084);bed.scale.z=1.89;
 for(let j=0;j<28;j++){
  const a=j*around/28,b=(j+1)*around/28;
  beam(memorial,shade,[4.05*sin(a),.106,1.99*cos(a)],[4.05*sin(b),.106,1.99*cos(b)],.14,.158);
  if(cos(a)>.9)continue;
  const x=3.42*sin(a),z=1.46*cos(a);
  for(let l=0;l<3;l++){
   const h=.33+next()*.23;
   node(memorial,leaf,leaves[(j+l)%4],x+(next()-.5)*.64,h*.82,z+(next()-.5)*.46,.57,h,.43)
  }
  for(let l=0;l<4;l++)node(memorial,leaf,petals[(j+l)%3],3.76*sin(a)+next()*.27,.32+next()*.29,1.70*cos(a)+next()*.15,.083,.062,.073)
 }

 // Old Gym. Its narrow, northeast end is the public entrance. These
 // dimensions follow the local footprint of FIS 7, including the diagonal
 // corner bays. All offsets here are metres in the rotated facade frame.
 const brick=0x934936,trim=0x9f513a,recess=0x673629,lintel=0xe4d7c2;
 const slate=0x424854,zinc=0x31363e,copper=0x64615d,jade=0x23483e;
 // Separate the panes from the brick batch so the campus lighting system
 // can illuminate them at dusk while the wooden tracery stays dark.
 const panes=document.createElement('canvas');panes.width=64;panes.height=128;
 const paneCtx=panes.getContext('2d'),gradient=paneCtx.createLinearGradient(0,0,16,128);
 gradient.addColorStop(0,'#5d707f');gradient.addColorStop(.54,'#334b55');gradient.addColorStop(1,'#19232c');
 paneCtx.fillStyle=gradient;paneCtx.fillRect(0,0,64,128);
 const paneMap=new T.CanvasTexture(panes);paneMap.colorSpace=T.SRGBColorSpace;
 const glass=new T.MeshLambertMaterial({name:'glass',map:paneMap});
 const wall=(...a)=>box(gym,...a);
 wall(stone,0,.33,-.55,13.17,.66,25.41);
 wall(brick,0,4.36,-.55,13.06,7.46,25.30);
 for(const [y,h,c] of [[.67,.11,lintel],[7.52,.12,trim],[7.94,.13,edge],[8.1,.19,light],[8.28,.18,lintel],[8.4,.08,zinc]])
  wall(c,0,y,-.55,y<8?13.29:13.71,h,y<8?25.54:25.95);
 taper(gym,slate,0,9.81,-.55,13.57,2.78,25.8,.78);
 wall(zinc,0,11.22,-.55,10.7,.12,20.2);
 wall(slate,0,11.34,-.55,10.46,.15,19.95);
 function sash(face,x,y,z,w,h){
  box(face,recess,x,y,z,w+.26,h+.24,.11);
  box(face,lintel,x,y,z+.044,w+.132,h+.14,.094);
  box(face,glass,x,y,z+.097,w,h,.05);
  box(face,zinc,x,y,z+.14,.045,h,.045);
  for(const t of [-.25,0,.25])box(face,zinc,x,y+t*h,z+.14,w,t===0?.075:.035,.035);
  box(face,light,x,y-h/2-.06,z+.055,w+.27,.13,.25);
  const archY=y+h/2+.11;
  for(let i=0;i<7;i++){
   const at=t=>[x+(t-.5)*(w+.27),archY+Math.sin(PI*t)*.115,z+.103];
   beam(face,trim,at(i/7),at((i+1)/7),.144,.113)
  }
 }
 function rose(o,x,y,z,r,spokes){
  const disc=cylinder(o,glass,x,y,z,r,r,.105,32);disc.rotation.x=PI/2;
  const rim=(ratio,radius,color,d)=>node(o,new T.TorusGeometry(r*ratio,radius,6,32),color,x,y,z+d,1,1,1);
  rim(1.08,r*.125,recess,.035);
  rim(1,r*.069,lintel,.093);
  rim(.92,r*.047,zinc,.108);
  for(let i=0;i<spokes;i++){
   const a=i*around/spokes;
   beam(o,copper,[x,y,z+.087],[x+r*.91*sin(a),y+r*.91*cos(a),z+.087],.052,.046)
  }
  if(spokes){rim(.21,.044,copper,.102);round(o,light,x,y,z+.105,.071,.071,.044)}
 }
 function gable(face,c,x,y,z,w,h,d){
  const shape=new T.Shape();
  shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();
  node(face,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,x,y,z-d,1,1,1);
  for(const s of [-1,1]){
   const u=x+s*w*.26;
   for(const [offset,color,b,depth] of [[.029,light,.243,.31],[.218,slate,.112,d+.25]])
    box(face,color,u,y+h*.48+offset,z+(color===light?.184:.12)-depth/2,Math.hypot(w*.52,h*1.04),b,depth).rotation.z=-s*Math.atan2(h,w/2);
  }
 }
 function corbels(o,x,y,z,count,step){
  for(let j=0;j<count;j++)box(o,trim,x+(j-(count-1)/2)*step,y,z,.177,.36,.23)
 }
 for(const s of [-1,1]){
  // The long walls on either side of the gym alternate recessed sashes
  // and projecting brick piers. Four dormers break the slope above them.
  const side=group(gym,s*6.53,-.55,s*PI/2);
  for(let j=-2;j<=2;j++){
   sash(side,j*3.87,4.09,.018,1.10,4.28);
   corbels(side,j*3.87,7.32,.039,6,.39)
  }
  for(let j=-1.5;j<2;j++){
   const x=j*3.87;
   box(side,trim,x,4.07,.077,.56,6.86,.26);
   box(side,light,x,9.39,-.61,1.43,1.79,1.82);
   box(side,glass,x,9.38,.315,.9,1.41,.062);
   box(side,zinc,x,9.39,.37,.067,1.42,.055);
   box(side,zinc,x,9.39,.37,.93,.078,.055);
   gable(side,lintel,x,10.28,.36,1.49,.55,1.99)
  }
  sash(gym,s*2.86,3.76,12.118,.78,3.49);
  corbels(gym,s*2.82,7.31,12.15,5,.395)
 }
 const rear=group(gym,0,-13.2,PI);
 for(let j=-1;j<=1;j++){
  sash(rear,j*2.69,4.06,.018,1.12,4.29);
  corbels(rear,j*2.69,7.31,.052,5,.389)
 }

 // Central stepped gable, wheel window, glazed double doors and railings.
 wall(brick,0,4.14,12.96,3.44,8.28,2);
 gable(gym,brick,0,8.28,13.96,3.73,2.09,3.47);
 for(const s of [-1,1]){
  wall(trim,s*1.591,4.26,13.976,.32,8.06,.19);
  wall(edge,s*1.59,.63,13.984,.39,1.25,.25);
  for(let j=1;j<=4;j++)wall(trim,s*.316*j,9.54-.35*j,14.007,.138,.72,.107)
 }
 wall(trim,0,9.58,14.005,.21,1.42,.12);
 rose(gym,0,6.09,14.014,.926,8);
 wall(stone,-4.13,.399,13.51,4.89,.798,2.87);
 wall(light,-4.13,.812,13.51,4.97,.079,2.96);
 for(let j=0;j<4;j++)post(gym,0x263838,-2-j*1.428,1.335,14.87,.032,.978);
 wall(0x263838,-4.146,1.822,14.87,4.386,.058,.058);
 wall(lintel,0,2.797,14.028,2.31,3.78,.18);
 wall(recess,0,2.78,14.156,2.132,3.81,.09);
 for(const s of [-1,1]){
  const x=s*.509;
  wall(jade,x,2.396,14.208,.994,3,.093);
  for(const a of [-.204,.204]){
   for(const [y,h,c] of [[1.52,.79,jade],[2.855,1.577,glass]]){
    wall(zinc,x+a,y,14.258,.332,h,.042);
    wall(c,x+a,y,14.283,.266,h-.082,.024)
   }
  }
  wall(0xcda65f,s*.137,2.15,14.343,.042,.475,.088);
  wall(glass,x,4.263,14.215,.93,.505,.071);
  wall(zinc,x,4.26,14.276,.053,.519,.048)
 }
 // A full tread of level stone between the door and the upper riser.
 wall(edge,0,.468,14.378,3.46,.936,.472);
 for(let j=0;j<6;j++)wall(edge,0,.078*(j+1),16.318-j*.313,3.46,.156*(j+1),.326);
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)post(gym,0x263838,1.565*s,.64+.39*j,16.33-j*.781,.034,1.028);
  beam(gym,0x263838,[1.565*s,1.063,16.544],[1.565*s,1.937,14.751],.069)
 }

 // The left bay is the only octagonal stair tower. Its wall faces are
 // aligned to the survey edges. A flared slate mansard rises to a finial.
 const turret=group(gym,-6.5,12.05,PI/8);
 function band(c,y,r,h){post(turret,c,0,y,0,r,h)}
 band(brick,6.55,2.67,12.23);
 for(const [y,r,h,c] of [[.36,2.71,.72,stone],[.76,2.76,.11,lintel],[8.03,2.73,.119,stone],
   [8.16,2.81,.16,light],[8.30,2.83,.131,edge],[12.41,2.71,.15,trim],[12.61,2.84,.224,light],
   [12.82,2.93,.211,lintel],[12.98,3.01,.122,zinc]])band(c,y,r,h);
 for(let i=0;i<8;i++){
  const face=group(turret,0,0,i*PI/4-PI/8);
  if(i!==2&&i!==3&&i!==4){
   if(i===7){
    box(face,lintel,0,2.206,2.505,1.13,3.01,.092);
    box(face,jade,0,2.192,2.576,.995,2.93,.093);
    box(face,0xb29b69,.322,2.17,2.646,.052,.214,.062);
    box(face,stone,0,.359,2.945,1.74,.718,.953);
    for(let k=0;k<4;k++)box(face,edge,0,.072*(4-k),3.545+k*.271,1.74,.144*(4-k),.273)
   }else sash(face,0,3.31,2.485,.489,3.23);
   rose(face,0,6.25,2.513,.27,0);
   corbels(face,0,7.71,2.49,4,.36)
  }
  if(i%2===0)sash(face,0,10.02,2.485,.437,2.748);
  corbels(face,0,12.188,2.498,4,.35);
  for(const s of [-1,1])box(face,trim,s*.886,10.398,2.47,.174,4.135,.15)
 }
 const profile=[[13,2.81],[13.86,2.37],[15.54,1.965],[16.77,1.852],[16.9,1.97],[17.11,1.97],[17.93,.53],[18.13,.58],[18.53,.045]];
 for(let j=1;j<profile.length;j++){
  const [a,r0]=profile[j-1],[b,r1]=profile[j];
  cylinder(turret,j===5||j===7?zinc:slate,0,(a+b)/2,0,r1,r0,b-a,8);
  if(j<4||j===6)for(let k=0;k<8;k++){
   const t=k*PI/4;
   beam(turret,zinc,[sin(t)*r0,a,cos(t)*r0],[sin(t)*r1,b,cos(t)*r1],.06)
  }
 }
 round(turret,copper,0,18.11,0,.136,.153,.136);
 post(turret,zinc,0,18.525,0,.031,.85);
 box(turret,zinc,0,18.817,0,.15,.158,.15);

 // The three shorter bays are rectangular, each turned 45 degrees to
 // the main building. Their outer walls remain on the diagonal footprint.
 for(const [x,z,yaw] of [[6.10,11.60,PI/4],[6,-12.78,3*PI/4],[-6,-12.78,-3*PI/4]]){
  const bay=group(gym,x,z,yaw);
  box(bay,brick,0,4.11,0,3.96,8.22,2.55);
  for(const [y,h,c,r] of [[.35,.7,stone,.075],[.735,.12,lintel,.1],[7.95,.18,light,.21],[8.15,.23,lintel,.41],[8.325,.135,zinc,.51]])
   box(bay,c,0,y,0,3.96+r,h,2.55+r);
  sash(bay,0,3.64,1.286,.741,3.24);
  rose(bay,0,6.77,1.341,.282,0);
  box(bay,brick,0,7.792,1.383,2.918,.994,.279);
  gable(bay,brick,0,8.271,1.524,3.27,1.24,1.54);
  for(let j=-3;j<=3;j++)box(bay,trim,j*.357,8.92-Math.abs(j)*.276,1.573,.193,.527,.118);
  for(const s of [-1,1]){
   box(bay,trim,s*1.648,4.208,1.29,.307,6.952,.209);
   const flank=group(bay,s*1.98,0,s*PI/2);
   corbels(flank,0,7.53,.035,5,.41);
   box(flank,trim,-s*1.069,4.208,.043,.282,6.952,.185)
  }
  taper(bay,slate,0,8.785,0,4.23,.87,2.95,.758);
  taper(bay,slate,0,10.18,0,3.206,1.93,2.236,.507);
  box(bay,zinc,0,11.21,0,1.785,.15,1.26);
  taper(bay,slate,0,11.73,0,1.77,.9,1.24,.26);
  box(bay,zinc,0,12.235,0,.747,.119,.557);
  post(bay,zinc,0,12.946,0,.052,1.392);
  cylinder(bay,copper,0,12.48,0,.119,.27,.414,8);
  cylinder(bay,zinc,0,12.911,0,.26,.094,.313,8);
  cylinder(bay,zinc,0,13.249,0,.026,.26,.364,8)
 }
}

// West End approach beside the Old Gym. Keep the drive open to walkers and
// carts. The return walls, plantings and lettering are fitted to the model.
function admissionsEntrance(root,box,post,node,group){
 const gate=group(root,oldGymBoundary.x,oldGymBoundary.z,oldGymBoundary.a);
 const {PI,sin,cos}=Math;
 const stone=0xd2c7b4,cap=0xeaddc3,sill=0xc6ba9e,base=0x938a7b;
 const iron=0x242d2b,gold=0xc4a060,green=0x233a35;
 const tile=new T.PlaneGeometry(),coin=new T.CylinderGeometry(1,1,1,40),gem=new T.IcosahedronGeometry(1,0);
 const leaf=new T.IcosahedronGeometry(1,1);
 const block=(...v)=>box(gate,...v);
 function inscription(word,width,height,fg,bg,size,weight=500) {
   const c=document.createElement('canvas');c.width=width;c.height=height;
   const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=weight+' '+size+'px Georgia,serif';
   ctx.fillStyle=fg;ctx.fillText(word,width/2,height*.542,width*.957);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
   return new T.MeshLambertMaterial({map});
 }
 const letters=inscription('V A N D E R B I L T',1536,180,'#453f36','#e8d9bd',129);
 const emblem=inscription('V',192,192,'#e3bf76','#202825',175,600);
 const wayfinding=inscription('Old Gym   ›',768,160,'#fff4dc','#223732',108);
 const arrivals=inscription('ADMISSIONS',768,142,'#eed296','#223732',87,600);
 let state=1972;
 function random(){state=state*16807%2147483647;return state/2147483647}
 function face(mat,x,y,z,w,h,k=1){
  node(gate,tile,mat,x,y,z*k,w,h,1).rotation.y=k<0?PI:0;
 }
 function pillar(x,wide,height,main){
  const layers=main?9:6;
  block(base,x,.115,0,wide+.16,.23,wide+.16);
  block(sill,x,.282,0,wide+.09,.128,wide+.09);
  block(base,x,height*.5,0,wide-.036,height-.47,wide-.036);
  const dh=(height-.687)/layers;
  for(let k=0;k<layers;k++){
   const c=[0xd6cbb7,0xd2c8b5,0xcfc5b1,0xdacfbf][k%4];
   block(c,x,.352+(k+.5)*dh,0,wide,dh-.009,wide);
  }
  for(const [cy,h,b,c] of [[.344,.07,.07,sill],[.237,.156,.208,cap],[.126,.065,.133,stone],[.059,.077,.22,cap]]){
   block(c,x,height-cy,0,wide+b,h,wide+b);
  }
  if (!main)return;
  for(const k of [-1,1]){
   const d=wide/2;
   for(const [r,b,c] of [[.398,.038,iron],[.377,.063,gold],[.352,.074,0x202825]]){
     node(gate,coin,c,x,2.21,k*(d+b),r,.04,r).rotation.x=PI/2;
   }
   face(emblem,x,2.21,d+.097,.48,.48,k);
  }
 }
 for(const k of [-1,1]){
  pillar(4.5*k,1.22,3.35,true);
  pillar(11.5*k,1,2.4,false);
  const x=k*8;
  block(base,x,.156,0,6.03,.312,.84);
  block(sill,x,.481,0,6.03,.338,.742);
  block(stone,x,1.015,0,6.03,.746,.691);
  block(sill,x,1.422,0,6.03,.088,.76);
  block(cap,x,1.54,0,6.14,.158,.84);
  for(const s of [-1,1]){
   block(cap,x,1.017,.362*s,5.55,.695,.046);
   face(letters,x,1.012,.397,5.49,.645,s);
  }
  for(let j=0;j<5;j++)block(base,k*(5.3+j*1.27),.462,.373,.02,.29,.012);
  // Wrought-iron outer railings and upright finials.
  block(sill,k*14.75,.099,0,5.5,.192,.35);
  for(const y of [.285,1.29,1.44])block(iron,k*14.75,y,0,5.5,.056,.073);
  for(let j=0;j<28;j++){
   const u=k*(12.04+j*.2);
   post(gate,iron,u,.859,0,.023,1.378);
   node(gate,gem,iron,u,1.58,0,.052,.097,.052);
  }
  // Layered shrubs and a line of flowers in front of each engraved wall.
  block(0x55483a,x,.05,1.14,6.04,.091,1.47);
  for(let j=0;j<18;j++){
   const u=k*(5.2+j*.33);
   node(gate,leaf,j%3?0x435a2f:0x34542d,u,.243,.91,.46,.273+random()*.132,.491);
   node(gate,leaf,0x637836,u,.135,1.521,.35,.175,.33);
   for(let i=0;i<5;i++)node(gate,gem,[0xe6ab32,0xf1c44a,0xf7e7ce][i%3],u+.26*(random()-.5),.279+.091*random(),1.492+.388*(random()-.5),.065,.048,.063);
  }
  for(let j=0;j<8;j++)node(gate,leaf,j%2?0x475f2e:0x385732,k*(12.08+j*.69),.43,.72,.63,.79+random()*.32,.58);
  // Delineate the drive and space the lamps clear of its centerline.
  block(sill,k*2.78,.057,-11.6,.16,.11,23.4);
  for(const v of [-11.5,-24.5]){
   const u=k*4.97;
   post(gate,iron,u,.415,v,.134,.83);
   post(gate,iron,u,2.219,v,.054,3.254);
   post(gate,iron,u,3.702,v,.222,.144);
   post(gate,0xffedc3,u,4.019,v,.207,.557);
   post(gate,iron,u,4.32,v,.268,.077);
   node(gate,new T.ConeGeometry(.285,.221,8),iron,u,4.465,v,1,1,1);
  }
 }
 // Small wayfinding sign on the Old Gym side of the road.
 const x=6.12,z=-12.4;
 for(const u of [-1.12,1.12])block(iron,x+u,1.02,z,.082,2.04,.082);
 block(green,x,1.53,z,2.76,1.29,.146);
 block(gold,x,2.172,z,2.76,.055,.163);
 face(arrivals,x,1.776,z+.081,2.61,.481);
 face(wayfinding,x,1.264,z+.081,2.56,.53);
}
