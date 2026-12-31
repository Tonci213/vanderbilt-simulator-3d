import {campusLines} from './campusVoice.js';
import {clinicStop as clinic} from './communityStops.js';
import {icon} from './icons.js';

// The collision interrupts the current chapter. Only the story state is saved,
// never the transient camera animation, medical data, or contact information.
export function createCare({s,life,show,close,tr,btn,title,$,map,route,newDay,notice,deliverToClinic,readLines,onRelease=()=>{}}){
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
 let waiting=null;
 const animating=()=>waiting!==null&&waiting===life.state().roadEvent;
 function syncInjury(){
  const event=life.state().roadEvent;
  s.injured=pending()&&!!(event?.prior||event?.severity!=='none')
 }

 // All actions work by keyboard or touch. Ignore clicks from a previous panel
 // after a double tap, a resumed save or a changed game session.
 function panel(heading,body,actions,kind=''){
  const game=life.state(),event=game.roadEvent,phase=event?.phase,when=stage();
  if(kind.includes('careRoadside')&&event?.severity!=='severe'&&!event?.called)actions=[...actions,['roadPhone',phoneLabel(),phone]];
  const buttons=actions.map(([id,text],i)=>btn(text,id?'id="'+id+'"':'data-close',i===0)).join('');
  show(heading+body+'<div class="careActions">'+buttons+'</div>','careScene '+kind);
  if(readLines){
   const nodes=[...document.querySelectorAll('#inside .careVoice')];
   if(nodes.length){
    const rows=nodes.map(el=>({text:el.querySelector('p').textContent,gender:el.dataset.careGender,roadLine:el.hasAttribute('data-care-road')?Number(el.dataset.careRoad):undefined}));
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
  game.roadEvent={mode,kind,severity:injury,driver:hasDriver,fault,crossingReason,phase:'scene',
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
  if(needsClinic)game.roadEvent={phase:'clinic',severity:hospital?'severe':event.prior||'minor'};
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
 // Riding is optional. Until arrival the saved position and walking mission
 // stay intact, so closing the panel or reloading cannot skip the visit.
 function escort(result=''){
  if(stage()!=='followup'||!outside())return;
  if(atClinic())return checkIn();
  const message=tr('We’ll take you there. Check in at the front desk.','Kami antar, ya. Daftar di meja depan saat tiba.','Te llevaremos. Regístrate en recepción al llegar.');
  panel(title(result||tr('VUPD · Simulation','VUPD · Simulasi','VUPD · Simulación'),rideClinic()),
   speech('VUPD','yesTogether','route','female')+'<p>'+message+'</p>'+transferArt+'<small>'+fiction()+'</small>',[
    ['careArrive',tr('Arrive at the clinic','Tiba di klinik','Llegar a la clínica'),()=>{
     if(!outside())return;
     if(deliverToClinic)deliverToClinic(clinic);
     else Object.assign(s,{x:clinic.spawn[0],z:clinic.spawn[1],yaw:clinic.yaw,face:clinic.yaw,speed:0,y:0,belowBridge:false});
     life.saveGame();
     if(atClinic())checkIn();
     else info()
    }],
    ['careWalk',goClinic(),()=>{route(clinic);close()}]
   ])
 }
 function roadside(event){
  const {severity,kind,driver:car,fault,mode}=event;
  const minor=severity==='minor',severe=severity==='severe',fall=kind==='fall';
  const name=car?driver():witness(),parked=kind==='parked'&&!car;
  const scene=fall?tr('Fall','Terjatuh','Caída'):parked?tr('Parked car','Mobil parkir','Coche aparcado'):tr('Collision','Tabrakan','Choque');
  const status=severe?tr('Serious injury','Cedera berat','Lesión grave'):minor?tr('Minor injury','Cedera ringan','Lesión leve'):tr('No injury','Tanpa cedera','Sin lesiones');
  const warning=title(tr('Simulation','Simulasi','Simulación')+' · '+scene,status);
  const warningLine=event.crossingReason==='signal'?
   tr('Hey! The hand was red. I hit the brakes as soon as I saw you!','Hei! Tadi lampunya masih tangan merah. Aku langsung injak rem begitu lihat kamu!','¡Oye! La mano estaba en rojo. ¡Frené en cuanto te vi!'):
   tr('Hey! You stepped right into my lane! The crosswalk is over there.','Hei! Kamu tiba-tiba masuk jalur mobilku! Zebra cross-nya ada di sana.','¡Oye! Entraste de golpe en mi carril. El paso de peatones está allí.');
  const voice=(car&&fault&&mode==='walk'?quote(driver(),warningLine,event.crossingReason==='signal'?0:1):'')+speech(name,car?(fault?'crash':'sorry'):'fall',car?'own':'friends');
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
   return panel(warning,voice+speech(name,'witnessAsk'),[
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
  panel(title(scene,tr('Let’s sort this out','Kita selesaikan, ya','Vamos a resolverlo')),mine(help?'witnessYes':'witnessNo')+speech(driver(),help?'write':'details','own')+'<p>'+after+'</p>',[
   ['careResolve',action,release],
   ...(minor?[['careEscort',action+' + '+rideClinic(),()=>release(true)]]:[])
  ],'careRoadside careRequired')
 }
 function phone(){
  const event=life.state().roadEvent;
  if(stage()==='help'&&event?.severity==='severe'&&event.phase==='scene')return next('transfer','assist');
  if(stage()==='help'&&['transfer','discharge'].includes(event?.phase))return present();
  if(event){event.called=true;life.saveGame()}
  panel(title('VUPD',tr('Dispatcher connected · Simulation','Tersambung ke petugas · Simulasi','En línea con la central · Simulación')),
   quote('VUPD',event?tr('I have your location and your report. Is the driver there with you?','Lokasi dan laporanmu sudah saya terima. Pengemudinya masih di sana bersamamu?','Tengo tu ubicación y tu informe. ¿Sigue ahí el conductor?'):
    tr('Campus dispatch. Is this about a road incident?','Pusat bantuan kampus. Apakah kamu ingin melaporkan insiden di jalan?','Central del campus. ¿Quieres informar de un incidente vial?'),event?0:1)+'<small>'+fiction()+'</small>',[
   ['dispatchYes',yes(),()=>acknowledge(true)],['dispatchNo',no(),()=>acknowledge(false)]]);
  function acknowledge(confirmed){
   const reply=event?(confirmed?tr('Thank you. I’ll note who is at the scene.','Terima kasih. Saya catat siapa yang ada di lokasi.','Gracias. Anotaré quién está allí.'):tr('Understood. I’ve recorded your update.','Baik. Saya sudah mencatat kabarmu.','Entendido. He anotado la actualización.')):
    confirmed?tr('Your practice report is recorded.','Laporan latihanmu sudah dicatat.','Tu aviso de práctica quedó registrado.'):tr('All right. You can call back from your student phone.','Baik. Kamu bisa menelepon kembali dari ponsel mahasiswa.','De acuerdo. Puedes volver a llamar desde tu teléfono.');
   panel(title('VUPD',tr('Call complete','Panggilan selesai','Llamada finalizada')),quote('VUPD',reply,event?(confirmed?2:3):(confirmed?4:5)),[['endDispatch',tr('End call','Akhiri panggilan','Colgar'),()=>{if(stage()==='help')present();else if(pending())info();else close()}]])
  }
 }
 function transfer(event){
  panel(title(tr('VUPD · Simulation','VUPD · Simulasi','VUPD · Simulación'),tr('Emergency dispatch · Hospital transfer','Petugas darurat · Menuju rumah sakit','Central de emergencias · Traslado al hospital')),
   quote('VUPD',tr('We have your location. An ambulance is on its way. I’ll stay on the line.','Lokasimu sudah kami terima. Ambulans sedang menuju ke sana. Saya tetap di telepon.','Tenemos tu ubicación. La ambulancia está en camino. Seguiré en la línea.'),6)+speech(event.driver?driver():witness(),'stay')+transferArt+
   '<p>'+tr('The ambulance takes you to the Vanderbilt Emergency Department.','Ambulans mengantarmu ke Vanderbilt Emergency Department.','La ambulancia te lleva a Vanderbilt Emergency Department.')+'</p><small>'+fiction()+'</small>',[
    ['hospitalAdmit',tr('Receive emergency care','Terima perawatan darurat','Recibir atención de urgencia'),()=>next('discharge')]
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
  if(event.phase==='transfer')transfer(event);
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
  const game=life.state(),minor=game.roadEvent?.severity==='minor';
  function finish(anxious){
   if(!atClinic())return;
   game.clinicStage=null;
   delete game.roadEvent;
   syncInjury();
   route(null);
   life.healthVisit(true);
   const result=minor?
    tr('The nurse examines your knee and dresses the scrape.','Perawat memeriksa lututmu dan membalut lukamu.','La enfermera te revisa la rodilla y cura la raspadura.'):
    tr('The clinician checks your recovery and reviews the hospital report with you.','Petugas medis memeriksa kondisimu dan membahas laporan rumah sakit bersamamu.','El equipo revisa tu recuperación y repasa contigo el informe del hospital.');
   panel(title(clinic.name,tr('Visit complete','Pemeriksaan selesai','Visita completada')),'<p>'+result+'</p>'+mine(anxious?'nurseYes':'nurseNo')+speech(label(),anxious?'careYes':'careNo','heart','female'),[
    [null,resume()]
   ])
  }
  panel(title(tr('Clinic · Arrival','Klinik · Tiba di tujuan','Clínica · Llegada'),clinic.name),speech(label(),'nurse','heart','female'),[
   ['careConcern',yes(),()=>finish(true)],
   ['checkIn',no(),()=>finish(false)]
  ],'careRequired')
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
 function cancelAnimation(){waiting=null}
 return {impact,present,update,info,phone,hud,cancelAnimation,get pending(){return pending()},get locked(){return stage()==='help'||stage()==='followup'&&atClinic()}}
}

// Original in-game transfer illustration. The route is decorative, never GPS.
const transferArt=`<svg aria-hidden="true" class="careTransfer" viewBox="0 0 320 68">
 <g fill="currentColor" opacity=".12">
  <path d="M0 49V35h15V21h11v28h5V11h24v38h12V27h28v22h13V17h12v32h7V23h12V7h27v42h8V35h22V23h16v26h20V17h18v32h30V38h50v11Z"/>
 </g>
 <path d="M0 49h320" stroke="currentColor" opacity=".38"/>
 <path d="M0 58h320" stroke="currentColor" stroke-dasharray="14 10" opacity=".4"/>
 <path d="M267 49V16h36v33m-45 0V29h9m36 0h9v20" stroke="#abe2d1" stroke-width="2" fill="#27403f"/>
 <path d="M285 20v12m-6-6h12m-12 22v-9h12v9" stroke="#abe2d1" stroke-width="3" fill="none"/>
 <g class="careVan">
  <path d="M4 45V21h33v5h12l9 12v7Z" fill="#f4e6c7"/>
  <path d="M39 28h9l6 8H39Z" fill="#193746"/>
  <path d="M4 39h51" stroke="#bb7438" stroke-width="3"/>
  <path d="M20 25v11m-5.5-5.5h11" stroke="#266670" stroke-width="3"/>
  <path d="M26 19h9" stroke="#ebac58" stroke-width="3"/>
  <g stroke="#16242e" stroke-width="3.5" fill="#f4e6c7"><circle cx="14" cy="45" r="4"/><circle cx="48" cy="45" r="4"/></g>
 </g>
</svg>`;
