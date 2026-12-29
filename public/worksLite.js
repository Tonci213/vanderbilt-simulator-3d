// Lightweight mesh panels placed in the same local frame as worksModel.
// Split the fence into short runs so a passer-by sorts in front of it.
export function worksLite(p,objects,flat){
 const {w,d,a,x,z,stage}=p,c=Math.cos(a),s=Math.sin(a);
 const world=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
 const orange='#ed7134',rail='#b8bcb6',yellow='#f2ac2d';
 flat(p.rings[0].map(([x,z])=>[x,.01,z]),'#ac8862',360);
 function panel(u,v,angle,width,height,detail,twoSided=false){
   const co=Math.cos(angle),si=Math.sin(angle);
   const pt=(q,y)=>world(u+q*co,y,v-q*si);
   const list=[],center=pt(0,0);
   const faces=[{center,list,dirx:twoSided?0:Math.sin(a+angle),dirz:twoSided?0:Math.cos(a+angle)}];
   const box=(color,q,y,w,h,cutoff=360)=>list.push([color,
     [pt(q,y),pt(q+w,y),pt(q+w,y+h),pt(q,y+h)],cutoff]);
   const label=(text,y,h)=>list.push(['label',[pt(-2.46,y),pt(2.46,y),pt(0,y+h/2)],65,text]);
   const bar=(q,y,b,t,r=.12)=>list.push([yellow,[pt(q,y),pt(b,t),pt(b+r,t),pt(q+r,y)],155]);
   detail(box,label,bar);
   objects.push({x:center[0],z:center[2],size:Math.hypot(width,height)*.5,top:height,H:height,low:faces,faces});
 }
 const n=stage==='enclosure'?4:stage==='frame'?3:1,dy=n===1?2.6:3.62;
 const W=w*.75,D=d*.52,H=n*dy+.38;
 for(let k=0;k<4;k++){
   const r=k*Math.PI/2,sn=Math.sin(r),cs=Math.cos(r);
   const length=k%2?d:w,depth=k%2?w:d;
   const half=Math.ceil(length/13),segment=length/(half*2+1);
   for(let i=-half;i<=half;i++){
     panel(sn*depth/2+cs*i*segment,cs*depth/2-sn*i*segment,r,segment,2.22,(box,label)=>{
       const edge=-segment/2;
       box('#2d464a',edge,0,segment,2.05);
       box(rail,edge,1.99,segment,.09);
       box('#e1b464',edge,1.75,segment,.08);
       for(let j=0;j<2;j++)box(rail,edge+j*segment/2,0,.085,2.17,98);
       if(!i){
         box('#10212a',-2.57,.44,5.14,1.28);
         box('#edc775',-2.57,1.6,5.14,.12);
         label(p.name,1.22,.46);
         label('CONSTRUCTION AREA   /   NO ENTRY',.77,.24);
       }else if(Math.abs(i)===half){
         const q=Math.sign(i)*(segment/2-.9)-.36;
         box(orange,q,0,.72,1.05);
         for(const y of [.3,.7])box('#fff2db',q,y,.72,.12,98);
       }
     },true);
   }
   const span=k%2?D:W,extent=k%2?W:D;
   panel(sn*extent/2,cs*extent/2,r,span,H,(box)=>{
     const start=-span/2;
     if(n===4){
       box('#884432',start,0,span,dy*3);
       const count=k%2?5:9;
       for(let j=0;j<3;j++)for(let i=0;i<count;i++){
         box('#2d3b40',start+span*(i+.5)/count-.78,dy*j+.89,1.56,2.07,166);
       }
     }
     for(let i=0;i<=6;i++)box('#b6a998',start+i*(span-.37)/6,0,.37,H);
     for(let j=0;j<=n;j++){
       box('#ccbfad',start,j*dy,span,.36);
       if(j)box(orange,start,j*dy+.35,span,.74);
     }
   },true);
 }
 // Exposed decks and rear columns stay visible through the frame.
 const roof=[];
 for(let j=n;j>=(n===4?3:1);j--){
   const top=j*dy+.38;
   const points=[[-W,-D],[W,-D],[W,D],[-W,D]].map(([u,v])=>world(u/2,top,v/2));
   roof.push({roof:points,top,color:j===n?'#cbbdae':'#a59a8e'});
 }
 objects.push({x,z,size:Math.hypot(W,D)/2,top:H,H,low:roof,faces:roof});
 // A projecting concrete stair core and temporary rebar above the slab.
 const hCore=H+2.55,uc=.18*W;
 for(let k=0;k<4;k++){
   const r=k*Math.PI/2,width=k%2?4.18:5,extent=k%2?5:4.18;
   panel(uc+Math.sin(r)*extent/2,Math.cos(r)*extent/2,r,width,hCore,(box)=>{
     box('#9b9486',-width/2,0,width,hCore);
     for(let j=0;j<8;j++)box('#935830',width*(j/8-.44),hCore,.063,1.17,116);
   });
 }
 const cap=[{roof:[[-2.5,-2.09],[2.5,-2.09],[2.5,2.09],[-2.5,2.09]].map(([u,v])=>world(uc+u,hCore,v)),top:hCore,color:'#c6b9a8'}];
 const [xc,,zc]=world(uc,0,0);
 objects.push({x:xc,z:zc,size:4,top:hCore,H:hCore,low:cap,faces:cap});
 if(n===4)return;
 const u=-.16*w,v=-.37*d,h=n===1?23:30;
 for(const angle of [.11,Math.PI/2+.11])panel(u,v,angle,2,h,(box,label,bar)=>{
   for(const q of [-.74,.56])box(yellow,q,0,.18,h+2);
   for(let j=0;j<h;j+=2)bar(j%4?-.69:.57,j,j%4?.57:-.69,j+2,.16);
 },true);
 panel(u,v,.11,42,h+7,(box,label,bar)=>{
   for(const y of [1.6,2.95])box(yellow,-8.5,h+y,29,.19);
   for(let j=0;j<20;j++)bar(-8.5+j*1.45,h+(j%2?3:1.6),-7.05+j*1.45,h+(j%2?1.6:3),.22);
   box('#95928a',-8.4,h-.4,2.8,2);
   box('#34464a',.76,h-.53,1.63,1.79);
   box('#50575b',w*.39,h-6.92,.09,8.55);
   box(orange,w*.39-.31,h-7.15,.63,.55);
 },true);
}
