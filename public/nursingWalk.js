import {lawnDatum,nursingProfile} from './lawnRelief.js';
// Public Library–Nursing walk, facing east from Library Lawn. Riser positions
// come from Vanderbilt FIS Site Amenity Lines (24680–93, 26483–91). Relative
// grades use Davidson County 2022 ground returns, tied to the game road datum.
// https://fis-gls.app.vanderbilt.edu/arcgis/rest/services/WebMaps/GreyscaleCampusMap/FeatureServer/1
const tilt=.108,cos=1/Math.hypot(1,tilt),sin=tilt*cos;
export const nursingPoint=(u,v=0)=>[u-v*sin,-100.1+(u-296)*tilt+v*cos];
function local(x,z){
 const v=(z+100.1-(x-296)*tilt)*cos;
 return [x+v*sin,v];
}
const clamp=t=>Math.max(0,Math.min(1,t));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const groups=[
 [298.59,298.92,299.19,299.48,299.83],[302.28,302.57,302.86,303.17,303.50],
 [305.97,306.26,306.59,306.86],[309.81,310.22,310.53,310.87],
 [357.28,358.90,360.56,362.23,363.82],[378.67,379.00,379.29,379.61]
];
const cuts=groups.flat();
const profile=nursingProfile;
// A level courtyard covers the underground lecture halls. Its east edge
// falls away towards Godchaux; only the gallery continues at plaza height.
function terrain(u,v,walk=false){
 if(u<=237||u>=385||v<=-30||v>=110)return 0;
 const side=1-smooth((Math.abs(v)-(u<333?1.32:2.45))/2.2);
 const road=lerp(profile(u,false),profile(u,true),walk?side:0);
 const court=5.78*(1-smooth((u-315)/22));
 const y=lerp(road,court,smooth((v-5)/32));
 // Preserve the separate Library side-entry flights to the north.
 const north=-10-20*smooth((u-312)/26);
 const west=237+41*smooth((-v-3)/14);
 const [x,z]=nursingPoint(u,v);
 return Math.max(0,y-lawnDatum(x,z))*smooth((u-west)/(289-west))*smooth((v-north)/(-north-3))*(1-smooth((v-82)/28));
}
export function nursingSteps(x,z){
 if(x<296||x>381||z< -104||z> -87)return false;
 const [u,v]=local(x,z);
 return Math.abs(v)<halfWidth(u)&&groups.some(group=>u>group[0]-.17&&u<group.at(-1)+.18);
}
export function nursingGrade(x,z){
 if(x<225||x>391||z< -158||z>19)return 0;
 const [u,v]=local(x,z);return terrain(u,v,true);
}
export const nursingTop=nursingPoint(295);
export const nursingBottom=nursingPoint(381.3);
const halfWidth=u=>u<314?1.35:u<348?1.35+(u-314)*.033:2.47;
const breaks=[...new Set([237,247,257,267,277,281,285,289,291,292,293,294,295,296,298,301,304,307.6,
 311.5,314,318,325,332,337,342,348,353,356,365,371,376,378,380.4,382.5,385,...cuts])].sort((a,b)=>a-b);
