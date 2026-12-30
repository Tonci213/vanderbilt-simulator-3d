// All distances in metres in the Campus Viewer's east/south grid. Use the
// actual island in the sidewalk polygon, including its curved, southern tip.
import {recGrade} from './recGrade.js';
import {addBleachers} from './recBleachers.js';
import {pave} from './campusData.js';
const {cos,sin,PI,abs}=Math;
export const lawnOutline=pave.sidewalk.flat().find(r=>r.length===32&&r[0][0]===37.4&&r[0][1]===-283.3);
export const lawnTrees=[
 [-25,-360,17.8],[-29,-340,14.3],[-25,-326,15.2],[-12,-302,12.6],
 [-11,-376,19.1],[1,-381,17.6],[13,-360,13.1],[33,-333,14.9],
 [42,-313,18.7],[39,-298,12.8],[-4,-291,15.3]
];
// Protect the whole sweep of the lawn, including the ring of paths and the
// opening facing Rand. Athletic lawns and the forecourt are also kept clear.
export function keepOpen(x,z){
 if(x>=-39&&x<=52&&z>=-392&&z<=-266)return true;
 if(x< -630||x> -230||z<180||z>692)return false;
 const u=(x+400.86)*C+(z-445.4)*S,v=(z-445.4)*C-(x+400.86)*S;
 if(u>40&&u<138&&v>-261&&v<-180)return true;
 return u> -186&&u<144&&v> -181&&v<217;
}
// The Rec building, track, and practice courts share this campus axis.
// Fields 1 & 2 follow the Vanderbilt Campus Recreation map, p. 2.
// https://www.vanderbilt.edu/ohare/wp-content/uploads/sites/141/hfac_CampusRec.pdf
// https://vucommodores.com/camp-maps
// https://vucommodores.com/facilities-vanderbilt-track
// Lines, goals and fixtures are visual approximations within these boundaries.
const axis=.115913,C=cos(axis),S=sin(axis);
function grid(u,v,a=0){
 const x=-400.86+C*u-S*v,z=445.4+S*u+C*v,angle=a+axis,c=cos(angle),s=sin(angle);
 return {x,z,a:-angle,point:(u,v)=>[x+c*u-s*v,z+s*u+c*v]};
}
export const recEntrance=grid(-.1,-55).point(0,0);
// Mature shade along the field side of the Rec approach. The center is
// left open for the accessible gate, the two parked rentals and the camera.
export function recPlanting(tree,bush){
 // Screen the ends of the two southern pitches without covering a
 // spectator aisle, a street crossing or the open view between fields.
 const outer=grid(0,0);
 for(const [u,v] of [[-165,149],[-165,159],[-165,188],[-165,199],[-34,155],[-18,159],[-28,192],[-12,197],[116,157],[116,193],[116,202]]){
  tree(...outer.point(u,v),11+2*cos(u));
  for(const k of [-1,1])bush(...outer.point(u+k*1.58,v),.87);
 }
 const avenue=grid(0,-49.7);
 for(const [u,h] of [[-75,13],[-64,16],[-39,14],[-29,16],[-22.5,12],[-5.9,14],[12,13],[23,16],[33,13],[44,15],[54,12]]){
  tree(...avenue.point(u,.45*sin(u)),h);
  for(const t of [-1.9,-1.15,1.15,1.94])bush(...avenue.point(u+t,.63*sin(u)),.68+.16*cos(t*u));
 }
}
export const pitches=[
 {...grid(9,-116),id:'soccer',width:65,length:104},
 {...grid(51,174,PI/2),id:'field1',width:61,length:111},
 {...grid(-98,174,PI/2),id:'field2',width:61,length:111}
];
export const track=grid(-134,16.5);
const training=grid(-113,-122,PI/2);
// The 12 outdoor tennis courts reopened in 2026, north of the indoor hall.
// Adapt the spacing to leave the Campus Viewer sidewalk at u=69 passable.
// https://vucommodores.com/news/2026/03/22/vandy-united-celebrates-past-present-and-future-of-vanderbilt-tennis
export const courts=[-241,-203].flatMap(v=>[56,76.8,90,103.2,116.4,129.6].map(u=>grid(u,v)));
const white='#f8f5da',dark='#232d32',gold='#edc77a',steel='#75838a';
const rect=(u,v,w,d)=>[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]];
const arc=(u,v,r,start=0,end=2*PI,n=48)=>Array.from({length:n+1},(_,i)=>[u+r*cos(start+(end-start)*i/n),v+r*sin(start+(end-start)*i/n)]);
// Shared paint order for the map, 3D texture and Canvas world.
export function groundPolygons(fill){
 fill(lawnOutline,'#81a756');
 function field(f){
  const draw=(r,col=white,hole)=>fill(r.map(p=>f.point(...p)),col,hole?.map(p=>f.point(...p)));
  const strip=(u,v,w,d,col)=>draw(rect(u,v,w,d),col);
  const outline=(u,v,w,d,t=.34)=>draw(rect(u,v,w+t,d+t),white,rect(u,v,w-t,d-t));
  return {draw,strip,outline};
 }
 // Connect the approach from the field to the existing east-west sidewalk.
 {
  const {strip}=field(grid(0,-49.2));
  strip(0,-2,7.5,13.6,'#c4af95');
  strip(0,-2,6.72,13.6,'#d8c9b1');
  for(let i=-2;i<3;i++)strip(0,-2+i*2.32,6.72,.14,'#b7a38e');
 }
 for(const f of pitches){
  const {draw,strip,outline}=field(f),w=f.width,d=f.length;
  strip(0,0,w+6,d+6,'#598d42');
  for(let i=0;i<12;i++)strip(0,(i-5.5)*d/12,w,d/12+.04,i%2?'#76a950':'#6ba049');
  outline(0,0,w,d);strip(0,0,w,.34);draw(arc(0,0,9.34),white,arc(0,0,8.97));draw(arc(0,0,.49));
  for(const sign of [-1,1]){
   const y=sign*d/2;
   outline(0,y-sign*8.25,40.32,16.5);outline(0,y-sign*2.75,18.32,5.5);
   draw(arc(0,y-sign*11,.41));
   const cap=r=>arc(0,y-sign*11,r,-sign*PI/2-.9,-sign*PI/2+.9,16);
   draw([...cap(9.33),...cap(8.98).reverse()]);
   strip(0,y+sign*1,7.35,2,'#95b96a');
  }
 }
 // Eight lanes follow the surveyed track. The long straight on the west
 // continues past the bend for sprint starts. South end has the jump apron.
 {
  const {draw,strip}=field(track);
  const loop=r=>[...arc(0,-46,r,PI,2*PI,40),...arc(0,46,r,0,PI,40)];
  const red='#ad6252';
  draw(loop(42.5),red);strip(-37.6,4,9.8,125,red);
  draw(loop(32.6),'#6d9c4d');
  draw(arc(0,46,32.6,0,PI,40),red);
  for(let i=0;i<=8;i++){
   const r=32.6+i*1.22;
   draw(loop(r+.105),white,loop(r-.105));strip(-r,4,.21,125);
  }
  for(const v of [-45,45,55])strip(-37.45,v,9.8,.3);
  strip(-29,2,1.45,82,red);strip(-29,46,3.2,8.5,'#e6c58f');
  strip(28,-6,1.45,82,red);strip(28,-50,3.2,8.5,'#e6c58f');
  strip(-4,63,25,1.45,'#e7b89b');
  strip(17,-46,4.3,3,'#669fa5');
 }
 {
  const {strip,outline}=field(training);
  strip(0,0,53,116,'#548649');outline(0,0,48.8,109.72);
  for(const s of [-1,1])strip(0,s*50.28,48.2,8.76,'#39453a');
  for(let i=-10;i<=10;i++){
   strip(0,i*4.572,48.8,.27);
   for(const j of [-1,1])strip(j*5.7,i*4.572,1.6,.68);
  }
 }
 for(const court of courts){
  const {strip,outline}=field(court);
  strip(0,0,13.2,27,'#507e6b');strip(0,0,10.97,23.77,'#507a9b');
  outline(0,0,10.97,23.77,.23);outline(0,0,8.23,23.77,.23);outline(0,0,8.23,12.8,.23);
  strip(0,0,.21,12.8);strip(0,0,12.5,.35);
 }
}
export function paintCampusGrounds(c,lawnOnly=false){
 function path(pts){c.moveTo(...pts[0]);for(const pt of pts)c.lineTo(...pt);c.closePath()}
 c.save();
 function paint(r,color,hole){
  c.beginPath();path(r);if(hole)path(hole);c.fillStyle=color;c.fill('evenodd');
 }
 if(lawnOnly)paint(lawnOutline,'#81a756');else groundPolygons(paint);
 c.restore();
}
// floor=true is a solid at avatar height. Keep collision and appearance in
// sync across renderers. Fine netting and lamp reflectors drop out on Canvas.
export const fieldProps=[];
function fixture(f,u,y,v,w,h,d,color,floor=false,detail=false){
 const [x,z]=f.point(u,v);
 fieldProps.push({x,y:y+recGrade(x,z),z,w,h,d,a:f.a,color,floor,detail});
}
for(const f of pitches){
 const add=(...args)=>fixture(f,...args);
 for(const s of [-1,1]){
  const y=s*f.length/2;
  for(const side of [-1,1]){
   add(side*3.66,1.22,y,.15,2.44,.15,white,true);
   add(side*3.66,1.22,y+s*2,.094,2.44,.09,white,true);
   add(side*3.66,2.43,y+s,.1,.1,2,white);
   add(side*(f.width/2+.36),.82,y,.07,1.64,.07,white,false,true);
   add(side*(f.width/2+.64),1.45,y,.56,.34,.045,gold);
  }
  add(0,2.44,y,7.47,.16,.16,white);
  add(0,2.44,y+s*2,7.38,.09,.09,white);
  add(0,.08,y+s*2,7.38,.16,.11,white,true);
  for(let i=-9;i<=9;i++)add(i*.38,1.22,y+s*2,.025,2.44,.025,'#d7dcd5',false,true);
  for(let j=1;j<=6;j++)add(0,j*.36,y+s*2,7.32,.027,.027,'#d7dcd5',false,true);
 }
}
for(const s of [-1,1]){
 fixture(training,0,1.5,s*55,.31,3,.31,gold,true);
 fixture(training,0,3.05,s*55,5.64,.16,.16,gold);
 for(const side of [-1,1])fixture(training,side*2.77,6.05,s*55,.14,6,.14,gold);
}
// Short black sections along the end line frame the pedestrian opening.
// Separate spans leave access from the center and each side of the pitch.
const forecourt=grid(0,-58.53);
for(const [u,length] of [[-13.9,18],[14.1,18],[33.9,17]]){
 fixture(forecourt,u,1.17,0,length,.08,.095,dark,true);
 fixture(forecourt,u,.21,0,length,.071,.072,dark);
 for(let i=0;i<=length*3;i++){
  const post=i%6===0||i===length*3;
  fixture(forecourt,u-length/2+i/3,post?.65:.69,0,post?.095:.033,post?1.3:1.01,post?.095:.033,dark,false,!post);
 }
}
const varsity=pitches[0],frame=grid(0,0);
addBleachers((u,y,v,w,h,d,color,floor=false,detail=false)=>{
 const [x,z]=frame.point(u,v);
 fieldProps.push({x,y,z,w,h,d,a:frame.a,color,floor,detail});
});
for(const court of courts){
 fixture(court,0,.45,0,12.6,.9,.049,dark,true);fixture(court,0,.93,0,12.8,.06,.08,white);
}
function tower(f,u,v,h){
 const add=(...args)=>fixture(f,...args);
 add(u,h/2,v,.32,h,.32,steel,true);add(u,.76,v,.61,1.52,.61,dark,true);
 add(u,h,v,4.2,1.67,.35,dark);
 for(let i=-2;i<=2;i++)for(const j of [-1,1])add(u+i*.8,h+j*.39,v,.69,.68,.42,'#f3e9cf',false,true);
}
for(const s of [-1,1]){
 for(const v of [-47,47])tower(varsity,s*38,v,20);
 for(const f of pitches.slice(1))for(const side of [-1,1])tower(f,side*35.4,s*43,13.8);
 for(const side of [-1,1])tower(track,side*34,s*76,16.3);
}
// Convert the same local extents into a small set of Canvas silhouettes.
export function groundsFaces(face){
 for(const {x,y,z,w,h,d,a,color,detail} of fieldProps){
  if(detail)continue;
  const corner=(u,t,v)=>[x+u*cos(a)+v*sin(a),y+t,z-u*sin(a)+v*cos(a)];
  const ring=rect(0,0,w,d),lo=ring.map(([u,v])=>corner(u,-h/2,v)),hi=ring.map(([u,v])=>corner(u,h/2,v));
  face(hi,color);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([lo[i],lo[j],hi[j],hi[i]],color)}
 }
}
