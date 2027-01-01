// Feet, fences and buildings use the bridge's metric frame. The two yards
// have different ground levels. Keep the public approach outside their gates.
import {angle,bridgeXY} from './peabodyFrame.js';
import {playCourtLevel} from './magnoliaBank.js';
const rails=[
 // [u1,v1,u2,v2,ground,base height,slat height,gate]
 [31,13.1,54,13.1,playCourtLevel,.66,.98],
 [31,13.1,31,30.5,playCourtLevel,.46,1.12],
 [54,13.1,54,42,playCourtLevel,.95,.91],
 [38,42,54,42,playCourtLevel,.89,.91],
 [31,30.5,31,42,playCourtLevel,.48,1.07],
 [31,42,38,42,playCourtLevel,.48,1.07],
 [31,30.5,44,30.5,playCourtLevel,.38,1.12],
 [44,30.5,45.55,30.5,playCourtLevel,.07,1.43,true],
 [45.55,30.5,54,30.5,playCourtLevel,.38,1.12],
 [14.2,59,14.2,103,0,.56,1.48],
 [25.8,59,25.8,103,0,.12,1.43],
 [14.2,59,25.8,59,0,.12,1.43],
 [14.2,103,21.2,103,0,.12,1.43],
 [21.2,103,22.8,103,0,.06,1.43,true],
 [22.8,103,25.8,103,0,.12,1.43]
];
export const yardBuilding={u:38.7,v:38.2,w:5.4,d:4.2};
export const yardWalls=rails.map(([a,b,c,d,y,base,h])=>[...bridgeXY((a+c)/2,(b+d)/2),Math.abs(c-a)||.16,Math.abs(d-b)||.16,-angle,y+base+h]);
export function yardFences(box,lite){
 const wood=['#8c8069','#9f927c','#7a715f','#a79b82'];
 for(const [a,b,c,d,y,base,h,gate] of rails){
  const along=c!==a,length=along?c-a:d-b;
  const put=(color,t,dy,w,height,depth)=>box(color,along?a+t:a,y+dy,along?b:b+t,along?w:depth,height,along?depth:w);
  if(!gate){
   put(y?'#935747':'#807663',length/2,base/2,length,base,.23);
   put(y?'#b09a83':'#9a917c',length/2,base-.02,length,.06,.27);
  }
  const bays=Math.ceil(length/2.25),pitch=length/bays;
  for(const dy of [.24,h-.19])put('#665e4f',length/2,base+dy,length,.088,.072);
  for(let i=0;i<=bays;i++)put('#766a58',i*pitch,base+h*.50,.13,h+.08,.14);
  // In compatibility mode combine alternate slats; keep the same open fraction.
  const count=Math.max(4,Math.round(length/(lite?.22:.145))),spacing=length/count;
  for(let i=0;i<count;i++)put(wood[(i+Math.floor(i/6))%4],(i+.5)*spacing,base+h*.50,spacing*.66,h,.068);
  if(gate)put('#494c47',length*.87,base+.91,.19,.065,.14);
 }
}

// Faces instead of stepped blocks keep the shelter silhouettes at eye level.
export const yardRoofFaces=[];
// Each curved seam joins a raised corner, a sagging eave and the central cap.
function shadeFabric(u,v,w,d,edge,rise,palette){
 const corners=[[-w,-d],[w,-d],[w,d],[-w,d]];
 for(let side=0;side<4;side++){
  const start=corners[side],end=corners[(side+1)%4],color=palette[side];
  const at=(t,r)=>{
   const sag=4*t*(1-t);
   return [u+(start[0]*(1-t)+end[0]*t)*r*(1-.037*sag),
    edge+rise*(1-r)**1.68-.32*r*sag,v+(start[1]*(1-t)+end[1]*t)*r*(1-.037*sag)];
  };
  for(let j=0;j<4;j++){
   const a=j/4,b=(j+1)/4;
   const midA=at(a,.50),midB=at(b,.50),rimA=at(a,1),rimB=at(b,1);
   for(const pts of [[at(a,0),midA,midB],[midA,rimA,rimB],[midA,rimB,midB]])
    yardRoofFaces.push({color,pts});
  }
 }
}
shadeFabric(50.8,16.5,2.48,2.47,playCourtLevel+3.36,1.08,['#83a78d','#759c80','#70987e','#86a78c']);
shadeFabric(49.1,37.0,3.4,2.7,playCourtLevel+2.75,.30,['#9b6462','#90585a','#855457','#9c6866']);
const {u,v,w,d}=yardBuilding;
for(const side of [-1,1]){
 const x=u+side*w/2,y=playCourtLevel+2.55;
 yardRoofFaces.push({color:'#966f59',pts:[[x,y,v-d/2],[x,y,v+d/2],[x,y+d*.5*Math.tan(.29),v]]});
}
