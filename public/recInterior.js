// Rec Center spaces for the simulator. Counts and floor references:
// https://www.vanderbilt.edu/enrollmentbulletin/student-services/recreation-and-wellness-center/
// https://my.vanderbilt.edu/recreationandwellnesscenter/page/5/
// The 3 + 1 court arrangement, proportions of the concourse and mezzanine,
// and rooms along the hallway are illustrative, not architectural plans.
const ink=0x192e3b,gold=0xcfaa67,cream=0xfff3d8,white=0xf5f7f3,metal=0x75898e,
 wood=0xd59b57,blue=0x385d71,red=0xc56139,mint=0x488578,sides=[-1,1];
const {PI,cos,sin}=Math;
const doubleHall={half:32,back:-33,front:11.72},natatorium={half:22,back:-24.5,front:11.72};
export function recBounds(kind){
 return kind==='track'||kind==='court'?doubleHall:kind==='swim'?natatorium:null
}
function hall(t,bounds){
 const {box,pane,plaque,sheet,texture,lit}=t;
 const {half,back}=bounds,depth=12-back,mid=12-depth/2,roof=bounds===doubleHall?11:8.1;
 // A single double-height volume is shared across the court and track levels.
 for(const s of sides){
  box(s*(half+.21),roof/2,mid,.27,roof,depth,0xe7e0cf);
  box(s*half,1.05,mid,.11,2.1,depth,ink);
  for(let z=back+2.34;z<10.5;z+=4.6){
   pane(s*(half-.08),z,-s*PI/2,3.96,roof-4.57,roof-.66);
   box(s*(half-.12),roof/2,z-2.2,.34,roof,.22,blue)
  }
 }
 for(const [z,h] of [[back,0],[12,.1]]){
  box(0,roof*.5,z+h,half*2+.5,roof,.22,0xe1dccc);
  box(0,roof*.34,z+(z===12?-.09:.15),half*2,.34,.17,ink);
  box(0,roof*.34+.23,z+(z===12?-.09:.15),half*2,.084,.18,gold);
  for(let x=-half+2.44;x<half-1.75;x+=4.9)
   pane(x,z+(z===12?-.11:.2),z===12?PI:0,4.58,roof-3.81,roof-.8)
 }
 box(0,roof+.12,mid,half*2+.5,.23,depth,white);
 for(let z=back+2.3;z<12;z+=6){
  box(0,roof-.23,z,half*2,.39,.16,0x617078);
  box(0,roof-.78,z,half*2,.12,.13,metal);
  for(let x=-half+2,i=0;x<half-1;x+=4,i++){
   box(x,roof-.54,z,4.12,.076,.094,metal,0,i%2?.162:-.162);
   if(i%2===0){
    box(x,roof-.94,z,2.96,.19,.5,ink);
    box(x,roof-1.05,z,2.87,.05,.43,0xfff8d6,0,0,0,lit)
   }
  }
 }
 if(bounds===doubleHall){
  // Plank joints, not one draw call per piece of maple.
  const maple=texture(512,512,(g,w,h)=>{
   for(let j=0;j<36;j++)for(let i=-1;i<6;i++){
    const x=(i+((j*3)%7)/7)*w/5,y=j*h/36;
    g.fillStyle=['#e6ba7c','#e9c38b','#edc68f','#e6bd84','#dfa867'][Math.abs(i+3*j)%5];
    g.fillRect(x,y,w/5+1,h/36+1);g.strokeStyle='#60340032';g.lineWidth=.7;g.strokeRect(x,y,w/5,h/36)
   }
  });
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)sheet((i-2.5)*half/3,0,mid+(j-1.5)*depth/4,half/3+.005,depth/4+.005,maple,0,true);
 }
 plaque(0,roof-4.64,back+.27,half*.34,.93,bounds===doubleHall?'DAVID WILLIAMS II  •  THE REC':'AQUATICS   /   25 YARDS')
}

