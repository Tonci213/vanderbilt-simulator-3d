// Alumni Lawn approach, in metres relative to the mapped 52 × 34 m Sarratt
// core. The arrangement is from Vanderbilt's Jan 2020 photo and EAV p.16.
// https://news.vanderbilt.edu/2020/01/31/from-our-social-dores-7/
// https://www.vanderbilt.edu/studentcenters/wp-content/uploads/sites/151/EAV-Event-Spaces.pdf#page=16
// Dimensions, paving, plants and furniture positions are visual estimates.
const H=1.08,edge=23,steps=7,run=2.45,half=4,front=17,reach=18;
const tables=[-15,-10.7,-6.4,6.4,10.7,15],row=21.1;
const steel=0x273738,cap=0xd2c4aa,clay=0x994d3c,cream=0xe5dacf,concrete=0xbaa78f;
const sides=[-1,1],ramp=14;
// Projected Campus Viewer path nodes (-8.1,12.9) and (-7.9,20.1).
// The connecting stairs and guard rails are game geometry.
const court=-8,courtHalf=2.4;
const railSpans=[[-reach,court-courtHalf],[court+courtHalf,-3.4]];
export function sarrattTerrain({wall,flight}){
 flight(0,edge,half*2,run,steps,H,{landing:edge-front});
 // Single platform continues across both sides of the central stair.
 flight(0,edge,reach*2,.01,1,H,{landing:edge-front});
 flight(-half,edge+run/2,run+.015,ramp,0,H,{side:-1});
 // The return flight faces into the court, opposite the approach from the lawn.
 flight(court,front,courtHalf*2,run,steps,H,{side:2});
 for(const [a,b] of railSpans)wall((a+b)/2,front,b-a,.15,H+1);
 for(const s of sides)wall(court+s*courtHalf,front-run/2,.096,run+.13,H+1);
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
 // A second, shorter-width stair runs down into the newly open plaza.
 for(let i=0;i<steps;i++){
  const h=H*(1-i/steps),z=front-run*(i+1)/steps;
  box(i%2?0xcebea3:0xc3b597,court,h/2,z+run/steps/2,courtHalf*2,h,run/steps);
  box(0xe8e2d5,court,h-.024,z+.016,courtHalf*2,.048,.032);
 }
 for(const [a,b] of railSpans)rail(a,H,front,b,H,front,Math.ceil((b-a)/1.5));
 for(const s of sides){
  rail(court+s*courtHalf,H,front,court+s*courtHalf,0,front-run,3);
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
 // Return the metal soffit into the projecting end bay instead of
 // drawing through the corner glazing on the western elevation.
 const lo=-3.4,hi=19.2,span=hi-lo,mid=(hi+lo)/2;
 box(0x756959,mid,4.88,18.25,span,.24,3.38);
 box(0xd6cdc0,mid,5.199,19.96,span,.875,.234);
 box(0xb8b6ac,mid,5.59,18.27,span,.083,3.29);
 box(0xbdb7ab,lo+.056,5.24,18.28,.112,.77,3.29);
 box(cream,mid,5.65,19.96,span,.087,.28);
 for(let i=0;i<9;i++){
  const x=lo+i*span/9;
  box(0x968b7e,x,5.207,20.082,.023,.86,.016);
  box(0x655e57,x,4.746,18.47,.065,.064,2.81);
  disc(0xffebbe,x+span/18,4.75,18.69,.14,.135,.065);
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

// North-facing courtyard between #1 (Rand, east/negative u) and #121
// (Sarratt, west/positive u). Ground setbacks and bay spans are rounded
// from buildings[].rings in campusData.js, transformed to this local frame.
// https://www.vanderbilt.edu/map/
// https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/20/2025/05/ColorCampusMap09102024-1.pdf
// The remaining wings are already built from background[].rings. Height,
// details, canopy and the shared playable vestibule are approximations.
const aluminum=0xb6b7b2,shadow=0x505957,lintel=0xd0c6b6,trim=0xede6d8;
export function sarrattCore(add){
 const section=(left,right,back,face,base,top,finish,exposed,paint)=>{
  add({x:(left+right)/2,z:(back+face)/2,w:right-left,d:face-back,base,top,finish,exposed,paint})
 };
 const ribbon=(w,bottom,height,columns,{panel,window})=>{
  const span=w/columns;
  for(let i=0;i<columns;i++){
   const x=span*(i-(columns-1)/2);
   window(x,bottom,span-.37,height,3,1);
   panel(aluminum,x,bottom+height*.72,span-.35,.052,.045,.05);
   panel(lintel,x,bottom-.071,span-.27,.081,.135);
  }
 };
 const side=(w,levels,draw)=>{
  for(let j=0;j<levels;j++)ribbon(w,1.37+3.88*j,2.61,Math.max(1,Math.round(w/4.85)),draw);
 };
 // Recess Rand to the edge of the mapped plaza. Two distinct setbacks
 // keep the east-west pedestrian path clear below the cinema wall.
 const east=-12.1,inner=-3.4,west=2.36;
 const bays=[[-26,east,-8.49],[east,inner,-.36]];
 for(const [left,right,face] of bays){
  const lit=left===east;
  section(left,right,-17,face,0,9.12,null,lit?[0,1,3]:[0],(k,w,draw)=>{
   if(k)return side(w,2,draw);
   const {panel,sign}=draw;
   panel(cap,0,9.01,w,.113,.101);
   if(!lit){
    ribbon(w,1.3,2.8,3,draw);
    panel(lintel,0,4.36,w,.24,.32);
    return
   }
   const center=-8.77-(left+right)/2;
   sign(center,5.47,5.8,1.34);
   for(const u of [center-3.08,center+3.08]){
    panel(steel,u,3.83,.25,.26,.09);
    panel(steel,u,4,.085,.075,.44);
    panel(steel,u,3.86,.38,.155,.22,.24);
    panel(0xffda8f,u,3.82,.305,.04,.21,.25);
   }
  });
  // Upper window banks sit behind the brick parapet and brise-soleil.
  section(left,right,-17,face-1.67,9.12,13.36,lintel,lit?[0,1,3]:[0],(k,w,draw)=>{
   if(k)return ribbon(w,9.54,2.48,Math.round(w/4.7),draw);
   const {panel,window}=draw,count=lit?2:3,span=w/count;
   for(let i=0;i<count;i++){
    const x=(i+.5)*span-w/2;
    window(x,9.46,span-.58,2.6,3,2);
    panel(shadow,x,12.04,span-.52,.107,.245);
   }
   for(let i=0;i<=count;i++){
    const u=(i/count-.5)*(w-.28);
    panel(aluminum,u,9.12,.27,4.24,.26);
    panel(shadow,u,12.86,.099,.114,1.61,.235);
   }
   for(let i=0;i<4;i++)panel(0x7b7971,0,12.99,w,.058,.141,.36+i*.44);
   panel(trim,0,13.23,w,.132,.21);
  });
 }
 // Low return connects both halls behind the courtyard, not across it.
 section(inner,west,-17,-.36,0,9.14,shadow,[0],(k,w,draw)=>side(w,2,draw));
 section(west,3.4,-17,13.44,0,13.19,null,[3],(k,w,draw)=>side(w,3,draw));
 // Three full-height glass doors stay centered on the scanner at u=0.
 // Flat sidelights and the transom sit behind the raised handles.
 section(-3.4,3.4,13.44,16.59,0,5.45,aluminum,[0,2,3],(k,w,draw)=>{
  if(k)return side(w,1,draw);
  const {panel,window}=draw;
  window(0,H,6.75,3.68,6,1);
  for(const u of [-2.7,-1.77,1.77,2.7])panel(aluminum,u,H,.085,3.64,.128,.06);
  panel(aluminum,0,H+2.47,6.8,.12,.135,.055);
  window(0,H+2.59,5.29,.99,5,1,.09);
  for(let i=-1;i<=1;i++){
   const u=i*1.18;
   panel(aluminum,u,H,1.166,2.465,.173,.065);
   window(u,H+.155,.98,2.24,1,1,.208);
   panel(0xcbd3d1,u,H+.912,.995,.047,.046,.267);
   panel(cream,u+.39,H+.85,.044,.315,.072,.322);
  }
 });
 section(-3.4,3.4,11.37,14.14,5.45,9.14,shadow,[0,2,3],(k,w,{panel,window})=>{
  window(0,5.62,w-.06,2.96,k===3?2:4,2);
  panel(lintel,0,8.61,w,.53,.19);
 });
 // Bright dining-room windows below the long metal fascia. The continuous
 // upper band sits forward of the ground-floor masonry piers.
 section(3.4,19.2,-17,16.66,0,5.63,null,[0],(k,w,draw)=>{
  const {panel,window}=draw,span=w/4;
  for(let i=0;i<4;i++){
   const u=(i-1.5)*span;
   window(u,H+.051,span-.42,3.64,3,1);
   panel(shadow,u,3.94,span-.42,.064,.045,.058);
   panel(0xffe1a9,u,4.51,span-.78,.044,.027,.048);
  }
  for(let i=0;i<=4;i++)panel(clay,(i-2)*(w-.38)/4,H,.36,3.75,.33);
  panel(lintel,0,4.85,w,.78,.275);
 });
 // Above the covered walk the ribbon follows the ~19 m footprint line.
 section(3.4,19.2,-17,18.83,5.63,13.19,null,[0,3],(k,w,draw)=>{
  if(k)return [5.68,9.44].forEach(y=>ribbon(w,y,2.18,8,draw));
  const {panel,window}=draw;
  for(const [y,h,capHeight] of [[5.63,2.74,1.02],[9.39,2.18,1.62]]){
   panel(shadow,0,y,w,h,.18);
   window(0,y+.05,w-.14,h-.107,10,1,.14);
   panel(aluminum,0,y+h*.71,w,.065,.056,.193);
   for(let j=0;j<=5;j++)panel(aluminum,(j-2.5)*(w-.105)/5,y,.09,h,.081,.201);
   panel(lintel,0,y+h,w,capHeight,.318);
   panel(shadow,0,y+h,w,.064,.067,.32);
   panel(trim,0,y+h+capHeight-.077,w,.078,.06,.319);
   for(let i=1;i<8;i++)panel(0x948f88,w*(i/8-.5),y+h+.086,.026,capHeight-.178,.014,.322);
  }
 });
 // Six-metre return off the west end, followed by the short reveal
 // that turns back to the mapped side wing.
 section(19.2,26,-17,16.66,0,13.19,null,[1],(k,w,draw)=>side(w,3,draw));
 section(19.2,25.2,16.66,21.35,0,13.19,null,[0,1,3],(k,w,draw)=>{
  const {panel}=draw;
  for(const y of [1.15,5.65,9.4]){
   ribbon(w,y,y===1.15?3.1:2.38,2,draw);
   panel(lintel,0,y-.25,w,.19,.22);
  }
  for(const i of sides)panel(clay,i*(w/2-.1),.36,.2,12.46,.16);
  panel(trim,0,12.94,w,.19,.18);
 });
 section(25.2,26.48,16.66,18.9,0,13.19,null,[0,1],(k,w,{panel})=>{
  for(const y of [4.89,8.69,12.94])panel(cap,0,y,w,.16,.09);
 });
 section(26,26.48,6.9,16.66,0,13.19,null,[1],(k,w,draw)=>side(w,3,draw));
 // Recessed roof plant, behind the sightline from the lawn.
 for(const x of [6.4,15.4,21.35])section(x-2.25,x+2.25,-8.6,-4.8,13.2,14.17,shadow,[0,1,2,3],(k,w,{panel})=>{
  for(let i=0;i<3;i++)panel(0x88938c,0,13.38+i*.251,w,.061,.046);
 });
}

export function terraceLite(p,objects,flat){
 const {cos,sin,PI}=Math,a=p.a;
 const pt=(u,y,v)=>[p.x+cos(a)*u+sin(a)*v,y,p.z-sin(a)*u+cos(a)*v];
 const color=m=>'#'+m.toString(16).padStart(6,'0');
 // Sort each volume independently in Canvas. Rear panels never extend
 // through the inset upper floor, even when the camera is above the roof.
 sarrattCore(({x:cx,z:cz,w,d,base,top,finish,exposed,paint})=>{
  const [x,,z]=pt(cx,0,cz),footprint={x,z,w,d,a},faces=[];
  const roof=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];
  faces.push({roof:roof.map(([i,j])=>pt(cx+i,top,cz+j)),top,color:'#747c7a'});
  for(let k=0;k<4;k++){
   const angle=k*PI/2,c=cos(angle),s=sin(angle),span=k%2?d:w,dist=(k%2?w:d)/2;
   const P=(u,y,v=0)=>pt(cx+u*c+(dist+v)*s,y,cz-u*s+(dist+v)*c);
   const list=[];
   faces.push({center:P(0,0),dirx:sin(a+angle),dirz:cos(a+angle),list});
   function rect(m,u,y,l,h,v=0,range=400){
    list.push([typeof m==='string'?m:color(m),[P(u-l/2,y,v),P(u+l/2,y,v),P(u+l/2,y+h,v),P(u-l/2,y+h,v)],range]);
   }
   rect(finish||0xa3573f,0,base,span,top-base);
   if(!exposed.includes(k))continue;
   if(!finish&&!k)for(let i=.22;i<top-base;i+=.18)rect('#f4c3a346',0,base+i,span,.012,0,46);
   paint(k,span,{
    panel(m,u,y,l,h,t=.08,v=0){
     rect(m,u,y,l,h,v+t,Math.min(l,h)<.09?104:390);
     if(t>.55)faces.push({roof:[P(u-l/2,y,v),P(u+l/2,y,v),P(u+l/2,y,v+t),P(u-l/2,y,v+t)],top:-1,color:'#645d54'});
    },
    window(u,y,l,h,n,r,v=0){
     const step=l/n;
     rect(steel,u,y,l,h,v+.045);
     for(let i=0;i<n;i++){
      const mid=u+(i+.5)*step-l*.5;
      rect('light',mid,y+.061,step-.082,h-.122,v+.045);
      rect('#b5d6d937',mid,y+h*.38,step-.082,h*.57,v+.045,128);
     }
     for(let j=1;j<r;j++)rect(steel,u,y+h*j/r,l,.071,v+.046);
    },
    sign(u,y,l,h){
     list.push(['label',[P(u-l/2,y+h*.62),P(u+l/2,y+h*.62),P(u,y+h*.86)],145,'SARRATT | RAND']);
     list.push(['label',[P(u-l/2,y+h*.22),P(u+l/2,y+h*.22),P(u,y+h*.34)],103,'STUDENT CENTER          HALL']);
    }
   });
  }
  objects.push({x,z,faces,low:faces,footprint,size:Math.hypot(w/2,d/2,top),H:top,top,sarrattCore:true});
 });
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
  if((u===0&&w===2*half)||(u===court&&w===2*courtHalf))return;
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
