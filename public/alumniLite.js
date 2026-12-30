// Lightweight Canvas elevations, in the same local metre frame as alumni.js.
// Each section is sorted using its own footprint, so the recessed courtyard
// reads correctly both from Alumni Lawn and from either short end.
import {localToWorld} from './geography.js';
import {alumniApproach,alumniTurns} from './terrain.js';
const {sin,cos,PI,hypot}=Math, pair=[-1,1];
const brick='#984738',red='#863e33',stone='#ded0b6',shade='#ad9980',cream='#f3e6d1',iron='#243433';
export function alumniLite(p,objects,flat){
 const xyz=(x,y,z)=>{const [u,v]=localToWorld(p,x,z);return [u,y,v]};
 function block(x,z,w,d,h,paint,angle=0,rise=0,terrace=null){
  const [u,v]=localToWorld(p,x,z),a=p.a+angle;
  const world=(i,y,j)=>xyz(x+i*cos(angle)+j*sin(angle),y,z+j*cos(angle)-i*sin(angle));
  const footprint={x:u,z:v,w,d,a},faces=[];
  const deck=(pts,color,top=h)=>faces.push({roof:pts.map(q=>world(...q)),top,color});
  if(h&&!rise&&!terrace)deck([[-w/2,h,-d/2],[w/2,h,-d/2],[w/2,h,d/2],[-w/2,h,d/2]],h<3?'#aa9a87':'#6a6b69');
  else if(rise)for(const s of pair){
   const side=d*s/2;
   deck([[-w/2,h,side],[w/2,h,side],[w/2,h+rise,0],[-w/2,h+rise,0]],s>0?'#739591':'#507574',h+rise*.56);
  }
  for(let k=0;k<4;k++){
   const b=k*PI/2,dirx=sin(a+b),dirz=cos(a+b),width=k%2?d:w,span=(k%2?w:d)/2;
   const P=(i,y,j=0)=>world(i*cos(b)+(span+j)*sin(b),y,(span+j)*cos(b)-i*sin(b));
   const list=[];
   faces.push({center:P(0,0),dirx,dirz,list});
   const poly=(c,pts,r=410)=>list.push([c,pts.map(q=>P(...q)),r]);
   const rect=(x,y,w,h,c,r,z=0)=>poly(c,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],r);
   const band=(y,c=stone,t=.15)=>rect(0,y,width,t,c);
   const win=(x,y,w,h,n=2,z=0)=>{
    rect(x,y-.079,w+.19,h+.158,stone,202,z);
    rect(x,y,w,h,'light',202,z);
    for(let j=1;j<n;j++)rect(x-w/2+w*j/n,y,.089,h,cream,152,z);
    rect(x,y+h*.53,w,.09,stone,141,z);
    for(let j=1;j<8;j++)if(j!==4)rect(x,y+h*j/8,w,.019,'#2e3d4480',44,z);
    for(let j=0;j<n;j++)for(const side of pair)rect(x-w/2+w*(j+.5+side/6)/n,y,.018,h,'#283940a0',41,z);
    rect(x,y-.13,w+.28,.101,cream,116,z);
   };
   const door=(x,y=1.02,main=false)=>{
    const r=main?.61:.77,n=main?3:4,step=(2*r-.139)/n;
    rect(x,y,2*r+.627,2.68,stone,175);
    const arch=(w,h,tint)=>poly(tint,[[x-w,y],[x+w,y],[x+w,y+2.2],[x+w*.64,y+2.2+h*.72],[x,y+2.2+h],[x-w*.64,y+2.2+h*.72],[x-w,y+2.2]],164);
    arch(r+.19,.46,cream);arch(r+.09,.35,'#342119');arch(r,.25,'#66432e');
    for(let i=0;i<n;i++)for(let j=0;j<5;j++){
     const u=x+(i-(n-1)*.5)*step,v=y+.327+j*.417;
     rect(u,v-.172,step-.063,.344,'#8e623c',69);
     rect(u,v-.128,step-.121,.257,j?'light':'#513121',69);
    }
    if(!main)rect(x,y,.03,2.2,'#39251c',81);
    for(const off of main?[r-.039]:[-.056,.056])rect(x+off,y+.799,.034,.322,'#d9ac63',61);
    for(const s of main?pair:[0]){
     const u=x+s*1.82,v=y+(main?2.354:2.96);
     rect(u,v-.243,.265,.486,iron,107);
     rect(u,v-.163,.19,.326,'light',107);
     poly(iron,[[u-.19,v+.205],[u+.19,v+.205],[u,v+.34]],85);
    }
   };
   const bay=(x,n=3,full=false)=>{
    const m=n===5?3.63:n===4?3.17:2.25,reach=full?.74:.92,r=m/2,t=full?0:4.55;
    for(const s of pair){
     const flank=(a,b,c)=>poly(c,[[x+s*(r+.71),a],[x+s*r,a,reach],[x+s*r,b,reach],[x+s*(r+.71),b]],213);
     flank(t,9.82,s>0?red:brick);
     for(const y of full?[1.72,5.58]:[5.58]){
      const ht=y<3?2.2:3.19;flank(y-.08,y+ht+.08,stone);
      poly('light',[[x+s*(r+.64),y,reach*.1],[x+s*(r+.07),y,reach*.9],[x+s*(r+.07),y+ht,reach*.9],[x+s*(r+.64),y+ht,reach*.1]],177);
     }
    }
    rect(x,t,m,9.82-t,brick,217,reach);
    if(full){
     rect(x,.02,m,1.178,shade,161,reach);
     win(x,1.72,m-.14,2.2,n,reach);
    }else for(let j=-1;j<=1;j++){
     rect(x+j*m*.418,3.887,.328,.721,shade,136,reach*.63);
     rect(x+j*m*.418,4.231,.533,.322,stone,135,reach*.78);
    }
    win(x,5.58,m-.14,3.19,n,reach);
    for(const y of [4.55,8.86,9.746])rect(x,y,m+.18,.132,stone,174,reach);
    rect(x,9.283,.152,.52,shade,86,reach);
    poly('#426964',[[x-r-.71,9.87],[x+r+.71,9.87],[x+r,9.87,reach],[x-r,9.87,reach]],140);
   };
   if(h&&!terrace)rect(0,0,width,h,brick);
   if(h>4){
    for(let y=1.3;y<h;y+=.253)rect(0,y,width,.018,'#f3b79d42',48);
    band(0,shade,1.22);band(1.405);band(h-.114,stone,.121);
   }
   if(rise&&k%2===0){
    const roof=(a,b,c)=>poly(c,[[a,h],[b,h],[b,h+rise,-span],[a,h+rise,-span]]);
    roof(-w/2,w/2,k===0?'#739591':'#507574');
    for(let j=-w/2+.41;j<w/2;j+=.67)roof(j,j+.034,'#45615c');
    band(h-.136,'#3b5c58',.183);
   }
   paint({k,width,poly,rect,win,door,band,bay,P,list});
  }
  if(terrace){terrace.push(...faces);return}
  objects.push({x:u,z:v,faces,low:faces,footprint,size:hypot(w*.5,d*.5,h+rise),H:h+rise,top:h+rise});
  return faces;
 }
 block(0,.22,19.64,9.2,11.91,({k,band,win,door,bay,rect})=>{
  if(k%2)return;
  band(4.59);band(8.77);
  for(let j=-2;j<=2;j++){
   win(3.325*j,10.038,1.3,1.45);
   if(j)win(3.325*j,1.76,1.44,2.14);
  }
  door(0,k?.09:1.02,k===0);
  for(const i of [-6.65,0,6.65])bay(i);
  for(const s of pair)rect(s*9.43,.5,.112,11.365,'#43655d',137);
 },0,2.28);
 for(const s of pair){
  block(s*12.35,-.62,5.4,10.68,15.14,({k,band,win,door,rect})=>{
   for(const y of [11.12,12.06,13.67])band(y);
   if(k%2){
    for(const x of [-3.35,0,3.35])win(x,11.97,1.72,1.547);
   }else{
    if(!k)door(0);win(0,5.086,2.13,2.922,3);win(0,9.268,2.13,1.756,3);win(0,12.18,2.757,1.335,4);
    rect(0,8.09,2.32,1.06,stone);
   }
  });
  const far=s<0?-10.63:-11.67,dep=-5.72-far;
  block(s*11.82,far+dep/2,5.835,dep,11.8,({k,band,win})=>{
   if(k===2)win(0,1.62,2.46,8.863,3);band(11.08,stone,.72);
  });
  block(s*20.075,.36,18.704,10.214,9.326,({k,win,door,bay,poly,rect,band})=>{
   if(k%2){
    const steps=[[-5.107,9.24],[-5.107,9.7],[-4.38,9.7],[-4.38,10.27],[-3.45,10.27],[0,12.18],[3.45,10.27],[4.38,10.27],[4.38,9.7],[5.107,9.7],[5.107,9.24]];
    poly(stone,steps);poly(brick,steps.map(([x,y])=>[x*.981,y-.155]));
    band(8.88);bay(0,5,true);return;
   }
   const outer=k===(s>0?0:2);
   for(const x of outer?[-7.37,-4.24,4.24,7.37]:[-6.94,6.94]){
    win(x,1.78,2.129,2.147,3);win(x,5.33,2.129,3.062,3);
    rect(x,.15,1.92,.892,'#34454b',110);
   }
   if(outer){door(0);bay(0,4)}
  },PI/2,2.395);
  block(s*26.36,.36,3.58,2.38,1.06,({k,rect,band})=>{
   if(!k)for(let j=0;j<6;j++)rect(0,j*.173,2.86,.15,stone,148,-j*.271);
   else band(.938,stone,.122);
  },s*PI/2);
 }
 // The terrace and both landings are flat. The actual treads and step-free
 // approach are drawn by the shared terrain renderer.
 const {edge,top,run,land,width,x:wing,ramp,rampWidth,sideWidth,parapets,plaque}=alumniApproach;
 const end=edge+land,start=wing+width/2;
 const terrace=block(0,7,30.14,4.66,top,({band})=>band(.89,stone,.13));
 // Each iron railing is a thin free-standing plane, without a solid wall.
 function rail(x,z,length,angle,fall=0,skirt=false){
  block(x,z,length,.05,0,({k,rect,poly})=>{
   if(k%2)return;
   const a=(k?1:-1)*length/2,b=-a;
   if(skirt)poly(shade,[[a,0],[b,0],[a,top]]);
   for(const h of [.55,.9])poly(iron,[[a,top+h],[b,top+h-fall],[b,top+h-fall+.054],[a,top+h+.054]],140);
   const n=Math.ceil(length);
   for(let j=0;j<=n;j++)rect(a+(b-a)*j/n,top-fall*j/n,.055,.91,iron,130);
  },angle);
 }
 for(const z of [end-rampWidth,end])rail(start+ramp/2,z,ramp,0,top,true);
 for(const {s,outside,mid,guards,end} of alumniTurns){
  block(s*6.51,7.81,2.44,2.44,3.93,({k,rect,poly})=>{
   rect(0,1.02,.062,2.45,iron,109,-1.22);
   rect(0,1.693,1.5,.074,iron,109,-1.22);
   poly(k%2?'#06625d':'#107c6b',[[-1.22,3.31],[1.22,3.31],[0,3.96,-1.22]],136);
   rect(0,3.23,2.44,.083,'#0f594e',121);
  },0,0,terrace);
  for(const [u,w] of parapets)block(s*u,edge,w,.49,1.76,({k,band,rect,P,list})=>{
   band(1.61,cream,.15);
   const sign=plaque.x-u;
   if(s>0&&!k&&Math.abs(sign)<w/2){
    const {y,width,height}=plaque;
    rect(sign,y-height*.5,width,height,'#782b31',126);
    for(const v of [-.3,.3])rect(sign,y+v*height,width-.16,.008,'#c6a58c',48);
    list.push(['label',[P(sign-width*.45,y),P(sign+width*.45,y),P(sign,y+.105)],88,'Alumni Hall']);
   }
  });
  block(s*wing,(edge+end)/2,width,end-edge,top,({band})=>band(.92,stone,.104));
  for(const [x0,z0,x1,z1] of guards)
   rail((x0+x1)/2,(z0+z1)/2,Math.hypot(x1-x0,z1-z0),x1===x0?-PI/2:0);
  for(const t of pair)rail(outside+s*run/2,mid+t*(sideWidth/2-.17),run,s>0?0:PI,top,true);
 }
 // Treads follow the campus terrain mesh. Leave the run open
 // between the stone cheek walls, including from above the terrace.
 for(const s of pair)block(3.331*s,10.17,.506,1.81,.692,({k,poly})=>{
  if(k)return;
  poly(stone,[[-.253,.692],[.253,.692],[.253,1.797,-1.81],[-.253,1.797,-1.81]],159);
  for(const j of [1,0])poly(cream,Array.from({length:12},(_,i)=>[.272*cos(i*PI/6),1.046+j*.977+.272*sin(i*PI/6),-j*1.81]),142);
 });
 flat([[-25,-9],[25,-9],[25,10],[-25,10]].map(([x,z])=>xyz(x-2,0,z-1.3)),'#29373d43',141);
}
