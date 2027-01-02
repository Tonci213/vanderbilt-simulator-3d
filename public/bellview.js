// Bellview's two photographed elevations. Stations follow its two surveyed
// footprint edges. Openings and timberwork are fitted to the March 2026 view.
const side=[-111.7,-367.8,-116.4,-375.9],front=[-116.4,-375.9,-125.7,-370.6];
function sector(edge){
 const [x,z,ex,ez]=edge,len=Math.hypot(ex-x,ez-z),dx=(ex-x)/len,dz=(ez-z)/len;
 return {len,point:(u,h,out)=>[x+dx*u-dz*out,h,z+dz*u+dx*out]}
}
const facing=sector(front);
export const bellviewGallery=[2.48,8.24].map(u=>[.055,1.66].map(v=>{
 const [x,,z]=facing.point(u,0,v);return [x,z]
}));
export function bellviewElevation(id,beam,face){
 const isFront=id==='bell-front',{len,point:P}=isFront?facing:sector(side);
 const panel=(u,h,v,w,t,d,color)=>beam(P(u-w/2,h,v),P(u+w/2,h,v),t,d,color);
 const surface=(u0,u1,h0,h1,out,color,finish=0)=>face([P(u0,h0,out),P(u1,h0,out),P(u1,h1,out),P(u0,h1,out)],color,finish);
 const stone='#b3a99d',timber='#d2c5a8',iron='#4b4a46';
 surface(0,len,.02,7.91,.031,'#a56755',2);
 surface(0,len,0,.83,.056,'#b2a89d',1);
 for(let row=0;row<4;row++){
  const y=row*.21+.12;
  for(let i=-1;i<len/.65;i++){
   const start=Math.max(0,(i+(row%2)*.48)*.65),end=Math.min(len,(i+1+(row%2)*.48)*.65);
   if(end>start+.02)surface(start+.012,end-.01,y-.098,y+.097,.063,['#a79c91','#b3aaa0','#bcb1a4','#aca195'][Math.abs(i*7+row*3)%4],1)
  }
 }
 function opening(u,base,door=false){
  const w=door?.94:.79,h=door?2.17:1.66,y=base+h/2;
  panel(u,y,.084,w+.17,h+.16,.105,'#785f51');
  panel(u,y,.148,w+.079,h+.08,.06,timber);
  panel(u,y,.188,w-.075,h-.095,.022,door?'#606359':'#5d686a');
  panel(u,y+.37,.205,w-.15,.73,.025,door?'#72817e':'#788686');
  panel(u,y+.01,.219,w-.08,.052,.032,timber);
  panel(u,y+.01,.22,.026,h-.1,.03,'#b5ac96');
  if(door)panel(u+.30,base+.94,.234,.046,.14,.039,'#a49b89');
  panel(u,base-.065,.157,w+.22,.105,.205,stone);
  // A shallow segmental brick arch sits over the tall sash windows.
  if(!door)for(let i=0;i<9;i++){
   const t=i/9,T=(i+1)/9;
   const arch=(s,outer)=>P(u+(s-.5)*(w+.14),base+h+.025+.17*Math.sin(s*Math.PI)+(outer?.074:0),.146);
   face([arch(t,false),arch(T,false),arch(T,true),arch(t,true)],i%3?'#c2ad91':'#ac9277')
  }
  else panel(u,base+h+.081,.11,w+.16,.082,.115,'#b78772')
 }
 if(isFront){
  for(const u of [3.73,5.55,8.10]){opening(u,1.03,u>8);opening(u,3.33,u===5.55)}
  const h=3.18,lo=2.48,hi=8.24,outer=1.66;
  face([P(lo,h,.055),P(hi,h,.055),P(hi,h,outer),P(lo,h,outer)],'#666760');
  panel((lo+hi)/2,h-.089,outer,hi-lo,.178,.105,iron);
  panel((lo+hi)/2,h+.95,outer,hi-lo,.043,.048,iron);
  panel((lo+hi)/2,h+.10,outer,hi-lo,.055,.044,iron);
  const upright=(u,v,y,height,w)=>panel(u,y,v,w,height,w,iron);
  for(const u of [lo,lo+2.78,hi])upright(u,outer,(h+.96)/2,h+.96,.054);
  for(let i=1;i<40;i++)upright(lo+(hi-lo)*i/40,outer,h+.53,.86,.022);
  beam(P(hi,h+.95,.067),P(hi,h+.95,outer),.044,.048,iron);
  for(let i=0;i<12;i++)upright(hi,.065+1.59*i/12,h+.51,.90,.022)
 }else{
  for(const u of [1.65,4.20,7.97]){opening(u,.86,u===4.20);opening(u,4.17)}
  const mid=4.20,w=1.42,y=3.22,peak=4.25,out=1.38;
  const rod=(a,b,depth=.075)=>beam(P(...a),P(...b),depth,depth,timber);
  for(const u of [mid-w,mid+w]){
   panel(u,(.10+y)/2,out,.107,y-.1,.107,timber);
   rod([u,y-.66,out],[u,y,.72]);
   const peakLine=[P(mid,peak,.045),P(mid,peak,out+.18)];
   face([P(u,y,.045),P(u,y,out+.18),...peakLine.slice().reverse()],'#4b4844');
   rod([u,y,out+.18],[mid,peak,out+.18],.103)
  }
  rod([mid-w,y,out],[mid+w,y,out],.105);
  for(const side of [-1,1])for(let i=0;i<14;i++){
   const u=mid+side*(i+.5)*w/14,h=peak-(i+.5)*(peak-y)/14;
   const half=w/28;
   face([P(u-half,h+.016,out+.20),P(u+half,h+.016,out+.20),P(u+half*.75,h-.065,out+.20),P(u,h-.09,out+.20),P(u-half*.75,h-.065,out+.20)],timber)
  }
  for(const offset of [-.85,-.45,0,.45,.85]){
   const top=y+(peak-y)*(1-Math.abs(offset)/w);
   rod([mid+offset,y,out+.02],[mid+offset,top,out+.02],.05)
  }
 }
}
