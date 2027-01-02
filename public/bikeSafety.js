import {canAdvance,paved,campusGrass} from './geography.js';
import {nursingGrade,nursingSteps,onCourtyardPath} from './nursingWalk.js';
import {bridgeHeight,floorOf} from './bridge.js';
import {stairHeight} from './terrain.js';

// Keep the stricter paved check for mounting, rental parking and companion slots.
// Actual riding has its own surface check below, so a lawn crossing is a warning.
export function ridingSurface(s,x,z){
 if(nursingSteps(x,z)||Math.abs(stairHeight(x,z))>.075)return false;
 if(nursingGrade(x,z)>0)return !!bridgeHeight(x,z)||onCourtyardPath(x,z)||paved(x,z,'ride');
 if(floorOf({...s,x,z})>.02)return true;
 return paved(x,z,'ride')
}
export function rideGround(s,x,z){
 if(ridingSurface(s,x,z))return 'path';
 // Not a shortcut through a stair bay, steep landscaped bank, sports turf
 // or water. This exception is only for bicycles and scooters on outdoor grass.
 if(!['bike','scooter'].includes(s.mode)||s.room||s.entry||s.onBus||s.drone||s.liftRide||s.belowBridge||
  nursingSteps(x,z)||Math.abs(stairHeight(x,z))>.075||nursingGrade(x,z)>0)return null;
 return campusGrass(x,z)?'grass':null
}
export function encounter(s,x,z,people){
 const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);
 if(d<.00001||s.y>1.5)return null;
 const wheel=s.mode==='bike'?.64:s.mode==='scooter'?.38:s.mode==='skate'?.32:0;
 const a=x+dx*wheel/d,b=z+dz*wheel/d;
 for(const p of people){
  if(!p||Math.abs(x-p.x)>1.6||Math.abs(z-p.z)>1.6||p.family||p.partner||p===s.partner||p.peer||p.online)continue;
  const r=Math.hypot(x-p.x,z-p.z);
  // The outdoor crowd gives way at 0.77 m. Catch direct approaches
  // before its sidestep, even at a high refresh rate.
  const distance=wheel ? .61 : s.room ? .765 : .78;
  if(Math.hypot(s.x-p.x,s.z-p.z)<=r||Math.min(Math.hypot(a-p.x,b-p.z),r)>distance)continue;
  if(!s.room&&Math.abs(floorOf(s)-floorOf(p))>.67)continue;
  if(!wheel||canAdvance({...s},p.x,p.z,.09))return p
 }
 return null
}
// A blocked wheel is a brake, never a command to return a rental. In
// particular, do not let a slide bypass a blocked stair, wall or wheel permit.
// Warn only after a successful movement onto grass, never on a failed attempt.
// Inputs are already divided into short steps by the movement loop.
import {warnSurface} from './skateboardLocomotion.js';
const brakes=new WeakMap();
export function rollingStep(s,dx,dz,people,move,permit,onEdge,onCollision,roadTest=()=>false,onGrass=()=>{},clock=()=>performance.now()){
 if(s.rentalLocked)return false;
 let state=brakes.get(s);
 if(!state){state={edgeAt:-Infinity,grassAt:-Infinity,person:null};brakes.set(s,state)}
 if(state.person&&Math.hypot(s.x-state.person.x,s.z-state.person.z)>1.85)state.person=null;
 const x=s.x+dx,z=s.z+dz;
 if(roadTest(x,z))return false;
 const terrain=rideGround(s,x,z);
 if(!terrain){
  const now=clock();
  if(s.mode==='skate'){s.skateBlocked=true;if(warnSurface(state,true,now))onEdge()}
  else if(now>=state.edgeAt){state.edgeAt=now+5100;onEdge()}
  return false
 }
 function tryMove(u,v,surface){
  const hit=encounter(s,u,v,people);
  if(hit){
   // Holding the arrow against one person must not generate new violations.
   if(state.person!==hit){state.person=hit;onCollision(hit)}
   return false
  }
  if((s.mode==='scooter'||s.mode==='skate')&&!permit(u,v))return false;
  if(!move(u,v))return null;
  const distance=Math.hypot(u-s.x,v-s.z);s.x=u;s.z=v;
  if(s.mode==='skate'&&distance>1e-5)warnSurface(state,false,clock());
  if(surface==='grass'&&distance>1e-5){
   const now=clock();
   if(now>=state.grassAt){state.grassAt=now+15000;onGrass()}
  }
  return true
 }
 const result=tryMove(x,z,terrain);
 if(result!==null)return result;
 if(Math.abs(dx)<.00001||Math.abs(dz)<.00001)return false;
 // A diagonal approach to an obstacle can slide along one safe axis.
 for(const [u,v] of Math.abs(dx)>Math.abs(dz)?[[x,s.z],[s.x,z]]:[[s.x,z],[x,s.z]]){
  const surface=rideGround(s,u,v);if(!surface)continue;
  if(roadTest(u,v))return false;
  const slide=tryMove(u,v,surface);
  if(slide!==null)return slide
 }
 return false
}
// Walking into someone interrupts the walk only for this exchange. Mission
// greetings and real players have their own interactions.
const contacts=new WeakMap();
const byId=id=>globalThis.document?.getElementById?.(id);
function pedestrianName(person,tr){
 const name=typeof person?.name==='string'&&person.name.trim();
 return (name||tr('Pedestrian','Pejalan kaki','Peatón')).slice(0,48)
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'","&#39;")
}
function ouch(audible){
 if(!audible||typeof Audio==='undefined')return;
 try{
  const clip=new Audio('voices/ouch.mp3');
  const stop=()=>clip.pause?.();
  byId('modal')?.addEventListener('close',stop,{once:true});
  clip.play()?.catch?.(()=>{});
  return stop
 }catch{return}
}
function checkIn({tr,show,btn,person,audible},heading,context,choices,bind){
 const name=pedestrianName(person,tr);
 const reply=tr('I’m sorry! Are you okay?','Maaf! Kamu baik-baik saja?','¡Perdón! ¿Estás bien?');
 function scene(body,first){
  show(heading+body+'<div class="stack" style="margin-top:16px">'+
   (first?btn(reply,'id="askAfterContact"'):'')+choices(first)+'</div>','board21');
  bind(first)
 }
 scene('<div class="quote21"><bdi>'+name+'</bdi> <span lang="en">“Ouch! That hurts!”</span></div>'+context,true);
 const stop=ouch(audible);
 byId('askAfterContact')?.addEventListener('click',()=>{
  stop?.();
  scene('<p>'+tr('You','Kamu','Tú')+' · “'+reply+'”</p>'+
   '<div class="quote21" aria-live="polite"><bdi>'+name+'</bdi> · '+tr('“I’m okay. Thanks for checking! Can I get past?”','“Aku baik-baik saja. Makasih sudah tanya! Boleh aku lewat dulu?”','“Estoy bien. ¡Gracias por preguntar! ¿Me dejas pasar?”')+'</div>',false);
  byId('yieldAfterContact')?.focus?.()
 },{once:true});
 byId('askAfterContact')?.focus?.()
}
export function walkReaction(options){
 const {s,person:p,tr,btn,title,close,now=performance.now()/1000}=options;
 if(!p||s.mode!=='walk'||s.onBus||s.meeting||p.family||
  p.partner||p===s.partner||p.peer||p.online||byId('modal')?.open)return false;
 let state=contacts.get(s);
 if(!state||now<state.last){
  state={last:now,until:now,seen:new WeakMap()};
  contacts.set(s,state)
 }
 state.last=now;
 const blocked=now<(state.seen.get(p)??-Infinity)||now<state.until;
 // Continued pressure on the same character renews only their cooldown.
 state.seen.set(p,now+8);
 if(blocked)return false;
 state.until=now+1.5;
 const violation=options.onBump?.();
 s.speed=0;
 checkIn(options,title(violation?tr('Game violation','Pelanggaran dalam game','Infracción del juego'):tr('Student Life','Kehidupan mahasiswa','Vida estudiantil'),
  tr('Give them space','Beri dia ruang','Deja espacio')),
  '<p>'+(violation?
   tr('You ran into someone. Stop, give them room and ask if they’re okay.','Kamu menabrak seseorang. Berhenti, beri ruang, dan tanyakan keadaannya.','Has chocado con alguien. Detente, deja espacio y pregunta cómo está.'):
   tr('You bumped into each other. Stop for a moment to check on them.','Kalian tidak sengaja bersenggolan. Berhenti sebentar dan tanyakan keadaannya.','Han chocado al pasar. Detente un momento y pregunta cómo está.'))+'</p>',
  first=>first?'':btn(tr('Go ahead. See you around!','Silakan duluan. Sampai nanti!','Pasa tú. ¡Nos vemos!'),close?'id="yieldAfterContact"':'id="yieldAfterContact" data-close'),
  first=>{if(!first&&close)byId('yieldAfterContact')?.addEventListener('click',close,{once:true})});
 return true
}
export function reaction(options){
 const {s,tr,btn,title,link,get,save,dismount}=options;
 const rules='https://www.vanderbilt.edu/transportation-parking/transportation-and-mobility/coummutecampus/micromobility/';
 const count=Math.max(0,parseInt(get('simCollisions',0))||0)+1;
 const bike=s.mode==='bike',skate=s.mode==='skate';
 save('simCollisions',count);s.speed=0;
 const heading=title(tr('Simulation · Violation','Simulasi · Pelanggaran','Simulación · Infracción')+' '+(options.violationCount??count),tr('Give pedestrians priority','Dahulukan pejalan kaki','Da prioridad a los peatones'));
 const context='<p>'+tr('Your '+(bike?'bike':skate?'skateboard':'scooter')+' hit a pedestrian. You’ve stopped. Check on them and wait for the path to clear.',(bike?'Sepeda':skate?'Skateboard':'Skuter')+'mu menabrak pejalan kaki. Kamu berhenti. Pastikan orang itu baik-baik saja dan tunggu sampai jalur aman.',(bike?'Tu bicicleta':skate?'Tu monopatín':'Tu patinete')+' chocó con un peatón. Te has detenido. Comprueba que esté bien y espera a que el camino esté libre.')+'</p>'+
 '<p>'+tr('Slow down, signal before passing and leave room. Walk in crowds.','Pelankan laju, beri tanda sebelum mendahului, dan jaga jarak. Turun dan berjalan kaki saat ramai.','Reduce la velocidad, avisa antes de adelantar y mantén la distancia. Camina si hay mucha gente.')+'</p>'+
 link(rules,tr('Vanderbilt guidelines','Panduan Vanderbilt','Normas de Vanderbilt'));
 const park=()=>byId('parkAfterContact')?.addEventListener('click',dismount,{once:true});
 checkIn(options,heading,context,first=>
  btn(tr(skate?'Wait on the skateboard':'Wait on the bike or scooter','Tunggu di kendaraan','Esperar sin bajar'),'data-close id="yieldAfterContact"',false)+
  btn(tr('Park & walk','Parkir dan jalan kaki','Aparcar y caminar'),'data-close id="parkAfterContact"',!first),park)
}
