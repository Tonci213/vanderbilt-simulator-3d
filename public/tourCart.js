// One shared blueprint for the WebGL and 2D renderers. The rear bench faces
// outward and has a separate guardrail and step for the last two visitors.
import {guestVariants,guestCount} from './party.js';
import {classmateLook,defaultLook,familyLook,hairColors,resolveWear,skinColors} from './looks.js';
const dark='#192630',gold='#eeb245',rubber='#24272e',cream='#fff0d3',chrome='#9bb0b8',brown='#8b5538';
const {PI,cos,sin,abs}=Math;
export const seats=[
 [-.317,-.79,0],[.317,-.79,0],[-.317,.25,0],[.317,.25,0],[-.317,.87,PI],[.317,.87,PI]
];
// Place companions on alternating sides, with the two closest to camera
// looking back. Keep the seat behind the driver free except on full tours.
export const seating=[0,1,5,4,3];
export const tires=[[-.645,-1.395],[.645,-1.395],[-.645,.81],[.645,.81]];
const boxes=[];
const block=(...args)=>boxes.push(args);
block(dark,0,.275,0,1.256,.11,3.58);
block('#405363',0,.334,-.064,1.319,.025,3.31);
block(dark,0,.49,-1.689,1.297,.36,.489);
block(gold,0,.681,-1.63,1.31,.25,.636);
block(cream,0,.777,-1.61,1.213,.053,.522);
block(dark,0,.844,-1.476,1.271,.12,.254);
block(dark,0,.312,-1.97,1.38,.101,.096);
block(chrome,0,.332,-2.02,1.227,.024,.015);
block(dark,0,.228,1.583,1.27,.082,.6);
block(gold,0,.243,1.902,1.27,.046,.044);
for(let i=-2;i<=2;i++)block(chrome,0,.495+.032*i,-1.94,.53,.012,.019);
// Gold skirting, side steps and floor anti-slip strips.
for(const side of [-1,1]){
 block(gold,.64*side,.247,.052,.069,.164,2.05);
 block(dark,.683*side,.194,-.382,.15,.05,1.823);
 block(chrome,.763*side,.191,-.382,.014,.02,1.823);
 for(const z of [-1.226,-.18,1.535])for(let j=-1;j<=1;j++)
  block(rubber,.315*side,z===1.535?.276:.35,z+j*.05,.435,.01,.015);
 block(cream,.49*side,.68,-1.962,.28,.093,.037);
 block('#ed753e',.566*side,.58,-1.962,.12,.05,.037);
 block(chrome,.703*side,1.338,-1.424,.18,.027,.036);
 block(dark,.795*side,1.337,-1.425,.125,.135,.063);
 block('#8aaaba',.795*side,1.337,-1.39,.101,.102,.01);
 for(const z of [-1.52,.58,1.54])
  block(dark,side*.643,1.13,z,.041,1.59,.042);
 for(const z of [-.81,.251,.87]){
  block(dark,.65*side,.775,z,.037,.234,.041);
  block(dark,.65*side,.885,z,.043,.043,.358);
 }
 block('#9f3734',side*.526,.555,1.222,.199,.125,.061);
 block('#ff6550',side*.526,.572,1.26,.15,.061,.028);
}
for(const [x,z] of tires)block(gold,x,.542,z,.245,.062,.637);
// Bench cushions are sized for seated characters rather than standing poses.
for(const [z,sign] of [[-.79,1],[.25,1],[.87,-1]]){
 block(dark,0,.485,z,1.19,.31,.584);
 block(gold,0,.53,z,1.213,.214,.634);
 block(brown,0,.645,z-.038*sign,1.243,.07,.545);
 block(cream,0,.691,z-.038*sign,1.243,.073,.545);
 block(brown,0,.927,z+.24*sign,1.254,.413,.086);
 block(cream,0,.946,z+.19*sign,1.224,.34,.073);
 for(const side of [-1,1])block(dark,side*.471,.742,z+.265*sign,.051,.657,.047);
}
block(rubber,0,.87,1.868,1.22,.045,.052);
for(const side of [-1,1])block(rubber,side*.593,.566,1.868,.04,.631,.052);
block(dark,0,.831,1.9,.81,.18,.05);
block(gold,0,.737,1.903,.81,.017,.045);
block(dark,0,1.925,0,1.512,.057,3.562);
block(gold,0,1.97,0,1.54,.055,3.594);
block(cream,0,2.011,0,1.502,.05,3.55);
block(cream,0,2.049,0,1.422,.038,3.39);
block('#bf3535',0,1.91,1.79,.342,.045,.021);
// This small visitor shuttle is fictional and keeps a tour-only livery.
// Its compact chassis stays within the visitor cart's turning envelope.
const trolley=[];
const gates=[];
const detail=(...q)=>trolley.push(q);
const green='#123f40',teal='#26625c',trim='#e9b961',roof='#882d2c';
detail(dark,0,.316,-.017,1.51,.151,3.83);
detail(cream,0,.364,-.057,1.48,.049,3.605);
detail(roof,0,2.122,0,1.65,.126,3.941);
detail('#a74937',0,2.189,0,1.56,.052,3.836);
detail('#af573e',0,2.226,0,1.413,.047,3.74);
detail(roof,0,2.273,0,.866,.052,3.438);
for(let i=0;i<9;i++){
 const z=-1.433+i*.359;
 detail(cream,0,2.316,z,.813,.031,.254);
 detail('#edd3a2',0,2.336,z,.644,.014,.179)
}
for(const sign of [-1,1]){
 detail(green,0,.698,sign*1.852,1.519,.685,.129);
 detail(trim,0,1.025,sign*1.858,1.527,.045,.141);
 detail(teal,0,.413,sign*1.872,1.547,.094,.163);
 detail(dark,0,.316,sign*1.937,1.565,.111,.162);
 detail(chrome,0,.321,sign*2.017,1.51,.045,.021);
 detail(green,0,1.948,sign*1.867,1.535,.226,.102);
 detail(trim,0,1.83,sign*1.87,1.54,.032,.124);
 detail(dark,0,1.95,sign*1.928,1.28,.174,.032);
 for(const side of [-1,1]){
  detail(green,.728*side,1.46,sign*1.834,.079,1.154,.107);
  detail(trim,.731*side,1.464,sign*1.834,.083,.176,.111);
  detail(cream,.696*side,2.056,sign*1.913,.077,.051,.033);
  detail(trim,.586*side,.769,sign*1.92,.246,.212,.063);
  detail(sign<0?'#fffbce':'#e34539',.586*side,.769,sign*1.964,.209,.171,.035);
  detail('#ea8e46',.586*side,.546,sign*1.926,.206,.061,.041);
 }
 // Low boarding panels run along each open side. They fold below
 // the step at a stop so nobody has to pass through a wall or a handrail.
 const gate=(...args)=>gates.push(args);
 gate(green,.729*sign,.733,0,.078,.566,3.696);
 gate(trim,.77*sign,.534,0,.012,.034,3.63);
 gate(cream,.737*sign,1.031,0,.103,.082,3.702);
 gate(teal,.752*sign,.844,0,.051,.26,3.665);
 detail(green,.744*sign,1.983,0,.11,.166,3.767);
 detail(trim,.756*sign,1.899,0,.101,.033,3.772);
 detail(dark,.782*sign,.32,-.415,.111,.074,1.131);
 for(const z of [-1.445,-.483,.503,1.439]){
  gate(cream,.785*sign,.742,z,.018,.24,.797);
  gate(green,.796*sign,.742,z,.013,.198,.741);
  gate(trim,.805*sign,.742,z,.015,.097,.097)
 }
 for(const z of [-1.426,-.406,.65,1.529]){
  detail(green,.737*sign,1.442,z,.065,1.119,.054);
  detail(trim,.737*sign,1.446,z,.072,.872,.061);
  detail(green,.735*sign,1.183,z,.082,.154,.083)
 }
 for(const z of [-1.395,.81])detail(teal,.699*sign,.52,z,.192,.083,.655);
 gate(green,.711*sign,1.234,0,.052,.042,3.67);
 gate(trim,.711*sign,1.268,0,.054,.023,3.67)
}
for(let j=-4;j<=4;j++)detail(trim,j*.078,.721,-1.922,.025,.41,.028);
detail(cream,0,.765,1.932,.851,.194,.048);
detail(green,0,.767,1.962,.796,.153,.021);
detail(cream,0,1.436,-1.848,.029,.854,.035);
detail(trim,0,1.087,1.87,1.36,.027,.029);
export function guardPanels(draw,side,opened=0){
 for(const [c,x,y,z,w,h,d] of gates){
  if(side*x<0)continue;
  draw(c,x,.32+(y-.32)*(1-opened),z,w,h*(1-opened),d)
 }
}
export function trolleyBody(draw,panels=true){
 for(const q of boxes){
  const [,x,y,z,w,h]=q;
  if(Math.abs(x)<.64&&Math.abs(z)<1.325&&y>.425&&y<1.44&&w<1.29&&h>.035)draw(...q)
 }
 for(const q of trolley)draw(...q);
 if(panels)guardPanels(draw,0)
}
export function cartBody(draw){for(const b of boxes)draw(...b)}
// An empty display model reuses the driveable cart without a duplicate rider.
export const vacantCart=Symbol('vacant cart');
export function cartOccupants(n,roles){
 if(n===vacantCart)return [];
 return seating.slice(0,guestCount(n)+1).map((seat,i)=>{
  const result={seat,variant:i?guestVariants[i-1]:0};
  if(i&&roles?.[i-1])result.role=roles[i-1];
  return result
 })
}

