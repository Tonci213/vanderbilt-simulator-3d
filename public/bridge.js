import {siteFloor} from './siteGround.js';
import {passageDetails,passageFinishes,brickStart,brickEnd,brickFace,stoneFace} from './godchauxPassage.js';
import {sculptureDetails} from './campusSculptures.js';
import {mathFront} from './stevensonQuad.js';
import {parkingEnclosure} from './oldGymCourt.js';
import {yardFences,yardRoofFaces} from './schoolYards.js';
import {deckLevel,magnoliaLevel} from './magnoliaBank.js';
import {nursingDetails} from './nursingWalk.js';
import {walkingTerrain} from './terrain.js';
// Crossing just south of Edgehill. Vanderbilt FIS routing nodes [363.7,56.5]
// and [383.1,58.8] fix the axis; u runs from MRB III to Magnolia Circle.
// The 2002 bridge and its two terraces sit above the 21st Avenue roadbed.
// Grades on both sides are adapted to the simulator's otherwise level ground.
// https://news.vanderbilt.edu/2002/08/14/21st-avenue-pedestrian-bridge-placement-scheduled-overnight-saturday-60229/
const {cos,sin,hypot,atan2,PI,abs,min,max}=Math;
import {angle,c,s,cx,cz,bridgeXY,bridgeUV} from './peabodyFrame.js';
export {bridgeXY,bridgeUV};
// FIS 293 (N Walkway) places the four piers 31.8 m apart. The west
// landing turns north along Med Center North, through the covered terrace
// of MRB III, then west to Godchaux and north toward Stevenson.
// Campus Viewer sidewalk IDs 31799, 29837, 30087, 28464, 28518 and 30154.
// https://news.vanderbilt.edu/2002/11/25/vanderbilt-university-dedicates-21st-avenue-pedestrian-bridge-dec-6-60149/
// https://structbio.vanderbilt.edu/sanders/Directions_to_Sanders_Lab.pdf
// The eastern steel approach meets the upper apron at u=58.2.
const W=1.60,left=-27.35,ramp=-36.3,right=58.2,span=15.9,level=deckLevel;
const west=-97.5,north=-116,plaza=-71.5;
export const landingWallStart=right,landingWallEnd=68.4,landingWallSide=-3.1;
// Street View, March 2026. Successive walking panoramas fix the centre of
// the gallery relative to FIS 293. The panorama position is the eye point.
export const stevensonCamera={lat:36.1443102,lon:-86.8001139,heading:306.0481525,pitch:-18.25816,pano:'SoMPYzyRqFPtSmwabSMjcw'};
const toMap=(lat,lon)=>[(lon+86.804)*111320*cos(36.1445*PI/180),(36.1445-lat)*111320];
export const stevensonSpawn=toMap(stevensonCamera.lat,stevensonCamera.lon);
const anchors=[
 [36.1445259,-86.8000695],[36.1444935,-86.8000788],[36.1444015,-86.8000984],
 [stevensonCamera.lat,stevensonCamera.lon],[36.1442194,-86.8001280],
 [36.1441299,-86.8001401],[36.1440424,-86.8001511]
].map(([lat,lon])=>bridgeUV(...toMap(lat,lon)));
const stations=[[left,plaza+W],...anchors,[left,-W]];
function shiftAt(u,v){
 if(abs(u-left)>7||v<=stations[0][1]||v>=-W)return 0;
 const i=stations.findIndex(a=>a[1]>=v);
 const [x,z]=stations[i-1],[a,b]=stations[i];
 return (x+(a-x)*(v-z)/(b-z)-left)*min(1,(7-abs(u-left))/3);
}
function deckLocal(x,z){
 const [u,v]=bridgeUV(x,z);
 return [u-shiftAt(u,v),v];
}
const pier=2.115,pierWidth=1.32;
// The city approved an 8 ft path. W measures to the outside steel, not
// to the hand grips. Keep the upper route and the underpass independent.
// https://filetransfer.nashville.gov/mc/resolutions/term_1999_2003/rs2001_863.htm
const clearHalf=8*.3048/2,handrail=clearHalf+.105;
const innerEdge=u=>clearHalf+min(1,max(0,(abs(u)-span)/2.4))*(W-.245-clearHalf);
// March 2026 walking views 0wpFzZFqYf8nbxz-YnRDKw and qV3UIghCQPDMCqm9Hnhd4w:
// the head opens off the east side of the gallery. The flight descends south,
// parallel to the avenue. Riser heights fit the simulated street datum.
const inner=left+W,outer=inner+2.18,stairAxis=(inner+outer)/2;
const stairHead=-49,landingHead=-62.9,stairExit=-32.3;
const galleryPoint=(u,v)=>bridgeXY(u+shiftAt(u,v),v);
const treads=[];
let stairFoot=stairHead;
for(let i=0;i<34;i++){
 const run=i===17?1.72:.34;
 treads.push({a:stairFoot,b:stairFoot+run,y:level*(34-i)/34});
 stairFoot+=run;
}
const landingV=stairHead-1.45;
export const terraceEntry=galleryPoint(left,landingV);
export const terraceStairs=[galleryPoint(stairAxis,landingV),galleryPoint(stairAxis,stairExit)];
export const terraceSidewalk=bridgeXY(-16.8,stairExit);
function stairBay(u,v){
 return u>inner&&u<=outer&&v>=landingHead&&v<=stairExit+.001;
}
export function onTerraceStairs(x,z){
 return stairBay(...deckLocal(x,z));
}
const junctions=[[west,north],[west,plaza],[left,plaza],[left,0],[-span,0],[0,0],[span,0],[right,0]].map(a=>bridgeXY(...a));
export const bridgeTrail=[...[[36.1451246,-86.8007922],[36.145034,-86.80080]].map(([lat,lon])=>toMap(lat,lon)),
 ...[[-98.6,-96.06],[-103.36,-85.32],[-98.86,-73.67]].map(p=>bridgeXY(...p)),
 ...junctions.slice(1,3),...anchors.map(p=>bridgeXY(...p)),...junctions.slice(3)];
