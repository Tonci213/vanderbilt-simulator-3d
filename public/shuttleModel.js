// Original cutaway shuttle geometry, in metres. Forward = -Z. The VU fleet's
// white roof / gold cab and VUMC's blue stripe are independent liveries.
// Photo references: news.vanderbilt.edu/files/Vandyride-front-shot-600x469.png
// and vumc-reporter.s3.amazonaws.com/uploads/purple-route-1-tease.jpg.
import * as T from './three.module.min.js';
import {chairs} from './shuttleBoard.js';
import {student} from './studentModel.js';

const halfPI=Math.PI/2;
const colors={
  shell:'#fff9ec', cab:'#c19869', gold:'#b28a57', ink:'#20252c', frame:'#323b42',
  tire:'#16191c', chrome:'#b9c6cd', led:'#ffe7ab', amber:'#fda232', navy:'#23395c', red:'#d6412c'
};
const {shell,ink,frame,tire,chrome,led,amber,navy,red}=colors;
const cube=new T.BoxGeometry(), tube=new T.CylinderGeometry(1,1,1,12),
      wheel=new T.CylinderGeometry(1,1,1,24), plane=new T.PlaneGeometry();
const paint=new T.MeshLambertMaterial(), light=new T.MeshBasicMaterial(),
      glass=new T.MeshBasicMaterial({color:'#50859d',transparent:true,opacity:.21,depthWrite:false});
const labels=new Map();
function sign(key,width,height,draw) {
  if(labels.has(key))return labels.get(key);
  const c=document.createElement('canvas');
  c.width=width;c.height=height;
  const g=c.getContext('2d');
  g.textAlign='center';g.textBaseline='middle';
  draw(g,width,height);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  // Outward-facing reflection. The inward facing glass stays clear for riders.
  const m=new T.MeshBasicMaterial({map,...(key==='window'?{transparent:true,opacity:.46,depthWrite:false}:{})});
  labels.set(key,m);return m;
}
function print(g,text,font,x,y,w,c) {
  g.fillStyle=c;g.font=font;g.fillText(text,x,y,w);
}
function routeBoard(vu) {
  return sign('marquee-'+vu,512,96,(g,w,h)=>{
    g.fillStyle='#171a19';g.fillRect(0,0,w,h);
    print(g,vu?'VANDYRIDE':'VUMC', 'bold 74px monospace',w/2,52,w-26,'#ffbd55');
    g.fillStyle='#22160699';
    for(let x=0;x<w;x+=5)g.fillRect(x,0,1,h);
    for(let y=0;y<h;y+=5)g.fillRect(0,y,w,1);
  });
}
// Reading order stays left-to-right on either face. The graphic alone
// follows the chassis, with its gold bolt always pointing to the rear.
function stripe(vu,right=false) {
  return sign('stripe-'+vu+right,1280,184,(g,w,h)=>{
    const ramp=g.createLinearGradient(0,0,0,h);
    ramp.addColorStop(0,vu?'#956d46':'#172641');
    ramp.addColorStop(.53,vu?'#b48b5f':'#263d60');
    ramp.addColorStop(1,vu?'#97724e':'#192c4d');
    g.fillStyle=ramp;g.fillRect(0,0,w,h);
    if(vu){
      g.save();
      if(right){g.translate(w,0);g.scale(-1,1)}
      g.fillStyle='#1b1e22';
      g.beginPath();g.moveTo(599,0);g.lineTo(w,0);g.lineTo(w,h);g.lineTo(498,h);g.fill();
      g.fillStyle='#dcaa5c';g.beginPath();
      for(const [x,y] of [[572,0],[685,0],[612,84],[715,84],[495,184],[555,110],[464,110]])g.lineTo(x,y);
      g.fill();g.restore();
      const x=right?1045:235,y=right?279:1000;
      print(g,'V','bold 144px Georgia, serif',x-143,98,113,'#fffbeb');
      print(g,'VANDERBILT','bold 45px Georgia, serif',x+60,75,274,'#fffaf5');
      print(g,'UNIVERSITY','32px Georgia, serif',x+60,123,254,'#fffaf5');
      print(g,'VandyRide','bold 86px sans-serif',y,68,428,'#fffcf5');
      print(g,'100% ELECTRIC','bold 44px sans-serif',y,139,422,'#ebbb72');
    }else{
      print(g,'VANDERBILT','bold 52px Georgia, serif',399,69,376,shell);
      print(g,'V','bold 94px Georgia, serif',640,65,76,'#ddc394');
      print(g,'UNIVERSITY','bold 52px Georgia, serif',881,69,376,shell);
      print(g,'M E D I C A L   C E N T E R','bold 36px Georgia, serif',640,138,700,shell);
    }
  });
}
function rearBoard(vu){
  return sign('rear-'+vu,768,76,(g,w,h)=>{
    g.fillStyle=vu?'#191e22':navy;g.fillRect(0,0,w,h);
    print(g,vu?'VandyRide   •   100% ELECTRIC':'VANDERBILT UNIVERSITY MEDICAL CENTER','bold 48px sans-serif',w/2,h/2,w-26,vu?'#f1c47f':shell)
  })
}
function port(){
  return sign('cab-vumc',360,112,(g,w,h)=>{
    g.fillStyle=shell;g.fillRect(0,0,w,h);
    print(g,'VUMC','bold 85px Georgia, serif',w/2,h/2,w-12,navy)
  });
}
function sideWindow(){
  return sign('window',256,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    for(const [k,c] of [[0,'#0d1c29'],[.49,'#3f6278'],[.51,'#325268'],[1,'#0f1a25']])grad.addColorStop(k,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.fillStyle='#accfe836';g.beginPath();g.moveTo(0,211);g.lineTo(89,0);g.lineTo(114,0);g.lineTo(12,256);g.lineTo(0,256);g.fill();
    g.beginPath();g.moveTo(24,256);g.lineTo(123,0);g.lineTo(131,0);g.lineTo(32,256);g.fill()
  })
}
function stopBoard(name){
  return sign('stop-'+name,448,528,(g,w,h)=>{
    g.fillStyle=shell;g.fillRect(0,0,w,h);
    g.fillStyle=ink;g.fillRect(5,5,w-10,239);
    g.fillStyle='#e8be6e';g.fillRect(5,244,w-10,10);
    // Transit pictogram drawn here, so a missing emoji font cannot hide it.
    g.fillStyle=shell;g.fillRect(160,32,128,108);
    for(const x of [174,245]){
      g.fillRect(x,134,28,18);
      g.fillStyle=ink;g.fillRect(x,113,28,11);g.fillStyle=shell;
    }
    g.fillStyle=ink;g.fillRect(171,60,106,39);g.fillRect(193,42,62,8);
    print(g,'VandyRide','bold 68px sans-serif',224,202,390,shell);
    const words=String(name).trim().split(/\s+/);
    let i=0;while(i<words.length-1&&words.slice(0,i+1).join(' ').length<14)i++;
    if(words.join(' ').length<15||!i)print(g,words.join(' '),'bold 50px sans-serif',224,338,399,ink);
    else {
      print(g,words.slice(0,i).join(' '),'bold 49px sans-serif',224,307,398,ink);
      print(g,words.slice(i).join(' '),'bold 49px sans-serif',224,367,398,ink);
    }
    g.fillStyle='#e6d2a6';g.fillRect(16,421,w-32,84);
    print(g,'Passio GO!','bold 42px sans-serif',224,465,372,ink);
  });
}
// Batch panels with the same surface into a single draw, including all seats.
// Doors are separate hinged batches so the opening is a physical gap.
function parts(group) {
  const batches=new Map(),p=new T.Object3D();
  function put(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const mat=color.isMaterial?color:paint;
    const key=shape.id+'/'+mat.id;
    if(!batches.has(key))batches.set(key,{mat,shape,items:[]});
    p.position.set(x,y,z);p.scale.set(w,h,d);
    p.rotation.set(rx,ry,rz);p.updateMatrix();
    batches.get(key).items.push([p.matrix.clone(),mat===paint?new T.Color(color):null]);
  }
  const box=(...args)=>put(cube,...args);
  const post=(c,x,y,z,r,h,rx=0,rz=0)=>put(tube,c,x,y,z,r,h,r,rx,0,rz);
  const mark=(m,x,y,z,w,h,ry=0)=>put(plane,m,x,y,z,w,h,1,0,ry);
  const finish=()=>{
    for(const {items,shape,mat} of batches.values()){
      const mesh=new T.InstancedMesh(shape,mat,items.length);
      for(let i=0;i<items.length;i++){
        mesh.setMatrixAt(i,items[i][0]);
        if(items[i][1])mesh.setColorAt(i,items[i][1]);
      }
      mesh.castShadow=mesh.receiveShadow=mat===paint;
      group.add(mesh);
    }
  };
  return {put,box,post,mark,finish};
}
export function makeStop(name){
  const g=new T.Group(),{box,post,mark,finish}=parts(g);
  post(ink,0,1.45,0,.046,2.9);
  post(frame,0,.08,0,.146,.16);
  post(ink,0,.22,0,.086,.25);
  post(chrome,0,1.57,0,.052,.055);
  box(ink,0,2.33,0,.915,1.078,.092);
  for(const s of [-1,1])mark(stopBoard(name),0,2.33,.049*s,.886,1.043,s<0?Math.PI:0);
  finish();return g;
}