const bankColumns=breaks.filter((u,i)=>!cuts.includes(u)||i===0);
const offsets=[-30,-25,-20,-18,-12,-6,-3.4,0,3.4,6,10,16,23,31,38,47,57,67,78,82,90,100,110];
export function lawnBaseFaces(quad){
 const cols=[60,80,100,120,140,160,180,200,220,231,255,278,289,291,294,297,300,303,306,310,314,317,319,324,330,336,342,348,354,360,366,372,378,384,390,400];
 const rows=[-215,-195,-175,-155,-135,-115,-95,-75,-54,-40,-32,-30,-25,-20,-15,-10,-5,-3,0,3,5,8,10,15,20,25,30,32,40,45,60,75,90,110];
 for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++){
  const point=(u,v)=>{const [x,z]=nursingPoint(u,v);return [x,-.012,z]};
  quad([point(cols[i-1],rows[j-1]),point(cols[i-1],rows[j]),point(cols[i],rows[j]),point(cols[i],rows[j-1])]);
 }
}
export function nursingBanks(quad){
 // The shared ground texture carries the mapped beds, lawns and paving up
 // the bank. Set the substrate under the separate treads just below the nosings.
 const point=(u,v)=>{
  const [x,z]=nursingPoint(u,v);
  const bed=terrain(u,v)-.19*(1-smooth((Math.abs(v)-2.7)/1.25));
  return [x,Math.max(0,bed),z];
 };
 for(let i=1;i<bankColumns.length;i++)for(let j=1;j<offsets.length;j++){
  const a=bankColumns[i-1],b=bankColumns[i],v=offsets[j-1],w=offsets[j];
  const pts=[point(a,v),point(a,w),point(b,w),point(b,v)];
  if(pts.some(p=>p[1]>.01))quad(pts);
 }
}
const fences=[
 [[287.19,-103.03],[288.24,-103.02],[289.23,-103.46],[290.02,-104.27],[290.54,-105.31],[293.28,-128.26]],
 [[377.71,-95.71],[380.03,-116.72]]
];
const railRuns=groups.map(g=>[g[0]-.55,g.at(-1)+.52]);
export const nursingWalls=[];
function barrier(a,b,width){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 nursingWalls.push([(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(dx,dz),width,-Math.atan2(dz,dx),nursingGrade(...a)+1]);
}
for(const line of fences)for(let i=1;i<line.length;i++)barrier(line[i-1],line[i],.08);
// March 2026 Street View: the upper staircase has cream stone wing walls
// facing the plaza on both sides of the open passage.
for(const sign of [-1,1])barrier(nursingPoint(295.44,sign*1.82),nursingPoint(295.44,sign*5.1),.30);
for(const [a,b] of railRuns)for(const side of [-1,1]){
 const v=side*(halfWidth(a)+.08);barrier(nursingPoint(a,v),nursingPoint(b,v),.08);
}
export function nursingDetails(beam,lite){
 const point=(u,v,h)=>{const [x,z]=nursingPoint(u,v);return [x,h,z]};
 for(let i=1;i<breaks.length;i++){
  const a=breaks[i-1],b=breaks[i];if(a<289||b>382.5)continue;
  const width=halfWidth((a+b)/2)*2;
  const y=nursingGrade(...nursingPoint(a+.0001)),h=nursingGrade(...nursingPoint(b-.0001));
  beam('#bcaf9e',point(a,0,y-.135),point(b,0,h-.135),.275,width);
  if(cuts.includes(b))beam('#887765',point(b-.060,0,h+.005),point(b-.013,0,h+.005),.012,width-.05);
 }
 const post=(x,z,y,h,w,col)=>beam(col,[x-w/2,y+h/2,z],[x+w/2,y+h/2,z],h,w);
 for(const [a,b] of railRuns)for(const side of [-1,1]){
  const v=side*(halfWidth(a)+.08),y=nursingGrade(...nursingPoint(a)),h=nursingGrade(...nursingPoint(b));
  beam('#343639',point(a,v,y+.92),point(b,v,h+.92),.068,.07);
  for(const u of [a,(a+b)/2,b]){
   const [x,z]=nursingPoint(u,v),foot=nursingGrade(...nursingPoint(u));
   post(x,z,foot,lerp(y,h,(u-a)/(b-a))+.92-foot,.06,'#44464a');
  }
 }
 // The upper entrance has pale masonry cheek walls with capped end posts.
 for(const sign of [-1,1]){
  const v=sign*1.58;
  for(const [a,b] of [[295.4,297.35],[297.35,298.45]]){
   const h=nursingGrade(...nursingPoint(a));
   beam('#c4b7a5',point(a,v,h+.30),point(b,v,h+.30),.61,.31);
   beam('#ddd0bc',point(a,v,h+.63),point(b,v,h+.63),.078,.38);
  }
  // Low side walls and flat coping meet the entrance piers; their lengths
  // are visually approximated from the public March 2026 walking panorama.
  const a=sign*1.82,b=sign*5.1,wallY=nursingGrade(...nursingPoint(295.44,a));
  beam('#c9c0b1',point(295.44,a,wallY+.32),point(295.44,b,wallY+.32),.64,.31);
  beam('#ded7c5',point(295.44,a,wallY+.68),point(295.44,b,wallY+.68),.085,.41);
  const [x,z]=nursingPoint(295.44,v),h=nursingGrade(x,z);
  post(x,z,h,.94,.45,'#c3b5a0');post(x,z,h+.94,.10,.53,'#e0d4bd');
  // Rounded stone finial on each entrance pier, approximated by banded sections.
  for(const [i,w] of [.19,.30,.35,.33,.26,.14].entries())post(x,z,h+1.04+i*.049,.052,w,'#cabcaa');
 }
 for(const line of fences)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[xx,zz]=line[i],len=Math.hypot(xx-x,zz-z);
  const n=Math.ceil(len/(lite?.42:.17)),at=(f,h)=>{
   const X=lerp(x,xx,f),Z=lerp(z,zz,f);return [X,nursingGrade(X,Z)+h,Z]
  };
  for(let j=0;j<n;j++){
   const p=at(j/n,0);post(p[0],p[2],p[1],1.03,j%7?.026:.056,'#323839');
  }
  for(let j=0;j<Math.ceil(len/2);j++)for(const h of [.19,.91]){
   const count=Math.ceil(len/2);beam('#363b3b',at(j/count,h),at((j+1)/count,h),.049,.047)
  }
 }
}
// Paved approaches visible in the public March 2026 panoramas over the annex.
// The lawn lies between these two walks; their junction borders the MRB arcade.
export const courtyardPaths=[
 [[288.5,-69.5],[287.9,-59.4],[286.3,-49.4],[283.4,-27.2],[294.9,-24.7],[314.7,-21.1]],
 [[286.3,-49.4],[280.3,-39.3],[283.4,-27.2]]
];
export function onCourtyardPath(x,z){
 if(x<277||x>317||z< -73||z> -18)return false;
 return courtyardPaths.some(line=>line.slice(1).some(([b,e],i)=>{
  const [a,d]=line[i],dx=b-a,dz=e-d,t=clamp(((x-a)*dx+(z-d)*dz)/(dx*dx+dz*dz));
  return (x-a-t*dx)**2+(z-d-t*dz)**2<2.2**2
 }));
}

export function nursingArea(x,z){
 if(x<274||x>382||z< -106||z> -20)return null;
 const [u,v]=local(x,z);
 if(u>=290&&u<=382&&Math.abs(v)<3.6)return 'steps';
 if(x>=277&&x<=310&&z>=-71&&z<=-22)return 'courtyard';
 return null;
}
