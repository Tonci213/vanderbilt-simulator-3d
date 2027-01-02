import {mapPlayerPoint} from './playerCamera.js';
import {corridorBuildings} from './corridorFacades.js';
import {cityMap} from './nashvilleMap.js';
import {cityStops,cityRoads} from './nashville.js';
import {drawAerial} from './campusOrtho.js';
import {publicExterior} from './campusExteriors.js';
import {workZones} from './campusWorks.js';
import {fleet} from './rentals.js';
import {bridgeTrail,bridgeXY,terraceStairs} from './bridge.js';
import {bounds, districts} from './geography.js';
import {mapPlaces,arrivalPoint,footprintPlace,footprintOwner,pinCenter} from './campusIndex.js';
import {paintCampusGrounds} from './grounds21.js';
import {buildings, pave, roads} from './campusData.js';

// Coordinates in the game and both maps are east (+x), south (+z), in metres.
const views=new WeakMap(), baseTiles=new WeakMap();
const [west,east,north,south]=bounds;
const {min,max,abs,hypot,PI}=Math;
const ink='#102c2c', cream='#fff3d6', gold='#ffd47d';
const spacing=mapPlaces.map(p=>min(...mapPlaces.filter(q=>q!==p).map(q=>hypot(pinCenter(p).x-pinCenter(q).x,pinCenter(p).z-pinCenter(q).z))));
function circle(c,x,y,r,color,edge,width){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill();
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}

