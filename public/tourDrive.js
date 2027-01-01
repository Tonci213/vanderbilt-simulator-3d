import {oldGymVehicleStop} from './oldGymCourt.js';
// A simulation circuit in the same metres as campusData. It links mapped
// walks, drives and streets using a small, open-sided visitor shuttle. It
// does not use the VandyRide schedule, the medical line or their stops.
import {gateStart,oldGymGate,localToWorld,distanceFrom} from './geography.js';
import {bridgeWest,bridgeXY,bridgeHeight} from './bridge.js';
import {visitPoints} from './visitPoints.js';
import {stops as tourStops} from './tourRoute.js';
import {insideGuide} from './insideGuide.js';
import {speedFor,intrusion,holdFor} from './tourSafety.js';
import {building} from './doors.js';

const {hypot,sin,cos,atan2,min,max,ceil}=Math;
const distance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const direction=(a,b)=>atan2(b[0]-a[0],a[1]-b[1]);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const diff=(a,b)=>atan2(sin(b-a),cos(b-a));
const ease=t=>t*t*(3-2*t);
const clamp=(t,a=0,b=1)=>min(b,max(a,t));
// Offline route search over a 50 cm grid. Costs favor pavement polygons,
// curb centre lines and wide approaches. Obstacles include building wings,
// stairs, school markers, fixed gardens, and the pedestrian-only bridge.
// Named points start each leg. The first pair doubles as the stop before it.
// The very first and last coordinates are replaced by the exact gate point.
const legs={
 gate:[[-42,-465],[-36,-455],[-25,-444],[-20.5,-434.5]],
 vu2:[[-20.5,-434.5],[-11.5,-421],[-10.5,-411],[7.5,-390],[12,-390],[19,-394.3]],
 vu4:[[19,-394.3],[30.5,-401.5],[33.5,-400],[33.5,-393.5],[32,-391],[28,-369.5],[28,-367.5],[30.5,-365.5]],
 alumni:[[30.5,-365.5],[28,-367.5],[28,-369.5],[30,-382.5],[34,-397],[34,-401.5],[42.5,-409.5],[75.5,-429],[84.5,-437.5],[90,-444.5],[110,-458.5],[116,-458.5],[123.5,-451],[125,-448.5],[125,-443.5],[133.5,-435],[140,-436.5],[143.5,-433.5]],
 vu5:[[143.5,-433.5],[140,-436.5],[133.5,-435],[131,-437.5],[123.5,-451],[113.5,-461],[103,-479],[100,-482],[92.5,-494],[91.5,-506],[90,-509],[90,-527.5],[92.5,-533]],
 vu1:[[92.5,-533],[96,-529],[102.5,-528],[118.3,-509.37],[125,-505.5],[142,-476.5],[148,-468.5],[156.5,-466],[162,-466],[182,-486],[189.8,-495.84],[194.66,-491.53],[194.73,-490.74]],
 vu6:[[194.73,-490.74],[201.47,-493.27],[204,-493.5],[211.5,-498.5],[215.5,-498.5],[224,-491.01],[225,-488.5],[237.5,-459.5]],
 wilson:[[237.5,-459.5],[252.5,-429],[255,-426.5],[264.5,-410.5],[270,-398.5],[273,-395.5],[276.5,-390],[276.5,-388],[282,-380],[281.5,-366],[280,-364],[276,-363.5]],
 law:[[276,-363.5],[285,-363],[290.5,-361],[297.5,-354],[299.5,-348.5],[312.5,-329],[322,-318.5],[328,-316],[330,-314],[333,-308.5],[333,-303.5],[337.5,-293.5]],
 owen:[[337.5,-293.5],[336.5,-304],[333,-307.5],[331.5,-311.5],[328,-316],[323,-316],[308.5,-301],[305,-293],[303,-284],[292,-273],[291,-270.5]],
 divinity:[[291,-270.5],[295,-266.5],[295,-258.5],[293,-256.5],[287.5,-258],[270.5,-258.5],[267.5,-259.5],[243,-258.5],[236.5,-260],[227,-266.5]],
 benton:[[227,-266.5],[219.5,-274],[210.5,-276],[202.5,-283.5],[202.5,-292.5],[206.5,-332],[212,-337.5],[212,-340],[215,-343],[223.5,-347.5]],
 furman:[[223.5,-347.5],[212,-340],[212,-338],[206.5,-332.5],[206,-326]],
 vu7:[[206,-326],[206.5,-332],[204.5,-334],[200.5,-334],[165.5,-313],[159,-311],[158.5,-313],[159.5,-315]],
 vu8:[[159.5,-315],[157,-311.5],[154.5,-311],[124,-308],[113,-305],[82.5,-301],[77.5,-299],[68.5,-293],[66,-293],[61.5,-297.5],[51.5,-297.5],[49,-298.5]],
 neely:[[49,-298.5],[43.5,-289],[37,-281.5],[23,-272],[18,-272]],
 vu3:[[18,-272],[15.5,-272.5],[2,-281]],
 vu25:[[2,-281],[17.5,-271.5],[22.5,-271.5],[37.5,-282],[46.5,-292],[50,-291.5],[55.5,-286],[63.5,-271.5],[69.5,-265.5],[75.5,-262],[82,-261.5],[95,-248.5],[107.5,-242],[112,-241],[161.5,-190.5],[154.5,-113],[153,-109],[148,-104],[139,-100],[130,-99.5],[129,-100.5],[120,-102],[106,-102],[100.5,-108.5],[100.5,-124],[104,-130],[104.5,-133]],
 bcc:[[104.5,-133],[104,-129],[101.5,-125.5],[100.5,-108.5],[106,-102],[120,-102],[129,-100.5],[130,-99.5],[140,-100],[147.5,-103.5],[154,-111],[158,-149],[159.5,-150.5],[171,-150]],
 buttrick:[[171,-150],[190.5,-150],[200,-161],[210.5,-167],[226.5,-179],[230,-179],[252,-169],[256.5,-168],[272,-160],[274.5,-160],[291.5,-151.5],[294.5,-148.5],[294.5,-144.5],[292.5,-142.5],[286.5,-140]],
 vu9:[[286.5,-140],[288,-135.5],[288,-134],[288,-132.5],[288,-131],[288,-129.5],[288,-128],[283.5,-126.5],[256.5,-120.5],[235,-116.5]],
 // Go around Central Library to 21st; the shorter Nursing cut-through has stairs.
 stevenson:[[235,-116.5],[259,-119.5],[260.5,-119.5],[278.5,-124],[289,-128.5],[290.5,-130],[290.5,-133],[292,-134.5],[295,-145],[295,-149.5],[296.5,-151],[302.5,-175],[304,-176.5],[313,-184],[314.5,-185.5],[317.5,-185.5],[337,-172],[355,-167.5],[356.5,-166],[379,-164.5],[387.9,-163.23],[388.27,-161.74],[384.35,-159.55],[388.95,-143.51],[389.5,-37],[388,-10],[377.5,17],[372,29.5]],
 bridge:[[372,29.5],[385,42],[390,43.5],[412.5,45.5],[419,47.5],[439.5,48.5],[448.5,50],[472.5,50],[497,53]],
 usn:[[497,53],[499.5,54.5],[507,55.5],[519.5,57],[531.5,57],[535.5,57.5],[537.5,59],[549.5,60.5],[563.5,60.5],[582.47,66.94],[662,73],[663.5,74],[677.5,75],[689,85.5],[705,87],[720.5,87],[727,91],[732,91.5],[735.5,95],[736,98.5],[728,105.5]],
 curb:[[728,105.5],[735.5,99],[734.5,96.5],[702,92.5],[696,86.5],[577.5,72],[566,83],[566,97],[564,115],[561,119.5],[561,128],[559,132],[557.5,151.5],[556,155],[554,173],[548,179.5],[546.5,181],[543,181],[516.5,169],[514,169],[506,165.5],[492,158.5]],
 vu10:[[492,158.5],[482,152],[447.5,122.5],[434.41,123.95],[433.9,123.49]],
 sgs:[[433.9,123.49],[435.5,127],[439.5,131],[441.5,137.5],[441,147.5],[445.5,150]],
 magnolia:[[445.5,150],[444.5,168],[448,174.5],[448,180],[454.5,186.5],[466,186.5],[470,188.5],[499.5,191.5],[510,191.5],[511.5,193],[508.5,224.5],[507.5,229],[505.5,231],[470,227]],
 peabodylib:[[470,227],[503,230.5],[506.5,232.5],[506.5,242],[504,260],[505,263],[559.5,268.5]],
 mayborn:[[559.5,268.5],[558.5,271],[565.5,278.5],[569.5,286.5],[571,300.5],[574.5,313.5],[589,332],[589,339.5],[587,344.5],[586.5,362],[589,364.5],[607,370]],
 vu13:[[607,370],[592,370],[588,374],[587.5,388],[588.5,392],[594,401],[602,408.5],[602,410],[600,412],[596,413.5]],
 vu12:[[596,413.5],[601.5,411],[609.5,411],[618.5,417.5]],
 hank:[[618.5,417.5],[607,408.5],[581,406.5],[550.5,403],[549,402],[522,400],[521,399],[491,396],[489.5,397.5],[488,416],[486.5,418],[458.5,418]],
 vu11:[[458.5,418],[455,416],[448,416],[446,414],[425,414],[411,428],[403,433],[340.58,431.42],[338.75,429.83],[325,443],[316,526],[303,537],[276,537],[182,526],[178,524]],
 clinic:[[178,524],[211,526],[226,529],[303,537],[318,524],[333,392],[346,381],[352,380],[375,356],[387,356],[401,349],[422,349],[456.5,353.5]],
 cohen:[[456.5,353.5],[439,352],[436,348],[436,339],[440,302.5],[443,278],[444.5,276.5]],
 peabodyadmin:[[444.5,276.5],[443.5,273],[445.5,256.5],[439.5,254.5],[434.5,254.5],[434,254],[424,253],[419,253],[418,252],[418,245],[415,242],[415,229.5],[410,223],[410,217],[406.5,213.5],[406.5,203],[389.5,186],[373,185],[344,187],[313.5,184],[254,183.5],[244.5,174.5],[183,167],[178.5,162.5],[178,145.5],[154.5,122],[146,117.5],[132.5,117.5],[125.5,111.5],[123,109],[123,82],[125,80],[126,74],[134,67],[151,64]],
 zerfoss:[[151,64],[135,65],[131,61],[129.5,51],[129.5,13.5],[123.5,7],[121,6],[101,4.5],[99.5,6],[101,12.5],[108.5,21]],
 wellness:[[108.5,21],[102,15],[99.5,6],[101,4.5],[118,6],[124.5,-2],[131,-5.5],[134,-8]],
 vu17:[[134,-8],[142.5,-16],[145,-16],[143.5,-14.5],[143.5,5.5],[142.5,6.5],[140,21.5],[133,40],[130,43.5],[130,47.5],[125,55],[124,73.5],[121.5,77.5],[118,112.5],[100.5,130],[85,139.5],[77,139],[74,141],[70,141],[67.5,142.5],[61.5,142.5],[-43.5,129.5],[-73,130.5],[-86,128.5],[-91,123.5],[-91,115.5],[-94.5,112],[-125,111.5],[-127,112.5]],
 vu22:[[-127,112.5],[-142,112.5],[-157,106.5]],
 vu16:[[-157,106.5],[-158,100],[-163,90],[-170,81],[-175,70],[-188,51],[-197,34],[-216,16],[-219,9]],
 schulman:[[-219,9],[-211,24],[-211,35],[-214.5,38]],
 vu23:[[-214.5,38],[-216.5,40],[-217.5,51.5],[-219,53],[-229,53],[-233,58],[-250.5,75.5],[-248.5,80.5],[-248.5,131]],
 vu19:[[-248.5,131],[-250.5,134],[-250.5,141.5],[-252,144],[-254.5,158],[-254.5,175.5],[-259.5,180.5],[-259.5,182],[-262.5,185],[-272.5,185],[-294.5,182],[-302,182],[-304,183.5],[-320.5,183.5],[-327,186],[-330.5,186],[-336.5,189]],
 hawkins:[[-336.5,189],[-333,185.5],[-322.5,185.5],[-320.5,187],[-310,187],[-304,189],[-242.5,195.5],[-240.5,196],[-234,202.5],[-231.95,209.35],[-233.5,271.5],[-256,473.5],[-258,476],[-258,491.5],[-267.5,575],[-261.82,578.49],[-261,582.5],[-229.5,586.5],[-202,593],[-175,596],[-169.5,598],[-165,601.5],[-141.5,601.5],[-138.5,600]],
 vu14:[[-138.5,600],[-156.5,600],[-159,601.5],[-227.5,601.5],[-257,598],[-260.39,594.88],[-271,597.5],[-279,595],[-282,592.5],[-291.5,591.5],[-302.5,585.5],[-311.5,584.5],[-350,584.5],[-352,584],[-359.5,577],[-394,574],[-395.5,573],[-432.5,573],[-436.5,569],[-444.5,569],[-450,571.5]],
 fields:[[-450,571.5],[-444,566],[-386,568],[-380.5,569],[-377,572.5],[-363.5,572.5],[-362,574],[-335,574],[-332,571],[-331,561],[-328,557],[-327,551.5],[-316.5,463],[-317,446],[-316.5,445.5],[-313,416.5],[-313,411.5],[-313.2,410.59],[-315,409.5],[-349,405.5]],
 soccer:[[-349,405.5],[-395,400]],
 vu15:[[-395,400],[-418,398.5],[-422.5,397.5],[-431,397],[-434.5,395.5],[-438,395.5],[-440.5,393],[-440.5,387],[-441.5,386],[-448.5,386],[-452,393.5],[-464.5,393],[-467.5,391.5],[-473.5,391],[-482,381.5]],
 track:[[-482,381.5],[-487,376.5],[-491,369.5],[-503,357.5],[-507.5,355],[-524.5,349.5],[-559,341.5],[-565,339],[-562.4,324.05],[-563.05,322.75],[-564.35,321.45],[-566.3,321.45],[-568.25,323.4],[-570,334],[-570,266.5],[-568.5,263.5],[-556,180],[-554.02,170.26],[-554.5,165],[-554.5,147.5],[-553,144.5],[-547.05,142.28],[-550.5,129.5],[-550.5,118.5],[-551.5,115.5],[-548.5,111],[-549.94,104.45],[-541,66],[-542.97,32.49],[-533.76,8.9],[-531,6.5],[-530,-6],[-528.5,-7.5],[-528,-11]],
 vu18:[[-528,-11],[-530.17,-36.14],[-527.5,-48.5],[-532.44,-105.02],[-530,-147],[-521.5,-155.5],[-521.5,-168],[-518,-172],[-515,-179],[-509.7,-190.66],[-479.5,-214.5],[-478.5,-217]],
 vu21:[[-478.5,-217],[-459,-237],[-455,-237],[-441,-243.5],[-428.5,-251],[-399.79,-254.88],[-391,-251.5],[-386.5,-249],[-381,-249],[-365.5,-228.5],[-353,-215.5],[-321.5,-165],[-320.5,-164],[-317,-164],[-314.5,-161.5],[-312.5,-161.5],[-308.5,-167],[-285.5,-189.5],[-266,-203],[-268.5,-208],[-276.5,-213.5]],
 vu20:[[-276.5,-213.5],[-269.5,-209],[-265.5,-203.5],[-263.5,-203.5],[-250.5,-211],[-227.5,-219.5],[-230,-226],[-222.5,-231.5],[-222,-238],[-218.5,-243.5],[-218.5,-247],[-219.5,-249.5],[-225,-255],[-225.5,-261],[-233.5,-269],[-233.5,-277],[-230.5,-280]],
 rothschild:[[-230.5,-280],[-233.5,-277],[-233.5,-274.5],[-222,-256],[-221.5,-252.5],[-205,-226.5],[-193,-216],[-184.5,-211],[-176,-202.5],[-171,-194],[-169.5,-188],[-164.5,-178],[-164.5,-173],[-155,-162],[-155,-158],[-139,-135],[-135,-126],[-136,-115],[-147,-104],[-156,-100]],
 bcm:[[-156,-100],[-161,-98],[-174,-99],[-188,-115],[-193,-123],[-198,-130],[-198,-136],[-190,-145],[-187,-156],[-180,-163.5]],
 vu24:[[-180,-163.5],[-169,-169],[-154,-180],[-131.5,-193.5],[-123.5,-201],[-123.5,-216],[-136.5,-242.5],[-144,-254],[-144,-258.5],[-117.5,-275.5],[-106.5,-286.5],[-110,-291],[-118,-293.5]],
 carmichael:[[-118,-293.5],[-113,-292],[-102,-292],[-95,-303.5],[-88,-310],[-74.5,-318],[-62.5,-318],[-54,-321.5],[-37,-338.5],[-36.5,-350],[-32,-360],[-25.5,-368.5],[-15,-379],[-14,-385],[-11,-390.5],[-9,-397.5],[-8.5,-407.5],[-14.5,-414.5],[-15,-420.5],[-31.5,-439],[-36,-447],[-36,-455],[-42,-465]],
};
const order=Object.keys(legs);
legs.gate[0]=oldGymVehicleStop;
legs[order.at(-1)][legs[order.at(-1)].length-1]=oldGymVehicleStop;
// The tour begins from the actual parked pickup beside the right of way.
// Keep the first merge and the return to the central gate independent.
const merge=localToWorld(oldGymGate,-1.7,2.6);
const segments=[...Object.values(legs),[localToWorld(oldGymGate,-3.05,6.15),merge,legs.gate[1]]];
// Leave room for both vehicles when procedurally planting the campus.
export const tourLane=(x,z,r=2.7)=>distanceFrom(x,z,segments)<r;

