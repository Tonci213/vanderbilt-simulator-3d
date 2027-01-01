import {floorOf} from './bridge.js';
import {riderRules,inCityCrossing} from './roadControls.js';
import {helperFor,helperLook} from './rescueCast.js';
import {inStreet,paved,collides} from './geography.js';
import {trafficBlocked,roadImpact,takeImpact,warningAhead,currentTraffic} from './traffic.js';
const {max,min,hypot,atan2,sin,cos,abs}=Math;
function ease(n){n=max(0,min(1,n));return n*n*(3-2*n)}
// Rules are for the simulator. Count a sustained overspeed once, then
// engage the limiter. Walking to a friend is never itself a violation.
export function createRideSafety({s,life,care,tr,notice,clear,show,btn,title,$,beforeImpact,enabled,time}){
 const meter=$('#rideMonitor'),banner=$('#incidentBanner');
 let slow=false,overspeed=0,previous='',limit=0,hazard=false,lastCheck=-1,grace=-1,lastPush=-Infinity;
 let sequence=null;const rules=riderRules();
 const real=()=>life.active&&!life.sample&&enabled();
 const riding=()=>real()&&['bike','scooter','skate'].includes(s.mode);
 const label=k=>({
  red:tr('Entered on red','Menerobos lampu merah','Entró en rojo'),
  stop:tr('Missed stop sign','Melewati STOP tanpa berhenti','Omitió una señal de alto'),
  yield:tr('Failed to yield','Tidak memberi jalan','No cedió el paso'),
  oneWay:tr('Wrong way on a one-way street','Melawan arus di jalan satu arah','Sentido contrario'),
  turn:tr('Prohibited turn','Belokan terlarang','Giro prohibido'),
  speed:tr('Speeding','Mengebut','Exceso de velocidad'),
  person:tr('Hit a pedestrian','Menabrak pejalan kaki','Choque con un peatón'),
  cross:tr('Unsafe crossing','Menyeberang saat belum aman','Cruce peligroso'),
  push:tr('Bumped into someone','Menabrak orang','Empujón'),
  vehicle:tr('Hit a car','Menabrak mobil','Choque con un coche'),
  hit:tr('Struck by a car','Ditabrak mobil','Atropello'),
  fall:tr('Lost control','Kehilangan kendali','Pérdida de control'),
  grass:tr('Rode across grass','Berkendara di atas rumput','Circuló por el césped')
 })[k];
 function record(key,fault=true){
  if(!real())return;
  const state=life.state();
  state.safetyCount=(state.safetyCount||0)+Number(fault);
  state.safetyLog=[{key,fault,place:s.room?.name||'',speed:Math.round(s.speed*3.6)},...(state.safetyLog||[])].slice(0,12);
  life.saveGame()
 }
 const violation=()=>tr('Game violation','Pelanggaran dalam game','Infracción del juego');
 function history(){
  const state=life.state();
  show(title(tr('Student Life · Safety','Kehidupan mahasiswa · Keselamatan','Vida estudiantil · Seguridad'),
   tr('Violations','Pelanggaran','Infracciones')+' · '+(state.safetyCount||0))+
   '<p>'+tr('Use the speed button or L to ride slowly. Brake near people and vehicles. These limits apply only in the game.',
    'Tekan tombol kecepatan atau L untuk berkendara pelan. Rem di dekat orang dan kendaraan. Batas ini hanya berlaku dalam game.',
    'Pulsa el botón de velocidad o L para ir despacio. Frena cerca de personas y coches. Estos límites solo se aplican al juego.')+'</p>'+
   '<ol class="rideLog">'+(state.safetyLog||[]).map(row=>'<li><b>'+(label(row.key)||'')+'</b><small>'+
     (row.fault?violation():tr('Incident','Insiden','Incidente'))+' · '+Number(row.speed)+' km/h</small></li>').join('')+'</ol>'+
    btn(tr('Resume','Lanjut','Continuar')))
 }
 function toggle(){
  if(!riding())return;
  slow=!slow;
  if(slow){overspeed=0;s.speed=min(s.speed,limit*.8)}
  $('#world').focus({preventScroll:true});hud()
 }
 meter.onclick=toggle;
 function velocity(v,dt,people,throttle){
  if(s.mode!==previous){previous=s.mode;slow=false;overspeed=0;hazard=false;lastCheck=-1}
  if(!riding())return v;
  if(time()>=lastCheck+.12||lastCheck<0||time()<lastCheck){
   lastCheck=time();
   const crowd=people.some(p=>!p.family&&hypot(p.x-s.x,p.z-s.z)<4.6);
   const wet=['rain','snow'].includes(s.climate?.weather);
   limit=crowd?3.05:(s.mode==='bike'?5.55:4.45)*(wet?.72:1);
   hazard=warningAhead(s,sin(s.yaw)*throttle,-cos(s.yaw)*throttle)
  }
  // A half-tilted stick targets half speed. Never multiply the previous
  // speed by the same stick value every physics substep.
  const target=min(v*abs(throttle),slow?limit*.83:Infinity);
  return abs(throttle)>.01?min(target,s.speed+dt*5.3)/abs(throttle):0
 }
 function afterStep(dt,steer,oldX,oldZ){
  if(real()&&(riding()||s.mode==='vandy'||s.mode==='cart')&&Number.isFinite(oldX)&&!s.room&&!s.onBus&&!s.drone&&!s.incident){
   if((inStreet(s.x,s.z)||inCityCrossing(s.x,s.z))&&floorOf(s)<.55){
    for(const key of rules.step(s,oldX,oldZ,time(),dt,currentTraffic,s.outdoorCrowd||[])){
     record(key);notice(violation()+' · '+label(key))
    }
   }else rules.reset()
  }else rules.reset();
  if(!riding()||s.incident)return;
  const fast=s.speed>limit+.06;
  if(fast)overspeed+=dt;
  else overspeed=max(0,overspeed-dt*3);
  if(overspeed>1.5){
   record('speed');overspeed=0;slow=true;
   const skid=abs(steer)>.9&&s.speed>4.65&&['rain','snow'].includes(s.climate?.weather);
   if(skid)return impact({severity:'minor',kind:'fall',driver:false,mode:s.mode,fault:true},false);
   s.speed=min(s.speed,limit*.83);
   notice(violation()+' · '+label('speed')+' · '+tr('Slow mode on','Mode pelan aktif','Modo lento activado'))
  }
 }
 function hud(){
  meter.hidden=!riding()||!!s.room||!!s.onBus||!!s.incident;
  if(meter.hidden)return;
  const hot=overspeed>.05||hazard;
  meter.classList.toggle('brake',hot);
  meter.setAttribute('aria-pressed',String(slow));
  const text=(hazard?tr('Car ahead! ','Awas mobil! ','¡Coche! '):hot?tr('Slow down! ','Pelan dulu! ','¡Frena! '):'')+
   Math.round(s.speed*3.6)+' / '+Math.round(limit*3.6)+' km/h';
  const command=slow?tr('Slow mode on','Mode pelan aktif','Modo lento activo'):tr('Ride slowly','Mode pelan','Ir despacio');
  if(meter.firstElementChild.textContent!==text)meter.firstElementChild.textContent=text;
  if(meter.lastElementChild.textContent!==command)meter.lastElementChild.textContent=command
 }
 function reset(){
  care.cancelAnimation();
  if(sequence?.car)delete sequence.car.openDoor;
  if(s.incident){s.boardCamera=null;s.incident=null}
  sequence=null;meter.hidden=banner.hidden=true;$('#game').classList.remove('roadScene');
  slow=false;overspeed=0;previous='';lastCheck=-1;hazard=false;grace=-1;lastPush=-Infinity;
  takeImpact()
 }
 function release(){
  const car=sequence?.car;
  if(car&&inStreet(s.x,s.z)){
   const side=sequence.side;
   let clearSpot;
   for(let r=1;r<=18&&!clearSpot;r+=.5)for(const dir of [side,-side]){
    const x=s.x-car.vz*r*dir,z=s.z+car.vx*r*dir;
    if(!inStreet(x,z)&&paved(x,z,'park')&&!collides(x,z,.48)&&!trafficBlocked(x,z,.5)){clearSpot={x,z};break}
   }
   if(clearSpot)Object.assign(s,clearSpot)
  }
  reset();grace=time()+2.3;
  s.mode='walk';s.speed=s.y=s.steer=0;clear()
 }
 function impact(event,log=true){
  if(!real()||s.incident||care.locked||!event||event.blocked)return false;
  if(log)record(event.mode==='walk'?'hit':event.fault?'vehicle':'hit',event.fault&&!(event.mode==='walk'&&s.offCrossing));
  const {car,driver,severity,mode,fault}=event;
  const crossingReason=mode==='walk'&&fault?(s.againstSignal?'signal':'unmarked'):null;
  const angle=car?.yaw??s.face,vx=sin(angle),vz=-cos(angle);
  const side=car&&((s.x-car.x)*-vz+(s.z-car.z)*vx)<0?-1:1;
  const along=car?(s.x-car.x)*vx+(s.z-car.z)*vz:0;
  beforeImpact();
  if(!care.impact({...event,crossingReason,defer:true}))return false;
  if(car){car.speed=0;car.brake=true}
  sequence=s.incident={car,side,along,vx,vz,driver,elapsed:0,fall:0,injured:severity!=='none',done:false,mode};
  const helper=helperFor(life.state().roadEvent);
  sequence.actor={variant:37,name:helper.name,familyLook:helperLook(helper),speed:0,boarding:true,belowBridge:true};
  $('#game').classList.add('roadScene');banner.hidden=false;meter.hidden=true;
  banner.textContent=(fault?violation():tr('Warning','Peringatan','Aviso'))+' · '+
   label(event.kind==='fall'?'fall':mode==='walk'?'hit':fault?'vehicle':'hit');
  animate(0);
  return true
 }
 function animate(dt){
  const seq=sequence;
  if(!seq||seq.done)return;
  const {car,actor,vx,vz,along,side,injured}=seq;
  const t=seq.elapsed+=min(.1,dt);
  seq.fall=injured?ease(t/.68):0;
  if(actor&&car&&seq.driver){
   const open=ease((t-.18)/.62)*(1-ease((t-1.55)/.78));
   car.openDoor={angle:open*1.15,side};
   const out=ease((t-.64)/.93),walk=ease((t-1.56)/1.34);
   const target=max(-1.62,min(1.65,along+(abs(along)<1?1.4:0)));
   const lateral=side*(.7+out*1.02+walk*.19);
   const longitudinal=-.02+walk*target;
   const x=car.x+vx*longitudinal-vz*lateral,z=car.z+vz*longitudinal+vx*lateral;
   actor.speed=dt&&actor.x!=null?min(2.6,hypot(actor.x-x,actor.z-z)/dt):0;
   actor.x=x;actor.z=z;actor.boardY=-.3*(1-out);actor.yaw=atan2(s.x-x,z-s.z);
   if(t<1.52)actor.yaw=atan2(-vz*side,-vx*side);
   actor.waving=t>2.78;actor.talking=t>2.9;actor.visible=t>.78;
  }
  if(actor&&(!car||!seq.driver)){
   const approach=ease(t/1.4);actor.x=s.x+2-.7*approach;actor.z=s.z+.6;
   actor.yaw=atan2(s.x-actor.x,actor.z-s.z);actor.visible=true;actor.talking=t>1.4;actor.speed=1-approach
  }
  const tx=car?(car.x+s.x)*.5:s.x,tz=car?(car.z+s.z)*.5:s.z;
  const portrait=(globalThis.innerWidth??1024)<=600;
  // Ease the scene into the space beside the conversation card.
  seq.shift=portrait?0:Math.min(.24,225/(globalThis.innerWidth||1024))*ease((t-2.32)/1.05);
  const u=ease(t/3.5),distance=(car?(portrait?7.6:6.2):4.2)-u*.48;
  const x=tx-vz*side*distance+vx*(along<0?-2.3:2.3),z=tz+vx*side*distance+vz*(along<0?-2.3:2.3);
  const y=4.1-u*.98;
  s.boardCamera={x,y,z,yaw:atan2(tx-x,z-tz),pitch:atan2(.68-y,hypot(tx-x,tz-z))-(portrait?.29*u:0),zoom:portrait?.92:1.1};
  if(t>=(actor?3.55:1.48)){seq.done=true;care.present()}
 }
 function test(x,z,protectedLane){
  if(!real()||s.room)return false;
  const event=roadImpact(s,x,z,undefined,protectedLane);
  if(!event)return false;
  if(event.blocked||time()<grace)return true;
  return impact(event)
 }
 function incoming(){
  const event=takeImpact();
  s.safetyEnabled=real()&&time()>=grace;
  return event&&s.safetyEnabled&&impact(event)
 }
 function pedestrian(wheels){
  if(!real())return false;
  const violation=wheels||s.speed>4.6||time()-lastPush<12;
  lastPush=time();
  record(wheels?'person':'push',violation);
  return violation
 }
 function grass(){
  if(!['bike','scooter'].includes(s.mode)||s.room)return;
  let cost=0;
  if(real()){
   const state=life.state(),before=state.values?.[0];
   if(Number.isFinite(before)&&before>0){cost=Math.min(2,before);state.values[0]=Math.max(0,before-cost)}
   record('grass')
  }
  notice(tr('Please use paved paths to protect the grass.','Sebaiknya gunakan jalur yang tersedia untuk menjaga rumput kampus.','Por favor, usa los caminos pavimentados para proteger el césped.')+
   (cost?' · '+tr('Energy','Energi','Energía')+' −'+cost:''))
 }
 function crossing(){
  if(!real())return;
  record('cross');
  notice(violation()+' · '+label('cross'))
 }
 return {test,incoming,afterStep,velocity,hud,history,release,reset,toggle,pedestrian,animate,crossing,grass,
  get actor(){return sequence?.actor?.visible?sequence.actor:null},
  get animating(){return !!sequence&&!sequence.done}}
}
