// Role play only. Choices and notes are small local indexes. No one is
// contacted, no forms are submitted and no student details are requested.
import {byId} from './geography.js';
import {taskById} from './errands.js';
const words=s=>s.split('|');
const office='https://www.vanderbilt.edu/';
const resources={
 travel:['ISSS · International Travel','isss/immigration/travel/'],
 isss:['ISSS · 1107 18th Ave S','isss/office-hours-location/'],
 housing:['Housing · Dates & Breaks','student-affairs/housing/dates-and-breaks/'],
 care:['Student Care Coordination','student-care-network/student-care-coordination/'],
 coaching:['Center for Student Wellbeing','student-care-network/center-for-student-wellbeing/']
};
export const sourceLinks=ids=>ids.map(id=>{
 const [name,path]=resources[id];
 return '<a href="'+office+path+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>'
}).join('');
const route=(icon,color,steps,title,context,link,cover)=>({icon,color,steps,title:words(title),context:words(context),link:words(link),cover,everyday:true});
export const dailyRoutes={
 picnic:route('friends','#addec6',['invite','picnic'],
 'Lunch on Alumni Lawn|Janjian di Alumni Lawn|Comer en Alumni Lawn',
 'Ari waved you over at Rand. You know each other from class but this is the first time you’ve made plans outside it.|Ari melambaikan tangan di Rand. Kalian sekelas, tapi belum pernah janjian di luar jam kuliah.|Ari te saluda en Rand. Se conocen de clase, pero nunca han quedado fuera.',
 'Meet Ari on Alumni Lawn. Look for the gold marker in the grass, away from the entrance to Alumni Hall.|Temui Ari di Alumni Lawn. Cari penanda emas di rumput, agak jauh dari pintu Alumni Hall.|Busca a Ari en el césped de Alumni Lawn, lejos de la puerta de Alumni Hall.','student-life.webp'),
 travel:route('globe','#a2dbe2',['flight','advisor'],
 'Can I book my flight?|Boleh pesan tiket dulu?|¿Reservo ya mi vuelo?',
 'Your family found an airfare deal. As an international student you’re unsure about returning to the US. Prepare questions for ISSS with two classmates.|Keluargamu menemukan tiket murah. Sebagai mahasiswa internasional, kamu ragu soal perjalanan kembali ke AS. Siapkan pertanyaan untuk ISSS bersama dua teman.|Tu familia encontró un vuelo barato. Tienes dudas sobre la vuelta a EE. UU. Prepara tus preguntas para ISSS con dos amistades.',
 'Meet Leila at The Commons Center to rehearse an advising request. Real ISSS advising is by appointment at 1107 18th Ave S.|Temui Leila di The Commons Center untuk latihan meminta konsultasi. Kantor ISSS yang sebenarnya ada di 1107 18th Ave S dan perlu janji temu.|Ensaya con Leila en The Commons Center cómo pedir orientación. La oficina de ISSS está en 1107 18th Ave S y se requiere cita.','rooms/commons.webp'),
 housing:route('home','#e5c7ff',['roommate','break'],
 'A room over break|Tinggal di mana saat libur?|¿Dónde pasar las vacaciones?',
 'Your roommate is leaving Nashville. Your ride home fell through, and you don’t know whether you can stay in your room over break.|Teman sekamarmu akan pergi dari Nashville. Tumpanganmu untuk pulang batal. Apa kamu boleh tinggal di asrama selama liburan?|Tu compañero se va de Nashville y te has quedado sin transporte a casa. ¿Podrás quedarte en la residencia durante las vacaciones?',
 'Walk to The Commons Center to meet Imani. Compare your plans with the current Housing notice and prepare a backup.|Jalan ke The Commons Center dan temui Imani. Cocokkan rencanamu dengan pengumuman terbaru Housing dan siapkan pilihan cadangan.|Camina a The Commons Center. Con Imani, revisa el aviso de Housing y prepara otra opción.','rooms/hank.webp'),
 first:route('chat','#ffbd91',['ask','coach'],
 'First in my family|Yang pertama kuliah di keluarga|Primera generación',
 'Your family is across the state. They’re proud of you, but nobody at home knows what office hours mean. Work through a tough week with Zoe.|Keluargamu tinggal di ujung lain negara bagian. Mereka bangga padamu, tapi di rumah tak ada yang tahu apa itu office hours. Ceritakan minggu yang berat ini ke Zoe.|Tu familia vive al otro lado del estado. Está orgullosa de ti, pero en casa nadie conoce las horas de consulta. Habla de tu semana con Zoe.',
 'Find Maya inside the Center for Student Wellbeing, 1211 Stevenson Center Lane. Rehearse a request for coaching and plan one manageable step.|Temui Maya di dalam Center for Student Wellbeing, 1211 Stevenson Center Lane. Latihan meminta pendampingan dan pilih satu langkah yang sanggup kamu lakukan.|Busca a Maya en el Center for Student Wellbeing, 1211 Stevenson Center Lane. Practica cómo pedir asesoría y decide un primer paso.','rooms/wellness.webp')
};
const picnicSpot={feature:'lawn',name:'Alumni Lawn',spawn:[9,-332],door:[9,-332],yaw:Math.atan2(46,43),x:9,z:-332,a:0,w:3,d:3};
const event=(id,p,variant,topic,title,goal,effect,links,lines,branches)=>{
 const [a,b]=branches;
 return {id,p,variant,topic,title:words(title),goal:words(goal),effect,links,everyday:true,
  dialogue:{topic,words:[lines[0],a[0],a[1],b[0],b[1]].map(words),intro:lines.map(words),tails:branches.map(v=>v.slice(2,-2).map(words))},
  actions:branches.map(v=>words(v.at(-2))),notes:branches.map(v=>words(v.at(-1)))}
};
// Each opening starts with a classmate. Each reply alternates speakers
// beginning with the player, ending with the classmate.
export const everyday=[
 event('invite',byId.rand,8,'friends','Make lunch plans|Janjian makan siang|Quedar para comer',
 'Find Ari inside Rand. Pick a short walk or lunch outside.|Temui Ari di dalam Rand. Pilih jalan sebentar atau makan di luar.|Busca a Ari en Rand. Elige entre dar un paseo y comer fuera.',[2,0,3,0],[],[
 'Hey! You left this pen in class. The one that only writes if you shake it.|Hei! Pulpenmu ketinggalan di kelas. Yang harus dikocok dulu baru keluar tintanya, kan?|¡Oye! Te dejaste este boli en clase. El que solo escribe si lo agitas.',
 'That’s mine! I was just about to buy another one.|Iya, punyaku! Hampir saja aku beli yang baru.|¡Es mío! Justo iba a comprar otro.',
 'Are you meeting someone? I’ve got a gap before my next class.|Lagi nunggu orang? Aku masih ada waktu sebelum kelas berikutnya.|¿Esperas a alguien? Tengo un rato antes de la próxima clase.',
 'No. I’ve been taking lunch back to my room. I never know which table to join.|Enggak. Biasanya aku makan di kamar. Kalau di sini, bingung mau duduk sama siapa.|No. Suelo comer en mi cuarto. Nunca sé a qué mesa acercarme.',
 'I did that my whole first month. Want to get out of here for a bit?|Bulan pertamaku juga begitu. Mau keluar sebentar, nggak?|Me pasó todo el primer mes. ¿Salimos un rato?'
 ],[[
 'Let’s take our lunches to the lawn.|Bawa bekal ke taman, yuk.|Llevemos la comida al césped.',
 'Deal. I brought enough orange slices for two.|Boleh. Aku bawa jeruk, cukup buat berdua.|Hecho. Traje naranja para dos.',
 'Which lawn? I got lost looking for Alumni Hall last week.|Taman yang mana? Minggu lalu aku nyasar pas cari Alumni Hall.|¿Cuál? La semana pasada me perdí buscando Alumni Hall.',
 'Alumni Lawn. I’ll be by the path under the trees. We can eat under cover if it rains.|Alumni Lawn. Aku tunggu di tepi jalan setapak dekat pohon. Kalau hujan kita cari tempat berteduh, ya.|Alumni Lawn. Te espero junto al sendero. Si llueve buscamos un sitio cubierto.',
 'Pack lunch and meet Ari|Bawa bekal dan temui Ari|Llevar mi comida y buscar a Ari',
 'Lunch with Ari on Alumni Lawn. Bring lunch from home. No spending needed.|Makan bersama Ari di Alumni Lawn. Bawa bekal saja, jadi tak perlu keluar uang.|Comer con Ari en Alumni Lawn. Llevar comida de casa para no gastar.'
 ],[
 'Could we just go for a quick walk?|Jalan sebentar saja, boleh?|¿Podemos dar un paseo corto?',
 'Absolutely. I can’t face another hour sitting down.|Boleh banget. Aku sudah pegal duduk terus.|Claro. Ya no aguanto otra hora en la silla.',
 'I’ve got ten minutes. Can we make it back in time?|Aku ada waktu sepuluh menit. Sempat, kan?|Tengo diez minutos. ¿Nos da tiempo?',
 'Let’s meet at Alumni Lawn. We’ll turn around at the first bend.|Ketemu di Alumni Lawn, ya. Sampai belokan pertama kita balik lagi.|Nos vemos en Alumni Lawn y damos la vuelta en la primera curva.',
 'Meet for a ten-minute walk|Janjian jalan sepuluh menit|Quedar para pasear diez minutos',
 'Meet Ari by the path on Alumni Lawn for a short walk.|Temui Ari di jalan setapak Alumni Lawn untuk jalan santai.|Paseo breve con Ari en el sendero de Alumni Lawn.'
 ]]),
 event('picnic',picnicSpot,8,'friends','An afternoon with Ari|Sore bersama Ari|Una tarde con Ari',
 'Look for Ari on the grass and turn to face them.|Cari Ari di lapangan rumput dan hadap ke arahnya.|Busca a Ari en el césped y ponte de frente.',[8,0,5,0],[],[
 'Over here! I almost waved at someone in the same jacket as you.|Di sini! Tadi aku hampir menyapa orang yang jaketnya sama kayak kamu.|¡Aquí! Casi saludo a alguien con tu misma chaqueta.',
 'Did they wave back?|Dia balas melambaikan tangan, nggak?|¿Te devolvió el saludo?',
 'They did. Guess I know one more person now.|Iya. Lumayan, kenal satu orang lagi.|Sí. Supongo que ya conozco a alguien más.',
 'You make that look so easy. I always think I’m interrupting.|Kok kamu gampang banget menyapa orang? Aku selalu takut mengganggu.|Parece tan fácil cuando lo haces tú. Siempre pienso que interrumpo.',
 'Honestly I was nervous asking you here. Want to practice inviting me next time?|Jujur tadi aku gugup pas mau ngajak kamu. Coba gantian kamu yang ajak aku, yuk?|La verdad, me dio corte invitarte. ¿Ensayas tú la próxima invitación?'
 ],[[
 'I usually eat alone on Fridays. Want to join me?|Tiap Jumat aku makan sendiri. Mau bareng?|Suelo comer a solas los viernes. ¿Te apuntas?',
 'Yes. After the seminar? Want me to bring the oranges again?|Mau. Habis seminar, ya? Aku bawa jeruk lagi?|Sí. ¿Después del seminario? ¿Traigo naranjas otra vez?',
 'Please. I’ll save you a seat this time.|Mau dong. Kali ini aku yang simpan tempat.|Sí, por favor. Esta vez te guardo sitio yo.',
 'Look at that. Our Friday lunch is on.|Tuh, sudah jadi janji makan Jumat kita.|Pues ya tenemos plan para el viernes.',
 'Save our Friday plan|Catat rencana Jumat|Guardar el plan del viernes',
 'Friday after seminar, meet Ari at Rand. Save a seat and bring lunch.|Jumat selepas seminar, temui Ari di Rand. Simpan satu kursi dan bawa bekal.|El viernes tras el seminario, quedar con Ari en Rand. Llevar comida y guardar sitio.'
 ],[
 'I need a low-key day. Same walk next week?|Hari ini aku mau santai saja. Minggu depan jalan lagi, yuk?|Hoy prefiero ir con calma. ¿Repetimos la semana que viene?',
 'I’d like that. Talking optional?|Aku mau. Boleh jalan tanpa banyak ngobrol, kan?|Me encantaría. ¿Podemos caminar en silencio?',
 'Absolutely. I like that we don’t have to fill every second.|Boleh banget. Enak ya, kita bisa diam tanpa canggung.|Claro. Me gusta no tener que llenar cada segundo.',
 'Me too. Let’s listen to the birds for a bit.|Aku juga. Dengerin burung sebentar, yuk.|A mí también. Escuchemos a los pájaros un rato.',
 'Save a quiet walk|Catat jalan santai|Guardar un paseo tranquilo',
 'Next week, a short walk with Ari on Alumni Lawn. Quiet company is welcome.|Minggu depan, jalan santai bareng Ari di Alumni Lawn. Tak perlu selalu mengobrol.|La semana que viene, un paseo con Ari por Alumni Lawn. Se vale ir en silencio.'
 ]]),
 event('flight',byId.peabodylib,13,'international','Before buying a ticket|Sebelum beli tiket|Antes de comprar',
 'Find Linh in the Peabody Library café to discuss travel plans.|Cari Linh di kafe Peabody Library untuk membahas rencana pulang.|Busca a Linh en la cafetería de Peabody Library para hablar del viaje.',[0,3,2,0],['travel','isss'],[
 'You’ve been staring at that flight all morning. Did the fare go up again?|Dari tadi kamu lihat tiket itu terus. Harganya naik lagi?|Llevas toda la mañana mirando ese vuelo. ¿Volvió a subir el precio?',
 'It dropped. My family wants me to book tonight. I’m worried about getting back here.|Malah turun. Keluargaku minta aku pesan malam ini. Aku khawatir pas balik ke sini.|Bajó. Mi familia quiere que reserve hoy. Me preocupa la vuelta.',
 'What are you unsure about?|Bagian mana yang bikin khawatir?|¿Qué parte te preocupa?',
 'My friend said my visa is all I need. Another person mentioned a travel signature.|Temanku bilang cukup visa saja. Yang lain bilang soal travel signature.|Alguien dijo que basta el visado. Otra persona mencionó una firma de viaje.',
 'Different situations, different answers. Let’s write down what you need to ask ISSS.|Situasi tiap orang bisa beda. Kita catat apa yang perlu kamu tanyakan ke ISSS, yuk.|Cada caso es distinto. Anotemos qué necesitas preguntarle a ISSS.'
 ],[[
 'Where do I even look for that signature?|Tanda tangan itu ada di mana, sih?|¿Dónde busco esa firma?',
 'The ISSS travel page has separate guidance for F-1 and J-1 students. Open it with me.|Di panduan perjalanan ISSS ada bagian untuk mahasiswa F-1 dan J-1. Kita buka bareng, yuk.|La guía de viaje de ISSS habla de F-1 y J-1. Vamos a consultarla.',
 'I’ll ask which document to check and whether I need a new signature before my dates.|Aku mau tanya dokumen mana yang perlu dicek dan apa perlu tanda tangan baru sebelum berangkat.|Preguntaré qué documento revisar y si necesito otra firma antes de viajar.',
 'Exactly. Keep the actual papers private. Leila’s at Commons and can help you practice asking.|Pas. Simpan dokumen aslimu sendiri, ya. Leila di Commons bisa bantu latihan bertanya.|Exacto. Guarda tus documentos en privado. Leila está en Commons y puede ensayar contigo.',
 'Save my document questions|Catat pertanyaan dokumen|Guardar dudas sobre documentos',
 'Ask ISSS which documents and travel signature apply to my trip and when to request them.|Tanya ISSS dokumen dan travel signature apa yang berlaku untuk perjalananku serta kapan perlu mengurusnya.|Preguntar a ISSS qué documentos y firma necesito para el viaje y cuándo solicitarlos.'
 ],[
 'I can’t afford to lose this fare.|Kalau harganya naik, aku nggak sanggup beli.|No puedo permitirme perder esta tarifa.',
 'That’s a lot of pressure. Could you check the change terms while I find the ISSS advising page?|Berat juga, ya. Kamu cek syarat ubah jadwalnya, aku cari halaman konsultasi ISSS.|Qué presión. ¿Revisas las condiciones de cambio mientras busco la página de ISSS?',
 'It says nonrefundable. I’ll tell my family why I need to check first.|Uangnya nggak bisa kembali. Aku jelaskan dulu ke keluarga kenapa perlu cek dulu.|No hay reembolso. Voy a explicar en casa por qué quiero consultar antes.',
 'Want to rehearse the question with Leila at Commons before you contact ISSS?|Mau latihan bertanya sama Leila di Commons sebelum menghubungi ISSS?|¿Quieres ensayar la pregunta con Leila en Commons antes de contactar a ISSS?',
 'Save a travel timeline|Catat jadwal perjalanan|Guardar las fechas',
 'Compare departure and return dates with the airline terms. Confirm travel requirements directly with ISSS.|Cek tanggal pergi dan pulang beserta syarat maskapai. Konfirmasi ketentuan perjalanan langsung ke ISSS.|Comparar las fechas y condiciones de la aerolínea. Confirmar con ISSS los requisitos de viaje.'
 ]]),
 event('advisor',byId.commons,5,'international','Rehearse an advising request|Latihan menghubungi ISSS|Ensayar la consulta',
 'Meet Leila at Commons and practice asking an adviser for help.|Temui Leila di Commons dan latihan meminta bantuan penasihat.|Busca a Leila en Commons y ensaya cómo pedir ayuda.',[0,4,2,0],['isss','travel'],[
 'Linh said you wanted to practice a question. Is now a good time?|Kata Linh kamu mau latihan bertanya. Sekarang bisa?|Linh me dijo que querías practicar una pregunta. ¿Te viene bien ahora?',
 'Yes. I’m worried I’ll use the wrong words in English.|Bisa. Aku takut salah ngomong dalam bahasa Inggris.|Sí. Me da miedo equivocarme en inglés.',
 'Try just the first sentence. Imagine I’m the adviser.|Coba satu kalimat dulu. Bayangkan aku penasihatnya.|Empieza con una frase. Imagina que soy la asesora.',
 'I’m planning a trip outside the US and I’d like to check my return documents.|I’m planning a trip outside the US and I’d like to check my return documents.|I’m planning a trip outside the US and I’d like to check my return documents.',
 'That sounds clear. What would you ask next?|Sudah jelas, kok. Terus mau tanya apa lagi?|Suena claro. ¿Qué preguntarías ahora?'
 ],[[
 'Could we review which documents I need?|Could we review which documents I need?|Could we review which documents I need?',
 'Good. That asks them to review your specific situation. You can also ask how long it takes.|Bagus. Kamu sudah minta mereka meninjau situasimu. Bisa sekalian tanya berapa lama prosesnya.|Bien, estás preguntando por tu caso concreto. También puedes preguntar por los plazos.',
 'Do I go there now?|Aku langsung ke sana sekarang?|¿Voy ahora?',
 'Make an appointment first. Their office is at 1107 18th Avenue South. We’re just rehearsing here.|Buat janji dulu. Kantornya di 1107 18th Avenue South. Di sini kita cuma latihan.|Pide cita antes. La oficina está en 1107 18th Avenue South. Aquí solo estamos ensayando.',
 'Keep the English opener|Simpan contoh kalimat|Guardar la frase en inglés',
 'Could we review which documents I need to return to the US, and when to request them?|Contoh kalimat untuk ISSS — Could we review which documents I need to return to the US, and when to request them?|Frase para ISSS — Could we review which documents I need to return to the US, and when to request them?'
 ],[
 'What if I miss part of the answer?|Kalau aku nggak menangkap semua jawabannya gimana?|¿Y si no entiendo toda la respuesta?',
 'Try saying “Could you write down the next step for me?” I use that all the time.|Coba bilang “Could you write down the next step for me?” Aku juga sering pakai kalimat itu.|Prueba con “Could you write down the next step for me?” Yo lo uso mucho.',
 'I could read it back to them to check I understood.|Oh, nanti aku bisa baca ulang untuk memastikan aku paham.|Puedo repetirlo para comprobar que entendí.',
 'Right. Use the ISSS page to request an appointment. Nothing here has been sent.|Iya. Gunakan laman ISSS untuk meminta janji temu. Latihan ini nggak mengirim apa pun.|Exacto. Pide cita desde la página de ISSS. Este ensayo no envía nada.',
 'Save a follow-up question|Simpan pertanyaan lanjutan|Guardar otra pregunta',
 'Could you write down the next step for me? Confirm details and timing with ISSS by appointment.|Could you write down the next step for me? Pastikan langkah dan waktunya saat konsultasi dengan ISSS.|Could you write down the next step for me? Confirma los detalles y plazos con ISSS en tu cita.'
 ]]),
 event('roommate',byId.hank,10,'friends','Roommates and rides|Teman sekamar dan tumpangan|Viajar desde la residencia',
 'Meet Imani inside Hank Ingram House and talk about winter break.|Temui Imani di Hank Ingram House untuk membahas liburan musim dingin.|Habla con Imani en Hank Ingram House sobre las vacaciones de invierno.',[1,0,3,0],['housing'],[
 'My suitcase is blocking the door again, sorry. What time’s your ride?|Aduh, maaf, koperku menghalangi pintu lagi. Kamu dijemput jam berapa?|Perdona, mi maleta vuelve a tapar la puerta. ¿A qué hora te recogen?',
 'Nobody’s coming. My brother’s car broke down.|Nggak jadi dijemput. Mobil kakakku mogok.|Ya no vienen. Se averió el coche de mi hermano.',
 'Oh no. Have you got somewhere to stay for winter break?|Waduh. Kamu sudah punya tempat tinggal selama libur musim dingin?|Vaya. ¿Tienes dónde quedarte en las vacaciones de invierno?',
 'I was going to stay here. You did that over Thanksgiving, right?|Kupikir aku bisa tinggal di sini. Waktu Thanksgiving kamu di sini, kan?|Pensaba quedarme aquí, como tú en Acción de Gracias.',
 'I registered for that break. Winter is different. Let’s check the dates before we decide.|Waktu itu aku daftar dulu. Aturan libur musim dingin beda. Kita cek tanggalnya sebelum memutuskan, ya.|Me registré para esas fechas. En invierno es distinto. Miremos las fechas antes de decidir.'
 ],[[
 'Can I ask to stay here?|Bisa ajukan izin tinggal di sini?|¿Puedo pedir quedarme?',
 'Housing lists criteria for winter break. Let’s check what’s open and ask about your circumstances.|Ada kriteria dari Housing untuk libur musim dingin. Cek pendaftarannya dan tanyakan situasimu.|Housing publica criterios para el invierno. Revisemos los plazos y consultemos tu situación.',
 'I’ll check the deadline, too.|Aku cek juga batas waktunya.|Voy a mirar también la fecha límite.',
 'Come to Commons with me. Let’s get off these suitcases and make a plan.|Ke Commons, yuk. Daripada duduk di atas koper, kita susun rencana di sana.|Ven a Commons. Dejemos las maletas y hagamos un plan.',
 'Check the winter notice|Cek pengumuman musim dingin|Ver el aviso de invierno',
 'Check the current Housing deadline and eligibility. Staying over winter break requires approval.|Cek tenggat dan ketentuan terbaru Housing. Menginap selama libur musim dingin perlu persetujuan.|Consultar fechas y requisitos de Housing. Para quedarse en invierno hace falta aprobación.'
 ],[
 'Could you help me find a ride home?|Bantu aku cari cara pulang, ya?|¿Me ayudas a buscar transporte?',
 'Sure. What about the bus? We’ll check the last one and how you’d get to the station.|Boleh. Gimana kalau naik bus? Kita cek jam terakhir dan caranya sampai stasiun.|¿Y el autobús? Revisamos el último y cómo llegar a la estación.',
 'My aunt might pick me up from the other end.|Bibiku mungkin bisa jemput di terminal tujuan.|Mi tía podría recogerme al llegar.',
 'Great. Meet me at Commons and we’ll check the timing together.|Sip. Ketemu di Commons, ya. Kita cocokkan waktunya bareng.|Bien. Nos vemos en Commons y revisamos los horarios.',
 'Make a backup plan|Susun rencana cadangan|Preparar otra opción',
 'Check the bus schedule, cost and pickup at the destination before buying.|Cek jadwal bus, biaya, dan siapa yang bisa menjemput sebelum beli tiket.|Revisar horario, coste y recogida antes de comprar.'
 ]]),
 event('break',byId.commons,10,'money','A backup plan|Rencana cadangan|Un plan alternativo',
 'Find Imani in The Commons Center to work out the next call.|Cari Imani di The Commons Center dan tentukan siapa yang perlu dihubungi.|Encuentra a Imani en The Commons Center y decide a quién llamar.',[3,1,2,0],['housing','care'],[
 'I saved us the table by the window. Any news?|Aku simpan meja dekat jendela buat kita. Ada kabar?|Reservé la mesa junto a la ventana. ¿Alguna novedad?',
 'The ride could work. If it falls through, I won’t have anywhere to go.|Mungkin bisa pulang. Tapi kalau batal lagi, aku nggak punya tempat tinggal.|Quizá consiga transporte. Si falla, no tendré dónde quedarme.',
 'That’s a heavy thing to figure out alone. Want me here while you work out what to say?|Berat kalau harus dipikirkan sendiri. Mau aku temani sambil menyusun kalimat?|Es mucho para resolver sin ayuda. ¿Te acompaño mientras pensamos qué decir?'
 ],[[
 'I’m embarrassed to ask for help.|Aku malu minta bantuan.|Me da vergüenza pedir ayuda.',
 'You can start with one fact. “My plans changed and I don’t have a confirmed place to stay.”|Mulai dari satu fakta. “Rencana saya berubah dan saya belum punya tempat tinggal yang pasti.”|Empieza con un dato. «Mis planes cambiaron y no tengo alojamiento confirmado».',
 'And ask what options are still available?|Lalu tanya pilihan apa yang masih tersedia?|¿Y pregunto qué opciones quedan?',
 'Yes. Ask Housing, and Student Care Coordination can help you explore other resources.|Iya. Tanyakan ke Housing. Student Care Coordination juga bisa membantu mencari sumber bantuan lain.|Sí. Consulta con Housing. Student Care Coordination también te puede orientar sobre otros recursos.',
 'Save my first sentence|Simpan kalimat pembuka|Guardar mi primera frase',
 'My plans changed and I have nowhere confirmed to stay. What options are available? Ask Housing and Student Care Coordination.|Rencana saya berubah dan tempat tinggal belum pasti. Pilihan apa yang tersedia? Hubungi Housing dan Student Care Coordination.|Mis planes cambiaron y no tengo alojamiento confirmado. ¿Qué opciones quedan? Consultar con Housing y Student Care Coordination.'
 ],[
 'I’ll confirm the ride first.|Aku pastikan tumpangannya dulu.|Confirmaré el transporte primero.',
 'Check the arrival time and the fare. Do you have a plan if there’s a delay?|Cek jam tiba dan ongkosnya. Kalau terlambat, gimana?|Mira la hora de llegada y el coste. ¿Y si hay retraso?',
 'I’ll agree on a second pickup time before I leave.|Sebelum pergi, aku sepakati jam jemput cadangan.|Acordaré otra hora de recogida antes de salir.',
 'Good. Then compare your departure and return with the residence hall dates.|Oke. Cocokkan tanggal pergi dan pulang dengan jadwal asrama juga, ya.|Bien. Compara la salida y la vuelta con las fechas de la residencia.',
 'Keep both times|Catat kedua jadwal|Guardar ambos horarios',
 'Check both pickup times and confirm the hall reopening date before returning.|Pastikan dua opsi jam jemput dan tanggal asrama dibuka kembali sebelum pulang ke kampus.|Confirmar ambas horas y la fecha de reapertura de la residencia antes de volver.'
 ]]),
 event('ask',byId.library,11,'study','What are office hours?|Apa itu office hours?|¿Qué son las horas de consulta?',
 'Find Zoe inside Central Library. Practice explaining where you got stuck.|Temui Zoe di Central Library dan latihan menjelaskan bagian yang belum dipahami.|Busca a Zoe en Central Library y practica cómo explicar tu duda.',[0,4,2,0],['coaching'],[
 'You’ve underlined “office hours” three times. Are you going?|Bagian “office hours” sudah kamu garis bawahi tiga kali. Kamu mau datang?|Has subrayado «office hours» tres veces. ¿Vas a ir?',
 'I thought that meant the professor was working and we shouldn’t bother them.|Kukira itu jam dosen bekerja dan kita nggak boleh mengganggu.|Creía que era cuando el profe trabajaba y no había que molestarle.',
 'I used to think that too. It’s time set aside for students. Check how your professor handles visits.|Dulu aku juga kira begitu. Itu waktu untuk mahasiswa berkonsultasi. Coba cek cara dosenmu mengatur kunjungan.|Yo pensaba lo mismo. Es tiempo para consultas del alumnado. Mira cómo las organiza tu profe.',
 'I’m the first in my family to go to college. At home we all had the same guess.|Aku yang pertama kuliah di keluarga. Orang rumah juga mengiranya begitu.|Soy la primera persona de mi familia en ir a la universidad. En casa pensábamos igual.',
 'What would you like to ask if you went?|Kalau datang, kamu mau tanya apa?|¿Qué preguntarías si fueras?'
 ],[[
 'I don’t get the graph in the reading.|Aku belum paham grafik di bacaan.|No entiendo el gráfico del texto.',
 'What can you already explain about it?|Bagian mana yang sudah kamu pahami?|¿Qué parte sí puedes explicar?',
 'I can read the axes. I don’t see how the graph supports the conclusion.|Aku paham sumbunya. Yang belum jelas, kenapa grafik ini mendukung kesimpulan penulis?|Entiendo los ejes. No veo cómo el gráfico apoya la conclusión.',
 'That’s your question. Bring the graph. Maya can help you make time to prepare at the wellbeing center.|Nah, itu pertanyaannya. Bawa grafiknya, ya. Maya bisa bantu menyusun waktu persiapan di pusat kesejahteraan mahasiswa.|Esa es tu pregunta. Lleva el gráfico. Maya puede ayudarte a reservar tiempo en el centro de bienestar.',
 'Keep my graph question|Simpan pertanyaan grafik|Guardar mi duda del gráfico',
 'Bring the graph to office hours. Ask how the evidence supports the conclusion.|Bawa grafik saat konsultasi. Tanyakan bagaimana bukti mendukung kesimpulan.|Llevar el gráfico a la consulta y preguntar cómo apoya la conclusión.'
 ],[
 'The hours overlap with my shift.|Jamnya bentrok sama jadwal kerjaku.|El horario coincide con mi turno.',
 'What if you ask for another time and offer two options?|Gimana kalau minta waktu lain sambil kasih dua pilihan?|¿Y si propones otras dos horas?',
 'I’m free Tuesday morning and Thursday after three. That sounds doable.|Selasa pagi dan Kamis setelah jam tiga aku bisa. Kayaknya bisa dicoba.|Puedo el martes por la mañana y el jueves después de las tres. Es posible.',
 'Add what you want to discuss. Then ask Maya at the wellbeing center about planning around shifts.|Tambahkan topik yang mau kamu bahas. Habis itu temui Maya di pusat kesejahteraan untuk menyusun jadwal di sela kerja.|Añade el tema que quieres tratar. Luego habla con Maya en el centro de bienestar sobre tu horario laboral.',
 'Save two options|Simpan dua pilihan|Guardar dos opciones',
 'Request a meeting about the reading. Offer Tuesday morning or Thursday after three.|Minta waktu membahas bacaan. Tawarkan Selasa pagi atau Kamis setelah pukul tiga.|Pedir una reunión sobre el texto. Proponer el martes por la mañana o el jueves después de las tres.'
 ]]),
 event('coach',taskById.breath.p,1,'stress','A week that fits|Atur waktu minggu ini|Organizar la semana',
 'Meet Maya inside the Center for Student Wellbeing and practice one step.|Temui Maya di Center for Student Wellbeing dan coba satu langkah.|Busca a Maya en el Center for Student Wellbeing y practica un paso.',[8,2,1,0],['coaching','care'],[
 'How was the library? Did you manage to take a break?|Gimana tadi di perpustakaan? Sempat istirahat?|¿Qué tal la biblioteca? ¿Conseguiste descansar?',
 'I figured out what to ask my professor. I still feel like I’m always behind.|Aku sudah tahu mau tanya apa ke dosen. Tapi rasanya selalu ketinggalan.|Ya sé qué preguntarle al profe. Aun así siento que siempre voy tarde.',
 'Would it help to look at the week together, or do you want me to just listen?|Mau kita lihat jadwal bareng, atau kamu mau aku dengarkan saja?|¿Revisamos tu semana o prefieres que te escuche?'
 ],[[
 'Let’s find ten minutes for the reading.|Cari sepuluh menit untuk baca, yuk.|Busquemos diez minutos para leer.',
 'What’s something you already do every day?|Setiap hari kamu pasti melakukan apa?|¿Qué haces todos los días?',
 'I wait for my coffee. I could read one paragraph and jot down one question.|Nunggu kopi. Sambil nunggu, bisa baca satu paragraf dan catat satu pertanyaan.|Espero el café. Podría leer un párrafo y anotar una pregunta.',
 'Try it once. A coach here can help you adjust your routine if it doesn’t fit.|Coba sekali dulu. Kalau kurang cocok, pendamping di sini bisa bantu atur ulang rutinitasmu.|Pruébalo una vez. Un coach de aquí puede ayudarte a ajustar tu rutina.',
 'Plan ten minutes|Jadwalkan sepuluh menit|Planear diez minutos',
 'After coffee, read one paragraph and note one question. Ask about academic coaching if needed.|Setelah minum kopi, baca satu paragraf dan catat satu pertanyaan. Tanyakan layanan pendampingan akademik jika perlu.|Tras el café, leer un párrafo y anotar una pregunta. Consultar sobre asesoría académica si hace falta.'
 ],[
 'Can I just talk for a minute?|Bisa dengarkan aku sebentar?|¿Puedo hablar un momento?',
 'Sure. I’ll put my phone away.|Bisa. Aku simpan ponselku dulu.|Claro. Guardo el móvil.',
 'I miss home. When I call, I say everything’s fine because I don’t want anyone to worry.|Aku kangen rumah. Kalau telepon selalu bilang baik-baik saja, takut mereka khawatir.|Echo de menos mi casa. Cuando llamo digo que estoy bien para que no se preocupen.',
 'I’m glad you told me. We can sit here. If you want help finding support, Student Care Coordination can help you start.|Makasih sudah cerita. Kita duduk dulu, ya. Kalau kamu mau cari bantuan, Student Care Coordination bisa bantu memilih langkah awal.|Gracias por contármelo. Podemos quedarnos aquí. Si quieres buscar apoyo, Student Care Coordination puede orientarte.',
 'Remember who to call|Catat tempat untuk bercerita|Recordar a quién llamar',
 'Choose someone I trust to tell how I’m really doing. Student Care Coordination can connect me to support.|Pilih orang tepercaya untuk bercerita apa adanya. Student Care Coordination bisa menghubungkanku dengan layanan yang sesuai.|Hablar con alguien de confianza sobre cómo estoy. Student Care Coordination puede conectarme con apoyo.'
 ]])
];
// Friends remember how the first meeting ended when the second one starts.
const memory={
 picnic:[
  ['I brought the oranges, just like I promised. Want half?|Aku bawa jeruknya, sesuai janji. Mau separuh?|Traje las naranjas, como prometí. ¿Quieres la mitad?',
   'Thanks. I thought I’d be eating alone today.|Makasih. Tadinya kupikir hari ini bakal makan sendirian.|Gracias. Pensaba que hoy iba a comer a solas.'],
  ['Ten minutes, right? We can loop back here. I set a timer.|Sepuluh menit, kan? Nanti kita balik ke sini. Aku pasang pengingat.|Diez minutos, ¿verdad? Volvemos por aquí. Puse un temporizador.',
   'Perfect. It feels good to be outside with someone.|Pas. Senang juga bisa keluar ditemani teman.|Perfecto. Qué bien estar fuera en compañía.']
 ],
 advisor:[
  ['Linh mentioned your question about travel documents. Want to practice it in English?|Kata Linh kamu mau tanya soal dokumen perjalanan. Mau coba latihan dalam bahasa Inggris?|Linh me comentó tu duda sobre los documentos de viaje. ¿Ensayamos en inglés?'],
  ['That fare is nonrefundable, right? Want to rehearse how to ask ISSS about the dates?|Tiketnya nggak bisa dikembalikan, ya? Mau latihan bertanya soal tanggal ke ISSS?|Esa tarifa no admite devoluciones, ¿verdad? ¿Ensayamos cómo preguntar por las fechas a ISSS?']
 ],
 break:[
  ['You were going to check the winter break notice. Did that clear things up?|Tadi kamu mau cek pengumuman libur musim dingin. Sudah lebih jelas?|Ibas a consultar el aviso de invierno. ¿Quedó más claro?',
   'I’m still not sure whether I can stay. If I can’t, I’ll need another plan.|Aku belum yakin bisa tinggal di sini. Kalau nggak bisa, aku butuh pilihan lain.|No sé si podré quedarme. Si no puedo, necesitaré otra opción.'],
  ['Did you get through to your aunt about the bus?|Sudah sempat tanya ke bibimu soal bus?|¿Pudiste hablar con tu tía sobre el autobús?']
 ],
 coach:[
  ['Zoe said you found a way to ask about the graph. How are you feeling now?|Kata Zoe kamu sudah tahu cara bertanya soal grafik. Gimana perasaanmu sekarang?|Zoe me dijo que ya sabes cómo preguntar por el gráfico. ¿Cómo te sientes?'],
  ['I heard your work shift overlaps with office hours. Did you find a time you could offer?|Katanya jam kerjamu bentrok dengan jam konsultasi. Sudah dapat usulan waktu lain?|Tu turno coincide con las consultas, ¿verdad? ¿Encontraste otra hora que proponer?',
   'I did. I can offer Tuesday or Thursday. Lately my week has felt so full.|Sudah. Aku bisa usulkan Selasa atau Kamis. Akhir-akhir ini minggu rasanya penuh sekali.|Sí. Puedo proponer el martes o el jueves. Últimamente se me llena la semana.']
 ]
};
export function rememberedDialogue(a,prior,forecast){
 const intro=a.dialogue?.intro;
 const picked=memory[a.id]?.[prior];
 if(!intro||!picked)return a.dialogue;
 const lines=intro.slice();
 if(a.id==='picnic'){
  const wet=['rain','snow'].includes(forecast?.weather);
  lines.splice(0,3,...picked.map(words),words(wet?
   'If it gets any wetter, let’s head back inside. Thanks for coming out anyway.|Kalau makin basah, kita masuk lagi, ya. Makasih sudah mau ke sini.|Si empeora el tiempo, volvemos dentro. Gracias por venir.':
   'Me too. I almost went back to my room. I’m glad I asked you.|Aku juga. Hampir saja aku balik ke kamar. Untung tadi aku ajak kamu.|Yo también. Casi vuelvo a mi cuarto. Me alegro de haberte invitado.'));
  lines[3]=words('How do you work up the nerve? I’m always worried that I’ll be interrupting.|Kamu kok bisa berani ngajak orang? Aku suka khawatir mengganggu.|¿Cómo te animas a invitar a alguien? Siempre temo interrumpir.')
 }else lines.splice(0,picked.length,...picked.map(words));
 return {...a.dialogue,intro:lines}
}