function supplemental(id,nearIndex,more){
 const p=building(id),{url,facts}=insideGuide[id];
 return {...p,front:[p.x,p.z],outside:true,nearIndex,info:facts,
  record:{name:p.name,short:facts,more,url},
  google:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.name+', Vanderbilt University, Nashville, TN')};
}
const arrival={...tourStops[1],id:'gate',name:gateStart.names[0],names:gateStart.names,summary:gateStart.summary,
 arrival:true,point:oldGymVehicleStop,aim:[oldGymGate.x,oldGymGate.z]};
const subjects={
 ...Object.fromEntries([...visitPoints,...tourStops].map(p=>[p.id,p])),
 gate:arrival,
 bridge:{...bridgeWest,id:'bridge',bridgeView:true,front:bridgeXY(0),name:'Peabody Bridge'},
 wellness:supplemental('wellness',17,[
  'This stop is outside. Private appointments are not part of the tour.',
  'Kita berhenti di luar gedung. Sesi pendampingan bersifat pribadi.',
  'Paramos frente al edificio. Las consultas privadas no forman parte del recorrido.']),
 curb:supplemental('curb',10,[
  'The studio is one resource for working through a draft. You can also bring questions before you have written a first paragraph.',
  'Kamu bisa membawa draf ke sini, atau datang dengan pertanyaan sebelum menulis paragraf pertama.',
  'Puedes traer un borrador o venir con preguntas antes de escribir el primer párrafo.'])
};
// Match a single physical halt to both catalogues without repeating the
// same building immediately afterwards. The other Commons stop is a lawn.
const same={vu3:'lawn',vu4:'ingram',vu5:'kirkland',vu6:'kissam',vu9:'library',vu11:'wyatt',
 vu13:'commons',vu14:'blair',vu15:'rec',vu17:'feather',vu18:'stadium',vu19:'memorial',
 vu20:'zeppos',vu23:'slc',vu25:'rand'};
