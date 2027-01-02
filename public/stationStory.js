// Names and roles are fictional. Select by station, never by the player's identity.
const text=(s,i)=>s.split('|')[i];
const cast={
 desk:[13,'Linh','Peer adviser|Pendamping mahasiswa|Mentora estudiantil'],
 consulate:[32,'Amir','Appointment adviser|Pendamping janji temu|Asesor de citas'],
 interview:[22,'Fatima','Practice interviewer|Pewawancara simulasi|Entrevistadora de práctica'],
 airport:[18,'Simón','Arrival host|Pendamping kedatangan|Guía de llegada']
};
const scenes={
 booking:['You brought the confirmation. What appointment time did they give you?|Kamu sudah bawa konfirmasinya. Kamu dapat jadwal wawancara jam berapa?|Traes la confirmación. ¿A qué hora te dieron la cita?',
 'I looked twice. There’s a barcode, but I can’t find a time.|Sudah kucek dua kali. Ada kode batang, tapi jadwalnya nggak ketemu.|He mirado dos veces. Hay un código de barras, pero no veo la hora.',
 'Exactly. When you come back, show me the appointment details you found in the instructions.|Betul. Kalau sudah ketemu, tunjukkan ke saya rincian jadwal dari petunjuknya, ya.|Exacto. Cuando vuelvas, enséñame los detalles de la cita que encontraste en las instrucciones.'],
 signed:['Look closely at the name on these two samples. What catches your eye?|Coba lihat nama di kedua contoh ini. Ada yang beda?|Mira el nombre en estos dos ejemplos. ¿Ves la diferencia?',
 'One letter. I would have missed it if I’d only checked the dates.|Satu huruf. Kalau cuma lihat tanggal, aku pasti nggak sadar.|Una letra. Se me habría pasado si solo mirara las fechas.',
 'Good catch. Keep the corrected sample with your notes for our next meeting.|Teliti juga kamu. Simpan contoh yang sudah dikoreksi bersama catatan untuk pertemuan berikutnya.|Bien visto. Guarda el ejemplo corregido con tus notas para nuestra próxima reunión.'],
 interview:['Take a seat. Imagine this is the first minute of your interview. Tell me about your plans.|Silakan duduk. Bayangkan ini menit pertama wawancaramu. Coba ceritakan rencanamu.|Toma asiento. Imagina el primer minuto de tu entrevista. Cuéntame tus planes.',
 'I brought my notes so I can explain my own study plan clearly.|Aku bawa catatan supaya bisa menjelaskan rencana belajarku sendiri.|Traje mis notas para explicar mi propio plan de estudios.',
 'Thanks for talking it through. Keep the notes that helped you explain it in your own words.|Terima kasih sudah bercerita. Simpan catatan yang membantumu menjelaskan dengan kata-katamu sendiri.|Gracias por contármelo. Quédate con las notas que te ayudaron a explicarlo con tus propias palabras.']
};
export function stationStory(step,set,i,local){
 const key=step.id==='booking'?'consulate':step.id==='interview'?'interview':set;
 const [v,name,title]=cast[key]||cast.desk;
 const lines=scenes[step.id];
 return {variant:local?.variant||v,name:local?.name||name,role:text(title,i),set:key==='interview'?'consulate':key,
  opening:lines?text(lines[0],i):step.scene,
  question:lines?text(lines[1],i):text('Let me check what I brought for this.|Sebentar, aku periksa dulu yang kubawa.|Déjame revisar lo que traje.',i),
  response:lines?text(lines[2],i):step.good}
}
