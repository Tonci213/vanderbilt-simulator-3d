import {rescueCast,helperFor,rescueWords} from './rescueCast.js';
import {clinicStop as clinic} from './communityStops.js';
import {careSteps,careRooms,careStations,visitStages,normalizeStage,nextVisitStage,visitGoal,nearVisit} from './careVisit.js';

export const emergencyStop={id:'ed-reception',name:'Vanderbilt Emergency Department',nameTag:'VUMC · Emergency Department',spawn:[233,317],front:[230,317],yaw:-Math.PI/2,address:'1211 Medical Center Drive, Nashville, TN'};
const careInfo='https://www.vanderbilt.edu/isss/where-to-go-for-health-care/';

// The full care visit is played in the campus engine. Only game state
// persists; no contact information, medical history, real calls or billing.
export function createCare({s,life,close,tr,$,map,route,newDay,notice,deliverToClinic,enterCare,leaveCare,walkCare,
 readLines,transport,onRelease=()=>{},now=()=>performance.now()}){
 const active=()=>life.active&&!life.sample;
 const stage=()=>active()?life.state().clinicStage:null;
 const pending=()=>['help','followup','visit'].includes(stage());
 const event=()=>life.state().roadEvent;
 const outside=()=>!s.room&&!s.entry&&!s.onBus&&!s.liftRide&&!s.drone&&s.mode==='walk'&&s.y<.6;
 const atClinic=()=>outside()&&Math.hypot(s.x-clinic.spawn[0],s.z-clinic.spawn[1])<3.6;
 const label=()=>tr('Student Health','Klinik mahasiswa','Salud estudiantil');
 const fiction=()=>tr('Simulation only. For a real emergency in the U.S., call 911.','Hanya simulasi. Untuk keadaan darurat nyata di AS, hubungi 911.','Solo simulación. Ante una emergencia real en EE. UU., llama al 911.');
 let waiting=null,field=null,presented='',voiceToken=null,actionRun=null,fieldActions=[];
 const animating=()=>waiting!==null&&waiting===event();
 const visitRoom=()=>s.room&&s.room.id===careRooms[event()?.destination==='ed'?'ed':'clinic'];
 function syncInjury(){s.injured=pending()&&!!(event()?.prior||event()?.severity!=='none')}
 function fieldNode(){
  if(field)return field;
  const game=$('#game');if(!game?.appendChild||typeof document==='undefined')return null;
  field=document.createElement('aside');field.id='careField';field.hidden=true;
  field.setAttribute('aria-live','polite');
  game.appendChild(field);return field
 }
 function clearField(){
  presented='';voiceToken=null;fieldActions=[];
  if(field)field.hidden=true
 }
 // A subtitle and contextual action bar stay atop the live canvas. It is
 // never a modal dialog, and never asks the player to choose correct answers.
 function paintField(key,heading,caption,actions=[],foot='',speechLine=null){
  if(key===presented)return;
  presented=key;fieldActions=actions;
  const el=fieldNode();
  if(el){
   el.hidden=false;el.replaceChildren();el.dataset.kind=stage()==='help'?'road':'visit';
   const b=document.createElement('b');b.textContent=heading;el.append(b);
   const p=document.createElement('span');p.className='careCaption';p.textContent=caption;el.append(p);
   if(foot){const small=document.createElement('small');small.textContent=foot;el.append(small)}
   if(actions.length){
    const row=document.createElement('div');row.className='careFieldActions';
    for(const [id,label] of actions){const btn=document.createElement('button');btn.id=id;btn.type='button';btn.textContent=label;btn.onclick=()=>activate(id);row.append(btn)}
    el.append(row)
   }
  }
  if(speechLine){
   const token=voiceToken={key};
   readLines?.([speechLine],()=>voiceToken===token&&pending())
  }
 }
 function activate(id){
  const action=fieldActions.find(x=>x[0]===id);if(!action)return false;
  const key=presented;
  fieldActions=[];if(field)for(const b of field.querySelectorAll('button'))b.disabled=true;
  action[2]();
  // An interaction which cannot advance (for example a moved player) may be tried again.
  if(presented===key)presented='';
  return true
 }
 function talk(role,key){
  const helper=helperFor(event()),gender=role==='helper'?helper.gender:role==='patient'?(s.avatar?.gender||'male'):(helper.gender==='female'?'male':'female');
  return {text:tr(...rescueWords[key]),gender,castBank:role+'-'+(role==='helper'?helper.name:gender),castKey:key}
 }
 function careVoice(text,step){
  const station=careStations[step.station],gender=station.gender||'female';
  // Reuse existing recorded text when semantically appropriate, otherwise the
  // ordinary speech system can read the localized fictional action caption.
  return step.voice&&step.voice!=='medicine'&&step.voice!=='insured'?{...talk('staff',step.voice),gender,castBank:'staff-'+gender}:{text,gender}
 }
 function impact({mode=s.mode,severity='severe',driver=false,fault=false,crossingReason=null,defer=false,kind='car'}={}){
  if(!active()||['help','visit'].includes(stage()))return false;
  const game=life.state(),prior=stage()==='followup';
  const injury=['none','minor','severe'].includes(severity)?severity:'severe';
  game.roadIncidents=(game.roadIncidents||0)+1;
  game.roadEvent={cast:(game.roadIncidents-1)%rescueCast.length,mode,kind,severity:injury,driver,fault,crossingReason,phase:'scene',
   prior:prior?(game.roadEvent?.severity||'minor'):null};
  game.clinicStage='help';s.speed=0;syncInjury();clearField();
  if(!prior&&injury!=='none')life.healthVisit(false);else life.saveGame();
  waiting=defer?event():null;
  if(!waiting)present();
  return true
 }
 function releaseRoad(ride=false){
  const g=life.state(),e=event();
  const needsClinic=!!e.prior||e.severity!=='none';
  g.clinicStage=needsClinic?'followup':null;
  if(needsClinic)g.roadEvent={cast:e.cast,phase:'clinic',severity:e.severity==='severe'?'severe':e.prior||'minor',destination:'clinic'};
  else delete g.roadEvent;
  waiting=null;syncInjury();clearField();onRelease();
  route(needsClinic?clinic:null);life.saveGame();close();
  if(ride&&needsClinic&&outside())escort();
  else notice(needsClinic?tr('Follow the marked route to Zerfoss Student Health.','Ikuti penanda menuju Zerfoss Student Health.','Sigue la marca hasta Salud Estudiantil Zerfoss.'):
   tr('Incident report complete. Resume your day.','Laporan kejadian selesai. Lanjutkan aktivitas.','Informe del incidente terminado. Continúa tu día.'))
 }
 function escort(){
  if(stage()!=='followup'||!outside())return;
  if(atClinic())return admit('clinic',true);
  const g=life.state();g.clinicStage='help';g.roadEvent={...event(),phase:'transfer',destination:'clinic',released:true};
  life.saveGame();present()
 }
 function dispatch(){
  const e=event();if(!e||stage()!=='help')return false;
  e.called=true;e.destination=e.severity==='severe'?'ed':'clinic';e.phase='transfer';
  life.saveGame();clearField();present();return true
 }
 function roadside(e){
  const severe=e.severity==='severe',minor=e.severity==='minor',helper=helperFor(e);
  const key=e.driver&&e.fault&&e.mode==='walk'?(e.crossingReason==='signal'?'signal':'lane'):e.driver?(e.fault?'shock':'sorry'):'witness';
  const speech=talk('helper',key),heading=helper.name+' · '+tr('Road incident','Insiden di jalan','Incidente vial');
  if(severe){
   const caption=speech.text+' '+tr('Emergency help is required. Stay with the responder.','Bantuan darurat diperlukan. Tetap bersama penolong.','Se requiere ayuda de emergencia. Quédate con quien te ayuda.');
   paintField('road-severe-'+life.state().roadIncidents,heading,caption,[
    ['requestHelp',tr('Call 911 · simulation','Hubungi 911 · simulasi','Llamar al 911 · simulación'),dispatch]
   ],fiction(),speech);return
  }
  if(e.phase==='scene'&&e.driver){
   paintField('road-report-'+life.state().roadIncidents,heading,speech.text,[
    ['careResolve',tr('Exchange fictional contact details and record the incident','Tukar kontak fiktif dan catat kejadian','Intercambiar datos ficticios y registrar el incidente'),()=>{
     e.phase='resolve';life.saveGame();present()
    }]],fiction(),speech);return
  }
  const follow=minor||e.prior;
  paintField('road-resolve-'+life.state().roadIncidents,heading,
    follow?tr('Your fictional injury needs routine assessment at Zerfoss.','Cedera fiktifmu perlu diperiksa di Zerfoss.','Tu lesión ficticia requiere revisión rutinaria en Zerfoss.'):
    tr('The fictional incident is recorded.','Insiden fiktif sudah dicatat.','Se registra el incidente ficticio.'),[
    ['careWalk',follow?tr('Walk to Zerfoss','Jalan ke Zerfoss','Caminar a Zerfoss'):tr('Resume my day','Lanjutkan aktivitas','Continuar mi día'),()=>releaseRoad()],
    ...(follow?[['careEscort',tr('Request an assisted ride','Minta diantar petugas','Pedir traslado asistido'),()=>releaseRoad(true)]]:[])
   ],fiction())
 }
 function transfer(e){
  e.destination??=e.severity==='severe'?'ed':'clinic';clearField();
  transport(e,()=>{
   if(stage()!=='help'||e!==event())return;
   if(!e.released)onRelease();
   const where=e.destination==='ed'?emergencyStop:clinic;
   deliverToClinic?.(where);
   // The ambulance's 3D arrival already crossed the door. Continue in the
   // same illustrative room with movement controls and patient stations.
   admit(e.destination,false)
  })
 }
 function admit(destination,walkIn=false){
  const g=life.state(),e=event();if(!e)return false;
  if(destination==='clinic'&&walkIn&&!atClinic())return false;
  e.destination=destination;e.phase=normalizeStage(e.visitStage||e.phase);
  e.visitStage=e.phase;e.visitRoom=careRooms[destination];e.visitPosition=null;
  g.clinicStage='visit';route(null);clearField();life.saveGame();close();
  enterCare?.(destination==='ed'?emergencyStop:clinic,e.visitRoom,null,walkIn);
  return true
 }
 function present(){
  if(stage()!=='help')return false;
  waiting=null;const game=life.state();
  game.roadEvent??={phase:'scene',severity:'severe',mode:'walk',driver:false};
  const e=event();
  if(['transfer','board','ride'].includes(e.phase))transfer(e);
  else if(e.phase==='discharge'){
   // Interrupted older save: resume the full simulated ED visit, not a modal discharge.
   onRelease();deliverToClinic?.(emergencyStop);admit('ed',false)
  }else roadside(e);
  return true
 }
 function goal(){return stage()==='visit'&&visitRoom()?visitGoal(event().visitStage,tr):null}
 function perform(){
  const e=event(),step=careSteps[e?.visitStage];
  if(stage()!=='visit'||!step||!visitRoom()||!nearVisit(s,e.visitStage)||actionRun)return false;
  if(e.visitStage==='exit'){
   e.completedVisit=[...(e.completedVisit||[]),'exit'];
   e.phase=e.visitStage='departing';clearField();life.saveGame();
   s.yaw=s.face=Math.PI;s.room.careExitReady=true;leaveCare?.();return true
  }
  actionRun={event:e,stage:e.visitStage,until:now()+Math.max(4500,Math.min(9000,tr(...step.caption).length*42))};presented='';paintVisit();return true
 }
 function finishStep(){
  const e=event(),index=e?.visitStage;if(!actionRun||actionRun.event!==e||actionRun.stage!==index)return;
  actionRun=null;
  for(const npc of s.room?.readers||[])if(npc.careStaff)npc.talking=npc.waving=false;
  e.completedVisit=[...new Set([...(e.completedVisit||[]),index])];
  e.phase=e.visitStage=nextVisitStage(index);
  e.visitPosition=[s.x,s.z,s.yaw];life.saveGame();presented='';paintVisit()
 }
 function paintVisit(){
  if(!visitRoom()||s.entry)return;
  const e=event(),step=careSteps[e?.visitStage];if(!step)return;
  const ready=nearVisit(s,e.visitStage),name=tr(...careStations[step.station].role),i=visitStages.indexOf(e.visitStage)+1;
  const heading=(e.destination==='ed'?'Emergency Department':'Zerfoss')+' · '+i+'/'+visitStages.length+' · '+name;
  const key=[life.state().roadIncidents,e.destination,e.visitStage,ready,!!actionRun,heading].join(':');
  if(actionRun){
   for(const npc of s.room.readers||[])if(npc.careStaff){npc.talking=npc.variant===careStations[step.station].variant;npc.waving=npc.talking}
   const caption=e.visitStage==='diagnosis'?(e.destination==='ed'?tr('Fictional ED diagnosis: impact-related leg injury. The team carries out scripted treatment and prepares follow-up. No actual diagnosis or medication is provided.','Diagnosis fiktif IGD: cedera kaki akibat benturan. Tim melakukan perawatan sesuai skenario dan menyiapkan kontrol. Ini bukan diagnosis atau pemberian obat nyata.','Diagnóstico ficticio de urgencias: lesión de pierna por impacto. El equipo realiza la atención prevista y organiza el seguimiento. No es un diagnóstico ni medicación reales.') : e.severity==='minor'?tr('Fictional diagnosis: superficial abrasion. The clinician cleans and dresses the simulated injury. No actual diagnosis or medication is provided.','Diagnosis fiktif: luka lecet superfisial. Dokter membersihkan dan membalut luka simulasi. Ini bukan diagnosis atau pemberian obat nyata.','Diagnóstico ficticio: raspadura superficial. El profesional limpia y cubre la lesión simulada. No es un diagnóstico ni medicación reales.') : tr('Fictional follow-up: the clinician reviews the ED report and documents recovery progress.','Kontrol fiktif: dokter meninjau laporan IGD dan mencatat perkembangan pemulihan.','Seguimiento ficticio: el profesional revisa el informe de urgencias y registra el progreso.')):tr(...step.caption);
   const voice=e.visitStage==='diagnosis'&&e.destination==='clinic'?(e.severity==='minor'?{...talk('staff','exam'),gender:'male',castBank:'staff-male'}:{...talk('staff','review'),gender:'male',castBank:'staff-male'}):careVoice(caption,step);
   paintField(key,heading,caption,[],fiction(),voice);return
  }
  const caption=ready?tr(...step.action):tr('Walk to the highlighted care station.','Jalan menuju pos perawatan yang ditandai.','Camina hasta la estación de atención marcada.');
  const act=ready?()=>perform():()=>walkCare?.(goal());
  paintField(key,heading,caption,[[ready?'careAction':'careWalkStation',ready?tr(...step.action):goal().label,act]],fiction())
 }
 function finishVisit(){
  const g=life.state(),e=event(),ed=e.destination==='ed';
  g.careHistory??=[];g.careHistory.push({kind:ed?'emergency':'clinic',severity:e.severity,steps:[...(e.completedVisit||[])],summary:true});g.careHistory=g.careHistory.slice(-15);
  clearField();actionRun=null;
  if(ed){
   // Emergency discharge is not the end of a serious-injury pathway.
   g.clinicStage='followup';g.roadEvent={cast:e.cast,phase:'clinic',severity:'severe',destination:'clinic'};
   newDay();route(clinic);life.saveGame();syncInjury();
   notice(tr('Discharge complete. Follow up at Zerfoss Student Health.','Selesai dari IGD. Lanjutkan kontrol di Zerfoss Student Health.','Alta de urgencias. Acude a seguimiento a Salud Estudiantil Zerfoss.'))
  }else{
   g.clinicStage=null;delete g.roadEvent;route(null);syncInjury();
   life.healthVisit(true);notice(tr('Mission complete · care and follow-up','Misi selesai · perawatan dan kontrol','Misión completa · atención y seguimiento'))
  }
 }
 function phone(){
  if(stage()==='help'&&event()?.severity==='severe')return dispatch();
  if(stage()==='followup'&&outside())return escort();
  notice(fiction())
 }
 function info(){
  if(stage()==='help')return animating()||present();
  if(stage()==='visit')return walkCare?.(goal());
  if(stage()==='followup'){route(clinic);close();notice(tr('Follow the route to Zerfoss · ','Ikuti jalur menuju Zerfoss · ','Sigue la ruta a Zerfoss · ')+clinic.record.address);return}
  map?.(clinic);notice(fiction()+' '+careInfo)
 }
 function update(){
  if(!pending()){
   s.injured=false;if(presented)clearField();actionRun=null;return false
  }
  // Older saves can carry a follow-up flag without the incident record.
  if(stage()==='followup'&&!event()){
   life.state().roadEvent={phase:'clinic',severity:'minor',destination:'clinic'};
   life.saveGame()
  }
  syncInjury();const e=event();
  if(stage()==='help')return animating()||present();
  if(stage()==='followup'){
   if(atClinic())return admit('clinic',true);
   route(clinic);return false
  }
  if(s.entry)return false;
  if(!visitRoom()){
   if(e.visitStage==='departing'){finishVisit();return false}
   if(!s.room){
    const dest=e.destination==='ed'?emergencyStop:clinic;
    const saved=Array.isArray(e.visitPosition)?{x:e.visitPosition[0],z:e.visitPosition[1],yaw:e.visitPosition[2]}:null;
    deliverToClinic?.(dest);
    enterCare?.(dest,e.visitRoom||careRooms[e.destination==='ed'?'ed':'clinic'],saved,false)
   }
   return false
  }
  if(e.visitStage==='departing'){
   s.room.careExitReady=true;
   if(!s.entry)leaveCare?.();
   return false
  }
  e.visitPosition=[s.x,s.z,s.yaw];
  if(actionRun){
   if(!nearVisit(s,actionRun.stage)){actionRun=null;for(const npc of s.room.readers||[])npc.talking=npc.waving=false;presented=''}
   else if(now()>=actionRun.until)finishStep()
  }
  paintVisit();return false
 }
 function hud(meters){
  const el=$('#healthMission');if(!el)return;
  el.hidden=!['followup','visit'].includes(stage());
  if(el.hidden)return;
  const g=goal(),e=event();
  const text=stage()==='visit'?(g?g.name+' · '+Math.round(Math.hypot(s.x-g.x,s.z-g.z))+' m':label()):
   (e?.severity==='minor'?tr('Visit Zerfoss','Ke klinik Zerfoss','Visita Zerfoss'):tr('Follow-up at Zerfoss','Kontrol ke Zerfoss','Cita en Zerfoss'))+
   ' · '+(meters??Math.round(Math.hypot(s.x-clinic.spawn[0],s.z-clinic.spawn[1])))+' m';
  if(el.textContent!==text)el.textContent=text;el.onclick=info;
 }
 function cancelAnimation(){waiting=null;actionRun=null;clearField()}
 return {impact,present,update,info,phone,hud,cancelAnimation,goal,perform,activate,get actions(){return fieldActions.map(a=>a[0])},
  get pending(){return pending()},get locked(){return stage()==='help'||stage()==='visit'&&!!actionRun}}
}