function basket(t,x,z,s){
 const {box,ring,block}=t,base=z+s*1.43;
 box(x,2.05,base,.18,4.1,.22,metal);
 box(x,1.02,base,.41,2.04,.46,ink);
 box(x,3.73,z,.17,.18,2.98,ink);
 block(x,base,.44,.5);
 const board=z-s*1.11;
 box(x,3.47,board,1.83,1.22,.09,0xc3dadc);
 for(const a of sides){
  box(x+a*.89,3.47,board,.052,1.24,.13,white);
  box(x,3.47+.586*a,board,1.82,.06,.13,white);
  box(x+.29*a,3.28,board-s*.06,.034,.45,.031,red);
  box(x,3.28+a*.21,board-s*.06,.61,.038,.031,red)
 }
 box(x,3.02,board-s*.127,.13,.09,.24,red);
 const hoop=board-s*.38;
 ring(x,3.05,hoop,.24,0xe56321);
 for(let i=0;i<12;i++){
  const a=PI*i/6;
  box(x+.203*sin(a),2.86,hoop+.203*cos(a),.016,.385,.016,white,a,0,.18)
 }
 ring(x,2.685,hoop,.17,white);
}
function net(t,x,z,width,top,h){
 const {box,block,sheet,texture}=t;
 for(const s of sides){
  box(x+s*width/2,top/2,z,.105,top+.19,.105,metal);
  box(x+s*width/2,.53,z,.18,1.06,.18,blue)
 }
 // Double-sided mesh pattern, with open sight lines in both renderers.
 const mesh=texture(1024,128,(g,w,H)=>{
  g.fillStyle='#182b379c';
  for(let i=0;i<w;i+=10)g.fillRect(i,0,1.6,H);
  for(let i=0;i<H;i+=11)g.fillRect(0,i,w,1.7)
 },true,true);
 for(const a of [0,PI])sheet(x,top-h/2,z,width,h,mesh,a);
 for(const y of [top,top-h])box(x,y,z,width,.051,.051,cream);
 block(x,z,width+.21,.19)
}
function games(t){
 const {box,sheet,texture,plaque,block}=t;
 const floorMark=texture(768,1440,(g,w,h)=>{
  g.fillStyle='#213441';g.fillRect(w/2-122,0,244,297);g.fillRect(w/2-122,h-297,244,297);
  g.strokeStyle='#fff8d9';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);
  g.beginPath();g.arc(w/2,h/2,96,0,PI*2);g.stroke();
  g.fillStyle='#26323a';g.fillRect(0,h/2-2,w,4);
  for(const y of [0,h]){
   g.save();if(y) {g.translate(w,h);g.rotate(PI)}
   g.strokeStyle='#253a42';g.beginPath();g.moveTo(36,2);g.lineTo(36,111);g.arc(w/2,111,348,PI,0,true);g.lineTo(w-36,2);g.stroke();
   g.strokeStyle='#fff9df';g.strokeRect(w/2-122,3,244,297);g.beginPath();g.arc(w/2,300,92,0,PI*2);g.stroke();g.restore()
  }
  g.fillStyle='#253a42';g.beginPath();g.arc(w/2,h/2,71,0,2*PI);g.fill();
  g.fillStyle='#efc478';g.font='bold 95px Georgia';g.textAlign='center';g.fillText('V',w/2,h/2+34)
 },true,true);
 for(const x of [-16.6,0]){
  sheet(x,.017,-10.5,14.7,28,floorMark,0,true);
  for(const s of sides)basket(t,x,-10.5+s*14,s)
 }
 const x=16.6;
 box(x,.007,-10.5,9,.014,18,0x4b8280);
 for(const s of sides){
  box(x+s*4.5,.02,-10.5,.071,.012,18,cream);
  for(const d of [3,9])box(x,.02,-10.5+s*d,9,.012,.072,cream)
 }
 net(t,x,-10.5,10,2.42,1);
 for(const s of sides){
  box(s*8.3,8.21,-10.5,.17,.18,29,metal);
  for(let n=0;n<8;n++)box(s*8.3,7.9,-23.1+n*3.6,.29,.54,3.52,n%2?0x263e4b:0x455f70);
  for(let i=0;i<7;i++){
   const x=s*28.35,z=-22.5+4*i;
   for(let j=0;j<3;j++){
    box(x+s*j*.66,.25+j*.2,z,.65,.5+j*.4,3.9,blue);
    box(x+s*j*.66,.53+j*.4,z,.64,.065,3.89,gold)
   }
  }
  block(s*29,-10.5,2,28)
 }
 for(const [i,name] of ['01    BASKETBALL','02    BASKETBALL','03    VOLLEYBALL'].entries()){
  const X=(i-1)*16.6;
  plaque(X,3.28,-32.44,6.8,1.02,name);
  for(let j=-3;j<=3;j++)box(X+j*2,1.16,-32.77,1.95,2.32,.31,j%2?ink:blue);
  for(let j=-1;j<=1;j++)box(X+j*1.96,7.25,-32.4,1.52,2.78,.07,j?ink:gold)
 }
}
function runningTrack(t){
 const {box,block,plaque}=t;
 // The open center has real depth. Only the perimeter has a floor, with
 // guard rails along the inner edge. Its sections align on both levels.
 const y=4.8;
 for(const s of sides){
  for(const [x,z,w,d] of [[0,-10.5+s*19.25,64,6.5],[s*29,-10.5,6,32]]){
   box(x,y-.221,z,w,.318,d,ink);
   box(x,y-.031,z,w,.062,d,0x984d3c)
  }
  const edge=-10.5+s*16;
  for(const h of [.15,.52,.79,1.13]){
   box(0,y+h,edge,52,.074,.078,h>1?gold:metal);
   box(s*26,y+h,-10.5,.077,.074,32,h>1?gold:metal)
  }
  for(let i=0;i<=26;i++)box(i*2-26,y+.56,edge,.073,1.12,.075,ink);
  for(let i=0;i<=16;i++)box(s*26,y+.56,i*2-26.5,.07,1.12,.07,ink);
  for(const x of [-26,-8.3,8.3,26]){
   box(x,2.25,edge,.29,4.5,.29,metal);
   box(x,1.13,edge,.44,2.26,.44,ink);
   block(x,edge,.45,.45)
  }
  for(const x of [-16.6,0,16.6])plaque(x,4.24,edge+s*.1,3.5,.48,['COURT  01','COURT  02','COURT  03'][Math.sign(x)+1],ink,s<0)
 }
 // Give the painted lanes radiused corners, tangent to both straights.
 for(const radius of [5.1,6.2,7.3,8.4]){
  const col=radius===5.1?gold:white;
  for(const s of sides){
   box(s*(22.6+radius),y+.006,-10.5,.065,.012,25.2,col);
   box(0,y+.006,-10.5+s*(12.6+radius),45.2,.012,.065,col);
   for(const q of sides)for(let i=0;i<8;i++){
    const a=(i+.5)*PI/16;
    box(s*(22.6+radius*cos(a)),y+.006,-10.5+q*(12.6+radius*sin(a)),.069,.012,2*radius*Math.tan(PI/32)+.009,col,-s*q*a)
   }
  }
 }
 for(const s of sides){
  box(s*12,y+.008,-10.5+s*19.35,.091,.013,3.34,white);
  for(const dir of sides)box(-s*11,y+.008,-10.5+s*19.35+dir*.17,.81,.014,.083,cream,s*dir*.46)
 }
}

