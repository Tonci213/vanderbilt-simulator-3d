// Fictional, spatially distinct patient journey. All positions are local to
// the illustrated clinic/ED interior, not actual Vanderbilt floor plans.
import {familyLook} from './looks.js';
import {roomRoute} from './roomRoute.js';

export const careRooms={ed:'ed-reception',clinic:'zerfoss'};
export const careStations=Object.freeze({
 reception:{x:-3.7,z:7.25,npcX:-3.7,npcZ:4.8,role:['Receptionist','Resepsionis','Recepcionista'],gender:'female',skin:1,variant:35},
 triage:{x:4.65,z:1.75,npcX:4.65,npcZ:-.6,role:['Triage nurse','Perawat triase','Enfermera de triaje'],gender:'female',skin:4,variant:36},
 exam:{x:-3.15,z:-3.05,npcX:-3.05,npcZ:-4.5,role:['Clinician','Dokter','Profesional clínico'],gender:'male',skin:2,variant:37},
 medicine:{x:5.5,z:-5.06,npcX:5.5,npcZ:-7.2,role:['Care nurse','Perawat','Enfermera'],gender:'female',skin:3,variant:38},
 exit:{x:0,z:9.6,role:['Exit','Pintu keluar','Salida']}
});
const words=(name,action,caption,voice)=>({name,action,caption,voice});
export const careSteps=Object.freeze({
 reception:{station:'reception',...words(
 ['Check in','Daftar masuk','Registrarme'],['Present your fictional visit card','Serahkan kartu kunjungan simulasi','Presentar la tarjeta de visita ficticia'],
 ['The receptionist records a fictional visit and hands you a queue card.','Resepsionis mencatat kunjungan fiktif dan memberi kartu antrean.','La recepción registra una visita ficticia y entrega un turno.'],'reception')},
 triage:{station:'triage',...words(
 ['Triage','Triase','Triaje'],['Sit for the initial assessment','Duduk untuk penilaian awal','Sentarme para la evaluación inicial'],
 ['The nurse checks your fictional symptoms and records an assessment for the clinical team.','Perawat memeriksa keluhan fiktif dan mencatat penilaian untuk tim medis.','La enfermera evalúa síntomas ficticios y registra los datos para el equipo clínico.'],null)},
 exam:{station:'exam',...words(
 ['Medical examination','Pemeriksaan medis','Exploración médica'],['Receive the clinician’s examination','Jalani pemeriksaan dokter','Recibir la exploración clínica'],
 ['The clinician examines the simulated injury and records findings.','Dokter memeriksa cedera simulasi dan mencatat hasil pemeriksaan.','El profesional examina la lesión simulada y registra los hallazgos.'],null)},
 diagnosis:{station:'exam',...words(
 ['Diagnosis and treatment','Diagnosis dan tindakan','Diagnóstico y tratamiento'],['Receive the simulated treatment','Terima tindakan medis simulasi','Recibir el tratamiento simulado'],
 ['The clinician explains the fictional findings and carries out the appropriate scripted care. No real diagnosis or medication is provided.','Dokter menjelaskan hasil pemeriksaan fiktif dan melakukan perawatan sesuai skenario. Ini bukan diagnosis atau pemberian obat nyata.','El profesional explica los hallazgos ficticios y realiza la atención del escenario. No es un diagnóstico ni medicación reales.'],null)},
 medicine:{station:'medicine',...words(
 ['Prescription and aftercare','Resep dan tindak lanjut','Receta y seguimiento'],['Collect the fictional care plan','Ambil rencana perawatan fiktif','Recoger las indicaciones ficticias'],
 ['The care team hands you a sample prescription and follow-up plan. No medicine names, doses or medical instructions are simulated.','Tim medis menyerahkan contoh resep dan rencana kontrol. Tidak ada nama obat, dosis, atau petunjuk medis nyata.','El equipo entrega un ejemplo de receta y plan de seguimiento. No hay nombres de medicamentos, dosis ni instrucciones médicas reales.'],'medicine')},
 insurance:{station:'reception',...words(
 ['Insurance and visit summary','Asuransi dan ringkasan kunjungan','Seguro y resumen de visita'],['Present your simulated insurance card','Serahkan kartu asuransi simulasi','Presentar tarjeta de seguro simulada'],
 ['The receptionist checks simulated insurance, explains that actual coverage varies, and gives you a visit summary. No real bill or payment is created.','Resepsionis memeriksa asuransi simulasi, menjelaskan bahwa tanggungan nyata bisa berbeda, dan memberi ringkasan kunjungan. Tidak ada tagihan atau pembayaran sungguhan.','Recepción revisa el seguro simulado, explica que la cobertura real varía y entrega un resumen. No se crean facturas ni pagos reales.'],'insured')},
 exit:{station:'exit',...words(
 ['Discharge','Selesai kunjungan','Alta'],['Walk out with your visit summary','Keluar membawa ringkasan kunjungan','Salir con el resumen de la consulta'],
 ['Your fictional care visit is complete.','Kunjungan perawatan fiktifmu selesai.','Tu visita de atención ficticia ha terminado.'],'bye')}
});
export const visitStages=Object.keys(careSteps);
export const normalizeStage=k=>visitStages.includes(k)?k:({clinic:'reception',review:'exam',insured:'insurance',estimate:'insurance',bye:'exit',discharge:'reception'}[k]||'reception');
export const nextVisitStage=k=>visitStages[visitStages.indexOf(k)+1]||'departing';
export function visitGoal(stage,tr){
 const step=careSteps[stage];if(!step)return null;
 const point=careStations[step.station],name=tr(...point.role);
 return {x:point.x,z:point.z,spot:[point.x,point.z],host:true,name,label:tr('Walk to ','Jalan ke ','Camina a ')+name,yaw:step.station==='exit'?Math.PI:0}
}
export function nearVisit(s,stage){
 const point=careStations[careSteps[stage]?.station];
 return !!point&&!!s.room&&!s.entry&&!s.liftRide&&!s.onBus&&!s.drone&&!s.meeting&&(s.y??0)<.6&&Math.hypot(s.x-point.x,s.z-point.z)<=(stage==='exit'?.52:1.35)&&s.mode==='walk';
}
export function careCharacters(room){
 return Object.values(careStations).filter(p=>p.gender).map(p=>{
  const look=familyLook(p.gender==='female'?'mother':'father',{skin:p.skin});
  look.bag=false;for(const season in look.wardrobe)Object.assign(look.wardrobe[season],{top:'vest',color:1,bottom:'cargo',bottomColor:0});
  return {x:p.npcX,z:p.npcZ,yaw:Math.PI,speed:0,variant:p.variant,familyLook:look,careStaff:true,name:p.role[0]};
 }).filter(p=>room.clear(p.x,p.z,.38));
}
export function verifyCareAisles(room){
 const s={room,x:room.spawn[0],z:room.spawn[1]},people=careCharacters(room);
 for(const key of visitStages){
  const point=visitGoal(key,(...x)=>x[0]);
  if(!roomRoute(s,people,point).length)return false;
  Object.assign(s,{x:point.x,z:point.z})
 }
 return true;
}