// Eye points are in front of the avatar mesh. Sight lines cross the centres
// of the front windshield and two separate, unobstructed window bays.
export const seatViews=[
  {seat:[.392,1.946,-.09],lookAt:[-.02,1.715,-3.12]},
  {seat:[-.895,1.946,.965],lookAt:[-3.4,1.75,-1.04]},
  {seat:[.895,1.946,2.02],lookAt:[3.55,1.78,.20]}
];

function person(variant,avatar,driver=false) {
  const root=new T.Group();
  const rig=student(root,variant,'cart',avatar);
  const {sides,torso,head}=rig;
  torso.rotation.x=driver?-.08:.045;
  head.rotation.y=driver?0:variant%2?.21:-.18;
  for(const limb of sides){
    limb.thigh.rotation.x=1.458;
    limb.calf.rotation.x=-1.50;
    limb.shoe.rotation.x=.042;
    limb.shoulder.rotation.x=driver?.98:.265;
    limb.shoulder.rotation.z=.07*limb.s;
    limb.arm.rotation.x=driver?.88:1.00;
    limb.arm.rotation.z=-.24*limb.s;
  }
  rig.pose(.1,{season:'fall'},null,0);
  root.userData.pose=rig.pose;
  root.userData.lower=t=>{
    torso.position.z=(root.userData.hasPack?-.115:0)*t;
    torso.rotation.x=.045*t-.2*Math.sin(t*Math.PI);
    for(const limb of sides){
      limb.thigh.rotation.x=1.458*t;
      limb.calf.rotation.x=-1.50*t;
      limb.shoulder.rotation.x=.265*t;
      limb.arm.rotation.x=.26+.74*t
    }
  };
  return root;
}
// Reuse the rig on seat changes, and dispose only its private geometry and
// bone texture on alighting. studentModel owns the shared clothing material.
export function setPassenger(bus,seatIndex,avatar,climate,pose) {
  const state=bus.userData;
  const key=avatar&&JSON.stringify(avatar);
  if(state.passenger&&(!avatar||key!==state.profile)){
    bus.remove(state.passenger);
    state.passenger.traverse(m=>{
      if(m.isSkinnedMesh){m.geometry.dispose();m.skeleton.dispose()}
    });
    state.passenger=null;
  }
  if(!avatar)return;
  if(!state.passenger){
    state.passenger=person(0,avatar);
    state.profile=key;bus.add(state.passenger);
  }
  const [x,z]=chairs[seatIndex]||chairs[0];
  const sit=pose?.sit??1;
  state.passenger.position.set(pose?.x??x,1.246+.383*(1-sit),pose?.z??z);
  state.passenger.userData.lower(sit);
  state.passenger.userData.pose(.2,climate||{season:'fall'},null,0);
}
function seated(bus,variant,x,y,z,driver=false) {
  const rider=person(variant,null,driver);
  rider.position.set(x,y,z);bus.add(rider);
  return rider;
}