// Clear the entire surface before clipping. The same canvas can switch from
// a room plan or an expanded map. Erase the old corners before redrawing.
export function clipMini(c,w,h){
 c.clearRect(0,0,w,h);c.beginPath();
 c.arc(w/2,h/2,min(w,h)*.5,0,PI*2);c.clip()
}
// A north-up dial. The progress arc is only used by vehicle maps.
export function miniRim(c,w,h,progress=0){
 const r=min(w,h)/2;
 c.save();c.translate(w/2,h/2);c.scale(r/160,r/160);
 function rim(radius,width,color,amount=1){
  c.beginPath();c.arc(0,0,radius,amount===1?0:-PI/2,amount===1?PI*2:2*PI*amount-PI/2);
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 rim(155,10,'#06232ba6');rim(158.5,3,'#ffefbfed');
 if(progress>0)rim(154,4,'#83f8d6',min(1,progress));
 for(let i=0;i<12;i++){
  const cardinal=i%3===0;
  c.fillStyle=cardinal?'#fff6d6':'#fff6d6a0';
  c.fillRect(cardinal?-1.85:-1,-151,cardinal?3.7:2,cardinal?6:3.5);c.rotate(PI/6)
 }
 c.restore()
}

// Only the geographic background is baked into each tile. The live position,
// route selection, passport state, and localized labels are separate overlays.
const layers=[
 ['athletic','#568363','#78a77c'],
 ['parking','#58746f','#718b85'],
 ['street','#7b928d','#193e39'],
 ['drive','#7d948e','#34584f'],
 ['sidewalk','#e1d4b0','#e1d4b0'],
 ['brick','#d5a982','#d5a982']
];
function pathFor(rings){
 const path=new Path2D();
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const ring of rings){
  if(ring.length<3)continue;
  path.moveTo(...ring[0]);
  for(const [x,z] of ring){
   x0=min(x0,x);z0=min(z0,z);x1=max(x1,x);z1=max(z1,z);
   path.lineTo(x,z)
  }
  path.closePath();
 }
 return {path,x0,z0,x1,z1};
}
let background;
function getBackground(){
 if(!background){
  const surfaces=layers.map(([key,fill,edge])=>({fill,edge,shapes:pave[key].map(pathFor)}));
  const outlines=[...buildings.filter(b=>b.num!=='131'),...workZones].map(b=>{
   const key=b.rings[0].slice(0,2).map(p=>p.join(',')).join(';');
   const shape=pathFor(corridorBuildings[key]?.rings||b.rings);
   return {...shape,b,place:footprintPlace(b),area:(shape.x1-shape.x0)*(shape.z1-shape.z0)}
  }).sort((a,b)=>b.area-a.area);
  background={surfaces,outlines};
 }
 return background
}
function terrain(c,x,y,k){
 const {surfaces,outlines}=getBackground();
 const a=c.canvas.width/2,b=c.canvas.height/2;
 const visible=s=>s.x0<=x+a/k+2&&s.x1>=x-a/k-2&&s.z0<=y+b/k+2&&s.z1>=y-b/k-2;
 c.fillStyle='#203f39';c.fillRect(0,0,a*2,b*2);
 c.translate(a,b);c.scale(k,k);c.translate(-x,-y);
 c.fillStyle='#325b4c';c.fillRect(west,north,east-west,south-north);
 cityMap(c,x,y,a/k,b/k);
 paintCampusGrounds(c);
 c.lineJoin=c.lineCap='round';
 for(const {fill,edge,shapes} of surfaces){
  c.lineWidth=fill===edge ? .55/k : .85/k;
  c.fillStyle=fill;c.strokeStyle=edge;
  for(const obj of shapes){
   if(!visible(obj))continue;
   c.fill(obj.path,'evenodd');c.stroke(obj.path);
  }
 }
 const here=outlines.filter(visible);
 c.save();c.translate(1.3,2.1);
 c.fillStyle='#102b2994';
 for(const b of here)c.fill(b.path,'evenodd');
 c.restore();
 for(const {b,path,place} of here){
  if(b.works){
   c.fillStyle='#9f613a';c.strokeStyle='#ffb073';c.lineWidth=2/k;
   c.fill(path);c.save();c.setLineDash([6/k,4/k]);c.stroke(path);c.restore();
   continue
  }
  const highlight=!!(place||b.key);
  c.fillStyle=highlight?'#c6aa76':b.name&&b.num?'#96ab9f':'#698a81';
  c.strokeStyle=highlight?'#ffe8b6':'#bbd1c2';
  c.lineWidth=(highlight?1.75:.8)/k;
  c.fill(path,'evenodd');c.stroke(path)
 }
 // The Peabody bridge is drawn above street markings and paths.
 c.save();c.beginPath();c.moveTo(...bridgeTrail[0]);
 for(const p of bridgeTrail.slice(1))c.lineTo(...p);
 c.moveTo(...terraceStairs[0]);c.lineTo(...terraceStairs[1]);
 c.lineWidth=max(5,7/k);c.strokeStyle='#443631';c.stroke();
 c.lineWidth=max(3.25,4.2/k);c.strokeStyle='#ffcb66';c.stroke();
 c.restore();
}
export function drawTerrain(c,canvas,v){
 const {w,h,x,y,k,big}=v;
 let tile=baseTiles.get(canvas);
 // Minimap has an extra half viewport of padding on either side. Its cache
 // remains valid over a long walk; the full overview remains stable between
 // selections. Large canvases at higher zoom only draw visible geography.
 const dx=tile?(x-tile.x)*k:0,dy=tile?(y-tile.y)*k:0;
 const padding=big?0:.5;
 if(!tile||tile.w!==w||tile.h!==h||tile.k!==k||tile.big!==big||
    abs(dx)>padding*w||abs(dy)>padding*h){
  const sheet=tile?.sheet||document.createElement('canvas');
  sheet.width=w*(1+padding*2);sheet.height=h*(1+padding*2);
  terrain(sheet.getContext('2d'),x,y,k);
  tile={x,y,w,h,k,big,sheet};baseTiles.set(canvas,tile);
 }
 c.drawImage(tile.sheet,padding*w+(x-tile.x)*k,padding*h+(y-tile.y)*k,w,h,0,0,w,h)
}

