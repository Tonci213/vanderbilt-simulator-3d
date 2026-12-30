// The campus map's Lacrosse Stadium (261) is open to the pitch, not a
// rectangular hall. Use its west-side footprint for stepped spectator
// seating with a central press box. Seating details are illustrative.
// https://vucommodores.com/facilities-vanderbilt-soccer-lacrosse-complex
// https://www.vanderbilt.edu/ohare/wp-content/uploads/sites/141/hfac_CampusRec.pdf (p.2)
import {stand,localGrade} from './recGrade.js';

const steel='#8c999d',bright='#d5d9d6',iron='#26333b',gold='#efbd5c',brick='#994d36',cream='#e7dcc4';
export function addBleachers(add){
 const {north,south,start,end,rise,run,steps}=stand;
 const mid=(north+south)/2,length=south-north,back=start-steps*run,top=steps*rise;
 const sectors=[-148,-126,-105,-83];
 // Full-depth terrace sections leave a level path across the upper deck.
 for(let i=0;i<steps;i++){
  const u=start-(i+.5)*run,h=rise*(i+1);
  add(u,h/2,mid,run,h,length,i%2?'#899195':'#a1aab0');
  if(i%2===0)continue;
  for(const v of sectors){
   // Break runs into sectors with 3m stair aisles and an open first row.
   const x=u+.07;
   add(x,h+.36,v,.39,.095,17.2,i===1||i===23?gold:bright,true);
   add(x,h+.161,v,.09,.32,17.09,iron);
   for(const j of [-8.2,-4,0,4,8.2])add(x,h+.155,v+j,.21,.31,.078,steel,false,true);
   add(x-.205,h+.55,v,.078,.38,17.23,i%4===1?'#38454b':'#263238');
   add(x-.205,h+.76,v,.086,.063,17.23,steel,false,true);
  }
 }
 add((back+end)/2,top/2,mid,back-end,top,length,brick);
 add((back+end)/2,top-.074,mid,back-end+.04,.17,length+.08,cream);
 // Low parapet, rails and front window bank of the announcer booth.
 add(end+.1,top+.55,mid,.17,1.1,length,iron,true);
 for(const v of [north+.1,south-.1]){
  add((back+end)/2,top+.55,v,back-end,1.1,.17,steel,true);
  for(let i=0;i<steps;i++){
   const h=rise*(i+1),u=start-(i+.5)*run;
   add(u,h+.54,v,run,1.08,.15,'#adb4b0',true);
   add(u,h+1.11,v,run,.065,.165,iron,false,true);
  }
 }
 for(let i=0;i<13;i++){
  const v=north+1.8+i*(length-3.6)/12;
  add(end+.1,top+1.2,v,.095,.42,.095,iron,false,true);
 }
 add(end+.1,top+1.4,mid,.085,.075,length,iron);
 const booth=-43.05;
 add(booth,top+1.64,mid,2.17,3.28,20.12,brick,true);
 add(booth+1.105,top+1.95,mid,.17,1.69,20.21,'#405f70');
 add(booth+1.24,top+1.1,mid,.46,.122,20.36,cream);
 for(let i=-5;i<=5;i++)add(booth+1.19,top+1.96,mid+i*1.99,.08,1.86,.089,bright,false,true);
 add(booth+.48,top+3.35,mid,4.13,.32,21.21,iron);
 add(booth+.48,top+3.55,mid,4.23,.085,21.33,gold);
 // Club benches and shelter in the east technical areas, leaving an
 // open path the whole way between the touchline and these shelters.
 for(const v of [-131,-99]){
  const x=49.67;
  for(const t of [-2.65,2.65]){
   add(x,.466,v+t,.50,.106,4.93,bright,true);
   add(x+.25,.70,v+t,.085,.54,4.94,iron);
   for(const d of [-2,2])add(x,.205,v+t+d,.24,.41,.11,steel);
  }
  for(const d of [-5.3,0,5.3])add(x+.71,1.28,v+d,.096,2.56,.125,iron,true);
  add(x+.71,.62,v,.085,1.22,10.72,'#293a44');
  add(x+.04,2.57,v,1.88,.16,11.01,iron);
  add(x-.94,2.56,v,.09,.176,11.09,gold);
 }
 // Additional bleachers on the near touchlines of Fields 1 and 2,
 // behind Children's Way. Two short runs and a clear central access.
 for(const x of [51,-98]){
  for(const s of [-1,1]){
   const cx=x+s*17;
   for(let i=0;i<3;i++){
    const v=141.75-i*.83,y=.46+i*.32;
    add(cx,y,v,9.5,.12,.44,i===2?gold:bright,true);
    add(cx,y-.2,v+.24,9.43,.095,.46,steel);
    for(const dx of [-4.3,-2,0,2,4.3])add(cx+dx,y/2,v,.11,y,.22,iron,false,true);
   }
   add(cx,1.46,139.82,9.48,.6,.083,iron);
   for(const side of [-1,1])add(cx+side*4.65,.87,139.8,.09,1.74,.12,steel);
  }
  // Ball-stop screens behind both goals. Low perimeter sections keep
  // the ends of the trail open and don't close the gaps at midfield.
  for(const s of [-1,1]){
   const u=x+s*59.5;
   for(const v of [154,194]){
    add(u,.92,v,.08,.075,14.2,iron,true);
    for(const d of [-7,0,7])add(u,.48,v+d,.096,.96,.096,iron);
   }
   for(const d of [-8,-4,4,8])add(u,1.89,174+d,.104,3.78,.104,steel);
   add(u,3.76,174,.09,.112,16.1,steel);
   add(u,.28,174,.09,.26,16.1,iron,true);
   for(let j=1;j<10;j++)add(u,.38*j,174,.038,.022,16.1,'#c6c9c1',false,true);
   for(let j=-20;j<=20;j++)add(u,1.98,174+j*.38,.025,3.53,.025,'#b3b8ad',false,true);
  }
 }
 // Paved descent between the two guardrails at the entrance. Each
 // crosspiece follows the same incline as the avatar's actual foot level.
 for(const side of [-1,1])for(let i=0;i<9;i++){
  const v=-58.65-.325*i,u=side*3.44,y=localGrade(u,v);
  add(u,y+.51,v,.091,1.04,.091,iron,i%2===0,i%2!==0);
  if(i<8)add(u,y+.98,v-.1625,.116,.125,.383,gold);
 }
}
