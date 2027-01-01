// Feet, fences and buildings use the bridge's metric frame. The two yards
// have different ground levels. Keep the public approach outside their gates.
import {angle,bridgeXY} from './peabodyFrame.js';
import {playCourtLevel} from './magnoliaBank.js';
const rails=[
 // [u1,v1,u2,v2,ground,base height,slat height,gate]
 [31,13.1,54,13.1,playCourtLevel,.38,1.12],
 [31,13.1,31,30.5,playCourtLevel,.46,1.12],
 [54,13.1,54,30.5,playCourtLevel,.46,1.12],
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
   put(y?'#975f4e':'#807663',length/2,base/2,length,base,.23);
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
const shadeRim=[[-2.75,-2.75],[2.75,-2.75],[2.75,2.75],[-2.75,2.75]]
 .map(([u,v])=>[50.8+u,playCourtLevel+3.29,16.5+v]);
for(let i=0;i<4;i++)yardRoofFaces.push({color:['#76a78b','#68967e','#5d8d77','#7ba98b'][i],
 pts:[shadeRim[i],shadeRim[(i+1)%4],[50.8,playCourtLevel+4.63,16.5]]});
const {u,v,w,d}=yardBuilding;
for(const side of [-1,1]){
 const x=u+side*w/2,y=playCourtLevel+2.55;
 yardRoofFaces.push({color:'#966f59',pts:[[x,y,v-d/2],[x,y,v+d/2],[x,y+d*.5*Math.tan(.29),v]]});
}
