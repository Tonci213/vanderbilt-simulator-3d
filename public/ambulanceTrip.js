import {transferCaption} from './transferMotion.js';
import {junctionPickupTrack} from './junctionResponse.js';
import {fromBridge,fromPickup} from './junctionHospitalRoute.js';
import {bridgeXY,bridgeUV} from './peabodyFrame.js';
import {collides} from './geography.js';
import {rescuePose,treatmentCamera} from './rescueTeam.js';
import {streetRouteAsync,safeRescueTrackAsync,responseDrive,track} from './rescueRoute.js';
import {currentTraffic,advanceResponseTraffic} from './traffic.js';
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
 ['Stretcher transfer','Pemindahan dengan tandu','Traslado en camilla'],
 ['On the way to care','Dalam perjalanan untuk berobat','De camino al centro'],
 ['Arriving at the entrance','Tiba di pintu masuk','Llegada a la entrada'],
 ['Reception','Meja penerimaan','Recepción']
];
export function createAmbulanceTrip({s,life,tr,close,clear,readLines,audible,$}){
 const hud=$('#rescueTravel'),heading=hud.querySelector('b'),caption=hud.querySelector('span'),button=hud.querySelector('button');
 const skip=hud.querySelector('[data-skip-drive]');
 const driving=stage=>stage===0||stage===3;
 let active=null,room=null,audio=null,speed=3;
 function playback(){return driving(active?.saved?.stage)&&!active.loading?speed:1}
 function finishDrive(run){
  Object.assign(run.saved,{roadOffset:0,roadMeters:0,elapsed:0,stage:run.saved.stage+1});
  Object.assign(run,{roadGoal:0,roadOffset:0,roadSpeed:0,roadMeters:0,turn:0});
  life.saveGame();refresh();
 }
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
  button.hidden=true;skip.hidden=true;
  await new Promise(r=>setTimeout(r,0));
  const outbound=event.training&&event.junctionPickup?junctionPickupTrack():
   event.training&&event.startOnRoad?track([[patient.x,patient.z]]):await safeRescueTrackAsync(await streetRouteAsync(clinicStop.spawn,[patient.x,patient.z]));
  if(active!==pending)return;
  if(event.junctionPickup){
   // Set up traffic once when the training case begins. Every subsequent
   // steering, braking and re-entry decision uses the live traffic simulation.
   const cross=bridgeXY(1,-14),vehicles=currentTraffic().filter(c=>c.route?.point&&c.id!=null);
   for(const lane of new Set(vehicles.map(c=>c.route))){
    let nearest=Infinity,at=0;
    for(let d=0;d<lane.total;d+=2){
     const [x,z]=lane.point(d),dist=Math.hypot(x-cross[0],z-cross[1]);if(dist<nearest){nearest=dist;at=d}
    }
    if(nearest>6.6)continue;
    const cars=vehicles.filter(c=>c.route===lane);
    for(const [i,c] of cars.slice(0,2).entries()){
     c.d=(at-17-i*9+lane.total)%lane.total;c.speed=2.8;c.pullOffset=0;lane.place(c)
    }
   }
  }
  const pickup=outbound.pose(Math.max(0,outbound.length-2.2));
  let ride;
  if(event.training&&event.junctionDrive){
   const approach=junctionPickupTrack(),end=approach.pose(approach.length);
   const onward=dest===hospital?fromBridge:await streetRouteAsync([end.x,end.z],dest.spawn);
   ride=await safeRescueTrackAsync([...approach.points,...onward])
  }else{
   const fixedPickup=event.training&&event.junctionPickup&&dest===hospital;
   const points=fixedPickup?fromPickup:await streetRouteAsync([pickup.x,pickup.z],dest.spawn);
   ride=await safeRescueTrackAsync(points);
  }
  if(active!==pending)return;
  const duration=len=>Math.max(4,len/7);
  const gender=helperFor(event).gender==='male'?'female':'male';
  const staff=familyLook(gender==='male'?'father':'mother',{skin:((event.cast||0)+2)%6});
  staff.bag=false;for(const season in staff.wardrobe)Object.assign(staff.wardrobe[season],{top:'vest',color:1,bottom:'cargo',bottomColor:0});
  const roadApproach=Math.max(0,outbound.length-2.2);
  const reach=Math.hypot(patient.x-pickup.x,patient.z-pickup.z);
  const arrivalSeconds=Math.max(9,reach/(1.55*.48));
  const loadingSeconds=Math.max(32,reach/(1.55*.13));
  active={saved,event,done,patient,outbound,roadApproach,ride,pickup,dest,staff,gender,shown:-1,lastSave:0,
   durations:[duration(roadApproach),arrivalSeconds,loadingSeconds,duration(ride.length),9,4.3],
   roadSpeed:0,roadOffset:saved.roadOffset||0,roadGoal:0,roadMeters:saved.roadMeters??(saved.stage===0?roadApproach*clamp(saved.elapsed/duration(roadApproach)):saved.stage===3?ride.length*clamp(saved.elapsed/duration(ride.length)):0)};
  speed=[1,2,3].includes(saved.playback)?saved.playback:3;button.hidden=false;close();clear();hud.hidden=false;$('#game').classList.add('onRescue');life.saveGame();
  button.onclick=()=>{if(active?.saved.stage===5&&active.saved.elapsed>=active.durations[5]){complete();return}if(driving(active?.saved.stage)){speed=speed%3+1;active.saved.playback=speed;life.saveGame();refresh()}};
  skip.onclick=()=>{if(active&&!active.loading&&driving(active.saved.stage))finishDrive(active)};
  refresh();
 }
 function complete(){if(!active)return;const {done,event}=active;stop();delete event.transport;done()}
 function refresh(){
  const {saved,dest,shown,gender}=active,stage=saved.stage;
  heading.textContent=tr(...words[stage]);
  const ready=stage===5&&saved.elapsed>=active.durations[5];
  button.hidden=!ready&&!driving(stage);
  skip.hidden=!driving(stage);
  skip.textContent=tr('Skip drive','Lewati perjalanan','Omitir trayecto');
  button.textContent=ready?tr('Check in','Daftar masuk','Registrarme'):speed+'×';
  button.setAttribute('aria-label',ready?button.textContent:tr('Change playback speed','Ubah kecepatan adegan','Cambiar velocidad'));
  hud.dataset.stage=String(stage);
  if(stage===shown)return;
  active.shown=stage;
  const key=stage===1?'arrival':stage===5&&!active.event.training?'reception':null;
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
  const wasDriving=driving(stage),castOnRoad=locals.filter(p=>p.variant!==38);
  if(wasDriving){
   const route=stage===0?{...run.outbound,length:run.roadApproach}:ride;
   const travelTime=dt*speed,count=Math.max(1,Math.ceil(travelTime/.10)),sub=travelTime/count;
   for(let i=0;i<count;i++){
    const pose=route.pose(run.roadMeters,run.roadOffset);
    const van={...pose,siren:true,speed:run.roadSpeed,corridor:[3,6,9,12,15,18].map(d=>route.pose(Math.min(route.length,run.roadMeters+d),run.roadOffset))};
    const view={...s,...pose,mode:'walk',boardSeated:true,safetyEnabled:false,ambulance:van,incident:stage===0?s.incident:null};
    advanceResponseTraffic(view,castOnRoad,t-(count-1-i)*sub,sub);
    const step=responseDrive(route,{meters:run.roadMeters,speed:run.roadSpeed,offset:run.roadOffset,goal:run.roadGoal},sub,currentTraffic());
    const lateralSpeed=(step.offset-run.roadOffset)/Math.max(.01,sub);
    const steer=Math.max(-.29,Math.min(.29,Math.atan2(lateralSpeed,Math.max(2.5,step.speed))));
    run.turn=(run.turn||0)+(steer-(run.turn||0))*(1-Math.exp(-sub*6));
    run.roadOffset=saved.roadOffset=step.offset;run.roadGoal=step.goal;
    run.roadMeters=saved.roadMeters=step.meters;run.roadSpeed=step.speed;
    run.focus=route.pose(step.meters,step.offset);
    saved.elapsed=durations[stage]*(route.length?step.meters/route.length:1);
    if(step.meters>=route.length-.025){finishDrive(run);break}
   }
  }else{
   saved.elapsed+=dt;
   if(stage<5&&saved.elapsed>=durations[stage]){saved.elapsed=0;saved.stage++;life.saveGame();refresh()}
  }
  stage=saved.stage;const f=clamp(saved.elapsed/durations[stage]),u=smooth(f);
  if(run.lastSave>2.5){life.saveGame();run.lastSave=0}
  let van=stage===0?run.outbound.pose(run.roadMeters,run.roadOffset):
      stage<3?pickup:ride.pose(stage===3?run.roadMeters:ride.length,stage===3?run.roadOffset:0);
  if(stage===0||stage===3){
   caption.textContent=tr('Emergency response · Traffic yields','Respons darurat · Lalu lintas memberi jalan','Respuesta de emergencia · El tráfico cede el paso')+' · '+Math.round(run.roadSpeed*2.237)+' mph';
  }
  if(stage===0||stage===3)van={...van,yaw:van.yaw+(run.turn||0)};
  const rear=offset(van,0,3.7),inside=offset(van,0,2.2);
  const target={x:dest.front[0],z:dest.front[1]},apron={x:dest.spawn[0],z:dest.spawn[1]};
  let pos=patient,team=null,medic=null,shot,hidden=false,walk=0,face=van.yaw,fall=0;
  const vanCamera=camera(offset(van,-4.2,8.4),4.05,offset(van,0,-1.0),1.1);
  if(stage===0){
   shot=vanCamera;hidden=true;
   if(run.event.junctionPickup){
    heading.textContent=tr('21st Avenue · Ambulance response','21st Avenue · Respons ambulans','21st Avenue · Respuesta de ambulancia');
    if(run.roadMeters>15&&run.roadMeters<61){
     const [x,z]=bridgeXY(1,-31),[tx,tz]=bridgeXY(4,-15);
     shot=camera({x,z},9.2,{x:tx*.48+van.x*.52,z:tz*.48+van.z*.52},.9);
    }
   }else if(f>.85){pos=patient;hidden=false;fall=1}
  }else if(stage<=2){
   team=rescuePose(stage,f,patient,rear,inside,van,apron,target);pos=team.body;hidden=true;
   const subject=stage===1&&f<.52?team.responders:pos;
   if(run.event.junctionPickup){
    // Watch from the west sidewalk. Cars can continue along the curb lane
    // without passing through the camera during the assessment or lift.
    const [u,v]=bridgeUV(subject.x,subject.z),load=stage===2?smooth((f-.57)/.39):0;
    const [x,z]=bridgeXY(Math.min(-10.2,u-2.55),v-2.25-1.20*load);
    const backView=offset(van,2.0,8.4),round=smooth((f-.78)/.15)*(stage===2?1:0);
    shot=camera(between({x,z},backView,round),2.02+load*.24,subject,.56+.25*load);
   }else shot=treatmentCamera(subject,van,(x,z)=>collides(x,z,.25,1.6));
   caption.textContent=stage===1?(f<.52?tr('Two responders bring the stretcher.','Dua petugas membawa tandu.','Dos sanitarios traen la camilla.'):tr('The team checks responsiveness, breathing and injuries.','Tim memeriksa respons, napas, dan cedera.','El equipo comprueba respuesta, respiración y lesiones.')):
    tr(...transferCaption(f));
  }else if(stage===3){hidden=true;shot=vanCamera}
  else if(stage===4){
   team=rescuePose(stage,f,patient,rear,inside,van,apron,target);pos=team.body;hidden=true;
   shot=treatmentCamera(pos,van,(x,z)=>collides(x,z,.25,1.6));
   caption.textContent=tr('The crew unloads the cot and wheels the patient to the entrance.','Petugas menurunkan tandu dan mendorongnya ke pintu masuk.','El equipo descarga la camilla y la lleva a la entrada.');
  }else{
   if(!room){room=createInterior(dest.id,dest.name,s.climate);room.id=dest.id;room.readers=[];room.setEntranceOpen(true)}
   pos={x:0,z:blend(10.7,-1.0,u)};medic={x:1.0,z:pos.z-.45};face=0;walk=f<1?1.65:0;
   shot=camera({x:2.1,z:Math.min(11.1,pos.z+5.1)},2.45,{x:-.5,z:pos.z-2.5},1.1);
   hidden=true;medic=null;
   team={stage:5,progress:f,body:pos,cot:pos,responders:pos,hPatient:1.09,lift:.91,secured:1,walk:f<1?1:0,checking:0,yaw:0};
   if(f===1)refresh();
  }
  if(team)team.interior=stage===5;
  sound(stage===0||stage===3,stage===0?u:.45);
  const vanState={...van,siren:stage===0||stage===3,speed:run.roadSpeed,lights:stage<5,flash:Math.floor(t*2)%2===0,door:stage===1?smooth(f*4):stage===2?1-smooth((f-.98)/.02):stage===4?smooth(f*5):0};
  const view={...s,...(hidden?van:pos),y:0,mode:'walk',yaw:face,face,speed:walk,steer:0,belowBridge:true,viewPreset:null,first:false,
   safetyEnabled:false,responseTrafficAdvanced:wasDriving,rescueDeparture:stage===1||stage===2?ride.pose(0):null,room:stage===5?room:null,entry:null,onBus:null,boardCamera:shot,boardSeated:hidden,crewPose:team,ambulance:stage===5?null:vanState,
   incident:stage<3?{car:s.incident?.car,shift:0,fall}:null,meeting:null,drone:null};
  const cast=stage===5?[]:castOnRoad;
  if(medic)cast.push({...medic,variant:38,belowBridge:true,mode:'walk',familyLook:staff,yaw:stage===1?facing(medic,patient):face,speed:stage===5&&f===1?0:1.5});
  engine.render(view,cast,t,s.climate.period);
  if(!run.bootComplete&&run.event.training&&stage>=(run.event.junctionDrive?4:3)){
   run.bootComplete=true;
   window.dispatchEvent(new Event('campus-rescue-ready'));
  }
 }
 return {get rate(){return playback()},get roadFocus(){return driving(active?.saved?.stage)?active?.focus:null},get active(){return !!active},get training(){return !!active?.event?.training},start,tick,stop}
}