function entryDoors(bus) {
  const leaves=[-1,1].map(s=>{
    const leaf=new T.Group();
    leaf.name=s<0?'Boarding leaf aft':'Boarding leaf fore';
    leaf.position.set(1.22,0,-1.6-s*.515);bus.add(leaf);
    const {box,finish}=parts(leaf);
    box(glass,0,1.54,s*.2575,.021,2.34,.455);
    for(const z of [.022,.491])box(ink,0,1.54,s*z,.055,2.41,.045);
    for(const y of [.383,1.50,2.685])box(ink,0,y,s*.2575,.054,.09,.502);
    box(chrome,.029,1.54,s*.019,.016,2.35,.021);
    box(amber,.03,.398,s*.2575,.012,.017,.435);
    finish();
    return {leaf,s};
  });
  return amount=>{
    const a=T.MathUtils.clamp(amount,0,1)*1.475;
    for(const {leaf,s} of leaves)leaf.rotation.y=a*s;
  };
}
function cabin({box,mark,post},vu){
  const coat=vu?colors.gold:navy;
  // A continuous sill on the driver's side, with an open stairwell opposite.
  box(frame,-.32,.613,1.005,1.76,.181,6.29);
  box(frame,.885,.613,1.54,.65,.181,5.22);
  box('#595d5c',-.32,.711,1.005,1.755,.025,6.29);
  box('#595d5c',.885,.711,1.54,.65,.025,5.22);
  box(ink,0,.368,1.025,1.54,.294,5.67);
  for(const s of [-1,1]){
    const x=s*1.187,front=s<0?-2.14:-1.085;
    const z=(4.155+front)/2,l=4.155-front;
    box(coat,x,1.085,z,.105,.878,l);
    box(vu?coat:shell,x,.50,z,.106,.313,l);
    box(chrome,1.238*s,.688,z,.018,.046,l);
    box(ink,1.24*s,1.48,z,.018,.052,l);
    mark(stripe(vu,s>0),1.251*s,1.095,z,l-.035,.706,s*halfPI);
    for(const delta of [.018,l-.018])box(chrome,1.246*s,1.083,front+delta,.027,.778,.018);
    // Reflective edge tape, small access hatches and the metal rub rail.
    for(let i=0;i<3;i++)box(chrome,1.249*s,.609,front+.18+i*.161,.023,.034,.111);
    for(const u of [.08,1.44,3.36])box(frame,1.245*s,.502,front+u,.016,.29,.012);
    box(chrome,1.253*s,.621,front+.75,.021,.048,.165);
    box('#d8ddd7',1.126*s,1.093,z,.034,.791,l);
    box(frame,1.107*s,1.48,z,.06,.041,l);
    // Four large picture windows, each with a sliding upper ventilator.
    const n=s<0?5:4,bay=l/n;
    for(let i=0;i<n;i++){
      const mid=front+bay*(i+.5);
      box(glass,x,2.073,mid,.02,1.109,bay-.075);
      mark(sideWindow(),1.208*s,2.073,mid,bay-.084,1.064,s*halfPI);
      for(const side of [-1,1]){
        for(const y of [1.571,2.574])box(ink,x,y,mid+side*(bay/2-.07),.087,.128,.066,side*(y<2?-.82:.82))
      }
      for(const edge of [-1,1])box(ink,x,2.073,mid+edge*(bay/2-.02),.087,1.126,.043);
      for(const y of [1.535,2.397,2.611])box(ink,x,y,mid,.094,.045,bay);
      box(frame,x,2.505,mid,.05,.23,.027);
      box(chrome,x-s*.044,2.397,mid,.043,.013,bay-.08);
    }
    for(const end of [front,4.117])box(shell,x,2.106,end,.094,1.175,.096);
    for(const zz of [front+.13,1.11,3.968])box(amber,1.244*s,.52,zz,.02,.065,.111);
    box(shell,x,2.81,1.003,.108,.367,6.31);
    box(shell,1.116*s,3.041,1.005,.185,.228,6.31,0,0,s*.58);
    box('#bfc4c6',1.245*s,2.963,1.008,.037,.038,6.31);
    for(const u of [-1.92,4.0])box(u<0?amber:red,1.245*s,2.883,u,.042,.06,.145);
    box('#c2c6bd',.97*s,2.741,1.12,.385,.134,5.95);
    box(light,.885*s,2.662,1.126,.069,.019,5.882);
    post(chrome,.697*s,2.571,1.082,.019,5.882,halfPI);
    for(const z of [-.91,.14,1.19,2.24,3.29]){
      post(chrome,.697*s,2.66,z,.017,.201);
      box('#e3b958',.697*s,2.462,z,.035,.20,.034);
      box(amber,.697*s,2.356,z,.049,.042,.163);
    }
  }
  box(shell,0,3.092,1.005,2.145,.205,6.31);
  box('#eee9d8',0,2.889,1.034,2.241,.236,6.22);
  box(shell,0,3.212,2.95,1.34,.073,1.455);
  for(let i=0;i<8;i++)box(frame,0,3.252,2.55+i*.119,.77,.013,.051);
  // Rooftop air intake and paired fans.
  for(const x of [-.345,.345]){
    post(chrome,x,3.211,-.822,.318,.04);
    post(frame,x,3.24,-.822,.274,.035);
    for(let j=0;j<8;j++)box(chrome,x,3.261,-.822,.527,.016,.013,0,j*Math.PI/8);
    post(shell,x,3.274,-.822,.057,.024)
  }
  // Rear exit, inset window, lights and bumper.
  box(coat,0,.995,4.119,2.31,1.30,.081);
  box(shell,0,2.388,4.119,2.295,1.565,.081);
  box(ink,0,1.67,4.166,1.044,2.25,.023);
  box(coat,0,1.67,4.183,.99,2.19,.019);
  box(ink,0,2.097,4.196,.937,1.012,.019);
  box('#416071',0,2.097,4.208,.849,.914,.011);
  box(chrome,.339,1.438,4.206,.16,.037,.033);
  mark(rearBoard(vu),0,2.905,4.182,1.61,.173);
  for(const x of [-.125,0,.125])box(red,x,3.084,4.178,.082,.044,.028);
  box(ink,0,.801,4.213,.432,.228,.022);
  box(shell,0,.801,4.229,.39,.192,.016);
  box(ink,0,.801,4.241,.292,.044,.015);
  for(const y of [1.04,1.93,2.524])box(chrome,-.521,y,4.189,.07,.187,.044);
  box(ink,0,.344,4.154,2.385,.154,.192);
  box(chrome,0,.317,4.228,2.31,.055,.04);
  for(const s of [-1,1]){
    box(ink,.958*s,.967,4.169,.183,.668,.037);
    for(const v of [-1,1])box(frame,.783*s+v*.021,1.932,4.166,.014,.67,.014);
    box(chrome,.783*s,2.272,4.166,.082,.026,.016);
    for(const z of [-3.36,2.575]){
      const x=(z<0?1.011:1.26)*s;
      // Light catches the raised wheel arch. Keep tyres below the sill.
      for(let j=0;j<18;j++){
        const a=Math.PI*(j+.5)/18;
        box(z<0?ink:frame,x,.434+.472*Math.sin(a),z+.472*Math.cos(a),.095,.09,.092,-a);
        box(z<0?(vu?colors.cab:shell):chrome,x+.013*s,.434+.52*Math.sin(a),z+.52*Math.cos(a),.106,.048,.099,-a)
      }
      box(ink,x*.92,.334,z+.484,.244,.419,.053,-.14)
    }
    for(const [i,c] of [shell,red,amber,red].entries())post(c,.958*s,.746+i*.146,4.196,.066,.025,halfPI);
    box(red,.944*s,2.922,4.178,.211,.068,.055);
  }
  // Gold stair nosing leads to the aisle. The dark validator faces the curb.
  for(let i=0;i<3;i++){
    const x=1.086-.255*i,y=.304+.202*i;
    box(frame,x,y-.048,-1.6,.269,.112,1);
    box(amber,x+.126,y+.006,-1.6,.027,.025,.99);
    box(ink,x-.118,y+.087,-1.6,.021,.184,1);
  }
  for(const z of [-2.073,-1.128])post(chrome,.646,1.521,z,.026,1.686);
  post(amber,.646,1.42,-2.073,.034,.745);
  box(ink,.846,1.189,-2.023,.421,.047,.061);
  box('#101418',1.035,1.31,-1.99,.1,.295,.191);
  for(let i=0;i<3;i++)box(chrome,1.089,1.273,-2.021+i*.031,.008,.052+.014*i,.008);
}

