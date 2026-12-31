// Street-level interpretations of the identified Metro and campus footprints.
// A frame looks at the facade from the street. Its local u axis runs to the
// viewer's right, and positive depth projects out from the surveyed footprint.
import references from './nashvilleFronts.json' with {type:'json'};
import {corridorBuildings,corridorFace,corridorElevation} from './corridorFacades.js';
export const observedFronts={...references.fronts};
for(const [key,record] of Object.entries(corridorBuildings)){
 const existing=references.fronts[key],profile={...existing,faces:record.faces,addedToCorridor:!existing};
 if(!existing)Object.assign(profile,{form:record.model||'corridor',view:record.view||'route-e8'});
 if(record.height)profile.height=record.height;
 if(record.roofUnits)profile.roofUnits=record.roofUnits;
 if(record.roofPlanes)profile.roofPlanes=record.roofPlanes;
 const first=record.faces&&Object.keys(record.faces)[0];
 profile.wall=existing?.wall||corridorFace({profile},first)?.wall||'#b2a18c';
 observedFronts[key]=profile
}
export const streetStops=references.streetStops;
function panorama(entry){
 const [key,heading]=entry,[pano,year,month,lat,lon]=references.views[key];
 return {year,month,street:'https://www.google.com/maps/@?api=1&map_action=pano&pano='+encodeURIComponent(pano)+'&viewpoint='+lat+','+lon+'&heading='+heading}
}
export function cityView(id){
 const entry=references.stops[id];if(!entry)return;
 const main=panorama(entry),alt=references.alternates[id];
 main.corridor=references.corridorLinks?.[id];
 if(alt){
  const other=panorama(alt);
  main.alternate=other.street;main.alternateMonth=other.month;main.alternateYear=other.year
 }
 return main
}
export function exteriorFrames(o){
 const ring=o.rings[0],area=ring.reduce((sum,[x,z],i)=>{const [u,v]=ring.at(i-1);return sum+u*z-v*x},0);
 return ring.map(([x,z],i)=>{
  const [a,b]=ring[(i+1)%ring.length],length=Math.hypot(a-x,b-z),sign=Math.sign(area);
  const nx=sign*(b-z)/(length||1),nz=sign*(x-a)/(length||1);
  const cx=(x+a)/2,cz=(z+b)/2;
  return {cx,cz,nx,nz,length,at:(u,h,d=0)=>[cx+nz*u+nx*d,h,cz-nx*u+nz*d]}
 })
}
const masonry=new Set(['historic','warehouse','ryman','church','townhouse','factory','music','brick']);
export function faceFinish(o){
 const form=o.profile?.form;
 if(form==='church')return 'ashlar';
 if(form==='pizzeria'||form==='porch')return 'siding';
 if(form==='honkytonk'||form==='soda'||masonry.has(form))return 'brick';
 if(['stone','pavilion','deck'].includes(form))return 'stone';
 return 'plain'
}
export function observedShape(o){
 const p=o.profile;
 if(!p)return;
 if(p.form==='honkytonk')return {eave:p.levels===2?8.75:11.45,top:p.levels===2?8.75:11.45};
 if(p.form==='ryman')return {eave:15.8,top:26.6};
 if(p.form==='porch')return {eave:p.height-2.35,top:p.height};
 return {eave:p.height||o.h,top:p.height||o.h}
}
function surface(frame,list){
 const {at}=frame;
 function poly(parts,color,finish='plain'){
  if(parts.length>=3)list.push({pts:parts.map(([u,y,d])=>at(u,y,d)),color,finish})
 }
 function panel(u,y,w,h,d,color,finish){
  if(w>.003&&h>.003)poly([[u,y,d],[u+w,y,d],[u+w,y+h,d],[u,y+h,d]],color,finish)
 }
 function box(u,y,w,h,d0,d1,color,finish){
  panel(u,y,w,h,d1,color,finish);
  poly([[u,y+h,d0],[u+w,y+h,d0],[u+w,y+h,d1],[u,y+h,d1]],color);
  if(d0!==d1){
   poly([[u,y,d0],[u,y,d1],[u,y+h,d1],[u,y+h,d0]],color);
   poly([[u+w,y,d1],[u+w,y,d0],[u+w,y+h,d0],[u+w,y+h,d1]],color);
   poly([[u,y,d0],[u+w,y,d0],[u+w,y,d1],[u,y,d1]],color);
  }
 }
 function window(u,y,w,h,{trim='#b8b3a7',glass='#536771',depth=.075,split=true,sill=true}={}){
  panel(u,y,w,h,depth,trim);
  const rim=Math.min(.14,w*.06,h*.06);panel(u+rim,y+rim,w-2*rim,h-2*rim,depth+.012,glass,'glass');
  if(split){panel(u+w*.5-.025,y+rim,.05,h-rim*2,depth+.024,trim);panel(u+rim,y+h*.58,w-2*rim,.045,depth+.025,trim)}
  if(sill)box(u-.075,y-.105,w+.15,.10,depth,depth+.14,trim)
 }
 function label(text,u,y,w,h,d,color,ink='#f6eddc'){
  const pts=[[u-w/2,y-h/2,d],[u+w/2,y-h/2,d],[u+w/2,y+h/2,d],[u-w/2,y+h/2,d]].map(([a,b,c])=>at(a,b,c));
  list.push({pts,color,ink,text,nx:frame.nx,nz:frame.nz,w,h})
 }
 function blade(u,y,w,h,d,color,ink,text){
  const thickness=.16,near=.34,far=near+w;
  for(const v of [y+h*.2,y+h*.84])box(u-.06,v,.12,.09,.06,near+.14,'#393f40');
  box(u-thickness/2,y,thickness,h,near,far,color);
  for(const dir of [-1,1]){
   const x=u+dir*(thickness/2+.005),d1=dir>0?far:near,d2=dir>0?near:far;
   const pts=[[x,y,d1],[x,y,d2],[x,y+h,d2],[x,y+h,d1]].map(([a,b,c])=>at(a,b,c));
   list.push({pts,color,ink,text,nx:dir*frame.nz,nz:-dir*frame.nx,w,h})
  }
 }
 function awning(u,y,w,d,top,stripe){
  const n=stripe?Math.max(2,Math.round(w/.52)):1;
  for(let i=0;i<n;i++){
   const x=u+i*w/n,r=x+w/n,c=i%2?stripe:top;
   poly([[x,y+.62,.12],[r,y+.62,.12],[r,y,d],[x,y,d]],c);
   panel(x,y-.20,w/n,.20,d,c)
  }
  for(const x of [u,u+w])poly([[x,y+.62,.12],[x,y,.12],[x,y,d]],top)
 }
 function arch(u,y,w,h,rise,trim,fill,pointed=false,d=.08){
  const outline=(half,base,shoulder,r)=>{
   const a=[[u-half,base,d],[u+half,base,d]];
   for(let i=0;i<=12;i++){const theta=Math.PI*i/12,xx=Math.cos(theta),yy=pointed?1-Math.abs(xx)**.72:Math.sin(theta);a.push([u+half*xx,shoulder+r*yy,d])}
   return a
  };
  const outer=outline(w/2,y,y+h-rise,rise);poly(outer,trim);
  const inner=outline(w/2-.15,y+.12,y+h-rise-.06,rise-.13);poly(inner.map(([a,b,c])=>[a,b,c+.026]),fill)
 }
 return {poly,panel,box,window,label,awning,arch,blade}
}
// Exterior-only buildings in the Vanderbilt inventory keep their campus mesh,
 // entrance and number. Paint the photographed wall in the same metre grid.
