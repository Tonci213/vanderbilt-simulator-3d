// Alumni Lawn approach, in metres relative to the mapped 52 × 34 m Sarratt
// core. The arrangement is from Vanderbilt's Jan 2020 photo and EAV p.16.
// https://news.vanderbilt.edu/2020/01/31/from-our-social-dores-7/
// https://www.vanderbilt.edu/studentcenters/wp-content/uploads/sites/151/EAV-Event-Spaces.pdf#page=16
// Dimensions, paving, plants and furniture positions are visual estimates.
const H=1.08,edge=23,steps=7,run=2.45,half=4,front=17,reach=18;
const tables=[-15,-10.7,-6.4,6.4,10.7,15],row=21.1;
const steel=0x273738,cap=0xd2c4aa,clay=0x994d3c,cream=0xe5dacf,concrete=0xbaa78f;
const sides=[-1,1],ramp=14;
export function sarrattTerrain({wall,flight}){
 flight(0,edge,half*2,run,steps,H,{landing:edge-front});
 // Single platform continues across both sides of the central stair.
 flight(0,edge,reach*2,.01,1,H,{landing:edge-front});
 flight(-half,edge+run/2,run+.015,ramp,0,H,{side:-1});
 for(const s of sides){
  wall(s*half,edge+run/2,.096,run+.24,H+1);
  wall(s*reach,20,.35,6,H+1);
 }
 wall(11,edge,14,.34,H+1);
 wall(-11,edge+run,14,.28,H+1);
 wall(-12.24,edge,11.52,.24,H+1);
 wall(9.85,24.1,11.34,1.98,1.04);
 for(const x of tables)wall(x,row,2.12,2.12,H+1.18);
}
// The rendered geometry below uses this same coordinate system in WebGL
// and on the canvas renderer. Slanted pieces connect real endpoints.
export function sarrattTerrace({box,beam,disc,brick,detail}){
 const block=(x,y,z,w,h,d)=>{brick(x,y,z,w,h,d);box(cap,x,y+h/2+.056,z,w+.04,.112,d+.05)};
 const rail=(x,y,z,X,Y,Z,n=4)=>{
  for(let i=0;i<=n;i++){
   const t=i/n;
   box(steel,x+t*(X-x),y+t*(Y-y)+.424,z+t*(Z-z),.06,.966,.06);
  }
  beam(steel,x,y+.89,z,X,Y+.89,Z,.062);
  if(detail)beam(steel,x,y+.57,z,X,Y+.57,Z,.038);
 };
 // Paving slab, scored joints, thin projecting nosings, shadows under rails.
 box(0xcbbca7,0,H/2,20,36,H,6);
 box(0xccc2ac,0,.003,26.77,38,.006,2.65);
 if(detail){
  for(let i=-11;i<=11;i++)box(concrete,1.5*i,H+.002,20,.014,.004,5.98);
  for(let v=18.5;v<23;v+=1.5)box(concrete,0,H+.002,v,36,.004,.014);
 }
 for(let i=0;i<steps;i++){
  const h=H*(1-i/steps),z=edge+run*(i+1)/steps;
  box(i%2?0xcebea3:0xc3b597,0,h/2,z-run/steps/2,half*2,h,run/steps);
  box(0xe8e2d5,0,h-.024,z-.016,half*2,.048,.032);
 }
 for(const s of sides){
  rail(s*half,H,edge,s*half,0,edge+run,3);
  block(s*reach,.71,20,.31,1.42,6);
  rail(s*reach,H+.34,17,s*reach,H+.34,23);
 }
 block(11,.715,edge,13.97,1.43,.32);
 rail(4.1,H+.32,23,17.92,H+.32,23,9);
 // The ramp opens onto the patio left of the stairs. No rail across its landing.
 beam(0xc2b59e,-half,H-.051,edge+run/2,-reach,-.051,edge+run/2,.102,run);
 for(const [z,t] of [[edge,2.48],[edge+run,0]]){
  const y=H*(1-t/ramp),x=-half-t;
  rail(x,y,z,-reach,0,z,8);
  beam(clay,x,y-.03,z,-reach,-.03,z,.57,.24);
  beam(cap,x,y+.278,z,-reach,.278,z,.055,.28);
  if(detail)for(let i=0;i<16;i++){
   const height=y*(1-(i+.5)/16);
   box(clay,x-(ramp-t)*(i+.5)/16,height/2,z,(ramp-t)/16,height,.234);
  }
 }
 // Seat-height brick planter, low evergreen shrubs beside the retaining wall.
 block(9.85,.221,24.1,11.34,.442,1.98);
 for(let i=0;i<15;i++){
  const y=.79+.09*Math.sin(i*7);
  disc([0x4c6638,0x385a39,0x60804c][i%3],4.84+i*.72,y,24.1+.15*Math.cos(i),.65,.42,2*(y-.499));
 }
 // Deep horizontal soffit, narrow metal fascia, set-in lights.
 box(0x756959,10.35,4.88,18.43,27.5,.24,3.02);
 box(0xd6cdc0,10.35,5.199,19.96,27.54,.875,.234);
 box(cream,10.35,5.65,19.96,27.6,.087,.28);
 for(let i=0;i<12;i++){
  const x=-3.33+i*2.485;
  box(0x968b7e,x,5.207,20.082,.023,.86,.016);
  if(i<11){
   box(0x655e57,x,4.746,18.47,.065,.064,2.81);
   disc(0xffebbe,x+1.25,4.75,18.69,.14,.135,.065);
  }
 }
 for(const x of tables){
  disc(steel,x,H+.395,row,.099,.099,.79);
  disc(steel,x,H+.79,row,.68,.68,.073);
  const shade=Math.abs(x)!==6.4;
  if(shade){
   disc(steel,x,H+1.65,row,.031,.031,1.77);
   disc(0x15423e,x,H+2.34,row,1.44,.12,.51);
   disc(0x2c6660,x,H+2.065,row,1.44,1.44,.079);
   if(detail)disc(0xcfaf6f,x,H+2.616,row,.079,.049,.09);
  }
  for(const s of sides){
   const u=x+s*.92;
   box(steel,u,H+.47,row,.48,.065,.53);
   box(steel,u+s*.21,H+.71,row,.053,.47,.53);
   box(steel,u,H+.225,row,.075,.45,.08);
   if(detail)box(steel,x+s*.47,H+.085,row,.937,.078,.08);
  }
 }
}
// Secondary.js builds this plot in 53 × 25 units. Restore the measured
// footprint before adding the approach, including the roof over the walk.
export function terrace3D({put,box,wall,T}){
 const taper=new Map();
 function disc(m,x,y,z,b,t,h){
  const ratio=t/b;
  if(!taper.has(ratio))taper.set(ratio,new T.CylinderGeometry(ratio,1,1,10));
  put(taper.get(ratio),m,x,y,z,b,h,b);
 }
 function beam(m,x,y,z,u,v,w,r,d=r){
  const b=box(m,(x+u)/2,(y+v)/2,(z+w)/2,Math.hypot(u-x,v-y,w-z),r,d);
  b.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(u-x,v-y,w-z).normalize());
 }
 sarrattTerrace({box,beam,disc,brick:wall,detail:true});
}

