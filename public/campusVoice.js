// Each bank is recorded twice so either avatar and any student can speak a turn.
const banks=[
{
 hello:['Hey! How’s your day going?', 'Hai! Gimana harimu?', '¡Hola! ¿Cómo va el día?'],
 here:['Good to see you. Got a minute to talk?', 'Senang ketemu kamu. Bisa ngobrol sebentar?', 'Qué gusto verte. ¿Tienes un minuto para hablar?'],
 free:['I’ve got a minute before class.', 'Masih ada waktu sebelum kelas.', 'Tengo un momento antes de clase.'],
 busy:['I need to get to class. Catch you later?', 'Aku harus ke kelas dulu. Nanti kita sambung, ya?', 'Tengo que ir a clase. ¿Hablamos luego?'],
 bye:['Of course. See you around!', 'Boleh. Sampai nanti, ya!', 'Claro. ¡Hasta luego!'],
 goodbye:['Thanks. See you later!', 'Makasih. Sampai nanti!', 'Gracias. ¡Hasta luego!'],
 compare:['There are two ways we could go. Want to try the first one?', 'Ada dua pilihan. Mau coba yang pertama?', 'Hay dos opciones. ¿Probamos la primera?'],
 first:['Yeah, let’s start there.', 'Iya, kita mulai dari situ.', 'Sí, empecemos por ahí.'],
 second:['I’d prefer the second one.', 'Aku lebih pilih yang kedua.', 'Prefiero la segunda.'],
 yesTogether:['Sounds good. I’ll come with you.', 'Oke, aku ikut kamu.', 'Me parece bien. Voy contigo.'],
 noTogether:['Sure. We can do that instead.', 'Boleh, kita coba yang itu.', 'Vale, probemos esa.'],
 overwhelmed:['Everything’s due the same week. I don’t even know where to start.', 'Semua tugas numpuk minggu ini. Aku bingung mulai dari mana.', 'Todo vence esta semana. No sé por dónde empezar.'],
 studyAsk:['I know that feeling. Want to compare notes before class?', 'Aku pernah begitu. Mau bandingkan catatan sebelum kelas?', 'Te entiendo. ¿Comparamos apuntes antes de clase?'],
 studyYes:['Yes, I marked the part I didn’t understand.', 'Iya, aku sudah tandai bagian yang belum kupahami.', 'Sí, marqué la parte que no entendí.'],
 studyAnswer:['Let’s look at that part together.', 'Yuk, kita lihat bagian itu bareng.', 'Miremos esa parte juntos.'],
 breakAsk:['It’s been a long day. Want to take a break together?', 'Hari ini panjang banget. Mau istirahat bareng?', 'Ha sido un día largo. ¿Descansamos un rato?'],
 breakYes:['Yes. I could use a little company.', 'Iya. Aku pengin ditemani sebentar.', 'Sí. Me vendría bien un poco de compañía.'],
 breakAnswer:['Come sit here. There’s room for both of us.', 'Sini, duduk. Masih muat buat kita berdua.', 'Siéntate aquí. Hay sitio para los dos.'],
 routeAsk:['Are you looking for your next stop? I can point you there.', 'Kamu lagi cari tujuan berikutnya? Mau kutunjukkan arahnya?', '¿Necesitas indicaciones para llegar a tu próxima parada?'],
 routeYes:['Yes, I could use directions.', 'Iya, aku perlu petunjuk arah.', 'Sí, me vendría bien una indicación.'],
 routeAnswer:['I’ve marked the way on your map.', 'Jalurnya sudah kutandai di petamu.', 'Te marqué el camino en el mapa.'],
 clinicAsk:['You look shaken. Want directions to the student clinic?', 'Kamu kelihatan kaget. Mau kutunjukkan arah ke klinik mahasiswa?', 'Se te ve el susto. ¿Te indico el camino a la clínica?'],
 later:['No thanks. I’ll catch up with you later.', 'Enggak dulu, makasih. Nanti kita sambung, ya.', 'Ahora no, gracias. Hablamos más tarde.']
},
{
 account1:['My login works! I was using the wrong email address.', 'Akhirnya bisa masuk! Tadi aku pakai alamat surel yang salah.', '¡Ya pude entrar! Estaba usando el correo equivocado.'],
 account2:['That happened to me. Try opening your campus inbox next.', 'Aku juga pernah begitu. Sekarang coba buka kotak masuk kampusmu.', 'Me pasó igual. Prueba ahora a abrir el buzón de la universidad.'],
 tour1:['On my tour I wanted to see where students actually spend their day.', 'Waktu tur, aku penasaran mahasiswa biasanya ngapain di sini.', 'En mi visita quería ver dónde pasan el día los estudiantes.'],
 tour2:['Same here. I wrote down a question to ask someone in the program.', 'Aku juga. Aku sudah catat pertanyaan buat mahasiswa program ini.', 'Yo también. Anoté una pregunta para alguien del programa.'],
 dorm1:['Come in. My desk is by the window, and the drawers are under the bed.', 'Masuk, yuk. Mejaku dekat jendela. Lacinya di bawah kasur.', 'Pasa. Tengo el escritorio junto a la ventana y los cajones debajo de la cama.'],
 dorm2:['Oh, that helps. I was wondering where my suitcase would fit.', 'Oh, pantes. Aku tadi bingung mau taruh koper di mana.', 'Ah, ahora entiendo. Me preguntaba dónde cabría mi maleta.'],
 tidy1:['I can barely open the door with my suitcase there.', 'Pintunya susah dibuka gara-gara koperku.', 'Apenas puedo abrir la puerta con mi maleta ahí.'],
 tidy2:['Let’s clear the bed, put your books on the desk, then slide the suitcase underneath.', 'Yuk, rapikan kasurnya, taruh buku di meja, lalu simpan koper di kolong.', 'Hagamos la cama, pongamos los libros en el escritorio y guardemos la maleta debajo.'],
 class1:['I put the class in my cart, but it’s missing from my schedule.', 'Kelasnya sudah masuk keranjang, tapi kok belum ada di jadwal?', 'Puse la clase en el carrito, pero no aparece en mi horario.'],
 class2:['I did that too. Check whether you confirmed enrollment.', 'Aku dulu juga begitu. Coba cek, pendaftarannya sudah kamu konfirmasi?', 'Me pasó igual. Mira si confirmaste la matrícula.'],
 visa1:['I have my arrival documents. One of the dates looks different.', 'Dokumen kedatanganku sudah siap. Ada satu tanggal yang beda.', 'Tengo mis documentos de llegada. Hay una fecha distinta.'],
 visa2:['Let’s write down the question for your international student adviser.', 'Yuk, catat dulu pertanyaannya buat penasihat mahasiswa internasionalmu.', 'Anotemos la pregunta para tu asesor de estudiantes internacionales.'],
 work1:['It’s my first shift. Where do you usually start?', 'Ini sif pertamaku. Biasanya mulai dari mana?', 'Es mi primer turno. ¿Por dónde sueles empezar?'],
 work2:['I check in with the person on duty. We go over the first task together.', 'Aku biasanya lapor ke petugas dulu. Kami bahas tugas pertama bareng.', 'Primero hablo con la persona de guardia. Repasamos juntos la primera tarea.'],
 food1:['I have twenty minutes before class. Is that enough time for lunch?', 'Kelas mulai dua puluh menit lagi. Masih sempat makan, nggak?', 'Tengo veinte minutos antes de clase. ¿Me da tiempo a comer?'],
 food2:['Yes. I brought mine. We can find a table near the door.', 'Sempat. Aku bawa bekal. Kita cari meja dekat pintu, yuk.', 'Sí. Yo traje comida. Busquemos una mesa cerca de la puerta.'],
 project1:['I brought my draft. I’m stuck on what to do next.', 'Drafku sudah kubawa. Aku bingung langkah selanjutnya.', 'Traje mi borrador. No sé muy bien cómo seguir.'],
 project2:['Show me where you got stuck. We can start with one small change.', 'Coba tunjukkan bagian yang bikin bingung. Kita perbaiki satu hal dulu.', 'Enséñame dónde te atascaste. Empecemos con un cambio pequeño.'],
 default1:['Thanks for meeting me here. I’ve got the details in my notes.', 'Makasih sudah mau ketemu di sini. Rinciannya sudah kucatat.', 'Gracias por venir. Tengo los detalles en mis apuntes.'],
 default2:['Great. Let’s look at what we need to do next.', 'Sip. Yuk, kita lihat langkah selanjutnya.', 'Genial. Veamos qué toca hacer ahora.']
},
{
 crash:['Hey! That scared me. Are you all right?', 'Hei! Aku kaget banget. Kamu nggak apa-apa?', '¡Qué susto! ¿Estás bien?'],
 sorry:['I didn’t see you in time. Are you hurt?', 'Aduh, aku terlambat melihatmu. Kamu terluka?', 'No te vi a tiempo. ¿Te hiciste daño?'],
 fall:['I saw you fall. I’m here with you.', 'Aku lihat kamu jatuh. Aku di sini, ya.', 'Te vi caer. Estoy aquí contigo.'],
 witnessAsk:['Should we ask the witness what happened?', 'Mau kita tanya saksi yang lihat kejadiannya?', '¿Le preguntamos al testigo qué pasó?'],
 witnessYes:['Yes. Let’s write down what they saw.', 'Iya. Yuk, kita catat apa yang dia lihat.', 'Sí. Anotemos lo que vio.'],
 witnessNo:['No. Let’s exchange contact details first.', 'Enggak. Kita tukar kontak dulu, ya.', 'No. Intercambiemos los datos primero.'],
 write:['Good idea. I’ve got something to write with.', 'Boleh. Aku bawa alat tulis.', 'Buena idea. Tengo con qué escribir.'],
 details:['Okay. Here are my details.', 'Oke. Ini kontakku.', 'Vale. Aquí tienes mis datos.'],
 stayAsk:['Help is on the way. Would you like me to stay with you?', 'Bantuan sudah dipanggil. Mau aku temani sambil menunggu?', 'La ayuda está en camino. ¿Quieres que me quede contigo?'],
 stayYes:['Yes, please stay with me.', 'Iya, tolong temani aku.', 'Sí, quédate conmigo, por favor.'],
 stayNo:['No, thanks. Could you check where the team is?', 'Enggak, makasih. Bisa cek petugasnya sudah sampai mana?', 'No, gracias. ¿Puedes ver por dónde viene el equipo?'],
 stay:['Of course. I’ll wait here with you.', 'Tentu. Aku tunggu di sini sama kamu.', 'Claro. Espero aquí contigo.'],
 help:['They have our location. They’re on their way.', 'Mereka sudah tahu lokasi kita. Sebentar lagi sampai.', 'Ya saben dónde estamos. Vienen de camino.'],
 nurse:['Welcome back. Would you like to talk about how you’re feeling?', 'Selamat datang. Mau cerita soal perasaanmu sejak kejadian itu?', 'Te damos la bienvenida. ¿Quieres hablar de cómo te has sentido?'],
 nurseYes:['Yes. I’m still shaken up.', 'Iya. Aku masih agak cemas.', 'Sí. Todavía siento nervios.'],
 nurseNo:['No, thank you. I’d just like my checkup.', 'Enggak dulu, makasih. Aku mau periksa saja.', 'No, gracias. Solo quiero hacerme la revisión.'],
 careYes:['Thanks for telling me. We can talk through your options together.', 'Makasih sudah cerita. Kita bisa bahas pilihan bantuanmu bareng.', 'Gracias por contármelo. Podemos repasar juntos las opciones de apoyo.'],
 careNo:['Of course. Thanks for coming in today.', 'Tentu. Makasih sudah datang hari ini.', 'Claro. Gracias por venir hoy.'],
 discharge:['You can return to campus. We’ve arranged your follow-up at the student clinic.', 'Kamu sudah boleh kembali ke kampus. Kontrolmu sudah dijadwalkan di klinik mahasiswa.', 'Puedes volver al campus. Ya tienes cita de seguimiento en la clínica estudiantil.']
},
{
 meetAsk:['Want to meet a student before we look for the classroom?', 'Mau ketemu mahasiswa dulu sebelum kita cari ruang kelas?', '¿Quieres conocer a un estudiante antes de buscar el aula?'],
 quietAsk:['Would you like to try one of the quiet desks?', 'Mau coba duduk di meja belajar yang tenang?', '¿Quieres probar uno de los escritorios de la zona tranquila?'],
 dormChoice1:['I’m trying to picture where I’d live next term.', 'Aku lagi membayangkan semester depan bakal tinggal di mana.', 'Intento imaginarme dónde viviré el próximo semestre.'],
 dormChoice2:['Let’s look at the two places side by side.', 'Yuk, kita lihat kedua pilihan tempat tinggalnya.', 'Veamos los dos alojamientos uno junto al otro.'],
 hankAsk:['Shall we pick Hank Ingram House?', 'Kita pilih Hank Ingram House, ya?', '¿Elegimos Hank Ingram House?'],
 shareAsk:['Would you like to share a place with a roommate?', 'Kamu mau tinggal bareng teman sekamar?', '¿Te gustaría compartir alojamiento?'],
 deskAsk:['Want to see the desk before we look under the bed?', 'Mau lihat meja belajarnya dulu sebelum lihat kolong kasur?', '¿Quieres ver el escritorio antes de mirar debajo de la cama?'],
 tidyAsk:['Should we start by clearing the desk?', 'Mau mulai dengan merapikan meja?', '¿Empezamos por ordenar el escritorio?'],
 enrollAsk:['Would a morning class work for you?', 'Kamu mau ambil kelas pagi?', '¿Te viene bien una clase por la mañana?'],
 accountAsk:['Want to set up your campus login first?', 'Mau siapkan akun kampusmu dulu?', '¿Quieres configurar primero tu cuenta universitaria?'],
 passportAsk:['Shall we compare the details with your passport first?', 'Mau kita cocokkan dulu datanya dengan paspormu?', '¿Comparamos primero los datos con tu pasaporte?'],
 checkinAsk:['Want to look over the sample arrival record first?', 'Mau cek contoh catatan kedatangan dulu?', '¿Quieres revisar primero el ejemplo del registro de llegada?'],
 cardAsk:['Want to try your student card here?', 'Mau coba kartu mahasiswamu di sini?', '¿Quieres probar aquí tu tarjeta de estudiante?'],
 advisorAsk:['Should we list the required courses first?', 'Mau kita daftar dulu mata kuliah yang wajib?', '¿Hacemos primero la lista de asignaturas obligatorias?'],
 instructorAsk:['Want to ask the instructor yourself?', 'Mau langsung tanya ke pengajarnya?', '¿Quieres preguntárselo tú al profesor?'],
 lunchAsk:['Want to bring lunch and meet Ari?', 'Mau bawa bekal dan makan bareng Ari?', '¿Quieres traer comida y quedar con Ari?'],
 pilotAsk:['Would you like to plan a small pilot study first?', 'Mau kita susun studi percontohan kecil dulu?', '¿Quieres preparar primero un pequeño estudio piloto?'],
 yesPlan:['Yes, that works for me.', 'Iya, aku pilih yang itu.', 'Sí, me viene bien.'],
 noPlan:['No, I’d rather try the other plan.', 'Enggak, aku lebih cocok sama pilihan satunya.', 'No, prefiero la otra opción.'],
 invitePicnic:['Ari saved us a table at Rand. Want to talk about lunch?', 'Ari sudah carikan meja di Rand. Mau ngobrol soal makan siang?', 'Ari nos guardó mesa en Rand. ¿Hablamos de la comida?'],
 inviteHousing:['We’re sorting out break housing. Want to hear the plan?', 'Kami lagi bahas tempat tinggal selama libur. Mau dengar rencananya?', 'Estamos organizando el alojamiento de vacaciones. ¿Te cuento el plan?'],
 inviteFirst:['I’m getting ready for office hours. Want to talk before I go?', 'Aku mau konsultasi ke dosen. Mau ngobrol dulu sebelum aku ke sana?', 'Voy a la tutoría. ¿Hablamos un momento antes?'],
 inviteTravel:['We’re comparing travel plans. Want to talk about yours?', 'Kami lagi bahas rencana perjalanan. Mau cerita soal rencanamu?', 'Estamos comparando planes de viaje. ¿Hablamos de los tuyos?']
}
];
export const campusLines=Object.assign({},...banks);
export const campusBanks=banks.map(bank=>Object.entries(bank).map(([key,words])=>({key,words,seconds:Math.max(3,...words.map(t=>Math.ceil(t.split(' ').length*.39+1.1)))})));
const segments=new Map();
campusBanks.forEach((rows,b)=>{let offset=0;for(const {words,seconds} of rows){words.forEach((line,lang)=>segments.set(lang+'|'+line,[b,offset,seconds]));offset+=seconds}});
// Derived from the existing recorded dialogue; the original text and duration are unchanged.
const balanced=new Set(["campus-0-0-0","campus-0-0-1","campus-0-0-3","campus-0-1-0","campus-0-1-1","campus-0-1-2","campus-0-1-3","campus-1-0-0","campus-1-0-1","campus-1-0-2","campus-1-0-3","campus-1-1-0","campus-1-1-1","campus-1-1-2","campus-1-1-3","campus-2-0-1","campus-2-0-2","campus-2-0-3","campus-2-1-0","campus-2-1-1","campus-2-1-3"]);
export function campusClip(line,lang,slot){
 const match=segments.get(lang+'|'+line);
 if(match?.[0]===2&&((lang===0&&slot===0)||(lang===2&&slot===1)))return null;
 if(!match)return null;
 const bank='campus-'+lang+'-'+slot+'-'+match[0];
 return [balanced.has(bank)?bank+'-balanced':bank,match[1],match[2]]
}
