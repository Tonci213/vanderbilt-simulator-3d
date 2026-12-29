// North-up map for the game circuit. Geometry and lane order are shared with
// the live simulation. No geolocation, external tiles or live tracking.
import {roads,buildings,pave} from './campusData.js';
import {vandyLine,vandyStops} from './rideRoute.js';
import {stopDistance,driveAt,driveMark,courseLength,nextFor} from './service.js';
import {drawTourRoute} from './liveMap.js';

const W=388,H=320,scale=.202;
const {max,round,hypot,sin,cos,PI}=Math;
const point=([x,z])=>[205+x*scale,149+z*scale];
const xy=({x,z})=>point([x,z]);
const fix=x=>round(x*10)/10;
const path=pts=>'M'+pts.map(([x,y])=>fix(x)+' '+fix(y)).join('L');
const atr=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const ink='#0b2325',ivory='#fff5da',gold='#ffd15e',mint='#75f2bb';
const stops=vandyStops.map(st=>({...st,pt:point(vandyLine[st.at])}));
const line=vandyLine.map(point);
let base;
// Round the static campus layer to screen pixels and omit redundant points.
// This keeps the inline SVG small even with hundreds of campus outlines.
function outline(vertices,closed=true){
 const pts=[];
 for(const pair of vertices){
  const [x,y]=point(pair).map(round),a=pts.at(-1);
  if(a&&x===a[0]&&y===a[1])continue;
  const b=pts.at(-2);
  if(b&&(y-a[1])*(a[0]-b[0])===(x-a[0])*(a[1]-b[1]))pts.pop();
  pts.push([x,y])
 }
 return pts.length<(closed?3:2)?'':path(pts)+(closed?'Z':'')
}
function terrain(){
 if(base)return base;
 const bldg=[[],[]];
 for(const b of buildings){
  const rings=b.rings.map(r=>outline(r)).join('');
  if(rings)bldg[+!!b.key].push(rings)
 }
 const fill=k=>pave[k].flatMap(p=>p.map(r=>outline(r))).join('');
 const street=roads.map(r=>outline(r.points,false)).join('');
 base='<rect width="'+W+'" height="'+H+'" fill="#21483f"/>'+
  '<g stroke-linejoin="round" fill-rule="evenodd">'+
  '<path d="'+fill('athletic')+'" fill="#356750" stroke="#507959" stroke-width=".9"/>'+
  '<path d="'+fill('street')+'" fill="#4b6b64"/>'+
  '<path d="'+street+'" stroke="#799087" stroke-width="1.3" fill="none"/>'+
  '<path d="'+bldg[0].join('')+'" fill="#527267" stroke="#648478" stroke-width=".5"/>'+
  '<path d="'+bldg[1].join('')+'" fill="#748c79" stroke="#95a890" stroke-width=".65"/></g>';
 return base
}
// Compute each leg once, including the wrap around the north end of campus.
const legs=stops.map((st,i)=>{
 const end=stops[(i+1)%stops.length].at;
 const pts=end>st.at?line.slice(st.at,end+1):line.slice(st.at).concat(line.slice(0,end+1));
 const lengths=[0];
 for(let j=1;j<pts.length;j++)lengths.push(lengths.at(-1)+hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));
 const length=lengths.at(-1),n=max(1,round(length/53)),arrows=[];
 for(let k=0;k<n;k++){
  const m=(k+.5)*length/n;
  const j=lengths.findIndex(l=>l>=m),a=pts[j-1],b=pts[j];
  const dx=b[0]-a[0],dy=b[1]-a[1],t=(m-lengths[j-1])/(lengths[j]-lengths[j-1]);
  const x=a[0]+dx*t,y=a[1]+dy*t,angle=Math.atan2(dy,dx)*180/PI;
  if(stops.some(q=>hypot(q.pt[0]-x,q.pt[1]-y)<14))continue;
  arrows.push('<path d="M-2.7 -3.6L1.3 0 -2.7 3.6" transform="translate('+fix(x)+' '+fix(y)+') rotate('+fix(angle)+')"/>')
 }
 return {d:path(pts),arrows:arrows.join('')}
});
function route(start,end){
 const n=legs.length,span=(end-start+n)%n;
 const selected=legs.filter((_,i)=>start>=0&&end>=0&&(i-start+n)%n<span);
 const trace=(parts,color,width)=>'<path d="'+parts.map(l=>l.d).join('')+'" stroke="'+color+'" stroke-width="'+width+'"/>';
 return '<g stroke-linejoin="round" stroke-linecap="round" fill="none">'+
  trace(legs,ink,7)+trace(legs,'#a0b4a9',3.2)+
  (selected.length?trace(selected,ink,9.8)+trace(selected,gold,6.4):'')+
  '<g stroke="'+ink+'" stroke-width="2.3">'+(selected.length?selected:legs).map(l=>l.arrows).join('')+'</g></g>'
}
const shortNames={
 ingram:['E.B. Ingram',-18,0],law:['Law',18,0],library:['Library',18,0],
 hank:['Hank',-18,0],village:['Village',0,27],blair:['Blair',-18,3],
 highland:['Highland',-18,-3],rand:['Rand',18,0],zeppos:['Zeppos',-18,0]
};
// Return just the chosen stretch, in travel order, including the final
// leg around the north end of the circuit.
export function boardingSequence(dep,dest){
 const start=vandyStops.findIndex(stop=>stop.id===dep?.id);
 const end=vandyStops.findIndex(stop=>stop.id===dest?.id);
 if(start<0||end<0||start===end)return [];
 const n=vandyStops.length,count=(end-start+n)%n;
 return Array.from({length:count+1},(_,i)=>(start+i)%n)
}
function stopsStrip(order,tr){
 if(!order.length)return '';
 const start=order[0],end=order.at(-1);
 const dist=Math.round(stopDistance(vandyStops[start],vandyStops[end]));
 const from=tr('Board','Naik','Subir'),to=tr('Exit','Turun','Bajar');
 const via=tr('Stop','Halte','Parada');
 const marks=order.map(i=>{
  const label=(i===start?from:i===end?to:via)+' '+(i+1)+' · '+vandyStops[i].name;
  return '<li aria-label="'+atr(label)+'" title="'+atr(label)+'">'+(i+1)+'</li>'
 }).join('');
 return '<div class="rideSequence"><div><span>'+tr('Stop order','Urutan halte','Orden de paradas')+'</span><b>'+dist+' m</b></div>'+
  '<ol>'+marks+'</ol></div>'
}
function marker(st,i,start,end,obstacles,tr,aboard){
 const from=i===start,to=i===end&&!from;
 const [x,y]=st.pt;
 const [name,dx,dy]=shortNames[st.id]||['',0,0];
 const width=name.length*6.55,side=Math.sign(dx);
 const color=from?gold:to?mint:ivory;
 const disabled=aboard||from;
 const title=atr((i+1)+' · '+st.name+(from?tr(' · From',' · Asal',' · Desde'):to?tr(' · To',' · Tujuan',' · Hasta'):''));
 obstacles.push({x,y,r:14});
 if(name)obstacles.push({x:x+dx+side*width/2,y:y+dy,hw:width/2+2,hh:8});
 return '<g transform="translate('+fix(x)+' '+fix(y)+')" data-ride-stop="'+st.id+'" role="button" aria-label="'+title+'" aria-pressed="'+to+'" aria-disabled="'+disabled+'" tabindex="'+(disabled?-1:0)+'" style="cursor:'+(disabled?'default':'pointer')+'">'+
  '<title>'+title+'</title><circle r="16" fill-opacity="0" pointer-events="all"/>'+
  (from||to?'<circle r="13.7" fill="'+ink+'" stroke="'+color+'" stroke-width="1.6"/>':'')+
  '<circle r="10.9" fill="'+color+'" stroke="'+ink+'" stroke-width="2"/>'+
  '<text y="4.3" text-anchor="middle" fill="'+ink+'" font-size="12.6" font-weight="800">'+(i+1)+'</text>'+
  '<text x="'+dx+'" y="'+(dy+4)+'" text-anchor="'+(side<0?'end':side?'start':'middle')+'" font-size="12.1" font-weight="680" fill="'+color+'" stroke="#193535" stroke-width="3.8" stroke-linejoin="round" paint-order="stroke">'+name+'</text></g>'
}
function bus(med){
 const fg=med?'#f1f7ff':gold,bg=med?'#37648a':'#121b1f';
 return '<rect x="-9.5" y="-9.5" width="19" height="19" rx="5" fill="'+bg+'" stroke="'+fg+'" stroke-width="1.55"/>'+
  (med?'<path fill="'+fg+'" d="M-2-6h4v4h4v4H2v4h-4V2h-4v-4h4z"/>':
  '<rect x="-5.7" y="-6.4" width="11.4" height="11.8" rx="2" fill="'+fg+'"/><rect x="-4.2" y="-4.5" width="8.4" height="4.6" rx=".8" fill="'+bg+'"/><g fill="'+bg+'"><circle cx="-3.4" cy="2.9" r="1"/><circle cx="3.4" cy="2.9" r="1"/></g><path d="M-4 5v2M4 5v2" stroke="'+fg+'" stroke-width="2"/>')
}
const dot='<circle r="8.8" fill="#4b9fff" opacity=".45"/><circle r="5.4" stroke="white" stroke-width="2" fill="#318cff"/>';
function vehicles(s,obstacles){
 let result='';
 // A short leader keeps the actual coordinates visible when a vehicle pulls
 // into a numbered stop or when the avatar and shuttle occupy the same spot.
 function place(item,r,graphic,color){
  if(!Number.isFinite(item?.x)||!Number.isFinite(item?.z))return;
  const [ax,ay]=xy(item);
  const valid=(x,y)=>x>r+2&&x<W-r-2&&y>r+2&&y<H-r-2&&obstacles.every(o=>o.r?
   hypot(x-o.x,y-o.y)>o.r+r+1:Math.abs(x-o.x)>o.hw+r||Math.abs(y-o.y)>o.hh+r);
  let x=ax,y=ay;
  if(!valid(x,y)){
   search: for(let d=5;d<=92;d+=3)for(let j=0;j<16;j++){
    const angle=(j-4)*PI/8;
    x=ax+d*cos(angle);y=ay+d*sin(angle);
    if(valid(x,y))break search
   }
   result+='<path d="'+path([[ax,ay],[x,y]])+'" stroke="'+color+'" stroke-width="1.8"/>';
  }
  obstacles.push({x,y,r});
  result+='<g transform="translate('+fix(x)+' '+fix(y)+')">'+graphic+'</g>'
 }
 const riding=s.onBus?.bus;
 place(riding||s,7,dot,'#76beff');
 for(const b of s.fleet||[])place(b,11,bus(b.kind==='vumc'),b.kind==='vumc'?'#adcce8':gold);
 return '<g pointer-events="none">'+result+'</g>'
}
function legend(tr){
 const key=(x,mark,text)=>'<g transform="translate('+x+' 337)">'+mark+'<text x="16" y="4">'+text+'</text></g>';
 return '<path fill="#10292c" d="M0 320h388v34H0z"/><g font-size="12.6" font-weight="610" fill="#f8f5e9">'+
  key(25,dot,tr('You','Kamu','Tú'))+key(142,bus(false),'VandyRide')+key(283,bus(true),'VUMC')+'</g>'
}
export function routeMap(s,dep,dest,tr=(en,id)=>id){
 const start=stops.findIndex(q=>q.id===dep?.id),end=stops.findIndex(q=>q.id===dest?.id);
 const blocks=[{x:363,y:25,r:18},{x:224,y:79,hw:58,hh:6},
  {x:306,y:197,hw:32,hh:6},{x:220,y:212,hw:21,hh:6},{x:78,y:173,hw:36,hh:6}];
 const controls=stops.map((st,i)=>marker(st,i,start,end,blocks,tr,!!s.onBus&&(!s.onBus.pose||s.onBus.exiting))).join('');
 const caption=tr('VandyRide · Game map','VandyRide · Peta gim','VandyRide · Mapa del juego');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 388 354" style="display:block;width:100%;height:auto;border-radius:15px;overflow:hidden;font-family:Inter,Arial,sans-serif" role="group" aria-label="'+caption+'">'+
  terrain()+
  '<g fill="#c3d4bb" font-size="10" font-weight="650" letter-spacing=".6" text-anchor="middle" stroke="#21483f" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">'+
  '<text x="224" y="83">'+tr('MAIN CAMPUS','KAMPUS UTAMA','CAMPUS PRINCIPAL')+'</text><text x="306" y="201">PEABODY</text><text x="220" y="216">VUMC</text>'+
  '<text x="78" y="177">'+tr('ATHLETICS','OLAHRAGA','DEPORTES')+'</text></g>'+
  '<g transform="translate(363 25)"><circle r="17" fill="'+ink+'" opacity=".94"/><path fill="'+ivory+'" d="M0-12 6 3 0 0-6 3z"/><text text-anchor="middle" y="12" font-size="10" font-weight="730" fill="'+ivory+'">N</text></g>'+
  route(start,end)+vehicles(s,blocks)+controls+legend(tr)+'</svg>'+stopsStrip(boardingSequence(dep,dest),tr)
}


