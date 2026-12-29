// Study area of the Edgehill intersection and the Alumni forecourt.
// Place props in the same coordinate systems as the walkway and the building.
import {bridgeXY} from './bridge.js';
import {lawnTrees,recPlanting} from './grounds21.js';
import {axis,curbs} from './pavements.js';
import {byId,localToWorld,toLocal} from './geography.js';
const {abs,PI,atan2,hypot}=Math;
// Both renderers reserve the verges before distributing other lights.
// The first three bridge lamps follow a single line parallel to the deck.
export const approachLamps=[
 ...[-1,1].map(s=>localToWorld(byId.alumni,s*7.75,16.28)),
 ...[[17.5,-3.35],[34.5,-3.35],[61.63,-3.35],[58.25,8.25],[-11.79,31.89]].map(([u,v])=>bridgeXY(u,v))
];
export function plannedGarden(x,z){
 if(x>332&&x<456&&z>12&&z<110)return true;
 // Preserve views from the two mapped sidewalks to their school markers.
 if((x>465&&x<530&&z>25&&z<58)||(x>416&&x<434&&z>115&&z<157))return true;
 if(x<4||x>114||z< -431||z> -330)return false;
 const [u,v]=toLocal(byId.alumni,x,z);return abs(u)<32&&v>=-22&&v<40;
}
const grove=[
 [-13.45,12,14],[-14.77,26.7,17],[-14.31,44.8,12],[-13.49,55,15],[-19.6,-6.2,12],
 [19.6,7.85,15.2],[23.6,17.1,16.5],[18.4,30,13.1],[15.9,39,16.6],[32.9,9,15.6],[44.8,6.1,13.4],[62,2,14.3],
 [15.6,-33.8,8],[15.3,-38,9],[26.6,-22.2,7.6],[29.7,-22.2,6.5],[33.5,-22.1,7.7],[43,-23.15,12],[55,-23,9],[64,-23.3,13]
];
const lawn=[[.1,-19,7.2],[-13.65,16.54,7.46],[13.55,17.02,7.21],[-25,24,17.6],[21.8,21.6,17.8],[16.7,32.44,12.46],[-13.6,31,14.5],[-22.3,-19.4,12.8],[25.9,-15.7,10]];
export function plantGardens(tree,bush){
 const A=(x,z)=>localToWorld(byId.alumni,x,z);
 for(const [u,v,h] of grove)tree(...bridgeXY(u,v),h);
 // Flanking shade trees and two short clipped hedges sit clear of USN's
 // historic stair; frame the portico from the opposite Edgehill sidewalk.
 for(const k of [-1,1]){
  tree(...bridgeXY(122.57+k*15.68,-26.5),13.5+k*1.43);
  for(let j=0;j<7;j++)bush(...bridgeXY(122.57+k*(5.7+j*.91),-30.44),.67+.09*Math.sin(j*2.2));
  for(let j=0;j<5;j++)bush(...bridgeXY(62.27,83.73+k*(15.9+j*1.1)),.82+.13*Math.cos(j));
 }
 for(const pt of lawnTrees)tree(...pt);
 recPlanting(tree,bush);
 for(const [x,z,h] of lawn)tree(...A(x,z),h);
 // The landing is wider than the stone retaining wall. Keep shrubs
 // beyond the return steps, inside the two grass islands off the sidewalk.
 for(const s of [-1,1]){
  for(let j=0;j<8;j++)bush(...A(s*(8.84+.89*j),16.45+.09*Math.sin(j)),.92+.15*Math.cos(j*2.4));
  for(let j=0;j<5;j++)bush(...A(s*(10.22+1.06*j),17.29),.65);
 }
 for(const [u,v,n,step] of [[11.6,5,20,1.34],[-11.5,5.2,18,1.21],[60,8.8,13,1.2]]){
  for(let k=0;k<n;k++)bush(...bridgeXY(u+.26*Math.cos(k*1.6),v+step*k),1.54+.42*Math.sin(k*2.35));
 }
}
export function streetFurniture(parent,T,{box,post,node,group,canvas,lamp,bench}){
 const g=group(parent,...bridgeXY(0),axis);
 const dark='#353839',metal='#696f70',ash='#d3caba';
 const marker=(u,v,y,w,h,d,color)=>box(g,color,u,y,v,w,h,d);
 const link=([x,z],[u,v],y,width,h,col)=>{
  const len=hypot(u-x,v-z);
  const rail=marker((x+u)/2,(z+v)/2,y,len+.023,h,width,col);rail.rotation.y=-atan2(v-z,u-x);return rail
 };
 for(let i=0;i<curbs.length;i++){
  const curb=curbs[i];
  for(let j=1;j<curb.length;j++){
   const a=curb[j-1],b=curb[j],red=i===1&&j<=3;
   link(a,b,.047,.206,.115,red?'#a34139':'#b4aa9d');
   link(a,b,.106,.187,.023,red?'#b55144':'#dad1bf')
  }
 }
 for(const [u,v] of [[-7.59,3.1],[7.09,8.8],[-7.8,-30.15],[10.57,-33]]){
  marker(u,v,.019,.48,.034,.82,dark);
  for(let i=-4;i<=4;i++)marker(u,v+i*.083,.036,.46,.016,.035,metal);
 }
 // Retaining wall on the east side of the sidewalk south of the span.
 for(let j=0;j<9;j++){
  const v=5.48+j*3.67,top=1.14-.051*j,x=10.73-.039*j;
  marker(x,v,top*.5,.52,top,3.68,'#948878');
  for(let k=0;k<5;k++){
   const col=['#998d7c','#b2a891','#a79983','#aa9c86'][(j*3+k)%4];
   marker(x-.256,v,(k+.48)*top/5,.065,.185*top,3.62,col)
  }
  marker(x,v,top+.065,.65,.13,3.7,ash)
 }
 // Black mast arm, louvers, green blades and pedestrian signals.
 const street=new Map();
 function label(text,u,v,y,yaw,width,height){
  if(!street.has(text)){
   const map=canvas(640,128,(c,w,h)=>{
    c.fillStyle='#135446';c.fillRect(0,0,w,h);c.lineWidth=5;c.strokeStyle='#ebf3df';c.strokeRect(6,6,w-12,h-12);
    c.textAlign='center';c.fillStyle='#ffffff';c.font='bold 78px Arial,sans-serif';c.fillText(text,w*.5,92,w-44)
   });
   street.set(text,new T.MeshLambertMaterial({map}));
  }
  const mat=street.get(text);
  const p=group(g,u,v,yaw);box(p,'#415552',0,y,0,width+.04,height+.04,.065);
  for(let k of [-1,1])node(p,new T.PlaneGeometry(1,1),mat,0,y,.039*k,width,height,1).rotation.y=k<0?PI:0
 }
 function signal(u,v,yaw,go){
  const p=group(g,u,v,yaw);
  box(p,dark,0,5.82,0,.47,1.36,.29);box(p,'#454744',0,6.62,0,.12,.5,.1);
  for(let j=0;j<3;j++){
   const y=6.24-.42*j;
   const tone=j===0&&!go?'#f35941':j===2&&go?'#42d496':'#252e2a';
   post(p,'#161f1e',0,y,.162,.183,.072).rotation.x=PI/2;
   post(p,tone,0,y,.209,.138,.028).rotation.x=PI/2;
   box(p,'#262d2d',0,y+.165,.27,.383,.051,.31)
  }
 }
 for(const [u,v,x,z] of [[11.84,-22.18,-1,-22.18],[-10.28,-5,-1.92,-5],[-9.27,-17.33,-9.27,-9.16]]){
  post(g,dark,u,3.69,v,.129,7.38);post(g,dark,u,.337,v,.233,.674);
  post(g,metal,u,.117,v,.306,.228);
  link([u,v],[x,z],6.84,.152,.157,dark);
  marker(u,v,2.27,.41,.59,.42,dark);
 }
 for(const u of [1.59,5.45])signal(u,-22.18,0,true);
 for(const u of [-5.97,-2.3])signal(u,-5,PI,true);
 for(const v of [-16.44,-12.95])signal(-9.27,v,PI/2,false);
 label('Edgehill Ave',8.5,-22.18,6.31,0,3.39,.74);
 label('Edgehill Ave',-8.33,-5,6.13,0,3.25,.74);
 label('21st Ave S',-9.27,-10.23,6.18,PI/2,2.93,.63);
 post(g,dark,68.88,1.81,-3.38,.06,3.62);label('Magnolia Cir',68.88,-3.38,3.19,PI/2,2.41,.51);
 // Light poles and overhead lines running along the east curb.
 for(const [u,v] of [[9.23,26],[13.9,-22.14],[12.19,-54.26]]){
  post(g,'#969796',u,6.7,v,.101,13.4);
  marker(u-1.28,v,10.4,2.58,.115,.11,metal);
  marker(u-2.57,v,10.29,1.01,.18,.38,'#d0cbbf');
  marker(u,v,12.73,1.58,.107,.105,metal)
 }
 for(const [x,z,u,v] of [[9.23,26,13.9,-22.14],[13.9,-22.14,12.19,-54.26]]){
  for(let k of [-.64,0,.64])for(let j=0;j<8;j++){
   const t=j/8,b=12.83-.73*Math.sin(Math.PI*t),e=12.83-.73*Math.sin(Math.PI*(t+.125)),y=(b+e)*.5;
   const a=d=>[x+(u-x)*d+k,z+(v-z)*d];
   link(a(t),a(t+.125),y,.034,.038,dark).rotation.set(0,-atan2(v-z,u-x),atan2(e-b,hypot(u-x,v-z)/8),'YXZ')
  }
 }
 // Flank the path, keeping the central approach and both side exits open.
 const hall=byId.alumni;
 for(const side of [-1,1])bench(...localToWorld(hall,side*18.64,17.55),hall.a+PI);
 for(const pos of approachLamps)lamp(...pos);
}
