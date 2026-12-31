import {streetGrade} from './nashvilleStreet.js';
import {magnoliaBankHeight} from './magnoliaBank.js';
import {nursingGrade,nursingSteps} from './nursingWalk.js';
import {magnoliaPiers,magnoliaRails,magnoliaRamp} from './magnoliaExterior.js';
import {recGrade} from './recGrade.js';
import {kirklandBounds,kirklandFloor} from './kirklandSteps.js';
import {libraryEntries,libraryFrame} from './libraryFrame.js';
// Walkable surfaces measured in the same local coordinates as each model.
// u runs across a facade, v points out towards the path. A flight runs
// down from v to v+length. Its landing is on the building side.
import {cores} from './campusData.js';
import {sarrattTerrain} from './sarratt.js';
import {bridgeXY,angle,schoolFront,columnCenters,usnSteps,magnoliaSteps} from './peabodyFrame.js';
const {sin,cos,abs,min,max,hypot,PI}=Math;
export const flights=[],terrainWalls=[],recess={};
const sides=[-1,1];
function layout(id,width,depth,rotation=0,p=cores[id]){
 const a=p.a+rotation,c=cos(a),s=sin(a);
 const sx=width?p.w/width:1,sz=depth?p.d/depth:1;
 const frame=(u,v,yaw=0)=>({id,x:p.x+c*u*sx+s*v*sz,z:p.z-s*u*sx+c*v*sz,a:a+yaw,c:cos(a+yaw),s:sin(a+yaw)});
 function wall(u,v,w,d,h=3){
  terrainWalls.push({...frame(u,v),w:w*sx,d:d*sz,h});
 }
 function flight(u,v,w,len,n,rise,{base=0,landing=0,nose=0,side=0,curve=0}={}){
  const lateral=side*PI/2, X=side?sz:sx, Z=side?sx:sz;
  const t=frame(u+side*nose,v+(side?0:nose),lateral);
  const half=w*X/2,length=len*Z,back=(landing+nose)*Z;
  flights.push({...t,half,length,back,n,rise,base,curve:curve*Z,radius:hypot(half,max(back,length))});
 }
 // Recess only the public-facing wall. The rear edge stays fixed.
 const front=v=>recess[id]=v*sz;
 return {wall,flight,front};
}
// University School's Edgehill portico is an exterior visit. A narrow
// central flight reaches the raised terrace, not a new room or reader.
{
 const [x,z]=bridgeXY(...schoolFront);
 const {flight,wall}=layout('usn',0,0,0,{x,z,a:-angle});
 const {landing:v,width,run,count,height}=usnSteps;
 flight(0,v,width,run,count,height,{landing:v});
 for(const k of sides){
  flight(k*(10+width/2)/2,v,(10-width/2),.01,1,height,{landing:v});
  wall(k*3.87,v+run/2,.38,run,1.94);
 }
 for(const x of columnCenters)wall(x,2.79,.91,.91,12.4);
 wall(0,.24,21.4,.48,14);
 wall(-4.68,13.87,2.57,.13,2.56); // Roadside school marker
}
{
 const {flight,wall}=layout('magnolia');
 const {landing,width,run,count,height}=magnoliaSteps;
 flight(0,cores.magnolia.d/2+landing,width,run,count,height,{landing});
 const face=cores.magnolia.d/2;
 for(const x of magnoliaPiers)wall(x,face+1.52,.87,.89,12.6);
 for(const x of magnoliaRails)wall(x,face+landing+run/2,.064,run,2.3);
 const {start,length,width:rampWidth,offset}=magnoliaRamp;
 flight(start,face+offset,rampWidth,length,0,height,{side:1});
 for(const side of [-1,1])wall(start+length/2,face+offset+side*(rampWidth/2+.025),length,.055,2.35);
}
// The Old Gym has a separate short-axis reference frame in entrance.js.
{
 const {flight,wall}=layout('admissions',0,0,PI/2);
 flight(0,14.603,3.46,1.878,6,.936,{landing:.432});
 wall(0,14.09,3.46,.5);
 wall(-4.13,13.51,4.97,2.96,1.83);
 for(const s of sides)wall(s*1.565,15.65,.08,1.82,1.81);
}
// Share the two side approaches with both renderers. The right-hand
// sloped path is a simulation of a step-free alternative, not a survey.
export const alumniApproach={
 edge:9.23,top:1.024,run:1.81,steps:6,land:5.19,width:2.5,x:12.55,sideWidth:2.04,
 ramp:12.65,rampWidth:2.06,parapets:[[7.185,7.96],[14.55,1.17]],
 plaque:{x:9.82,y:.88,width:1.46,height:.58}
};
// On walking out of either door at the ends of the terrace, turn
// through a right angle. On the east end a parallel ramp continues
// beside the steps. The broad front stair still faces Alumni Lawn.
export const alumniTurns=sides.map(s=>{
 const {edge,x,width,land,rampWidth,sideWidth}=alumniApproach;
 const face=edge+land-rampWidth,mid=face-sideWidth/2;
 const outside=s*(x+width/2),inside=s*(x-width/2);
 const end=s>0?edge+land:face,back=face-sideWidth;
 // [x1,z1,x2,z2] in Alumni Hall's local frame.
 const guards=[[inside,edge,inside,end],[inside,end,outside,end],[outside,edge,outside,back]];
 return {s,outside,end,mid,guards};
});
{
 const {flight,wall}=layout('alumni');
 const {edge,top,run,steps,land,width,x,ramp,rampWidth,sideWidth,parapets}=alumniApproach;
 const start=x+width/2,end=edge+land;
 flight(0,4.712,30.17,4.63,1,top);
 flight(0,edge,6.1,run,steps,1.02,{nose:.052,base:.015});
 flight(start,end-rampWidth/2,rampWidth,ramp,0,top,{side:1});
 for(const v of [end-rampWidth,end])wall(start+ramp/2,v,ramp,.08,1.92);
 wall(0,5.04,4.06,.68);
 for(const {s,outside,mid,guards,end} of alumniTurns){
  for(const [u,w] of parapets)wall(s*u,edge,w,.61,1.82);
  flight(s*x,edge,width,end-edge,1,top);
  flight(outside,mid,sideWidth,run,steps,1.02,{side:s,nose:.052,base:.015,landing:.02});
  for(const [x0,z0,x1,z1] of guards)wall((x0+x1)/2,(z0+z1)/2,abs(x1-x0)||.08,abs(z1-z0)||.08,1.94);
  for(const t of sides)wall(outside+s*run/2,mid+t*(sideWidth/2-.17),run,.08,1.89);
  wall(s*3.28,10.16,.87,2.46,1.85);
  wall(s*6.505,7.81,2.68,1.52,2);
  wall(s*20.075,.36,10.3,18.8,9.32);
  for(const t of sides)wall(s*20.075,.36+t*9.72,3.57,.88,9.32);
  flight(s*25.972,.36,2.85,1.562,6,1.04,{side:s,landing:.79,nose:.052,base:.015});
  for(const t of sides)wall(s*26.38,.36+t*1.54,2.54,.53,1.84);
 }
}
{
 const {flight,front,wall}=layout('library',50,25);
 const {hall,bays,towers}=libraryFrame(50,25);
 front(hall.front);
 const edge=(hall.w-50)/2;
 for(const s of sides)wall(s*(25+edge/2),hall.z,edge,hall.d,14.64);
 for(const b of bays)wall(b.x,b.z,b.w,b.d,14.64);
 for(const t of towers)wall(t.x,t.z,t.w,t.d,17.96*1.22);
 wall(0,hall.front+.3,4.6,.6);
 flight(0,hall.front+.66,4,1.21,4,.53*1.22,{landing:.66,nose:.052,base:.015*1.22});
}
{
 const {flight,wall}=layout('library');
 for(const {x,z,landing,top,width,run,count,rail} of libraryEntries){
  flight(x,z+landing,width,run,count,top,{landing,nose:.052});
  for(const s of sides)wall(x+s*rail,z+(landing+run+.22)/2,.09,landing+run+.22,top+.97)
 }
}
{
 const {flight,wall}=layout('kirkland',42,22);
 wall(0,12.59,13.6,3.22,16);
 wall(0,14.29,5.1,.59,6);
 flight(0,15.1,5.38,3.18,13,1.92*1.16,{landing:1.02,base:.015*1.16,nose:.052});
 for(const s of sides){
  wall(2.72*s,16.69,.42,3.48,2.22);
  wall(1.89*s,14.79,1.64,.59,3.5);
 }
 const p=cores.kirkland,c=cos(p.a),s=sin(p.a);
 kirklandBounds(layout('kirkland'),(u,v,w,d,h,rot)=>{
  const a=p.a+rot;
  terrainWalls.push({id:'kirkland',a,c:cos(a),s:sin(a),x:p.x+c*u+s*v,z:p.z-s*u+c*v,w,d,h,curved:true})
 });
 for(const sign of sides)wall(sign*3.57,17.8,.29,.29,4)
}
{
 const {flight,wall,front}=layout('wyatt',44,24);
 front(10.20);
 flight(0,15.89,44,2.97,9,1.49,{nose:.052,base:.015});
 flight(0,12.641,44,3.25,10,1.22,{nose:.052,base:1.505,landing:2.73});
 for(let j=0;j<10;j++)wall((j-4.5)*3.09,11.66,1.14,1.16,12);
 for(const s of sides){
  for(const u of [14.93,21.36])wall(s*u,11.02,1.24,2.22,12);
  for(const u of [15.83,20.47])wall(s*u,11.03,1.94,2.1,12);
  for(const u of [16.41,19.89])wall(s*u,12.16,.6,.6,11);
 }
}
{
 const {flight,wall,front}=layout('peabodylib',38,21);
 front(9.91);
 flight(0,12.529,13.85,2.6,10,1.65,{landing:2.889});
 for(const s of sides)wall(s*7.192,13.65,.42,3.24,2.15);
 for(let j=0;j<6;j++)wall((j-2.5)*2.515,12.002,1.13,1.13,10);
}
{
 const {flight,wall,front}=layout('slc',49,31);
 front(13.55);
 wall(.05,13.64,3.51,.48);
 for(let j=-3;j<=3;j++)wall(j*6.26+3.13,14.96,.59,.66,5.15);
 wall(-8.2,15.42,8.25,.92,1.73);
 flight(0,15.3,6.92,1.24,4,.48,{landing:1.49});
 flight(3.18,15.84,1.83,15.82,0,.365,{base:.13,side:1});
 for(const s of sides)wall(11.1,15.86+s*.87,15.88,.08,1.51);
}
{
 const {flight,wall}=layout('benson',35,19);
 flight(0,11.02,4.19,6.63,17,3.25,{landing:2.63,nose:.03,base:.035});
 for(const s of sides)wall(s*2.07,14.37,.48,7.38,3.5);
}
{
 const {flight,wall}=layout('westrow',29,29);
 for(const s of sides){
  const x=s*7.49,z=-s*1.45;
  wall(x,z,11.63,17.21,7.06);
  for(const k of sides)wall(x+k*1.53,z+9.79,.14,.14);
  flight(x,z+9.645,3.62,1.48,4,.64,{landing:1.16});
 }
}
{
 const {flight,front}=layout('studio',33,28);
 front(13.84);
 flight(-3.61,15.465,8.24,1.8,5,.54,{nose:.01,landing:1.6});
}
{
 const {flight}=layout('science',52,31);
 flight(-7.27,15.8125,12.24,2.34,6,.984,{nose:.025});
}
// secondary.js fits these shells to a plot by scaling about its rear edge.
{
 const {flight,wall,front}=layout('zeppos',54.23,27.56);
 const f=13-.78;
 front(f+.14);
 wall(0,f+.75,9.36,1.52,18);
 flight(0,f+2.45,6.02,1.8,5,.8,{landing:1.26});
}
{
 const {flight,wall,front}=layout('commons',45.05,26.55);
 const f=11.5-1.775;
 front(f+.24);
 wall(0,f+1.55,22.32,3.29,9);
 for(const s of sides)wall(s*18.54,f-.15,7.15,1.48,13);
 for(let j=-2.5;j<=2.5;j++)wall(j*4.36,f+3.09,1.09,1.08,9);
 flight(0,f+2.97,23.44,3.32,3,.60,{base:.02,curve:.32});
}
sarrattTerrain(layout('rand'));
const kh=cores.kirkland,kc=cos(kh.a),ks=sin(kh.a);
export function stairHeight(x,z){
 const u0=x-kh.x,v0=z-kh.z;
 let height=abs(u0)<27&&abs(v0)<27?kirklandFloor(u0*kc-v0*ks,u0*ks+v0*kc):0;
 for(const t of flights){
  const dx=x-t.x,dz=z-t.z;
  if(abs(dx)>t.radius||abs(dz)>t.radius)continue;
  const u=t.c*dx-t.s*dz,v=t.s*dx+t.c*dz;
  if(abs(u)>=t.half||v < -t.back||v>t.length)continue;
  let f=max(0,v)/t.length;
  if(t.curve){
   const offset=v/(1-(u/t.half)**2);
   if(offset>t.length)continue;
   f=1+(offset-t.length)/(t.n*t.curve);
  }
  if(t.n)f=max(0,min(t.n-1,Math.floor(f*t.n)))/t.n;
  height=max(height,t.base+t.rise*(1-f));
 }
 return height || (nursingSteps(x,z)?nursingGrade(x,z):recGrade(x,z));
}
export function bankHeight(x,z){
 return nursingGrade(x,z)||magnoliaBankHeight(x,z);
}
export function walkingTerrain(x,z){
 return streetGrade(x,z)||bankHeight(x,z)||stairHeight(x,z);
}
// A short moving footprint keeps the eye line steady over individual risers.
// The character and its shadow still stand on the physical tread.
export function eyeFloor(actor,floor){
 const {x,z}=actor;
 if(!floor||!stairHeight(x,z))return floor;
 let h=floor*2;
 for(const [dx,dz] of [[-.165,0],[.165,0],[0,-.165],[0,.165]]){
  const y=walkingTerrain(x+dx,z+dz);h+=abs(y-floor)>.24?floor:y;
 }
 return h/6;
}