// Share the tour dial renderer, but use VandyRide's actual lane, stops and
// odometer. A stop has two positions. Use the bus lane, not the sidewalk.
const ridePanels=new WeakMap();
const itinerary=vandyStops.map((stop,i)=>{
 const at=driveMark(stop),length=stopDistance(stop,vandyStops[(i+1)%vandyStops.length]);
 const point=d=>driveAt(at+Math.max(0,Math.min(length,d)));
 return {length,sample(d){const p=point(d);return [p.x,p.z]},angle:d=>point(d).yaw}
});
function createRideMini(root){
 const button=document.createElement('button'),canvas=document.createElement('canvas');
 button.id='rideMini';button.type='button';button.setAttribute('aria-haspopup','dialog');
 canvas.width=canvas.height=420;
 button.append(canvas);root.append(button);
 button.onclick=()=>root.querySelector('#tripMap')?.click();
 const state={button,canvas,drive:{stops:vandyStops,itinerary},last:0};
 ridePanels.set(root,state);return state
}
export function updateRideMini(root,s,lang=0){
 const ride=s.onBus;
 if(!root?.append||!ride?.bus)return;
 const {bus,destination}=ride;
 const panel=ridePanels.get(root)??createRideMini(root),{button,canvas,drive}=panel;
 const arrived=bus.stop===destination,station=arrived?destination:nextFor(bus);
 const end=vandyStops.indexOf(station),start=(end+vandyStops.length-1)%vandyStops.length;
 const key=[lang,start,arrived,!!bus.stop].join('/'),now=performance.now();
 if(key===panel.key&&(bus.m===panel.m||now-panel.last<70))return;
 if(panel.key!==key){
  const label=['VandyRide map','Peta VandyRide','Mapa de VandyRide'][lang]||'VandyRide';
  button.title=label+' · '+vandyStops[start].name+' → '+station.name;
  button.setAttribute('aria-label',button.title);panel.key=key
 }
 panel.last=now;panel.m=bus.m;
 const elapsed=(bus.m-driveMark(vandyStops[start])+courseLength)%courseLength;
 drive.index=end;drive.moving=true;
 drive.progress=arrived?1:Math.min(1,elapsed/itinerary[start].length);
 drawTourRoute(canvas,{x:bus.x,z:bus.z,face:bus.yaw},drive,lang)
}