function front({box,post,mark,put},vu){
  const c=vu?colors.cab:shell;
  box(c,0,.889,-3.072,1.98,.746,1.918);
  box(c,0,1.223,-3.65,1.92,.202,.94,.092);
  box(c,0,1.185,-4.079,1.924,.155,.124,.30);
  box(c,0,1.164,-4.026,1.798,.091,.224,.39);
  for(const side of [-1,1]){
    box(frame,side*.613,1.367,-3.695,.013,.011,.838,.095);
    box(c,side*.813,1.308,-3.606,.301,.159,.912,.095,0,-.145*side)
  }
  box(c,0,1.295,-3.629,1.965,.129,.922,.095);
  box(ink,0,.828,-4.081,1.927,.644,.163);
  box(ink,0,.521,-4.107,1.996,.211,.266);
  box(chrome,0,.429,-4.121,1.973,.135,.256);
  for(let i=0;i<17;i++)box(frame,-.53+i*.066,.866,-4.165,.021,.523,.011);
  for(let i=0;i<7;i++)box(frame,0,.66+i*.073,-4.171,1.13,.012,.013);
  box(chrome,0,1.14,-4.174,1.088,.027,.032);
  box(ink,0,.454,-4.26,.386,.192,.041);
  box('#f6f1de',0,.454,-4.284,.348,.161,.014);
  box(ink,0,.457,-4.297,.271,.042,.012);
  for(const s of [-1,1]){
    box(ink,s*.545,.43,-4.252,.328,.057,.019);
    box(frame,s*.777,.948,-4.173,.389,.268,.046);
    box(chrome,s*.986,.813,-4.083,.029,.042,.169);
    box(c,s*.994,1.16,-4.002,.027,.167,.165)
  }
  box(chrome,0,.844,-4.177,1.976,.078,.036);
  box('#e4b864',0,.846,-4.203,.242,.069,.036);
  box('#e4b864',0,.846,-4.203,.123,.134,.036);
  box(ink,0,1.379,-3.17,1.91,.055,.172);
  for(let i=0;i<18;i++)box(frame,-.804+i*.095,1.413,-3.173,.039,.011,.098);
  box(ink,0,1.298,-3.09,1.896,.139,.46);
  box('#536372',0,1.381,-3.08,1.31,.037,.236);
  box(glass,0,1.867,-2.965,1.811,1.104,.027,.456);
  box(frame,0,1.397,-3.184,1.841,.041,.032);
  box(shell,0,2.523,-2.411,2.338,.329,.998);
  box(shell,0,2.863,-2.422,2.33,.44,.941);
  box(shell,0,3.092,-2.345,2.145,.205,.77);
  box(shell,0,3.066,-2.79,2.129,.156,.259,.474);
  box(ink,0,2.738,-2.907,1.661,.426,.064);
  box(amber,0,3.077,-2.913,.096,.046,.027);
  box(frame,0,2.367,-2.742,1.948,.055,.131);
  for(const s of [-1,1]){
    box(chrome,.845*s,2.736,-2.93,.025,.408,.026);
    box(shell,1.075*s,3.084,-2.385,.233,.206,.944,0,0,s*.571);
    box(shell,1.107*s,2.852,-2.874,.116,.428,.123,0,s*.626)
  }
  mark(routeBoard(vu),0,2.738,-2.942,1.56,.307,Math.PI);
  // Interior destination display just above the windscreen.
  box(ink,0,2.504,-2.104,1.467,.268,.112);
  mark(routeBoard(vu),0,2.504,-2.045,1.274,.235);
  for(const s of [-1,1]){
    box(amber,s*.957,3.027,-2.926,.145,.052,.032);
    box(amber,s*.162,3.077,-2.908,.097,.046,.027);
    for(const n of [-1,1]){
      const x=s*(.772+n*.079);
      post(chrome,x,1.003,-4.195,.08,.024,halfPI);
      post(light,x,1.003,-4.213,.064,.024,halfPI)
    }
    box(amber,.954*s,.954,-4.195,.026,.144,.034);
    box(frame,.997*s,.883,-2.459,.018,.707,.019);
    box(frame,1.001*s,.616,-2.503,.024,.042,.784);
    if(s<0&&vu){
      box(ink,-.999,1.125,-3.613,.023,.235,.237);
      box(frame,-1.011,1.124,-3.613,.017,.189,.19)
    }
    if(!vu)mark(port(),1.012*s,.966,-2.59,.545,.175,s*halfPI);
    box(ink,1.005*s,1.548,-2.498,.038,.043,.54);
    box(chrome,1.017*s,1.549,-2.498,.041,.021,.338);
    box(ink,s*.986,1.85,-2.968,.042,1.147,.037,.456);
    box(amber,s*.773,.714,-4.177,.334,.116,.03);
    box(c,.941*s,1.84,-2.975,.092,1.204,.084,.456);
    box(c,.956*s,1.864,-2.189,.097,1.033,.166);
    box(glass,.957*s,1.852,-2.445,.021,1.031,.433);
    // Slanted leading corner of each side window.
    for(let j=0;j<8;j++)box(glass,.957*s,1.389+j*.127,-2.919+j*.031,.02,.128,.533-j*.062);
    box(ink,.99*s,1.218,-2.348,.07,.073,.181);
    box(ink,1.12*s,1.437,-3.195,.341,.041,.042);
    box(ink,1.141*s,1.521,-3.106,.321,.032,.041,0,s*.523,0);
    post(ink,1.282*s,1.597,-3.19,.021,.33);
    box(ink,1.281*s,1.825,-3.19,.18,.431,.119);
    box(ink,1.285*s,1.58,-3.19,.154,.083,.116);
    box(chrome,1.279*s,1.58,-3.122,.126,.064,.026);
    box(chrome,1.281*s,1.825,-3.122,.129,.313,.031);

    for(const z of [-3.36,2.575]){
      const x=(z<0?.937:1.159)*s;
      put(wheel,tire,x,.439,z,.439,.221,.439,0,0,halfPI);
      put(wheel,frame,x+.107*s,.439,z,.33,.052,.33,0,0,halfPI);
      put(wheel,chrome,x+.131*s,.439,z,.245,.042,.245,0,0,halfPI);
      put(wheel,frame,x+.151*s,.439,z,.132,.041,.132,0,0,halfPI);
      put(wheel,chrome,x+.169*s,.439,z,.079,.057,.079,0,0,halfPI);

    }
  }
  box(frame,0,.759,-2.571,1.788,.043,.813);
  post(ink,-.493,1.266,-2.814,.048,.496,1.154);
  const handle=new T.Mesh(new T.TorusGeometry(.182,.021,6,18),new T.MeshLambertMaterial({color:ink}));
  handle.position.set(-.493,1.394,-2.649);handle.rotation.x=.544;
  box(frame,-.493,1.385,-2.643,.362,.041,.036);
  box(frame,-.493,1.385,-2.64,.132,.108,.041);
  return handle;
}

