// FIS 23C and 23D use the frame of the N Walkway. Their mapped masonry
// volumes remain the collision hulls. The new faces sit outside those hulls.
// MRB III reference elevations, William Wilson Associated Architects:
// https://www.alucobondusa.com/blog/vanderbilt-university/
// https://news.vumc.org/reporter-archive/photo-light-and-shadows/
import {bridgeXY,magnoliaFront} from './peabodyFrame.js';
import {buildSchools} from './schoolFacades.js';
// Heights are visual estimates in metres, from floor counts and the adjoining
// MRB III in the university's east-facing-campus aerial. Keep FIS plan geometry.
// https://www.vanderbilt.edu/150/wp-content/uploads/2023/04/vumc-buildings-01.jpg
// https://www.homes.com/school/nashville-tn/university-school-of-nashville-school/f2jggbnysv2x8/
const roofline={'23D':30.85,'531':16.4,'547':9.4};
export function cornerHeights(record) {
 const h=roofline[record.num];
 return h ? {...record,h} : record;
}
export function medicalCorner(g,T,{box,post,group,node,canvas}){
 const [x,z]=bridgeXY(0),[u,v]=bridgeXY(1);
 const frame=group(g,x,z,-Math.atan2(v-z,u-x));
 buildSchools(frame,T,{box,post,group,node,canvas});
 const {PI,hypot}=Math;
 const pale='#d7cdbb',limestone='#cebfa9',line='#b2a48f',edge='#f0e8d9',
       metal='#dce0df',joint='#83909a',alloy='#adbcc3',shade='#485765',iron='#414b53';
 const b=(...args)=>box(frame,...args);
 const panes=['#385560','#2c444c','#466773','#536e79','#2b4459','#476575','#324e5c','#345773'];
 // Long elevations share a continuous backing. Projecting stone jambs and
 // heads make real shadow reveals, with a lighter transom over each sill.
 function bays(parent,lo,hi,base,height,rows,cols,trim=pale){
  const span=hi-lo,w=span/cols,mid=(hi+lo)/2,rise=height/rows;
  const paneW=w*.60,paneH=rise*.63;
  box(parent,trim,mid,base+height*.5,.06,span,height,.24);
  for(let i=0;i<=cols;i++){
   const xx=lo+w*i,sign=i===0?1:i===cols?-1:0;
   box(parent,trim,xx+sign*(w-paneW)*.25,base+height/2,.28,
    (w-paneW)*(sign?.5:1),height,.24);
  }
  for(let j=0;j<rows;j++){
   const yy=base+(j+.5)*rise;
   box(parent,trim,mid,yy-(rise+paneH)/4,.295,span,(rise-paneH)/2,.24);
   box(parent,trim,mid,yy+(rise+paneH)/4,.294,span,(rise-paneH)/2,.24);
   for(const n of [0,-.30,.31])box(parent,line,mid,yy+n*rise,.426,span,.037,.026);
   for(let i=0;i<cols;i++){
    const xx=lo+(i+.5)*w;
    box(parent,panes[(j*3+i*5+i*j)%8],xx,yy,.20,paneW+.01,paneH,.07);
    box(parent,alloy,xx,yy,.244,.067,paneH,.067);
    box(parent,edge,xx,yy+paneH*.24,.318,paneW,.092,.30);
    box(parent,metal,xx,yy-.47*paneH,.30,paneW+.06,.17,.36);
   }
  }
 }
 function strip(parent,lo,hi,y0,y1,num,interval,depth){
  const center=(lo+hi)/2,w=hi-lo,dy=(y1-y0)/num;
  box(parent,metal,center,(y1+y0)/2,depth/2-.03,w,y1-y0,depth+.06);
  const cols=Math.max(3,Math.round(w/interval));
  for(let j=0;j<num;j++){
   const y=y0+(j+.54)*dy;
   box(parent,panes[(j*3+2)%8],center,y,depth+.04,w-.06,dy*.62,.11);
   box(parent,alloy,center,y-dy*.324,depth+.08,w,.08,.14);
   box(parent,edge,center,y+dy*.34,depth+.07,w+.08,.105,.27);
   box(parent,joint,center,y-dy*.425,depth+.044,w,.055,.067);
   for(let i=0;i<=cols;i++){
    const xx=lo+.035+i*(w-.07)/cols;
    box(parent,metal,xx,y,depth+.118,.061,dy*.64,.083);
   }
  }
 }
 const south=group(frame,0,-36.12),east=group(frame,-21.96,-36.2,PI/2);
 // The southern end meets the older medical wing at u=-32.2. Its lower
 // stories are occluded there, but the two upper stories span the full front.
 bays(south,-72.74,-22,31,10.56,2,16);
 bays(south,-32.12,-22,11.3,19.7,4,3);
 // Open at terrace height. Preserve the street-level glazing below the
 // passage and the full mass over it, with a clear route for the camera.
 box(south,shade,-27.08,2.79,.056,10.16,5.58,.21);
 strip(south,-31.94,-22.24,.25,5.42,1,1.15,.21);
 for(const [a,b] of [[-31.94,-29.75],[-24.95,-22.24]])strip(south,a,b,5.5,10.9,1,1.15,.21);
 for(const xx of [-31.78,-29.75,-24.95,-22.38]){
  box(south,limestone,xx,5.53,.66,.71,11.06,1.28);
  box(south,edge,xx,.38,.677,.79,.76,1.32);
 }
 box(south,pale,-27.05,11.01,.61,10.21,.63,1.65);
 box(south,edge,-27.05,11.38,.66,10.32,.16,1.73);
 // 21st Avenue elevation. White wraps around the projecting corner bays.
 strip(east,0,5.65,8.8,41.57,7,1.12,.86);
 strip(east,5.65,27.11,32.7,41.56,2,1.18,.57);
 bays(east,5.65,27.11,10.65,22.05,5,8);
 box(east,shade,13.55,5.3,.052,27.12,10.6,.17);
 strip(east,0,27.05,.24,10.41,2,1.24,.19);
 for(let j=0;j<7;j++){
  const xx=.4+j*4.375;
  box(east,pale,xx,5.27,.53,.82,10.54,1.16);
  box(east,line,xx,.325,.56,.9,.65,1.21);
 }
 box(east,pale,13.55,10.58,.45,27.19,.77,1.46);
 box(east,edge,13.55,10.99,.59,27.24,.13,1.55);
 for(const yy of [32.77,41.47])box(east,edge,13.55,yy,.52,27.25,.27,1.23);
 // Upper laboratory floor, slotted grilles and right-angle louver returns.
 function louver(parent,lo,hi,base,h,n){
  const w=hi-lo,center=(lo+hi)*.5;
  box(parent,iron,center,base+h*.5,.11,w,h,.36);
  for(let i=0;i<12;i++){
   const y=base+h*(i+.46)/12;
   box(parent,i%3===0?alloy:'#9aa6ad',center,y,.359,w,.113,.216).rotation.x=.22;
  }
  for(let i=0;i<=n;i++)box(parent,metal,lo+w*i/n,base+h*.5,.315,.13,h+.02,.34);
  box(parent,metal,center,base+h,.24,w+.25,.27,.64);
 }
 louver(south,-72.73,-22,41.55,3.44,16);
 louver(east,0,27.12,41.59,3.4,9);
 louver(group(frame,0,-51.03),-121.24,-72.75,41.55,3.44,15);
 // Two staggered mechanical crowns. The pitched white cheeks, seams and
 // ribbed convex front are three-dimensional all the way to the parapet.
 function crown(left,right,front,back){
  const ww=right-left,xx=(right+left)/2,steps=12,sy=44.94,dy=9.94,depth=4.82;
  const curve=t=>[front-depth*(.22*t+.78*t*t),sy+dy*t];
  const top=curve(1)[0],rear=back+3.5;
  b(metal,xx,sy+dy*.5,(rear+top)/2,ww,dy,top-rear);
  for(let i=0;i<steps;i++){
   const [z0,y0]=curve(i/steps),[z1,y1]=curve((i+1)/steps);
   const midz=(z0+z1)/2,midy=(y0+y1)/2;
   const theta=Math.atan2(z0-z1,y1-y0);
   const len=hypot(y1-y0,z1-z0);
   const face=(col,x,w,shift)=>{b(col,x,midy,midz+shift,w,len+.014,.13).rotation.x=-theta};
   face(['#c4d0d7','#b7c6ce','#c9d2d5'][i%3],xx,ww,0);
   b(joint,xx,y1,z1+.068,ww,.031,.073);
   for(let j=0;j<=8;j++)face(metal,left+ww*j/8,.141,.16);
  }
  const dz=rear-back,slant=Math.atan2(dz,dy),leg=hypot(dy,dz);
  b(metal,xx,sy+dy/2,back+dz/2,ww,leg,.24).rotation.x=slant;
  for(let i=0;i<=8;i++)b('#f0f0e9',left+i*ww/8,sy+dy/2,back+dz/2-.12,.115,leg+.1,.091).rotation.x=slant;
  for(const side of [-1,1]){
   const end=xx+side*ww/2;
   const shape=new T.Shape();
   shape.moveTo(-side*back,sy);shape.lineTo(-side*rear,sy+dy);
   for(let j=steps;j>=0;j--){
    const [zj,yj]=curve(j/steps);shape.lineTo(-side*zj,yj);
   }
   shape.closePath();
   const geo=new T.ShapeGeometry(shape);
   node(frame,geo,metal,end+side*.098,0,0,1,1,1).rotation.y=side*PI/2;
   for(let j=1;j<steps;j++){
    const z1=back+dz*j/steps,z2=curve(j/steps)[0];
    b('#9aa5ae',end+side*.118,sy+dy*j/steps,(z1+z2)/2,.034,.044,z2-z1);
   }
   const ventX=end+side*.162;
   b(shade,ventX,sy+dy-1.49,top-2.13,.095,2.85,4.11);
   for(let j=0;j<10;j++)b(metal,ventX+side*.07,sy+dy-.15-j*.29,top-2.13,.12,.145,4.14);
  }
  b(edge,xx,sy+dy+.081,(rear+top)*.5,ww+.26,.166,top-rear+.31);
 }
 crown(-51,-22.74,-36.84,-62.4);
 crown(-114.9,-82.7,-52.07,-72.2);
 // Recessed center between towers and narrow greenhouse lights.
 b('#a4aaac',-64.4,46.5,-59,24.84,3.65,12);
 for(let i=0;i<6;i++){
  const ox=-74.63+i*4.07;
  for(const sign of [-1,1])b('#8ca6b1',ox+sign*.97,49.04,-59,2.38,.17,11.4).rotation.z=-sign*.58;
  b(metal,ox,49.69,-59,.154,.174,11.54);
 }
 // Looking west from Peabody, the medical complex has three distinct parts.
 // The first is the tall windowless south block with thin projecting fins.
 // Stacked white mechanical tiers sit on a wide cantilever over the brick.
 const red='#9a5541',clay='#a76450',dark='#2d3739',shadow='#613933',dish='#bab9ae';
 const ribbed=group(frame,-21.55,7.8,PI/2);
 const flank=group(frame,-21.58,7.45,PI);
 const fin=(p,c,x,y,w,h,d=.32,f=.10)=>box(p,c,x,y,f,w,h,d);
 function slab(x,z,w,d,y,h,col){b(col,x,y,z,w,h,d)}
 function wallFace(p,x0,x1,n){
  const W=x1-x0,x=(x0+x1)/2,step=W/n;
  fin(p,red,x,15.45,W,30.9,.66,-.20);
  fin(p,dark,x,5.65,W,3,.25,.17);
  fin(p,shadow,x,18.98,W,19.7,.27,.16);
  fin(p,iron,x,27.64,W,2.25,.34,.16);
  for(const y of [7.33,26.18,29.12]){
   fin(p,line,x,y,W,.35,.68,.32);
   fin(p,edge,x,y+.14,W,.09,.86,.38);
  }
  for(let i=0;i<=n;i++){
   const X=x0+i*step;
   if(i<n)for(const y of [5.3,27.7])fin(p,metal,X+step*.5,y,.086,2.25,.15,.36);
   if(i<n){
    fin(p,i%2?red:clay,X+step/2,16.82,step-1.04,18.32,.43,.24);
    fin(p,shadow,X+step-.68,16.82,.24,18.37,.32,.35);
   }
   fin(p,limestone,X,16.5,.83,26.7,1.11,.66);
   fin(p,edge,X,16.5,.69,26.69,.14,1.237);
   fin(p,line,X,2.24,1,4.48,1.16,.61);
   fin(p,pale,X,4.37,1.1,.37,1.3,.68);
  }
 }
 wallFace(ribbed,-56.13,-.51,7);
 wallFace(flank,.46,11.22,1);
 // Step back the upper mechanical stories. Leave a slim slot of dark
 // glazing under each slab edge, and a continuous louver band on the end.
 for(const [w,d,y,h,col] of [
  [25.26,59,29.92,1.13,iron],[25.4,59.2,30.66,.33,edge],
  [23.8,57.86,32.61,3.71,metal],[24.04,58.25,34.58,.29,edge],
  [21.24,54.6,35.24,1.17,dark],[20.35,53.83,36.71,1.81,metal],
  [20.66,54.03,37.81,.39,edge],[19.53,51.9,38.68,1.43,shade],
  [19.95,52.57,40.86,2.96,'#e3dfd5'],[20.38,52.96,42.41,.23,edge],
  [19.73,52.2,42.56,.095,dish]
 ])slab(-33.55,36.13,w,d,y,h,col);
 for(let i=0;i<=18;i++)b(joint,-21.61,32.63,7.43+i*3.19,.075,3.64,.065);
 for(const y of [32.43,36.02,38.84,41.18]){
  const z=y<34?7.14:y<37?9.17:9.79;
  b(iron,-33.49,y,z,13,.86,.32);
  for(let i=0;i<5;i++)b(alloy,-33.49,y-.41+i*.19,z-.18,13.21,.086,.28);
 }
 for(let j=0;j<6;j++){
  const z=15.1+j*8.17;
  b('#c0c1b9',-32.84,43.55,z,6.4,2.08,5.19);
  b(iron,-32.84,44.62,z,5.89,.112,4.81);
  for(const x of [-34.25,-31.43])post(frame,alloy,x,44.76,z,1.2,.24);
 }
 // Red Medical Center North section between the two pale towers. Paired
 // ribbon windows, red spandrels, inset white sashes and a recessed roof.
 const mc=group(frame,-31.79,7.48,PI/2);
 fin(mc,red,21.89,15.52,43.77,31.04,.65,-.23);
 for(let j=0;j<6;j++){
  const y=4.35+j*4.38;
  for(let i=0;i<8;i++){
   const x=2.74+i*5.44;
   fin(mc,shadow,x,y,4.43,3.22,.17,.17);
   fin(mc,'#dfdcd2',x,y,4.19,3.01,.149,.26);
   for(let k of [-1,1]){
    fin(mc,panes[(i+j*2+(k>0?1:0))%8],x+k*1.03,y,1.87,2.73,.096,.355);
    fin(mc,alloy,x+k*1.03,y+.36,1.92,.118,.11,.43);
   }
   fin(mc,pale,x,y-1.54,4.41,.164,.53,.36);
  }
 }
 for(let i=0;i<=8;i++)fin(mc,clay,.29+i*5.409,15.06,.69,29.5,.32,.37);
 for(const [yy,hue,thick] of [[1.05,limestone,.33],[8.16,pale,.24],[29.64,shadow,.79],[30.36,line,.45],[30.78,pale,.27]]){
  fin(mc,hue,21.89,yy,43.95,thick,1.06,.43);
 }
 b(red,-43.06,33,-13.87,10.03,4.12,36.66);
 b(shadow,-43.06,35,-13.87,10.28,.38,37);
 b(line,-43.06,35.32,-13.87,10.63,.29,37.36);
 for(let j=0;j<9;j++)b(iron,-37.96,32.95,1-j*3.86,.19,2.05,2.51);
 // A glazed return behind the west turn. Keep the playable landing clear.
 const link=group(frame,-31.12,.06,PI/2);
 fin(link,iron,0,7.54,5.31,4.67,1.53,.012);
 fin(link,'#283c46',0,7.72,4.76,3.72,.1,.84);
 for(let j=-2;j<=2;j++)fin(link,alloy,j*1.17,7.71,.092,3.72,.18,.953);
 for(const y of [5.71,8.44,9.57])fin(link,pale,0,y,5.6,.16,.19,.94);
 fin(link,limestone,0,9.91,5.94,.45,2.74,.64);
 fin(link,edge,0,10.19,6.1,.11,2.88,.68);
 fin(link,red,0,2.74,5.33,5.48,1.65,.06);
 // The street-level door and awning are directly below the terrace.
 for(const dx of [-1,1]){
  box(south,'#283c46',-27.13+dx*.66,1.54,.535,1.28,3.05,.145);
  box(south,alloy,-27.13+dx*.66,1.09,.66,1.28,.066,.087);
  box(south,edge,-27.13+dx*.137,1.17,.744,.032,.43,.046);
 }
 box(south,metal,-27.13,3.26,1.52,4.8,.25,3.16);
 box(south,iron,-27.13,3.06,2.95,4.91,.39,.24);
 // The school across Edgehill has a tall glass gym wall with pale piers.
 // Its red garage behind is only two open parking levels facing the street.
 const gym=group(frame,35.2,-23.78);
 const gymEnd=group(frame,35.14,-38,-PI/2);
 fin(gymEnd,clay,7.11,8.2,14.22,16.4,.36,-.077);
 for(let y of [.24,3.76,13.78,16.44])fin(gymEnd,y===16.44?line:pale,7.11,y,14.44,.18,.44,.145);
 fin(gymEnd,shadow,13.66,8.72,.57,10.14,.51,.16);
 fin(gymEnd,red,13.78,8.72,.48,10.13,.53,.217);
 fin(gym,line,21.39,16.44,43,.18,.57,.08);
 fin(gym,clay,21.39,8.22,42.84,16.44,.49,-.148);
 fin(gym,shadow,21.39,14.21,40.04,1.28,.52,.18);
 fin(gym,pale,21.39,13.79,39.15,.71,.87,.41);
 fin(gym,pale,21.39,3.73,39.15,.54,.87,.41);
 fin(gym,iron,21.39,14.97,40.14,.32,1.95,.74);
 fin(gym,edge,21.39,14.8,40.05,.084,1.97,.76);
 for(let j=0;j<=9;j++){
  const x=2.16+j*4.25;
  fin(gym,pale,x,6.91,.57,13.82,.94,.46);
  fin(gym,edge,x,6.91,.49,13.82,.091,.966);
  if(j===9)break;
  fin(gym,'#203438',x+2.125,8.75,3.84,9.55,.24,.25);
  for(let i=0;i<3;i++){
   const xx=x+.89+i*1.24;
   fin(gym,i===0?'#35515b':'#2e4956',xx,10.59,1.126,5.65,.077,.403);
   fin(gym,i===2?'#233445':'#283c46',xx,5.86,1.126,3.57,.079,.409);
   fin(gym,shade,xx,11.44,1.19,.04,.09,.47);
   fin(gym,iron,xx,2.21,1.112,2.45,.22,.166);
   fin(gym,'#38474b',xx,2.51,.94,1.61,.21,.219);
   fin(gym,line,xx,.94,1.17,.15,.36,.289);
  }
 }
 const garage=(p,width,count)=>{
  fin(p,'#9c5947',width/2,4.68,width,9.48,.6,-.176);
  for(let j=0;j<count;j++){
   const x=width*(j+.5)/count,w=width/count-.43;
   for(const y of [2.1,5.78]){
    fin(p,'#482c26',x,y,w+.13,2.09,.13,.157);
    fin(p,'#18222a',x,y,w,1.91,.105,.251);
    fin(p,'#303638',x,y-.55,w,.56,.108,.325);
    fin(p,pale,x,y-1,w+.17,.124,.32,.25);
   }
  }
  for(const y of [.75,7,9.39])fin(p,pale,width/2,y,width+.1,.2,.63,.21);
 };
 garage(group(frame,20.62,-42.28),24.77,8);
 garage(group(frame,16.77,-110,-PI/2),48,15);
 garage(group(frame,16.8,-62,-PI/2+.19),20,6);
 // One Magnolia Circle. The north red-brick return is the first wing
 // visible looking south from the Peabody landing. Keep the building's
 // entrance on the east face toward Magnolia Circle, as in the survey.
 // https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/280/2023/09/11155104/programpgs-sped2-scaled.jpg
 // https://news.vanderbilt.edu/2012/01/23/one-magnolia-circle-2/
 const sgs=group(frame,36.04,47.02,PI);
 fin(sgs,'#8a4634',0,7.01,16.47,14.02,.23,-.04);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*3.73;
  fin(sgs,'#632f29',x,7.17,1.99,12.63,.22,.086);
  for(let j=0;j<3;j++){
   const y=3.01+j*4.16;
   fin(sgs,panes[i+j],x,y,1.72,3.69,.18,.179);
   fin(sgs,'#2f2b28',x,y+.82,1.73,.097,.066,.3);
   fin(sgs,'#2f2b28',x,y,.058,3.72,.073,.3);
   fin(sgs,limestone,x,y-1.88,2.02,.106,.51,.234);
  }
 }
 fin(sgs,limestone,0,.334,16.52,.68,.37,.15);
 fin(sgs,limestone,0,13.82,16.77,.4,.64,.18);
 const entry=group(frame,...magnoliaFront);
 // Brick flanks with a tall, recessed central portico.
 for(const k of [-1,1]){
  fin(entry,'#864432',k*18.64,7.99,12.41,15.98,.21,.02);
  for(const q of [14,21.81]){
   const xx=k*q;
   fin(entry,'#322c28',xx,8.09,1.63,14.77,.17,.141);
   for(let j=0;j<4;j++){
    fin(entry,panes[j+1],xx,2.81+3.55*j,1.38,3.36,.14,.228);
    fin(entry,iron,xx,3.68+3.55*j,1.45,.09,.1,.29);
   }
  }
 }
 for(let i=0;i<8;i++){
  const x=22.62*(i/7-.5);
  fin(entry,'#c3a17a',x,7.86,1.10,15.74,.32,1.582);
  fin(entry,limestone,x,12.59,1.24,.78,.48,1.551);
  fin(entry,'#906d50',x+.516,7.86,.11,15.74,.36,1.592);
 }
 fin(entry,'#c3a17a',0,12.98,23.88,.54,.67,1.55);
 fin(entry,limestone,0,15.72,24.12,.49,.75,1.6);
 // Bronze school marker set diagonally between the public sidewalks.
 const gate=group(frame,19.58,-26.46,-PI/4);
 fin(gate,limestone,0,1.34,5.5,2.68,.72,0);
 fin(gate,pale,0,2.71,5.84,.21,1.08,0);
 fin(gate,edge,0,2.85,5.98,.12,1.17,0);
 for(const side of [-1,1]){
  fin(gate,pale,side*2.48,1.36,.66,2.72,.92,0);
  fin(gate,red,side*3.59,.45,1.58,.9,.59,0);
  fin(gate,line,side*3.59,.94,1.65,.13,.71,0);
 }
 fin(gate,'#50382b',0,1.41,3.99,1.91,.186,.39);
 // The four signs share one atlas. The source coordinates below run from
 // the top of the artwork. Use its full height so the lower signs don't
 // wrap back to the school crest on the first row.
 const sheetHeight=1024;
 const signs=canvas(768,sheetHeight,c=>{
  c.fillStyle='#513728';c.fillRect(0,0,768,362);
  c.strokeStyle='#c29764';c.lineWidth=4;c.strokeRect(9,9,750,344);
  c.textAlign='center';c.font='36px Georgia';c.fillStyle='#ebcf97';
  c.fillText('UNIVERSITY SCHOOL OF NASHVILLE',384,64,710);
  c.strokeStyle='#ad825c';c.lineWidth=5;c.strokeRect(63,138,642,145);
  c.strokeRect(216,103,336,187);c.strokeRect(204,288,360,12);
  for(let i=0;i<6;i++)c.strokeRect(238+i*55,127,14,155);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)for(const x of [85,570])c.strokeRect(x+i*33,164+j*61,15,35);
  c.fillStyle='#25252b';c.fillRect(0,362,768,150);
  c.fillStyle='#fff4df';c.font='bold 78px Georgia';c.fillText('MRB III',384,465);
  c.fillStyle='#2c2929';c.fillRect(0,512,768,256);
  c.strokeStyle='#ceaf7d';c.lineWidth=3;c.strokeRect(7,520,754,240);
  c.fillStyle='#f6d99c';c.font='bold 62px Georgia';c.fillText('Susan Gray School',384,635,716);
  c.fillStyle='#fff2d4';c.font='37px Georgia';c.fillText('ONE MAGNOLIA CIRCLE',384,705);
  c.fillStyle='#864432';c.fillRect(0,768,768,256);
  c.fillStyle='#f0c38d';c.font='bold 78px Georgia';c.fillText('One Magnolia',384,880);c.fillText('Circle',384,962);
 });
 const lettering=new T.MeshLambertMaterial({map:signs});
 function sign(parent,x,y,z,w,h,start,end){
  const geom=new T.PlaneGeometry(w,h),uv=geom.attributes.uv;
  for(let i=0;i<4;i++)uv.setY(i,1-(end+(start-end)*uv.getY(i))/sheetHeight);
  node(parent,geom,lettering,x,y,z,1,1,1);
 }
 sign(gate,0,1.41,.489,3.89,1.83,2,360);
 sign(south,-27.13,3.06,3.079,2.04,.38,365,508);
 sign(south,-27.35,10.85,1.502,3.5,.59,365,508);
 sign(sgs,0,5.11,.445,5.17,1.72,515,765);
 sign(entry,-17.78,4.66,.23,4.08,1.36,770,1022);
 sign(entry,17.78,4.19,.23,5.2,1.73,515,765);
}