// Select long straight spans from the named FIS centerlines. Curved roads
// use their longest locally straight portion rather than a misleading chord.
const streetSpans=[...roads,...cityRoads.filter(r=>r.kind===4||r.name==='ELLISTON PL').map(r=>({...r,points:[r.points[0],r.points.at(-1)]}))].flatMap(({name,points})=>{
 if(!name)return [];
 const spans=[];
 for(let i=0;i<points.length-1;i++){
  let len=0;
  const [x,z]=points[i];
  for(let j=i+1;j<points.length;j++){
   const [px,pz]=points[j];
   len+=hypot(px-points[j-1][0],pz-points[j-1][1]);
   const dx=px-x,dz=pz-z,d=hypot(dx,dz);
   if(len>d*1.006)break;
   if(d<25)continue;
   let angle=Math.atan2(dz,dx);
   if(angle>PI/2)angle-=PI;
   if(angle<-PI/2)angle+=PI;
   spans.push({name,x,z,dx,dz,d,angle})
  }
 }
 return spans;
}).sort((a,b)=>b.d-a.d);
const areas=[[0,158,-360],[1,509,338],[2,-257,-252],[3,-522,436]];
function labels(c,v,pins,lang,route,target){
 const {w,h,X,Y,k,unit:u,zoom}=v;
 const taken=pins.map(p=>({x:p.x,y:p.y,r:p.r+5*u}));
 taken.push({x:w-78*u,y:98*u,r:122*u});
 taken.push({x:78*u,y:88*u,r:76*u},{x:125*u,y:h-62*u,r:125*u});
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 function fit(text,x,y,a,color,padding=16){
  const half=c.measureText(text).width/2,dx=Math.cos(a),dy=Math.sin(a),margin=22*u;
  if(x<abs(dx)*half+margin||x>w-abs(dx)*half-margin||y<abs(dy)*half+margin||y>h-abs(dy)*half-margin)return false;
  for(const p of taken){
   const t=max(-half,min(half,(p.x-x)*dx+(p.y-y)*dy));
   if(hypot(p.x-x-t*dx,p.y-y-t*dy)<p.r+padding*u)return false
  }
  c.save();c.translate(x,y);c.rotate(a);
  c.lineWidth=6*u;c.strokeStyle='#122f2df2';c.strokeText(text,0,0);
  c.fillStyle=color;c.fillText(text,0,0);c.restore();
  for(let t=-half;t<=half;t+=18*u)taken.push({x:x+t*dx,y:y+t*dy,r:padding*u});
  return true
 }
 // Keep the selected building and the task ahead of decorative street labels.
 const featured=new Set();
 function tag(p,text,color,size,priority=0){
  if(!p||!text||featured.has(text))return;
  c.font='700 '+size*u+'px Inter, sans-serif';
  const arm=c.measureText(text).width*.5+p.r+15*u,dist=p.r+(size*.5+14)*u;
  const options=[[0,-dist],[0,dist],[arm,0],[-arm,0],[arm,-dist],[-arm,dist],
   [arm,dist],[-arm,-dist],[arm,2*dist],[-arm,2*dist],[arm,-2*dist],[-arm,-2*dist]];
  for(const [dx,dy] of options.slice(0,priority?12:4)){
   if(fit(text,p.x+dx,p.y+dy,0,color,size*.53)){
    if(abs(dy)>dist){
     c.beginPath();c.moveTo(p.x+Math.sign(dx)*p.r*.5,p.y+Math.sign(dy)*p.r*.89);
     c.lineTo(p.x+Math.sign(dx)*(p.r+17*u),p.y+dy-Math.sign(dy)*20*u);
     c.strokeStyle='#0f2630';c.lineWidth=7*u;c.stroke();c.strokeStyle=color;c.lineWidth=3*u;c.stroke()
    }
    featured.add(text);return
   }
  }
 }
 const active=pins.find(p=>p.active),goal=pins.find(p=>p.p?.id&&p.p.id===target?.id);
 if(goal&&goal!==active)tag(goal,goal.p.name,gold,34,1);
 if(active){
  tag(active,active.p.name,gold,34,1);
  if(!featured.has(active.p.name)&&active.x>0&&active.x<w&&active.y>0&&active.y<h){
   // Dense clusters need an offset label linked back to the selected pin.
   c.font='700 '+34*u+'px Inter, sans-serif';
   const width=c.measureText(active.p.name).width;
   search:for(const r of [108,154,205,244,280])for(const deg of [-92,92,-62,62,-118,118,0,180]){
    const a=deg*PI/180,dx=Math.cos(a)*r*u,dy=Math.sin(a)*r*u;
    const x=active.x+dx,y=active.y+dy;
    if(!fit(active.p.name,x,y,0,gold,19))continue;
    const length=hypot(dx,dy);
    if(length>active.r){
     c.beginPath();c.moveTo(active.x,active.y);
     c.lineTo(x-max(-width/2,min(width/2,dx)),y-Math.sign(dy)*18*u);
     c.lineWidth=7*u;c.strokeStyle=ink;c.stroke();c.lineWidth=3*u;c.strokeStyle=gold;c.stroke()
    }
    featured.add(active.p.name);break search
   }
  }
 }
 const user=pins.find(p=>p.user);
 if(!route&&user)tag(user,['You','Kamu','Tú'][lang],'#96d9ff',32,1);
 c.font='700 '+(zoom<1.5?28:31)*u+'px Inter, sans-serif';
 const title=['Peabody Bridge','Jembatan Peabody','Puente Peabody'][lang]||'Peabody Bridge';
 for(const dy of [27,-28,50,-51,82,-84])if(fit(title,X(bridgeXY(0)[0]),Y(bridgeXY(0)[1])+dy*u,.118,'#ffdb83',13))break;
 if(zoom<2.5){
  c.font='700 '+30*u+'px Inter, sans-serif';
  for(const [zone,x,z] of areas){
   const text=districts[zone][lang].toUpperCase();
   for(const off of [0,-69,69,-123,123]){
    if(fit(text,X(x),Y(z)+off*u,0,'#d7f8d9',21))break
   }
  }
 }
 if(!route&&zoom>=3&&active?.p.id==='rand'){
  c.font='700 '+26*u+'px Inter, sans-serif';
  fit('Sarratt',X(12),Y(-210),0,'#fff6d9',9);
  fit('Rand Hall',X(77),Y(-205),0,'#fff6d9',9)
 }
 if(zoom>=1.5){
  for(const p of pins)if(p.p)tag(p,p.p.name,'#fff2ca',29);
 }else if(!route){
  for(const id of ['kirkland','peabodylib','library','rec','law','alumni','stadium','wyatt','blair']){
   const p=pins.find(p=>p.p?.id===id);if(p)tag(p,p.p.name,'#f9efdb',27)
  }
 }
 c.font='600 '+29*u+'px Inter, sans-serif';
 const named=new Set();
 for(const {name,x,z,dx,dz,d,angle} of streetSpans){
  if(named.has(name))continue;
  if(named.size>= (zoom===1?13:10))break;
  const width=c.measureText(name).width;
  if(d*k<width+8*u)continue;
  for(const t of [.5,.33,.67,.19,.81,.1,.9]){
   if(min(t,1-t)*d*k<width/2)continue;
   if(fit(name,X(x+t*dx),Y(z+t*dz),angle,'#fff9e9')){
    named.add(name);break
   }
  }
 }
 if(zoom>=2){
  c.font='600 '+25*u+'px Inter, sans-serif';
  const names=new Set();
  for(const shape of getBackground().outlines){
   const {b,x0,x1,z0,z1,area}=shape;
   if(!b.name||(!b.num&&!b.works)||shape.place||names.has(b.name)||area*k*k<2900*u*u)continue;
   if(X(x1)<0||X(x0)>w||Y(z1)<0||Y(z0)>h)continue;
   const cx=X((x0+x1)/2),cy=Y((z0+z1)/2);
   const text=b.works?b.name+' · '+['Construction','Proyek','Obras'][lang]:b.name;
   if(c.measureText(text).width>max(310*u,(x1-x0)*k*1.9))continue;
   for(const t of [0,-.27,.27]){
    if(fit(text,cx,cy+(z1-z0)*k*t,0,'#ffebbc',16)){
     names.add(b.name);break
    }
   }
  }
 }
 c.restore()
}
function compass(c,v){
 const {h,k,unit:u}=v;
 c.save();c.scale(u,u);
 c.textAlign='center';c.textBaseline='middle';
 circle(c,78,88,56,'#102d2cd6','#f6dfad88',2);
 c.font='800 26px Inter, sans-serif';c.fillStyle=cream;c.fillText('N',78,63);
 c.beginPath();c.moveTo(78,79);c.lineTo(96,121);c.lineTo(78,112);c.lineTo(60,121);c.closePath();c.fill();
 c.beginPath();c.moveTo(78,79);c.lineTo(96,121);c.lineTo(78,112);c.fillStyle=gold;c.fill();
 const m=[200,100,50].find(d=>d*k<=238*u)||50,l=m*k/u;
 c.translate(39,h/u-44);
 c.font='600 25px Inter, sans-serif';c.strokeStyle=ink;c.lineWidth=7;
 c.strokeText(m+' m',l/2,-27);c.fillStyle=cream;c.fillText(m+' m',l/2,-27);
 c.fillStyle=ink;c.fillRect(-3,-8,l+6,16);
 c.fillStyle=cream;c.fillRect(0,-5,l/2,10);c.strokeStyle=cream;c.lineWidth=2;c.strokeRect(0,-5,l,10);
 c.restore()
}
// Consecutive samples come from the same sidewalk route as the turn cues.
function breadcrumb(c,v,s,target){
 const {X,Y,w,h,big,unit:u}=v,points=[[s.x,s.z],...(target.trail||[])];
 if(!target.door)return [];
 const dest=mapPlaces.includes(target)?arrivalPoint(target):target.door,goal=[X(dest[0]),Y(dest[1])];
 if(target.trail?.length)points.push(dest);
 const stops=[],verts=points.map(([x,z])=>[X(x),Y(z)]);
 const [px,py]=verts[0],rad=128*u;
 c.save();c.lineJoin=c.lineCap='round';
 if(verts.length>1){
  c.beginPath();c.moveTo(px,py);
  for(const [x,y] of verts.slice(1))c.lineTo(x,y);
  c.strokeStyle='#09242e';c.lineWidth=(big?20:14)*u;c.stroke();
  c.strokeStyle='#ffcd50';c.lineWidth=(big?12:8)*u;c.stroke();
  let gap=(big?53:34)*u;
  for(let i=1;i<verts.length;i++){
   const [x,y]=verts[i-1],dx=verts[i][0]-x,dy=verts[i][1]-y,d=hypot(dx,dy);
   while(gap<d){
    const a=x+dx*gap/d,b=y+dy*gap/d;
    if(a>0&&a<w&&b>0&&b<h){
     stops.push({x:a,y:b,r:8*u});
     c.save();c.translate(a,b);c.rotate(Math.atan2(dy,dx));
     const size=(big?10:6)*u;c.beginPath();c.moveTo(-size*.4,-size*.85);c.lineTo(size*.42,0);c.lineTo(-size*.4,size*.85);c.lineWidth=size*.38;c.strokeStyle='#122831';c.stroke();c.restore()
    }
    gap+=(big?64:43)*u
   }
   gap-=d
  }
 }
 const [gx,gy]=goal;
 if(!big&&hypot(gx-px,gy-py)>rad){
  // Show the first path crossing at the rim, not a bearing through a wall.
  const outside=verts.findIndex(([x,y])=>hypot(x-px,y-py)>rad);
  const [ax,ay]=verts[outside-1]||verts[0],[bx,by]=verts[outside]||goal;
  const dx=bx-ax,dy=by-ay,b=(ax-px)*dx+(ay-py)*dy,n=dx*dx+dy*dy||1;
  const t=(-b+Math.sqrt(max(0,b*b+n*(rad*rad-(ax-px)**2-(ay-py)**2))))/n;
  const x=ax+dx*t,y=ay+dy*t;
  circle(c,x,y,16*u,gold,'#09242e',3*u);
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.scale(u,u);
  c.beginPath();c.moveTo(-6,-8);c.lineTo(7,0);c.lineTo(-6,8);c.closePath();c.fillStyle=ink;c.fill();c.restore();
  stops.push({x,y,r:18*u})
 }else{
  circle(c,gx,gy,(big?13:16)*u,'#ffcf54',ink,4*u);
  circle(c,gx,gy,(big?5:6)*u,'#0c2933');
  stops.push({x:gx,y:gy,r:15*u})
 }
 c.restore();return stops
}
const keyBoxes=new WeakMap(),panes=new WeakMap();
function mapKey(canvas,lang,target,zoom,entry){
 const parent=canvas.parentElement;
 if(!parent||canvas.id!=='bigmap')return;
 const tr=(...a)=>a[lang]||a[0];
 let bar=keyBoxes.get(canvas);
 if(!bar){
  bar=document.createElement('div');bar.className='mapKey';
  for(const id of ['youKey','pickedKey','visitedKey','entryKey','goalKey','panKey']){
   const row=document.createElement('span');row.className=id;
   row.append(document.createElement('i'),document.createTextNode(''));bar.append(row)
  }
  parent.append(bar);keyBoxes.set(canvas,bar)
 }
 const goal=target&&target.name?target.name:'';
 const dist=Number.isFinite(target?.meters)?' · '+target.meters+' m':'';
 const content=[tr('You','Kamu','Tú'),tr('Selected','Dipilih','Selección'),tr('Visited','Dikunjungi','Visitado'),entry?tr('Entrance','Pintu masuk','Entrada'):'',goal+dist,zoom>1?tr('Drag to pan','Geser peta','Arrastra el mapa'):''];
 for(const [i,item] of [...bar.children].entries()){
  item.lastChild.textContent=content[i];item.hidden=!content[i]
 }
 canvas.style.cursor=zoom>1?'grab':'pointer';
 canvas.style.touchAction=zoom>1?'none':'auto'
}
function panView(canvas,selected,zoom,focus,render){
 if(!canvas.addEventListener||canvas.id!=='bigmap')return focus;
 let p=panes.get(canvas);
 if(!p){
  p={};panes.set(canvas,p);
  canvas.addEventListener('pointerdown',e=>{
   p.blockClick=false;
   if(p.zoom<=1||!e.isPrimary||e.button!==0)return;
   p.drag={x:e.clientX,y:e.clientY,center:p.center};
   canvas.setPointerCapture(e.pointerId)
  });
  canvas.addEventListener('pointermove',e=>{
   if(!p.drag||!e.isPrimary)return;
   const dx=e.clientX-p.drag.x,dy=e.clientY-p.drag.y;
   if(!p.blockClick&&hypot(dx,dy)<4)return;
   p.blockClick=true;
   const box=canvas.getBoundingClientRect(),v=views.get(canvas);
   p.center={x:max(west,min(east,p.drag.center.x-dx*v.w/box.width/v.k)),
    z:max(north,min(south,p.drag.center.z-dy*v.h/box.height/v.k))};
   if(!p.frame)p.frame=requestAnimationFrame(()=>{p.frame=0;p.render();if(p.drag)canvas.style.cursor='grabbing'})
  });
  const end=()=>{p.drag=null;canvas.style.cursor=p.zoom>1?'grab':'pointer'};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  canvas.addEventListener('click',e=>{
   if(p.blockClick){e.preventDefault();e.stopImmediatePropagation();p.blockClick=false}
  },true)
 }
 if(!p.center||p.selected!==selected||zoom===1)p.center=focus;
 p.render=render;p.selected=selected;p.zoom=zoom;return p.center
}
export function recenterPlayerMap(canvas,s){const p=panes.get(canvas);if(p&&Number.isFinite(s.x)&&Number.isFinite(s.z))p.center={x:s.x,z:s.z}}
function arrow(c,x,y,a,r){
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();c.moveTo(0,-r*1.4);c.lineTo(r,r);c.lineTo(0,r*.6);c.lineTo(-r,r);c.closePath();
 c.shadowColor='#091c1e';c.shadowBlur=r/3;c.fillStyle='#269dfa';c.fill();
 c.strokeStyle='#fff';c.lineWidth=r*.23;c.lineJoin='round';c.stroke();c.restore()
}

