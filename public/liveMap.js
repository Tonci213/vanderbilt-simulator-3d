// The same metre-by-metre path as the two shuttles, including the first
// pickup, the detour beneath the bridge, and the return to the Old Gym gate.
import {drawTerrain,clipMini,miniRim} from './map.js';
const {hypot,ceil,min,max,round,PI}=Math;
const charts=new WeakMap(), panels=new WeakMap(), cards=new WeakMap();
const ink='#0d222e',gold='#ffda85',mint='#82f1ce',blue='#158aff',paper='#fffaf2';
const nn=i=>String(i+1).padStart(2,'0');
const translate=(lang,a,b,c)=>[a,b,c][lang]||a;
const title=(stop,lang)=>stop.p.names?.[lang]||stop.name||stop.p.name;
export function legState(drive){
 const n=drive.stops.length;
 const start=(drive.index+n-Number(drive.moving))%n, end=(start+1)%n;
 const progress=drive.moving?drive.progress:0;
 const line=drive.itinerary[start];
 return {start,end,line,progress,left:Math.ceil(line.length*(1-progress)),fraction:(start+progress)/n};
}
function chart(drive){
 let record=charts.get(drive);
 if(!record){
  const legs=drive.itinerary.map(r=>{
   const n=max(2,ceil(r.length/1.5));
   return Array.from({length:n+1},(_,i)=>r.sample(i*r.length/n))
  });
  record={legs,all:legs.flat()};charts.set(drive,record)
 }
 return record
}
function dot(c,x,y,r,bg,border,l=2){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=bg;c.fill();
 if(border){c.strokeStyle=border;c.lineWidth=l;c.stroke()}
}
function type(c,x,y,label,size,fill=paper,align='center',width=1000,weight=700){
 c.fillStyle=fill;c.font=weight+' '+size+'px Inter, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(label,x,y,width)
}
function trace(c,pts,X,Y,width,color){
 if(pts.length<2)return;
 c.beginPath();c.moveTo(X(pts[0][0]),Y(pts[0][1]));
 for(let i=1;i<pts.length;i++)c.lineTo(X(pts[i][0]),Y(pts[i][1]));
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function drawLine(c,pts,X,Y,u,bg,color,weight=10){
 trace(c,pts,X,Y,(weight+6)*u,bg);trace(c,pts,X,Y,weight*u,color)
}
function viewport(w,h,pts,wide){
 let lo=Infinity,hi=-Infinity,top=Infinity,bottom=-Infinity;
 for(const [x,z] of pts){lo=min(lo,x);hi=max(hi,x);top=min(top,z);bottom=max(bottom,z)}
 const x=(lo+hi)/2,y=(top+bottom)/2;
 // A rectangular fit loses diagonal and curved legs in a circular aperture.
 // Use every sample, leaving space for numbered stops, compass and scale.
 let k;
 if(wide)k=min(w/1460,w*.72/max(1,hi-lo),h*.87/max(1,bottom-top));
 else{
  let radius=24;
  for(const [a,b] of pts)radius=max(radius,hypot(a-x,b-y));
  k=min(w,h)*.308/radius
 }
 return {w,h,k,x,y,big:true,X:v=>w*.5+(v-x)*k,Y:v=>h*.5+(v-y)*k}
}
function keyPin(c,x,y,label,u,fill){
 dot(c,x,y,32*u,ink,paper,2.4*u);
 dot(c,x,y,27*u,fill);
 type(c,x,y+u,label,26*u,ink)
}
function campusTag(c,x,y,label,u){
 c.save();c.font='800 '+22*u+'px Inter, sans-serif';c.textBaseline='middle';c.textAlign='center';
 c.lineJoin='round';c.lineWidth=8*u;c.strokeStyle='#122d29ed';c.strokeText(label,x,y);
 c.fillStyle='#faf0cf';c.fillText(label,x,y);c.restore()
}
export function drawTourRoute(canvas,s,drive,lang=0,wide=false){
 const {width:w,height:h}=canvas,c=canvas.getContext('2d');
 const {legs,all}=chart(drive),{start,end,progress,line}=legState(drive),pts=legs[start];
 const v=viewport(w,h,wide?all:pts,wide),{X,Y,k}=v;
 const u=wide?min(w/1000,h/810):min(w,h)/436;
 c.save();
 if(!wide)clipMini(c,w,h);
 drawTerrain(c,canvas,v);c.lineJoin=c.lineCap='round';
 c.fillStyle=wide?'#0d202b75':'#0f28363f';c.fillRect(0,0,w,h);
 const a=pts[0],b=pts.at(-1),ax=X(a[0]),ay=Y(a[1]),bx=X(b[0]),by=Y(b[1]);
 if(wide){
  drawLine(c,all,X,Y,u,'#102736','#adc4c4',4);
  for(let i=0;i<start;i++)trace(c,legs[i],X,Y,5*u,mint);
  for(const [i,leg] of legs.entries()){
   const [x,z]=leg[0];dot(c,X(x),Y(z),7.5*u,i<=start?mint:paper,ink,3*u)
  }
  for(const [x,z,name] of [[-120,-590,'WEST END'],[266,-571,translate(lang,'MAIN CAMPUS','KAMPUS UTAMA','CAMPUS PRINCIPAL')],[-343,264,translate(lang,'ATHLETICS','OLAHRAGA','DEPORTES')],[625,341,'PEABODY'],[-94,295,'VUMC']]){
   if(min(hypot(X(x)-ax,Y(z)-ay),hypot(X(x)-bx,Y(z)-by))>130*u)campusTag(c,X(x),Y(z),name,u)
  }
 }
 const ix=Math.floor(progress*(pts.length-1));
 drawLine(c,pts,X,Y,u,'#091f2d',gold,wide?8:12);
 const reached=progress?pts.slice(0,ix+1).concat([[s.x,s.z]]):[];
 if(reached.length>1)trace(c,reached,X,Y,(wide?8:12)*u,mint);
 // Place route chevrons at uniform arc lengths; never on top of a stop.
 const ticks=max(1,round(k*line.length/(94*u)));
 for(let i=0;i<ticks;i++){
  const d=line.length*(i+.5)/ticks,[x,z]=line.sample(d);
  if(min(hypot(X(x)-ax,Y(z)-ay),hypot(X(x)-bx,Y(z)-by))<35*u)continue;
  c.save();c.translate(X(x),Y(z));c.rotate(line.angle(d,1));
  c.scale(u,u);c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.moveTo(-8,5);c.lineTo(0,-4);c.lineTo(8,5);c.stroke();c.restore()
 }
 const far=hypot(ax-bx,ay-by),spread=far<74*u;
 const dx=spread?(68*u-far)/2*(bx-ax)/(far||1):0,dy=spread?(68*u-far)/2*(by-ay)/(far||1):0;
 if(spread)trace(c,[[ax-dx,ay-dy],[bx+dx,by+dy]],q=>q,q=>q,3*u,paper);
 keyPin(c,ax-dx,ay-dy,nn(start),u,mint);keyPin(c,bx+dx,by+dy,nn(end),u,gold);
 const x=X(s.x),y=Y(s.z);
 const da=hypot(x-ax+dx,y-ay+dy),db=hypot(x-bx-dx,y-by-dy),d=min(da,db);
 if(d>48*u){
  dot(c,x,y,24*u,'#0e4052ba');dot(c,x,y,18*u,blue,'#fff',4*u);
  c.save();c.translate(x,y);c.rotate(s.face||0);c.scale(u,u);
  c.beginPath();c.moveTo(0,-12);c.lineTo(-9,9);c.lineTo(0,5);c.lineTo(9,9);c.closePath();c.fillStyle='white';c.fill();c.restore()
 }else{
  const px=da<db?ax-dx:bx+dx,py=da<db?ay-dy:by+dy;
  c.beginPath();c.arc(px,py,37*u,0,2*PI);c.lineWidth=4*u;c.strokeStyle='#70c5ff';c.stroke();
  const rad=drive.moving?(da<db?line.angle(0,2):line.angle(line.length,2)):line.angle(0,2);
  dot(c,px+Math.sin(rad)*37*u,py-Math.cos(rad)*37*u,9*u,blue,paper,3*u)
 }
 const m=[500,200,100,50,25,10,5,2].find(i=>i*k<(wide?135:100)*u)||1,len=m*k;
 if(wide){
  dot(c,41*u,43*u,26*u,'#071c26db','#f2f7ee99',2*u);type(c,41*u,43*u,'N',25*u);
  c.fillStyle='#071c26e0';c.fillRect(0,h-48*u,len+45*u,48*u);
  type(c,23*u+len/2,h-29*u,m+' m',21*u);c.fillStyle=paper;c.fillRect(22*u,h-14*u,len,4*u)
 }else{
  miniRim(c,w,h,progress);
  c.translate(w/2,h/2);c.scale(u,u);
  dot(c,0,-188,19,'#081e2bf0','#fbf1c38f',1.8);type(c,0,-187,'N',24);
  c.beginPath();c.roundRect(-55,166,110,36,18);c.fillStyle='#081e2be8';c.fill();
  type(c,0,180,m+' m',21);
  c.fillStyle=paper;c.fillRect(-len/u/2,193,len/u,3)
 }
 c.restore()
}
// Standalone canvas composition for capture. The interactive view below
// renders its stop names in HTML so they stay zoomable and translatable.
export function drawTourCard(canvas,s,drive,lang=0){
 const {width:w,height:h}=canvas,c=canvas.getContext('2d'),u=w/720;
 const {start,end,left,fraction}=legState(drive);
 let surface=cards.get(canvas);
 if(!surface){surface=document.createElement('canvas');surface.width=surface.height=480;cards.set(canvas,surface)}
 drawTourRoute(surface,s,drive,lang);
 c.clearRect(0,0,w,h);c.save();c.scale(u,h/598);
 c.drawImage(surface,12,4,396,396);
 const pill=(x,y,w,h)=>{c.beginPath();c.roundRect(x,y,w,h,h/2);c.fillStyle='#10232cd9';c.fill();c.lineWidth=2;c.strokeStyle='#edfff460';c.stroke()};
 pill(380,305,330,78);
 type(c,406,344,translate(lang,'ROUTE','RUTE','RUTA'),30,mint,'left');
 type(c,682,344,left+' m',31,paper,'right');
 c.fillStyle='#38515b';c.fillRect(413,366,264,5);c.fillStyle=mint;c.fillRect(413,366,264*fraction,5);
 for(const [i,at,color] of [[start,449,mint],[end,548,gold]]){
  pill(9,at-41,702,82);keyPin(c,57,at,nn(i),.87,color);
  type(c,105,at,title(drive.stops[i],lang),33,color,'left',582)
 }
 c.restore()
}
function createPanel(root,drive){
 const card=document.createElement('aside');
 card.className='tourNavigator';
 card.innerHTML='<button type="button" class="tourNavToggle" aria-expanded="false" aria-controls="tripIndex"><span></span><b></b><i aria-hidden="true"></i></button>'+
  '<canvas aria-hidden="true" width="480" height="480"></canvas>'+
  '<div class="tourNavProgress"><i></i></div>'+
  '<div class="tourNavStops" aria-live="polite">'+
  [0,1].map(()=>'<div><b></b><p><small></small><span></span></p></div>').join('')+
  '</div><ol id="tripIndex" hidden tabindex="0"></ol>';
 root.append(card);
 const $=q=>card.querySelector(q);
 const state={card,button:$('button'),section:$('button span'),distance:$('button b'),map:$('canvas'),
  bar:$('.tourNavProgress i'),list:$('ol'),pair:[...card.querySelectorAll('.tourNavStops>div')],
  wide:false,key:'',render:null,last:0};
 state.button.onclick=()=>{
  state.wide=!state.wide;
  card.classList.toggle('chartOpen',state.wide);
  state.list.hidden=!state.wide;
  state.button.setAttribute('aria-expanded',String(state.wide));
  state.map.width=state.wide?1200:480;state.map.height=state.wide?1000:480;
  state.key='';state.render?.()
 };
 state.map.onclick=()=>{if(!state.wide)state.button.click()};
 state.items=drive.stops.map(()=>{
  const li=document.createElement('li');li.innerHTML='<b></b><span></span>';state.list.append(li);return li
 });
 panels.set(root,state);return state
}
export function updateTourMap(root,drive,s,lang=0,name=stop=>title(stop,lang)){
 // This also allows headless route/safety tests to run without a DOM.
 if(!root?.append||!drive?.itinerary)return;
 const panel=panels.get(root)??createPanel(root,drive);
 const {card,button,bar,distance,map,section,list,pair,wide,items}=panel;
 const {start,end,left,progress,fraction}=legState(drive);
 const key=[start,drive.moving,lang,wide].join('/'),changed=panel.key!==key;
 const now=performance.now();
 if(!changed&&(!drive.moving||panel.progress===progress||now-panel.last<66))return;
 panel.last=now;panel.progress=progress;
 if(changed){
  const tr=(...words)=>words[lang]||words[0];
  panel.key=key;panel.render=()=>updateTourMap(root,drive,s,lang,name);
  card.setAttribute('aria-label',tr('Live tour route','Rute tur langsung','Recorrido en vivo'));
  section.textContent=wide?tr('Close route','Tutup rute','Cerrar ruta'):tr('Route','Rute','Ruta');
  button.title=wide?section.textContent:tr('View all stops','Lihat semua titik','Ver paradas');
  button.setAttribute('aria-label',button.title);
  list.setAttribute('aria-label',tr('Stops in order','Urutan pemberhentian','Orden de paradas'));
  const from=drive.moving?tr('From','Dari','Desde'):tr('Here','Di sini','Aquí');
  const to=end===0?tr('Return','Kembali','Regreso'):tr('Next','Berikutnya','Siguiente');
  for(let row=0;row<2;row++){
   const index=row?end:start,where=name(drive.stops[index]);
   pair[row].querySelector('b').textContent=nn(index);
   pair[row].querySelector('small').textContent=row?to:from;
   pair[row].querySelector('span').textContent=where;
   pair[row].title=where;
  }
  if(wide){
   for(let i=0;i<items.length;i++){
    const li=items[i];
    li.className=i===start?'isFrom':i===end?'isTo':i<start?'passed':'';
    li.setAttribute('aria-current',i===start?'step':'false');
    li.querySelector('b').textContent=nn(i);
    li.querySelector('span').textContent=name(drive.stops[i])
   }
   list.scrollTop=items[start].offsetTop-items[0].offsetTop;
  }
 }
 distance.textContent=left+' m';
 bar.style.transform='scaleX('+fraction.toFixed(4)+')';
 drawTourRoute(map,s,drive,lang,wide)
}
