import {gateStart} from './public/geography.js';
import {existsSync} from 'node:fs';
import {tourAudio} from './public/stopVoice.js';
import {tourFamily} from './public/party.js';
import assert from 'node:assert/strict';
import {createAutoTour} from './public/autoTour.js';
import {createTourDrive} from './public/tourDrive.js';
import {stopShot} from './public/visitFraming.js';
import {storyFor} from './public/placeStory.js';
const nodes=new Map();
let root=null,blocked=false,popup=null,attempts=0;
function el(name){
 if(!nodes.has(name))nodes.set(name,{
   style:{},attrs:{},flags:{},querySelector:el,
   setAttribute(attr,v){this.attrs[attr]=v},
   classList:{toggle(key,v){el(name).flags[key]=v}},
   focus(){document.activeElement=this},remove(){assert.equal(this,root);root=null}
 });
 return nodes.get(name)
}
globalThis.document={createElement(){nodes.clear();return el('panel')},body:{append(node){root=node}},activeElement:null,hidden:false};
globalThis.window={open(url){
 attempts++;
 if(blocked)return null;
 popup={location:url,closed:false,close(){this.closed=true},focus(){}};
 return popup
}};
const stops=createTourDrive({}).stops;
for(let l=0;l<3;l++){
 const spawn=()=>({mode:'walk',x:gateStart.spawn[0],z:gateStart.spawn[1],y:0,yaw:gateStart.yaw,face:gateStart.yaw,speed:0});
 const s={...spawn(),familyRoles:['mother','grandfather','sister','wife'],familySize:4},stamps=[],sounds=[];
 let exits=0;
 const tour=createAutoTour({s,companions:()=>tourFamily(s,.01,true),lang:()=>l,tr:(...a)=>a[l],fx:id=>sounds.push(id),refresh(){},finish:walk=>{if(walk)exits++},stamp:p=>stamps.push(p.id)});
 assert.equal(tour.active,false);
 assert.equal(tour.start('drone'),false);
 const kind=l===0?'vandy':'busTour';
 const count=attempts;
 assert(tour.start(kind));
 assert.equal(attempts,count);
 assert.equal(s.tourParked.tourVehicle,kind);
 assert.equal(stamps.length,0);
 assert(tour.active);
 tour.tick(2);assert.equal(stamps.length,0);assert.equal(s.mode,'walk');
 tour.tick(18);assert.equal(s.tourVehicle,kind);
 assert.equal(tour.start(kind),false);
 assert.equal(stamps.length,1);
 assert.ok(root);
 assert.doesNotMatch(root.innerHTML,/undefined|iframe/);
 assert.match(el('#rideName').textContent,/Old Gym/);
 assert.doesNotMatch(el('#rideText').innerHTML,/↑/);
 const caption=el('#rideText').innerHTML;
 const shot=stopShot(stops[0]);
 tour.tick(18);
 assert.notEqual(el('#rideText').innerHTML,caption);
 el('#rideReplay').onclick();
 assert.equal(el('#rideText').innerHTML,caption);
 assert.deepEqual(s.tourShot,shot);
 assert(tour.key('Space'));
 tour.tick(99);
 assert.deepEqual(s.tourShot,shot);
 el('#ridePause').onclick();
 el('#rideFold').onclick();
 assert(el('#rideGuide').hidden);
 el('#rideListen').onclick();
 assert(!el('#rideGuide').hidden);
 if(l===0)el('#rideSpeed').onclick();
 for(let i=0;i<stops.length;i++){
  const stop=stops[i];
  assert.equal(stamps.length,i+1);
  assert.deepEqual(s.tourShot,stopShot(stop));
  const data=storyFor(stop.p,l),audio=tourAudio(stop,data);
  if(stop.id.startsWith('vu')){
   assert.ok(el('#rideLinks').innerHTML.includes(data.entry.link));
   assert.equal(stop.id,'vu'+(data.entry.i+1));assert(!audio.src)
  }else{
   assert.equal(audio.src,'guide26/'+stop.id+'.mp3');
   assert(existsSync('public/'+audio.src));
   assert.doesNotMatch(el('#rideLinks').innerHTML,/youvisit/i)
  }
  assert.equal(attempts,count);
  assert.equal(el('#rideName').textContent,stop.p.names?.[l]||stop.name);
  assert.doesNotMatch(el('#ridePhoto').innerHTML,/undefined/);
  assert.doesNotMatch(el('#rideText').innerHTML,/undefined/);
  tour.tick(4);
  if(!stop.p.arrival)assert.notDeepEqual(s.tourShot,stopShot(stop));
  tour.tick(180);

  assert.equal(s.tourShot,null);
  tour.tick(180)
 }
 assert.equal(stamps.length,54);
 assert.equal(sounds.length,54);
 assert.equal(s.tourParked.tourVehicle,kind);
 assert(!root);
 tour.tick(1.25);
 assert.deepEqual(tour.passengers.map(p=>p.familyRole),s.familyRoles);
 tour.tick(3);
 assert(!tour.active&&!s.tourParked&&!s.tourVehicle&&!s.tourShot);
 assert.equal(s.mode,'walk');
 assert.equal(exits,1);
 blocked=true;
 Object.assign(s,spawn());assert(tour.start(kind));tour.tick(20);
 tour.key('ArrowRight');tour.tick(180);
 assert.equal(attempts,count);
 assert.match(el('#rideLinks').innerHTML,/youvisit/i);
 el('#rideListen').onclick();
 assert.equal(attempts,count+1);
 assert.match(el('#rideLinks').innerHTML,/youvisit/i);
 tour.tick(120);
 assert.deepEqual(s.tourShot,stopShot(stops[1]));

 blocked=false;el('#rideListen').onclick();
 assert(!popup.closed);
 assert.equal(popup.location,storyFor(stops[1].p,l).entry.link);
 tour.key('Escape');assert(!popup.closed);
 tour.tick(3);assert.equal(exits,2);
 Object.assign(s,spawn());assert(tour.start(kind));tour.stop();assert(!tour.active&&!s.tourParked&&!s.tourShot&&!root);
 Object.assign(s,spawn());assert(tour.start('manual'));tour.tick(22);assert(!tour.active);assert.equal(s.mode,'vandy');
}
console.log('All languages, 54 timed stops, official guide targets, family exits, pause, blocked popups and replay passed.');
