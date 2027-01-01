import {streetRouteAsync,track,safeRescueTrackAsync,rescueStep} from './rescueRoute.js';
import {currentTraffic} from './traffic.js';
import {clinicStop} from './communityStops.js';
import {createInterior} from './interiors.js';
import {familyLook} from './looks.js';
import {helperFor,rescueWords} from './rescueCast.js';

const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const a=clamp(n);return a*a*(3-2*a)};
const blend=(a,b,f)=>a+(b-a)*f;
const between=(a,b,f)=>({x:blend(a.x,b.x,f),z:blend(a.z,b.z,f)});
const facing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const offset=(p,x,z)=>({x:p.x+Math.cos(p.yaw)*x-Math.sin(p.yaw)*z,z:p.z+Math.sin(p.yaw)*x+Math.cos(p.yaw)*z});
const camera=(eye,y,p,h)=>({...eye,y,yaw:facing(eye,p),pitch:Math.atan2(h-y,Math.max(.1,Math.hypot(p.x-eye.x,p.z-eye.z))),zoom:1});
const hospital={id:'ed-reception',name:'Vanderbilt Emergency Department',spawn:[233,317],front:[230,317]};
const words=[
 ['Ambulance leaving Zerfoss','Ambulans berangkat dari Zerfoss','La ambulancia sale de Zerfoss'],
 ['The crew is here','Petugas sudah tiba','El equipo ha llegado'],
 ['Boarding with assistance','Naik bersama petugas','Subida con ayuda'],
 ['On the way to care','Dalam perjalanan untuk berobat','De camino al centro'],
 ['Arriving at the entrance','Tiba di pintu masuk','Llegada a la entrada'],
 ['Reception','Meja penerimaan','Recepción']
];
export function createAmbulanceTrip({s,life,tr,close,clear,readLines,audible,$}){
 const hud=$('#rescueTravel'),heading=hud.querySelector('b'),caption=hud.querySelector('span'),button=hud.querySelector('button');
 let active=null,room=null,audio=null,speed=1;
 function silence(){if(audio){audio.pause();audio=null}}
 function stop(){
  if(active)life.saveGame();
  active=null;silence();room?.dispose();room=null;hud.hidden=true;$('#game').classList.remove('onRescue');clear()
 }
 function sound(moving,f){
  if(!moving||!audible()||document.hidden){silence();return}
  if(!audio){audio=new Audio('soundscape/rescue-arrival.mp3');audio.loop=true;audio.volume=.09;audio.play().catch(()=>{})}
  audio.volume=.10+.20*f;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();if(active)life.saveGame()}});
 window.addEventListener('pagehide',()=>{if(active)life.saveGame()});
 async function start(event,done){
  if(active?.event===event)return;
  if(active)stop();
  const dest=event.destination==='ed'?hospital:clinicStop;
  const saved=event.transport??={x:s.x,z:s.z,stage:event.phase==='ride'?3:event.phase==='board'?1:0,elapsed:0};
  const patient={x:saved.x,z:saved.z};
  const pending=active={event,saved,done,loading:true};
  close();clear();hud.hidden=false;$('#game').classList.add('onRescue');
  heading.textContent=tr('Planning a safe route','Menyiapkan rute aman','Preparando una ruta segura');
  caption.textContent=tr('The crew is checking the roads.','Petugas memeriksa jalur jalan.','El equipo comprueba las calles.');
  button.hidden=true;
  await new Promise(r=>setTimeout(r,0));
  const outbound=await safeRescueTrackAsync(await streetRouteAsync(clinicStop.spawn,[patient.x,patient.z]));
  if(active!==pending)return;
  const pickup=outbound.pose(Math.max(0,outbound.length-2.2));
  const ride=await safeRescueTrackAsync(await streetRouteAsync([pickup.x,pickup.z],dest.spawn));
  if(active!==pending)return;
  const duration=len=>Math.max(4,len/7);
  const gender=helperFor(event).gender==='male'?'female':'male';
  const staff=familyLook(gender==='male'?'father':'mother',{skin:((event.cast||0)+2)%6});
  staff.bag=false;for(const season in staff.wardrobe)Object.assign(staff.wardrobe[season],{top:'vest',color:1,bottom:'cargo',bottomColor:0});
  const roadApproach=Math.max(0,outbound.length-2.2);
  active={saved,event,done,patient,outbound,roadApproach,ride,pickup,dest,staff,gender,shown:-1,lastSave:0,
   durations:[duration(roadApproach),4.8,5.8,duration(ride.length),6.2,4.3],
   roadSpeed:0,roadMeters:saved.roadMeters??(saved.stage===0?roadApproach*clamp(saved.elapsed/duration(roadApproach)):saved.stage===3?ride.length*clamp(saved.elapsed/duration(ride.length)):0)};
  speed=1;button.hidden=false;close();clear();hud.hidden=false;$('#game').classList.add('onRescue');life.saveGame();
  button.onclick=()=>{if(active?.saved.stage===5&&active.saved.elapsed>=active.durations[5]){complete();return}speed=speed===1?2:1;refresh()};
  refresh();
 }
 function complete(){if(!active)return;const {done,event}=active;stop();delete event.transport;done()}
 function refresh(){
  const {saved,dest,shown,gender}=active,stage=saved.stage;
  heading.textContent=tr(...words[stage]);
  const ready=stage===5&&saved.elapsed>=active.durations[5];
  button.textContent=ready?tr('Check in','Daftar masuk','Registrarme'):speed+'×';
  button.setAttribute('aria-label',ready?button.textContent:tr('Change playback speed','Ubah kecepatan adegan','Cambiar velocidad'));
  hud.dataset.stage=String(stage);
  if(stage===shown)return;
  active.shown=stage;
  const key=stage===1?'arrival':stage===2?'ready':stage===5?'reception':null;
  caption.textContent=key?tr(...rescueWords[key]):stage===0?'Zerfoss Student Health Center':dest.name;
  if(key){
   const voice=stage===2?(s.avatar?.gender||'male'):gender;
   const token=active;
   readLines?.([{text:caption.textContent,castBank:(stage===2?'patient':'staff')+'-'+voice,castKey:key,gender:voice}],()=>active===token&&token.shown===stage)
  }
 }
 function tick(dt,engine,t,locals){
  if(!active)return;
  if(active.loading){engine.render({...s,ambulance:null,safetyEnabled:false},locals,t,s.climate.period);return}
  const run=active,{saved,patient,pickup,ride,dest,durations,staff}=run;
  run.lastSave+=dt;
  let stage=saved.stage;
  if(stage===0||stage===3){
   const route=stage===0?{...run.outbound,length:run.roadApproach}:ride;
   const step=rescueStep(route,run.roadMeters,run.roadSpeed,Math.min(.2,dt*speed),currentTraffic());
   run.roadMeters=step.meters;run.roadSpeed=step.speed;saved.roadMeters=step.meters;
   saved.elapsed=durations[stage]*(route.length?step.meters/route.length:1);
   if(step.meters>=route.length-.025){saved.elapsed=0;saved.stage++;run.roadSpeed=0;run.roadMeters=0;saved.roadMeters=0;life.saveGame();refresh()}
  }else{
   saved.elapsed+=dt*speed;
   if(stage<5&&saved.elapsed>=durations[stage]){saved.elapsed=0;saved.stage++;life.saveGame();refresh()}
  }
  stage=saved.stage;const f=clamp(saved.elapsed/durations[stage]),u=smooth(f);
  if(run.lastSave>2.5){life.saveGame();run.lastSave=0}
  let van=stage===0?run.outbound.pose(run.roadMeters):
      stage<3?pickup:ride.pose(stage===3?run.roadMeters:ride.length);
  if(stage===0||stage===3){
   caption.textContent=tr('Emergency response · Traffic yields','Respons darurat · Lalu lintas memberi jalan','Respuesta de emergencia · El tráfico cede el paso')+' · '+Math.round(run.roadSpeed*2.237)+' mph';
  }
  // Turn away from the pickup while the doors close, then join the return lane.
  if(stage===2){
   const target=ride.pose(0).yaw,delta=Math.atan2(Math.sin(target-van.yaw),Math.cos(target-van.yaw));
   van={...van,yaw:van.yaw+delta*smooth((f-.62)/.38)};
  }
  const rear=offset(van,0,3.7),inside=offset(van,0,2.2);
  const target={x:dest.front[0],z:dest.front[1]},apron={x:dest.spawn[0],z:dest.spawn[1]};
  let pos=patient,medic=null,shot,hidden=false,walk=0,face=van.yaw,fall=0;
  const vanCamera=camera(offset(van,-4.2,8.4),4.05,offset(van,0,-1.0),1.1);
  if(stage===0){
   shot=vanCamera;hidden=true;
   if(f>.85){pos=patient;hidden=false;fall=1}
  }else if(stage<=2){
   const help={x:patient.x+.70,z:patient.z+.28};
   const boarding=track([[patient.x,patient.z],[rear.x,rear.z],[inside.x,inside.z]]);
   pos=stage===1?patient:boarding.pose(boarding.length*smooth((f-.08)/.72));
   medic=stage===1?between(inside,help,smooth((f-.17)/.83)):between(help,inside,smooth((f-.08)/.73));
   hidden=stage===2&&f>.78;fall=stage===1?1:1-smooth(f/.14);walk=stage===2&&f>.1&&f<.73?1.3:0;
   face=facing(pos,rear);
   const center=between(rear,patient,.5),range=Math.max(5.2,Math.hypot(rear.x-patient.x,rear.z-patient.z)*.80);
   shot=camera(offset({...center,yaw:pickup.yaw},-range,range*.62),3.2,center,.95);
   if(stage===1&&f<.14||stage===2&&f>.83)medic=null;
  }else if(stage===3){hidden=true;shot=vanCamera}
  else if(stage===4){
   const walkIn=track([[inside.x,inside.z],[rear.x,rear.z],[apron.x,apron.z],[target.x,target.z]]);
   const p=walkIn.pose(walkIn.length*smooth((f-.10)/.90));pos=p;face=p.yaw;walk=1.7;
   hidden=f<.12;
   if(!hidden)medic=offset(p,.65,-.32);
   const eye=between(offset(van,-5.3,6.2),{x:apron.x+(apron.x-target.x)*.64+1.3,z:apron.z+(apron.z-target.z)*.64},smooth((f-.48)/.52));
   shot=camera(eye,2.6,pos,1.12)
  }else{
   if(!room){room=createInterior(dest.id,dest.name,s.climate);room.id=dest.id;room.readers=[];room.setEntranceOpen(true)}
   pos={x:0,z:blend(10.7,-1.0,u)};medic={x:1.0,z:pos.z-.45};face=0;walk=f<1?1.65:0;
   shot=camera({x:2.1,z:Math.min(11.1,pos.z+5.1)},2.45,{x:-.5,z:pos.z-2.5},1.1);
   if(f===1)refresh();
  }
  sound(stage===0||stage===3,stage===0?u:.45);
  const vanState={...van,siren:stage===0||stage===3,speed:run.roadSpeed,lights:stage<5,flash:Math.floor(t*2)%2===0,door:stage===1?smooth(f*4):stage===2?1-smooth((f-.72)/.14):stage===4?smooth(f*5):0};
  const view={...s,...(hidden?van:pos),y:0,mode:'walk',yaw:face,face,speed:walk,steer:0,belowBridge:true,viewPreset:null,first:false,
   safetyEnabled:false,room:stage===5?room:null,entry:null,onBus:null,boardCamera:shot,boardSeated:hidden,ambulance:stage===5?null:vanState,
   incident:stage<3?{car:s.incident?.car,shift:0,fall}:null,meeting:null,drone:null};
  const cast=stage===5?[]:locals.filter(p=>p.variant!==38);
  if(medic)cast.push({...medic,variant:38,belowBridge:true,mode:'walk',familyLook:staff,yaw:stage===1?facing(medic,patient):face,speed:stage===5&&f===1?0:1.5});
  engine.render(view,cast,t,s.climate.period)
 }
 return {get active(){return !!active},start,tick,stop}
}
