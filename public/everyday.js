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
 'Find Maya inside the Center for Student Wellbeing, 1211 Stevenson Center Lane. Rehearse a request for coaching and plan one manageable step.|Temui Maya di dalam Center for Student Wellbeing, 1211 Stevenson Center Lane. Latihan meminta pendampingan dan pilih satu langkah yang sanggup kamu lakukan.|Busca a Maya en el Center for Student Wellbeing, 1211 Stevenson Center Lane. Practica cómo pedir asesoría y decide un primer paso.','rooms/wellness.webp'),
 teamwork:route('friends','#ffcd91',['lateDraft','teamPlan'],
 'A missing slide|Satu slide belum masuk|Falta una diapositiva',
 'Your group presents tomorrow. Ben missed the team deadline for the graph, and nobody knows what to tell the group.|Besok giliran kelompokmu presentasi. Batas waktu yang kalian sepakati sudah lewat, tapi grafik dari Ben belum masuk.|Mañana presentan en grupo. Pasó el plazo acordado y Ben aún no ha compartido la gráfica.',
 'Meet Ben at Rand. Find out what happened and agree on a plan the whole team can check.|Temui Ben di Rand. Cari tahu kendalanya dan sepakati rencana yang bisa dipantau seluruh tim.|Busca a Ben en Rand. Averigua qué pasó y acuerden un plan que todo el grupo pueda revisar.','library.webp'),
 quiet:route('home','#c9c1ff',['nightCall','quietPlan'],
 'A loud call before a quiz|Teman sekamar berisik menjelang kuis|Ruido antes del examen',
 'Your roommate Ari calls home after you go to bed. You have an early quiz tomorrow and need to talk about the noise.|Ari, teman sekamarmu, sering menelepon keluarga setelah kamu tidur. Besok pagi ada kuis. Bagaimana cara meminta suasana lebih tenang?|Ari llama a su familia cuando ya estás en la cama. Mañana tienes un examen temprano y necesitas hablar del ruido.',
 'Head back to Hank. Ask Ari for a change you can both try tonight.|Kembali ke Hank. Ajak Ari menyepakati satu perubahan yang bisa kalian coba malam ini.|Vuelve a Hank. Propón a Ari un cambio que puedan probar esta noche.','rooms/hank.webp'),
 lostCard:route('studentid','#f9c4aa',['emptyPocket','deskPlan'],
 'Where’s my student ID?|Kartu mahasiswaku hilang|No encuentro mi carné',
 'You reach for your student ID after lunch and the pocket is empty. Your shift at Central Library starts soon.|Seusai makan, kamu merogoh saku untuk mengambil kartu mahasiswa. Kosong. Sebentar lagi giliranmu jaga di Central Library.|Después de comer buscas el carné en el bolsillo. Está vacío y tu turno en Central Library empieza pronto.',
 'Meet Eli at Central Library. Practice telling your supervisor what happened and asking how to report the missing card.|Temui Eli di Central Library. Latihan menjelaskan situasinya ke atasan dan menanyakan cara melaporkan kartu hilang.|Busca a Eli en Central Library. Ensaya cómo avisar a tu supervisor y preguntar cómo comunicar la pérdida.','rooms/library.webp'),
 language:route('chat','#9bdcd3',['fastTalk','takeTurn'],
 'Finding words in English|Mau ikut bicara dalam bahasa Inggris|Tomar la palabra en inglés',
 'You know what to say in the seminar. By the time you find the English words, the group has moved on.|Kamu punya ide untuk diskusi kelas. Begitu ketemu kata yang pas dalam bahasa Inggris, topiknya sudah berganti.|Sabes qué decir en el seminario. Cuando encuentras las palabras en inglés, el grupo ya habla de otra cosa.',
 'At The Commons Center, try your idea with Leila. Practice coming back to a point or asking for a moment.|Temui Leila di The Commons Center. Latih cara kembali ke topik tadi atau meminta waktu sebentar untuk berpikir.|En The Commons Center, practica con Leila cómo retomar una idea o pedir un momento para pensar.','rooms/commons.webp')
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
 ]]),
 event('lateDraft',byId.library,11,'study','The empty slide|Slide yang kosong|La diapositiva vacía',
 'Meet Zoe at Central Library. Decide what to ask Ben about the missing graph.|Temui Zoe di Central Library. Tentukan apa yang mau kamu tanyakan ke Ben tentang grafiknya.|Busca a Zoe en Central Library. Decide qué preguntarle a Ben por la gráfica.',[0,4,2,0],[],[
 'Hey, slide six is still blank. Did Ben send you the graph?|Hei, slide enam masih kosong. Ben sudah kirim grafiknya ke kamu?|Oye, la diapositiva seis sigue en blanco. ¿Ben te mandó la gráfica?',
 'No. We agreed on noon. I’m tempted to do it myself.|Belum. Janjinya jam dua belas. Rasanya mau kukerjakan sendiri saja.|No. Quedamos a mediodía. Me dan ganas de hacerla yo.',
 'We might end up making it twice. What do you want to check with him at Rand?|Nanti malah kita bikin dua kali. Pas ketemu Ben di Rand, kamu mau tanya apa?|Igual acabamos haciéndola dos veces. ¿Qué quieres preguntarle en Rand?'
 ],[[
 'I’ll ask Ben privately if he’s stuck.|Aku mau tanya berdua saja, apa dia kesulitan.|Le preguntaré en privado si se ha atascado.',
 'How would you start?|Mulainya gimana?|¿Cómo empezarías?',
 '“I can’t see the graph yet. Is something holding you up?”|“Aku belum lihat grafiknya. Ada kendala, Ben?”|«Todavía no veo la gráfica. ¿Has tenido algún problema?»',
 'That gives him room to explain. Ask what he can finish today, too.|Dia jadi punya kesempatan menjelaskan. Tanya juga apa yang bisa dia selesaikan hari ini.|Así podrá explicarse. Pregúntale también qué puede terminar hoy.',
 'Check in with Ben|Tanya kendala Ben|Hablar con Ben a solas',
 'Ask Ben about the missing graph before making assumptions. Find out what he can finish today.|Tanya dulu kendala Ben sebelum menyimpulkan apa pun. Cek bagian yang bisa dia selesaikan hari ini.|Preguntar a Ben qué pasó con la gráfica y qué puede terminar hoy antes de sacar conclusiones.'
 ],[
 'Let’s list what the team still needs.|Kita catat dulu bagian yang belum siap.|Hagamos una lista de lo que falta.',
 'The graph is missing, but I can see a table of numbers.|Grafiknya belum ada, tapi tabel angkanya sudah masuk.|Falta la gráfica, pero sí veo una tabla de datos.',
 'I’ll ask Ben whether those numbers are ready to use.|Nanti aku tanya Ben apakah angkanya sudah bisa dipakai.|Le preguntaré a Ben si ya podemos usar esos datos.',
 'Good. I can check the labels once we know which data to use.|Oke. Kalau datanya sudah jelas, aku bisa cek label grafiknya.|Bien. Puedo revisar las etiquetas cuando sepamos qué datos usar.',
 'List what’s missing|Catat bagian yang belum siap|Anotar lo que falta',
 'Slide six needs a graph. Check the numbers with Ben before Zoe reviews the labels.|Slide enam butuh grafik. Cek angka bersama Ben sebelum Zoe memeriksa labelnya.|A la diapositiva seis le falta la gráfica. Confirmar los datos con Ben antes de que Zoe revise las etiquetas.'
 ]]),
 event('teamPlan',byId.rand,4,'friends','Who does what?|Siapa mengerjakan apa?|¿Quién hace qué?',
 'At Rand, agree with Ben on a task, a time and a backup plan.|Di Rand, sepakati pembagian tugas, waktu pengecekan, dan rencana cadangan dengan Ben.|En Rand, acuerda con Ben una tarea, una hora y una alternativa.',[0,3,4,0],[],[
 'Hey, sorry I missed noon. I should have told everyone.|Maaf ya, tadi siang aku telat. Harusnya aku kabari kalian.|Perdona por no llegar al mediodía. Debí avisar al equipo.',
 'Where did you get stuck?|Bagian mana yang bikin kamu bingung?|¿En qué te atascaste?',
 'Two rows looked identical. I checked the original and they’re different classes. How should we finish?|Dua baris kelihatan sama. Setelah kucek di sumber aslinya, ternyata beda kelas. Kita selesaikan gimana?|Dos filas parecían iguales. Revisé el original y son clases distintas. ¿Cómo terminamos?'
 ],[[
 'Could you make the graph by four?|Bisa selesaikan grafiknya jam empat?|¿Puedes hacer la gráfica para las cuatro?',
 'Yes. I’ll label the two classes separately.|Bisa. Nama kedua kelas akan kubedakan.|Sí. Pondré una etiqueta distinta a cada clase.',
 'I’ll check at four. If it’s not ready, let’s use the verified table.|Jam empat aku cek. Kalau belum siap, kita pakai tabel yang sudah diperiksa.|La reviso a las cuatro. Si falta, usemos la tabla que comprobamos.',
 'Deal. I’ll tell Zoe what we agreed.|Sepakat. Nanti aku kabari Zoe.|De acuerdo. Le cuento a Zoe lo que decidimos.',
 'Set a four o’clock check|Jadwalkan pengecekan jam empat|Revisar a las cuatro',
 'Ben makes the graph. I check it at four. If needed, show the verified table instead.|Ben membuat grafik. Aku cek jam empat. Kalau belum siap, tampilkan tabel yang sudah diperiksa.|Ben prepara la gráfica. La reviso a las cuatro. Si hace falta, mostramos la tabla verificada.'
 ],[
 'Could we split the work now?|Kita bagi tugas sekarang, yuk?|¿Nos repartimos el trabajo ahora?',
 'I can explain the numbers. Would you draw the graph?|Aku bisa jelaskan angkanya. Kamu mau bikin grafik?|Puedo explicar los datos. ¿Haces tú la gráfica?',
 'Yes. Let’s compare slides in half an hour. We can keep the table as a backup.|Boleh. Setengah jam lagi kita cocokkan slide. Tabelnya kita simpan sebagai cadangan.|Sí. Revisemos las diapositivas en media hora. Guardemos la tabla por si acaso.',
 'I’ll ask Zoe to check the class labels with us.|Aku ajak Zoe sekalian cek nama kelasnya, ya.|Le pediré a Zoe que revise con nosotros las etiquetas de las clases.',
 'Split the work|Bagi tugas sekarang|Repartir las tareas',
 'I draw the graph. Ben explains the data. Review together in 30 minutes and keep the table as a backup.|Aku membuat grafik, Ben menjelaskan data. Cek bersama 30 menit lagi. Siapkan tabel sebagai cadangan.|Yo dibujo la gráfica y Ben explica los datos. Revisamos en 30 minutos y guardamos la tabla como alternativa.'
 ]]),
 event('nightCall',byId.commons,10,'friends','How do I bring it up?|Mulai ngomongnya gimana?|¿Cómo saco el tema?',
 'Rehearse a request with Imani at The Commons Center before talking to Ari.|Latih caramu meminta suasana tenang bersama Imani di The Commons Center sebelum menemui Ari.|Ensaya con Imani en The Commons Center cómo pedir silencio antes de hablar con Ari.',[1,1,3,0],[],[
 'Hey, that’s your third yawn. Rough night?|Hei, dari tadi kamu menguap terus. Tadi malam susah tidur?|Ya van tres bostezos. ¿Mala noche?',
 'Ari was on a call until midnight. My quiz is at eight tomorrow.|Ari teleponan sampai tengah malam. Besok jam delapan aku ada kuis.|Ari habló por teléfono hasta medianoche. Mañana tengo examen a las ocho.',
 'What would you like Ari to do differently tonight?|Malam ini kamu ingin Ari melakukan apa supaya kamu bisa tidur?|¿Qué cambio te gustaría pedirle a Ari para esta noche?'
 ],[[
 'I need quiet after ten.|Aku butuh suasana tenang setelah jam sepuluh.|Necesito silencio a partir de las diez.',
 'Try telling Ari why that time matters.|Coba jelaskan kenapa harus jam segitu.|Cuéntale por qué te importa esa hora.',
 '“I have an early quiz. Could we keep the room quiet after ten?”|“Besok pagi aku kuis. Bisa nggak setelah jam sepuluh kamar kita tenang?”|«Mañana tengo examen temprano. ¿Podemos guardar silencio desde las diez?»',
 'That’s clear. See whether the timing works for Ari too.|Sudah jelas. Tanya juga apakah jam segitu cocok buat Ari.|Está claro. Pregunta si a Ari también le viene bien.',
 'Practice asking for quiet|Latih cara meminta ketenangan|Practicar cómo pedir silencio',
 'Explain my early quiz and ask Ari about keeping the room quiet after ten tonight.|Jelaskan kalau besok pagi ada kuis. Tanya Ari apakah kamar bisa tenang setelah jam sepuluh malam ini.|Explicar que tengo examen temprano y pedir silencio a partir de las diez de esta noche.'
 ],[
 'I want to ask why the calls run so late.|Aku mau tanya kenapa harus telepon selarut itu.|Quiero preguntar por qué llama tan tarde.',
 'Ari’s family might be in a different time zone. What else could you suggest?|Mungkin zona waktu keluarganya beda. Apa usulmu kalau begitu?|Quizá su familia esté en otro huso horario. ¿Qué podrías proponer?',
 '“Could you take the late calls somewhere else tonight?”|“Kalau teleponnya malam, boleh cari tempat lain dulu malam ini?”|«¿Podrías hacer las llamadas de esta noche en otro sitio?»',
 'Try that. You can care about the calls and still ask for sleep.|Coba sampaikan. Kamu bisa menghargai waktu Ari sama keluarganya sambil tetap minta waktu istirahat.|Prueba así. Puedes respetar sus llamadas y pedir tiempo para dormir.',
 'Ask about the timing|Tanyakan alasan menelepon malam|Preguntar por el horario',
 'Ask what time works for Ari’s family. Suggest a different space for late calls tonight.|Tanya kapan keluarga Ari bisa ditelepon. Usulkan tempat lain untuk telepon malam ini.|Preguntar cuándo puede hablar la familia de Ari. Proponer otro lugar para las llamadas de esta noche.'
 ]]),
 event('quietPlan',byId.hank,8,'friends','A plan for tonight|Kesepakatan malam ini|Un acuerdo para esta noche',
 'Find Ari in Hank. Make a plan for the call and agree on a reminder.|Temui Ari di Hank. Sepakati waktu atau tempat menelepon dan cara saling mengingatkan.|Busca a Ari en Hank. Acuerden cuándo o dónde llamar y cómo recordarlo.',[5,0,4,0],[],[
 'Hey, did my call keep you up?|Hai, semalam teleponku bikin kamu susah tidur, ya?|¿Te desveló mi llamada de anoche?',
 'Yes. Can we talk about tonight?|Iya. Kita bisa bahas rencana malam ini?|Sí. ¿Podemos hablar de esta noche?',
 'My sister gets off work at nine thirty. I can call her then. What would help?|Kakakku selesai kerja jam setengah sepuluh. Aku bisa telepon saat itu. Enaknya gimana?|Mi hermana sale de trabajar a las nueve y media. Puedo llamarla entonces. ¿Qué te ayudaría?'
 ],[[
 'Could you finish the call here by ten?|Bisa selesai telepon di kamar jam sepuluh?|¿Puedes terminar la llamada aquí a las diez?',
 'Yes. If we need longer, I’ll find another spot.|Bisa. Kalau belum selesai, aku pindah tempat.|Sí. Si necesitamos más tiempo, buscaré otro sitio.',
 'Can you set a reminder? I’d rather not interrupt.|Boleh pasang pengingat? Aku sungkan menyela.|¿Pondrías una alarma? Prefiero no interrumpir.',
 'I’ll set it for five to ten. Good luck tomorrow!|Kupasang jam sepuluh kurang lima. Semoga kuisnya lancar, ya!|La pongo a las diez menos cinco. ¡Suerte mañana!',
 'Agree on a finish time|Sepakati jam selesai|Acordar una hora de cierre',
 'Ari sets a 9:55 reminder. The room stays quiet from ten. A longer call continues elsewhere.|Ari memasang pengingat pukul 21.55. Kamar tenang mulai pukul 22.00. Kalau belum selesai, Ari pindah tempat.|Ari pone una alarma a las 21:55. Desde las 22:00 hay silencio en el cuarto. Si la llamada sigue, será fuera.'
 ],[
 'Could you call from the lounge tonight?|Malam ini bisa telepon dari ruang bersama?|¿Podrías llamar desde la sala común esta noche?',
 'I’ll see if it’s free. What if a group is studying there?|Aku cek dulu, ya. Kalau ada kelompok lagi belajar di sana gimana?|Miraré si está libre. ¿Y si hay un grupo estudiando allí?',
 'Could you text your sister to find another time?|Bisa kirim pesan ke kakakmu untuk cari waktu lain?|¿Puedes escribirle a tu hermana para buscar otra hora?',
 'That works. Remind me at dinner so I can check the room early.|Bisa. Ingatkan aku pas makan malam, ya, biar bisa cek lebih awal.|Sí. Recuérdamelo en la cena para que mire antes si está libre.',
 'Plan another place to call|Sepakati tempat menelepon|Acordar otro lugar para llamar',
 'Remind Ari at dinner to check the lounge. If it’s busy, Ari will arrange a different time.|Ingatkan Ari saat makan malam untuk mengecek ruang bersama. Kalau sedang dipakai, Ari akan mencari waktu lain.|En la cena, recordar a Ari que mire la sala. Si está ocupada, Ari acordará otra hora.'
 ]]),
 event('emptyPocket',byId.rand,1,'stress','An empty pocket|Saku kosong|El bolsillo vacío',
 'At Rand, tell Maya when you last saw your card and plan your next step.|Di Rand, ceritakan ke Maya kapan terakhir kamu melihat kartumu dan tentukan langkah berikutnya.|En Rand, dile a Maya cuándo viste tu carné por última vez y decide qué hacer.',[0,2,2,0],[],[
 'Hey, you’ve checked that pocket three times. Lost something?|Hei, sudah tiga kali kamu cek saku itu. Ada yang hilang?|Ya has mirado tres veces en ese bolsillo. ¿Perdiste algo?',
 'My student ID. I had it next to my tray. I’m due at the library soon.|Kartu mahasiswaku. Tadi ada di samping nampan. Sebentar lagi aku harus jaga di perpustakaan.|Mi carné. Estaba junto a la bandeja. Pronto empieza mi turno en la biblioteca.',
 'I can stay a minute. What should we do first?|Aku masih bisa menemani sebentar. Kita mulai dari mana?|Puedo quedarme un minuto. ¿Por dónde empezamos?'
 ],[[
 'Let’s check our table and ask the staff.|Cek meja kita dan tanya petugas, yuk.|Revisemos la mesa y preguntemos al personal.',
 'Nothing under the chair. What will you ask?|Di bawah kursi nggak ada. Kamu mau tanya apa?|No está bajo la silla. ¿Qué vas a preguntar?',
 '“Has anyone turned in a student ID from this table?”|“Permisi, ada yang menyerahkan kartu mahasiswa dari meja ini?”|«¿Han entregado un carné que estaba en esta mesa?»',
 'Good. If it’s still missing, ask how to report it. Eli can help you practice before your shift.|Oke. Kalau belum ketemu, tanya cara melaporkannya. Nanti latihan dulu bareng Eli sebelum jaga.|Bien. Si sigue sin aparecer, pregunta cómo comunicar la pérdida. Puedes ensayar con Eli antes del turno.',
 'Retrace lunch and ask for help|Cek meja dan tanya petugas|Revisar la mesa y pedir ayuda',
 'Last seen beside my tray at Rand. Ask staff about a returned card and how to report the loss.|Terakhir terlihat di samping nampan di Rand. Tanya petugas apakah ada yang menemukan kartu dan bagaimana melaporkan kehilangan.|Lo vi junto a la bandeja en Rand. Preguntar al personal si lo han entregado y cómo comunicar la pérdida.'
 ],[
 'I need to let my supervisor know.|Aku perlu mengabari atasanku dulu.|Tengo que avisar a mi supervisor.',
 'Want to try saying it to me first?|Mau coba ngomong ke aku dulu?|¿Quieres ensayar conmigo?',
 '“I can’t find my ID. I’m on my way. Who should I speak to?”|“Kartu mahasiswa saya belum ketemu. Saya sedang menuju perpustakaan. Saya perlu menemui siapa?”|«No encuentro mi carné. Voy de camino. ¿Con quién debo hablar?»',
 'That’s enough to start. Ask Eli to help you rehearse the next question.|Itu sudah cukup untuk pembuka. Coba latihan pertanyaan lanjutannya dengan Eli.|Es un buen comienzo. Practica con Eli la siguiente pregunta.',
 'Practice a shift update|Latihan mengabari atasan|Ensayar el aviso',
 'Tell my supervisor the ID is missing and ask who can help. This is a rehearsal. No message was sent.|Jelaskan kartu hilang ke atasan dan tanyakan siapa yang bisa membantu. Ini latihan. Belum ada pesan yang dikirim.|Avisar a mi supervisor y preguntar a quién acudir. Es un ensayo. No se envió ningún mensaje.'
 ]]),
 event('deskPlan',byId.library,2,'stress','Before the shift|Sebelum mulai jaga|Antes del turno',
 'Meet Eli at Central Library. Practice asking about work and reporting a missing ID.|Temui Eli di Central Library. Latih cara bertanya soal giliran kerja dan pelaporan kartu hilang.|Busca a Eli en Central Library. Practica cómo preguntar por el turno y comunicar la pérdida del carné.',[1,3,2,0],[],[
 'Hey, you look worried. What happened?|Hei, kamu kelihatan cemas. Ada apa?|Oye, pareces preocupado. ¿Qué pasó?',
 'I still can’t find my student ID.|Kartu mahasiswaku masih belum ketemu.|Todavía no encuentro mi carné.',
 'Let’s practice before you talk to the supervisor. What’s your first question?|Kita latihan dulu sebelum kamu bicara ke atasan. Mau tanya apa dulu?|Ensayemos antes de hablar con tu supervisor. ¿Qué preguntarías primero?'
 ],[[
 '“How should I check in for this shift?”|“Bagaimana saya harus melapor untuk giliran ini?”|«¿Cómo debo registrar mi llegada al turno?»',
 'Good. What if the usual check-in needs your card?|Oke. Kalau biasanya harus pakai kartu, kamu mau bilang apa?|Bien. ¿Y si normalmente necesitas el carné?',
 '“Is there another approved way, or should I wait for instructions?”|“Apa ada cara lain yang diperbolehkan, atau saya tunggu arahan dulu?”|«¿Hay otra forma autorizada o espero instrucciones?»',
 'That leaves the decision with the supervisor. Ask where to report the loss too.|Biar atasan yang memberi arahan. Tanyakan juga ke mana harus melaporkan kehilangan.|Así decides con tu supervisor. Pregunta también dónde comunicar la pérdida.',
 'Save my check-in questions|Catat pertanyaan soal kehadiran|Guardar mis preguntas del turno',
 'Ask the supervisor how to check in without my ID and where to report it missing. Wait for their instructions.|Tanyakan cara melapor tanpa kartu dan tempat melaporkan kehilangan. Tunggu arahan atasan.|Preguntar cómo registrar mi llegada sin carné y dónde comunicar la pérdida. Esperar instrucciones.'
 ],[
 '“How do I report a lost card?”|“Bagaimana cara melaporkan kartu hilang?”|«¿Cómo comunico la pérdida de mi carné?»',
 'What else do you need to know if you find it later?|Kalau nanti ketemu, apa lagi yang perlu kamu tahu?|¿Qué más necesitas saber si lo encuentras después?',
 '“Who can confirm whether I can use it again?”|“Siapa yang bisa memastikan apakah kartu itu boleh dipakai lagi?”|«¿Quién puede confirmar si puedo volver a usarlo?»',
 'Good question. Check with the official card service and keep your supervisor informed.|Pertanyaan bagus. Konfirmasi ke layanan kartu resmi kampus dan kabari atasanmu.|Buena pregunta. Consúltalo con el servicio oficial del carné y mantén al tanto a tu supervisor.',
 'Save my reporting questions|Catat pertanyaan pelaporan|Guardar mis dudas sobre la pérdida',
 'Ask how to report the missing ID, what to do if it turns up and how to handle today’s shift.|Tanyakan cara melapor, langkah jika kartu ditemukan, dan apa yang harus dilakukan untuk giliran hari ini.|Preguntar cómo avisar de la pérdida, qué hacer si aparece el carné y cómo proceder con el turno de hoy.'
 ]]),
 event('fastTalk',byId.peabodylib,13,'study','The discussion moved on|Topiknya keburu berganti|Ya cambiaron de tema',
 'Meet Linh at Peabody Library. Pick a phrase to join a fast discussion in English.|Temui Linh di Peabody Library. Pilih kalimat untuk ikut diskusi berbahasa Inggris yang berlangsung cepat.|Busca a Linh en Peabody Library. Elige una frase para entrar en un debate rápido en inglés.',[0,4,2,0],[],[
 'Hey, you raised your hand during the seminar. What did you want to say?|Hei, tadi kamu angkat tangan pas diskusi. Mau bilang apa?|Oye, levantaste la mano en clase. ¿Qué querías decir?',
 'The children spoke more in pairs. I couldn’t find the English word for “pairs” in time.|Anak-anak lebih banyak bicara saat berpasangan. Aku lupa bahasa Inggrisnya “berpasangan”.|Los niños hablaban más en parejas. No me salía la palabra «pairs» a tiempo.',
 'That happens to me too. Want a way back in or a little more time to think?|Aku juga pernah begitu. Mau latihan kembali ke topik tadi atau minta waktu berpikir?|También me pasa. ¿Quieres retomar el tema o pedir tiempo para pensar?'
 ],[[
 'I’d like to return to the earlier point.|Aku mau kembali ke topik tadi.|Quiero retomar la idea anterior.',
 'Try “Can we go back to the example?”|Coba bilang “Can we go back to the example?”|Prueba con «Can we go back to the example?»',
 'Can we go back to the example? I noticed something.|“Can we go back to the example?” Aku bisa lanjut dengan hal yang kuamati.|«Can we go back to the example?» Luego puedo contar lo que vi.',
 'Exactly. Try it with Leila at the Commons. She remembers that example.|Pas. Coba latihan dengan Leila di Commons. Dia ingat contoh tadi.|Eso es. Practica con Leila en Commons. Se acuerda del ejemplo.',
 'Keep the phrase for returning|Catat cara kembali ke topik|Guardar la frase para retomar',
 '“Can we go back to the example?” Then describe what changed when children worked in pairs.|“Can we go back to the example?” Lanjutkan dengan perubahan saat anak bekerja berpasangan.|«Can we go back to the example?» Después cuento qué cambió cuando trabajaron en parejas.'
 ],[
 'I need a few seconds to find the word.|Aku butuh beberapa detik untuk ingat katanya.|Necesito unos segundos para encontrar la palabra.',
 'Try “Give me a moment to think.” I’ll wait.|Coba bilang “Give me a moment to think.” Aku tunggu.|Prueba con «Give me a moment to think». Te espero.',
 'Give me a moment to think. I could also say “two students together.”|“Give me a moment to think.” Bisa juga aku bilang “two students together”.|«Give me a moment to think». También puedo decir «two students together».',
 'I understood you right away. Try explaining it to Leila at the Commons.|Aku langsung paham. Coba jelaskan ke Leila di Commons, ya.|Te entendí enseguida. Prueba a explicárselo a Leila en Commons.',
 'Keep a phrase for thinking time|Catat cara meminta waktu|Guardar una frase para pedir tiempo',
 '“Give me a moment to think.” If a word escapes me, describe it in simpler words.|“Give me a moment to think.” Kalau lupa satu kata, jelaskan dengan kata lain yang lebih sederhana.|«Give me a moment to think». Si me falta una palabra, puedo explicarla con otras más sencillas.'
 ]]),
 event('takeTurn',byId.commons,5,'study','Say the idea out loud|Coba sampaikan idemu|Decir la idea en voz alta',
 'Practice your seminar point with Leila at The Commons Center and check what she understood.|Latih pendapatmu bersama Leila di The Commons Center. Cek apa yang dia tangkap.|Ensaya tu idea con Leila en The Commons Center y comprueba qué entendió.',[1,4,3,0],[],[
 'Hi! Want to pick up where the seminar left off?|Hai! Mau lanjutkan diskusi kelas tadi?|¡Hola! ¿Retomamos el debate de clase?',
 'Yes. I wanted to talk about the children working together.|Iya. Aku mau bahas anak-anak yang bekerja bersama.|Sí. Quería hablar de los niños que trabajaron juntos.',
 'I’m listening. What did you notice when they worked in pairs?|Aku dengarkan, ya. Apa yang kamu amati saat mereka berpasangan?|Te escucho. ¿Qué observaste cuando trabajaron en parejas?'
 ],[[
 '“More children spoke in pairs.”|“More children spoke in pairs.” Lebih banyak anak ikut bicara.|«More children spoke in pairs». Participaron más niños.',
 'Do you mean more children spoke, or the same children spoke for longer?|Maksudmu lebih banyak anak yang bicara atau anak yang sama bicara lebih lama?|¿Hablaron más niños o los mismos niños hablaron más tiempo?',
 'More children. Even the ones who hadn’t raised their hands.|Lebih banyak anak. Yang tadi tidak angkat tangan pun ikut bicara.|Más niños. Incluso quienes no habían levantado la mano.',
 'Got it. That last detail made your point clear.|Nah, aku paham. Contoh terakhir itu bikin maksudmu jelas.|Ahora sí. Ese último detalle aclara tu idea.',
 'Save my example|Simpan contohku|Guardar mi ejemplo',
 '“More children spoke in pairs, even those who didn’t raise their hands.” Use one example to clarify my point.|“More children spoke in pairs, even those who didn’t raise their hands.” Pakai satu contoh supaya maksudku jelas.|«More children spoke in pairs, even those who didn’t raise their hands». Dar un ejemplo para aclarar mi idea.'
 ],[
 '“When two students worked together, both talked.”|“When two students worked together, both talked.” Aku coba pakai kata sederhana.|«When two students worked together, both talked». Lo digo con palabras sencillas.',
 'I picture two children taking turns.|Aku membayangkan dua anak bergantian bicara.|Me imagino a dos niños hablando por turnos.',
 'Exactly. How would you say that in a shorter way?|Betul. Kalau dibuat lebih singkat, gimana?|Exacto. ¿Cómo lo dirías de forma más breve?',
 '“Both partners spoke.” Your version was clear too.|“Both partners spoke.” Kalimatmu tadi juga jelas, kok.|«Both partners spoke». Tu versión también se entendía bien.',
 'Save two ways to say it|Catat dua cara menyampaikannya|Guardar dos formas de decirlo',
 '“Both partners spoke.” If I forget “partners,” I can say “the two students.”|“Both partners spoke.” Kalau lupa kata “partners”, aku bisa bilang “the two students”.|«Both partners spoke». Si olvido «partners», puedo decir «the two students».'
 ]])
];
// Friends remember how the first meeting ended when the second one starts.
const memory={
 teamPlan:[
  ['Thanks for asking me privately about the graph. I was embarrassed to say I got stuck.|Makasih sudah tanya soal grafiknya berdua saja. Aku malu bilang kalau aku bingung.|Gracias por preguntarme en privado por la gráfica. Me daba vergüenza decir que me atasqué.'],
  ['You asked about the numbers. I had to check two rows before we could use them.|Tadi kamu tanya soal angkanya, ya. Ada dua baris yang perlu kucek sebelum datanya bisa dipakai.|Preguntaste por los datos. Tuve que revisar dos filas antes de poder usarlos.',
   'What did you find when you checked?|Setelah dicek, hasilnya gimana?|¿Qué encontraste al revisarlas?']
 ],
 quietPlan:[
  ['You need the room quiet after ten for your quiz, right?|Kamu butuh kamar tenang mulai jam sepuluh karena besok kuis, ya?|Necesitas silencio desde las diez por el examen, ¿verdad?'],
  ['You asked why I call so late. It’s the only time my sister can talk.|Tadi kamu tanya kenapa aku telepon malam, ya. Kakakku baru bisa mengobrol malam hari.|Preguntaste por qué llamo tan tarde. Es cuando mi hermana puede hablar.',
   'That makes sense. Can we find a quiet spot for your call tonight?|Oh, paham. Kita cari tempat yang cocok buat telepon malam ini, yuk?|Entiendo. ¿Buscamos un sitio para tu llamada de esta noche?']
 ],
 deskPlan:[
  ['Did you find your ID when you checked the table at Rand?|Waktu cek meja di Rand, kartumu ketemu nggak?|¿Encontraste el carné al revisar la mesa en Rand?'],
  ['Want to try the update you practiced for your supervisor?|Mau coba sampaikan kabar untuk atasan yang tadi kamu latih?|¿Quieres probar el aviso que ensayaste para tu supervisor?',
   '“I’m here for my shift, but I can’t find my ID.” What should I ask next?|“Saya sudah datang untuk bertugas, tapi kartu saya belum ketemu.” Setelah itu tanya apa, ya?|«Ya llegué para mi turno, pero no encuentro el carné». ¿Qué pregunto después?']
 ],
 takeTurn:[
  ['We moved on pretty fast in class. Want to try going back to that example?|Diskusi kelas tadi cepat banget, ya. Mau coba kembali ke contoh tadi?|Cambiamos de tema muy rápido en clase. ¿Quieres retomar el ejemplo?',
   '“Can we go back to the example?” I noticed something.|“Can we go back to the example?” Ada hal yang kuamati.|«Can we go back to the example?» Me fijé en algo.'],
  ['Take your time. What would you say if you needed a pause?|Pelan-pelan saja. Kalau butuh jeda, kamu mau bilang apa?|Sin prisa. ¿Qué dirías si necesitaras una pausa?',
   '“Give me a moment to think.” Okay, I’m ready.|“Give me a moment to think.” Nah, aku sudah siap.|«Give me a moment to think». Ya está, puedo empezar.']
 ],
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


// Optional follow-up questions for these local scenarios never advance a turn.
const askMore=(q,a)=>[words(q),words(a)];
export const everydayQuestions={
 lateDraft:askMore('What if Ben doesn’t reply?|Kalau Ben nggak membalas, gimana?|¿Y si Ben no contesta?',
  'Agree on a time to check again. Tell the team what is missing and propose a backup.|Sepakati kapan mau cek lagi. Beri tahu tim bagian yang belum ada dan usulkan cadangan.|Acuerden cuándo volver a comprobarlo. Cuenten al equipo qué falta y propongan otra opción.'),
 teamPlan:askMore('How should we update Zoe?|Kita perlu bilang apa ke Zoe?|¿Qué le decimos a Zoe?',
  'I can explain the delay myself. Let’s add who will check the numbers and when.|Biar aku sendiri yang jelaskan keterlambatannya. Kita tambahkan siapa yang cek angka dan kapan.|Yo puedo explicar el retraso. Añadamos quién revisará los datos y cuándo.'),
 nightCall:askMore('What if Ari thinks I’m complaining?|Kalau Ari kira aku cuma mengeluh, gimana?|¿Y si Ari cree que me estoy quejando?',
  'Describe last night and what you need tonight. Give Ari a chance to suggest something too.|Ceritakan kejadian semalam dan kebutuhanmu malam ini. Beri Ari kesempatan mengusulkan solusi juga.|Explica qué pasó anoche y qué necesitas hoy. Dale a Ari la oportunidad de proponer algo.'),
 quietPlan:askMore('Could we check in after the quiz?|Habis kuis kita bahas lagi, boleh?|¿Lo hablamos otra vez después del examen?',
  'Sure. Let’s see how we both slept before we make this a regular plan.|Boleh. Besok kita cek dulu apakah kita berdua bisa tidur nyaman sebelum bikin kesepakatan rutin.|Claro. Veamos cómo dormimos antes de convertirlo en una rutina.'),
 emptyPocket:askMore('Should I post a photo of the card in the group chat?|Perlu kirim foto kartu di grup nggak?|¿Mando una foto del carné al grupo?',
  'I’d leave the photo and ID number out. You can ask if someone found a card near the table.|Nggak usah kirim foto atau nomor kartunya. Cukup tanya apakah ada yang menemukan kartu di dekat meja.|Yo evitaría compartir la foto y el número. Puedes preguntar si alguien encontró un carné cerca de la mesa.'),
 deskPlan:askMore('What if someone offers me their card?|Kalau teman menawarkan kartunya, gimana?|¿Y si alguien me ofrece su carné?',
  'I’d thank them and ask the supervisor what to do without my own card.|Aku akan berterima kasih, lalu tanya atasan cara melapor tanpa kartuku sendiri.|Le daría las gracias y preguntaría al supervisor cómo proceder sin mi propio carné.'),
 fastTalk:askMore('What if I miss a word someone else says?|Kalau ada kata yang nggak sempat kutangkap, gimana?|¿Y si se me escapa una palabra de otra persona?',
  'Try “Could you repeat the last part?” Then say what you understood to check it.|Coba bilang “Could you repeat the last part?” Lalu ulangi maksud yang kamu tangkap untuk memastikannya.|Prueba con «Could you repeat the last part?». Luego repite lo que entendiste para comprobarlo.'),
 takeTurn:askMore('Could you tell me what you heard?|Nanti coba ceritakan apa yang kamu tangkap, ya?|¿Puedes decirme qué entendiste?',
  'Sure. I’ll repeat your idea in my words. You can tell me if I missed anything.|Bisa. Nanti aku ulangi idemu dengan bahasaku sendiri. Koreksi kalau ada yang terlewat, ya.|Claro. Repetiré tu idea con mis palabras y me dices si se me escapa algo.')
};
