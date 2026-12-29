// The pavement bends around both bays. The two curved flights follow the
// surveyed outer corners near (±18.4, 16.4) in the Kirkland facade frame.
// Rail and moulding profiles estimated from Skanska and Centric photos.
const {cos,sin,hypot,atan2,PI}=Math;
const center=13.04,z0=15.95,radius=4.51,half=.91,rise=2.405,steps=15;
const arc=PI/2;
const pos=(side,r,f)=>[side*(center+r*sin(f*arc)),z0-r*cos(f*arc)];
const top=f=>rise*(1-f);
export const kirklandPath=(side,f)=>pos(side,radius,f);
export function kirklandFloor(x,z){
 const dx=Math.abs(x)-center,dz=z0-z;
 if(dx<0||dz<0||Math.abs(hypot(dx,dz)-radius)>half+.015)return 0;
 const i=Math.min(steps-1,Math.floor(steps*atan2(dx,dz)/arc));
 return top(i/steps)
}
export function kirklandBounds({wall,flight},add){
 for(const s of [-1,1]){
  // Landing meets the recessed tower. No wall across the top tread.
  flight(s*8.66,11.44,1.89,center-8.66,1,rise,{side:s});
  wall(s*10.9,12.48,4.37,.22,3);
  wall(s*10.9,10.39,4.37,.21,3);
  for(const r of [radius-half-.11,radius+half+.11]){
   for(let i=0;i<steps;i++){
    const f=(i+.5)/steps,[x,z]=pos(s,r,f);
    add(x,z,r*arc/steps+.045,.227,top(f)+.82,-s*f*arc)
   }
  }
 }
}
// Shared quadrilaterals keep the Canvas and WebGL surfaces in the same place.
export function stoneFaces(face){
 const stone=0xd8c9b2,shade=0xa99884,light=0xe8d9c0;
 for(const s of [-1,1])for(let i=0;i<steps;i++){
  const f=i/steps,g=(i+1)/steps;
  const p=(r,t,h)=>{const [x,z]=pos(s,r,t);return [x,h,z]};
  const a=radius-half,b=radius+half,y=top(f);
  face([p(a,f,y),p(b,f,y),p(b,g,y),p(a,g,y)],i%2?stone:0xd1c1a8);
  face([p(a,g,y),p(b,g,y),p(b,g,top(g)),p(a,g,top(g))],shade);
  face([p(a,g-.004,y+.003),p(b,g-.004,y+.003),p(b,g,y+.003),p(a,g,y+.003)],light);
  for(const r of [a-.125,b+.125]){
   const u=r-.133,v=r+.133;
   const h=top(f)+.54,k=top(g)+.54;
   face([p(u,f,h),p(u,g,k),p(u,g,0),p(u,f,0)],0xc2b09b);
   face([p(v,f,h),p(v,g,k),p(v,g,0),p(v,f,0)],0xb3a18c);
   face([p(u,f,h),p(v,f,h),p(v,g,k),p(u,g,k)],light);
   for(const t of [f,g])if(t===0||t===1)face([p(u,t,0),p(v,t,0),p(v,t,top(t)+.54),p(u,t,top(t)+.54)],stone);
  }
 }
}
export function kirklandSteps(T,{put,box,rod,globe,col}){
 const parts=new Map();
 stoneFaces((pts,color)=>{
  if(!parts.has(color))parts.set(color,[]);
  const vertices=parts.get(color);
  for(const i of [0,1,2,0,2,3,0,2,1,0,3,2])vertices.push(...pts[i])
 });
 for(const [m,v] of parts){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.computeVertexNormals();put(g,m,0,0,0)
 }
 const iron=0x283337,cap=0xe9d8be,stone=0xcdbca6;
 for(const s of [-1,1]){
  // Extend the portal and landing to the bend, leaving the inner door visible.
  box(stone,s*10.88,rise-.14,11.44,4.34,.23,2.12);
  box(cap,s*10.88,rise-.035,11.44,4.34,.07,2.18);
  for(const v of [10.40,12.48]){
   box(0xbaab98,s*10.88,1.39,v,4.34,2.78,.22);
   box(cap,s*10.88,2.871,v,4.38,.15,.284);
   for(const t of [-1,1]){
    const q=v+t*.115;
    for(let j=1;j<=7;j++){
      box(0x9b846f,s*10.88,j*.345,q,4.34,.022,.018);
      for(let i=0;i<4;i++)box(0xa18c75,s*(9.09+i*1.018+(j%2)*.502),(j-.5)*.345,q,.024,.345,.019);
    }
    box(0xac967b,s*10.88,2.704,q,4.36,.068,.074);
    box(cap,s*10.88,2.719,q,4.36,.059,.128);
   }
   rod(iron,s*8.76,3.31,v,s*center,3.31,v,.029);
   for(let j=0;j<10;j++)col(iron,s*(8.86+j*.441),3.095,v,.018,.43);
  }
  // Model the ashlar joints in the retaining cheeks, following the actual
  // arc of each sloping flight. No added width at the tread edge.
  for(const r of [radius+half+.274,radius-half-.274])for(let i=0;i<steps;i++){
   const f=i/steps,g=(i+1)/steps;
   const [x,z]=pos(s,r,f),[u,v]=pos(s,r,g);
   for(let y=.338;y<top(g)+.48;y+=.336)rod(0x9a8670,x,y,z,u,y,v,.013);
   for(let j=i%2;j*.336<top(g)+.25;j+=2)col(0xa48e79,x,j*.336+.168,z,.009,.329);
  }
  for(const r of [radius-half-.125,radius+half+.125]){
   const rail=(t,h)=>{const [x,z]=pos(s,r,t);return [x,top(t)+h,z]};
   for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps,m=(a+b)*.5;
    rod(iron,...rail(a,.905),...rail(b,.905),.031);
    rod(cap,...rail(a,.519),...rail(b,.519),.052);
    rod(iron,...rail(a,.509),...rail(a,.905),.017);
    rod(iron,...rail(a,.83),...rail(m,.622),.011);
    rod(iron,...rail(m,.622),...rail(b,.83),.011);
   }
   const [x,z]=pos(s,r,1);
   col(iron,x,.685,z,.029,.43);globe(iron,x,.9,z,.045);
   box(stone,x,.26,z+.061,.345,.52,.16);
   box(cap,x,.49,z+.057,.36,.115,.24);
  }
 }
}


