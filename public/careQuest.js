import {rescueCast,helperFor,rescueWords} from './rescueCast.js';
import {rescueScene} from './rescueScene.js';
import {campusLines} from './campusVoice.js';
import {clinicStop as clinic} from './communityStops.js';
import {icon} from './icons.js';

// The collision interrupts the current chapter. Only the story state is saved,
// never the transient camera animation, medical data, or contact information.
export function createCare({s,life,show,close,tr,btn,title,$,map,route,newDay,notice,deliverToClinic,leaveClinic,audible,readLines,onRelease=()=>{}}){
 const active=()=>life.active&&!life.sample;
 const stage=()=>active()?life.state().clinicStage:null;
 const pending=()=>['help','followup'].includes(stage());
 const outside=()=>!s.room&&!s.entry&&!s.onBus&&!s.liftRide&&!s.drone&&s.mode==='walk'&&s.y<.6;
 const atClinic=()=>outside()&&Math.hypot(s.x-clinic.spawn[0],s.z-clinic.spawn[1])<3.6;
 const label=()=>tr('Student Health','Klinik mahasiswa','Salud estudiantil');
 const address=()=>'<p class="careAddress"><b>'+clinic.name+'</b><br>'+clinic.record.address+', Nashville, TN</p>';
 const hint=()=>tr('Use a marked crossing. Wait for the walk signal and check for turning cars.','Gunakan zebra cross. Tunggu sinyal untuk menyeberang dan perhatikan mobil yang berbelok.','Usa los pasos de peatones. Espera la señal peatonal y fíjate en los coches que giran.');
 const fiction=()=>tr('In-game VUPD call. No real call is placed. For a real emergency in the U.S., call 911.','Telepon VUPD dalam gim. Tidak ada panggilan sungguhan. Untuk keadaan darurat nyata di AS, hubungi 911.','Llamada simulada a VUPD. No se realiza una llamada real. Para una emergencia real en EE. UU., llama al 911.');
 const driver=()=>tr('Driver','Pengemudi','Conductor');
 const witness=()=>tr('Bystander','Saksi','Testigo');
 const yes=()=>tr('Yes','Ya','Sí'),no=()=>tr('No','Tidak','No');
 const speech=(person,key,symbol='chat',gender='male')=>'<div class="careVoice" data-care-gender="'+gender+'"><b>'+icon(symbol)+person+'</b><p>'+tr(...campusLines[key])+'</p></div>';
 const phoneLabel=()=>tr('Call VUPD (simulation)','Telepon VUPD (simulasi)','Llamar a VUPD (simulación)');
 const quote=(person,line,index)=>'<div class="careVoice" data-care-road="'+index+'" data-care-gender="'+(person==='VUPD'?'female':'male')+'"><b>'+icon('phone')+person+'</b><p>'+line+'</p></div>';
 const mine=key=>speech(tr('You','Kamu','Tú'),key,'chat',s.avatar?.gender||'male');
 const goClinic=()=>tr('Walk to Zerfoss','Jalan ke Zerfoss','Ir a pie a Zerfoss');
 const rideClinic=()=>tr('Request a ride to Zerfoss','Minta diantar ke Zerfoss','Pedir traslado a Zerfoss');
 const resume=()=>tr('Resume my day','Lanjutkan aktivitas','Continuar mi día');
 const who=()=>helperFor(life.state().roadEvent);
 const me=()=>s.avatar?.gender==='female'?'female':'male';
 const team=()=>who().gender==='female'?'male':'female';
 function say(role,key){
  const helper=who(),gender=role==='helper'?helper.gender:role==='patient'?me():team();
  const name=role==='helper'?helper.name+' · '+helper.age:role==='patient'?tr('You','Kamu','Tú'):tr('Care team','Tim medis','Equipo médico');
  const bank=role+'-'+(role==='helper'?helper.name:gender);
  return '<div class="careVoice" data-care-bank="'+bank+'" data-care-key="'+key+'" data-care-gender="'+gender+'"><b>'+icon(role==='staff'?'heart':'chat')+name+'</b><p>'+tr(...rescueWords[key])+'</p></div>'
 }
 const film=(stage,event)=>rescueScene(stage,event,s.avatar);
 let siren;
 function quiet(){if(siren){siren.pause();siren=null}}
 function approaching(){
  if(!audible?.()||typeof Audio==='undefined')return;
  quiet();siren=new Audio('soundscape/rescue-arrival.mp3');siren.volume=.29;siren.play().catch(()=>{})
 }
 globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)quiet()});
 let waiting=null;
 const animating=()=>waiting!==null&&waiting===life.state().roadEvent;
 function syncInjury(){
  const event=life.state().roadEvent;
  s.injured=pending()&&!!(event?.prior||event?.severity!=='none')
 }

 // All actions work by keyboard or touch. Ignore clicks from a previous panel
 // after a double tap, a resumed save or a changed game session.
 function panel(heading,body,actions,kind=''){
  quiet();
  const game=life.state(),event=game.roadEvent,phase=event?.phase,when=stage();
  if(kind.includes('careRoadside')&&event?.severity!=='severe'&&!event?.called)actions=[...actions,['roadPhone',phoneLabel(),phone]];
  const buttons=actions.map(([id,text],i)=>btn(text,id?'id="'+id+'"':'data-close',i===0)).join('');
  show(heading+body+'<div class="careActions">'+buttons+'</div>','careScene '+kind);
  if(readLines){
   const nodes=[...document.querySelectorAll('#inside .careVoice')];
   if(nodes.length){
    const rows=nodes.map(el=>({text:el.querySelector('p').textContent,gender:el.dataset.careGender,castBank:el.dataset.careBank,castKey:el.dataset.careKey,roadLine:el.hasAttribute('data-care-road')?Number(el.dataset.careRoad):undefined}));
    const replay=document.createElement('button');replay.className='littleLink';
    replay.textContent=tr('Replay conversation','Putar ulang percakapan','Repetir conversación');
    nodes.at(-1).after(replay);
    const live=()=>nodes[0].isConnected&&nodes[0].closest('dialog')?.open;
    replay.onclick=()=>readLines(rows,live,true);readLines(rows,live)
   }
  }
  for(const [id,,fn] of actions){
   if(!id)continue;
   const el=$('#'+id);
   el.onclick=()=>{
    if(el!==$('#'+id)||game!==life.state()||event!==game.roadEvent||phase!==event?.phase||when!==stage())return;
    fn()
   }
  }
  const sceneButton=$('#inside .rescueFilm')?.parentElement?.querySelector('.careActions button');
  if(sceneButton&&['transfer','board','ride'].includes(phase)){
   // Give the vehicle time to reach its mark before the next scene opens.
   const delay=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?250:phase==='board'?3000:3450;
   sceneButton.disabled=true;setTimeout(()=>{if(sceneButton.isConnected)sceneButton.disabled=false},delay)
  }
  const headingEl=$('#inside h3');
  if(headingEl){
   headingEl.tabIndex=-1;
   headingEl.focus({preventScroll:true})
  }
 }
 function impact({mode=s.mode,severity='severe',driver:hasDriver=false,fault=false,crossingReason=null,defer=false,kind='car'}={}){
  if(!active()||stage()==='help')return false;
  const game=life.state(),prior=stage()==='followup';
  const injury=['none','minor','severe'].includes(severity)?severity:'severe';
  game.roadIncidents=(game.roadIncidents||0)+1;
  game.roadEvent={cast:(game.roadIncidents-1)%rescueCast.length,mode,kind,severity:injury,driver:hasDriver,fault,crossingReason,phase:'scene',
   prior:prior?(game.roadEvent?.severity||'severe'):null};
  game.clinicStage='help';
  s.speed=0;
  syncInjury();
  // Another incident en route must neither erase the visit nor charge it twice.
  if(!prior&&injury!=='none')life.healthVisit(false);
  else life.saveGame();
  waiting=defer?game.roadEvent:null;
  if(!waiting)present();
  return true
 }
 function next(phase,answer){
  const event=life.state().roadEvent;
  event.phase=phase;
  if(answer)event.answer=answer;
  life.saveGame();
  present()
 }
 function release(ride=false){
  const game=life.state(),event=game.roadEvent;
  const hospital=event.severity==='severe';
  const needsClinic=!!event.prior||event.severity!=='none';
  game.clinicStage=needsClinic?'followup':null;
  if(needsClinic)game.roadEvent={cast:event.cast,phase:'clinic',severity:hospital?'severe':event.prior||'minor'};
  else delete game.roadEvent;
  waiting=null;
  syncInjury();
  onRelease();
  if(hospital)newDay();
  if(needsClinic)route(clinic);
  life.saveGame();
  if(hospital)return info();
  const result=event.kind==='parked'?
   tr('Note left for the owner','Pesan untuk pemilik sudah ditinggalkan','Nota para el dueño dejada en el coche'):
   event.answer==='witness'?tr('You both signed the report','Laporan sudah kalian tanda tangani','Ambos firmaron el informe'):
   event.driver?tr('You exchanged details','Kalian sudah bertukar kontak','Intercambiasteis los datos'):'';
  if(ride&&needsClinic&&outside())return escort(result);
  close();
  if(result||needsClinic)notice([result,needsClinic?goClinic():''].filter(Boolean).join(' · '))
 }
 function escort(){
  if(stage()!=='followup'||!outside())return;
  if(atClinic())return checkIn();
  const game=life.state();game.clinicStage='help';
  game.roadEvent={...game.roadEvent,phase:'transfer',destination:'clinic',released:true};life.saveGame();present()
 }
 function roadside(event){
  const {severity,kind,driver:car,fault,mode}=event;
  const minor=severity==='minor',severe=severity==='severe',fall=kind==='fall';
  const parked=kind==='parked'&&!car;
  const scene=fall?tr('Fall','Terjatuh','Caída'):parked?tr('Parked car','Mobil parkir','Coche aparcado'):tr('Collision','Tabrakan','Choque');
  const status=severe?tr('Serious injury','Cedera berat','Lesión grave'):minor?tr('Minor injury','Cedera ringan','Lesión leve'):tr('No injury','Tanpa cedera','Sin lesiones');
  const warning=title(tr('Simulation','Simulasi','Simulación')+' · '+scene,status);
  const key=car&&fault&&mode==='walk'?(event.crossingReason==='signal'?'signal':'lane'):car?(fault?'shock':'sorry'):'witness';
  const voice=say('helper',key)+say('patient',minor||severe?'help':'shaken');
  if(severe){
   return panel(warning,voice+'<p>'+tr('Who will call for emergency help?','Siapa yang akan menelepon untuk meminta bantuan darurat?','¿Quién llamará para pedir ayuda?')+'</p><small>'+fiction()+'</small>',[
    ['requestHelp',phoneLabel(),()=>next('transfer','assist')],
    ['careStay',tr('Ask them to call','Minta dia menelepon','Pedirle que llame'),()=>next('transfer','stay')]
   ],'careRoadside careRequired')
  }
  if(!car){
   const action=parked?tr('Leave a note for the owner','Tinggalkan pesan untuk pemiliknya','Dejar una nota para el dueño'):
    minor||event.prior?goClinic():resume();
   return panel(warning,voice+'<p>'+(minor?
    tr('You scraped your knee. Visit Student Health along the gold trail.','Lututmu lecet. Ikuti titik emas ke klinik mahasiswa.','Te has raspado la rodilla. Sigue la ruta dorada hasta Salud Estudiantil.'):
    tr('You’re shaken but unhurt.','Kamu kaget, tapi tidak terluka.','Te llevaste un susto, pero estás bien.'))+'</p>',[
    [minor||event.prior?'careWalk':'careResolve',action,release],
    ...(minor?[['careEscort',parked?tr('Leave a note and request a ride','Titip pesan dan minta diantar','Dejar una nota y pedir traslado'):rideClinic(),()=>release(true)]]:[])
   ],'careRoadside careRequired')
  }
  if(event.phase==='scene'){
   return panel(warning,voice+say('helper','ask'),[
    ['careWitness',yes(),()=>next('resolve','witness')],
    ['careReply',no(),()=>next('resolve','talk')]
   ],'careRoadside careRequired')
  }
  const help=event.answer==='witness';
  const action=help?tr('Write a report together','Buat laporan bersama','Redactar el informe juntos'):tr('Exchange details','Tukar kontak','Intercambiar datos');
  const follow=minor||event.prior;
  const after=follow?
   tr('Next, follow the gold trail to Zerfoss for your clinic visit.','Setelah itu, ikuti titik emas ke klinik Zerfoss.','Después, sigue la ruta dorada hasta la clínica Zerfoss.'):
   mode==='walk'?hint():tr('Leave space to brake next time, especially near intersections.','Beri jarak untuk mengerem, terutama di dekat persimpangan.','Deja espacio para frenar, sobre todo cerca de los cruces.');
  panel(title(scene,tr('Let’s sort this out','Kita selesaikan, ya','Vamos a resolverlo')),mine(help?'witnessYes':'witnessNo')+say('helper','witness')+'<p>'+after+'</p>',[
   ['careResolve',action,release],
   ...(minor?[['careEscort',action+' + '+rideClinic(),()=>release(true)]]:[])
  ],'careRoadside careRequired')
 }
 function phone(){
  const event=life.state().roadEvent;
  if(stage()==='help'&&event?.severity==='severe'&&event.phase==='scene')return next('transfer','assist');
  if(stage()==='help'&&['transfer','board','ride','discharge'].includes(event?.phase))return present();
  if(event){event.called=true;life.saveGame()}
  panel(title('VUPD',tr('Dispatcher connected · Simulation','Tersambung ke petugas · Simulasi','En línea con la central · Simulación')),
   quote('VUPD',event?tr('I have your location and your report. Is the driver there with you?','Lokasi dan laporanmu sudah saya terima. Pengemudinya masih di sana bersamamu?','Tengo tu ubicación y tu informe. ¿Sigue ahí el conductor?'):
    tr('Campus dispatch. Is this about a road incident?','Pusat bantuan kampus. Apakah kamu ingin melaporkan insiden di jalan?','Central del campus. ¿Quieres informar de un incidente vial?'),event?0:1)+'<small>'+fiction()+'</small>',[
   ['dispatchYes',yes(),()=>acknowledge(true)],['dispatchNo',no(),()=>acknowledge(false)]]);
  function acknowledge(confirmed){
   const reply=event?(confirmed?tr('Thank you. I’ll note who is at the scene.','Terima kasih. Saya catat siapa yang ada di lokasi.','Gracias. Anotaré quién está allí.'):tr('Understood. I’ve recorded your update.','Baik. Saya sudah mencatat kabarmu.','Entendido. He anotado la actualización.')):
    confirmed?tr('Your practice report is recorded.','Laporan latihanmu sudah dicatat.','Tu aviso de práctica quedó registrado.'):tr('All right. You can call back from your student phone.','Baik. Kamu bisa menelepon kembali dari ponsel mahasiswa.','De acuerdo. Puedes volver a llamar desde tu teléfono.');
   panel(title('VUPD',tr('Call complete','Panggilan selesai','Llamada finalizada')),quote('VUPD',reply,event?(confirmed?2:3):(confirmed?4:5)),[['endDispatch',tr('End call','Akhiri panggilan','Colgar'),()=>{if(stage()==='help'&&event){event.destination=event.severity==='none'&&!event.prior?'report':'clinic';next('transfer')}
     else if(stage()==='followup'&&outside()&&!atClinic())escort();else if(pending())info();else close()}]])
  }
 }
 function transfer(event){
  event.destination??=event.severity==='severe'?'ed':'clinic';
  const ed=event.destination==='ed',report=event.destination==='report';
  const place=ed?'Vanderbilt Emergency Department':report?'VUPD':clinic.name;
  const head=t=>title('VUPD · '+place,t);
  if(event.phase==='transfer'){
   const message=ed?quote('VUPD',tr('We have your location. An ambulance is on its way. I’ll stay on the line.','Lokasimu sudah kami terima. Ambulans sedang menuju ke sana. Saya tetap di telepon.','Tenemos tu ubicación. La ambulancia está en camino. Seguiré en la línea.'),6):'';
   panel(head(tr('Help is approaching','Bantuan sedang menuju lokasi','La ayuda está en camino')),film('approach',event)+message+say('helper','stay')+(ed?'':say('patient','shaken'))+'<small>'+fiction()+'</small>',[
    [report?'closeReport':'meetCrew',report?tr('Finish incident report','Selesaikan laporan insiden','Terminar el informe'):tr('Meet the response team','Temui petugas yang datang','Recibir al equipo'),report?()=>release():()=>next('board')]
   ],'careRequired');approaching();return
  }
  if(event.phase==='board'){
   panel(head(tr('Board with assistance','Naik dengan bantuan petugas','Subir con ayuda')),film('board',event)+say('staff','arrival')+say('patient','ready'),[
    ['rideToCare',tr('Ride to ','Berangkat ke ','Viajar a ')+place,()=>next('ride')]
   ],'careRequired');return
  }
  panel(head(tr('On the way to care','Dalam perjalanan untuk berobat','De camino al centro')),film('ride',event)+'<p>'+place+'</p>',[
   [ed?'hospitalAdmit':'careArrive',ed?tr('Receive emergency care','Terima perawatan darurat','Recibir atención de urgencia'):tr('Enter Zerfoss','Masuk ke Zerfoss','Entrar a Zerfoss'),()=>{
    if(ed)return next('discharge');
    const game=life.state();game.clinicStage='followup';event.phase='reception';
    if(!event.released)onRelease();
    if(deliverToClinic)deliverToClinic(clinic);else Object.assign(s,{x:clinic.spawn[0],z:clinic.spawn[1],y:0,mode:'walk'});
    life.saveGame();checkIn()
   }]
  ],'careRequired')
 }
 function discharge(event){
  panel(title('Vanderbilt Emergency Department',tr('Ready to go home','Boleh pulang','Alta del hospital')),
   speech(tr('Care team','Tim medis','Equipo médico'),'discharge','heart','female')+
   (event.driver?'<p>'+tr('The driver shared the incident report and sent you a message wishing you well.','Pengemudi sudah membagikan laporan kejadian dan mengirim pesan agar kamu lekas pulih.','El conductor compartió el informe del incidente y te deseó una pronta recuperación.')+'</p>':''),[
    ['careReturn',tr('Return to campus','Kembali ke kampus','Volver al campus'),release]
   ],'careRequired')
 }
 function present(){
  if(stage()!=='help')return false;
  waiting=null;
  const game=life.state();
  // Older saves had only clinicStage. Resume their interrupted emergency.
  game.roadEvent??={phase:'scene',severity:'severe',mode:'walk',driver:false};
  const event=game.roadEvent;
  if(['transfer','board','ride'].includes(event.phase))transfer(event);
  else if(event.phase==='discharge')discharge(event);
  else roadside(event);
  return true
 }
 function info(){
  if(stage()==='help')return animating()||present();
  const follow=stage()==='followup',minor=follow&&life.state().roadEvent?.severity==='minor';
  const intro=minor?tr('Visit the clinic about your scrape. Follow the gold trail on foot.','Periksakan luka lecetmu di klinik. Berjalanlah mengikuti titik emas.','Ve a la clínica para que te revisen la raspadura. Sigue a pie la ruta dorada.'):
   follow?tr('Back at Old Gym, follow the gold trail to the clinic for your follow-up.','Dari Old Gym, ikuti titik emas ke klinik untuk kontrol.','Desde Old Gym, sigue la ruta dorada hasta la clínica para tu revisión.'):
   tr('Zerfoss provides routine student care. The Vanderbilt Clinic is a different location. For a real emergency in the U.S., call 911.','Zerfoss menyediakan layanan kesehatan rutin bagi mahasiswa. The Vanderbilt Clinic berada di lokasi lain. Dalam keadaan darurat nyata di AS, hubungi 911.','Zerfoss ofrece atención médica de rutina para estudiantes. The Vanderbilt Clinic está en otro lugar. En una emergencia real en EE. UU., llama al 911.');
  const tag=minor?tr('Clinic visit','Kunjungan klinik','Visita a la clínica'):follow?tr('Follow-up','Kontrol','Seguimiento'):tr('Student Life','Kehidupan mahasiswa','Vida estudiantil');
  panel(title(tag,label()),address()+'<p>'+intro+'</p><small>'+hint()+'</small>',[
   ['careWalk',tr('Follow the gold trail','Ikuti titik emas','Seguir la ruta dorada'),()=>{route(clinic);close();notice(clinic.name+' · '+clinic.record.address)}],
   ...(follow&&outside()&&!atClinic()?[['careEscort',rideClinic(),()=>escort()]]:[]),
   ['clinicPhone',phoneLabel(),phone],
   ['careMap',tr('Show Zerfoss on the map','Lihat Zerfoss di peta','Ver Zerfoss en el mapa'),()=>map(clinic)]
  ])
 }
 function checkIn(){
  if(!atClinic()||stage()!=='followup')return;
  const game=life.state(),event=game.roadEvent??={severity:'severe',cast:0,phase:'reception'};
  const move=phase=>{if(!atClinic())return;event.phase=phase;life.saveGame();checkIn()};
  const header=t=>title(clinic.name,t);
  const phase=event.phase==='clinic'?'reception':event.phase;
  const visit=(name,body,actions)=>panel(header(name),film(phase,event)+body,actions,'careRequired');
  if(phase==='exam'){
   return visit(tr('Examination','Pemeriksaan','Exploración'),mine(event.concern?'nurseYes':'nurseNo')+say('staff',event.severity==='minor'?'exam':'review'),[
    ['careMedicine',tr('Review my medicine and care plan','Lihat obat dan petunjuk perawatan','Revisar medicación e indicaciones'),()=>move('medicine')]])
  }
  if(phase==='medicine'){
   return visit(tr('Medicine and aftercare','Obat dan perawatan di rumah','Medicación y cuidados en casa'),say('patient','question')+say('staff','medicine')+'<p>'+hint()+'</p>',[
    ['careBilling',tr('Go to the front desk','Ke meja administrasi','Ir a recepción'),()=>move('insurance')]])
  }
  if(phase==='insurance'){
   return visit(tr('Insurance and costs','Asuransi dan biaya','Seguro y gastos'),say('staff','insurance'),[
    ['useInsurance',yes(),()=>move('insured')],['getEstimate',no(),()=>move('estimate')]])
  }
  if(phase==='insured'||phase==='estimate'){
   return visit(tr('Visit summary','Ringkasan kunjungan','Resumen de la visita'),say('staff',phase),[
    ['careSummary',tr('Collect my visit summary','Ambil ringkasan kunjungan','Recoger el resumen'),()=>{event.billing=phase;move('bye')}]])
  }
  if(phase==='bye'){
   return visit(tr('Ready to go home','Waktunya pulang','De vuelta a casa'),say('patient','thanks')+say('staff','bye'),[
    ['careHome',tr('Go home','Pulang','Volver a casa'),()=>{
     if(!atClinic())return;
     game.clinicStage=null;delete game.roadEvent;syncInjury();route(null);
     leaveClinic?.();life.healthVisit(true);close();notice(tr('Visit complete','Pemeriksaan selesai','Visita completada'))
    }]])
  }
  return visit(tr('Clinic check-in','Pendaftaran di klinik','Recepción de la clínica'),say('staff','reception')+'<p>'+tr(...campusLines.nurse)+'</p>',[
   ['careConcern',yes(),()=>{event.concern=true;move('exam')}],['checkIn',no(),()=>move('exam')]])
 }
 function update(){
  // Reconstruct transient flags when a player continues a saved chapter.
  if(!pending()){s.injured=false;return false}
  syncInjury();
  if(stage()==='help')return animating()||present();
  if(atClinic()){checkIn();return true}
  route(clinic);
  return false
 }
 function hud(meters){
  const el=$('#healthMission');
  el.hidden=stage()!=='followup';
  if(el.hidden)return;
  const text=(life.state().roadEvent?.severity==='minor'?
   tr('Visit Zerfoss','Ke klinik Zerfoss','Visita Zerfoss'):
   tr('Follow-up at Zerfoss','Kontrol ke Zerfoss','Cita en Zerfoss'))+' · '+(meters??Math.round(Math.hypot(s.x-clinic.spawn[0],s.z-clinic.spawn[1])))+' m · '+tr('Map','Peta','Mapa')+(outside()?' / VUPD':'');
  if(el.textContent!==text)el.textContent=text;
  el.onclick=info
 }
 function cancelAnimation(){waiting=null;quiet()}
 return {impact,present,update,info,phone,hud,cancelAnimation,get pending(){return pending()},get locked(){return stage()==='help'||stage()==='followup'&&atClinic()}}
}