function pool(t){
 const {box,plaque,block,sheet,texture}=t,half=11.43,z=-9.8;
 // 25 yards, 16 lanes. End walls and water surface are below deck height.
 const tiles=texture(512,512,(g,w,h)=>{
  g.fillStyle='#eae6d9';g.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=32)for(let j=0;j<h;j+=32){
   g.fillStyle=(i+j)%320===0?'#b6cdd0':'#ddd9d0';g.fillRect(i,j,30,30)
  }
 });
 for(const s of sides){
  const edge=z+s*half,wall=s<0?-24.5:12;
  const depth=Math.abs(edge-wall);
  for(let i=-3;i<=3;i++)sheet(i*6.29,0,(wall+edge)/2,6.3,depth,tiles,0,true);
  for(let j=-2;j<=2;j++)sheet(s*20,0,z+j*4.572,4,4.576,tiles,0,true);
  box(0,-1,edge,36,2,.065,blue);
  box(s*18,-1,z,.065,2,22.86,blue);
  box(0,.015,edge+s*.21,36,.03,.29,ink);
  box(s*18.18,.012,z,.28,.024,22.86,blue);
  for(let i=-3;i<=3;i++)box(i*4.91,.011,edge+s*.22,4.82,.036,.20,white);
  for(let j=-3;j<=3;j++){
   box(s*21,.26,z+j*2.7,.65,.52,2.59,metal);
   box(s*21,.55,z+j*2.7,.67,.08,2.58,gold)
  }
  block(s*21,z,.72,19);
  for(const i of [-1,0,1])for(const q of sides){
   const Z=z+7*i+q*.32;
   box(s*18.46,.41,Z,.065,.82,.064,metal);
   box(s*17.98,.82,Z,.975,.068,.065,metal);
   box(s*17.51,.32,Z,.062,1.08,.065,metal);
   block(s*18.28,Z,.5,.086)
  }
 }
 const water=texture(1408,896,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#138baf');grad.addColorStop(.55,'#4dc5d5');grad.addColorStop(1,'#0e8fb3');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  const lane=w/16;
  for(let i=0;i<16;i++){
   const x=(i+.5)*lane;
   g.fillStyle='#073e5f99';g.fillRect(x-4,60,8,h-120);
   for(const y of [60,h-60])g.fillRect(x-20,y-4,40,8)
  }
  g.lineWidth=2;
  for(let i=0;i<2400;i++){
   const x=(i*113.71)%w,y=(i*67.71)%h;
   g.strokeStyle=i%5?'#f9fffe43':'#07569145';g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+14,y-7*sin(i*.22),x+19+14*cos(i),y+3);g.stroke()
  }
 },true);
 if(water.map)water.name='Rec animated pool water';
 sheet(0,-.16,z,36,22.86,water,0,true);block(0,z,36,22.86);
 for(let i=0;i<=16;i++){
  const x=-18+2.25*i;
  for(let j=0;j<23;j++)box(x,-.098,z+11-j,.105,.105,.98,j<3||j>19?red:j%2?blue:white);
  if(i===16)continue;
  const X=x+1.125;
  box(X,.32,z-half-.69,.36,.64,.5,metal);
  box(X,.65,z-half-.63,.65,.094,.73,blue,0,0,-.075);
  block(X,z-half-.66,.72,.75);

 }
 const signs=texture(1536,64,(g,w,h)=>{
  g.fillStyle='#182b40';g.fillRect(0,0,w,h);g.fillStyle='#f1c472';g.font='bold 40px Arial';g.textAlign='center';
  for(let i=0;i<16;i++)g.fillText(String(i+1).padStart(2,'0'),(i+.5)*w/16,48)
 },true);
 sheet(0,2.1,-24.27,36,1.5,signs);
 plaque(0,3.11,2.74,5.4,.44,'SWIM   /   16 LANES');
 for(const x of [-2.55,2.55])box(x,5.59,2.74,.037,4.89,.037,metal)
}