// Reduced-detail path for devices without WebGL.
export function kirklandLite(face){
 stoneFaces(face);
 const iron=0x253337;
 for(const s of [-1,1]){
  for(const r of [radius-half-.125,radius+half+.125]){
   const rail=(t,h)=>{const [x,z]=pos(s,r,t);return [x,top(t)+h,z]};
   for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps;
    face([rail(a,.87),rail(a,.93),rail(b,.93),rail(b,.87)],iron);
    face([rail(a-.003,.53),rail(a-.003,.91),rail(a+.003,.91),rail(a+.003,.53)],iron)
   }
  }
  const rect=(project,a,b,y,h,c)=>face([project(a,y),project(b,y),project(b,h),project(a,h)],c);
  for(const v of [10.40,12.48]){
   const front=(x,y)=>[s*x,y,v];
   for(let i=0;i<10;i++){
    const u=8.66+i*.438;
    rect(front,u,u+.438,0,2.78,i%2?0xbba995:0xb9a793);
    rect(front,u,u+.438,2.78,2.946,0xe9d8be);
    rect(front,u,u+.438,3.28,3.34,iron);
    rect(front,u+.17,u+.208,2.94,3.31,iron)
   }
  }
  const frame=(z,y)=>[s*8.72,y,z],door=(z,y)=>[s*8.76,y,z];
  rect(frame,10.38,12.4,rise,5.6,0xe2cdb1);
  for(const z of [10.55,11.41]){
   rect(door,z,z+.82,rise,4.83,0x523328);
   rect((v,y)=>[s*8.78,y,v],z+.09,z+.73,3.3,4.72,0x466169)
  }
  rect(door,10.55,12.23,4.88,5.42,0x435960)
 }
}