function seats({box,post},vu) {
  function chair(x,z,driver){
    const fabric=driver?frame:vu?'#294357':'#364666';
    const piping=driver?chrome:vu?'#ebbc69':'#87b9de';
    post(ink,x,.907,z,.051,.35);
    box(ink,x,.766,z,.259,.074,.311);
    box(ink,x,1.064,z,.439,.115,.414);
    box(fabric,x,1.121,z,.437,.106,.423);
    box(frame,x,1.407,z+.216,.444,.67,.108,.092);
    box(fabric,x,1.424,z+.172,.422,.664,.098,.092);
    box(piping,x,1.665,z+.238,.431,.059,.141,.092);
    for(const s of [-1,1])post(chrome,x+s*.125,1.776,z+.224,.014,.113);
    post(chrome,x,1.835,z+.224,.022,.28,0,halfPI);
  }
  chair(-.493,-2.241,true);
  for(const z of [.19,1.245,2.30,3.355])
    for(const x of [-.895,-.392,.392,.895])chair(x,z,false);
}
// Wheel rotation follows distance on the route, including 3× travel and
// pauses. Wipers pivot about the lower edge of the sloping windscreen.
function movingParts(bus){
  const hubs=new T.Group(),wipers=new T.Group(),brakes=new T.Group();
  hubs.name='Rotating hubcaps';wipers.name='Wipers';brakes.name='Stop lamps';
  bus.add(hubs,wipers,brakes);
  const spokes=new T.InstancedMesh(tube,paint,4*16);
  spokes.frustumCulled=false;
  const p=new T.Object3D();
  hubs.add(spokes);
  for(let i=0;i<spokes.count;i++)spokes.setColorAt(i,new T.Color(i%2?chrome:ink));
  const arms=[-1,1].map(side=>{
    const pivot=new T.Group(),arm=new T.Group(),tools=parts(arm);
    pivot.position.set(side*.451,1.437,-3.21);pivot.rotation.x=.456;
    tools.box(ink,-.126,.078,0,.333,.017,.021,0,0,-.46);
    tools.box(ink,-.208,.154,0,.514,.023,.021,0,0,.014);
    tools.finish();pivot.add(arm);wipers.add(pivot);return arm
  });
  const stopLight=new T.MeshBasicMaterial({color:0xff4537}),lights=parts(brakes);
  lights.box(stopLight,0,3.026,4.18,.507,.064,.04);
  for(const s of [-1,1])lights.post(stopLight,.958*s,1.184,4.224,.066,.027,halfPI);
  lights.finish();
  let prior;
  return (t,climate,route)=>{
    const wet=climate?.weather==='rain'||climate?.weather==='snow';
    for(const arm of arms)arm.rotation.z=wet?-.68*(1-Math.cos(5.3*t)):0;
    brakes.visible=!!route?.stop||route?.speed<5;
    const distance=route?.m||0;
    if(prior===distance)return;
    prior=distance;
    let n=0;
    for(const side of [-1,1])for(const z of [-3.36,2.575]){
      const x=side*(z<0?1.093:1.315);
      for(let j=0;j<8;j++){
        const a=Math.PI*j/4-distance/.439;
        for(const offset of [0,1]){
          const r=offset?.108:.187,q=offset?.017:.029;
          p.position.set(x+.016*side*offset,.439+r*Math.cos(a),z+r*Math.sin(a));
          p.rotation.set(0,0,halfPI);p.scale.set(q,.021,q);
          p.updateMatrix();spokes.setMatrixAt(n++,p.matrix)
        }
      }
    }
    spokes.instanceMatrix.needsUpdate=true
  }
}
export function makeShuttle(kind='vandy') {
  const bus=new T.Group(),vu=kind!=='vumc',body=parts(bus);
  bus.name=vu?'VandyRide':'VUMC';
  cabin(body,vu);
  bus.add(front(body,vu));
  seats(body,vu);body.finish();
  const occupants=[seated(bus,4,-.493,1.246,-2.241,true),
    seated(bus,1,-.895,1.246,.19),seated(bus,2,.895,1.246,3.355)];
  bus.userData.openDoor=entryDoors(bus);
  const status={red:0xff535b,yellow:0xffc339,blue:0x54b6ff,green:0x43fbaa};
  const lamp=new T.Mesh(cube,new T.MeshBasicMaterial({color:status.yellow}));
  lamp.position.set(1.088,1.395,-1.99);
  lamp.scale.set(.009,.039,.131);
  bus.add(lamp);
  bus.userData.light=color=>lamp.material.color.setHex(status[color]??status.yellow);
  bus.userData.seat=new T.Vector3(...seatViews[0].seat);
  bus.userData.lookAt=new T.Vector3(...seatViews[0].lookAt);
  const move=movingParts(bus);move(0);
  bus.userData.animate=(time,climate,route)=>{
    move(time,climate,route);
    for(const person of occupants)person.userData.pose(time,climate||{season:'fall'},null,0);
    bus.userData.passenger?.userData.pose(time,climate||{season:'fall'},null,0);
  };
  return bus;
}

