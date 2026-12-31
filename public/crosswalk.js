import {cityCrossings,roadPhase} from './roadControls.js';
// A learning exercise on the simulator's painted crossings. The two signal
// phases near 21st / Edgehill follow the car simulation, never live road data.
// https://www.tn.gov/safety/news/2019/10/8/tennessee-highway-patrol-encourages-traffic-safety-this-halloween.html
// https://www.tn.gov/tdot/local-programs-community-investments/community-investments-office/bicycle-and-pedestrian-program/resources11/tennesse-pedestrian-laws.html
// https://www.tn.gov/content/dam/tn/safety/documents/DL_Manual.pdf#page=56
import {stripes} from './pavements.js';
import {signalClock,westEndCrossings,crossingPoles} from './pedestrianLights.js';
import {reserveCrosswalk,crosswalkTraffic} from './traffic.js';
import {floorOf} from './bridge.js';
import {inStreet,distanceFrom,edges} from './geography.js';
const {sin,cos,atan2,hypot,abs,ceil,PI,min,max}=Math;
const entries=new Map(),tile=(x,z)=>Math.floor(x/12)*1000+Math.floor(z/12);
for(const line of stripes)for(let i=1;i<line.length;i++){
 const p=line[i-1],q=line[i];
 const length=hypot(q[0]-p[0],q[1]-p[1]);
 if(length<5||edges(...p)||edges(...q))continue;
 // A polyline may run around a whole junction. Treat each curb separately.
 const signal=p[0]===366.6&&p[1]===31.6?'avenue':p[0]===387.4&&p[1]===39.7?'edgehill':westEndCrossings.some(q=>q.x===p[0]&&q.z===p[1])?'west':null;
 for(const [[x,z],[a,b]] of [[p,q],[q,p]]){
  const zone={x,z,ux:(a-x)/length,uz:(b-z)/length,length,signal};
  for(const dx of [-5,5])for(const dz of [-5,5]){
   const id=tile(x+dx,z+dz);
   if(!entries.has(id))entries.set(id,new Set());
   entries.get(id).add(zone)
  }
 }
}
for(const city of cityCrossings){
 for(const reverse of [false,true]){
  const {x,z,a,b,ux,uz,length,control}=city,zone={x:reverse?a:x,z:reverse?b:z,ux:reverse?-ux:ux,uz:reverse?-uz:uz,length,control,signal:control?'city':null};
  for(let i=Math.floor((zone.x-4)/12);i<=Math.floor((zone.x+4)/12);i++)for(let j=Math.floor((zone.z-4)/12);j<=Math.floor((zone.z+4)/12);j++){
   const k=i*1000+j;if(!entries.has(k))entries.set(k,new Set());entries.get(k).add(zone)
  }
 }
}
const along=(q,x,z)=>(x-q.x)*q.ux+(z-q.z)*q.uz;
const lateral=(q,x,z)=>(z-q.z)*q.ux-(x-q.x)*q.uz;
function closest(s,dx,dz){
 let best,score=Infinity;
 for(const q of entries.get(tile(s.x,s.z))||[]){
  const a=along(q,s.x,s.z),b=abs(lateral(q,s.x,s.z));
  const facing=dx*q.ux+dz*q.uz;
  if(a< -3.3||a>.4||b>1.83||facing<.45)continue;
  const cost=b+abs(a)*.22+(1-facing)*3-(q.control?.kind===1?.35:0);
  if(cost<score){score=cost;best=q}
 }
 return best
}
// Reserve time for the visual checks and a normal walking pace. Entering
// during the clearance interval is disabled, finishing a crossing is not.
export function crossingWindow(zone,t){
 if(zone.control){const phase=roadPhase(zone.control,t);return {walk:phase.walk,wait:phase.untilWalk}}
 if(!zone.signal)return {walk:true,wait:0};
 const phase=signalClock(t,zone.signal==='edgehill');
 return {walk:phase.walk,wait:phase.walk?0:phase.seconds}

}
export function createCrosswalk({s,tr,notice,now,active=()=>true,student=()=>false,unsafe=()=>{}}){
 let blockedAt=-Infinity,cited=false,heldFor=0,signalPanel;
 let zone=null,requested=false,crossing=false,checks=0,scanAt=null,requestedAt=0;
 let readyAt=null,warningUntil=-1,lastAdvice=-10,panel,button,heading,note,help,light;
 const canWalk=()=>active()&&s.mode==='walk'&&!s.entry&&!s.room&&!s.liftRide&&!s.drone&&!s.onBus&&!s.meeting&&floorOf(s)<.1;
 function reset(){
  reserveCrosswalk(null);s.offCrossing=false;s.againstSignal=false;heldFor=0;zone=null;requested=crossing=false;checks=0;
  scanAt=readyAt=null;warningUntil=-1;blockedAt=-Infinity;cited=false;
  if(panel)panel.hidden=true
 }
 function create(){
  const hud=globalThis.document?.getElementById?.('hud');
  if(!hud)return;
  panel=document.createElement('section');panel.id='crosswalkCoach';
  panel.innerHTML='<div class="walkSignal" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g class="waitHand" stroke-width="2.4"><path d="M10 17V7a1.7 1.7 0 013.4 0v6-9a1.7 1.7 0 013.4 0v9-8a1.7 1.7 0 013.4 0v9-6a1.7 1.7 0 013.4 0v11q0 10-8 10-5 0-8-6l-4-7q-1-4 3-2z"/></g><g class="walkPerson" stroke-width="3.4"><circle cx="18" cy="5" r="2" fill="currentColor"/><path d="M7 16l3-5 7-1 4 5 5 1m-9-6-2 8 5 4 2 7m-7-11-3 6-5 4"/></g></svg><span></span></div><div class="walkWords"><strong></strong><p role="status"></p><small></small><button type="button" aria-keyshortcuts="Z"></button></div>';
  heading=panel.querySelector('strong');note=panel.querySelector('p');button=panel.querySelector('button');
  help=panel.querySelector('small');light=panel.querySelector('span');
  button.onclick=act;hud.append(panel)
 }
 function info(){
  const t=now(),signal=crossingWindow(zone,t),traffic=crosswalkTraffic(zone);
  const curb=along(zone,s.x,s.z)>=-1.45;
  const ready=curb&&requested&&signal.walk&&!traffic.blocked&&t-requestedAt>=.9;
  return {t,signal,traffic,curb,ready}
 }
 function refresh(){
  if(!canWalk()){if(zone)reset();return}
  if(zone){
   const at=along(zone,s.x,s.z),side=abs(lateral(zone,s.x,s.z));
   if(crossing&&at>=zone.length-.12){
    const unsafePass=s.againstSignal;reset();if(!unsafePass)notice(tr('Across safely. Keep the curb clear for the next person.','Sudah sampai di seberang. Beri ruang bagi pejalan kaki lain.','Ya cruzaste. Deja espacio para los demás.'));return
   }
   if(at< -3.65||side>(crossing?2.9:2.1)||at>zone.length+1||crossing&&at<-.46)reset();
   else if((!requested||zone.signal&&!crossing)&&sin(s.yaw)*zone.ux-cos(s.yaw)*zone.uz<.25)reset()
  }
  if(!zone)zone=closest(s,sin(s.yaw),-cos(s.yaw));

  if(!zone)return;
  if(zone.signal&&!requested&&along(zone,s.x,s.z)>=-1.45){requested=true;requestedAt=now()-.9}
  const {t,ready,signal}=info();
  if(!crossing){
   if(!ready||readyAt!==null&&t-readyAt>5){checks=0;scanAt=readyAt=null}
   if(scanAt!==null&&t-scanAt>=.87){checks++;scanAt=null;if(checks===3)readyAt=t}
   if(requested&&t-requestedAt>55){reset();return}
  }
  reserveCrosswalk(s.againstSignal?null:crossing||along(zone,s.x,s.z)>=-1.45&&signal.walk?zone:null)
 }
 function act(){
  refresh();
  if(!zone||crossing)return;
  const {t,ready,curb}=info();
  if(!curb)return;
  if(!requested){requested=true;requestedAt=t;warningUntil=-1;refresh()}
  else if(ready&&checks<3&&scanAt===null){scanAt=t;warningUntil=-1}
  paint()
 }
 function allow(x,z,dt=0){
  if(!canWalk())return true;
  const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz);if(!d)return true;
  if(s.againstSignal){
   if(inStreet(x,z))return true;
   if(!zone||along(zone,x,z)>zone.length-.4||along(zone,x,z)<-.35)reset();
   else return true
  }
  if(!zone){
   zone=closest(s,dx/d,dz/d);
   if(!zone){
    const t=now(),street=inStreet(x,z);
    if(!street){s.offCrossing=false;s.againstSignal=false}
    if(!s.offCrossing&&distanceFrom(x,z,stripes)>2.6){
     if(street){
      s.offCrossing=true;unsafe();
     }else if(!street&&t-lastAdvice>7&&inStreet(x+dx/d*1.8,z+dz/d*1.8)){
      lastAdvice=t;notice(tr('Road ahead. Use the marked crossing.','Jalan raya di depan. Menyeberanglah di zebra cross.','Calzada delante. Usa el paso de peatones.'))
     }
    }
    return true
   }
  }
  const progress=dx*zone.ux+dz*zone.uz;
  // A retreat or a sideways step is always permitted.
  if(crossing||progress<.35*d||along(zone,x,z)<-.12||abs(lateral(zone,x,z))>1.87)return true;
  const {ready,t}=info();
  if(ready&&(zone.signal||checks===3&&readyAt!==null&&t-readyAt<=5)){
   crossing=true;reserveCrosswalk(zone);return true
  }
  // Holding a key against the curb counts as a single attempt.
  // Warn first. A fresh attempt against the same red signal is logged.
  if(t-blockedAt>.55&&Number.isFinite(blockedAt)&&!cited&&zone.signal&&!info().signal.walk){
   cited=true;unsafe()
  }
  // In Student Life a held movement can enter against the signal after a warning.
  // The same movement at green keeps the normal yielding and clearance rules.
  if(student()&&zone.signal&&!info().signal.walk){
   heldFor+=dt;
   if(heldFor>=.85){
    if(!cited)unsafe();cited=true;s.againstSignal=s.offCrossing=true;
    crossing=true;reserveCrosswalk(null);return true
   }
  }else heldFor=0;
  blockedAt=t;
  if(t>warningUntil+.5)warningUntil=t+.8;
  return false
 }
 function paint(){
  if(!zone){if(panel)panel.hidden=true;return}
  if(!panel)create();if(!panel)return;
  const {t,ready,curb,traffic,signal}=info();
  const left=checks!==1;
  let title,body,action='',badge='';
  const wait=tr('Wait','Tunggu','Espera');
  const yielding=tr('Drivers slow down, stop before the stripes and wait until you’re clear.','Pengemudi melambat, berhenti sebelum zebra cross, lalu menunggu hingga kamu lewat.','Los conductores frenan antes del paso y esperan hasta que termines de cruzar.');
  if(crossing){
   title=s.againstSignal?tr('Crossing against the signal','Melanggar lampu penyeberangan','Cruce con señal de alto'):tr('Keep crossing','Terus menyeberang','Sigue cruzando');
   body=tr('Walk to the far curb. Keep watching for turning cars.','Terus ke trotoar seberang. Awasi mobil yang berbelok.','Llega a la otra acera y vigila los coches que giran.');
   badge=Math.max(1,ceil(zone.length-along(zone,s.x,s.z)))+' m'
  }else if(!curb){
   title=tr('Crosswalk ahead','Zebra cross di depan','Paso de peatones');
   body=tr('Approach the curb and stop before the first stripe.','Dekati tepi trotoar. Berhenti sebelum garis pertama.','Acércate al borde y detente antes de la primera línea.')
  }else if(!requested){
   title=tr('Stop at the curb','Berhenti di tepi trotoar','Detente en la acera');
   body=zone.signal?tr('Request a crossing and wait for the WALK symbol.','Tekan tombol penyeberangan. Tunggu simbol orang berjalan.','Solicita el paso y espera la señal de peatón.'):
    tr('No pedestrian signal. Wait for drivers to yield and for a clear path.','Tanpa lampu penyeberangan. Tunggu kendaraan memberi jalan dan jalur kosong.','Sin semáforo peatonal. Espera a que los vehículos cedan el paso y la vía esté libre.');
   action=zone.signal?tr('Request WALK','Tekan tombol','Solicitar paso'):tr('Check traffic','Periksa lalu lintas','Ver tráfico')
  }else if(!ready){
   title=wait;
   body=!signal.walk?tr('Raised hand. Stay on the curb until WALK.','Simbol tangan menyala. Tetap di trotoar sampai simbol berjalan muncul.','Mano encendida. Espera la señal peatonal en la acera.'):
    tr('Let moving vehicles clear the crossing first.','Tunggu hingga kendaraan lewat dan jalur kosong.','Espera a que los vehículos despejen el paso.');
   if(!signal.walk)badge=signal.wait+' s'
  }else if(!zone.signal&&checks<3){
   title=(zone.signal?'WALK · ':'')+tr('Look both ways','Tengok dua arah','Mira a ambos lados');
   const look=checks===0?tr('Look left','Lihat kiri','Mira a la izquierda'):left?tr('Left again','Kiri lagi','Izquierda otra vez'):tr('Look right','Lihat kanan','Mira a la derecha');
   const stopped=traffic[left?'left':'right']==='stopped';
   action=scanAt===null?look:'';
   body=scanAt!==null?look+' · '+(stopped?tr('Vehicle stopped','Kendaraan berhenti','Vehículo detenido'):tr('Watch for turns','Awasi mobil yang berbelok','Vigila los giros')):
    tr('Check left, right and left again. Listen for traffic.','Tengok kiri, kanan, lalu kiri lagi. Dengarkan suara kendaraan.','Mira a la izquierda, a la derecha y otra vez a la izquierda. Escucha el tráfico.');
   badge=checks+1+' / 3'
  }else{
   title=tr('Cross when clear','Menyeberang jika aman','Cruza si está libre');
   body=tr('Walk forward along the stripes. Keep looking as you go.','Berjalan maju mengikuti zebra cross. Tetap perhatikan kedua arah.','Avanza por las líneas y sigue mirando en ambos sentidos.');
   badge='↑'
  }
  if(cited&&t<warningUntil&&!signal.walk)title=tr('Violation · wait for WALK','Pelanggaran · tunggu WALK','Infracción · espera WALK');
  const put=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  panel.hidden=false;
  panel.dataset.phase=crossing||ready?'walk':'wait';
  panel.dataset.warning=String(!crossing&&checks<3&&t<warningUntil);
  put(heading,title);put(note,body);put(light,!crossing&&zone.signal&&!signal.walk?signal.wait+' s':badge);
  put(help,crossing?'':yielding);button.hidden=!action;put(button,action?action+'   ·   Z':'')
 }
 function nearbySignal(){
  if(!student()||!canWalk()){if(signalPanel)signalPanel.hidden=true;return}
  const p=crossingPoles.reduce((best,p)=>Math.hypot(s.x-p.x,s.z-p.z)<Math.hypot(s.x-best.x,s.z-best.z)?p:best);
  const city=zone?.control;
  if(!city&&Math.hypot(s.x-p.x,s.z-p.z)>34){if(signalPanel)signalPanel.hidden=true;return}
  const hud=globalThis.document?.getElementById?.('hud');if(!hud)return;
  if(!signalPanel){
   signalPanel=document.createElement('aside');signalPanel.id='junctionSignal';
   signalPanel.innerHTML='<i aria-hidden="true"><b></b><b></b><b></b></i><svg class="roadSymbol" viewBox="0 0 24 24" aria-hidden="true"><g class="goFigure" fill="white"><circle cx="14" cy="4" r="2.1"/><path d="m10 7 4-1 3 4 3 1-.6 2-4-1-2-2-1 4 3 3 2 5-2 .8-2-4-3-2-2 4-3 2-1.4-1.7 2.8-2.5 2.5-6 1-4-2.4 1-2 3-1.8-1.3L7 8z"/></g><path class="stopPalm" fill="#ff6059" d="M6 13V5a1.3 1.3 0 012.6 0v6-8a1.3 1.3 0 012.6 0v8-9a1.3 1.3 0 012.6 0v9-7a1.3 1.3 0 012.6 0v9-4a1.3 1.3 0 012.6 0v7c0 4-2.5 6-6.6 6-3 0-5-1.7-6.5-4.1L2 13q-1.2-2 1-2z"/></svg><div><strong></strong><small></small></div>';
  }
  const host=zone&&panel&&!panel.hidden?panel.querySelector('.walkWords'):document.getElementById('lifeHud');
  if(host&&signalPanel.parentNode!==host){
   if(host.prepend)host.prepend(signalPanel);else host.append(signalPanel)
  }
  const phase=city?roadPhase(city,now()):signalClock(now(),zone?.signal?zone.signal==='edgehill':p.side&&!p.west);
  signalPanel.hidden=false;signalPanel.dataset.lamp=phase.vehicle;signalPanel.dataset.walk=String(phase.walk);
  signalPanel.querySelector('strong').textContent=(phase.walk?tr('WALK','Boleh jalan','Cruza'):tr('STOP','Berhenti','Alto'))+' · '+(city&&!phase.walk?phase.untilWalk:phase.seconds)+' s';
  signalPanel.querySelector('small').textContent=city?[city.road,city.cross].filter(Boolean).join(' · '):p.west?'West End · Old Gym':'21st · Edgehill'
 }
 function view(){
  if(scanAt===null||!zone||!canWalk())return s;
  const u=min(1,max(0,(now()-scanAt)/.87));
  const diff=(atan2(zone.ux,-zone.uz)-s.yaw)+(checks===1?1:-1)*1.43;
  const turn=min(1,u*4,(1-u)*4);
  return {...s,yaw:s.yaw+atan2(sin(diff),cos(diff))*turn,first:true,pitch:-.07,zoom:1}
 }
 return {allow,reset,view,rest(){heldFor=0},get protected(){return crossing&&!s.againstSignal},update(){refresh();paint();nearbySignal()},key(k){if(k!=='KeyZ'||!zone||crossing||!canWalk())return false;act();return true}}
}