function racket(t){
 const {box,block,plaque,ball}=t;
 for(const s of sides){
  const x=3.91*s;
  box(x,.014,-4.71,6.4,.026,9.75,wood);
  box(x,2.6,-9.625,6.55,5.2,.16,white);block(x,-9.625,6.55,.16);
  for(const q of sides){
   const X=x+q*3.25;
   box(X,2.45,-4.71,.131,4.9,9.9,white);
   box(X,2.65,-4.71,.14,.05,10.4,red,0,0,.29);block(X,-4.71,.15,9.9);
   box(X-q*.8,.034,-2,.055,.012,1.58,red);
   for(const z of [-2.76,-1.24])box(X-q*.43,.035,z,.84,.018,.054,red)
  }
  for(const h of [.48,1.78,4.57])box(x,h,-9.524,6.4,.054,.035,red);
  box(x,.034,-4.13,6.43,.013,.057,red);box(x,.034,-1.98,.054,.013,4.32,red);
  box(x,.225,-9.51,6.39,.45,.035,0xacc3c1);
  plaque(x,4.87,-9.46,3.43,.4,'SQUASH   /   0'+(s>0?'2':'1'));
  ball(x+.81,.055,-6.5,.044,.044,.044,ink)
 }
}
function badminton(t){
 const {box,plaque,block}=t;
 box(0,.014,-2.4,6.15,.027,13.45,mint);
 for(const s of sides){
  for(const a of [2.58,3.05])box(s*a,.034,-2.4,.045,.012,13.4,white);
  for(const d of [1.98,5.94,6.7])box(0,.034,-2.4+s*d,6.1,.012,.055,white);
  box(0,.034,-2.4+s*4.35,.055,.012,4.69,white);
  for(let i=-1;i<=1;i++){
   const x=6.9*s,z=-2.4+i*4.55;
   box(x,.48,z,.69,.12,3.9,wood);
   for(const n of sides)box(x,.22,z+n*1.65,.39,.43,.16,ink);
   block(x,z,.72,4)
  }
 }
 net(t,0,-2.4,6.34,1.55,.79);
 plaque(0,2.13,-11.46,4.9,.61,'COURT   04')
}
function corridor(t,staff){
 const {box,plaque,block,solid,table,screen,seat,book,mug,cyl,ball}=t;
 // Visitors enter a shared hallway and can turn into either side room.
 box(0,.008,.68,17.43,.016,15.66,staff?0xcbb899:0xc8d7d6);
 for(const s of sides){
  const x=s*4.31;
  for(const side of sides){
   box(x+side*2.34,1.72,2.7,2.59,3.44,.21,0xddd7c8);
   box(x+side*2.34,.12,2.81,2.59,.22,.049,ink);
   block(x+side*2.34,2.7,2.6,.23);
   box(x+side*1.08,1.22,2.71,.11,2.44,.33,blue)
  }
  box(x,2.94,2.7,2.1,1,.21,0xddd7c8);
  const label=staff?s<0?'REC OFFICE':'STORAGE':s<0?'MEN   /   LOCKERS':'WOMEN   /   LOCKERS';
  plaque(x,2.91,2.854,3.63,.446,label);
  box(x,3.52,-2.04,7.31,.2,9.8,white);
  box(x,3.38,-1,1.92,.075,.4,cream,0,0,0,t.lit);
  for(const side of sides){
   const X=x+side*3.61;
   box(X,1.72,-2.1,.16,3.45,9.74,0xd8dacc);
   block(X,-2.1,.16,9.74)
  }
  box(x,1.72,-6.88,7.22,3.45,.17,0xe5e0d1);block(x,-6.88,7.22,.18);
  if(staff&&s<0){
   for(const side of sides){
    const X=x+side*1.85;
    table(X,-3.6,2.25,1,.81);screen(X,.812,-3.75);book(X+.62,.81,-3.5);mug(X-.68,.81,-3.48);
    seat(X,-4.48,0,blue);seat(X,-2.54,PI,ink)
   }
   plaque(x,2.11,-6.73,3.59,.55,'RECREATION    •    STAFF')
  }else if(staff){
   for(const side of sides){
    const X=x+side*2.88;
    solid(X,-2.54,.95,7.25);
    for(let i=0;i<4;i++){
     const z=i*1.83-5.3;
     for(const q of sides)box(X,1.28,z+q*.89,.82,2.56,.047,blue);
     for(let row=0;row<3;row++){
      const y=.19+.84*row;
      box(X,y,z,.94,.087,1.81,ink);
      if(row===2)for(let k=-1;k<=1;k++)ball(X,y+.28,z+k*.51,.244,.244,.244,k?wood:white);
      else{
       box(X,y+.32,z,.76,.55,1.31,row?mint:0x68737f);
       box(X,y+.59,z,.81,.06,1.38,0xa7c6c3);
       box(X-side*.39,y+.36,z,.02,.14,.39,white)
      }
     }
    }
   }
  }else{
   for(const side of sides){
    const X=x+side*3.24;
    solid(X,-2.2,.58,8.7);
    for(let i=0;i<14;i++){
     const z=-6.2+i*.615;
     box(X,1.04,z,.55,2.08,.598,i%2?blue:ink);
     for(let j=0;j<3;j++)box(X-side*.28,1.83-j*.07,z,.025,.025,.3,0x899da3);
     box(X-side*.299,1.07,z+.19,.047,.143,.063,gold)
    }
   }
   box(x,.48,-3.34,.68,.105,4.34,wood);
   for(const n of sides)box(x,.233,-3.34+n*1.73,.52,.46,.17,metal);
   solid(x,-3.34,.7,4.35);
   for(let j=0;j<3;j++)box(x,.57+j*.077,-4.5,.48,.074,.75,j%2?mint:white);
   cyl(x,.734,-2.33,.099,.4,blue);cyl(x,.958,-2.33,.073,.08,gold)
  }
 }
 // A clear central corridor leads back to the lift. Dashed guidance stripe.
 for(const x of [-6.96,-4.31,-1.5,1.5,4.31,6.96])box(x,.025,5.02,1.75,.018,.041,gold);
 plaque(0,2.44,-10.94,4.91,.52,'←   LIFT    /    MAIN LOBBY')
}
function quiet(t){
 const {box,cyl,ball,block,palm,sheet,texture}=t;
 const woodSlats=texture(768,256,(g,w,h)=>{
  for(let i=0;i<64;i++){
   g.fillStyle=['#8d694b','#845535','#9a6d46','#705542'][i%4];g.fillRect(i*12,0,12,h);
   g.fillStyle='#3c2c25';g.fillRect(i*12,0,2,h)
  }
 });
 box(0,2.2,-10.75,15,4.4,.25,ink);block(0,-10.75,15,.28);
 sheet(0,2.2,-10.61,15,4.4,woodSlats);
 for(let i=0;i<4;i++)cyl(0,.113+i*.217,-9.05,1.94-i*.15,.22,0xa59275);
 block(0,-9.05,3.91,3.93);
 for(const x of [-6.6,-4.4,4.4,6.6])palm(x,-8.87,2.14);
 for(const s of sides){
  for(const a of [2.3,4.63,6.95])for(const z of [-4,-.6,2.8]){
   const x=s*a;
   box(x,.031,z,1.31,.06,2.24,a===4.63?mint:0x7e948e);
   ball(x,.121,z+.69,.511,.155,.43,cream);block(x,z+.69,1.02,.86);
   box(x,.076,z-.74,.87,.086,.32,0x9fb7ab)
  }
 }
}
export function buildRecRoom(kind,t){
 if(kind==='court'||kind==='track'){
  t.elevation(kind==='track'?4.8:0);
  hall(t,doubleHall);games(t);runningTrack(t);
  t.elevation(0);
  if(kind==='track')t.block(0,-10.5,52.1,32.1)
 }else if(kind==='swim'){
  hall(t,natatorium);pool(t)
 }else if(kind==='squash')racket(t);
 else if(kind==='badminton')badminton(t);
 else if(kind==='lockers'||kind==='staff')corridor(t,kind==='staff');
 else if(kind==='quiet')quiet(t);
 else return false;
 return true
}

