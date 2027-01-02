import {bankHeight} from './terrain.js';
import {simulateTraffic,phaseAt} from './traffic.js';
import {cityStops} from './cityBus.js';
import {signalClock,signalPixels,crossingPoles,headPoint,westEndHeads} from './pedestrianLights.js';
import {bridgeXY,angle} from './peabodyFrame.js';
const colors=['#ede9e4','#a53840','#466997','#535867','#8d9dab','#286571','#e7aa33','#445244','#303039','#d2d7e1','#4d8b9e','#c57943','#904031'];
const dark='#19242a',glass='#344e62',chrome='#c4ced7';
export function liteTraffic(){
 const model=simulateTraffic(true),decor=[];
 for(const car of [...model.parked,...model.cars]){
  car.size=2.6;car.auto=true;car.top=1.65;
  if(car.occupied!==false)decor.push(car);
 }
 for(const [us,vs,yaw] of [[[1.59,5.45],[-22.18],0],[[-5.97,-2.3],[-5],Math.PI],[[-9.27],[-16.44,-12.95],Math.PI/2]])
  for(const u of us)for(const v of vs){
   const [x,z]=bridgeXY(u+.231*Math.sin(yaw),v+.231*Math.cos(yaw));
   decor.push({auto:true,x,z,size:1,top:6.45,trafficLight:yaw===Math.PI/2,a:yaw-angle})
  }
 for(const p of cityStops)decor.push({...p,auto:true,citySign:true,size:1,top:3});
 for(const p of westEndHeads)decor.push({...p,auto:true,trafficLight:false,size:1,top:6.5});
 for(const p of crossingPoles)decor.push({...p,auto:true,pedSignal:true,size:1,top:3.1});
 return {tick:model.tick,collect(enqueue){for(const obj of decor)enqueue(obj)}}
}
export function drawTraffic(o,X,Y,Z,polygon,time,dist,project,g){
 if(o.citySign){
  const foot=project(o.x,0,o.z),top=project(o.x,2.95,o.z);if(!foot||!top)return;
  const h=foot.y-top.y,w=h*.40;if(h<=0)return;
  g.fillStyle='#778387';g.fillRect(top.x-w*.035,top.y,w*.07,h);
  g.fillStyle='#693f90';g.fillRect(top.x-w/2,top.y,w,h*.25);g.fillStyle='#fff';g.textAlign='center';g.font='bold '+Math.max(2,h*.1)+'px sans-serif';g.fillText('WeGo 3',top.x,top.y+h*.16,w*.92);return
 }
 if(o.pedSignal){
  const face=(o.side?Z-o.z:X-o.x)>0?1:-1;
  const rect=(l,r,b,t,d,color)=>polygon([[l,b],[r,b],[r,t],[l,t]].map(([u,y])=>headPoint(o,u,y,d*face)),color);
  rect(-.075,.075,0,2.72,0,'#485052');rect(-.52,.52,2.42,3.07,.10,'#172126');
  const {walk,seconds}=signalClock(time,o.side&&!o.west);
  signalPixels(walk,seconds,(i,j)=>{const x=(i-7)*.059*(o.side?1:-1)*face,y=2.93-j*.059;rect(x-.027,x+.027,y-.027,y+.027,.113,walk?'#ffffff':'#ff413b')});
  return
 }
 if(o.trafficLight!==undefined){
  const m=Math.cos(o.a),n=Math.sin(o.a);
  if((X-o.x)*n+(Z-o.z)*m<0)return;
  const lamp=(i,y)=>[o.x+m*i,y,o.z-n*i];
  if(o.west){
   polygon([lamp(-.07,0),lamp(.07,0),lamp(.07,5.25),lamp(-.07,5.25)],'#525e63');
   polygon([lamp(-.27,5.16),lamp(.27,5.16),lamp(.27,6.5),lamp(-.27,6.5)],'#161c20')
  }
  const l=phaseAt(time,o.trafficLight);
  for(let i=0;i<3;i++){
   const y=6.24-i*.42;
   polygon([lamp(-.138,y-.14),lamp(.138,y-.14),lamp(.138,y+.14),lamp(-.138,y+.14)],['red','yellow','green'][i]===l?['#ff3722','#ffc236','#23ff8e'][i]:dark)
  }
  return
 }
 const {x,z,kind}=o,angle=o.avoidAngle||0;
 const vx=o.vx*Math.cos(angle)-o.vz*Math.sin(angle),vz=o.vz*Math.cos(angle)+o.vx*Math.sin(angle),body=colors[o.color];
 const ground=bankHeight(x,z);
 const p=(i,y,j)=>[x-vz*i+vx*j,ground+y,z+vx*i+vz*j];
 const side=(X-x)*(-vz)+(Z-z)*vx>0?1:-1,dir=(X-x)*vx+(Z-z)*vz>0?1:-1;
 const H=kind===1?1.73:kind===2?1.55:1.46,z1=kind===2?2.045:2.25,y1=kind===1?1.07:.934;
 const lo=kind===1?-1.78:-1.56,hi=1.38,ft=kind===1?.92:.67,bk=kind===1?-1.58:-.97;
 const panel=(x0,y0,x1,y2,len,c)=>polygon([p(x0,y0,len),p(x1,y0,len),p(x1,y2,len),p(x0,y2,len)],c);
 polygon([p(-1,.023,-z1),p(1,.023,-z1),p(1,.023,z1),p(-1,.023,z1)],'#2426259c');
 polygon([p(side*.93,.3,-z1),p(side*.93,.3,z1),p(side*.93,y1,z1),p(side*.93,y1,-z1)],body);
 panel(-.93,.3,.93,y1,z1*dir,body);
 if(dist<68){
  for(const i of [-1,1]){
   const j=i*(z1-.74);
   for(const [r,c] of [[.33,dark],[.18,chrome],[.126,'#3d4448']]){
    if(dist>34&&r<.16)continue;
    polygon(Array.from({length:10},(_,k)=>p(side,.34+Math.sin(k*.62832)*r,j+Math.cos(k*.62832)*r)),c)
   }
   panel(i*.47,y1-.23,i*.85,y1-.074,z1*dir,o.blinkOn&&o.blinkSide===i?'#ffb329':dir>0?'#fff7ca':o.brake?'#ff3527':'#cc3433')
  }
  panel(-.2,.44,.2,.59,z1*dir,'#e5ebe8')
 }
 if(Y>ground+y1)polygon([p(-.93,y1,-z1),p(.93,y1,-z1),p(.93,y1,z1),p(-.93,y1,z1)],body);
 const start=dir===1?hi:lo,end=dir===1?ft:bk;
 polygon([p(-.86,y1,start),p(.86,y1,start),p(.805,H,end),p(-.805,H,end)],'#43607a');
 polygon([p(side*.86,y1,lo),p(side*.86,y1,hi),p(side*.805,H,ft),p(side*.805,H,bk)],glass);
 if(dist<62)polygon([p(side*.86,y1,0),p(side*.86,y1,-.1),p(side*.805,H,-.1),p(side*.805,H,0)],dark);
 if(Y>ground+H)polygon([p(-.82,H,bk),p(.82,H,bk),p(.82,H,ft),p(-.82,H,ft)],body);
 if(o.openDoor?.angle>0&&side===o.openDoor.side){
  const a=o.openDoor.angle;
  const edge=(d,h)=>p(side*(.955+d*Math.sin(a)),h,.9-d*Math.cos(a));
  const pane=(h,k,color)=>polygon([edge(0,h),edge(1,h),edge(1,k),edge(0,k)],color);
  pane(.31,y1,body);pane(y1,H,glass);pane(y1-.05,y1,chrome)
 }
}