export const nearBridge=(x,z,r=10)=>{
 if(x<279-r||x>435+r||z< -73-r||z>70+r)return false;
 const [u,v]=deckLocal(x,z),w=r+W;
 return (abs(v)<w&&u>left-w&&u<right+r)||(abs(u-left)<w&&v>plaza-w&&v<w)
    ||(abs(v-plaza)<w&&u>west-w&&u<inner+r)||(u>inner-r&&u<outer+r&&v>landingHead-r&&v<stairExit+r)||(abs(u-west)<w&&v>north-r&&v<plaza+w);
};
function entry(east){
 const spawn=bridgeXY(east?21:-24),front=bridgeXY(east?10:-10);
 const names=['21st Avenue Pedestrian Bridge','Jembatan Peabody','Puente peatonal de Peabody'];
 return {id:east?'bridgeEast':'bridgeWest',name:names[0],names,spawn,front,door:spawn,x:spawn[0],z:spawn[1],
  h:4,back:15,w:3,d:3,a:-angle,yaw:angle+(east?-PI/2:PI/2),
  google:'https://www.google.com/maps/search/?api=1&query=36.143981,-86.799857',
  url:'https://news.vanderbilt.edu/2002/11/25/vanderbilt-university-dedicates-21st-avenue-pedestrian-bridge-dec-6-60149/'};
}
export const bridgeEast=entry(true),bridgeWest=entry(false);
function surface(u,v=0){
 if(v<-W){
  if(stairBay(u,v))return treads.find(t=>v<t.b)?.y||0;
  return level;
 }
 // The eastern steel approach is nearly level above the bank. The
 // ground catches up on the Peabody side beyond the open truss bays.
 if(u>span)return Math.max(0,level-magnoliaLevel(u,v));
 return level+.57*max(0,1-(u/span)**2);
}
export function bridgeHeight(x,z){
 if(x<279||x>435||z< -73||z>70)return 0;
 const [u,v]=deckLocal(x,z);
 if(u>=-70.35&&u<=-30.65&&v>=((u<=brickEnd)?brickFace:plaza-W)&&v<=stoneFace)return level;
 if(abs(v)<=W&&u>=left-W&&u<=right||abs(u-left)<=W&&v>=plaza-W&&v<=W||
    abs(v-plaza)<=W&&u>=west-W&&u<=inner+1e-6||stairBay(u,v))return surface(u,v);
 return 0;
}
export function floorOf(actor){
 return actor.belowBridge?0:bridgeHeight(actor.x,actor.z)||walkingTerrain(actor.x,actor.z)||((!actor.mode||['walk','bike','scooter','skate'].includes(actor.mode))&&!actor.tourVehicle?siteFloor(actor.x,actor.z,actor.siteElevation):0);
}
// Use separate lower and upper navigation surfaces at the actual overpass.
// Never let a student leave the deck through a guardrail, even at a corner.
// March 2026 panorama nU6mZO6pze1JdSIJ8LvymA, facing north.
// Stone panels replace the last stretch of metal railing and return
// along the exposed east side to the end wall of the covered gallery.
const parapetStart=inner-13.8,parapetThickness=.36,parapetHeight=1.04;
const parapetEdges=[
 [parapetStart,plaza-W,inner,plaza-W],[inner,plaza-W,inner,landingHead]
];
const terraceEdges=[
 [brickEnd,plaza-W,parapetStart,plaza-W],
 ...parapetEdges,[inner,stairHead,inner,-W],
 [left-W,plaza+W,left-W,W],
 [inner,landingHead,outer,landingHead],[outer,landingHead,outer,stairFoot]
];
const edges=[...terraceEdges,[inner,-W,right,-W],[left-W,W,right,W]];
// Split at the survey stations. The solids, visible pickets and height
// surface use the same open side entrance from the level promenade.
function edgeSections([a,b,e,f]){
 if(b===f)return [[a,b,e,f]];
 const cuts=[b,...stations.map(p=>p[1]).filter(v=>v>b&&v<f),f];
 return cuts.slice(1).map((v,i)=>[a,cuts[i],e,v]);
}
function edgeWall([a,b,e,f],width,top){
 const start=galleryPoint(a,b),end=galleryPoint(e,f);
 const dx=end[0]-start[0],dz=end[1]-start[1];
 return [(start[0]+end[0])/2,(start[1]+end[1])/2,width,hypot(dx,dz),atan2(dx,dz),top];
}
export const bridgeWalls=[
 ...[[brickStart,brickFace,brickEnd,brickFace],[-70.35,stoneFace-.43,-30.65,stoneFace-.43]].map(edge=>edgeWall(edge,.10,level+4.8)),
 ...terraceEdges.flatMap(edge=>{
  const stone=parapetEdges.includes(edge);
  return edgeSections(edge).map(section=>edgeWall(section,stone?parapetThickness+.03:.13,level+(stone?parapetHeight:.5)));
 }),
 ...[
  [(inner-span)/2,-W,-span-inner,.17],[((left-W)-span)/2,W,-span-(left-W),.17],
  ...[-W,W].map(v=>[(span+right)/2,v,right-span,.17]),
  [(landingWallStart+landingWallEnd)/2,landingWallSide,landingWallEnd-landingWallStart,.35],
  [right-.36,-W-1.015,.11,2.26],
  ...[-span,span].flatMap(u=>[-pier,pier].map(v=>[u,v,pierWidth,pierWidth]))
 ].map(([u,v,w,d])=>[...bridgeXY(u,v),w,d,-angle,Math.max(.1,surface(u,v))+.5])
];
function railing(u,v,r){
 for(const [a,b,e,f] of edges){
  if(hypot(u-min(e,max(a,u)),v-min(f,max(b,v)))<r+.09)return true;
 }
 if(u>left+W&&u<right&&abs(abs(v)-innerEdge(u))<r+.012)return true;
 for(const a of [-span,span])if(abs(a-u)<.67+r&&abs(abs(v)-pier)<.67+r)return true;
 return false;
}
export function bridgeRail(x,z,r=.42){
 if(!nearBridge(x,z,r+1))return false;
 return railing(...deckLocal(x,z),r)
}
export function bridgeStep(actor,x,z,r=.42){
 if(!nearBridge(x,z,r+1)){actor.belowBridge=false;return true}
 const [u,v]=deckLocal(x,z);
 if(abs(u)<span-.84-r){
  if(actor.belowBridge||!floorOf(actor)){
   actor.belowBridge=abs(v)<W+1+r;
   return true;
  }
 }
 if(actor.belowBridge&&abs(v)<W+r+.1)return false;
 if(railing(u,v,r))return false;
 actor.belowBridge=false;
 return true;
}
// Share a single set of deck / truss profiles between WebGL and Canvas.
// The masonry, mesh, diagonal pattern, crest, traffic heads and lanterns
// follow these views from the road, the east abutment and the deck.
// https://www.conteches.com/media/bespoeuc/vanderbilt_tn_continental_img_1.jpg
// https://news.vanderbilt.edu/files/20201112JR001-1600.jpg
// https://vumc-reporter.s3.amazonaws.com/uploads/Pedestrian_bridge_Walking_Day.jpg
// https://www.nashvillesmls.com/uploads/agent-1/music-row-schools.jpg
// Street-facing beam, exposed soffit and traffic signal brackets:
// https://travelbug-susan.blogspot.com/2019/04/nashville-music-row-belmont-mansion.html
const steel='#64717e',rim='#909ba6',steelDark='#384550',iron='#25262a';
const galleryStone='#b9b6ac';
const brick='#7c453d',stone='#e1d6be',slab='#ddcebd',gold='#f0c996',bronze='#282326';
// Side elevation from 21st. The clear height of the central bay is
// just over its width to either side. The medallion sits below its crest.
// https://news.vanderbilt.edu/2024/11/07/nomination-process-underway-for-young-alumni-trustee-program-nominations-due-nov-22/
const archRise=2.265;
const truss=u=>level+1.49+archRise*(1-(u/span)**2);
const center=.86,bay=(span-center)/5,archW=W+.09;
const divisions=Array.from({length:6},(_,i)=>center+bay*i);
const chord=[...divisions.map(x=>-x).reverse(),...divisions];
const crestEnd=divisions[2];
export function bridgeParts(draw,sign,lite=false){
 const align=([u,y,v])=>[u+shiftAt(u,v),y,v];
 const piece=(color,a,b,h,d)=>draw(color,align(a),align(b),h,d);
 const box=(col,u,y,v,w,h,d)=>piece(col,[u-w/2,y,v],[u+w/2,y,v],h,d);
 function column(u,v,foot,top,w){
  box(brick,u,(top+foot)*.5,v,w,top-foot,w);
  const base=min(.69,(top-foot)*.27);
  box('#ae9e87',u,foot+base*.5,v,w+.08,base,w+.08);
  if(!lite)for(let j=0;j<3;j++)box('#cfc2a8',u,foot+base*(j+.5)/3,v,w+.091,base*.328,w+.091);
  for(const [dy,d,h] of [[-.18,.044,.21],[-.05,.112,.076],[.024,.24,.078],[.11,.114,.096]])box(stone,u,top+dy,v,w+d,h,w+d);
 }
 function portal(u,k){
  const v=k*pier,top=level+3.34;
  column(u,v,0,top,pierWidth);
  // Narrow vertical brick returns and recessed central panels on the
  // roadside towers, below the continuous stone belt.
  if(!lite){
   const height=top-2.28;
   for(const d of [-1,1]){
    // The limestone courses are offset around the foot of each pier.
    // Tapered corbels step out under the coping at all four corners.
    for(let n=0;n<3;n++){
     const h=.115+n*.23;
     box('#8e816f',u+(n-1)*d*.22,h,v+d*.707,.013,.221,.009);
     box('#8e816f',u+d*.709,h,v-(n-1)*d*.22,.009,.221,.014)
    }
    for(let n=0;n<4;n++){
     const lip=.681+n*.018,shade=n===0?'#b9ac95':stone;
     box(shade,u,top-.266+n*.05,v+d*lip,lip*2,.05,.037);
     box(shade,u+d*lip,top-.266+n*.05,v,.037,.05,lip*2)
    }
    // A narrow shadow reveal at the middle of each street face.
    box('#502f2c',u,.69+height/2,v+d*.661,.034,height,.018);
    box('#502f2c',u+d*.661,.69+height/2,v,.018,height,.034);
    box('#ebddc3',u+d*.67,top-1.306,v,.062,.08,1.04);
    box('#ebddc3',u,top-1.306,v+d*.67,1.04,.08,.062);
    box('#9d907c',u+d*.69,top-1.48,v,.014,.206,.014);
    box('#9d907c',u,top-1.48,v+d*.69,.014,.206,.014);
    box('#ad9e86',u+d*.684,top-.178,v,.018,.172,.015);
    box('#ad9e86',u,top-.178,v+d*.684,.015,.172,.018);
   }
   box('#674134',u,top-1.608,v,1.344,.061,1.344);
   box('#afa188',u,top-.098,v,1.457,.025,1.457);
  }
  // An uninterrupted stringcourse below a limestone V panel. Flanking
  // brick quoins continue up to the projecting stone cap.
  box(stone,u,top-1.48,v,1.38,.21,1.38);
  // The carved V faces the road. The returns on the short ends are
  // blank ashlar. A second panel backs the lamp on the walkway.
  for(const side of [-1,1]){
   box(stone,u+.661*side,top-.819,v,.042,1.11,.93);
   box(stone,u,top-.819,v+side*.661,.93,1.11,.042);
   if(!lite){
    box('#b6a88e',u+.683*side,top-.31,v,.012,.063,.93);
    box('#b6a88e',u,top-.31,v+side*.683,.93,.063,.012);
   }
  }
  sign('V',u,top-.82,v+k*.695,.816,.84,k>0?0:PI,'stone');
  // The four black lanterns face the walkway, one inside each tower.
  const t=v-k*.831,l=top-.805;
  box(iron,u,l,v-k*.704,.211,.67,.054);
  box(iron,u,l,t,.31,.566,.241);
  // Window-colour swatches use the campus day/night lamp shader.
  box('#283c46',u,l,t,.322,.441,.254);
  if(!lite){
   box('#385969',u,l,t-k*.13,.277,.286,.012);
   for(const side of [-1,1])box('#385969',u+side*.161,l,t,.012,.296,.215)
  }
  if(!lite){
   for(const su of [-1,1])for(const sv of [-1,1])
    box(iron,u+.152*su,l,t+.122*sv,.025,.49,.024);
   for(const dy of [-.238,-.156,.163,.235])box(iron,u,l+dy,t,.333,.024,.267);
   for(let j=0;j<4;j++)box(iron,u,l+.28+j*.036,t,.398-j*.086,.04,.31-j*.066);
   for(const a of [-1,1]){
    piece(iron,[u-.14,l+a*.151,t-k*.137],[u+.14,l-a*.151,t-k*.137],.018,.016);
    for(const d of [-1,1])piece(iron,[u+a*.151,l-.152,t-d*.119],[u+a*.151,l+.152,t+d*.119],.018,.016);
   }
   box(iron,u,l-.303,t,.236,.05,.209);
   box(iron,u,l-.353,t,.083,.069,.08);
   box(iron,u,l+.452,t,.063,.08,.06);
  }
 }
 // The lawn-level walk behind Godchaux meets the second-floor gallery.
 // The MRB III stair descends inside the gallery and exits at its south end.
 function terrace(){

  const guards=(p,q,h1,h2)=>{
   for(const h of [.15,1.09]){
    piece(iron,[p[0],h1+h,p[1]],[q[0],h2+h,q[1]],.055,.067);
   }
   box(steelDark,p[0],h1+.528,p[1],.096,1.14,.096);
   if(p[0]===inner&&q[0]===inner&&p[1]>=stairHead&&q[1]>p[1]){
    piece('#bcb4a4',[inner,h1+.073,p[1]],[inner,h2+.073,q[1]],.146,.19);
    piece(iron,[inner,h1+.87,p[1]],[inner,h2+.87,q[1]],.041,.044);
    const bays=Math.ceil((q[1]-p[1])/(lite?.22:.14));
    for(let i=1;i<bays;i++)box(iron,inner,h1+.61,p[1]+(q[1]-p[1])*i/bays,.034,.94,.034);
   }else if(!lite){
    piece('#535854',[p[0],h1+1.133,p[1]],[q[0],h2+1.133,q[1]],.045,.077);
    for(let i=1;i<6;i++)box(steelDark,p[0]+(q[0]-p[0])*i/6,h1+.61+(h2-h1)*i/6,p[1]+(q[1]-p[1])*i/6,.023,.91,.023);
   }
  };
  // The west-end promenade crosses the landscaped roof at grade.
  // The X-braced steel span starts on the far side of MRB III.
  // Deck beneath the two upper wings. Shallow transverse seams and warm
  // downlights help distinguish the path from walls and overhead stories.
  const front=west-W,end=left+W;
  for(let i=0;i<32;i++){
   const a=front+(end-front)*i/32,b=front+(end-front)*(i+1)/32;
   box(b>parapetStart?galleryStone:slab,(a+b)/2,level-.13,plaza,b-a,.26,2*W+.08);
   if(!lite)box('#958b79',a,level+.005,plaza,.021,.009,2*W);
   const l=max(a,brickEnd),r=min(b,parapetStart);
   if(r>l)guards([l,plaza-W],[r,plaza-W],level,level);
   const lo=max(a,-70.35),hi=min(b,-30.65);
   if(hi>lo){
    box(galleryStone,(lo+hi)/2,level-.132,(plaza+W+stoneFace+.30)/2,hi-lo,.26,stoneFace+.30-plaza-W+.035);
    const endAt=min(hi,brickEnd);
    if(endAt>lo)box(galleryStone,(lo+endAt)/2,level-.132,(brickFace+plaza-W)/2,endAt-lo,.26,plaza-W-brickFace+.035);
   }
  }

  // The west corner has an open inside return for walkers heading east.
  for(let i=0;i<16;i++){
   const v=plaza+W+(ramp-plaza-W)*i/16,w=plaza+W+(ramp-plaza-W)*(i+1)/16;
   piece(galleryStone,[left,level-.13,v],[left,level-.13,w],.26,2*W+.08);
   box('#969287',left,level+.003,v,W*2,.006,.016);
   piece('#969287',[left+.25,level+.003,v],[left+.25,level+.003,w],.006,.014);
   if(v< -64)guards([left-W,v],[left-W,min(w,-64)],level,level);
   if(w>stairHead)guards([inner,max(v,stairHead)],[inner,w],level,level);
  }
  // A continuous core closes the joints between the full stone panels.
  // The coping and the two wall faces meet flush at the outside corner.
  for(const [a,b,e,f] of parapetEdges.flatMap(edgeSections)){
   const across=b===f,half=parapetThickness/2;
   const start=across?a:b===plaza-W?b+half:b;
   const end=across?e+half:f;
   const point=(t,h)=>across?[t,level+h,b]:[a,level+h,t];
   const panels=Math.max(1,Math.round((end-start)/1.45));
   for(let i=0;i<panels;i++){
    const lo=start+(end-start)*i/panels,hi=start+(end-start)*(i+1)/panels;
    piece('#89857e',point(lo,.38),point(hi,.38),1.10,parapetThickness-.018);
    piece(['#b9b1a2','#bdb5a7','#b7afa2'][i%3],point(lo+.009,.39),point(hi-.009,.39),1.02,parapetThickness);
    piece('#777570',point(lo,.955),point(hi,.955),.148,parapetThickness+.014);
    piece('#c8bfb0',point(lo+.008,.974),point(hi-.008,.974),2*(parapetHeight-.974),parapetThickness+.075);
   }
  }
  // At the west screen the rail stops and the pale masonry returns
  // directly to the wall; close the short seam rather than add pickets.
  piece('#cfc7b8',[left-W-.14,level+.55,-64],[left-W-.14,level+.55,-63.3],1.1,.28);
  // March 2026, facing north from SoMPYzyRqFPtSmwabSMjcw. The public
  // passage has a continuous pale ceiling, screened bays on the west and
  // open views toward the avenue between the piers on the east.
  const bayLength=4.50,screen=left-W-.14;
  function galleryLamp(u,v){
   box(iron,u,level+3.65,v,.14,.54,.16);
   box('#e3d9bb',u+.032,level+3.65,v,.14,.40,.122);
   for(const h of [3.40,3.90])box(iron,u+.023,level+h,v,.17,.065,.18);
  }
  for(let i=0;i<6;i++){
   const v=-38.55-i*bayLength,w=screen;
   box('#cfc7b8',w,level+2.46,v,.28,4.92,bayLength);
   for(const h of [1.05,3.88])box('#9e978b',w+.148,level+h,v,.018,.027,bayLength);
   box('#a29c91',w+.15,level+2.45,v+2.23,.02,4.89,.025);
   if(i===0||i===3||i===4){
    box('#374444',w+.152,level+2.60,v,.045,2.35,3.38);
    const rows=lite?6:13,cols=lite?8:16;
    for(let j=0;j<=rows;j++)box('#687671',w+.19,level+1.45+j*2.30/rows,v,.042,.044,3.33);
    for(let j=0;j<=cols;j++)box('#65726e',w+.19,level+2.60,v-1.65+j*3.30/cols,.042,2.34,.035);
   }else if(i===1){
    box('#8a8982',w+.15,level+1.09,v,.05,2.18,.97);
    box('#b5b2a7',w+.18,level+1.06,v,.042,2.10,.87);
   }
   box('#cfc7b9',left+1.65,10.64,v,7.1,.22,bayLength+.025);
   if(i%2===0)galleryLamp(w+.22,v+1.93);
  }
  // The upper landing is flush with the level walk. Seen looking north,
  // the divider stays horizontal on the left of the stair opening.
  const width=outer-inner;
  // Follow the same surveyed bends as the adjoining aisle. One long
  // rectangular slab would leave a gap at the entrance to the landing.
  const cuts=[landingHead,...stations.map(p=>p[1]).filter(v=>v>landingHead&&v<stairHead),stairHead];
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i];
   piece(galleryStone,[stairAxis,level-.105,a],[stairAxis,level-.105,b],.208,width+.045);
   piece('#c4bdae',[outer,level+.46,a],[outer,level+.46,b],.92,.28);
   piece('#91897d',[outer,level+.91,a],[outer,level+.91,b],.05,.30);
   piece('#d2cbbb',[outer,level+.955,a],[outer,level+.955,b],.075,.37);
  }
  for(let v=landingHead+1.9;v<stairHead;v+=2)box('#a9a294',stairAxis,level+.002,v,width,.005,.014);
  box('#c9c3b7',stairAxis,level+2.38,landingHead,width,4.76,.34);
  for(const h of [1.18,1.31,2.63,3.56])
   box('#a59c8e',stairAxis,level+h,landingHead+.171,width,.019,.012);
  // Four open bays on the avenue elevation, with the centre pier beside
  // the first riser. The inner faces carry dark sconces and two shadow joints.
  for(let i=0;i<5;i++){
   const v=-36.65-i*6.55,u=outer+.75;
   box('#cfc7b9',u,level+2.40,v,1.52,4.80,1.51);
   box('#c6beae',u,level+.18,v,1.55,.36,1.54);
   for(const h of [.37,1.18,1.31,3.56])
    box('#aaa295',u,level+h,v,1.525,.022,1.52);
   galleryLamp(u-.79,v);
  }
  // The outside cheek follows the slope. A separate dark handrail is
  // fixed to its inside face, clear of the foot and head of the stairs.
  for(const [i,{a,b,y}] of treads.entries()){
   const v=(a+b)/2,run=b-a;
   box('#aea797',stairAxis,y/2,v,width,y,run+.003);
   box('#c9c3b7',stairAxis,y-.036,v,width+.012,.072,run);
   if(!lite)box('#aaa394',stairAxis,y+.002,b-.022,width-.035,.006,.036);
   const next=treads[i+1]?.y||0;
   piece('#c8c0b0',[outer,y+.47,a],[outer,next+.47,b],.99,.32);
   piece('#d3cabb',[outer,y+.99,a],[outer,next+.99,b],.075,.38);
   piece('#323437',[outer-.25,y+.86,a],[outer-.25,next+.86,b],.055,.060);
   if(i%4===0){
    box(iron,outer-.19,y+.77,a,.15,.06,.065);
    box(iron,outer-.25,y+.81,a,.046,.12,.054);
   }
   box('#c3bcaf',inner,(level+y)/2,v,.19,max(.10,level-y),run+.004);
  }
  piece('#323437',[outer-.25,level+.86,stairHead-.65],[outer-.25,level+.86,stairHead],.055,.060);
  box('#bdb6a7',stairAxis,-.043,(stairFoot+stairExit)/2,width,.09,stairExit-stairFoot);
  for(const x of [-58,-41,left]){
   for(const k of [-1,1]){
    if(x===west&&k===-1||x===left&&k===1)continue;
    column(x,plaza+k*1.19,0,level-.54,.61);
   }
   // The middle of the crossbeam is hidden directly under the slab.
   // Canvas sorts polygons by distance, so keep only its exposed ends there.
   if(lite){
    for(const k of [-1,1])box(steelDark,x,level-.38,plaza+k*1.63,.74,.25,.06);
   }else box(steelDark,x,level-.38,plaza,.74,.25,3.32);
  }
 }
 terrace();
 passageDetails(box,lite,level);
 // A low curb and short black fence separate the lawn from the colonnade.
 for(let i=0;i<8;i++){
  const a=-96+i*3.55,b=a+3.55,v=plaza-2.70;
  box('#918975',(a+b)/2,level+.13,v,b-a,.26,.24);
  piece(iron,[a,level+.91,v],[b,level+.91,v],.047,.06);
  box(iron,a,level+.58,v,.06,.79,.06);
 }
 // Low planted bed retained by the concrete lip north of the colonnade.
 // Keep its inner edge and both ends clear of the two walking routes.
 for(let i=0;i<9;i++){
  const u=-94.9+i*2.98,v=plaza-5.28;
  box('#706f54',u,level-.095,v,2.99,.13,4.78);

 }
 // March 2026 walking panoramas looking along the MRB III north colonnade.
 // Its pale pier faces, overhead beams and recessed windows border the lawn.
 for(let i=0;i<8;i++){
  const u=-105.35+i*4.55,front=plaza+2.22;
  box('#c9c1b4',u,level+2.26,front+.18,4.57,4.52,.32);
  box('#8b877e',u+.2,level+2.16,front+.01,3.57,2.31,.15);
  box(i%4===0?'#4a5d68':'#586f76',u+.2,level+2.15,front-.085,3.41,2.14,.069);
  box('#a5aaa4',u+.2,level+2.84,front-.14,3.44,.056,.061);
  for(const k of [-1,0,1])box('#a9aaa2',u+.2+k*1.04,level+2.14,front-.14,.061,2.17,.071);
  box('#bfb9ac',u+2.12,level+2.22,front-.46,.62,4.43,1.28);
  // One continuous soffit, with inset joint lines and a slim outer fascia.
  box('#aa9e8b',u,level+4.342,plaza-1.89,4.54,.09,.14);
  box('#b8ad99',u+2.24,level+4.349,plaza+.58,.045,.024,4.96);
  // Close the strip between the deck and the recessed windows. Keep a sill
  // and a masonry base underneath the glass instead of exposed lower glazing.
  box(galleryStone,u,level-.061,plaza+1.98,4.55,.20,1.18);
  box('#b4ab99',u,level+.23,front-.08,4.55,.46,.24);
  box('#d7cbb6',u+.2,level+1.065,front-.10,3.56,.105,.23);
  if(i%2===0){
    box('#968d7f',u,level+4.327,plaza+.55,.56,.045,.23);
    box('#e5ddc5',u,level+4.301,plaza+.55,.43,.018,.14);
  }

 }
 if(lite){
  for(let i=0;i<8;i++)box('#d4ccbd',-105.35+i*4.55,level+4.50,plaza+.57,4.55,.29,5.07);
 }else box('#d4ccbd',-89.425,level+4.50,plaza+.57,36.40,.29,5.07);
 // Each landing, riser and railing is shared by the two world renderers.
 const worldBeam=(col,a,b,h,d)=>{
  const local=([x,y,z])=>{const [u,v]=bridgeUV(x,z);return [u,y,v]};
  draw(col,local(a),local(b),h,d)
 };
 sculptureDetails(worldBeam);
 nursingDetails(worldBeam,lite);parkingEnclosure(worldBeam,lite);mathFront(worldBeam);
 // The first sections adjoining both abutments have open sides, a dark
 // X-braced fascia, smaller floor beams and a separate inner picket railing.
 function rampSection(a,b,north){
  const point=(t,above,side)=>north?[left+side,surface(left,t)+above,t]:[t,surface(t)+above,side];
  const mid=(a+b)/2,height=point(mid,0,0)[1];
  const open=!north&&a>=span||height>2.92;
  piece(slab,point(a,-.116,0),point(b,-.116,0),.234,2*W+.08);
  if(!lite){
   const [u,y,v]=point(a,.003,0);
   box('#958b79',u,y,v,north?W*2:.016,.011,north?.016:W*2);
  }
  for(const k of [-1,1]){
   if(open){
    piece(steelDark,point(a,-.24,k*W),point(b,-.24,k*W),.266,.147);
    piece(steel,point(a,1.184,k*W),point(b,1.184,k*W),.086,.108);
    for(const up of [0,1])piece(steel,point(a,up*1.21-.06,k*W),point(b,(1-up)*1.21-.06,k*W),.072,.087);
    const [u,y,v]=point(a,.55,k*W);
    box(steelDark,u,y,v,.095,1.33,.095);
    if(!lite){
     const [x,h,z]=point(mid,.55,k*W);
     box(iron,x,h,z,.103,.13,.103);
     piece(rim,point(a,1.235,k*W),point(b,1.235,k*W),.014,.071);
    }
   }else if(height>.13){
    piece(brick,point(a,-.34,k*W),point(b,-.34,k*W),.38,.14);
    if(north)box(brick,left+k*W,height*.44,mid,.13,height*.954,b-a+.01);
    else box(brick,mid,height*.44,k*W,b-a+.01,height*.954,.13);
   }
   const rail=t=>k*(north?W-.14:innerEdge(t)+.105);
   for(const y of [.115,1.086])piece(iron,point(a,y,rail(a)),point(b,y,rail(b)),.051,.056);
   const num=Math.ceil((b-a)/(lite?.31:.147));
   for(let j=0;j<num;j++){
    const f=a+j*(b-a)/num;
    const [u,y,v]=point(f,.554,rail(f)),t=j?.022:.052;
    box(iron,u,y,v,t,j?.948:1.112,t);
   }
   if(!lite)piece('#56565a',point(a,1.124,rail(a)),point(b,1.124,rail(b)),.023,.061);
  }
 }
 const run=(a,b,n,north)=>{for(let i=0;i<n;i++)rampSection(a+(b-a)*i/n,a+(b-a)*(i+1)/n,north)};
 run(ramp,-W,19,true);run(left+W,-span,6,false);run(span,right,27,false);
 box(slab,left,level-.112,0,W*2+.092,.228,W*2+.092);
 for(const k of [-1,1]){
  for(const step of [.11,1.108]){
   if(k===1)box(iron,left,level+step,W,2*W,.062,.057);
   else box(iron,left-W,level+step,0,.057,.062,2*W)
  }
  const num=lite?2:22;
  for(let i=0;i<=num;i++){
   const t=-W+2*W*i/num;
   box(iron,k===1?left+t:left-W,level+.553,k===1?W:t,.034,1.1,.034)
  }
  box(steelDark,k===1?left:left-W,level-.245,k===1?W:0,k===1?2*W:.17,.31,k===1?.17:2*W);
 }
 // March 2026 panorama at the eastern landing looking toward Magnolia
 // Circle: the exposed bridge retains its original steel protection, but
 // the adjacent left walkway has a low brick wall and stone coping.
 // Leave the pedestrian connection farther east open.
 box('#b6a18f',(landingWallStart+landingWallEnd)/2,.01,-.55,landingWallEnd-landingWallStart,.04,5.04);
 for(let i=0;i<8;i++){
  const a=landingWallStart+(landingWallEnd-landingWallStart)*i/8,b=landingWallStart+(landingWallEnd-landingWallStart)*(i+1)/8;
  piece('#935d50',[a,.24,landingWallSide],[b,.24,landingWallSide],.48,.35);
  piece('#c1b9a8',[a,.51,landingWallSide],[b,.51,landingWallSide],.12,.44);
  if(!lite)for(const h of [.12,.25,.38])piece('#b48774',[a,h,landingWallSide],[b,h,landingWallSide],.018,.356);
 }
 // Fieldstone at street level, raised lawn and brick garden enclosure
 // behind the east portal, seen from 1202 21st Avenue South.
 for(let i=0;i<12;i++){
  const u=15.1+i*1.45, h=.48+i*.055;
  box('#5c5b50',u,h/2,7.1,1.46,h,7.4);
  box('#82885d',u,h+.005,7.1,1.47,.045,7.43);
  for(let j=0;j<3;j++)box(j%2?'#8f8975':'#a19982',u,h*(j+.5)/3,3.38,1.41,h*.30,.17);
 }
 for(let i=0;i<11;i++){
  const u=32.6+i*1.51;
  box(brick,u,.49,7,1.515,.98,.32);
  box('#b7aa8c',u,1.04,7,1.52,.12,.40);
 }
 // Exterior play court visible south of the Magnolia landing. March 2026
 // pairs TdhELgGiaBN2Jhfuzp-FVg / ApG6oFz01e268gQ0PTrCaQ locate the
 // blue platform and green shelter separately from the long Finan garden.
 yardFences(box,lite);
 const playY=0,deckBlue='#524d9c',playTeal='#367c82';
 box('#b59e7c',42.5,playY+.035,21.8,22.8,.075,17);
 const sx=37.6,sz=22.5;
 for(const x of [-1.4,1.4])for(const z of [-.93,.93]){
  box(deckBlue,sx+x,playY+1.37,sz+z,.13,2.74,.13);
 }
 box('#595571',sx,playY+1.09,sz,3.01,.18,2.02);
 for(let i=0;i<10;i++)box(deckBlue,sx-1.27+i*.28,playY+1.65,sz-.93,.06,1.10,.065);
 box(deckBlue,sx,playY+2.19,sz-.93,2.90,.09,.10);
 for(let j=0;j<4;j++){
  const a=j/4,b=(j+1)/4;
  piece(playTeal,[sx+1.39+3.13*a,playY+1.09-.9*a,sz+.22],[sx+1.39+3.13*b,playY+1.09-.9*b,sz+.22],.12,.70);
 }
 // Two neighbouring swing bays, on the sand inside the north fence.
 for(const u of [34,37,40])box(deckBlue,u,playY+1.34,16.05,.11,2.68,.12);
 box(deckBlue,37,playY+2.67,16.05,6.1,.12,.11);
 for(const u of [35.5,38.5]){
  for(const k of [-1,1])piece('#5c5b55',[u+k*.30,playY+2.62,16.05],[u+k*.28,playY+.54,16.05],.028,.028);
  box('#874a42',u,playY+.52,16.05,.63,.07,.33);
 }
 // Pale-green four-sided shade. Its apex remains visible above the fence.
 const ax=50.8,az=16.5;
 for(const k of [-1,1])for(const m of [-1,1])
  box('#5d6655',ax+2.4*k,playY+1.68,az+2.39*m,.12,3.36,.12);
 for(const k of [-1,1])for(const m of [-1,1])
  box('#62574c',49.1+3.4*k,playY+1.375,37+2.7*m,.085,2.75,.085);
 // Feet, pier caps and bearings sit clear of the road below.
 for(const u of [-span,span]){
  for(const k of [-1,1])portal(u,k);
  for(const k of [-1,1]){
   const d=Math.sign(u);
   column(u+d*1.46,k*1.25,0,level-.63,1.21);
   box(brick,u+d*.84,level-1.164,k*1.25,1.68,1.126,1.19)
  }
  for(const k of [-1,1]){
   const foot=u-Math.sign(u)*.73,rail=k*handrail;
   box(steelDark,foot,surface(foot)+.53,rail,.082,1.092,.084);
   box(iron,foot,surface(foot)+1.08,rail,.104,.063,.113);
   if(!lite){
    box(iron,foot,truss(foot)+.341,k*archW,.07,.522,.068);
    box(steel,foot,surface(foot)+.13,k*archW,.23,.341,.216);
    // Steel bearing plates on the stone shelf at each end of the truss.
    box(steelDark,foot,level-.207,k*archW,.332,.071,.288);
    box('#3b414b',foot,level-.273,k*archW,.256,.063,.238);
    for(const side of [-1,1])box(rim,foot+side*.137,level-.155,k*archW,.034,.054,.041);
   }
  }
  box(steelDark,u,level-.48,0,.68,.43,4.24);
  box(stone,u+.46*Math.sign(u),level-.445,0,1.98,.42,4.19);
 }
 for(const u of [left,-21.81,24.8,33.67]){
  for(const k of [-1,1])column(u,k*1.167,0,surface(u)-.56,.766);
  box(steelDark,u,surface(u)-.354,0,.812,.27,3.425);
 }
 for(const v of [-8,-14]){
  for(const k of [-1,1])column(left+k*1.167,v,0,surface(left,v)-.56,.766);
  box(steelDark,left,surface(left,v)-.354,v,3.425,.27,.812);
 }
 // Steel bays continue from the east tower to the paved Magnolia landing.
 // Only the approach's underside disappears progressively into the bank.
 // A shallow camber to the concrete walk. The steel ribs follow a higher
 // bow, with five Pratt bays per side of the distinctive narrow central V.
 const n=32;
 for(let i=0;i<n;i++){
  const a=-span+i*2*span/n,b=a+2*span/n;
  piece(slab,[a,surface(a)-.087,0],[b,surface(b)-.087,0],.178,W*2+.06);
  if(!lite&&i%2===0)box('#8e887e',a,surface(a)+.006,0,.02,.011,W*2);
 }
 for(const u of [-span+.66,span-.66]){
  box(iron,u,surface(u)+.011,0,.197,.008,2.92);
  if(!lite)for(let j=-24;j<=24;j++)box(steel,u,surface(u)+.018,j*.059,.185,.011,.024);
 }
 for(let i=1;i<chord.length;i++){
  const a=chord[i-1],b=chord[i],ya=surface(a),yb=surface(b);
  box(steelDark,a,ya-.295,0,.136,.26,W*2+.37);
  if(!lite){
   box(steel,a,ya-.4,0,.223,.051,W*2+.37);
   for(const k of [-1,1])piece(steelDark,[a,ya-.22,k*1.59],[b,yb-.22,-k*1.59],.083,.082);
  }
  for(const k of [-1,1]){
   const v=k*archW,rail=k*handrail;
   piece(steel,[a,ya-.156,v],[b,yb-.156,v],.213,.192);
   if(!lite){
    // The concrete curb sits behind the fascia with a dark reveal and a
    // lighter edge. From the road it obscures the ends of the pickets.
    piece('#cbc6ba',[a,ya+.051,v-k*.172],[b,yb+.051,v-k*.172],.156,.125);
    piece('#55565c',[a,ya-.057,v+k*.094],[b,yb-.057,v+k*.094],.033,.028);
    piece(rim,[a,ya-.252,v+k*.099],[b,yb-.252,v+k*.099],.024,.038);
   }
   // The top chords, rail and dark strip are rolled curves. A single
   // linear segment per bay left a pronounced kink at every upright.
   const steps=lite?1:4;
   for(let j=0;j<steps;j++){
    const x=a+(b-a)*j/steps,z=a+(b-a)*(j+1)/steps;
    const arc=(shade,lift,height,depth,offset=0)=>piece(shade,
     [x,truss(x)+lift,v+k*offset],[z,truss(z)+lift,v+k*offset],height,depth);
    arc(steel,0,.162,.192);
    // Continuous inner channel joining the wire panels. The short steel
    // returns stand proud of the mesh and read from both deck and road.
    arc(steelDark,-.217,.057,.075,-.079);
    if(!lite)arc(rim,.084,.016,.198);
    arc(iron,.602,.065,.094);
    if(!lite)arc('#807469',.637,.017,.097);
    if(abs((x+z)/2)<crestEnd){
     arc(bronze,.368,.458,.106,.049);
     if(!lite)arc('#886849',.142,.025,.111,.049);
    }
   }
   box(steel,a,(ya+truss(a))*.5,v,.162,truss(a)-ya+.115,.168);
   if(!lite){
    box(rim,a,(ya+truss(a))*.5,v-k*.091,.126,truss(a)-ya,.024);
    box(steelDark,a,truss(a)-.083,v+k*.086,.203,.216,.013);
    for(let q of [-1,1])box(rim,a+q*.059,truss(a)-.096,v+k*.102,.036,.037,.027);
   }
   box(iron,a,truss(a)+.341,v,.062,.504,.064);
   const neg=b<0;
   const brace=(x,h,r,q)=>{
    piece(steel,[x,h,v],[r,q,v],.108,.128);
    if(!lite){
     const at=(t,z)=>[x+(r-x)*t,h+(q-h)*t,z];
     piece(steelDark,at(.41,v+k*.068),at(.59,v+k*.068),.108,.017);
     for(let j=0;j<5;j++){
      const [u,y,z]=at(.437+j*.031,v+k*.085);
      box(rim,u,y,z,.033,.033,.022)
     }
    }
   };
   if(a<0&&b>0){
    brace(a,truss(a),0,surface(0)-.081);
    brace(0,surface(0)-.081,b,truss(b));
   }else brace(a,neg?truss(a):ya-.08,b,neg?yb-.08:truss(b));
   for(const y of [.111,.926,1.078])piece(iron,[a,ya+y,rail],[b,yb+y,rail],.045,.05);
   if(!lite){
    // Inner grip and raised concrete kick curb along the pedestrian deck.
    piece('#474448',[a,ya+.932,rail-k*.078],[b,yb+.932,rail-k*.078],.049,.054);
    piece('#878481',[a,ya+.955,rail-k*.078],[b,yb+.955,rail-k*.078],.008,.029);
    piece('#b5aa98',[a,ya+.04,rail],[b,yb+.04,rail],.082,.124);
    for(const t of [.07,.56])box(iron,a+(b-a)*t,ya+(yb-ya)*t+.894,rail-k*.041,.032,.08,.13);
   }
   const num=lite?2:Math.ceil((b-a)/.133);
   for(let j=0;j<num;j++){
    const x=a+(b-a)*j/num;
    box(iron,x,surface(x)+.56,rail,j?.021:.052,j?.998:1.107,j?.021:.052);
   }
   if(!lite){
    piece('#585961',[a,ya+1.11,rail],[b,yb+1.11,rail],.023,.058);
    const x=(a+b)*.5;
    // Split each wire panel with narrow paired straps. Tie the top to
    // the arch with short tabs as seen from the deck.
    for(const t of [-.027,.027])
     box(steel,x+t,(surface(x)+truss(x))*.5,k*(archW-.097),.026,truss(x)-surface(x),.030);
    for(const t of [.17,.5,.83]){
     const u=a+(b-a)*t;
     box(steelDark,u,truss(u)-.173,k*(archW-.096),.026,.19,.035);
    }
    piece(steelDark,[a,ya+.678,k*(archW-.105)],[b,yb+.678,k*(archW-.105)],.036,.036);
    box(steelDark,a,ya+.101,v,.21,.243,.163);
    for(const dy of [.041,.166])box(rim,a,ya+dy,v+.087*k,.04,.04,.021);
   }
  }
 }
 // Separate raised fascia on black stanchions. Letters follow the
 // tangent at their position. An embossed bronze seal sits at the apex.
 for(const k of [-1,1]){
  const face=k>0?0:PI;
  const text='VANDERBILTUNIVERSITY';
  for(let i=0;i<text.length;i++){
   const x=k*(i-9.5)*.614+(i<10?-.588:.588)*k, y=truss(x)+.369;
   sign(text[i],x,y,1.816*k,.535,.532,face,'gold',-atan2(2*archRise*x*k,span**2));
  }
  sign('V',0,truss(center)-.015,1.927*k,1.32,1.32,face,'round');
  // The approach to Edgehill has two signal heads. Place them on the
  // fascia of the lower beam, with their green lamps above road clearance.
  if(k>0)for(const u of [1.48,4.49]){
   const y=surface(u)+.14,v=k*1.971;
   box('#191d22',u,y,v,.348,1.06,.26);
   box(steelDark,u,y-.265,v-.185,.126,.325,.284);
   if(!lite){
    box(iron,u+.191,y,v-.071,.032,1.175,.091);
    for(const d of [-1,1]){
     box(iron,u+.057,y+d*.565,v-.063,.312,.058,.071);
     box(steelDark,u+.187,y+d*.517,v-.07,.061,.06,.092);
    }
   }
   for(let j=0;j<3;j++){
    if(lite)box(iron,u,y+.45-j*.337,v+.231,.343,.056,.215);
    sign('',u,y+.316-j*.337,v+.14,.278,.278,0,j===2?'go':'dim')
   }
  }
  if(!lite)for(const u of [-6.72,-.948,.948,6.72]){
   box(iron,u,surface(u)+.116,k*1.859,.055,.457,.076);
   box(iron,u,surface(u)+.31,k*1.877,.19,.13,.154);
   box('#283c46',u,surface(u)+.384,k*1.877,.151,.028,.127);
  }
  // The clipped conduit is visible below the lights from the sidewalk.
  if(!lite){
   const clips=[-6.72,-3.88,-.948,.948,1.48,3.88,4.49,6.72];
   for(let i=1;i<clips.length;i++){
    const a=clips[i-1],b=clips[i],v=k*1.814;
    const sag=x=>[x,surface(x)-.061-.22*(x-a)*(b-x)/(b-a)**2,v];
    const mid=sag((a+b)/2);
    piece(iron,sag(a),mid,.023,.024);
    piece(iron,mid,sag(b),.023,.024);
    box(steelDark,b,surface(b)-.062,v,.045,.064,.079);
   }
  }
 }

}
// This is batched together with the surrounding district, including a single
// texture atlas for the university wordmark, column plaques and route signs.
export function buildBridge(g,T,{box,node,canvas,group}){
 const root=group(g,cx,cz,-angle);
 for(const {color,pts} of yardRoofFaces){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geometry.computeVertexNormals();
  node(root,geometry,new T.MeshLambertMaterial({color,side:T.DoubleSide}),0,0,0,1,1,1);
 }
 // Bake aggregate into a single small repeating concrete texture. Darker
 // edges trace the rail line. UVs follow the walking direction on each leg.
 const concrete=canvas(256,256,c=>{
  let seed=1926;
  const sample=()=>((seed=seed*16807%2147483647)/2147483647);
  c.fillStyle=slab;c.fillRect(0,0,256,256);
  for(let i=0;i<13200;i++){
   c.fillStyle=i%2?'#503f3022':'#fffaea38';
   const d=.5+sample()*1.7;c.fillRect(sample()*256,sample()*256,d,d);
  }
  // A broom finish runs across the footway. Blend into the darker
  // aggregate at either rail and leave the centre pale like the deck photo.
  for(let i=0;i<256;i++){
   c.fillStyle=sample()>.5?'#64594e0c':'#fff3e611';
   c.fillRect(i,0,1,256)
  }
  for(let i=0;i<42;i++){
   c.fillStyle='rgba(70,59,50,'+(.24*(1-i/42)**2)+')';
   c.fillRect(0,i,256,1);c.fillRect(0,255-i,256,1)
  }
 });
 const passageMaterials=passageFinishes(T,canvas);
 const paving=new T.MeshLambertMaterial({map:concrete});
 const galleryPaving=new T.MeshLambertMaterial({map:concrete,color:'#d6e1e8'});
 // Collect the narrow pickets as open metal channels. Their end caps
 // are buried in the rail. One geometry is much cheaper than over two
 // thousand individual boxes when the district is batched.
 const posts=[],indices=[],normals=[],labels=[];
 function picket(u,y,v,w,h,d){
  const a=w/2,b=d/2;
  for(const [x,z,nx,nz] of [[a,b,0,1],[-a,b,-1,0],[-a,-b,0,-1],[a,-b,1,0]]){
   const i=posts.length/3,xx=nx?x:-x,zz=nz?z:-z;
   posts.push(u+x,y-h/2,v+z,u+x,y+h/2,v+z,u+xx,y+h/2,v+zz,u+xx,y-h/2,v+zz);
   indices.push(i,i+1,i+2,i,i+2,i+3);
   for(let j=0;j<4;j++)normals.push(nx,0,nz);
  }
 }
 // Raised road-facing medallion with a metal edge. Its lettering and
 // the dark faces of the signals are placed over these volumes below.
 const round=new T.CylinderGeometry(1,1,1,48);
 const visor=new T.CylinderGeometry(1,1,1,16,1,true,-PI*.6,PI*1.2);
 const visorBack=visor.clone();
 for(let i=0;i<visorBack.index.count;i+=3){
  const a=visorBack.index.getX(i);
  visorBack.index.setX(i,visorBack.index.getX(i+2));
  visorBack.index.setX(i+2,a);
 }
 const inner=visorBack.attributes.normal;
 for(let i=0;i<inner.count;i++)inner.setXYZ(i,-inner.getX(i),-inner.getY(i),-inner.getZ(i));
 bridgeParts((material,[u,y,v],[x,h,z],height,depth)=>{
  const dx=x-u,dy=h-y,dz=z-v,length=hypot(dx,dy,dz);
  if(material===iron||material===steelDark){
   if(depth<.04&&height>.5&&dx<.04&&dy===0&&dz===0)return picket((x+u)/2,y,v,dx,height,depth);
  }
  let mesh;
  if(passageMaterials.has(material)){
   const {material:finish,sx,sy}=passageMaterials.get(material),geom=new T.BoxGeometry(),uv=geom.attributes.uv;
   for(let i=0;i<uv.count;i++){const face=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(face<2?depth:length)/sx,uv.getY(i)*(face===2||face===3?depth:height)/sy)}
   mesh=node(root,geom,finish,(x+u)/2,(y+h)/2,(v+z)/2,length+.008,height,depth);
  }else if(material===slab||material===galleryStone){
   const geo=new T.BoxGeometry(),uv=geo.attributes.uv;
   const start=(abs(dx)>abs(dz)?u:v)/3.22;
   for(let i=0;i<uv.count;i++)uv.setXY(i,start+uv.getX(i)*length/3.22,uv.getY(i));
   mesh=node(root,geo,material===galleryStone?galleryPaving:paving,(x+u)/2,(y+h)/2,(v+z)/2,length+.008,height,depth);
  }else mesh=box(root,material,(x+u)/2,(y+h)/2,(v+z)/2,length+.008,height,depth);
  mesh.rotation.set(0,-atan2(dz,dx),atan2(dy,hypot(dx,dz)),'YXZ');
 },(...args)=>labels.push(args));
 const pickets=new T.BufferGeometry();
 pickets.setIndex(indices);
 pickets.setAttribute('position',new T.Float32BufferAttribute(posts,3));
 pickets.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 node(root,pickets,'#303236',0,0,0,1,1,1);
 const slot=new Map();let directions=0;
 for(const [text,,,,,,,style] of labels){
  const key=style+text;
  if(slot.has(key))continue;
  const i=slot.size;
  const item={text,style,x:(i%8)*128,y:Math.floor(i/8)*128,w:128,h:128};
  if(style==='direction'){item.x=0;item.y=384+directions++*64;item.w=768;item.h=64}
  slot.set(key,item);
 }
 const tex=canvas(1024,1024,c=>{
  // The unused bottom-right corner of the sign atlas carries the
  // ribbed underside. Reuse one region on every span between beams.
  c.fillStyle='#817e78';c.fillRect(768,384,256,512);
  for(let i=0;i<20;i++){
   const x=776+i*12;
   c.fillStyle='#a6a29a';c.fillRect(x,392,12,496);
   c.fillStyle='#746f69';c.fillRect(x,392,3,496);
   c.fillStyle='#c2beb8';c.fillRect(x+4,392,2,496);
  }
  for(let i=0;i<16;i++){
   c.fillStyle='rgba(32,31,33,'+(.40-.023*i)+')';
   c.fillRect(776,392+i*4,240,4);c.fillRect(776,884-i*4,240,4);
  }
  for(const {text,style,x,y,w,h} of slot.values()){
   c.save();c.translate(x+w/2,y+h/2);c.textAlign='center';c.textBaseline='middle';
   if(style==='go'||style==='dim'){
    c.beginPath();c.arc(0,0,61,0,PI*2);c.fillStyle=style==='go'?'#61fdb3':'#111317';c.fill();
    c.fillStyle=style==='go'?'#aceedc':'#27272a';c.beginPath();c.arc(-13,-17,27,0,PI*2);c.fill();
    c.restore();continue;
   }
   if(style==='round'){
    c.fillStyle='#201c20';c.strokeStyle='#f2c276';c.lineWidth=5;
    c.beginPath();c.arc(0,0,58,0,PI*2);c.fill();c.stroke();
   }
   if(style==='direction'){
    c.fillStyle='#292a2d';c.fillRect(-w*.5,-h*.5,w,h);
    c.strokeStyle='#c89c65';c.lineWidth=4;c.strokeRect(-w*.5+8,-h*.5+8,w-16,h-16)
   }
   c.fillStyle=style==='stone'?'#786e62':style==='direction'?'#fff3d8':gold;
   if(style==='gold'||style==='round'){
    const gilding=c.createLinearGradient(0,-42,0,42);
    gilding.addColorStop(0,'#ffdf9b');gilding.addColorStop(.51,'#dbae73');
    gilding.addColorStop(.58,'#efc992');gilding.addColorStop(1,'#c99663');
    c.fillStyle=gilding;
   }
   c.font=style==='direction'?'bold 40px Georgia':style==='round'?'94px Georgia':'105px Georgia';
   const fg=c.fillStyle;
   c.fillStyle=style==='stone'?'#f7e7cc':'#120e0a';c.fillText(text,4,10,w-32);
   if(style==='gold'||style==='round'){c.fillStyle='#8a5f40';c.fillText(text,2,8,w-32)}
   c.fillStyle=fg;c.fillText(text,0,6,w-32);c.restore()
  }
 });
 const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.28,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.12});
 const under=[],faces=[],uvs=[];
 for(let j=1;j<chord.length;j++){
  const i=under.length/3,a=chord[j-1],b=chord[j],y=surface(a)-.184,h=surface(b)-.184;
  under.push(a,y,-W,b,h,-W,b,h,W,a,y,W);
  faces.push(i,i+1,i+2,i,i+2,i+3);
  uvs.push(776,632,1016,632,1016,136,776,136);
 }
 const liner=new T.BufferGeometry();
 liner.setIndex(faces);
 liner.setAttribute('position',new T.Float32BufferAttribute(under,3));
 liner.setAttribute('uv',new T.Float32BufferAttribute(uvs.map(v=>v/1024),2));
 liner.computeVertexNormals();
 node(root,liner,mat,0,0,0,1,1,1);
 for(const [text,u,y,v,w,h,yaw,style,tilt=0] of labels){
  if(style==='round'){
   const k=Math.sign(v);
   node(root,round,bronze,u,y,v-k*.077,.624,.136,.624).rotation.x=PI/2;
   node(root,round,'#b3865a',u,y,v-k*.022,.626,.022,.626).rotation.x=PI/2;
  }else if(style==='go'||style==='dim'){
   // Black cutaway hoods are open below the lenses. Both faces need
   // explicit normals as all untextured pieces share a one-sided batch.
   for(const geo of [visor,visorBack])
    node(root,geo,iron,u,y,v+.099,.159,.207,.159).rotation.x=-PI/2;
  }
  const geom=new T.PlaneGeometry(w,h),uv=geom.attributes.uv,r=slot.get(style+text);
  for(let i=0;i<4;i++)uv.setXY(i,(r.x+1+(r.w-2)*uv.getX(i))/1024,1-(r.y+1+(r.h-2)*(1-uv.getY(i)))/1024);
  node(root,geom,mat,u,y,v,1,1,1).rotation.set(0,yaw,tilt,'YXZ')
 }
 // Welded wire terminates at the silver top rail, below the raised
 // wordmark. Blended mipmaps keep the mesh legible across the street.
 const meshTex=canvas(256,256,c=>{
  for(let i=0;i<256;i+=32){
   c.fillStyle='#435162';c.fillRect(i,0,2,256);c.fillRect(0,i,256,2);
   c.fillStyle='#c7d1d9';c.fillRect(i+2,0,1,256);c.fillRect(0,i+2,256,1);
  }
 });
 const grid=new T.MeshLambertMaterial({map:meshTex,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.85});
 grid.forceSinglePass=true;
 for(const side of [-1,1])for(let j=1;j<chord.length;j++){
  const a=chord[j-1],b=chord[j];
  const geo=new T.BufferGeometry(),v=side*(archW-.107);
  // Vertical strands sit slightly closer together than horizontal runs.
  const y1=truss(a)-.222,y2=truss(b)-.222;
  geo.setAttribute('position',new T.Float32BufferAttribute([a,surface(a),v,b,surface(b),v,b,y2,v,a,y1,v],3));
  geo.setAttribute('uv',new T.Float32BufferAttribute([a,surface(a),b,surface(b),b,y2,a,y1].map((n,i)=>n*(i%2?1.68:2.12)),2));
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
  node(root,geo,grid,0,0,0,1,1,1);
 }
}
// The 2D software renderer uses the same beams. Sort short segments instead
// of the whole crossing so a student on the deck occludes the far railing.
export function bridgeFaces(){
 const faces=[];
 const point=(u,y,v)=>[cx+c*u-s*v,y,cz+s*u+c*v];
 const add=(col,pts,detail=0,text=null)=>{
  let x=0,z=0;
  for(const p of pts){x+=p[0];z+=p[2]}
  faces.push({bridge:col,x:x/pts.length,z:z/pts.length,pts,text,detail,size:6,top:10});
 };
 for(const {color,pts} of yardRoofFaces)add(color,pts.map(q=>point(...q)));
 bridgeParts((col,[u,y,v],[x,h,z],height,depth)=>{
  const len=hypot(x-u,z-v)||1,du=-(z-v)/len*depth*.5,dv=(x-u)/len*depth*.5;
  const corners=[[u+du,y,v+dv],[x+du,h,z+dv],[x-du,h,z-dv],[u-du,y,v-dv]];
  const up=corners.map(([u,y,v])=>point(u,y+height*.5,v));
  const down=corners.map(([u,y,v])=>point(u,y-height*.5,v));
  const detail=height<.13||depth<.11?1:0;
  if(!detail||height<depth*.9)add(col,up,detail);
  if(col==='#d4ccbd'&&height===.29)add('#c5baa7',down.slice().reverse(),detail);
  for(let i=0;i<4;i++){
   if(i%2&&depth<len*.38)continue;
   if(i%2===0&&len<depth*.38)continue;
   const j=(i+1)%4;
   add(col,[down[i],down[j],up[j],up[i]],detail)
  }
 },(text,u,y,v,w,h,yaw,style)=>{
  if(style==='gold'||style==='dim'||style==='go')return;
  if(style==='round'){
   // A complete medallion in the Canvas fallback, below the raised fascia.
   const ring=r=>Array.from({length:20},(_,i)=>point(u+r*cos(i*PI/10),y+r*sin(i*PI/10),v));
   add('#c29358',ring(.661));add('#282527',ring(.599));
   w=.83;h=.98;
  }
  const du=cos(yaw)*w/2,dv=-sin(yaw)*w/2;
  add(style==='stone'?'#f2dfb8':'#241f20',[point(u-du,y,v-dv),point(u+du,y,v+dv),point(u,y+h*.45,v)],0,text)
 },true);
 for(const side of [-1,1]){
  for(const [i,label] of ['VANDERBILT','UNIVERSITY'].entries()){
   const gap=i?1:-1,a=gap*side*3.757,l=side*2.94;
   add('#221f24',[point(a-l,truss(a-l)+.349,side*1.88),point(a+l,truss(a+l)+.349,side*1.88),point(a,truss(a)+.505,side*1.88)],0,label);
  }
 }
 return faces;
}