// The existing climbing wall stays visible behind two entry desks. Keep the
// broad central aisle and crossing to the mission partner unobstructed.
export function welcomeRec(t){
 const {box,solid,plaque,screen,palm,clock,couch,ball,cyl,lit}=t;
 for(const side of sides){
  const x=side*5.35;
  box(x,.555,1.72,4.65,1.11,1.24,ink);
  box(x,1.11,1.72,4.91,.093,1.39,wood);
  box(x,.99,2.35,4.55,.042,.037,gold,0,0,0,lit);
  for(let n=0;n<20;n++)box(x-2.14+n*.225,.5,2.347,.144,.82,.06,n%2?0x92643c:0xaf794d);
  solid(x,1.72,4.88,1.35);screen(x+side*.33,1.168,1.72);
  box(x-side*1.34,1.21,2.08,.43,.124,.32,ink);
  box(x-side*1.34,1.28,2.08,.33,.031,.21,0x7ceacb,0,0,0,lit);
  for(let i=0;i<3;i++)box(x+side*1.49,1.237+.128*i,1.7,.79,.12,.54,i===1?mint:white);
  for(const a of sides)box(x+a*1.7,5.84,1.9,.032,4.25,.032,ink);
  plaque(x,3.65,1.9,4.7,.67,side<0?'01    COURTS    /    POOL':'02    TRACK    /    STUDIOS');
  plaque(x,3.12,1.9,4.7,.36,side<0?'WEIGHTS    •    LOCKERS':'CARDIO    •    SQUASH    •    OFFICES',blue);
  palm(x+side*2.29,4,2.35);
  couch(x,-4.65);couch(x,6.81);
  for(const dir of sides)box(x+dir*1.65,6.17,-5,.079,3.6,.09,metal);
  plaque(x,4.37,-5,3.9,.61,side<0?'BOULDERING':'CLIMBING');
  for(const u of [-1,1]){
   cyl(x+u*.67,3.94,-9.48,.029,7.19,u<0?red:cream);
   ball(x+u*.67,.432,-9.48,.111,.138,.091,blue)
  }
 }
 clock(0,5.88,-9.96,.61);
 // Thin inlaid brass ribbon in the entry floor.
 for(const x of [-2.23,2.23])box(x,.013,2.69,.041,.018,13.59,gold);
 const mark=t.texture(640,640,(g,w)=>{
  g.translate(w/2,w/2);g.beginPath();g.arc(0,0,312,0,PI*2);
  g.fillStyle='#203340';g.fill();g.strokeStyle='#c7a266';g.lineWidth=14;g.stroke();
  g.beginPath();g.arc(0,0,270,0,PI*2);g.lineWidth=3;g.stroke();
  g.font='bold 185px Georgia';g.textAlign='center';g.fillStyle='#f8e7c3';g.fillText('REC',0,50,440);
  g.font='bold 37px Arial';g.fillText('V A N D E R B I L T',0,126,366)
 },false,true);
 t.sheet(0,.025,2,3.45,3.45,mark,0,true)
}
