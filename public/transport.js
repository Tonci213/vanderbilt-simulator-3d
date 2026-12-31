import {vandyStops as stops,vandyLine,passioURL} from './rideRoute.js';
import {service,closestStop,nextStop,nearCurb,routeRemaining,nextFor} from './service.js';
import {waitingAt,startBoarding,startAlighting,advanceBoarding} from './shuttleBoard.js';
import {canAdvance} from './geography.js';
import {icon} from './icons.js';
import {routeMap} from './routeMap.js';
const $=id=>document.getElementById(id),number=st=>String(stops.indexOf(st)+1).padStart(2,'0');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Stand next to the sign, facing the boarding door, clear of the metal pole.
export function sidewalk(st){
 const [x,z]=vandyLine[st.at],a=Math.atan2(x-st.x,st.z-z);
 for(const delta of [1.35,-1.35,.81,-.81]){
  const u=st.x+Math.cos(a)*delta,v=st.z+Math.sin(a)*delta;
  if(canAdvance({...st},u,v,.48))return [u,v]
 }
 return [st.x,st.z]
}
export function createTransport({s,tr,show,close,notice,fx,guide,finish,mission,boarded,walk,cityBus,cityEnabled=()=>false}){
 let line=service();s.fleet=line.fleet;
 const panel=$('aboard'),action=$('busAction');
 let plan=null,blocked=null,waiting=0,lastMed=-30,stamp='',time=0;
 const current=()=>closestStop(s),curb=()=>nearCurb(s,current())?current():null;
 const label=()=>tr('Game route','Rute gim','Ruta del juego');
 const ask=()=>tr('Board automatically','Naik otomatis','Subir automáticamente');
 const seats=()=>[tr('Front','Depan','Frente'),tr('Left window','Jendela kiri','Ventana izquierda'),tr('Right window','Jendela kanan','Ventana derecha')];
 const passio=()=>'<a class="trackV" href="'+passioURL+'" target="_blank" rel="noopener noreferrer">'+icon('map')+'Passio GO ↗</a>';
 function open(){
  if(s.room)return;
  const r=s.onBus,dep=r?.departure||current(),goal=mission(),near=curb();
  const choosing=r?.pose&&!r.exiting;
  const suggested=goal&&Number.isFinite(goal.x+goal.z)&&closestStop(goal);
  let dest=r?.destination||(plan?.departure===dep?plan.destination:suggested&&suggested!==dep?suggested:nextStop(dep));
  if(near&&!r)line.request(near);
  const atStop=near&&line.find(near);
  const call=choosing?tr('Set destination','Tetapkan tujuan','Confirmar destino'):r?tr('Back to my seat','Kembali ke kursi','Volver al asiento'):atStop?ask():near?tr('Wait at the stop','Tunggu di halte','Esperar en la parada'):tr('Walk to stop ','Jalan ke halte ','Caminar a la parada ')+number(dep);
  show('<div class="eyebrow">VandyRide &nbsp; / &nbsp; K · Black &nbsp; / &nbsp; '+label()+'</div><h3>'+(r?tr('Your trip','Perjalananmu','Tu viaje'):tr('Where to?','Mau ke mana?','¿Adónde vas?'))+'</h3>'+
   (!r&&cityEnabled()?'<button class="neutral wide" id="cityPlanner">'+icon('bus')+'WeGo · 3 West End → Downtown</button>':'')+
   '<div class="rideGrid"><div><div id="rideMap"></div><div class="rideLegend"><span>● '+tr('Board','Naik','Subir')+'</span><span>● '+tr('Get off','Turun','Bajar')+'</span><span>→ '+tr('Direction','Arah','Sentido')+'</span></div></div>'+
   '<div class="ridePlan"><div class="rideFrom"><small>'+tr('Board here','Naik dari','Salida')+' · '+(r?number(dep):Math.round(dist(dep,s))+' m')+'</small><strong>'+dep.name+'</strong></div>'+
   '<div class="rideList">'+stops.map(st=>'<button data-to="'+st.id+'" '+(st===dep||r&&!choosing?'disabled':'')+'><b>'+number(st)+'</b><span>'+st.name+(st===suggested&&st!==dep?'<small>'+tr('Near your mission','Dekat lokasi misi','Cerca de tu misión')+'</small>':'')+'</span></button>').join('')+'</div>'+
   '<div class="rideChosen"></div><button class="primary wide" id="rideGo">'+icon(r?'bus':near?'studentid':'walk')+call+'</button></div></div>'+
   '<div class="rideLearn">'+passio()+'<p>'+tr('For a real trip, open Passio GO, choose Vanderbilt University and a line. Pick a stop to check the direction, shuttle location and arrival estimate.','Untuk perjalanan sungguhan, buka Passio GO, pilih Vanderbilt University dan rutenya. Ketuk halte untuk melihat arah, posisi bus, dan perkiraan waktu tiba.','Para viajar en el campus, abre Passio GO, elige Vanderbilt University y una línea. Toca la parada para ver la dirección, el autobús y la llegada estimada.')+'</p></div>'+
   '<p class="rideNote">'+tr('This game shortens the Black route and runs it all day. Follow the gold dots. Wait on foot by the sign to board automatically, choose a seat and get off at a stop. VUMC vehicles are scenery only.','Di gim ini rute Black diperpendek dan berjalan sepanjang hari. Ikuti titik emas. Tunggu sambil berdiri di dekat papan halte untuk naik otomatis, pilih kursi, lalu turun di tujuan. Bus VUMC hanya melintas.','En el juego, la ruta Black es más corta y circula todo el día. Sigue los puntos. Espera a pie junto a la señal para subir automáticamente, elige asiento y baja en una parada. Los vehículos de VUMC solo pasan.')+'</p>'+
   (plan&&!r?'<button class="neutral wide" id="rideCancel">'+tr('Cancel route','Batalkan rute','Cancelar ruta')+'</button>':''),'ridePanel');
  if($('cityPlanner'))$('cityPlanner').onclick=cityBus.open;
  const choose=st=>{
   if(!st||st===dep)return;
   dest=st;
   $('rideMap').innerHTML=routeMap(s,dep,dest,tr);
   const count=(stops.indexOf(dest)-stops.indexOf(dep)+stops.length)%stops.length;
   document.querySelector('.rideChosen').textContent=tr('Get off','Turun','Bajar')+' · '+number(dest)+' '+dest.name+' · '+count+tr(' stop'+(count>1?'s':''),' halte',' paradas');
   for(const b of document.querySelectorAll('[data-to]'))b.setAttribute('aria-pressed',b.dataset.to===st.id)
  };
  choose(dest);
  for(const b of document.querySelectorAll('[data-to]'))b.onclick=()=>choose(stops.find(st=>st.id===b.dataset.to));
  const select=e=>{
   const g=e.target.closest('[data-ride-stop]');if(!g||r&&!choosing)return;
   e.preventDefault();choose(stops.find(st=>st.id===g.dataset.rideStop))
  };
  $('rideMap').onclick=select;$('rideMap').onkeydown=e=>{if(['Enter',' '].includes(e.key))select(e)};
  if($('rideCancel'))$('rideCancel').onclick=()=>{close();cancel()};
  $('rideGo').onclick=()=>{
   close();if(r){if(choosing){r.destination=dest;paint()}return}
   blocked=null;waiting=0;
   walk();plan={departure:dep,destination:dest};
   guide(dep);
   if(near){face(near);notice(tr('Wait on foot beside the sign. Your avatar boards automatically.','Tunggu di dekat papan halte. Avatar otomatis naik saat bus tiba.','Espera a pie junto a la señal. Tu avatar subirá automáticamente.'))}
   else notice(tr('Follow the gold dots to ','Ikuti titik emas menuju ','Sigue los puntos hasta ')+dep.name)
  }
 }
 function face(st){
  const [x,z]=vandyLine[st.at];
  s.face=s.yaw=Math.atan2(x-s.x,s.z-z);s.pitch=-.06;s.first=false;s.viewPreset=null;s.zoom=1
 }
 function board(bus,dep){
  if(!bus||bus.kind!=='vandy'||bus.stop!==dep||bus.door<.98)return;
  const goal=mission();
  const suggested=goal&&Number.isFinite(goal.x+goal.z)&&closestStop(goal);
  const destination=plan?.departure===dep?plan.destination:suggested&&suggested!==dep?suggested:nextStop(dep);
  const ride=s.onBus={bus,origin:[s.x,s.z,s.yaw],departure:dep,destination,seat:0,progress:0,fast:false,exterior:false};
  startBoarding(ride,s);
  bus.door=1;bus.light='yellow';bus.pause=.95;action.hidden=true;
  s.speed=s.steer=s.y=0;s.partner=null;panel.hidden=false;
  $('game').classList.add('riding');boarded();paint()
 }
 function tick(dt){
  time+=dt;
  const ride=s.onBus;
  if(blocked&&dist(s,blocked)>7.2)blocked=null;
  const st=ride?null:curb();
  const eligible=st&&blocked!==st&&waitingAt(s,st);
  line.tick(dt,!ride&&st&&!eligible?{...s,skipPickup:st}:s,ride);
  if(ride){
   const b=ride.bus;
   if(ride.pose&&advanceBoarding(ride,dt,fx)&&ride.exiting){alight(ride.exiting);return}
   s.x=b.x;s.z=b.z;s.yaw=s.face=b.yaw;
   return
  }
  waiting=eligible&&Math.abs(s.speed||0)<.12?waiting+dt:0;
  if(waiting>.24)line.request(st);
  if(eligible&&waiting>=(plan?.departure===st ? .38 : 1.25)){
   const bus=line.find(st);
   if(bus&&bus.door>=.98){board(bus,st);return}
  }
  if(time-lastMed>32&&s.fleet.some(b=>b.kind==='vumc'&&dist(s,b)<13)){
   lastMed=time;notice(tr('VUMC · Medical shuttle. Use VandyRide in this game.','VUMC · Bus medis. Di gim ini, mahasiswa naik VandyRide.','VUMC · Bus médico. Usa VandyRide en el juego.'))
  }
 }
 function selectSeat(i){
  const r=s.onBus;
  if(!r?.pose||r.lockSeat||r.exiting||!seats()[i])return;
  r.seat=i;
  for(const el of panel.querySelectorAll('[data-seat]'))el.setAttribute('aria-pressed',+el.dataset.seat===i)
 }
 function paint(){
  const r=s.onBus;
  if(!r){
   if(cityEnabled()&&cityBus.near()){
    action.hidden=false;action.dataset.label='city';action.textContent='WeGo · 3 West End';return
   }
   const st=curb();
   action.hidden=!st||!$('doorAction').hidden||s.mode!=='walk'||!!s.room;
   if(!action.hidden){
    const label=st===blocked?tr('Plan a new trip','Rencanakan perjalanan','Planear otro viaje'):waitingAt(s,st)?tr('Wait here to board automatically','Tunggu di sini untuk naik otomatis','Espera aquí para subir automáticamente'):tr('Stand by the stop sign','Berdiri di dekat papan halte','Espera junto a la señal');
    const text=icon('bus')+'VandyRide · '+number(st)+' · '+label;
    if(action.dataset.label!==text){action.innerHTML=text;action.dataset.label=text}
   }
   return
  }
  const b=r.bus,start=!r.exiting&&(r.progress<1||b.stop===r.departure),canExit=b.stop&&!start,upcoming=nextFor(b);
  const stop=canExit?b.stop:upcoming;
  const picking=!!r.pose&&!r.lockSeat&&!r.exiting;
  const key=[start,!!canExit,stop.id,r.destination.id,r.exterior,r.fast,picking,!!r.pose,!!r.exiting].join();
  if(stamp!==key){
   stamp=key;
   const title=r.exiting?tr('Getting off','Sedang turun','Bajando'):start?tr('Boarding','Sedang naik','Subiendo'):canExit?tr('At stop','Di halte','En la parada'):tr('Next stop','Halte berikutnya','Próxima parada');
   panel.innerHTML='<div class="tripTop glass"><div class="tripK">K</div><div><small>'+title+' · '+number(start?r.departure:stop)+'</small><strong>'+(start?r.departure.name:stop.name)+'</strong><span>'+tr('Destination','Tujuan','Destino')+' · '+r.destination.name+' <b id="busDist"></b></span></div><button id="tripMap">'+icon('map')+tr('Map','Peta','Mapa')+'</button></div>'+
    (picking?'<div class="tripBar busSeats glass"><div role="status">'+tr('Choose a seat','Pilih kursi','Elige asiento')+' <small id="seatTimer"></small></div><div role="group" aria-label="'+tr('Seats','Kursi','Asientos')+'">'+seats().map((label,i)=>'<button data-seat="'+i+'" aria-pressed="'+(r.seat===i)+'"><b>'+(i+1)+'</b>'+label+'</button>').join('')+'</div></div>':
    r.pose?'':
    '<div class="tripBar glass"><button id="tripView">'+icon('camera')+(r.exterior?seats()[r.seat]:tr('Outside','Dari luar','Exterior'))+'</button><button id="tripSpeed" aria-pressed="'+r.fast+'">'+(r.fast?'3×':'1×')+'</button><button id="tripStop" '+(start?'disabled':'')+' class="primary">'+(canExit?tr('Get off','Turun','Bajar'):upcoming===r.destination?tr('Stopping next','Turun berikutnya','Parada solicitada'):tr('Request stop','Minta turun','Pedir parada'))+'</button></div>');
   $('tripMap').onclick=open;
   if(picking)for(const el of panel.querySelectorAll('[data-seat]'))el.onclick=()=>selectSeat(+el.dataset.seat);
   if(!r.pose){
    $('tripView').onclick=()=>{r.exterior=!r.exterior;paint()};
    $('tripSpeed').onclick=()=>{r.fast=!r.fast;paint()};
    $('tripStop').onclick=()=>{
     if(canExit&&r.bus.stop===stop){startAlighting(r,stop,sidewalk(stop));paint()}
     else if(!start){r.destination=nextFor(r.bus);paint()}
    }
   }
  }
  if(picking)$('seatTimer').textContent=' · '+Math.max(1,Math.ceil(r.timeToSeat))+' s';
  $('busDist').textContent=' · '+routeRemaining(b,r.destination)+' m'
 }
 function alight(st){
  const r=s.onBus;if(!r||r.bus.stop!==st)return;
  const [bx,bz]=vandyLine[st.at],yaw=Math.atan2(st.x-bx,bz-st.z);
  const [x,z]=sidewalk(st);
  Object.assign(s,{x,z,y:0,yaw,face:yaw,pitch:-.095,zoom:1,first:false,belowBridge:false,onBus:null});
  r.bus.pause=1.4;panel.hidden=true;$('game').classList.remove('riding');stamp='';blocked=st;cancel();boarded();
  notice(st.name+' · '+tr('Continue on foot','Lanjut jalan kaki','Continúa a pie'))
 }
 function cancel(){if(plan&&plan.departure===curb())blocked=plan.departure;waiting=0;plan=null;finish();action.hidden=true}
 function activate(){
  if(cityEnabled()&&cityBus.near()){cityBus.open();return true}
  const st=curb();if(!st||s.mode!=='walk')return false;
  open();return true
 }
 action.onclick=activate;
 return {tick,paint,activate,open,cancel,get fleet(){return line.fleet},
  key(k){
   if(k==='KeyM'||k==='Escape'||k==='KeyP')open();
   if(k==='KeyC')$('tripView')?.click();
   if(k==='KeyE')$('tripStop')?.click();
   if(/^Digit[123]$/.test(k))selectSeat(+k[5]-1)
  },
  start(){
   line=service();s.fleet=line.fleet;blocked=null;waiting=0;
   const st=stops[0],[x,z]=sidewalk(st);Object.assign(s,{x,z,y:0,mode:'walk',belowBridge:false});face(st);
   const bus=line.fleet[0];Object.assign(bus,{x:vandyLine[st.at][0],z:vandyLine[st.at][1],m:0,stop:st,door:1,speed:0,pause:4,yaw:Math.atan2(vandyLine[1][0]-vandyLine[0][0],vandyLine[0][1]-vandyLine[1][1])});
   open()
  }}
}
