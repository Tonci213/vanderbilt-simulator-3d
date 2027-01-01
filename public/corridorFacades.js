// The wall index refers to the visible outer ring, including any corrected outline.
// Each observation selects the finish of that wall independently of its neighbours.
import survey from './nashvilleCorridor.json' with {type:'json'};
export const corridorBuildings=survey.buildings;
const masonry=new Set(['sash','arched','cornice','boarded','recband','stand']);
export function corridorFace(building,index){
 const seen=building.profile?.faces?.[index];
 if(!seen)return;
 const [kind,wall,trim,glass]=survey.styles[seen.style];
 return {...seen,kind,wall,trim,glass,finish:masonry.has(kind)?'brick':kind==='colonnade'||kind==='piers'?'stone':'plain'}
}

function retailBand(frame,s,h,face){
 const w=frame.length,u=-w/2,soffit=Math.min(4,h*.65),bays=Math.max(3,Math.round(w/3.1)),span=w/bays;
 for(let i=0;i<bays;i++){
  const a=u+i*span,door=i%9===4,y=door?.12:.37;
  s.window(a+.12,y,span-.24,soffit-y-.18,{trim:'#cdcac1',glass:face.glass,sill:false});
  if(door)s.panel(a+span*.64,.95,.22,.05,.13,'#c3bfb0')
 }
 s.box(u,soffit,w,h-soffit-.12,0,.38,face.wall);
 // Continuous canopy and recessed window bays on the West End retail row.
 s.box(u,soffit-.15,w,.15,.02,.74,'#a6a49a');
 for(let i=1;i<bays;i++)s.panel(u+i*span-.042,.21,.084,soffit-.41,.115,'#b2b0a6');
 s.box(u,h-.16,w,.16,0,.49,'#dad8cf');
 for(const [name,frac] of face.tenants||[]){
  const x=face.reverse?1-frac:frac;
  const width=Math.min(name==='Office Depot'?14.5:8.6,w*.34);
  s.label(name,u+w*x,soffit+(h-soffit)*.48,width,Math.min(1.05,(h-soffit)*.63),.41,face.wall,name==='Office Depot'?'#a83d35':'#35467d')
 }
}

