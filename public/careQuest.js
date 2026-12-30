import {clinicStop as clinic} from './communityStops.js';

// A story interruption. The original chapter and its characters stay intact.
// No phone links or emergency service requests are made from the simulation.
export function createCare({s,life,show,close,tr,btn,title,$,map,route,newDay,notice}){
 const active=()=>life.active&&!life.sample;
 const stage=()=>active()?life.state().clinicStage:null;
 const pending=()=>['help','followup'].includes(stage());
 const atClinic=()=>!s.room&&!s.entry&&!s.onBus&&!s.liftRide&&s.mode==='walk'&&s.y<.6&&Math.hypot(s.x-clinic.spawn[0],s.z-clinic.spawn[1])<3.6;
 const label=()=>tr('Student Health','Klinik mahasiswa','Salud estudiantil');
 const address=()=>'<p><b>'+clinic.name+'</b><br>'+clinic.record.address+', Nashville, TN</p>';
 const hint=()=>tr('Use a marked crossing. Wait for the walk signal where present, look left, right and left again, and check for turning cars.','Gunakan zebra cross. Tunggu sinyal jalan kaki jika tersedia, tengok kiri, kanan, lalu kiri lagi. Perhatikan juga kendaraan yang berbelok.','Usa un paso de peatones. Espera la señal peatonal donde la haya. Mira a la izquierda, a la derecha y otra vez a la izquierda. Ten cuidado con los vehículos que giran.');
 function help(){
  show(title(tr('Simulation · Road incident','Simulasi · Pelanggaran lalu lintas','Simulación · Incidente vial')+' '+life.state().roadIncidents,
   tr('A car hit you','Kamu tertabrak mobil','Te ha atropellado un coche'))+
   '<p>'+tr('You stepped into moving traffic away from a marked crossing. The game has paused. A bystander stops to help.','Kamu masuk ke jalur mobil yang sedang melaju di luar zebra cross. Permainan dijeda. Seseorang berhenti untuk membantumu.','Entraste en el tráfico fuera del paso de peatones. La partida está en pausa. Una persona se acerca para ayudarte.')+'</p>'+
   '<div class="quote21">'+tr('“I’m here with you. I’ll call 911 and tell them where we are.”','“Aku di sini, ya. Aku akan menelepon 911 dan memberi tahu lokasi kita.”','“Estoy contigo. Voy a llamar al 911 para decirles dónde estamos.”')+'</div>'+
   '<p>'+tr('In a real emergency in the U.S., call 911. This button only advances the story.','Dalam keadaan darurat nyata di AS, hubungi 911. Tombol ini hanya melanjutkan cerita.','En una emergencia real en EE. UU., llama al 911. El botón solo avanza la historia.')+'</p>'+
   btn(tr('Simulate emergency assistance','Simulasikan bantuan darurat','Simular asistencia de emergencia'),'id="requestHelp"'),'careScene');
  $('#requestHelp').onclick=()=>{
   if(stage()!=='help')return;
   life.state().clinicStage='followup';
   newDay();route(clinic);life.saveGame();info()
  }
 }
 function info(){
  if(stage()==='help')return help();
  const follow=stage()==='followup';
  const intro=follow?tr('Emergency responders helped you. Later, after being cleared to return to campus, you have a follow-up visit. Start at Old Gym and follow the gold trail to the student clinic.','Petugas darurat sudah menolongmu. Setelah diizinkan kembali ke kampus, kamu punya jadwal kontrol. Mulai dari Old Gym dan ikuti titik emas menuju klinik mahasiswa.','Los servicios de emergencia te atendieron. Cuando ya puedes volver al campus, tienes una cita de seguimiento. Desde Old Gym, sigue la ruta dorada hasta la clínica estudiantil.'):
   tr('Look for Zerfoss on Stevenson Center Lane for routine student care. The Vanderbilt Clinic is a different location. In a real emergency in the U.S., call 911.','Untuk layanan kesehatan rutin mahasiswa, cari Zerfoss di Stevenson Center Lane. The Vanderbilt Clinic berada di lokasi lain. Dalam keadaan darurat nyata di AS, hubungi 911.','Busca Zerfoss en Stevenson Center Lane para atención estudiantil de rutina. The Vanderbilt Clinic es un lugar distinto. En una emergencia real en EE. UU., llama al 911.');
  show(title(follow?tr('Later · Follow-up','Beberapa waktu kemudian · Kontrol','Más tarde · Seguimiento'):'Student Life',label())+address()+
   '<p>'+intro+'</p><p>'+hint()+'</p><div class="stack">'+
   btn(tr('Follow the gold trail','Ikuti titik emas','Seguir la ruta dorada'),'id="careWalk"')+
   btn(tr('Show Zerfoss on the map','Lihat Zerfoss di peta','Ver Zerfoss en el mapa'),'id="careMap"',false)+'</div>','careScene');
  $('#careWalk').onclick=()=>{route(clinic);close();notice(clinic.name+' · '+clinic.record.address)};
  $('#careMap').onclick=()=>map(clinic)
 }
 function checkIn(){
  show(title(tr('Follow-up · Arrival','Kontrol · Tiba di tujuan','Seguimiento · Llegada'),clinic.name)+
   '<div class="quote21">'+tr('“Hi, welcome to Zerfoss. Are you here for your follow-up appointment?”','“Hai, selamat datang di Zerfoss. Kamu datang untuk kontrol, ya?”','“Hola, te damos la bienvenida a Zerfoss. ¿Vienes a tu cita de seguimiento?”')+'</div>'+
   '<p>'+tr('Your regular mission resumes after this simulated visit.','Misi sebelumnya berlanjut setelah simulasi kunjungan ini.','Tu misión anterior se reanuda tras esta visita simulada.')+'</p>'+
   btn(tr('Yes, check me in','Ya, saya mau kontrol','Sí, registrar mi llegada'),'id="checkIn"'),'careScene');
  $('#checkIn').onclick=()=>{
   if(stage()!=='followup'||!atClinic())return;
   life.state().clinicStage=null;route(null);life.healthVisit(true);
   show(title(clinic.name,tr('Visit complete','Kontrol selesai','Visita completada'))+
    '<p>'+tr('“Thanks for coming in. Take care, and see you around!”','“Terima kasih sudah datang. Jaga diri, ya. Sampai jumpa!”','“Gracias por venir. ¡Cuídate y hasta pronto!”')+'</p><p>'+hint()+'</p>'+
    btn(tr('Resume my day','Lanjutkan aktivitas','Continuar mi día')),'careScene')
  }
 }
 function impact(){
  if(!active()||stage()==='help')return false;
  const g=life.state();g.roadIncidents=(g.roadIncidents||0)+1;
  g.clinicStage='help';s.speed=0;life.healthVisit(false);help();return true
 }
 function update(){
  if(!pending())return false;
  if(stage()==='help'){help();return true}
  if(atClinic()){checkIn();return true}
  route(clinic);return false
 }
 function hud(meters){
  const el=$('#healthMission');el.hidden=!pending();
  if(el.hidden)return;
  const text=tr('Follow-up at Zerfoss','Kontrol ke Zerfoss','Cita en Zerfoss')+' · '+(meters??Math.round(Math.hypot(s.x-clinic.spawn[0],s.z-clinic.spawn[1])))+' m · '+tr('Map','Peta','Mapa');
  if(el.textContent!==text)el.textContent=text;
  el.onclick=()=>map(clinic)
 }
 return {impact,update,info,hud,get pending(){return pending()}}
}
