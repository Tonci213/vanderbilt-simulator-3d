// Locations are rehearsal stations, not actual government/sponsor offices.
// A player must enter the campus building and meet the fictional staff member.
const t=(v,i)=>v.split('|')[i]||v;
const labels={
 isss:['slc',3,'International student adviser|Penasihat mahasiswa internasional|Asesor internacional','ISSS rehearsal · Student Life Center|Simulasi ISSS · Student Life Center|Práctica ISSS · Student Life Center'],
 sponsor:['slc',6,'Program sponsor (remote)|Sponsor program (daring)|Patrocinador del programa (remoto)','Remote sponsor meeting · Student Life Center|Pertemuan daring sponsor · Student Life Center|Reunión remota · Student Life Center'],
 hr:['slc',5,'HR / payroll adviser|Petugas HR / penggajian|Asesor de RR. HH. / nómina','HR rehearsal station · Student Life Center|Simulasi HR · Student Life Center|Práctica RR. HH. · Student Life Center'],
 ssa:['slc',7,'Social Security officer|Petugas Social Security|Funcionario de Social Security','Off-campus SSA appointment rehearsal · Student Life Center|Simulasi janji SSA di luar kampus · Student Life Center|Práctica de cita externa SSA · Student Life Center'],
 registrar:['kirkland',4,'Registrar representative|Petugas Registrar|Representante de Registro','Registrar rehearsal · Kirkland Hall|Simulasi Registrar · Kirkland Hall|Práctica Registro · Kirkland Hall'],
 academic:['peabodyadmin',2,'Academic adviser|Pembimbing akademik|Asesor académico','Academic advising rehearsal · Peabody Administration|Simulasi bimbingan akademik · Peabody Administration|Práctica asesoría académica · Peabody Administration'],
 career:['slc',8,'Career adviser|Penasihat karier|Asesor profesional','Career advising rehearsal · Student Life Center|Simulasi bimbingan karier · Student Life Center|Práctica asesoría profesional · Student Life Center'],
 uscis:['slc',9,'USCIS application station|Loket simulasi USCIS|Estación de solicitud USCIS','Online USCIS rehearsal · Student Life Center|Simulasi USCIS daring · Student Life Center|Práctica USCIS en línea · Student Life Center']
};
export function stationFor(step,{kind,track,job,lang,preflight=false}){
 if(preflight)return null;
 const id=step.id;
 let role='isss';
 if(['yes','card','updateReg'].includes(id))role='registrar';
 else if(id==='status'&&track==='ext')role='sponsor';
 else if(['enroll','status','academic','atAcademic','cptAcademic','optAcademic'].includes(id))role='academic';
 else if(['listing','cv','trainingOffer','findEmployer'].includes(id))role='career';
 else if(['applySSA','originals'].includes(id))role='ssa';
 else if(['pending','i91','i92','tax','rehire','update','hours','verifyEmployer'].includes(id))role='hr';
 else if(['optFile','optReceipt','optEAD'].includes(id))role='uscis';
 else if(['approval','renew','letter','ssntime','checkin','validation','status','transfer','atRequest','atApproval','atReport','atDates'].includes(id)&&track==='ext')role='sponsor';
 else if(kind==='job'&&['interview','offer','support'].includes(id)&&job){
  return {place:job.place,variant:2,role:t('Hiring supervisor|Penyelia perekrutan|Supervisor de contratación',lang),office:job.office}
 }
 const [place,variant,who,office]=labels[role];
 return {place,variant,role:t(who,lang),office:t(office,lang)}
}
export function stageFor(id,i){
 const stages=[
 [['sponsor','vunet','request','signed','fee','ds160','booking','transfer'],'desk','Your paperwork desk|Meja pengurusan dokumen|Tu mesa de trámites','Admissions / online service|Penerimaan / layanan daring|Admisión / servicio en línea'],
 [['interview'],'consulate','U.S. visa interview rehearsal|Simulasi wawancara visa AS|Práctica de entrevista de visado','Consular officer|Petugas konsulat|Funcionario consular'],
 [['travel','cbp'],'airport','Airport departure & arrival|Keberangkatan dan kedatangan pesawat|Salida y llegada al aeropuerto','Travel / border inspection|Perjalanan / pemeriksaan imigrasi|Viaje / control fronterizo']
 ];
 const row=stages.find(x=>x[0].includes(id))||stages[0];
 return {set:row[1],location:t(row[2],i),role:t(row[3],i)}
}
const docs={
 signed:'Issuer’s corrected form|Dokumen penerbit yang telah dikoreksi|Formulario corregido por el emisor',
 fee:'Fictional SEVIS record|Catatan SEVIS fiktif|Registro SEVIS ficticio',
 ds160:'Fictional visa form|Formulir visa fiktif|Formulario de visa ficticio',
 booking:'Confirmation page|Lembar konfirmasi|Página de confirmación',
 interview:'Interview notes|Catatan wawancara|Notas de entrevista',
 travel:'Travel itinerary|Jadwal perjalanan|Itinerario de viaje',
 cbp:'Carry-on document folder|Map dokumen kabin|Carpeta de documentos de mano',
 i94:'Sample I-94|Contoh I-94|I-94 de muestra',
 yes:'Fictional contact record|Data kontak fiktif|Registro de contacto ficticio',
 validation:'Status confirmation|Konfirmasi status|Confirmación de estado',
 enroll:'Class schedule|Jadwal kuliah|Horario de clases',
 status:'Current class schedule|Jadwal kuliah saat ini|Horario actual',
 cv:'Practice résumé & availability|CV dan jadwal latihan|Currículum y horario de práctica',
 offer:'Fictional offer letter|Surat tawaran fiktif|Oferta ficticia',
 approval:'Work eligibility record|Catatan kelayakan kerja|Registro de elegibilidad laboral',
 support:'Supervisor’s signed form|Formulir bertanda tangan penyelia|Formulario firmado por supervisor',
 letter:'Signed support form|Formulir pendukung bertanda tangan|Formulario de apoyo firmado',
 applySSA:'Practice SSA application|Simulasi pengajuan SSA|Solicitud de práctica SSA',
 pending:'Fictional SSA receipt|Bukti SSA fiktif|Recibo SSA ficticio',
 i91:'Sample I-9 Section 1|Contoh I-9 Bagian 1|I-9 sección 1 de muestra',
 i92:'Sample original documents|Contoh dokumen asli|Documentos originales de muestra',
 tax:'Fictional payroll file|Berkas gaji fiktif|Expediente de nómina ficticio',
 card:'Sample SSN card (no number)|Contoh kartu SSN (tanpa nomor)|Tarjeta SSN de muestra (sin número)',
 update:'Fictional payroll record|Data gaji fiktif|Registro de nómina ficticio',
 trainingOffer:'Practice offer · duties|Tawaran latihan · tugas|Oferta de práctica · funciones',
 verifyEmployer:'Practice offer · dates and location|Tawaran latihan · tanggal dan lokasi|Oferta de práctica · fechas y lugar',
 cptAcademic:'Program requirement & advisor plan|Persyaratan program & rencana pembimbing|Requisito académico y plan del asesor',
 cptRequest:'Offer & program confirmation|Tawaran & konfirmasi program|Oferta y confirmación académica',
 cptApproval:'Sample I-20 with CPT endorsement|Contoh I-20 dengan persetujuan CPT|I-20 de muestra con CPT',
 cptDates:'Fictional authorized work schedule|Jadwal kerja simulasi yang diizinkan|Horario autorizado ficticio',
 optAcademic:'Program completion record|Catatan penyelesaian program|Registro de finalización',
 optRequest:'Practice OPT recommendation packet|Berkas rekomendasi OPT simulasi|Expediente de recomendación OPT',
 optFile:'Sample I-765 & recommended I-20|Contoh I-765 & I-20 berekomendasi|I-765 e I-20 recomendado de muestra',
 optReceipt:'Practice USCIS receipt|Bukti USCIS simulasi|Recibo USCIS de práctica',
 optEAD:'Sample EAD (not valid)|Contoh EAD (tidak berlaku)|EAD de muestra (no válido)',
 optReport:'Practice employer report|Laporan pemberi kerja simulasi|Informe de empleador de práctica',
 atAcademic:'Advisor recommendation & offer|Rekomendasi pembimbing & tawaran|Recomendación académica y oferta',
 atRequest:'Practice AT request|Permohonan AT simulasi|Solicitud AT de práctica',
 atApproval:'Sample sponsor authorization|Contoh otorisasi sponsor|Autorización de patrocinador de muestra',
 atDates:'Authorization dates & employer|Tanggal izin & pemberi kerja|Fechas de autorización y empleador',
 atReport:'Practice employment record|Catatan pekerjaan simulasi|Registro laboral de práctica'
};
export function actionDocuments(step,required,i){
 if(required?.length)return required.filter(x=>x.required).map(x=>x.name);
 return docs[step.id]?[t(docs[step.id],i)]:[]
}
export function outcomeFor(id,i){
 const label=/approval|EAD|Dates|validation|verify/i.test(id)?'Practice status verified|Status simulasi diverifikasi|Estado de práctica verificado':
 /fee|ds160|request|File|apply|receipt/i.test(id)?'Practice request recorded · no real submission|Permohonan simulasi tercatat · tidak dikirim sungguhan|Solicitud de práctica registrada · sin envío real':
 'Action completed · fictional record saved|Tindakan selesai · catatan fiktif tersimpan|Acción completada · registro ficticio guardado';
 return t(label,i)
}