const headings={
 vu18:[-485,30],vu19:[-305,27],vu4:subjects.ingram.front,vu20:subjects.zeppos.front,
 vu25:subjects.rand.front
};
// Bounded quadratic fillets stay close to the checked centreline. A sampled
// length table provides a uniform speed through bends and on straightaways.
function roundLeg(path){
 const points=[path[0]],lengths=[0];
 function add(p){
  const d=distance(points.at(-1),p);
  if(d>.001){points.push(p);lengths.push(lengths.at(-1)+d)}
 }
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],b=path[i],c=path[i+1],ab=distance(a,b),bc=distance(b,c);
  const turn=Math.abs(diff(direction(a,b),direction(b,c)));
  const r=min(ab*.42,bc*.42,6,.92/max(.1,sin(turn/2)));
  const u=mix(b,a,r/ab),v=mix(b,c,r/bc),count=max(5,ceil(2*r/.35));
  add(u);
  for(let k=1;k<=count;k++){
   const t=k/count;
   add(mix(mix(u,b,t),mix(b,v,t),t))
  }
 }
 add(path.at(-1));
 const length=lengths.at(-1);
 function sample(d){
  if(d<=0)return points[0];
  if(d>=length)return points.at(-1);
  let lo=0,hi=points.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(d<lengths[m])hi=m;else lo=m}
  return mix(points[lo],points[hi],(d-lengths[lo])/(lengths[hi]-lengths[lo]))
 }
 return {length,sample,angle:(d,r)=>direction(sample(d-r),sample(d+r))}
}
let routes;
function routeList(){
 if(!routes)routes=order.map(key=>roundLeg(legs[key]));
 return routes
}
// The panel can occupy the right edge on desktop or the bottom on a
// phone. Measure only when its size changes, never in the animation loop.
export function tourLens(s,w,h){
 const frame=s.tourPanel;
 if(!s.tourVehicle||!frame)return null;
 if(!frame.card){
  const card=globalThis.document?.querySelector?.('#autoTour .rideCard');
  if(!card?.getBoundingClientRect)return null;
  frame.card=card;
  const measure=()=>{frame.bounds=card.getBoundingClientRect()};
  measure();
  if(globalThis.ResizeObserver){
   frame.observer=new ResizeObserver(measure);
   frame.observer.observe(card)
  }
 }
 const box=frame.bounds;
 if(box.width>w*.82){
  const space=clamp(1-box.height/h,.28,1);
  return {x:0,y:(1-space)*.5,zoom:clamp(space*1.15,.34,1)}
 }
 const fraction=clamp((box.width+clamp(.02*h,10,28))/w,0,.62);
 return {x:fraction*.5,y:0,zoom:clamp(.97-fraction*.26,.7,.9)}
}
export function createTourDrive(s,kind='vandy',pickup=null){
 const lines=routeList().slice();
 const start=pickup?[pickup.x,pickup.z]:oldGymVehicleStop;
 if(pickup)lines[0]=roundLeg([start,merge,...legs.gate.slice(1)]);
 const stops=order.map((id,i)=>{
  const p=subjects[id],point=legs[id][0],place=subjects[same[id]]||p;
  const aim=headings[id]||p.aim||p.front;
  return {id,p,place,point,aim,name:p.name,aimYaw:direction(point,aim),
   distance:lines[(i+lines.length-1)%lines.length].length}
 });
 let index=0,moving=false,active=true,route=null,pos=0;
 const bus=kind==='busTour';
 const idlePitch=stop=>stop.p.arrival?.016:stop.p.bridgeView?.064:
  clamp((stop.p.pitch??stop.place.pitch??.18)*.55-.032,-.035,.137);
 Object.assign(s,{x:start[0],z:start[1],y:0,speed:0,steer:0,
  mode:'vandy',tourYield:false,tourPass:null,tourPanel:{},tourVehicle:bus?'busTour':'vandy',first:false,yaw:pickup?.face??gateStart.yaw,face:pickup?.face??gateStart.yaw,
  pitch:idlePitch(stops[0]),zoom:1,reverse:false,belowBridge:false,viewPreset:null,gateCart:null});
 function advance(){
  if(!active||moving)return false;
  route=lines[index];index=(index+1)%stops.length;
  pos=0;moving=true;return true
 }
 function advanceFrame(dt){
  const remaining=route.length-pos,goal=stops[index];
  const turn=diff(s.face,route.angle(pos,1.9));
  const curve=Math.abs(diff(route.angle(pos,1.3),route.angle(pos+5.7,1.3)));
  // The visitor cart leaves the pickup at a gentle pace while the Old
  // Gym welcome plays. The rest of the circuit uses normal travel speed.
  const straight=bus?14:12,launch=!bus&&pickup&&index===1?3.6:straight;
  const limit=min(launch,straight/(1+curve*1.7),Math.sqrt(2*5.25*remaining),Math.abs(turn)>.68?1.6:straight);
  const safe=speedFor(s,s.outdoorCrowd,s.speed,limit,route,pos);
  s.speed=clamp(safe,max(0,s.speed-dt*6.7),s.speed+dt*4.35);
  s.steer=clamp(turn*1.6,-1,1);
  const face=s.face+clamp(turn,-dt*1.95,dt*1.95);
  const target=min(route.length,pos+s.speed*dt);
  const [x,z]=route.sample(target);
  const conflict=intrusion(s,x,z,face,s.outdoorCrowd);
  if(conflict){
   s.speed=0;holdFor(s,conflict);return false
  }
  s.face=face;s.x=x;s.z=z;pos=target;
  s.belowBridge=bridgeHeight(s.x,s.z)>0;
  const blend=ease(clamp((17-remaining)/17));
  const ahead=route.angle(pos,5);
  const yaw=ahead+diff(ahead,goal.aimYaw)*blend;
  const offset=diff(s.yaw,yaw);
  s.yaw+=clamp(offset*(1-Math.exp(-dt*4)),-1.75*dt,1.75*dt);
  const pitch=-.171+(.171+idlePitch(goal))*blend;
  s.pitch+=(pitch-s.pitch)*(1-Math.exp(-3.3*dt));
  if(pos>=route.length){
   s.speed=s.steer=0;s.tourYield=false;s.tourPass=null;moving=false;return true
  }
  return false
 }
 function tick(dt,angle=0){
  if(!active||!Number.isFinite(dt)||dt<0)return false;
  const n=max(1,ceil(dt/.04));
  for(let i=0;i<n;i++){
   if(moving){if(advanceFrame(dt/n))return true}
   else{
    const k=1-Math.exp(-dt/n*5),goal=stops[index];
    s.yaw+=diff(s.yaw,goal.aimYaw+angle)*k;
    s.pitch+=(idlePitch(goal)-s.pitch)*k
   }
  }
  return false
 }
 function dispose(){
  if(!active)return;
  active=moving=false;
  s.tourPanel?.observer?.disconnect();
  Object.assign(s,{tourYield:false,tourPass:null,tourPanel:null,tourVehicle:null,mode:'walk',speed:0,steer:0,face:s.yaw})
 }
 return {stops,get itinerary(){return lines},get current(){return stops[index]},get index(){return index},get moving(){return moving},
  get progress(){return moving?pos/route.length:1},get aimYaw(){return stops[index].aimYaw},advance,tick,dispose}
}
