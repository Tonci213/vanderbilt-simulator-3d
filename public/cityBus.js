import {cityRoutes,dock,door,terminalMove,terminalPoint,atDoor,restoreTrip} from './cityRoute.js';
import {buildCityScenery} from './cityScenery.js';
import {cityRenderer} from './cityRenderer.js';
import {icon} from './icons.js';
// Route 3 stop positions and simplified trip shapes from WeGo's static GTFS.
// https://www.wegotransit.com/googleexport/google_transit.zip
export const cityStops=[
 {id:'WES21AEN',x:223.8,z:-631.2,name:'West End Ave & 21st Ave S · EB'},
 {id:'WES21AWN',x:259.6,z:-681.4,name:'West End Ave & 21st Ave S · WB'}
];
// Waiting buses stand beside the two mapped curb signs, facing their travel direction.
export const cityFleet=cityStops.map((stop,i)=>{
 const direction=i?-1:1,yaw=i?-2.12:1.025;
 return {kind:'wego',x:stop.x-direction*3.4,z:stop.z-direction*1.45,yaw,door:1,speed:0}
});
export function cityBusBlocks(s,x,z,r){
 if(!s.rentalsEnabled||s.room)return false;
 return cityFleet.some(b=>{
  const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>6||Math.abs(dz)>6)return false;
  const sn=Math.sin(b.yaw),cs=Math.cos(b.yaw);
  return Math.abs(dx*sn-dz*cs)<4.15+r&&Math.abs(dx*cs+dz*sn)<1.23+r
 })
}
const central='Elizabeth Duff Transit Center at WeGo Central';
const address='400 Dr. Martin Luther King Jr. Blvd., Nashville';
export function createCityBus({s,life,tr,show,close,btn,title,guide,arrive,notice,begin,home,gpu}){
 const current=()=>life.state()?.cityTrip,departure=cityStops[0];
 const near=()=>!s.room&&!s.onBus&&!s.entry&&!s.incident&&s.mode==='walk'&&Math.hypot(s.x-departure.x,s.z-departure.z)<6;
 let root,renderer,ui,abort,saveTime=0,look=0,pitch=-.035,speed=1,side=false,drag,held=new Set();
 const persist=()=>life.saveGame();
 const standing=()=>current()?.phase==='terminal';
 const moving=()=>['back','out'].includes(current()?.phase);
 function open(){
  if(!life.active||life.sample||s.onBus)return;
  if(current()){close();resume();return}
  const at=near(),label=at?tr('Board WeGo 3','Naik WeGo 3','Subir al WeGo 3'):tr('Walk to the eastbound stop','Jalan ke halte arah pusat kota','Caminar a la parada hacia el centro');
  show(title('WeGo · 3 West End',tr('Ride downtown','Naik bus ke pusat kota','Viaja al centro'))+'<div class="cityTrip"><section><h4>'+departure.name+'</h4><p>↓</p><h4>'+central+'</h4><p>'+address+'</p>'+btn(label,'id="cityGo"',true)+'</section></div>','cityBusPanel');
  document.getElementById('cityGo').onclick=()=>{
   if(!near()){guide(departure);close();notice(departure.name);return}
   close();begin?.();life.state().cityTrip={phase:'out',meters:0};persist();resume()
  }
 }
 function resume(){
  if(root)return true;
  if(!life.active||life.sample||!restoreTrip(current()))return false;
  root=document.createElement('section');root.id='cityMode';
  const game=document.getElementById('game');
  game.append(root);game.classList.add('cityTravel');
  root.innerHTML='<canvas tabindex="0"></canvas><header><div><b>WeGo · 3 West End</b><strong id="cityWhere"></strong><progress max="1" value="0"></progress></div><button data-city="home">'+icon('home')+'</button></header><footer><div role="group" id="cityWalk"></div><div id="cityTools"><span id="cityHint"></span><div><button data-city="look">'+icon('camera')+'</button><button data-city="speed">1×</button><button data-city="action"></button></div></div></footer>';
  ui={canvas:root.querySelector('canvas'),where:root.querySelector('#cityWhere'),meter:root.querySelector('progress'),hint:root.querySelector('#cityHint'),walk:root.querySelector('#cityWalk')};
  for(const el of root.querySelectorAll('[data-city]'))ui[el.dataset.city]=el;
  function name(el,text){el.setAttribute('aria-label',text);el.title=text}
  name(ui.canvas,tr('3D journey and terminal','Perjalanan dan terminal 3D','Viaje y terminal 3D'));
  name(ui.home,tr('Save and return home','Simpan dan kembali ke beranda','Guardar y volver al inicio'));ui.home.onclick=home;
  name(ui.look,tr('Change view','Ganti sudut pandang','Cambiar vista'));ui.look.onclick=()=>{side=!side;look=0;pitch=-.035;ui.canvas.focus()};
  name(ui.speed,tr('Change trip speed','Ubah kecepatan perjalanan','Cambiar velocidad'));ui.speed.onclick=()=>{speed=speed===1?4:1;ui.speed.textContent=speed+'×';ui.canvas.focus()};
  ui.action.onclick=act;
  const keys=[['↑','ArrowUp',tr('Forward','Maju','Avanzar')],['↶','ArrowLeft',tr('Turn left','Belok kiri','Girar a la izquierda')],['↓','ArrowDown',tr('Back','Mundur','Retroceder')],['↷','ArrowRight',tr('Turn right','Belok kanan','Girar a la derecha')]];
  abort=new AbortController();const options={signal:abort.signal};
  for(const [glyph,key,label] of keys){
   const b=document.createElement('button');b.textContent=glyph;name(b,label);ui.walk.append(b);
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(key)};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(key)
  }
  window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();held.add(e.code)}
   if(e.code==='KeyE'&&!e.repeat&&!ui.action.hidden){e.preventDefault();act()}
  },options);
  window.addEventListener('keyup',e=>held.delete(e.code),options);window.addEventListener('blur',()=>held.clear(),options);
  window.addEventListener('pagehide',persist,options);document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();persist()}},options);
  ui.canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};ui.canvas.setPointerCapture(e.pointerId)};
  ui.canvas.onpointermove=e=>{
   if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};
   if(standing())current().person.yaw+=dx*.008;else look+=dx*.008;
   pitch=Math.max(-.72,Math.min(.72,pitch-dy*.006))
  };
  ui.canvas.onpointerup=ui.canvas.onpointercancel=()=>{drag=null};
  renderer=cityRenderer(ui.canvas,buildCityScenery(),gpu?.());ui.canvas.focus({preventScroll:true});paint();return true
 }
 function stop(){
  if(!root)return;
  if(current())persist();
  held.clear();abort.abort();renderer.dispose();root.parentElement.classList.remove('cityTravel');root.remove();
  root=ui=renderer=drag=null;look=saveTime=0;pitch=-.035;side=false;speed=1
 }
 function act(){
  const trip=current();if(!trip)return;
  if(trip.phase==='outArrived'){trip.phase='terminal';trip.person={...door,yaw:.50}}
  else if(standing()&&atDoor(trip.person)){trip.phase='back';trip.meters=0;delete trip.person}
  else if(trip.phase==='backArrived'){
   delete life.state().cityTrip;stop();arrive(cityStops[1]);persist();document.getElementById('world').focus();notice(cityStops[1].name);return
  }else return;
  held.clear();side=false;look=0;pitch=-.035;persist();paint();ui.canvas.focus()
 }
 function paint(){
  const trip=current(),terminal=standing(),back=trip.phase.startsWith('back'),ride=cityRoutes[back?'back':'out'];
  const bus=terminal?dock:ride.sample(trip.meters),arrived=trip.phase.endsWith('Arrived');
  ui.meter.hidden=terminal;ui.meter.value=(trip.meters||0)/ride.total;
  ui.look.hidden=terminal;ui.speed.hidden=!moving();ui.walk.hidden=!terminal;
  const destination=back?'Vanderbilt':'WeGo Central',canBoard=terminal&&atDoor(trip.person);
  ui.where.textContent=terminal?central:(arrived?'● ':'→ ')+destination;
  ui.hint.textContent=terminal?tr('Walk the platform · drag to look','Jelajahi peron · geser untuk melihat','Explora el andén · arrastra para mirar'):tr('Drag to look through the windows','Geser untuk melihat dari jendela','Arrastra para mirar por las ventanas');
  if(terminal&&!canBoard){
   const metres=Math.round(Math.hypot(trip.person.x-door.x,trip.person.z-door.z));
   ui.hint.textContent=tr('Return bus','Bus kembali','Autobús de regreso')+' · 3 West End · '+metres+' m'
  }
  ui.action.hidden=!arrived&&!canBoard;
  ui.action.textContent=terminal?tr('Board for Vanderbilt','Naik ke Vanderbilt','Subir hacia Vanderbilt'):tr('Get off at ','Turun di ','Bajar en ')+destination;
  let eye;
  if(terminal){const p=trip.person;eye={...terminalPoint(p.x,p.z),yaw:dock.yaw+p.yaw,y:1.94}}
  else{const x=.12,z=-1.04;eye={x:bus.x+Math.cos(bus.yaw)*x-Math.sin(bus.yaw)*z,z:bus.z+Math.sin(bus.yaw)*x+Math.cos(bus.yaw)*z,yaw:bus.yaw+look+(side?1.3:0),y:1.86}}
  renderer.draw({...eye,pitch,fov:innerWidth<innerHeight?79:67},bus,!terminal)
 }
 function tick(dt){
  const trip=current();if(!root||!trip)return;
  if(standing()){
   const p=trip.person,has=(...ks)=>Number(ks.some(k=>held.has(k)));
   p.yaw+=(has('ArrowRight')-has('ArrowLeft'))*1.8*dt;
   const f=has('ArrowUp','KeyW')-has('ArrowDown','KeyS'),r=has('KeyD')-has('KeyA'),m=dt*3.7/(Math.hypot(f,r)||1);
   terminalMove(p,(Math.sin(p.yaw)*f+Math.cos(p.yaw)*r)*m,(-Math.cos(p.yaw)*f+Math.sin(p.yaw)*r)*m)
  }else if(moving()){
   const length=cityRoutes[trip.phase].total;
   trip.meters=Math.min(length,trip.meters+dt*speed*Math.min(24,7+trip.meters*.55,6+(length-trip.meters)*.42));
   if(trip.meters>=length){trip.phase+='Arrived';persist()}
  }
  saveTime+=dt;if(saveTime>=2){saveTime=0;persist()}paint()
 }
 return {near,open,resume,tick,stop,get playing(){return !!root}}
}