// Natchez Trace has an open steel concourse over a brick plinth. The diagonal
// members sit behind the front columns, so the layers separate at an angle.
function stand(frame,s,h,face){
 const w=frame.length,left=-w/2,plinth=Math.min(1.45,h*.22),top=h-.22;
 s.panel(left,.03,w,plinth,.05,face.wall,'brick');
 s.panel(left,plinth,w,top-plinth,.055,'#515960');
 const count=Math.max(1,Math.round(w/4.6)),bay=w/count;
 for(let i=0;i<count;i++){
  const a=left+i*bay,b=a+bay;
  s.poly([[a,plinth,.13],[a+.16,plinth,.13],[b,top,.13],[b-.16,top,.13]],'#aab6b9');
  s.poly([[a,top,.15],[a+.16,top,.15],[b,plinth,.15],[b-.16,plinth,.15]],'#91a0a7');
  s.box(a,plinth,.16,top-plinth,.16,.34,face.trim);
  for(let k=1;k<8;k++)s.panel(a+bay*k/8,plinth,.045,1.15,.40,'#777e7c')
 }
 for(const y of [plinth+1.17,h*.56,top])s.box(left,y,w,.12,.11,.42,face.trim)
}
function veranda(frame,s,h,face){
 const w=frame.length,left=-w/2,bays=Math.min(8,Math.max(2,Math.round(w/3.5))),step=w/bays;
 const levels=Math.max(1,face.levels||2),story=h/levels,porch=Math.min(2.75,story*.88);
 for(let k=0;k<levels;k++)for(let i=0;i<bays;i++){
  const door=k===0&&i===Math.floor(bays/2),sill=door?.14:.78;
  s.window(left+(i+.21)*step,k*story+sill,step*.55,Math.max(.8,story-sill-.45),{trim:face.trim,glass:face.glass});
 }
 s.box(left+.10,.05,w-.2,.17,.02,1.49,'#a59d8e');
 s.awning(left+.06,porch,w-.12,1.61,'#64706c');
 for(let i=0;i<=bays;i++)s.box(left+.13+(w-.42)*i/bays,.22,.16,porch-.22,1.23,1.42,face.trim);
 for(let i=0;i<bays;i++)if(i!==Math.floor(bays/2)){
  const x=left+i*step+.16;
  s.box(x,.91,step-.22,.072,1.24,1.38,face.trim);
  for(let n=1;n<7;n++)s.box(x+n*(step-.22)/7,.22,.048,.7,1.26,1.32,face.trim)
 }
}
function stripShop(frame,s,h,face){
 const w=frame.length,u=-w/2,header=Math.min(h*.69,3.45),n=Math.max(1,Math.round(w/3.35)),bay=w/n;
 for(let i=0;i<n;i++){
  const x=u+i*bay,y=i===Math.floor(n/2)?.10:.56;
  s.window(x+.22,y,bay-.44,header-y-.25,{trim:face.trim,glass:face.glass,split:false});
  s.panel(x+.28,header-.78,bay-.56,.063,.13,face.trim);
  s.box(x+.045,.06,.16,header-.06,.015,.22,face.trim)
 }
 s.box(u,header,w,.28,.02,.84,face.trim);
 s.box(u,h-.20,w,.19,.02,.25,face.trim);
 if(face.label)s.label(face.label,0,(header+h)/2,Math.min(w*.72,12),Math.min(1.04,(h-header)*.72),.29,face.wall,face.kind==='ribbonshop'?'#eee5d4':'#ffe4bb')
}
export function corridorElevation(frame,s,h,face){
 const {kind,wall,trim,glass}=face,w=frame.length,u=-w/2;
 if(w<1||h<.9)return;
 if(kind==='stand'){stand(frame,s,h,face);return}
 if(kind==='veranda'){veranda(frame,s,h,face);return}
 if(kind==='ribbonshop'){stripShop(frame,s,h,face);return}
 if(kind==='recband'){
  s.box(u,h*.63,w,.35,.015,.17,trim);
  s.box(u,h-.22,w,.22,.015,.24,trim);return
 }
 if(kind==='retailband'){retailBand(frame,s,h,face);return}
 if(kind==='ellistonShops'){
  const roof=h-.30,signY=Math.min(3.48,h*.74);
  s.box(u,h-.24,w,.19,0,.22,trim);
  for(const [start,end,awning,name] of [[0,.43,'#37363c','BURNING ACRE'],[.43,1,'#366149','WINGSTOP']]){
   const left=u+w*(face.reverse?1-end:start),span=(end-start)*w;
   s.panel(left,.08,span,signY+.40,.03,'#35363b');
   const count=Math.max(2,Math.round(span/2.5)),bay=span/count;
   for(let k=0;k<count;k++)s.window(left+bay*k+.08,k===1?.08:.42,bay-.16,signY*.68,{trim,glass,sill:false});
   s.awning(left+.09,signY-.61,span-.18,1.07,awning);
   s.label(name,left+span/2,signY,span*.82,.41,.24,name==='WINGSTOP'?awning:'#e6e2d9',name==='WINGSTOP'?'#f2e9d4':'#353640');
   if(roof>signY+.49)s.panel(left+.20,signY+.49,span-.40,roof-signY-.49,.04,'#c9c6ba')
  }
  return
 }
 if(kind==='blank'){
  s.box(u,h-.25,w,.19,0,.18,trim);return
 }
 const rows=Math.max(1,Math.min(34,face.levels||Math.round(h/(kind==='deck'?3.18:3.64))));
 const scale=h/rows,base=rows===1?Math.max(1.3,h-.65):Math.min(5.25,scale*1.10);
 const n=Math.max(1,Math.min(34,Math.round(w/(['curtain','ribbon','fins'].includes(kind)?3.65:kind==='deck'?6.5:kind==='factory'?5.0:3.85)))),bay=w/n;
 if(kind==='deck'){
  const dy=h/rows;
  for(let j=0;j<rows;j++){
   const y=j*dy;
   s.panel(u+.08,y+.32,w-.16,dy*.64,.04,glass);
   s.box(u,y+dy*.77,w,dy*.22,.01,.26,wall);
  }
  for(let i=0;i<=n;i++)s.box(u+Math.max(.04,Math.min(w-.36,i*bay-.16)),0,.31,h,.02,.27,trim);
  return
 }
 const bands=['curtain','ribbon','fins'].includes(kind);
 const historic=['cornice','arched'].includes(kind);
 const dwelling=['sash','hotel','balconies'].includes(kind);
 const display=!dwelling&&kind!=='logs';
 const groundGlass=kind==='boarded'?'#6d615b':glass;
 if(kind==='logs'){
  for(let y=.15;y<h-.15;y+=.25)s.panel(u,y,w,.045,.06,trim)
 }else if(dwelling&&rows>1){
  for(let i=0;i<n;i++)s.window(u+(i+.19)*bay,.7,bay*.64,Math.max(.8,base*.63),{trim,glass,sill:false});
 }else{
  for(let i=0;i<n;i++){
   const x=u+i*bay,door=i===Math.floor(n/2),width=bay*.84,baseY=door?.08:.34;
   if(kind==='arched'){
    const ww=bay*.78,hh=base*.91,r=Math.min(hh*.36,ww*.52);
    s.arch(x+bay*.5,baseY,ww,hh-baseY,r,trim,glass,false);
    s.panel(x+bay*.5-.035,baseY+.08,.07,hh-r-.13,.13,trim)
   }else if(kind==='boarded'){
    s.panel(x+.08,.18,bay-.16,base-.30,.06,i%3?'#766c65':'#594d49');
    s.panel(x+.15,.25,.04,base-.5,.085,trim)
   }else{
    s.window(x+(bay-width)/2,baseY,width,Math.max(.7,base-baseY-.34),{trim,glass:groundGlass,split:true,sill:false});
    if(door)s.panel(x+bay*.55,.99,.28,.048,.14,'#bdb8a9')
   }
   if(['colonnade','piers','factory','showroom'].includes(kind)&&bay>1.0)s.box(x+.05,.06,Math.min(.62,bay*.15),base-.06,0,kind==='colonnade'?.63:.22,trim);
  }
 }
 const dy=(h-base)/Math.max(1,rows-1);
 for(let j=1;j<rows;j++){
  const y=base+(j-1)*dy;
  if(bands){
   const sill=kind==='ribbon'?.23:.04,ratio=kind==='ribbon'?.52:.91;
   s.panel(u,y+dy*sill,w,dy*ratio,.058,glass,'glass');
   for(let i=0;i<n;i++)s.panel(u+bay*i,y+dy*sill,.08,dy*ratio,.075,trim);
   s.box(u,y-.055,w,kind==='ribbon'?.13:.085,.01,.12,trim);
   continue
  }
  for(let i=0;i<n;i++){
   const x=u+i*bay,wc=bay*(kind==='showroom'||kind==='factory'?.82:dwelling?.61:.67);
   if(kind==='arched'&&dy>1.8){
    s.arch(x+bay/2,y+dy*.15,wc,dy*.72,Math.min(wc*.45,dy*.24),trim,glass);
    s.box(x+(bay-wc)/2-.05,y+dy*.15-.09,wc+.10,.09,.03,.18,trim)
   }else{
    const left=x+(bay-wc)/2,sill=y+dy*.15,height=dy*.71;
    s.window(left,sill,wc,height,{trim,glass,split:!bands&&kind!=='hotel',sill:false});
    // Relief visible from the sidewalk on the masonry storefronts and sash bays.
    if(kind==='cornice'||kind==='sash'){
     s.box(left-.09,sill-.12,wc+.18,.12,.015,.23,trim);
     s.box(left-.07,sill+height,wc+.14,.15,.015,.16,trim);
    }
   }
   if(kind==='balconies'&&i%3===1&&bay>1.6){
    const left=x+.2,span=bay-.4;
    s.box(left,y,span,.17,0,.89,trim);
    s.panel(left,y+.19,span,.64,.86,'#657478','glass');
    s.box(left,y+.85,span,.055,.82,.89,trim);
    for(const pos of [left,left+span-.055])s.box(pos,y+.17,.055,.69,.82,.89,trim)
   }
  }
 }
 if(kind==='fins')for(let i=0;i<=n;i++)s.box(u+Math.min(w-.16,i*bay),.15,.16,h-.3,.03,.43,trim);
 if(historic||kind==='colonnade'){
  s.box(u,h-.24,w,.24,.015,.32,trim);
  s.box(u,h-.56,w,.1,.02,.20,trim);
  if(historic&&rows>1)s.box(u,base-.08,w,.14,.02,.22,trim);
 }else s.box(u,h-.2,w,.16,.01,.16,wall);
 if(face.label&&display)s.label(face.label,0,Math.min(h-.42,base-.05),Math.min(w*.88,16),.64,.36,wall,'#eee7d3')
}

