import supplemental from './supplementalElevations.json' with {type:'json'};
import {exteriorViews} from './exteriorViews.js';
import {views2026,cameras2026} from './streetSurvey2026.js';
// Exterior elevations reviewed in the 2026 survey. Each camera applies only
// to its facing wall in the original footprint, including partial views of wings.
const observations={
 "133/204.4,203.7":[174.45,214.82,"brickGlass"],
 "130/168.6,374.9":[164.19,305.06,"brickGlass"],
 "531/431.9,-66.2":[413.98,62.57,"brickGlass"],
 "269/126.8,286.7":[163.07,314.87,"brickGlass"],
 "182/388,-320.8":[301.8,-314.48,"brickGlass"],
 "20/383.9,-143":[379.04,-91.5,"stoneSill"],
 "151B/602.9,272.2":[579.83,248.09,"lowBrick"],
 "142/430.4,470":[384.67,492.04,"stoneSill"],
 "125/273.2,-526.5":[247.61,-521.73,"brickGlass"],
 "200/109.7,295.3":[163.07,314.87,"brickGlass"],
 "205C/584,574":[542.21,571.34,"lowBrick"],
 "123/126.8,286.7":[164.19,305.06,"brickGlass"],
 "151A/657.4,283.7":[639.5,347.52,"lowBrick"],
 "18/205.2,-208.9":[194.45,-231.26,"stoneSill"],
 "214/114.8,136.7":[179.88,164.47,"palePanel"],
 "17/233.1,-329.5":[205.97,-327.23,"stoneSill"],
 "147/543.9,233.5":[579.83,248.09,"stoneSill"],
 "160/540.9,329.5":[521.38,361.37,"brickGlass"],
 "150/657.5,227.2":[604.5,240.88,"lowBrick"],
 "141/376,435.8":[384.67,492.04,"stoneSill"],
 "139/400.3,311.4":[386.28,329.32,"palePanel"],
 "156/499,372.1":[511.28,360.33,"stoneSill"],
 "281/591.1,455.6":[641.21,464.98,"stoneSill"],
 "10/104.2,-341":[58.46,-323.79,"stoneSill"],
 "274/571.4,520.2":[627.39,535.32,"stoneSill"],
 "137/425.9,203.9":[413.83,254.2,"stoneSill"],
 "2/-40.9,-242.2":[-1.25,-198.48,"stoneSill"],
 "4/-83.3,-387.7":[-73.47,-391.31,"stoneSill"],
 "3/-40.7,-309":[-57.42,-290.08,"stoneSill"],
 "9/57.6,-402.6":[30.68,-388.87,"stoneSill"],
 "146/517,212.8":[526.47,202.83,"stoneSill"],
 "138/439,266.7":[410.26,273.32,"stoneSill"],
 "126E/-125.1,457.7":[-158.51,497.57,"lowBrick"],
 "145/508.7,322.6":[511.28,360.33,"stoneSill"],
 "35/71.4,-155.7":[71.2,-166.1,"stoneSill"],
 "16/184.9,-295.6":[189.27,-268.95,"stoneSill"],
 "144/557.5,408.2":[577.92,432.17,"stoneSill"],
 "273/317.2,-95.1":[349.16,-94.74,"palePanel"],
 "126B/-231.7,475.7":[-214.98,489.73,"lowBrick"],
 "122F/-133,393.9":[-117.67,393.13,"balcony"],
 "122C/-143.6,375.1":[-153.57,360.7,"balcony"],
 "7/-45.4,-441.3":[-61.9,-411.15,"stoneSill"],
 "126D/-171.7,511.5":[-189.49,516.05,"lowBrick"],
 "122E/-151.5,395.5":[-165.83,386.54,"balcony"],
 "126A/-219.1,438.3":[-205.12,434.88,"lowBrick"],
 "122D/-171.6,384.9":[-165.83,386.54,"balcony"],
 "122B/-178,361.1":[-153.57,360.7,"balcony"],
 "122A/-189.9,359.6":[-173.93,380.43,"balcony"],
 "126C/-193.9,525.7":[-189.49,516.05,"lowBrick"],
 "53E/-58.6,-279.1":[-50.42,-271.08,"stoneSill"],
 "53D/-71.3,-300.5":[-73.05,-315.88,"stoneSill"],
 "53B/-96.7,-342.6":[-105.29,-329.28,"stoneSill"],
 "53C/-84.1,-321.7":[-105.29,-329.28,"stoneSill"],
 "53A/-116.4,-375.9":[-115.27,-384.33,"stoneSill"],
 "279/679.8,342.2":[691.19,337.58,"lowBrick"],
 "278/401.5,510.1":[384.67,492.04,"lowBrick"],
 "110/84.5,-498.4":[70.52,-531.5,"stoneSill"],
 "242/-227.9,308.2":[-153.57,360.7,"deck"],
 "547/396.9,-2":[369.89,-16.65,"brickGlass"]
};
const westEndCameras={
 '42':[[-131.51,-442.62,'admissionsBrick'],[-79.58,-473.50,'admissionsBrick']],
 '296':[[-36.57,-497.10,'ingramBrick'],[15.65,-528.70,'ingramBrick'],[58.66,-554.81,'ingramBrick']]
};
// Facing elevations in the numbered March 2026 walks. Distant, obscured
// or side-on views are left without a style assignment.
const seen={};
for(const [family,numbers] of Object.entries({
 redSash:'2 3 4 7 9 10 11 18 24 27 28 35 53A 53B 53C 53D 53E 102 110 137 138 140 141 142 143 144 145 146 147 156 274 275 280 281 295B',
 brickGlass:'48 121 123 125 130 131 133 139 160 182 200 239 269 273 295C',
 lowBrick:'122A 122B 122C 122D 122E 126A 126B 126C 126D 126E 150 150A 151A 187 205A 205B 205C 205D 278 279 283 307B',
 palePanel:'13 16 152 214 282',deck:'209 242 287 507A 547',
 stoneSill:'17 151B 152A 295A'
}))for(const num of numbers.split(' '))seen[num]=family;
function cameraStyle(b){
 const rows=views2026[b.num],family=seen[b.num];
 if(!rows||!family)return;
 const ring=b.rings[0],x=ring.reduce((s,p)=>s+p[0],0)/ring.length,z=ring.reduce((s,p)=>s+p[1],0)/ring.length;
 const wing=rows.reduce((a,r)=>Math.hypot(x-r[0],z-r[1])<Math.hypot(x-a[0],z-a[1])?r:a);
 if(Math.hypot(x-wing[0],z-wing[1])>48)return;
 const [id,heading]=wing[2][0],[lat,lon]=cameras2026[id];
 return [(lon+86.804)*111320*Math.cos(36.1445*Math.PI/180),(36.1445-lat)*111320,family,heading*Math.PI/180];
}
function supplementalFront(b){
 const family=supplemental[b.num]?.[0],ref=exteriorViews[b.num];
 if(!family||!ref?.[2])return;
 const [lat,lon,heading]=ref[0];
 return [(lon+86.804)*111320*Math.cos(36.1445*Math.PI/180),(36.1445-lat)*111320,family,heading*Math.PI/180]
}
const styles={
 glassGrid:{type:3,wall:'#627d85',bay:2.72,base:'#838785'},
 boardSiding:{type:1,wall:'#c2c2b6',bay:3.18,base:'#aaa59b'},
 concreteBlank:{type:3,wall:'#b8ac99',bay:4.2,base:'#99958f',blank:true},
 paleBrick:{type:0,wall:'#af997c',bay:3.70,base:'#a69885'},
 redSash:{type:0,wall:'#965e50',bay:3.13,base:'#aca698'},
 admissionsBrick:{type:0,wall:'#935d4b',bay:3.24,base:'#a19a89'},
 ingramBrick:{type:0,gothic:true,wall:'#a26d57',bay:3.35,base:'#bca991'},
 stoneSill:{type:0,wall:'#945e4e',bay:3.18,base:'#b6aa99'},
 balcony:{type:2,wall:'#9b6957',bay:4.19,base:'#aa9c89'},
 lowBrick:{type:0,wall:'#a06951',bay:4.18,base:'#a18f7e'},
 brickGlass:{type:2,wall:'#9a6556',bay:3.06,base:'#b1a998'},
 palePanel:{type:3,wall:'#b9b7ae',bay:3.55,base:'#aaa69e'},
 deck:{type:4,wall:'#bab4a9',bay:6.18,base:'#a69f94'}
};
export function photographedFront(b){
 if(b.base||b.undercroft||b.works||b.scienceShell||b.magnoliaShell)return;
 return westEndCameras[b.num]||observations[b.num+'/'+b.rings[0][0].join(',')]||cameraStyle(b)||supplementalFront(b);
}
export function facingStyle(obs,x,z,nx,nz){
 if(!obs)return;
 const cams=Array.isArray(obs[0])?obs:[obs];
 for(const [cx,cz,family,bearing] of cams){
  const dx=cx-x,dz=cz-z,d=Math.hypot(dx,dz);
  if(bearing!==undefined&&(-dx*Math.sin(bearing)+dz*Math.cos(bearing))<d*.72)continue;
  if(d<=54&&dx*nx+dz*nz>d*.36)return styles[family]
 }
}
