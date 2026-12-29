import assert from 'node:assert/strict';
import {createTourDrive} from './public/tourDrive.js';
import {legState,drawTourRoute,drawTourCard,updateTourMap} from './public/liveMap.js';
import {boardingSequence} from './public/routeMap.js';
import {vandyStops} from './public/rideRoute.js';
import {localToWorld,oldGymGate} from './public/geography.js';
const blank=()=>{};
globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}};
function canvas(w=720,h=598){
 const el={width:w,height:h,text:[]};
 const ctx=new Proxy({canvas:el,fillText(x){el.text.push(String(x))}}, {get:(o,k)=>o[k]||blank});
 el.getContext=()=>ctx;return el
}
class Node{
 constructor(tag){
  if(tag==='canvas')return canvas();
  this.children=[];this.style={};this.attrs={};this.keys={};this.classList={toggle:blank};this.offsetTop=0
 }
 append(item){this.children.push(item)}
 setAttribute(k,v){this.attrs[k]=v}
 querySelector(k){return this.keys[k]??=k==='canvas'?canvas():new Node()}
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
  if(i===0){btn.onclick();assert.equal(list.hidden,false);assert.equal(list.children.length,54)}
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
console.log('Live tour maps checked against both physical vehicles for all 54 legs and 72 VandyRide trips.');