// 1401 Church: the first tower rises over the 14th Avenue end. The open slab
// edges above the installed white cladding reflect the construction-stage view.
const towerCache=new WeakMap();
export function motleyRoof(o){
 if(towerCache.has(o))return towerCache.get(o);
 const eave=o.profile.height,faces=[],rise=3.18,levels=23;
 const [west,,,,eastStart,east]=o.rings[0];
 const ax=(east[0]-west[0])/.96,az=(east[1]-west[1])/.96;
 const bx=-az*.65,bz=ax*.65;
 const p=(u,v)=>[west[0]+ax*u+bx*v,west[1]+az*u+bz*v];
 const endU=.974;
 const footprint=[eastStart,p(.94,.012),p(endU,.068),p(endU,.52),p(.944,.575),p(.577,.575),p(.558,.535),p(.558,.052)];
 const center=footprint.reduce(([a,b],[x,z])=>[a+x/footprint.length,b+z/footprint.length],[0,0]);
 const onDeck=(q,y,ratio=1)=>[center[0]+(q[0]-center[0])*ratio,y,center[1]+(q[1]-center[1])*ratio];
 function quad(a,b,y,h,u,v,color,ratio=1){
  const corner=(t,Y)=>onDeck([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],Y,ratio);
  faces.push({pts:[corner(u,y),corner(v,y),corner(v,y+h),corner(u,y+h)],color})
 }
 for(let j=0;j<levels;j++){
  const y=eave+j*rise,open=j>=16,slab=j===levels-1?.42:.21;
  for(let k=0;k<footprint.length;k++){
   const a=footprint[k],b=footprint[(k+1)%footprint.length],span=Math.hypot(a[0]-b[0],a[1]-b[1]);
   const count=Math.max(1,Math.round(span/3.58));
   quad(a,b,y,rise,0,1,open?'#4d4c49':'#d1d1c9',open?.88:1);
   quad(a,b,y,slab,0,1,open?'#acaaa1':'#cdcec7',1.006);
   for(let i=0;i<count;i++){
    const balcony=i%6===3&&count>3,start=i/count,end=(i+1)/count;
    if(open){quad(a,b,y,.93*rise,start,start+.13/count,'#aea99e',.975);continue}
    quad(a,b,y+rise*(balcony?.09:.15),rise*(balcony?.87:.74),start+.12/count,end-.12/count,balcony?'#4f4e4a':'#516a7b',1.003);
    if(balcony)quad(a,b,y+.90,.12,start+.12/count,end-.12/count,'#a79178',1.009)
   }
  }
 }
 faces.push({pts:footprint.map(q=>onDeck(q,eave+levels*rise)),color:'#b9b6ad'});
 const result={eave,faces};towerCache.set(o,result);return result
}
