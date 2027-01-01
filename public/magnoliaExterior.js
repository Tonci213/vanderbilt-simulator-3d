// Exterior massing from Vanderbilt FIS 161 and the Magnolia Circle and
// 21st Avenue street-facing views. Dimensions other than the outline are estimates.
import {buildings} from './campusData.js';
import {bridgeUV,magnoliaFront,magnoliaSteps} from './peabodyFrame.js';
// The existing background contains two strips cut out around a rectangular
// landmark. Replace both with the university's complete, recessed outline.
const surveyed=buildings.find(b=>b.num==='161');
export function magnoliaWings(records){
 if(!records.some(b=>b.num==='161'))return records;
 return [...records.filter(b=>b.num!=='161'),{...surveyed,h:15.8,magnoliaShell:true}];
}
export function hasMagnoliaFacing(ax,az,bx,bz){
 const [u,v]=bridgeUV(ax,az),[x,z]=bridgeUV(bx,bz);
 const northFace=Math.abs(z-v)<.15&&Math.abs(x-u)>10&&(Math.abs(v-47.14)<.15||Math.abs(v-58.10)<.15);
 const courtFace=Math.abs(u-44.16)<.08&&Math.abs(x-u)<.08&&Math.min(z,v)>47&&Math.max(z,v)<58.2;
 return northFace||courtFace||Math.abs(v-z)>23&&(Math.max(u,x)<29||Math.min(u,x)>59);
}
export const magnoliaPiers=[-10.8,-6.48,-2.16,2.16,6.48,10.8];
export const magnoliaRails=[-8.6,-3.45,3.45,8.6];
export const magnoliaRamp={start:magnoliaSteps.width/2,length:16.2,width:1.4,offset:1.02};
export function magnoliaExterior(frame,steps){
 const brick='#934e42',sand='#c7baa7',coping='#e0d4c2',glass='#304147',iron='#303331';
 const {b,label}=frame(...magnoliaFront);
 steps(b,magnoliaSteps);
 function ribbon(box,x,length,z){
  box(glass,x,14.27,z,length,2.28,.16);
  for(const y of [12.98,15.58])box(coping,x,y,z+.06,length+.04,.32,.32);
  const count=Math.ceil(length/1.8);
  for(let i=1;i<count;i++)box('#4b5150',x+length*(i/count-.5),14.27,z+.1,.055,2.26,.075);
 }
 function brickWing(box,x,width,z){
  box(brick,x,6.52,z,width,13.04,.35);
  const n=Math.max(1,Math.floor(width/4.65));
  for(let i=0;i<n;i++){
   const mid=x+width*((i+.5)/n-.5);
   for(const side of [-1,1]){
    const at=mid+side*.42;
    box('#603e36',at,7.04,z+.20,.73,10.23,.08);
    for(let j=0;j<3;j++)box(glass,at,3.62+j*3.4,z+.26,.53,2.98,.06);
   }
  }
 }
 b('#483f36',0,6.94,.13,23.8,11.16,.28);
 for(let i=0;i<12;i++)for(let j=0;j<3;j++){
  const x=(i-5.5)*1.93;
  b(j===2?'#36474c':'#293b40',x,3.23+3.61*j,.31,1.87,3.53,.10);
 }
 for(const k of [-1,1]){
  b('#645442',k*.66,2.82,.44,1.31,2.94,.13);
  b('#26393e',k*.66,2.93,.53,1.12,2.47,.07);
  b('#b6a689',k*.14,2.44,.59,.055,.54,.07);
  brickWing(b,k*16.98,10.06,.53);
  ribbon(b,k*16.98,10.06,.82);
 }
 for(const x of magnoliaPiers)b(sand,x,7.01,1.52,.87,11.32,.89);
 b(sand,0,12.58,1.14,24.04,.64,1.83);
 ribbon(b,0,24.04,1.88);
 label('One Magnolia Circle',0,4.62,.42,3.5,.37,'dark');
 const {height,run,landing}=magnoliaSteps;
 for(const x of magnoliaRails){
  for(const t of [0,.5,1])b(iron,x,height*(1-t)+.47,landing+run*t,.055,.94,.055);
  b(iron,x,height/2+.96,landing+run/2,.072,.07,Math.hypot(run,height),false,Math.atan2(height,run));
 }
 const {start,length,width,offset}=magnoliaRamp;
 // Rotate the shared frame so the long direction of the ramp follows the wall.
 const [u,v,a]=magnoliaFront;
 const ru=u+Math.cos(a)*start+Math.sin(a)*offset,rv=v-Math.sin(a)*start+Math.cos(a)*offset;
 const ramp=frame(ru,rv,a+Math.PI/2,true).b;
 const slope=Math.atan2(height,length);
 ramp('#b0a596',0,height/2-.07,length/2,width,.14,Math.hypot(length,height),false,slope);
 for(const side of [-1,1]){
  const x=side*(width/2+.025);
  for(const dy of [.16,.97])ramp(iron,x,height/2+dy,length/2,.055,.065,Math.hypot(length,height),false,slope);
  for(let i=0;i<=52;i++)ramp(iron,x,height*(1-i/52)+.54,length*i/52,.033,.87,.035);
 }
 // North elevations facing the bridge. Fit the setback and glazing to each
 // footprint edge, so the small play building remains visible in front.
 for(const [u,v,width] of [[36,47.14,16.32],[50.19,58.10,12.08]]){
  const f=frame(u,v,Math.PI).b;
  f('#8c5146',0,7.9,.015,width,15.8,.16);
  ribbon(f,0,width,.17);
  const bays=Math.round(width/4),bay=width/bays;
  for(let i=0;i<=bays;i++){
   const edge=(i-bays/2)*bay;
   f('#b4a48f',edge,6.56,.20,.26,12.96,.36);
   if(i===bays)continue;
   const x=edge+bay*.50;
   f('#604c40',x,6.88,.15,1.02,11.92,.19);
   f('#283632',x,6.88,.26,.77,11.65,.071);
   for(const y of [3.44,7.14,10.84]){
    f('#4d5853',x,y,.303,.70,2.79,.035);
    f('#655f53',x,y-1.44,.324,.74,.08,.055);
   }
  }
  f('#d4cbb6',0,15.83,.12,width+.14,.17,.34);
 }
 // East wall of the projecting north wing, behind the courtyard portico.
 const courtWall=frame(44.16,52.62,Math.PI/2).b;
 brickWing(courtWall,0,10.97,-.18);
 ribbon(courtWall,0,10.97,.01);
 for(const x of [-5.30,-1.78,1.78,5.30])courtWall(sand,x,8.10,.045,.27,9.73,.35);
 const west=frame(28,83.73,-Math.PI/2+.00638).b;
 for(const [x,w] of [[-19.94,33.3],[20.15,33.2]]){
  brickWing(west,x,w,.42);
  ribbon(west,x,w,.73);
 }
}
