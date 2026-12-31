import {cityMesh} from './cityRenderer.js';
import {streets,dock,furniture,cityRoutes} from './cityRoute.js';
const {sin,cos,hypot,atan2}=Math;
const purple='#693e89', plum='#3a2d48', lime='#c2da68', metal='#86979a', glass='#668995';
function artwork(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return c
}
const labels=new Map();
function label(text,bg=plum,fg='#fff9e7',sub=''){
 const key=[text,bg,fg,sub].join('|');
 if(!labels.has(key))labels.set(key,artwork(640,128,(g,w,h)=>{
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';
  g.font='bold '+(sub?51:68)+'px Arial';g.fillText(text,w/2,sub?51:65,w-28);
  if(sub){g.fillStyle='#d3e6ce';g.font='bold 29px Arial';g.fillText(sub,w/2,100,w-32)}
 }));
 return labels.get(key)
}
const masonry=['#a15f4a','#bd9877','#d7c5a6','#586c79','#b3bac0','#876e65'];
function facade(index,tall){
 return artwork(280,352,(g,w,h)=>{
  const base=masonry[index];g.fillStyle=base;g.fillRect(0,0,w,h);
  const rows=tall?11:4,cols=tall?6:4,story=h/(rows+.6),cell=w/cols;
  if(!tall){g.strokeStyle='#ffffff22';g.lineWidth=1;for(let y=0;y<h;y+=5){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}}
  for(let j=0;j<rows;j++){
   g.fillStyle=tall?'#385262':'#6e6259';g.fillRect(0,j*story+3,w,2);
   for(let i=0;i<cols;i++){
    const left=i*cell+(tall?3:9),top=j*story+8,ww=cell-2*(tall?3:9),hh=story-(tall?9:23);
    g.fillStyle='#ddd3be';g.fillRect(left-2,top-2,ww+4,hh+5);
    const wash=g.createLinearGradient(0,top,0,top+hh);wash.addColorStop(0,(i+j)%7===0?'#bcc4bb':'#9ebdc3');wash.addColorStop(.6,'#698d9a');wash.addColorStop(1,'#3e555e');
    g.fillStyle=wash;g.fillRect(left,top,ww,hh);g.fillStyle='#596367';g.fillRect(left+ww*.49,top,2,hh);g.fillRect(left,top+hh*.43,ww,2)
   }
  }
  g.fillStyle='#4b4b49';g.fillRect(0,0,w,4);g.fillRect(0,h-7,w,7)
 })
}
function signboard(f,x,y,z,w,h,text,bg,fg,sub){
 f.box(x,y-h*.5-.035,z,w+.1,h+.07,.13,'#34484d');
 const art=label(text,bg,fg,sub);f.sign(x,y,z+.071,w,h,art);f.sign(x,y,z-.071,w,h,art,true)
}
function pavement(f,x,y,z,w,d,color){f.face([[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]],color)}
function street(ground,city,line){
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[u,v]=line[i],len=hypot(u-a,v-b),yaw=atan2(u-a,b-v),f=ground.frame(a,b,yaw),side=city.frame(a,b,yaw);
  for(let d=0;d<len;d+=12){
   const span=Math.min(len-d,12),z=-(d+span/2);
   pavement(f,0,.009,z,15.6,span+.08,'#555d64');
   for(const dir of [-1,1]){
    pavement(f,dir*9.7,.045,z,3.65,span+.08,'#c8c2af');
    pavement(f,dir*7.77,.054,z,.18,span,'#ece2cb');
    pavement(f,dir*.14,.055,z,.10,span,'#d7b663');
    if(span>5)pavement(f,dir*3.65,.056,z,.12,3.5,'#e7e2d6')
   }
  }
  if(len>45){for(const end of [-7,-len+6])for(let x=-6.5;x<=7;x+=1.55)pavement(f,x,.064,end,.79,2.3,'#e3e1d2')}
  for(let d=14;d<len-8;d+=46){
   const dir=(Math.floor(d/46)%2)?-1:1;
   side.box(dir*8.9,0,-d,.14,5.6,.14,metal);side.box(dir*7.95,5.45,-d,2,.14,.12,metal);side.box(dir*7,5.38,-d,.52,.12,.37,'#e2d8b5')
  }
 }
}
function distanceToSegment(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return hypot(x-a[0]-dx*k,z-a[1]-dz*k)
}
function cityBlocks(city){
 const mats=masonry.map((_,i)=>[facade(i,false),facade(i,true)]),placed=[];
 const all=streets.flatMap(line=>line.slice(1).map((p,i)=>[line[i],p]));
 let seed=17;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const names=['COFFEE HOUSE','RECORDS','BAKERY','BOOKSHOP','MARKET','MUSIC HALL'];
 for(const [a,b] of all){
  const len=hypot(b[0]-a[0],b[1]-a[1]),yaw=atan2(b[0]-a[0],a[1]-b[1]);
  for(let d=12;d<len+1;d+=16+random()*5)for(const s of [-1,1]){
   const w=11+random()*6,depth=12+random()*7,margin=11.8+depth/2;
   const x=a[0]+sin(yaw)*d+s*cos(yaw)*margin,z=a[1]-cos(yaw)*d+s*sin(yaw)*margin;
   if(hypot(x-dock.x,z-dock.z)<57||placed.some(p=>hypot(p.x-x,p.z-z)<(p.w+w)*.47)||all.some(([a,b])=>distanceToSegment(x,z,a,b)<12+depth*.46))continue;
   placed.push({x,z,w});const f=city.frame(x,z,yaw+(s<0?-1:1)*Math.PI/2),index=Math.floor(random()*mats.length);
   const tall=z<-385&&random()>.32,h=tall?24+random()*42:7+random()*10;
   f.box(0,0,0,w,h,depth,masonry[index],mats[index][+tall]);f.box(0,h,0,w+.32,.38,depth+.32,'#c0b8a7');f.box(-w*.16,h+.38,0,w*.36,1.3,depth*.35,'#8a9493');
   if(!tall){const c=['#326258','#966338','#733b41'][index%3];f.box(0,2.65,depth/2+.32,w*.79,.34,.9,c);f.sign(0,3.52,depth/2+.015,w*.73,.89,label(names[index],c))}
  }
 }
 // The towers beyond the street frontage establish the downtown horizon.
 for(let i=0;i<38;i++){
  const a=random()*Math.PI*2,r=95+random()*105,x=673+cos(a)*r,z=-558+sin(a)*r;
  if(all.some(([p,q])=>distanceToSegment(x,z,p,q)<37)||hypot(x-dock.x,z-dock.z)<74||placed.some(p=>hypot(p.x-x,p.z-z)<29))continue;
  const f=city.frame(x,z,.48),w=13+random()*12,h=32+random()*55;
  f.box(0,0,0,w,h,w*.84,'#9ba6ab',mats[i%6][1]);f.box(0,h,0,w*.64,h*.16,w*.64,'#95a5ac',mats[i%6][1])
 }
}
function terminal(city,ground){
 const f=city.frame(dock.x,dock.z,dock.yaw),g=ground.frame(dock.x,dock.z,dock.yaw);
 for(let z=-30;z<30;z+=6){
  pavement(g,10.6,.06,z+3,36,6,'#57606a');f.box(10.65,0,z+3,17.8,.23,6,'#c6c6bc');
  pavement(f,2.06,.235,z+3,.58,6,'#e5c35e');
  for(let j=0;j<6;j++)pavement(f,2.06,.24,z+j+.5,.49,.10,'#c9a74d');
  f.box(9.5,4.65,z+3,30,.26,6,'#b8c4c2');f.box(9.5,4.47,z,30,.19,.19,'#698084');
  f.box(10.5,4.43,z+3,.22,.065,3.85,'#fff5cd');
  f.box(19.52,.24,z+3,.25,3.85,5.96,'#657d83');f.box(19.36,1.05,z+3,.08,2.45,5.62,'#9ebbc0');
  f.box(19.29,1.1,z+3,.05,2.42,.11,'#dee1d3')
 }
 const wallBoards=[[-17,'Customer Care','TICKETS   /   INFORMATION',purple],[-6,'WeGo Central','ELIZABETH DUFF TRANSIT CENTER',plum],[6,'3   West End','BOARD AT THE PURPLE ROUTE SIGN',purple],[18,'Nashville','WEGO PUBLIC TRANSIT',plum]];
 for(const [z,title,detail,color] of wallBoards){
  const [x,,wz]=f.point(19.24,0,z),wall=city.frame(x,wz,dock.yaw+Math.PI/2);
  wall.box(0,.92,0,4.4,2.13,.12,'#e7e4d1');wall.sign(0,1.98,.07,4.12,1.87,label(title,color,'#fff8df',detail))
 }
 for(const q of furniture){
  const {x,z,w,d}=q;
  if(q.type==='column'){f.box(x,.23,z,w,4.45,d,'#87979a');f.box(x,.24,z,w+.12,.52,d+.12,'#626d71')}
  if(q.type==='bench'){
   f.box(x,.62,z,w,.13,d,'#96775e');f.box(x+w*.4,.72,z,.14,.55,d,'#8b6a52');
   for(const v of [-1,1])f.box(x,.23,z+v*d*.34,.52,.41,.14,'#59666b')
  }
  if(q.type==='counter'){
   f.box(x,.23,z,w,1.11,d,'#776484');f.box(x,1.34,z,w+.15,.13,d+.15,'#d6d5c6');
   f.box(x,0,z-2,w+2,3.76,.22,'#436268');signboard(f,x,2.88,z-1.77,w+.9,.63,'INFORMATION',purple,'#ffffff','TICKETS  /  CUSTOMER CARE')
  }
  if(q.type==='kiosk'){f.box(x,.23,z,w,2.3,d,purple);f.sign(x,1.67,z+d/2+.02,.84,.9,label('Tickets','#29494e','#def8d6','QUICKTICKET'))}
 }
 signboard(f,9.1,3.73,-12,9.7,1.15,'WeGo Central',purple,'#ffffff','ELIZABETH DUFF TRANSIT CENTER');
 signboard(f,9.7,3.48,12,7,.77,'Waiting area',plum,'#e1edc9','INFORMATION  ↑');
 signboard(f,3.65,2.82,-3.4,2.3,.98,'3   WEST END',purple,lime,'VANDERBILT');
 f.box(3.65,.24,-3.4,.09,2.45,.08,metal);
 for(const z of [-20,17]){f.box(16.95,.23,z,1.15,.62,1.15,'#b6aba0');f.box(16.95,.85,z,1.23,1.07,1.16,'#71855c')}
 for(const z of [-24,21]){
  const pos=f.point(-4.7,0,z);parkedBus(city.frame(pos[0],pos[2],dock.yaw))
 }
}
function parkedBus(f){
 f.box(0,.42,0,2.45,1.12,8.4,purple);f.box(0,1.54,0,2.43,1.1,8.32,'#334c54');f.box(0,2.65,0,2.51,.33,8.45,'#dbdcca');
 f.box(0,.55,-4.22,2.44,.36,.12,lime);
 for(const s of [-1,1])for(const z of [-3,-1.9,-.7,.5,1.7,2.9])f.box(s*1.225,1.51,z,.05,1.2,.095,purple);
 for(const s of [-1,1])for(const z of [-2.8,2.6]){f.box(s*1.12,.04,z,.28,.77,.76,'#273037');f.box(s*1.24,.21,z,.1,.4,.42,'#98a1a1')}
 f.sign(0,2.57,-4.24,2.01,.40,label('3   WEST END','#24252d','#ffdc74'),true);
 f.sign(0,2.18,4.19,1.28,.36,label('WeGo','#23343c','#e5e5ce'))
}
function cabin(f){
 const navy='#384956',trim='#b4bbb5',rail='#dbb458';
 f.box(0,.37,0,2.45,.13,8.6,'#505e64');f.box(0,2.86,0,2.5,.14,8.6,'#d8d9cb');
 for(const side of [-1,1]){
  f.box(side*1.2,.5,0,.10,.75,8.5,navy);f.box(side*1.2,2.55,0,.12,.31,8.5,'#c1c9c3');
  f.box(side*.64,2.7,0,.047,.05,7.8,rail);
  for(const z of [-4.1,-2.25,-.5,1.25,3.15]){f.box(side*1.17,1.18,z,.11,1.4,.10,navy);f.box(side*.65,2.72,z,.035,.15,.04,rail)}
  for(const z of [-.55,.62,1.8,3]){
   f.box(side*.76,.52,z,.2,.4,.25,navy);f.box(side*.76,.90,z,.68,.11,.59,'#69798f');f.box(side*.76,.99,z+.28,.66,.67,.1,'#52607b');f.box(side*.76,1.64,z+.28,.7,.045,.09,trim)
  }
 }
 f.box(0,2.48,-4.1,2.42,.34,.15,navy);f.box(0,.51,-4.03,2.36,.66,.37,'#425463');
 f.box(-.57,1.07,-3.62,1.1,.19,.61,'#25333c');f.box(.38,.48,-2.76,.36,.96,.42,'#434f55');f.box(.38,1.44,-2.76,.39,.14,.45,'#3e364d');
 f.box(-.71,.56,-3.10,.5,.51,.46,'#354751');f.box(-.69,1.04,-3.1,.48,.48,.31,'#384e69');f.box(-.69,1.52,-3.15,.24,.29,.24,'#ac805f');f.box(-.69,1.77,-3.14,.25,.09,.24,'#473e38');
 f.box(.9,.48,-2.64,.05,2.22,.05,rail);f.box(-1.08,1.20,-4.08,.12,1.35,.14,navy);
 f.sign(0,2.64,-4.00,1.42,.17,label('3   WEST END','#24343a','#f7d575'));
}
export function buildCityScenery(){
 const ground=cityMesh(),city=cityMesh(),bus=cityMesh(),inside=cityMesh(),terrain=cityMesh();
 const g=terrain.frame();pavement(g,330,-.05,-360,2600,2500,'#9aab91');
 streets.forEach(line=>street(ground,city,line));cityBlocks(city);terminal(city,ground);parkedBus(bus.frame());cabin(inside.frame());
 const start=cityRoutes.out.sample(0),gate=city.frame(start.x,start.z,start.yaw);
 signboard(gate,8.25,2,-4,2.6,.82,'WeGo  3',purple,'#fff9e7','WEST END  /  21ST AVE');gate.box(8.25,0,-4,.14,1.8,.12,metal);
 return {terrain,ground,city,bus,cabin:inside}
}
