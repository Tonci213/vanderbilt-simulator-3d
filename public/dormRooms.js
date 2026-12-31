// Furnishings and room categories are based on Vanderbilt Housing's
// Features Across Facilities, First Year Housing and Residential Colleges.
// These are original, expanded examples with turning room for a follow camera.
// The elevator positions and sample floor numbers are part of the game.
const {PI,cos,sin}=Math,half=PI/2;
const sides=[-1,1],cream=0xfff6db,linen=0xfbf4e9,ochre=0xe7ac51,dark=0x263541;
const hues={
 hank:[0x254d67,0xc46348,0xceded6,0x758757],
 ingram:[0x285054,0xe19e35,0x9fbaba,0x5e354f],
 zeppos:[0x33466b,0xcc7543,0x8ca9b4,0x376554],
 rothschild:[0x643848,0xc69360,0x9cafb1,0x334864],
 carmichael:[0x39675f,0xc89548,0xa2c5c7,0x9b4d4d]
};
const hallNames={murray:'Murray House',hank:'Hank Ingram House',ingram:'E. Bronson Ingram College',zeppos:'Zeppos College',rothschild:'Rothschild College',carmichael:'Carmichael College'};
const rooms={single:'Single',double:'Double',corner:'Double · L',triple:'Triple',suite:'Suite'};
const rgb=n=>'#'+n.toString(16).padStart(6,'0');