// Front elevation for the software renderer. Keep the three doors at
// the same place as the scanner and the top landing.
export function sarrattElevation({box,P,list}){
 const beam='#dccebc',frame='#293e45';
 box(-26,0,52,12.9,'#ac6042');
 for(let y=.15;y<12.9;y+=.172)box(-26,y,52,.009,'#ffd8b960',45);
 function pane(x,y,w,h,n){
  box(x,y,w,h,frame);
  const step=w/n;
  for(let i=0;i<n;i++){
   box(x+.05+step*i,y+.06,step-.1,h-.12,'light');
   box(x+.05+step*i,y+h*.47,step-.1,h*.44,'#d7ebe849',122);
  }
  box(x,y+.64*h,w,.064,'#b3bdba',126);
 }
 for(let k=0;k<3;k++){
  const y=1.65+3.83*k;
  for(let i=0;i<5;i++){
   pane(3.63+4.45*i,y,4.23,2.86,4);
   if(i<3||k===2)pane(-25.67+4.34*i,y,3.67,2.76,3);
  }
  box(3.38,y+2.85,22.62,.96,beam);
  box(3.38,y+2.85,22.62,.135,'#a8a294');
  for(let x=4;x<26;x+=3.19)box(x,y+2.91,.033,.88,'#b0a99e');
 }
 box(-26,13.24,52,2.76,'#aa6446');
 box(-26,15.72,52,.28,beam);
 pane(-3.45,H,6.9,11.8,6);
 for(let j=-1;j<=1;j++){
  const x=j*1.18;
  box(x-.585,H,1.17,2.49,'#b4bbb9');
  box(x-.5,H+.08,1,2.29,'#304650');
  box(x-.49,H+.97,.98,.056,beam);
  box(x+.35,H+.76,.065,.46,beam);
 }
 list.push(['label',[P(-11.54,6.3),P(-4.67,6.3),P(-8.1,6.64)],145,'SARRATT | RAND']);
 list.push(['label',[P(-11.54,5.79),P(-4.67,5.79),P(-8.1,5.96)],107,'STUDENT CENTER            HALL']);
}
export function terraceLite(p,objects,flat){
 const {cos,sin,PI}=Math,a=p.a;
 const pt=(u,y,v)=>[p.x+cos(a)*u+sin(a)*v,y,p.z-sin(a)*u+cos(a)*v];
 const color=m=>'#'+m.toString(16).padStart(6,'0');
 function solid(m,u,y,v,w,h,d,r=1,dx=0,dz=0,n=4){
  const [x,,z]=pt(u,0,v);
  const footprint={x,z,w,d,a},faces=[];
  const ring=t=>Array.from({length:n},(_,i)=>{
   const k=(.5-i)*PI*2/n+PI/2;
   const f=(t?r:1)*(n===4?Math.SQRT2:1)*.5;
   const X=cos(k)*w*f,Z=sin(k)*d*f;
   return pt(u+X,y+(t-.5)*h+dx*X+dz*Z,v+Z);
  });
  const l=ring(0),b=ring(1);
  for(let i=0;i<n;i++){
   const j=(i+1)%n,k=a+i*2*PI/n;
   const c=m===clay?'#9e503e':color(m);
   faces.push({center:l[i],dirx:sin(k),dirz:cos(k),list:[[c,[l[i],l[j],b[j],b[i]],117]]});
  }
  const top=y+h/2;
  faces.push({roof:b,top,color:color(m)});
  if(y>3.2)faces.push({roof:l,top:-1,color:'#6e6257'});
  objects.push({x,z,faces,low:faces,footprint,size:Math.hypot(w,d,top),H:top,top});
 }
 function box(m,u,y,z,w,h,d){
  if(h<.02){flat([pt(u-w/2,y,z-d/2),pt(u+w/2,y,z-d/2),pt(u+w/2,y,z+d/2),pt(u-w/2,y,z+d/2)],color(m),112);return}
  if(y===H/2&&w===36)return; // deck and flight use terrain.js
  if(u===0&&w===2*half)return;
  if(y>3&&(w<.09||d<.05))return;
  solid(m,u,y,z,w,h,d);
 }
 function beam(m,x,y,z,X,Y,Z,w,d=w){
  if(w===.102)return; // ramp also shares the automatic stair surfaces
  solid(m,(x+X)/2,(y+Y)/2,(z+Z)/2,Math.abs(X-x)||d,w,Math.abs(Z-z)||d,1,X!==x?(Y-y)/(X-x):0,Z!==z?(Y-y)/(Z-z):0);
 }
 function disc(m,x,y,z,b,t,h){
  if(y>4)return;
  solid(m,x,y,z,b*2,h,b*2,t/b,0,0,b>.18?8:4);
 }
 sarrattTerrace({box,beam,disc,brick:(...args)=>box(clay,...args)});
}