export function campusWallFaces(ring,index,height,record){
 const f=exteriorFrames({rings:[ring]})[index];
 if(!f||f.length<1.3)return [];
 const seen=corridorFace({profile:{faces:{[index]:record}}},index);
 const original=f.at;f.at=(u,y,d=0)=>original(u,y,.084+d);
 const faces=[],s=surface(f,faces);
 s.panel(-f.length/2,.06,f.length,height-.12,0,seen.wall,seen.finish);
 corridorElevation(f,s,height,seen);return faces
}
const entryCache=new WeakMap();
export function entryFaces(o){
 if(!o.entries)return;
 if(entryCache.has(o))return entryCache.get(o);
 const frames=exteriorFrames(o),lists=frames.map(()=>[]);
 for(const [edge,pos,w,main,covered] of o.entries){
  const f=frames[edge],[x,z]=o.rings[0][edge],atStart=(x-f.cx)*f.nz-(z-f.cz)*f.nx;
  const u=atStart-Math.sign(atStart)*pos-w/2,base=.07,h=2.15,frame='#444d4f',s=surface(f,lists[edge]);
  s.box(u-.12,base,w+.24,.065,0,.25,'#aaa69b');
  s.box(u-.08,base,.08,h+.41,0,.21,frame);s.box(u+w,base,.08,h+.41,0,.21,frame);
  s.box(u-.08,base+h+.34,w+.16,.07,0,.21,frame);
  s.window(u,base+h,w,.34,{trim:frame,glass:'#75878b',sill:false,split:false,depth:.052});
  const n=w>1.35?2:1;
  for(let i=0;i<n;i++){
   const left=u+i*w/n,leaf=w/n;
   s.box(left,base+.07,leaf,h-.07,.012,.053,frame);
   s.panel(left+.075,base+.27,leaf-.15,h-.36,.060,'#4c6069','glass');
   const side=left+(i===0?leaf-.14:.11);
   for(const y of [.85,1.14])s.box(side,y,.035,.035,.063,.125,'#a5abaa');
   s.box(side,.85,.035,.325,.116,.151,'#a5abaa')
  }
  if(covered)s.awning(u-.22,base+h+.45,w+.44,.96,'#555e5d')
 }
 entryCache.set(o,lists);return lists
}
function shopWindows(f,s,width,ground,trim,glass){
 const count=Math.max(1,Math.round(width/2.3)),step=width/count,u=-width/2;
 for(let i=0;i<count;i++){
  const door=i===Math.floor(count/2),y=door?.06:.38;
  s.window(u+i*step+.09,y,step-.18,ground-y-.24,{trim,glass,depth:.095,split:true,sill:false});
  if(door)s.panel(u+i*step+.31,1.0,.38,.045,.15,'#d2c4a8')
 }
}
function residential(f,s,H){
 const w=f.length,u=-w/2,base=3.15;
 if(w<9)return;
 if(w<31){
  const nn=Math.max(1,Math.round(w/4.7)),dy=(H-base)/10;
  for(let j=0;j<10;j++)for(let i=0;i<nn;i++)s.window(u+(i+.20)*w/nn,base+(j+.25)*dy,w/nn*.6,dy*.45,{trim:'#e4ded0',glass:'#677b83',sill:false});
  return
 }
 shopWindows(f,s,w*.97,base,'#b5b5a8','#3e4d4e');
 const n=Math.max(3,Math.round(w/5.55)),du=w/n,dy=(H-base)/10;
 for(let i=0;i<n;i++){
  const balcony=i%3===1,x=u+du*i;
  if(balcony)s.panel(x+.11,base,du-.22,H-base,.06,'#554f43');
  else{s.panel(x+.13,base,du-.26,H-base,.05,i%2?'#c1b390':'#b7a88b');s.box(x+.04,base,.21,H-base,.05,.22,'#d2c7b1')}
  for(let j=0;j<10;j++){
   const y=base+j*dy;
   if(!balcony){s.window(x+du*.12,y+dy*.27,du*.75,dy*.47,{trim:'#efe9d9',glass:(i+j)%4?'#627480':'#45555e',sill:false});continue}
   s.panel(x+.29,y+.25,du-.58,dy*.71,.081,'#47504f');
   s.box(x+.07,y,du-.14,.21,.07,1.02,'#c8c1ad');
   s.panel(x+.13,y+1.07,du-.26,.065,1.02,'#c8ccc6');
   for(let k=0;k<11;k++)s.panel(x+.19+(du-.42)*k/10,y+.21,.041,.88,1.02,'#bbc1bc');
  }
 }
 s.box(u,H-.32,w,.32,0,.32,'#ddd7c8')
}
function soda(f,s,H,front,side){
 const w=f.length,u=-w/2;if(w<6)return;
 const n=front?3:Math.max(2,Math.round(w/4.2)),d=w/n;
 for(let i=0;i<n;i++)s.window(u+(i+.37)*d,H*.57,d*.29,H*.26,{trim:'#d8d4c9',glass:'#7c8887'});
 s.box(u,H-.38,w,.12,0,.15,'#d0ccc3');
 if(front||side){
  const span=front?w:Math.min(w*.35,10),start=front?u:side>0?w/2-span:u,mid=start+span/2;
  for(let i=0;i<Math.max(2,Math.round(span/2.0));i++){
   const step=span/Math.max(2,Math.round(span/2.0));
   s.window(start+i*step+.06,.30,step-.12,2.46,{trim:'#c8c4b1',glass:'#5d7e7c',sill:false})
  }
  s.awning(start,3.12,span,2.25,'#ad473f','#f0e6cc');
  for(const x of [start+.13,start+span-.13])s.box(x,.1,.08,3.05,2.1,2.19,'#a7aaa0');
  if(front){
   s.box(mid-.20,5.06,.40,2.38,.10,.34,'#943b37');
   s.label('SODA SHOP',mid,5.60,Math.min(4.7,span*.48),1.16,.38,'#324e66','#f7e2bf');
   s.label('RESTAURANT',mid,4.90,Math.min(4.9,span*.50),.34,.39,'#a4423b')
  }else{
   const signX=side>0?start+span-1.4:start+1.4;
   s.box(signX-.17,4.62,.34,2.6,.03,.32,'#9f4037');
   s.label('SODA SHOP',signX,5.53,2.60,.84,.35,'#38566f');
   s.label('RESTAURANT',signX,4.95,2.86,.30,.36,'#ab453c')
  }
  // Low patio rail behind the canopy posts, with a clear opening at the door.
  for(let i=0;i<Math.floor(span/1.95);i++){
   const x=start+i*1.95;if(Math.abs(x-mid)<1.15)continue;
   s.box(x,.20,.052,.82,1.95,2.02,'#454a45');
   s.panel(x,1.01,1.75,.047,2.01,'#4d5149')
  }
 }
}
function ryman(f,s,h,front){
 const w=f.length,u=-w/2,n=Math.max(3,Math.round(w/4.4)),bay=w/n,stone='#c9c1b1';
 s.panel(u,0,w,1.55,.037,'#a9a49a','ashlar');s.box(u,1.5,w,.22,.035,.20,stone);
 for(let i=0;i<n;i++){
  const x=u+(i+.5)*bay,portal=front&&(i===Math.floor(n/2)-1||i===Math.floor(n/2)+1);
  if(portal){
   const v=bay*1.23;
   for(const dir of [-1,1]){
    const shoulder=x+dir*(v*.5+.18);
    s.box(shoulder-.15,1.55,.30,4.85,.03,.23,stone);
    s.panel(shoulder-.24,6.25,.48,.2,.27,'#d0c8ba')
   }
   s.arch(x,1.45,v+.34,6.64,1.70,'#b6aca0','#81796e',false);
   s.arch(x,1.55,v,6.36,1.57,'#d8d2c6','#485053',false,.12);
   s.poly([[x-.22,7.92,.21],[x+.22,7.92,.21],[x+.29,8.46,.21],[x-.29,8.46,.21]],stone);
   s.panel(x-v*.44,1.5,v*.88,3.2,.15,'#d1cbbb');
   s.panel(x-.035,1.5,.07,3.22,.165,'#827f75');
   for(const dir of [-1,1]){
    const left=dir<0?x-v*.42:x+.09;
    for(let j=0;j<10;j++)s.panel(left,1.87+j*.23,v*.37,.028,.17,'#aaa89e');
    s.panel(dir<0?x-.19:x+.13,2.71,.055,.34,.18,'#534e47')
   }
   s.panel(x-v*.44,4.70,v*.88,.11,.18,'#d9d5c9');
   for(let k=1;k<6;k++)s.panel(x-v*.45+v*.9*k/6,4.75,.046,1.52,.17,'#cbc6b9');
   s.panel(x-v*.44,5.72,v*.88,.06,.17,'#cbc6b9');
   for(let j=0;j<6;j++)s.box(x-v*.53,j*.23,v*1.06,.23,0,2.05-j*.29,'#b0aca3');
   for(const a of [x-v*.49,x,x+v*.49]){s.box(a,1.4,.055,1.04,0,.09,'#353837');s.poly([[a,.87,2.01],[a+.055,.87,2.01],[a+.055,2.45,.10],[a,2.45,.10]],'#3c3e3b')}
  }else{
   const v=Math.min(2.35,bay*.60);s.arch(x,2.46,v,4.95,1.35,stone,'#586063',true);
   s.panel(x-.035,2.60,.07,4.28,.143,'#b5b1a4')
  }
  s.arch(x,9.25,bay*.61,3.92,1.19,'#c6bfb1','#54585a',true);
  s.panel(x-.035,9.42,.07,3.01,.14,'#aeaa9d');
  if(i%2===0)s.box(u+i*bay+.04,1.76,.36,h-2.13,.015,.27,'#945246','brick')
 }
 s.box(u,8.37,w,.19,0,.24,stone);s.box(u,h-.38,w,.29,0,.4,'#c3bcac');
 if(front)s.label('RYMAN',u+bay*1.35,4.6,1.7,2.3,.37,'#333537')
}
function pizzeria(f,s,H,front){
 const w=f.length,u=-w/2;if(w<4)return;
 s.box(u,H-.31,w,.28,.02,.23,'#e2e1d8');
 const n=Math.max(1,Math.round(w/3.25)),step=w/n;
 for(let k=0;k<n;k++)s.window(u+(k+.32)*step,4.1,step*.37,1.45,{trim:'#d9d6ca',glass:'#a1aaa6',sill:false});
 if(!front)return;
 const split=u+w*.40;
 s.panel(u,.06,w*.40,3.35,.08,'#333335','brick');s.panel(split,.06,w*.60,3.35,.08,'#a97461','brick');
 shopWindows(f,s,w*.88,2.55,'#c0b4a1','#505a57');
 s.label('JIMMY JOHN’S',u+w*.2,2.95,w*.39,.66,.22,'#292a28');
 s.box(split,2.72,w*.60,.56,.08,.37,'#438253');
 s.arch(split+w*.30,2.88,w*.46,1.15,.9,'#488354','#e8e2d0');
 s.label('PAPA JOHNS',split+w*.30,3.24,w*.49,.49,.41,'#e7e1cc','#ba423c');
 for(const k of [0,1])s.box(split+k*w*.55,.02,.15,2.85,.16,.34,'#dfd6c2')
}
function club(f,s,w){
 const u=-w/2,trim='#b4b5ae';
 s.panel(u+.25,.49,w*.46,2.08,.08,'#c8c6ba');
 s.panel(u+.35,.59,w*.46-.2,1.83,.105,'#2c3032');
 s.label('EXIT/IN',u+w*.25,2.22,w*.28,.60,.18,'#303337');
 s.window(u+w*.55,.57,w*.12,1.83,{trim,glass:'#394148',sill:false,split:false});
 s.window(u+w*.70,.08,w*.12,2.80,{trim,glass:'#272c2d',sill:false,split:false});
 s.window(u+w*.841,.57,w*.13,1.83,{trim,glass:'#394148',sill:false,split:false});
 s.box(u+w*.5,2.75,w*.48,.14,0,.37,'#a5a5a0');
 for(const a of [.10,.31,.54,.77])s.box(u+w*a,3.48,.12,.16,0,.25,'#212527')
}
function broadwayFront(f,s,h,p,front){
 const w=f.length,u=-w/2;
 if(!front||w<3){if(w>3)s.box(u,h-.23,w,.16,.025,.14,p.trim);return}
 const orchid=p.variant==='orchid',two=p.levels===2,mid=two?h*.46:h*.32;
 const trim=p.trim,glass=orchid?'#4b495c':'#4b565c',n=orchid?4:two?3:4,bay=(w-.54)/n;
 // Full-height display fronts sit inside two deep masonry piers and a transom.
 shopWindows(f,s,w-.55,mid-.38,trim,glass);
 for(const x of [u+.06,-u-.29])s.box(x,.06,.24,mid-.08,.05,.24,p.wall,'brick');
 s.box(u+.12,mid-.58,w-.24,.17,.08,.31,trim);
 const rows=two?1:2,dy=(h-mid-.64)/rows;
 for(let j=0;j<rows;j++){
  for(let k=0;k<n;k++){
   const x=u+.27+(k+.5)*bay,y=mid+j*dy+.27,ww=bay*(orchid?.77:.81);
   if(orchid){
    s.arch(x,y,ww,dy*.80,ww*.57,'#c69dcb',glass);
    s.box(x-ww*.58,y-.12,ww*1.16,.13,.04,.30,'#ba88bd');
    s.panel(x-.03,y+.03,.06,dy*.59,.14,'#8a7488')
   }else s.window(x-ww/2,y,ww,dy*.76,{trim,glass,depth:.1,sill:true,split:!two})
  }
  if(j===1)s.box(u+.18,mid+j*dy+.09,w-.36,.1,.07,.23,trim)
 }
 for(const [y,hgt,projection] of [[h-.69,.13,.24],[h-.40,.19,.34],[h-.13,.14,.43]])
  s.box(u,y,w,hgt,.015,projection,trim);
 if(orchid){
  const left=u+.18,wide=w*.73;
  s.box(left,mid-.86,wide,.83,.12,.40,'#4e3852');
  s.label(p.label,left+wide*.5,mid-.46,wide-.10,.49,.41,'#513754','#eecee5');
  s.arch(u+w*.856,.06,w*.24,mid-.31,.49,trim,'#59455a',false,.19);
  s.box(u,h+.03,w,.13,.02,.21,'#63585e');
  // Set the rooftop rail behind the coping, above the old storefront.
  for(let j=0;j<8;j++)s.box(u+.19+j*(w-.45)/7,h+.10,.045,.87,-.47,-.43,'#494c48');
  s.box(u+.12,h+.93,w-.24,.05,-.47,-.43,'#494c48')
 }else if(p.variant==='fiddle'){
  s.awning(u+.10,mid-.83,w-.20,1.19,'#393b35');
  s.label(p.label,0,mid-.97,w*.8,.28,1.20,'#3a3d37','#f0e7ce')
 }else if(p.label){
  const color=p.variant==='layla'?'#94bcb7':'#394761',ink=p.variant==='layla'?'#922f40':'#f1e5ce';
  s.box(u+.24,mid-1.07,w-.48,.94,.08,.42,color);
  s.label(p.label,0,mid-.62,w-.54,.69,.43,color,ink);
  s.blade(w*.30,mid-.22,1.13,1.38,.12,color,ink,p.variant==='layla'?'LAYLA’S':'ROBERT’S');
  if(p.variant==='robert'){
   // Red western boot silhouette above the hanging sign.
   const pts=[[.36,1.45],[.87,1.45],[.86,2.42],[.77,2.96],[.36,2.92],[.45,2.02],[.23,1.89],[-.10,1.81],[-.14,1.60]];
   s.poly(pts.map(([d,y])=>[w*.30,mid+y-.22,d+.53]),'#ae4b40')
  }
 }else if(p.variant==='pizza'||p.variant==='white'){
  s.blade(-w*.24,mid+.25,1.04,1.70,.10,p.variant==='white'?'#6c514a':'#a06047','#ebe0c9',p.variant==='pizza'?'PIZZA':'BAR')
 }
}
function observedRow(f,s,h,p,front){
 const w=f.length,u=-w/2;if(w<2.6)return;
 const form=p.form,shop=['shop','strip','awning','historic','factory','pavilion','apartments','tower','curtain','fins','ribbon','warehouse','garage','stone'].includes(form);
 const metal=['curtain','ribbon','fins','tower'].includes(form),trim=p.trim||(metal?'#8e989a':form==='historic'?'#c1a58c':'#c2bfb3');
 if(form==='blank'){s.box(u,h-.32,w,.19,0,.16,trim);return}
 if(form==='retail'){
  s.box(u,h-1.58,w,1.16,.02,.34,'#d8d6c9');
  if(front){
   const span=Math.min(22,w*.72);
   shopWindows(f,s,span,3.12,'#868e87','#485d61');
   s.box(-span*.55,3.26,span*1.1,.28,.1,1.65,'#8f564e');
   s.label(p.label,0,h-1.01,Math.min(15,w*.7),1.32,.42,'#d8d6c9','#b64439')
  }return
 }
 if(form==='deck'){
  if(front&&p.label)s.label(p.label,0,3.02,Math.min(w*.7,8),.58,.38,'#385383');
  for(let y=3.3;y<h-.8;y+=3.25){s.panel(u+.22,y-1.6,w-.44,1.75,.06,'#454441');s.box(u,y,w,.31,.02,.32,'#c5c1b3')}
  return
 }
 if(form==='church'){
  if(front&&p.view==='old-gym-west-end-alt1'){
   const span=Math.min(6.6,w*.52);
   for(let k=0;k<4;k++)s.arch(0,.18,span-k*.37,7.60-k*.21,2.35-k*.13,k%2?'#9c8c76':'#c2ae90','#604f41',true,.09+k*.045);
   s.panel(-span*.39,.23,span*.78,3.82,.30,'#63564a');s.panel(-.035,.23,.07,3.76,.32,'#433d35');
   for(const j of [-1,1])for(let n=0;n<3;n++)s.panel(j*span*.21-.56,.55+n*1.13,1.12,.76,.33,'#584c41');
   s.arch(0,8.25,span*.8,7.05,2.24,'#b9a98f','#464b49',true);
   for(const j of [-1,0,1])s.box(j*.87-.038,8.5,.076,4.87,.1,.22,'#ad9e87');
   for(const j of [-1,1]){
    const pier=j*w*.39;
    s.box(pier-.63,.1,1.26,h*.81,0,.68,'#ad997f','ashlar');
    for(let y=1.11;y<h*.79;y+=3.55)s.box(pier-.73,y,1.46,.19,.08,.79,'#c2ad93','stone');
    s.arch(pier,5.32,.70,2.6,.39,'#c6b193','#534e47',true,.72)
   }
   s.box(u,.12,w,.32,.05,.20,'#a4937d');return
  }
  const n=Math.max(1,Math.round(w/5)),du=w/n;
  s.panel(u,0,w,1.05,.04,'#9c8a74','ashlar');
  for(let i=0;i<n;i++){
   const x=u+(i+.5)*du,v=du*.70;
   s.arch(x,front?.45:2.8,v,front?Math.min(h*.49,7.5):Math.min(h*.47,8.4),v*.61,'#c3af92',front?'#625349':'#596260',true);
   s.box(u+i*du+.07,0,.45,Math.min(11,h*.62),.02,.58,'#a28e74','ashlar')
  }
  return
 }
 const base=Math.min(h*.58,3.75),floors=p.levels||Math.max(1,Math.round(h/(metal?3.85:3.5)));
 const count=Math.min(28,Math.max(1,Math.round(w/(form==='historic'?2.8:metal?4.8:4.1)))),du=w/count;
 const dy=(h-base)/Math.max(1,floors-1),rows=Math.min(19,floors-1);
 for(let j=0;j<rows;j++){
  const y=base+j*dy,glass=p.glass||(metal?['#566e7e','#607b89','#718794'][j%3]:'#54646a');
  if(form==='ribbon'){s.panel(u,y+dy*.17,w,dy*.47,.08,glass);continue}
  if(metal){s.panel(u,y+.10,w,dy-.13,.06,glass);for(let i=0;i<=count;i++)s.panel(u+i*du-.035,y,.07,dy,.095,trim)}
  else for(let i=0;i<count;i++){
   const wc=du*(form==='factory'?.80:form==='townhouse'?.47:.60),x=u+(i+.5)*du-wc/2;
   if(p.arch||form==='warehouse'){s.arch(x+wc/2,y+dy*.13,wc,dy*.72,dy*.22,trim,glass);s.panel(x+wc*.5-.025,y+dy*.16,.05,dy*.56,.14,trim)}
   else s.window(x,y+dy*.17,wc,dy*.67,{trim,glass,split:form!=='tower',sill:form==='historic'||form==='brick'})
  }
  if(form==='apartments'&&j%2===0)for(let i=0;i<count;i+=3)s.box(u+i*du,y,du*.89,.17,.02,.84,trim)
 }
 if(front&&shop){
  if(p.marquee)s.box(u+.16,base-.06,w-.32,.47,.15,1.4,'#3c4141');
  shopWindows(f,s,w*.96,base,trim,metal?'#536c77':'#485a5e');
  if(['awning','strip','shop'].includes(form))s.awning(u+.16,base-.44,w-.32,.95,p.awning||'#484b46');
  if(p.label)s.label(p.label,0,Math.min(h-.45,base+.25),Math.min(w*.88,15.5),.62,.35,p.wall,p.ink||'#ede3d3')
 }
 if(form==='historic'||form==='warehouse'){
  s.box(u,h-.25,w,.24,.02,.36,trim);s.box(u,h-.65,w,.13,.02,.23,trim);
  for(let i=0;i<count*2;i++)s.box(u+.15+i*w/(count*2),h-.48,.16,.20,.04,.21,trim)
 }else s.box(u,h-.22,w,.17,.01,.17,p.wall);
 if(form==='fins')for(let i=0;i<count*2;i++)s.box(u+i*du*.5,base,.14,h-base,.03,.46,trim);
 if(p.fireEscape&&front)for(let j=1;j<rows;j++){
  const y=base+j*dy;s.box(-w*.3,y,w*.30,.14,.05,.85,'#343637');
  for(let k=0;k<8;k++)s.panel(-w*.3+k*w*.037,y,.035,.9,.85,'#414440');
  s.panel(-w*.3,y+.85,w*.3,.055,.85,'#343637');
  s.poly([[-w*.30,y+.85,.85],[0,y+dy+.85,.85],[0,y+dy+.68,.85],[-w*.30,y+.68,.85]],'#353735')
 }
}
export function frontageModel(o,h){
 const p=o.profile;if(!p)return;
 const frames=exteriorFrames(o),view=references.views[p.view],vx=view[5],vz=view[6];
 const score=f=>{
  const x=vx-f.cx,z=vz-f.cz,d=Math.hypot(x,z)||1;
  return ((f.nx*x+f.nz*z)/d)*2.8+Math.min(f.length,18)*.042-Math.min(200,d)*.012
 };
 const addressFace=p.address||{ryman:[2269.25,-1853],soda:[61.5,-820.75],pizzeria:[-178.25,-425.25]}[p.form]||(p.view==='old-gym-west-end-alt1'?[-18.45,-519.8]:null);
 const atAddress=addressFace&&frames.find(f=>Math.hypot(f.cx-addressFace[0],f.cz-addressFace[1])<1);
 const main=atAddress||frames.reduce((best,f)=>score(f)>score(best)?f:best);
 return frames.map((f,index)=>{
  const list=[],s=surface(f,list),w=f.length,front=f===main;
  if(w<1.3)return list;
  if(p.apron&&front){
   const d=p.apron,segments=Math.ceil(w/1.75);
   s.poly([[-w/2,.089,0],[w/2,.089,0],[w/2,.089,d],[-w/2,.089,d]],'#b8b1a5','slab');
   for(let j=0;j<segments;j++){
    const u=-w/2+j*w/segments;
    s.poly([[u,.093,0],[u+.018,.093,0],[u+.018,.093,d],[u,.093,d]],'#8f8a82')
   }
   for(let k=1;k<d/1.7;k++){
    const v=k*1.7;s.poly([[-w/2,.093,v],[w/2,.093,v],[w/2,.093,v+.019],[-w/2,.093,v+.019]],'#948e84')
   }
   for(let j=0;j<Math.floor(w/1.95);j++){
    const u=-w/2+.85+j*1.95,r=.105,v=d-.55;
    for(let k=0;k<8;k++){
     const at=(j,y)=>[u+r*Math.cos(j*Math.PI/4),y,v+r*Math.sin(j*Math.PI/4)];
     s.poly([at(k,.095),at(k+1,.095),at(k+1,1.04),at(k,1.04)],['#a2a49e','#c3c4bd','#a7a8a0','#858981'][k%4])
    }
   }
  }
  const seen=corridorFace(o,index);
  if(seen){
   const first=o.rings[0][index];
   // Tenant positions follow the digitized edge, which can run either way.
   seen.reverse=(first[0]-f.cx)*f.nz-(first[1]-f.cz)*f.nx>0;
   corridorElevation(f,s,h,seen);return list
  }
  switch(p.form){
   case 'honkytonk':broadwayFront(f,s,h,p,front);break;
   case 'continental':residential(f,s,h);break;
   case 'ryman':ryman(f,s,h,front);break;
   case 'music':if(front)club(f,s,w);break;
   case 'soda':{
    const dx=main.cx-f.cx,dz=main.cz-f.cz;
    soda(f,s,h,front,!front&&Math.abs(f.nx*main.nx+f.nz*main.nz)<.35?Math.sign(dx*f.nz-dz*f.nx):0);break
   }
   case 'pizzeria':pizzeria(f,s,h,front);break;
   case 'porch':{
    const count=Math.max(1,Math.round(w/4)),bay=w/count;
    for(let i=0;i<count;i++)s.window(-w/2+(i+.27)*bay,h*.6,bay*.47,h*.27,{trim:'#ede8d7',glass:'#39444a'});
    if(front){s.box(-w/2,2.95,w,.19,.03,1.0,'#45443d');for(let i=0;i<4;i++)s.box(-w/2+.1+i*(w-.42)/3,.08,.21,2.87,.76,.98,'#cccfbe');s.panel(-w/2,3.82,w,.065,1,'#373c38')}
    break
   }
   case 'motley':case 'corridor':observedRow(f,s,h,{...p,form:'brick'},false);break;
   case 'spire':case 'arena':break;
   default:observedRow(f,s,h,p,front||score(f)>1.9)
  }
  return list
 })
}
