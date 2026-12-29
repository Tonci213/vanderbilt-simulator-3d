import assert from 'node:assert/strict';
import {createTourDrive} from './public/tourDrive.js';
import {legState,drawTourRoute,drawTourCard,updateTourMap} from './public/liveMap.js';
import {boardingSequence,updateRideMini,routeMap} from './public/routeMap.js';
import {driveAt,driveMark,stopDistance} from './public/service.js';
import {drawMap} from './public/map.js';
import {vandyStops} from './public/rideRoute.js';
import {localToWorld,oldGymGate,lots} from './public/geography.js';
import {background} from './public/campusData.js';
import {building,portal} from './public/doors.js';
import {streetDoor,buildingPlaques} from './public/frontage.js';
// Mapped entrance labels must follow the door that actually opens in play.
for(const [num,id] of [['111','wellness'],['152','curb']]){
 const door=streetDoor(background.find(b=>b.num===num)),q=portal(building(id));
 assert.equal(door.name,q.name);
 assert(Math.hypot(door.x-q.x,door.z-q.z)<1.5);
 assert(-door.nx*Math.sin(q.heading)+door.nz*Math.cos(q.heading)>.9);
 assert(door.width*1.1<=door.len);
}
const plates=buildingPlaques(lots);
for(const sign of plates)assert(sign.name&&Number.isFinite(sign.x+sign.y+sign.z+sign.a+sign.width));
const west=plates.find(p=>p.id==='westrow'),porch=portal(building('westrow'));
assert(Math.hypot(west.x-porch.x,west.z-porch.z)<1);
const blank=()=>{};
globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}};
function canvas(w=720,h=598){
 const el={width:w,height:h,text:[],clips:[],clears:0};
 const ctx=new Proxy({canvas:el,fillText(x){el.text.push(String(x))},
  clearRect(){el.clears++},arc(...p){el.arc=p},clip(){el.clips.push(el.arc.slice(0,3))},
  measureText(t){return {width:t.length*12}}}, {get:(o,k)=>o[k]||blank});
 el.getContext=()=>ctx;return el
}
class Node{
 constructor(tag){
  if(tag==='canvas')return canvas();
  this.children=[];this.style={};this.attrs={};this.keys={};this.classList={toggle:blank};this.offsetTop=0
 }
 append(item){this.children.push(item)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(k){return this.keys[k]??=k==='canvas'?canvas(480,480):new Node()}
 querySelectorAll(){return [new Node(),new Node()]}
}
globalThis.document={createElement:tag=>new Node(tag)};
const [x,z]=localToWorld(oldGymGate,-3.05,6.15);
for(const kind of ['busTour','vandy']){
 const s={},d=createTourDrive(s,kind,{x,z,face:0}),root=new Node(),map=canvas();
 assert.equal(d.stops.length,54);
 const names=new Set(d.stops.map(q=>q.id));
 assert.equal(names.size,d.stops.length);
 for(let i=0;i<54;i++){
  const a=d.stops[i],b=d.stops[(i+1)%54],leg=legState(d);
  assert.equal(leg.start,i);assert.equal(leg.end,(i+1)%54);assert.equal(leg.progress,0);
  assert.deepEqual(leg.line.sample(leg.line.length),b.point);
  assert.deepEqual(leg.line.sample(0),i?a.point:[x,z]);
  const lang=i%3;map.text=[];
  drawTourCard(map,s,d,lang);assert(map.text.includes(b.p.names?.[lang]||b.name));
  updateTourMap(root,d,s,lang);
  assert.equal(root.children.length,1);
  const panel=root.children[0],btn=panel.querySelector('button'),list=panel.querySelector('ol');
  if(i===0){
   const dial=panel.querySelector('canvas');
   assert.deepEqual(dial.clips,[[240,240,240]]);
   assert.equal(dial.clears,1);
   btn.onclick();assert.equal(list.hidden,false);assert.equal(list.children.length,54);
   assert.deepEqual([dial.width,dial.height],[1200,1000]);
   assert.equal(dial.clips.length,1,'expanded map uses the full canvas');
   btn.onclick();
   assert.equal(list.hidden,true);
   assert.deepEqual([dial.width,dial.height],[480,480]);
   assert.equal(dial.clips.length,2);
   btn.onclick()
  }
  assert.equal(list.children[i].className,'isFrom');
  assert.equal(list.children[leg.end].className,'isTo');
  assert.equal(list.children[i].querySelector('span').textContent,a.p.names?.[lang]||a.name);
  d.advance();
  let t=0,progress=0;
  while(d.moving&&t<500){
   d.tick(.85);t++;
   if(!d.moving)break;
   const n=legState(d);assert.equal(n.start,i);assert.equal(n.end,leg.end);
   assert(n.progress>=progress&&n.progress<=1);
   const [xx,zz]=n.line.sample(n.progress*n.line.length);
   assert(Math.hypot(s.x-xx,s.z-zz)<.001);
   progress=n.progress
  }
  assert(t<500);assert.equal(d.current,b)
 }
 assert.equal(d.index,0);drawTourRoute(map,s,d,1,true);d.dispose()
}
for(let i=0;i<vandyStops.length;i++)for(let j=0;j<vandyStops.length;j++){
 const seq=boardingSequence(vandyStops[i],vandyStops[j]);
 if(i===j){assert.deepEqual(seq,[]);continue}
 assert.equal(seq[0],i);assert.equal(seq.at(-1),j);
 assert(seq.slice(1).every((at,k)=>(seq[k]+1)%vandyStops.length===at))
}
const walking=canvas(320,320),full=canvas(1500,1250);
const player={x,z,yaw:0,rentalsEnabled:true},target={meters:204,door:[x+150,z+90],trail:[[x+4,z+36],[x+150,z+90]]};
walking.parentElement={id:'minimap',dataset:{}};
drawMap(walking,player,new Set(),target);
assert.deepEqual(walking.clips,[[160,160,160]]);
assert.equal(walking.parentElement.dataset.distance,'204 m');
drawMap(walking,player,new Set(),null);
assert.equal(walking.parentElement.dataset.distance,'');
drawMap(full,player,new Set(),target,true);
assert.equal(full.clips.length,0);
const rideRoot=new Node();let opens=0;
rideRoot.querySelector('#tripMap').click=()=>opens++;
for(let i=0;i<vandyStops.length;i++){
 const j=(i+1)%vandyStops.length,start=vandyStops[i],destination=vandyStops[j];
 for(const pct of [0,.5,1]){
  const bus=driveAt(driveMark(start)+stopDistance(start,destination)*pct);
  bus.stop=pct===0?start:pct===1?destination:null;
  const s={onBus:{bus,departure:start,destination,pose:pct===0?{}:null}};
  updateRideMini(rideRoot,s,i%3);
  const button=rideRoot.children[0],dial=button.children[0];
  assert.equal(rideRoot.children.length,1);
  assert.deepEqual(dial.clips.at(-1),[210,210,210]);
  assert(button.title.endsWith(start.name+' → '+destination.name));
  const svg=routeMap(s,start,destination);
  assert.equal(svg.match(/aria-disabled="false"/g)?.length||0,pct===0?vandyStops.length-1:0);
  button.onclick()
 }
}
assert.equal(opens,vandyStops.length*3);
console.log('Round walking, student and onboard maps, full map expansion and VandyRide boarding choices verified.');
console.log('Live tour maps checked against both physical vehicles for all 54 legs and 72 VandyRide trips.');