// Compact exterior for the depth-sorted canvas renderer. Each large side is
// divided into window bays to reduce painter-order errors at the kerb.
const lite=new Map();
export function shuttleFaces(kind='vandy',doorFraction=0){
  const vu=kind!=='vumc',angle=Math.round(T.MathUtils.clamp(doorFraction,0,1)*10);
  const key=kind+angle;
  if(lite.has(key))return lite.get(key);
  const faces=[],coat=kind==='wego'?'#704098':vu?colors.gold:navy,cab=kind==='wego'?'#b6d757':vu?colors.cab:shell;
  const add=(color,pts)=>faces.push({color,pts});
  const side=(c,x,y,z,h,l)=>add(c,[[x,y,z],[x,y+h,z],[x,y+h,z+l],[x,y,z+l]]);
  const end=(c,z,x,y,w,h)=>add(c,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]]);
  const top=(c,y,x,z,w,l)=>add(c,[[x,y,z],[x+w,y,z],[x+w,y,z+l],[x,y,z+l]]);
  const dark='#25394a',reflect='#597886';
  top(shell,3.17,-1.21,-2.77,2.42,6.94);
  top(cab,1.36,-.99,-4.14,1.98,.94);
  top(frame,.69,-1.18,-2.16,2.36,6.3);
  end(coat,4.15,-1.21,.39,2.42,1.12);
  end(shell,4.15,-1.21,1.51,2.42,1.66);
  end(dark,4.18,-.5,1.535,1,1.13);
  end(ink,4.24,-1.22,.26,2.44,.16);
  end(cab,-4.15,-.99,.46,1.98,.90);
  end(ink,-4.18,-.96,.51,1.92,.58);
  end(chrome,-4.22,-.99,.37,1.98,.19);
  end(chrome,-4.23,-.97,.827,1.94,.07);
  end(amber,-4.24,-.121,.806,.242,.103);
  add(dark,[[-.96,1.352,-3.194],[.96,1.352,-3.194],[.96,2.41,-2.743],[-.96,2.41,-2.743]]);
  end(shell,-2.909,-1.195,2.377,2.39,.793);
  end(ink,-2.944,-.787,2.53,1.574,.383);
  end(amber,-2.951,-.651,2.671,1.302,.091);
  for(const s of [-1,1]){
    end(led,-4.208,.78*s-.138,.923,.276,.179);
    end(red,4.18,.953*s-.081,.78,.162,.45);
    side(cab,.99*s,.439,-4.136,.936,2.041);
    add(dark,[[.985*s,1.375,-3.19],[.985*s,2.375,-2.748],[.985*s,2.375,-2.082],[.985*s,1.375,-2.082]]);
    side(ink,1.275*s,1.625,-3.261,.381,.116);
    side(shell,1.214*s,2.631,-2.896,.539,7.045);
    const start=s>0?-1.087:-2.113,n=s>0?4:5,l=(4.15-start)/n;
    for(let i=0;i<n;i++){
      const z=start+l*i;
      side(coat,1.232*s,.383,z,1.151,l+.003);
      side(vu?chrome:shell,1.244*s,.393,z,vu?.059:.26,l+.002);
      side(dark,1.23*s,1.501,z,1.138,l+.001);
      side(reflect,1.245*s,2.41,z+.052,.158,l-.098);
      side(ink,1.251*s,1.501,z,1.132,.075);
      if(i===1||i===2)side(shell,1.253*s,1.067,z+.061,.093,l-.122);
    }
    for(const z of [-3.36,2.575]){
      const x=s*(z<0?1.05:1.274);
      for(const [r,c,d] of [[.442,tire,0],[.257,chrome,.041],[.117,frame,.076]]){
        add(c,Array.from({length:12},(_,i)=>[x+s*d,.44+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6)]));
      }
    }
    const z=-1.6-s*.515,u=z+s*.515*Math.cos(angle*.1475),x=1.24+.515*Math.sin(angle*.1475);
    add(ink,[[1.24,.354,z],[1.24,2.67,z],[x,2.67,u],[x,.354,u]]);
    add(reflect,[[1.266,1.506,z],[1.266,2.584,z],[x+.026,2.584,u],[x+.026,1.506,u]]);
  }
  lite.set(key,faces);return faces;
}