export function drawMap(canvas,s,stamps,target,big=false,selected=null,zoom=1,lang=0,route=null){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 zoom=big?min(12,max(1,zoom)):1;
 const anchor=big&&selected?(route?selected:pinCenter(selected)):s;
 const focus=big&&!route?panView(canvas,selected,zoom,anchor,()=>drawMap(canvas,s,stamps,target,big,selected,zoom,lang,route)):anchor;
 const x=big&&zoom===1?(west+east)/2:focus.x,y=big&&zoom===1?(north+south)/2:focus.z;
 const k=big?min(w/(east-west),h/(south-north))*zoom:w/(target?141:174);
 const X=a=>w/2+(a-x)*k,Y=b=>h/2+(b-y)*k,unit=big?w/1500:w/320;
 const v={w,h,x,y,k,X,Y,unit,big,zoom};
 const pins=[];
 for(const p of route||[...mapPlaces,...cityStops]){
  const anchor=route?p:pinCenter(p);
  const [mx,mz]=big||route?[anchor.x,anchor.z]:arrivalPoint(p);
  const px=X(mx),py=Y(mz);
  const active=big?p===selected:p.id===target?.id;
  const r=big?max(17*unit,min((29+min(5,(zoom-1)*6))*unit,(route?p.spacing:spacing[p.i]??100)*k*.45))+(active?4*unit:0):(active?14:8)*unit;
  if(px<-r||px>w+r||py<-r||py>h+r||(!big&&hypot(px-w/2,py-h/2)+r>148*unit))continue;
  pins.push({p,x:px,y:py,active,r})
 }
 // A leader separates adjacent doors at overview scale. Preserve the
 // real hit point in addition to the new label anchor.
 if(big){
  const placed=[];
  for(const pin of [...pins].sort((a,b)=>b.active-a.active||b.r-a.r)){
   const {x,y,r}=pin;
   pin.anchor=[x,y];
   const overlaps=(a,b)=>placed.some(other=>hypot(a-other.x,b-other.y)<r+other.r+5*unit);
   if(overlaps(x,y)){
    search:for(let m=5;m<85;m+=4)for(let i=0;i<16;i++){
     const a=x+Math.cos(i*PI/8)*m*unit,b=y+Math.sin(i*PI/8)*m*unit;
     if(!overlaps(a,b)&&a>r&&a<w-r&&b>r&&b<h-r){pin.x=a;pin.y=b;break search}
    }
   }
   placed.push(pin)
  }
 }
 views.set(canvas,{...v,pins,route});
 c.save();
 if(!big){
  clipMini(c,w,h);
  const button=canvas.parentElement;
  if(button?.id==='minimap'){
   const distance=Number.isFinite(target?.meters)&&!target.distanceInHud?Math.round(target.meters)+' m':'';
   if(button.dataset.distance!==distance)button.dataset.distance=distance
  }
 }
 drawTerrain(c,canvas,v);
 if(big&&canvas.satellite)drawAerial(canvas,c,X,Y);
 const px=X(s.x),py=Y(s.z);
 if(target||big){
  c.fillStyle=big?'#0e27322c':'#0e27321c';c.fillRect(0,0,w,h)
 }
 // Highlight all parts of a selected complex, including both Sarratt
 // and Rand. Draw above the cached map, so selection never sticks to it.
 if(big&&selected&&!route){
  const owner=footprintOwner(selected);
  c.save();c.translate(X(0),Y(0));c.scale(k,k);
  c.lineWidth=3.8*unit/k;c.lineJoin='round';c.fillStyle='#ffbf36ab';c.strokeStyle='#ffedab';
  for(const shape of getBackground().outlines)if(shape.place===owner||selected.survey&&publicExterior(shape.b)===selected){
   c.fill(shape.path,'evenodd');c.stroke(shape.path)
  }
  c.restore()
 }
 if(big&&selected?.survey){
  const cx=X(selected.x),cy=Y(selected.z);circle(c,cx,cy,9*unit,'#ffca67','#343d36',2*unit);
 }
 const pathDots=target?breadcrumb(c,v,s,target):[];
 if(big){
  const user={x:px,y:py,r:25*unit,user:true};
  // Reserve space for the actual scanner on the magnified building plan.
  // An outdoor viewpoint has no entrance to indicate.
  const dots=[...pins,...(route?[]:[user]),...pathDots];
  let entry=null;
  if(zoom>1&&selected&&!selected.outside&&!route){
   const [east,south]=arrivalPoint(selected),x=X(east),y=Y(south),r=13*unit;
   if(x>r&&y>r&&x<w-r&&y<h-r&&!dots.some(p=>hypot(p.x-x,p.y-y)<p.r+r+4*unit)){
    entry={x,y,r};dots.push(entry);
    circle(c,x,y,r,'#cf6440','#fff4d7',4*unit);
    circle(c,x,y,r*.38,cream)
   }
  }
  labels(c,v,dots,lang,route,target);
  mapKey(canvas,lang,target,zoom,entry);
  for(const pin of pins){
   const [ax,ay]=pin.anchor;
   if(hypot(ax-pin.x,ay-pin.y)<=pin.r)continue;
   c.beginPath();c.moveTo(ax,ay);c.lineTo(pin.x,pin.y);
   c.strokeStyle=ink;c.lineWidth=8*unit;c.stroke();c.strokeStyle=cream;c.lineWidth=4*unit;c.stroke();
   circle(c,ax,ay,6*unit,cream,ink,2*unit)
  }
 }
 c.textAlign='center';c.textBaseline='middle';
 pins.sort((a,b)=>a.active-b.active);
 for(const pin of pins){
  const {x,y,p,r,active}=pin,done=stamps.has(p.id);
  if(!big&&target&&pathDots.some(p=>hypot(x-p.x,y-p.y)<p.r+r))continue;
  if(active)circle(c,x,y,r+7*unit,'#ffcf6c55',gold,2*unit);
  circle(c,x,y,r,active?gold:done?'#82ecce':ink,active?'#fff':done?'#123833':cream,(active?4:2.8)*unit);
  if(big){
   c.font='700 '+min(r*1.1,34*unit)+'px Inter, sans-serif';
   c.fillStyle=active||done?ink:'#fff';c.fillText(p.i+1,x,y+unit)
  }
 }
 // The player is always the topmost marker, including over a building
 // pin or outside a zoomed/panned map. Never replace it with a tiny arc.
 let size=route?0:big?22*unit:19*unit;
 const player=big?mapPlayerPoint(px,py,w,h,Math.max(14*unit,size*1.8)):{x:px,y:py,offscreen:false};
 // Show parked vehicles one at a time when icons would overlap.
 if(s.rentalsEnabled&&!route&&(!big||zoom>=3)){
  const drawn=[];
  for(const vehicle of fleet){
   if(vehicle.taken)continue;
   const sx=X(vehicle.x),sy=Y(vehicle.z),r=(big?16:13)*unit;
   if(!big&&hypot(sx-px,sy-py)+r>148*unit)continue;
   if(sx<0||sy<0||sx>w||sy>h||pathDots.some(p=>hypot(p.x-sx,p.y-sy)<p.r+r+7*unit)||hypot(sx-px,sy-py)<size+r*.8||pins.some(pin=>hypot(sx-pin.x,sy-pin.y)<pin.r+r*.7)||drawn.some(([x,y])=>hypot(sx-x,sy-y)<r*2))continue;
   drawn.push([sx,sy]);
   const scooter=vehicle.kind==='scooter';
   circle(c,sx,sy,r,scooter?'#8b401d':'#0e533c',scooter?'#ffb881':'#d3fa9a',2*unit);
   c.save();c.translate(sx,sy);c.scale(r,r);
   c.lineWidth=.105;c.strokeStyle='#efffd9';c.lineJoin='round';
   for(const dx of [-.45,.45]){c.beginPath();c.arc(dx,scooter?.35:.2,scooter?.17:.31,0,2*PI);c.stroke()}
   c.beginPath();
   if(scooter){
    c.moveTo(-.45,.35);c.lineTo(.17,.35);c.lineTo(.36,-.08);c.moveTo(.45,.35);c.lineTo(.27,-.47);c.lineTo(-.04,-.47)
   }else{
    c.moveTo(-.45,.2);c.lineTo(-.16,-.27);c.lineTo(.3,-.27);
    c.lineTo(.45,.2);c.moveTo(.29,-.27);c.lineTo(.22,-.48);c.lineTo(.45,-.49);
    c.moveTo(.29,-.27);c.lineTo(0,.2);c.lineTo(-.45,.2);c.moveTo(0,.2);
    c.lineTo(-.21,-.42);c.lineTo(-.41,-.42)
   }
   c.stroke();c.restore()
  }
 }
 if(size&&player){
  c.save();circle(c,player.x,player.y,size*1.38,'#102a46ef','#bce8ff',2.5*unit);
  arrow(c,player.x,player.y,player.offscreen?player.bearing:s.yaw,size*.83);
  if(big&&player.offscreen){c.font='700 '+26*unit+'px Inter, sans-serif';c.textAlign='center';c.textBaseline='bottom';c.fillStyle='#fff';c.strokeStyle='#102a46';c.lineWidth=5*unit;const py=player.y>h-52*unit?player.y-size*1.7:player.y+size*2.1;c.strokeText(lang===1?'Kamu':lang===2?'Tú':'You',player.x,py);c.fillText(lang===1?'Kamu':lang===2?'Tú':'You',player.x,py)}
  c.restore()
 }
 if(big)compass(c,v);else miniRim(c,w,h);
 c.restore()
}

export function pickMap(event){
 const canvas=event.currentTarget,v=views.get(canvas);
 if(!v)return null;
 const r=canvas.getBoundingClientRect();
 if(!r.width||!r.height)return null;
 const x=(event.clientX-r.left)*v.w/r.width,y=(event.clientY-r.top)*v.h/r.height;
 let best=Infinity,hit=null;
 for(const pin of v.pins){
  const d=min(hypot(pin.x-x,pin.y-y),pin.anchor?hypot(pin.anchor[0]-x,pin.anchor[1]-y):Infinity);
  if(d<best&&d<=max(pin.r+9*v.unit,12*v.w/r.width)){best=d;hit=pin.p}
 }
 if(hit||!v.big||v.route)return hit;
 const wx=v.x+(x-v.w/2)/v.k,wz=v.y+(y-v.h/2)/v.k;
 const c=canvas.getContext('2d');
 for(const shape of getBackground().outlines){
  const {path,x0,x1,z0,z1}=shape,place=shape.place||publicExterior(shape.b);
  if(!place||wx<x0||wx>x1||wz<z0||wz>z1)continue;
  if(c.isPointInPath(path,wx,wz,'evenodd'))return place
 }
 return null
}