// Both renderers use the same side step, hip path and seat pitch.
export function doorstep(seat,side){
 const [,z,turn]=seats[seat];
 return {x:1.215*side,z:z+(turn?.406:-.342)}
}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function boardingPose(seat,side,t,scale=1){
 const [x,z,turn]=seats[seat],door=doorstep(seat,side);
 const enter=ease(t/.8),sit=ease((t-.57)/.43),rotate=ease((t-.44)/.39);
 const step1=ease((t-.04)/.32),step2=ease((t-.24)/.38);
 // Duck under the canopy as the trailing leg comes onto the running
 // board. The lowest clearance under the short cart roof is 1.896 m.
 const rise=step1*.16+step2*.15,duck=ease(t/.395)*(1-ease((t-.7)/.3));
 const y=(.9*scale+rise-.27*duck)*(1-sit)+.81*sit;
 const angle=side*(PI*.5+(turn?1:-1)*rotate*PI*.5);
 return {x:door.x+(x-door.x)*enter,z:door.z+(z-door.z)*sit,y,
  angle,sit,rise,step1,step2,duck}
}
// Lightweight view uses projected handrails, people and wheels in local cart
// coordinates so the same cart can be seen from the front, rear, or any side.
export function paintCart(o,project,polygon,g,X,Y,Z){
 const a=o.face,c=cos(a),s=sin(a),faces=[];
 const point=(x,y,z)=>[o.x+x*c-z*s,y+(o.y||0),o.z+x*s+z*c];
 const dx=X-o.x,dz=Z-o.z,px=c*dx+s*dz,py=Y-(o.y||0),pz=c*dz-s*dx;
 const add=(color,coords,bias=0)=>{
  let k=0;
  for(const [x,y,z] of coords)k+=((x-px)**2+(y-py)**2+(z-pz)**2);
  faces.push({color,k:k/coords.length+bias,pts:coords.map(p=>point(...p))})
 };
 const box=(col,x,y,z,w,h,d)=>{
  const l=x-w/2,r=x+w/2,u=y+h/2,b=y-h/2,f=z-d/2,t=z+d/2;
  const cap=py>y?u:b,side=px>x?r:l,end=pz>z?t:f;
  add(col,[[l,cap,f],[r,cap,f],[r,cap,t],[l,cap,t]]);
  add(col,[[side,u,f],[side,u,t],[side,b,t],[side,b,f]]);
  add(col,[[l,u,end],[r,u,end],[r,b,end],[l,b,end]])
 };
 const bus=o.tourVehicle==='busTour';
 if(bus){
  trolleyBody(box,false);
  for(const side of [-1,1])guardPanels(box,side,side===o.boarding?.side?o.boarding.open:0)
 }else cartBody(box);
 for(const [x,z] of tires){
  const ring=(radius,delta)=>Array.from({length:14},(_,i)=>[x+delta,.244+radius*cos(i*PI/7),z+radius*sin(i*PI/7)]);
  const A=ring(.244,-.086),B=ring(.244,.086);
  for(let i=0;i<A.length;i++){
   const j=(i+1)%A.length;
   add(rubber,[A[i],B[i],B[j],A[j]])
  }
  add(rubber,px>x?B:A);
  add(chrome,ring(.147,px>x?.09:-.09),-.09)
 }
 const list=cartOccupants(o.parked&&!o.boarding?vacantCart:o.familySize,o.familyRoles);
 for(const [i,{seat,variant,role}] of list.entries()){
  const progress=o.boarding?.poses[i]??1;
  if(progress<0)continue;
  const [x,z,turn]=seats[seat],sign=turn?-1:1;
  const look=variant?familyLook(role,o.avatar)||classmateLook(variant):o.avatar||defaultLook;
  const skin=skinColors[look.skin],hair=hairColors[look.hairColor],wear=resolveWear(look,o.climate);
  const coat=wear.color,scale=look.scale??1;
  // During boarding, change the body pivot and bend both knees as the
  // visitor turns to sit. Leave the ordinary seated drawing intact.
  if(progress<1){
   const p=boardingPose(seat,o.boarding.side,progress,scale);
   const c=cos(p.angle),a=sin(p.angle);
   const body=(color,dx,dy,dz,w,h,d)=>{
    const u=dx*scale,v=dz*scale;
    box(color,p.x+c*u+a*v,p.y+dy*scale,p.z+c*v-a*u,(w*abs(c)+d*abs(a))*scale,h*scale,(d*abs(c)+w*abs(a))*scale)
   };
   body(coat,0,.208,-.09*p.duck,.32,.46,.23);
   if(look.bag){
    body(dark,0,.253,.166-.085*p.duck,.302,.363,.162);
    for(const k of [-1,1])body(dark,.112*k,.33,-.119-.08*p.duck,.036,.277,.028)
   }
   body(skin,0,.665-.076*p.duck,-.19*p.duck,.277,.316,.265);
   body(hair,0,.801-.076*p.duck,-.19*p.duck,.311,.125,.285);
   for(const k of [-1,1]){
    body(dark,.063*k,.675-.076*p.duck,-.137-.19*p.duck,.032,.047,.012);
    body(coat,.201*k,.23,-.081,.089,.335,.118);
    const foot=(turn?.276:.35)*ease(progress/(k<0?.51:.72));
    const drop=(p.y-foot)/scale;
    body(wear.bottomColor,.093*k,-drop*.22*(1-p.sit),-.19*p.sit,.137,.42*(1-p.sit)+.12*p.sit,.13+.29*p.sit);
    const knee=drop*(.45*(1-p.sit)+p.sit);
    body(wear.bottomColor,.093*k,knee*.5-drop,-.409*p.sit,.113,knee,.133);
    body(cream,.093*k,.045-drop,-.055-.408*p.sit,.129,.091,.237)
   }
   continue
  }
  // Scale each passenger about the seat, keeping the feet on the step.
  const part=(color,dx,y,dz,w,h,d)=>box(color,x+dx*scale,.81+(y-.81)*scale,z+sign*dz*scale,w*scale,h*scale,d*scale);
  part(coat,0,1.014,0,.32,.46,.23);
  if(look.bag){
   part(dark,0,1.09,.16,.3,.36,.144);
   for(const k of [-1,1])part(dark,.112*k,1.133,-.119,.036,.29,.029)
  }
  part(skin,0,1.478,0,.277,.316,.265);
  part(hair,0,1.605,0,.311,.125,.285);
  part(hair,0,1.496,.108,.294,.216,.09);
  if(look.hair===1)part(hair,0,1.697,.083,.148,.111,.139);
  if(look.hair===2)part(hair,0,1.66,0,.341,.108,.339);
  if(look.hair===3)part(hair,0,1.348,.118,.349,.241,.122);
  if(look.hair===4)part(coat,0,1.653,-.033,.354,.103,.377);
  if(look.glasses)part(dark,0,1.504,-.148,.284,.019,.018);
  const deck=turn?.276:.35;
  for(const k of [-1,1]){
   part(dark,.063*k,1.485,-.137,.032,.047,.012);
   if(look.glasses)part(dark,.117*k,1.475,-.148,.014,.059,.018);
   part(coat,.205*k,1.056,-.027,.089,.335,.118);
   part(skin,.191*k,.889,-.201,.087,.079,.317);
   part(wear.bottomColor,.093*k,.795,-.202,.137,.121,.423);
   const knee=.81-.015*scale;
   box(wear.bottom==='pants'||wear.winter?wear.bottomColor:skin,x+.093*k*scale,(deck+knee)/2,z-sign*.409*scale,.113*scale,knee-deck,.133*scale);
   box(cream,x+.093*k*scale,deck+.045*scale,z-sign*.463*scale,.129*scale,.091*scale,.237*scale)
  }
 }
 for(const {color,pts} of faces.sort((a,b)=>b.k-a.k))polygon(pts,color);
 if(bus&&abs(pz)>2.15){
  const sign=pz>0?1:-1;
  const middle=project(...point(0,1.95,sign*1.951)),edge=project(...point(sign*.57,1.95,sign*1.951));
  if(middle&&edge&&abs(edge.x-middle.x)>14){
   const w=Math.hypot(edge.x-middle.x,edge.y-middle.y)*2;
   g.save();g.translate(middle.x,middle.y);g.rotate(Math.atan2(edge.y-middle.y,edge.x-middle.x));
   g.fillStyle=cream;g.font='bold '+w*.116+'px Georgia';g.textAlign='center';g.textBaseline='middle';
   g.fillText('CAMPUS TOUR',0,0,w);g.restore()
  }
 }else if(pz>2.2){
  const m=project(...point(0,.832,1.929)),side=project(...point(.38,.832,1.929));
  if(m&&side&&abs(side.x-m.x)>12){
   const w=abs(side.x-m.x)*1.97;
   g.save();g.translate(m.x,m.y);g.rotate(Math.atan2(side.y-m.y,side.x-m.x));
   g.fillStyle=gold;g.font='bold '+(w*.136)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('VANDY CART',0,0,w);g.restore()
  }
 }
}