// Draw each livery on its own physical panel. A few projected vertical
// strips account for foreshortening on signs seen obliquely at the stop.
export function paintShuttleTrim(b,project,g,eye,local){
  const [X,,Z]=eye,vu=b.kind!=='vumc',s=X<0?-1:1;
  const xy=(...coords)=>project(...local(coords));
  const path=(pts,c)=>{
    const corners=pts.map(p=>xy(...p));
    if(corners.some(v=>!v))return;
    g.fillStyle=c;g.beginPath();for(const p of corners)g.lineTo(p.x,p.y);g.closePath();g.fill()
  };
  function decal(mat,pos,count){
    const pic=mat.map.image;
    let a=xy(...pos(0,0)),d=xy(...pos(0,1));
    for(let i=1;i<=count;i++){
      const b=xy(...pos(i/count,0)),c=xy(...pos(i/count,1));
      if(a&&b&&c&&d&&b.x>a.x){
        const k=1+.55/Math.max(1,b.x-a.x);
        g.save();
        g.beginPath();
        for(const p of [a,{x:b.x+.5,y:b.y},{x:c.x+.5,y:c.y},d])g.lineTo(p.x,p.y);
        g.closePath();g.clip();
        const height=Math.max(1,(d.y-a.y+c.y-b.y)*.5);
        g.transform((b.x-a.x)*k,(b.y-a.y)*k,(d.x-a.x+c.x-b.x)*.5,height,a.x,a.y);
        g.drawImage(pic,(i-1)*pic.width/count,0,pic.width/count,pic.height,0,-.05,1,1.1);
        g.restore()
      }
      a=b;d=c
    }
  }
  g.save();
  if(Math.abs(X)>1.252){
    const start=s>0?-1.087:-2.113,n=s>0?4:5,l=(4.15-start)/n;
    const panel=(z,y,len,h,c)=>path([[s*1.248,y,z],[s*1.248,y,z+len],[s*1.248,y+h,z+len],[s*1.248,y+h,z]],c);
    for(let i=0;i<n;i++){
      const z=start+i*l;
      panel(z,1.51,l+.004,1.132,ink);
      panel(z+.053,1.563,l-.084,.788,'#253c4a');
      panel(z+.053,2.386,l-.084,.211,'#476476');
      panel(z+.137,2.411,l*.28,.136,'#5a798a');
      path([[s*1.249,1.62,z+.095],[s*1.249,2.348,z+.485],[s*1.249,2.348,z+.668],[s*1.249,1.62,z+.278]],'#344e5c')
    }
    const u=start+.032,d=4.11-u;
    decal(stripe(vu,s>0),(a,b)=>[s*1.254,1.453-b*.706,u+d*(s>0?1-a:a)],24);
    panel(start,.699,4.15-start,.036,chrome);
    panel(start,2.939,4.15-start,.027,'#bdb8ad');
    for(const c of [-1.72,3.93])panel(c,2.825,.132,.056,c<0?amber:red);
    // Fill the recessed cab at its true width before adding the projecting
    // mirror and the two independent glass folding doors.
    const cab=vu?colors.cab:shell;
    const side=(z,y,l,h,c,x=.996)=>path([[s*x,y,z],[s*x,y,z+l],[s*x,y+h,z+l],[s*x,y+h,z]],c);
    const skew=(q,c,x=.997)=>path(q.map(([z,y])=>[x*s,y,z]),c);
    side(-4.113,.439,2.034,.937,cab);
    side(-3.153,.562,.985,.035,vu?'#997044':'#d6d9d6');
    side(-2.18,.437,.019,1.92,frame);
    side(-2.46,1.122,.159,.055,ink);
    side(-2.436,1.152,.126,.013,chrome);
    side(-2.876,2.337,.782,.331,shell);
    side(-2.168,.437,.071,2.186,cab);
    skew([[-3.211,1.319],[-2.754,2.365],[-2.173,2.365],[-2.173,1.319]],ink);
    skew([[-3.121,1.397],[-2.724,2.285],[-2.217,2.285],[-2.217,1.397]],'#304657');
    skew([[-2.981,1.887],[-2.724,2.285],[-2.217,2.285],[-2.217,2.059]],'#466579');
    path([[.976*s,1.454,-2.747],[1.306*s,1.549,-3.231],[1.306*s,1.597,-3.231],[.976*s,1.517,-2.747]],ink);
    // The flat crosspiece of a mirror remains visible along its span.
    path([[s*.99,1.526,-3.161],[s*1.345,1.526,-3.161],[s*1.345,1.581,-3.161],[s*.99,1.581,-3.161]],ink);
    side(-3.285,1.536,.153,.461,ink,1.315);
    if(vu&&s<0)side(-3.749,1.032,.232,.245,ink);
    if(!vu)decal(port(),(a,b)=>[1.01*s,1.045-b*.157,-2.89+.58*(s>0?1-a:a)],4);
    for(const z of [-3.36,2.575]){
      const x=s*(z<0?1.05:1.274);
      const circle=(r,c,h,y=.44,u=z,steps=22)=>path(Array.from({length:steps},(_,j)=>[x+h*s,y+r*Math.cos(Math.PI*j*2/steps),u+r*Math.sin(Math.PI*j*2/steps)]),c);
      circle(.445,tire,0);
      circle(.313,'#33393c',.021);circle(.247,'#d3d9dc',.033);
      circle(.127,frame,.051);circle(.079,chrome,.062);
      for(let i=0;i<8;i++){
        const a=Math.PI*i/4-(b.m||0)/.439;
        circle(.031,ink,.052,.44+.182*Math.cos(a),z+.182*Math.sin(a),6)
      }
    }
    if(s>0){
      // Opening exposes the dark aisle above the stepwell. The metallic seal
      // separates upper and lower door glass even in small render sizes.
      panel(-2.115,.343,1.03,2.309,'#101b21');
      if(b.door>.05){
        panel(-1.96,1.429,.558,.765,'#6a8897');
        panel(-1.386,1.429,.124,.765,'#6a8897');
        panel(-1.642,.825,.432,.391,'#35495a');
        panel(-1.91,.714,.031,1.902,chrome)
      }
      for(const side of [-1,1]){
        const u=-1.6-side*.515,angle=b.door*1.475,dx=Math.sin(angle),dz=side*Math.cos(angle);
        const pane=(l,r,y,h,c)=>path([[l,y],[r,y],[r,y+h],[l,y+h]].map(([a,v])=>[1.248+dx*a,v,u+dz*a]),c);
        pane(0,.515,.343,2.309,ink);
        pane(.053,.467,.44,.997,'#344f61');
        pane(.053,.467,1.516,1.051,'#547789');
        pane(.059,.464,1.517,.154,'#435f72');
        pane(.466,.5,.417,2.126,chrome)
      }
    }
    if(s>0&&b.door>.65){
      for(let j=0;j<3;j++){
        const y=.304+j*.202,x=1.22-.255*j;
        path([[x,y,-2.07],[x,y,-1.13],[x-.233,y,-1.13],[x-.233,y,-2.07]],frame);
        path([[x,y,-2.07],[x,y,-1.13],[x,y-.033,-1.13],[x,y-.033,-2.07]],amber)
      }
      panel(-2.058,1.122,.143,.318,ink);
      panel(-2.045,1.369,.118,.059,({green:'#39fb85',red:'#fa523d',blue:'#3184ff'})[b.light]||'#ffdf2e')
    }
  }
  if(Z<-3.208){
    path([[-.98,1.351,-3.21],[.98,1.351,-3.21],[.98,2.38,-2.735],[-.98,2.38,-2.735]],ink);
    path([[-.914,1.414,-3.187],[.914,1.414,-3.187],[.914,2.327,-2.762],[-.914,2.327,-2.762]],'#344e60');
    path([[-.914,2.053,-2.874],[.914,1.684,-3.051],[.914,2.327,-2.762],[-.914,2.327,-2.762]],'#486c80');
    for(const x of [-.42,.42])path([[x-.33,1.446,-3.192],[x+.33,1.504,-3.167],[x+.33,1.529,-3.157],[x-.33,1.476,-3.182]],ink)
  }
  if(Z<-2.96){
    decal(routeBoard(vu),(a,b)=>[.775-1.55*a,2.885-.311*b,-2.957],5);
    for(const x of [-.974,-.15,0,.15,.974])path([[x-.045,3.04,-2.93],[x+.045,3.04,-2.93],[x+.045,3.095,-2.93],[x-.045,3.095,-2.93]],amber)
  }
  if(Z<-4.229){
    const grille=(x,y,w,h,c)=>path([[x,y,-4.217],[x+w,y,-4.217],[x+w,y+h,-4.217],[x,y+h,-4.217]],c);
    grille(-.988,.356,1.977,.885,ink);
    grille(-.988,.356,1.977,.104,chrome);
    grille(-.988,.792,1.977,.109,chrome);
    grille(-.993,1.126,1.986,.096,frame);
    grille(-.114,.811,.228,.068,'#e2ac4f');
    grille(-.066,.772,.132,.141,'#e2ac4f');
    for(const side of [-1,1]){
      const x=side*.77;
      for(const [y,h,c] of [[.966,.129,led],[.652,.112,amber]])path([[x-.165,y,-4.219],[x+.165,y,-4.219],[x+.165,y+h,-4.219],[x-.165,y+h,-4.219]],c)
    }
    for(let i=-6;i<=6;i++)for(const y of [.578,.901]){
      const x=i*.085;
      path([[x,y,-4.204],[x+.027,y,-4.204],[x+.027,y+.182,-4.204],[x,y+.182,-4.204]],frame)
    }
  }
  if(Z>4.225){
    const tail=(x,y,w,h,c)=>path([[x,y,4.209],[x+w,y,4.209],[x+w,y+h,4.209],[x,y+h,4.209]],c);
    tail(-1.187,.398,2.374,1.145,vu?colors.gold:navy);
    tail(-1.193,1.536,2.386,1.632,shell);
    tail(-.49,.564,.98,2.165,ink);
    tail(-.444,.617,.888,2.042,vu?colors.gold:navy);
    tail(-.407,1.598,.814,.961,'#2c4151');
    tail(-.395,2.106,.79,.424,'#496479');
    tail(-.347,1.374,.195,.076,chrome);
    tail(-1.213,.277,2.426,.164,ink);
    for(const x of [-.978,.978]){
      tail(x-.114,.632,.228,.68,ink);
      for(const [i,c] of [shell,red,amber,red].entries())tail(x-.082,.674+i*.154,.164,.126,c)
    }
    decal(rearBoard(vu),(a,b)=>[-.97+1.94*a,3.033-.212*b,4.2],6);
    if(b.stop)path([[-.2,2.77,4.24],[.2,2.77,4.24],[.2,2.83,4.24],[-.2,2.83,4.24]],'#ff524b')
  }
  g.restore()
}