export function buildDorm(key,{box,ball,sheet,texture,solid,pane,plaque,palm,seat,couch,book,screen,mug,lamp,table,art,lit,H}){
 const [id,style]=key.split('-'),[main,alt,muted,accent]=hues[id]||hues.hank;
 const shared=style==='suite',solo=style==='single',third=style==='triple',corner=style==='corner';
 const long=shared&&(id==='ingram'||id==='rothschild');
 const timber=id==='hank'?0xbf8245:0x975f3b,frame=id==='hank'?0xb1773e:0x373332;
 const stock=[main,alt,accent,0x7b5067],plaster=id==='hank'?0xf4efde:0xf7ead7;
 const depth=third||corner?5.29:4.16,width=solo?2.2:third?3.49:corner?3.22:2.86;
 const header=rooms[style]+'   /   '+hallNames[id];
 // Wood floor, woven rug, and a game-room nameplate.
 const floor=texture(384,512,(g,w,h)=>{
  g.fillStyle=id==='hank'?'#d2c4ac':'#a2694b';g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=24){
   for(let y=id==='hank'?0:-(x%96);y<h;y+=id==='hank'?24:130){
    const d=id==='hank'?24:130;
    g.strokeStyle='#36231242';g.strokeRect(x,y,24,d);
    g.fillStyle=(x+y)%7>3?'#fff6df14':'#8436080e';g.fillRect(x,y,24,d)
   }
  }
 });
 const textile=texture(350,512,(g,w,h)=>{
  g.fillStyle=rgb(main);g.fillRect(0,0,w,h);
  for(let y=-37;y<540;y+=67)for(let x=-41;x<w+57;x+=68){
   g.lineWidth=2.8;g.strokeStyle='#fff2cd99';g.beginPath();
   g.moveTo(x+34,y);g.lineTo(x+68,y+34);g.lineTo(x+34,y+68);g.lineTo(x,y+34);g.closePath();g.stroke();
   g.fillStyle=rgb(muted);g.fillRect(x+31,y+31,6,6)
  }
  g.lineWidth=12;g.strokeStyle=rgb(main);g.strokeRect(4,4,w-8,h-8);
  g.strokeStyle='#f4dfaf';g.lineWidth=3;g.strokeRect(7,7,w-14,h-14)
 });
 const wall=(x,z,w,d,h=3.6)=>{
  solid(x,z,w,d);box(x,h/2,z,w,h,d,plaster);
  box(x,.079,z,w+.032,.158,d+.032,0x866b55);
  box(x,h-.058,z,w+.054,.115,d+.054,cream)
 };
 function portal(x,z,w,title){
  for(const s of sides)box(x+s*(w/2-.048),1.34,z,.1,2.67,.27,timber);
  box(x,2.67,z,w,.127,.272,timber);box(x,3.18,z,w,.9,.18,plaster);
  plaque(x,3.067,z+.15,w*.84,.35,title,main)
 }
 function window(x,z,w=1.28){
  pane(x,z,0,w,.93,2.98);
  for(let j=0;j<8;j++)box(x,2.99-j*.046,z+.157,w+.06,.029,.057,linen,0,0,-.4);
  for(const s of sides)box(x+s*(w*.5+.032),1.949,z+.138,.05,2.14,.052,dark);
  box(x,.833,z+.113,w+.2,.09,.32,linen)
 }
 function desk(x,z,n=0){
  table(x,z,1.37,.715,.78);seat(x,z+.63,PI,n%2?main:dark);
  if(n%2===0){screen(x-.046,.79,z+.044);book(x-.469,.786,z+.137,.32,.09)}
  else {book(x+.07,.786,z+.08,.403,-.08);book(x+.064,.855,z+.067,.324,.15);mug(x-.455,.792,z+.074)}
  lamp(x+.47,.791,z-.051);
  box(x-.464,.513,z,.312,.388,.50,timber);
  for(let i=0;i<2;i++){box(x-.464,.433+.177*i,z+.26,.297,.156,.031,0xb87e52);box(x-.464,.464+.177*i,z+.294,.133,.024,.036,dark)}
 }
 // The open sides, quilt bands, headboards, safety rail, steel ladder,
 // bedside lights, and drawer pulls are individual meshes in the room batch.
 function bed(x,z,side,index,high=false,a=0){
  const ca=cos(a),sa=sin(a),m=high?1.37:.788,c=stock[index%4],stripe=index%2?main:ochre;
  const block=(u,y,v,w,h,d,col)=>box(x+ca*u+sa*v,y,z+ca*v-sa*u,w,h,d,col,a);
  solid(x,z,Math.abs(ca)*1.118+Math.abs(sa)*2.27,Math.abs(ca)*2.27+Math.abs(sa)*1.118);
  for(const t of sides){
   for(const j of sides)block(t*.524,(m+.544)*.5,j*1.058,.082,m+.544,.083,frame);
   for(let j=0;j<3;j++)block(0,m-.228+j*.262,t*1.057,1.053,.12,.074,frame);
   block(t*.51,m-.033,0,.086,.143,2.1,frame)
  }
  block(0,m+.094,0,1.004,.196,2.053,linen);
  block(0,m+.195,.192,1.036,.099,1.65,c);
  for(const t of sides)block(t*.51,m+.111,.19,.035,.211,1.64,c);
  for(const d of [-.521,.381,.54,.92])block(0,m+.249,d,1.038,.011,.033,cream);
  block(0,m+.27,.679,1.062,.052,.32,stripe);
  for(const t of sides)block(t*.515,m+.121,.679,.035,.315,.322,stripe);
  for(let j=0;j<2;j++)ball(x+sa*(-.84+j*.057),m+.268+j*.112,z+ca*(-.84+j*.057),a?.231:.436,.1,a?.436:.231,j?muted:linen);
  for(const t of [-.78,.04])block(side*.532,m+.317,t,.044,.326,.058,frame);
  block(side*.532,m+.45,-.37,.04,.073,.91,frame);
  for(const t of [.225,.663])block(side*.57,(m+.34)*.5,t,.046,m+.34,.047,dark);
  for(let j=.256;j<m+.17;j+=.246)block(side*.57,j,.443,.05,.043,.47,0x6b706f);
  block(0,.32,-.485,.81,.626,.838,timber);
  for(let i=0;i<3;i++){
   block(side*.42,.139+.189*i,-.485,.042,.169,.772,0xb7804b);
   block(side*.45,.18+.189*i,-.485,.038,.027,.253,dark)
  }
  block(0,.216,.476,.76,.41,.79,muted);
  block(0,.419,.476,.784,.052,.816,cream);
  block(.388*side,.313,.476,.022,.06,.167,dark);
  if(high){
   block(.036,.79,.50,.78,.667,.741,c);
   for(let i=0;i<7;i++)block(.44*side,.647+.049*i,.5,.022,.021,.552,cream)
  }
 }
 function locker(x,z,side){
  solid(x,z,.68,1.06);
  for(const t of sides)box(x,1.063,z+t*.514,.669,2.126,.067,timber);
  box(x-.31*side,1.068,z,.06,2.143,1.05,0x72523b);
  for(const y of [.07,1.716,2.11])box(x,y,z,.68,.079,1.07,timber);
  box(x,1.612,z,.033,.033,1,dark);
  for(let i=0;i<6;i++){
   const u=z-.33+i*.133;
   box(x,1.485,u,.43,.037,.036,cream,0,i%2?-.17:.17);
   box(x,1.077,u,.448,.79,.087,[main,muted,cream,alt,dark,accent][i])
  }
  for(let i=0;i<2;i++)box(x,1.824+.139*i,z-.09,.46,.124,.674,i?cream:muted);
  for(const [n,c] of [[-.257,0x30566d],[.235,0x36403d]]){
   box(x,.309,z+n,.494,.389,.397,c);box(x,.504,z+n,.515,.038,.404,0x616c65)
  }
 }
 function bedWall(x,z,side){
  box(x,1.92,z,1.32,.86,.058,0xa26b40,half);
  for(let i=0;i<8;i++){
   const u=z-.466+(i%4)*.314,v=2.067-(i>3?.315:0)+.026*sin(i);
   box(x+.038*side,v,u,.246,.265,.017,i%3?cream:ochre,half,.11*sin(3*i));
   box(x+.051*side,v+.022,u,.201,.154,.017,stock[(i+1)%4],half,.11*sin(3*i));
   ball(x+.061*side,v+.103,u,.013,.019,.019,0xab4037)
  }
 }
 function light(x,z){
  box(x,3.334,z,1.20,.103,.447,0xafafa2);
  box(x,3.27,z,1.122,.045,.408,0xfff2cb,0,0,0,lit)
 }
 function landing(w){
  const f=2.79;
  for(const s of sides){
   wall(s*(4.5+w/4),f,9-w/2,.18);
   art(s*3.044,f+.159,0,1.93,1.099,1.438);
   palm(s*1.99,3.609,1.42);
   if(s<0){
    // Common hallway seating and study bench.
    couch(-5.287,3.616,1,2.631);table(-5.26,4.839,1.478,.686,.39);
    book(-5.126,.399,4.856,.402,.119)
   }else{
    box(5.533,1.708,f+.186,2.64,1.65,.11,0x906748);
    box(5.533,1.708,f+.256,2.56,1.578,.048,0xb69969);
    for(let i=0;i<6;i++){
     const u=4.77+.727*(i%3),y=2.083-(i>2?.726:0);
     box(u,y,f+.299,.567,.632,.012,i%2?linen:main,0,sin(i)*.073);
     for(let j=0;j<4;j++)box(u,y+.114-.09*j,f+.311,.369,.039,.014,j?muted:ochre);
     ball(u,y+.27,f+.319,.04,.04,.021,alt)
    }
    table(5.485,3.334,2.86,.664,.846);
    book(4.668,.853,3.382);mug(5.232,.853,3.422);lamp(6.441,.855,3.41)
   }
  }
  portal(0,f,w,header);
  box(0,(H+3.596)*.5,f,18,H-3.593,.18,plaster);
  sheet(0,.029,5.121,2.551,3.466,textile,0,true)
 }
 landing(2.88);
 if(!shared){
  const rear=-depth,mid=(2.79-depth)/2,len=depth+2.79;
  sheet(0,.034,mid,width*2,len,floor,0,true);
  box(0,3.561,mid,width*2,.247,len,plaster);
  wall(0,rear,width*2,.16);
  // Fill the unmodelled area on the map so the camera cannot enter it.
  solid(0,(rear-12)/2,18,12-depth);
  for(const s of sides){
   wall(s*width,mid,.18,len);
   solid(s*(9+width)/2,mid,9-width,len)
  }
  for(const z of [-2.42,1.128])light(0,z);
  sheet(0,.055,corner?-.381:-.096,1.85,3.08,textile,0,true);
  const uw=solo?1.645:1.467;
  if(solo){
   window(0,rear+.137,uw);
   desk(0,rear+.695);
   bed(-width+.752,.126,1,0,true);bedWall(-width+.142,.221,1);
   locker(width-.478,1.846,-1);
   couch(1.19,-1.439,1,1.43);
   art(width-.143,-.352,-half,1.849,1.146,1.39);
   palm(-1.612,-2.909,1.64)
  }else if(corner){
   window(-1.121,rear+.137,1.846);
   wall(2.215,-2.693,2.07,.184);
   wall(1.276,-4.043,.182,2.53);
   solid(2.238,-4.06,1.914,2.564);
   desk(-.004,rear+.742,1);
   desk(2.071,-2.107);
   bed(-2.453,-1.439,1,0,true);
   bed(1.923,1.86,1,1,false,half);
   locker(-2.758,1.55,1);locker(-2.753,-4.483,1);
   bedWall(-width+.138,-1.434,1);art(3.04,.109,-half,1.749,1.052,1.175);
   palm(.854,-3.935,1.52)
  }else{
   for(const s of sides){
    const x=s*(width-.757),hi=id!=='hank'||s<0;
    window(s*1.043,rear+.142,uw);
    desk(s*1.091,rear+.714,s<0?0:1);
    bed(x,third?-2.39:-.3,-s,s>0?1:0,hi);
    bedWall(s*(width-.144),third?-2.38:-.51,-s);
    if(third&&s>0)bed(x,.486,-1,2);
    else locker(s*(width-.47),1.887,-s);
    if(third&&s<0){desk(-2.377,-.376,2)}
   }
   if(third){
    locker(-2.984,.792,1);locker(2.998,2.189,-1)
   }
  }
  // Entry mirror, raised clear of the closet.
  box(-1.729,1.367,2.651,.455,1.348,.091,timber);
  box(-1.729,1.367,2.594,.414,1.281,.025,0x9db6c0);
  for(let i=0;i<11;i++){
   const x=(i-5)*.303+(corner?-.546:0),y=3.007+.012*(i-5)**2;
   ball(x,y,rear+.298,.045,.064,.044,0xffe599,0,lit);
   if(i<10)box(x+.1515,y+.006*(2*(i-5)+1)+.05,rear+.288,.319,.017,.017,dark,0,Math.atan((2*(i-5)+1)*.012/.303))
  }
 }else{
  // Four individual rooms around a common lounge, in two sample arrangements.
  const center=long?1.568:2.304,front=long?-.832:-1.948,back=-11.369,step=(front-back)*.5;
  sheet(0,.03,(front+2.79)*.5,17.7,2.79-front,floor,0,true);
  sheet(0,.03,(back+front)*.5,center*2,front-back,floor,0,true);
  box(0,3.56,-4.455,17.95,.203,14.528,plaster);
  wall(0,back,17.71,.16);window(0,back+.153,1.87);
  for(let j=0;j<3;j++)sheet(0,.048,front-1.681-j*(front-back)/3,2.046,2.761,textile,0,true);
  for(const s of sides){
   const x=s*(8.74+center)*.5;
   for(const z of [front,front-step])wall(x,z,8.74-center,.183);
   for(let j=0;j<2;j++){
    const z=front-(j+.5)*step,ent=2.14;
    for(const k of sides)wall(s*center,z+k*(step+ent)/4,.147,(step-ent)*.5);
    sheet(x,.031,z,8.74-center,step,floor,0,true);
    sheet(x,.052,z,2.29,2.873,textile,0,true);
    bed(s*7.788,z+.212,-s,(s>0?1:0)+j*2,j===0);
    desk(x,z-step/2+.709,j);
    locker(s*(center+.568),z+step/2-.768,-s);
    window(x,z-step/2+.173,1.555);
    light(x,z);
    art(s*(center+.135),z-step/2+.61,s<0?-half:half,1.76,.709,.903);
    art(s*(center-.135),z-step/2+.61,s<0?half:-half,1.83,.75,1.12);
    if(s===-1)light(0,z)
   }
   palm(s*7.603,1.496,1.427)
  }
  couch(-4.599,front+.819,1,3.376);table(-4.574,front+2.186,1.696,.724,.488);
  book(-4.817,.491,front+2.095);mug(-4.293,.5,front+2.188);
  art(-4.696,front+.159,0,1.858,1.738,1.118);
  for(const s of sides)seat(-4.535+1.594*s,front+2.168,-s*half,muted);
  for(const x of [3.621,4.87,6.119]){
   box(x,1.984,front+.313,1.225,.883,.414,timber);
   for(const s of sides){
    box(x+.301*s,1.984,front+.521,.581,.839,.05,0xb98358);
    box(x+.074*s,1.811,front+.564,.038,.177,.048,dark)
   }
  }
  box(4.871,.442,front+.465,3.942,.88,.699,timber);
  box(4.871,.935,front+.465,3.973,.123,.741,cream);
  solid(4.871,front+.465,4,.726);
  for(let j=0;j<5;j++){
   const x=3.344+j*.764;
   box(x,.433,front+.828,.73,.776,.035,0xb58a65);
   box(x+.239,.697,front+.852,.144,.047,.047,dark)
  }
  box(4.923,1,front+.459,.748,.053,.481,0x8b9196);
  box(4.923,1.16,front+.225,.038,.338,.039,dark);
  box(4.923,1.31,front+.319,.038,.039,.245,dark);
  box(3.481,1.223,front+.474,.76,.417,.552,dark);
  box(3.45,1.216,front+.76,.534,.286,.024,0x69848c);
  box(6.464,1.27,front+.428,.503,.568,.566,0x324050);mug(5.711,1,front+.486);
  box(7.481,.976,front+.636,.93,1.95,.969,0xc8ccc6);solid(7.481,front+.636,.93,.97);
  box(7.481,1.31,front+1.123,.927,.047,.026,dark);
  box(7.208,.986,front+1.165,.066,.492,.083,dark);
  for(const x of [-4.6,0,4.758])light(x,1.34)
 }
 return header
}
