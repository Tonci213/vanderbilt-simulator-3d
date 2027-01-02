// Opaque examination suite. The access opening faces the side corridor.
export function encloseExamRoom(box,solid){
 const walls=[
  [-8.02,-4.45,.16,6.0],[-4.81,-7.45,6.58,.16],[-4.81,-1.45,6.58,.16],
  [-1.6,-5.82,.16,3.26],[-1.6,-1.76,.16,.62]
 ];
 for(const [x,z,w,d] of walls){box(x,1.55,z,w,3.1,d,0xaabfbc);solid(x,z,w,d)}
 box(-1.6,2.75,-3.13,.16,.7,2.12,0xaabfbc);
}
export const careDirections={
 reception:['Go to reception and present your visit card.','Temui resepsionis untuk menyerahkan kartu kunjungan.','Presenta tu tarjeta de visita en recepción.'],
 triage:['Meet the nurse at triage for your initial assessment.','Temui perawat triase untuk pemeriksaan awal.','Acude a triaje para la valoración inicial.'],
 exam:['Enter the examination room through the side doorway and meet the clinician.','Masuk ke ruang periksa melalui pintu samping dan temui dokter.','Entra por la puerta lateral de la consulta para ver al profesional.'],
 diagnosis:['Return to the clinician in the exam room to discuss your results.','Kembali ke dokter di ruang periksa untuk membahas hasil.','Vuelve a la consulta para comentar los resultados.'],
 medicine:['Meet the care nurse to collect your follow-up plan.','Temui perawat untuk mengambil rencana kontrol.','Recoge el plan de seguimiento con enfermería.'],
 insurance:['Return to reception for insurance review and your visit summary.','Kembali ke resepsionis untuk pengecekan asuransi dan ringkasan kunjungan.','Vuelve a recepción para revisar el seguro y recoger el resumen.'],
 exit:['Take your discharge summary and walk to the exit doors.','Bawa ringkasan kunjunganmu dan berjalan ke pintu keluar.','Lleva tu resumen de alta a la salida.']
};
