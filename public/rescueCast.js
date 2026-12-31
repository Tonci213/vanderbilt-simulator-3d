import {familyLook} from './looks.js';

// All named roadside characters are adults. The selected look and voice share a save key.
export const rescueCast=[
 {name:'Ruth',age:69,role:'grandmother',skin:3,gender:'female'},
 {name:'Elena',age:42,role:'mother',skin:2,gender:'female'},
 {name:'Walter',age:73,role:'grandfather',skin:4,gender:'male'},
 {name:'Nia',age:21,role:'wife',skin:5,gender:'female'},
 {name:'Daniel',age:47,role:'father',skin:0,gender:'male'}
];
export function helperFor(event){
 const i=Number.isInteger(event?.cast)?event.cast:0;
 return rescueCast[(i%rescueCast.length+rescueCast.length)%rescueCast.length]
}
export const helperLook=h=>familyLook(h.role,{skin:h.skin});
export const rescueWords={
 witness:['I saw what happened. I’ll stay here with you.','Aku lihat kejadiannya. Aku temani kamu di sini, ya.','Vi lo que pasó. Me quedo aquí contigo.'],
 signal:['The hand was red! I braked as soon as I saw you. Are you hurt?','Tadi lampunya masih tangan merah! Aku langsung injak rem. Kamu terluka?','¡La mano estaba en rojo! Frené en cuanto te vi. ¿Te hiciste daño?'],
 lane:['Hey! The crosswalk is over there. Are you hurt?','Hei! Zebra cross-nya di sana. Kamu terluka?','¡Oye! El paso de peatones está allí. ¿Te hiciste daño?'],
 shock:['That scared me. Are you all right?','Aku kaget banget. Kamu nggak apa-apa?','¡Qué susto! ¿Estás bien?'],
 sorry:['I didn’t see you in time. Are you hurt?','Aduh, aku terlambat melihatmu. Kamu terluka?','No te vi a tiempo. ¿Te hiciste daño?'],
 ask:['Should we ask the witness what happened?','Mau kita tanya saksi yang lihat kejadiannya?','¿Le preguntamos al testigo qué pasó?'],
 stay:['I can see the lights now. I’ll wave them over.','Lampunya sudah kelihatan. Aku lambaikan tangan, ya.','Ya veo las luces. Voy a hacerles señas.'],
 help:['My leg hurts. Could you stay a minute?','Kakiku sakit. Bisa temani aku sebentar?','Me duele la pierna. ¿Puedes quedarte un momento?'],
 shaken:['I’m a little shaken. Thanks for stopping.','Aku masih agak kaget. Makasih sudah berhenti.','Todavía estoy temblando. Gracias por parar.'],
 ready:['I’m ready. Can you help me inside?','Aku siap. Bisa bantu aku masuk?','Estoy listo para subir. ¿Me puedes ayudar?'],
 question:['How will I know what to do at home?','Nanti di rumah aku harus bagaimana?','¿Cómo sabré qué hacer en casa?'],
 thanks:['I have my visit notes. Thank you. Goodbye!','Catatan kunjungannya sudah kubawa. Terima kasih. Sampai jumpa!','Tengo las notas de la consulta. Muchas gracias. ¡Adiós!'],
 arrival:['We’re here. I’ll open the door and help you aboard.','Kami sudah sampai. Saya buka pintunya dan bantu kamu naik.','Ya llegamos. Abro la puerta y te ayudo a subir.'],
 reception:['Come in. I’ve got your handoff notes. Let’s find you a seat.','Silakan masuk. Saya sudah terima catatan dari petugas. Mari, duduk dulu.','Adelante. Ya recibí el informe del traslado. Vamos a buscarte asiento.'],
 exam:['I’ve checked your injury. Let’s clean and dress the scrape.','Saya sudah periksa lukamu. Sekarang kita bersihkan dan balut bagian yang lecet.','Ya revisé la lesión. Vamos a limpiar y cubrir la raspadura.'],
 review:['I’ve read your hospital report. Let’s check how you’re recovering.','Saya sudah baca laporan dari IGD. Mari kita periksa pemulihanmu.','Ya leí el informe de urgencias. Vamos a revisar cómo te recuperas.'],
 medicine:['Here’s your medicine and a written care plan. If you feel worse, seek help right away.','Ini obat dan petunjuk perawatanmu. Kalau kondisimu memburuk, segera cari bantuan, ya.','Aquí tienes tu medicamento y las indicaciones por escrito. Si empeoras, pide ayuda enseguida.'],
 insurance:['There’s no office copay for this routine visit. Some medicines or tests can cost extra. Would you like us to check your insurance?','Kunjungan rutin ini tanpa biaya konsultasi. Obat atau tes tertentu bisa berbiaya. Mau kami cek asuransimu?','Esta consulta de rutina no tiene copago. Algunos medicamentos o pruebas pueden costar extra. ¿Revisamos tu seguro?'],
 insured:['We’ll check coverage before quoting any extra cost. Here’s your visit summary.','Kami cek tanggungan asuransimu sebelum menyampaikan biaya tambahan. Ini ringkasan kunjunganmu.','Revisaremos la cobertura antes de confirmar cualquier cargo extra. Aquí tienes el resumen.'],
 estimate:['Of course. You can ask for an estimate before agreeing to extra charges.','Tentu. Kamu bisa minta perkiraan biaya sebelum menyetujui biaya tambahan.','Claro. Puedes pedir un presupuesto antes de aceptar cargos adicionales.'],
 bye:['Take care on the way home. Goodbye!','Hati-hati di jalan pulang. Sampai jumpa!','Cuídate de camino a casa. ¡Hasta luego!']
};
export const rescueSets={helper:['witness','signal','lane','shock','sorry','ask','stay'],patient:['help','shaken','ready','question','thanks'],staff:['arrival','reception','exam','review','medicine','insurance','insured','estimate','bye']};
export const rescueTiming=(key,lang)=>Math.max(4,Math.ceil(rescueWords[key][lang].split(/\s+/).length*.43+1.3));
export function rescueClip(bank,key,lang){
 const type=bank?.split('-')[0],keys=rescueSets[type];
 if(!keys?.includes(key)||!Number.isInteger(lang)||lang<0||lang>2)return null;
 let offset=0;
 for(const k of keys){const seconds=rescueTiming(k,lang);if(k===key)return ['rescue-'+bank+'-'+lang,offset,seconds];offset+=seconds}
}
