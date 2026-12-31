import {oldGymLamps} from './oldGymCourt.js';
// Study area of the Edgehill intersection and the Alumni forecourt.
// Place props in the same coordinate systems as the walkway and the building.
import {bridgeXY} from './bridge.js';
import {stairHeight} from './terrain.js';
import {arboretum} from './arboretum.js';
import {surveyedShrubs} from './campusGardens.js';
import {axis,curbs} from './pavements.js';
import {byId,localToWorld,toLocal,paved,collides} from './geography.js';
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
// Draw priority trees from the same arboretum survey as the rest of campus.
export function priorityGrove(x,z){
 return plannedGarden(x,z)||(x>360&&x<425&&z>103&&z<200);
}
export function plantGardens(tree,bush){
 // Street-level and overhead views locate the mature deciduous canopies in
 // the apartment forecourt and the tree between the field house and gear store.
 for(const [x,z,h] of [
  [-1423.83,674.35,12.6],[-1441.19,688.82,13.5],[-1446.49,700.39,12.0],
  [-1450.83,714.38,12.5],[-1463.37,722.09,13.7],[-1465.78,735.6,12.0],
  [-379.8,560.53,8.8]
 ])tree(x,z,h,1);
 const clear=(x,z,r)=>{
  if(collides(x,z,r)||paved(x,z)||approachLamps.some(([a,b])=>hypot(x-a,z-b)<r+1.4))return false;
  for(let i=0;i<8;i++){
   const u=x+.4*Math.cos(i*PI/4),v=z+.4*Math.sin(i*PI/4);
   if(paved(u,v)||stairHeight(u,v)>.001||collides(u,v,.22))return false;
  }
  return true;
 };
 for(const [x,z,h,habit] of arboretum)if(priorityGrove(x,z)&&clear(x,z,2.1))tree(x,z,h,habit);
 for(const [x,z] of surveyedShrubs)if(clear(x,z,.6))bush(x,z,.85);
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
 for(const pos of [...oldGymLamps,...approachLamps])lamp(...pos);
}
