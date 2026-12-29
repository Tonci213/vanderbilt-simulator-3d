import {byId} from './geography.js';
import {bridgeEast,bridgeWest} from './bridge.js';
const words=str=>str.split('|');
const stop=(id,name,spawn,x,z)=>({id,name,spawn,door:spawn,x,z,yaw:Math.atan2(x-spawn[0],spawn[1]-z),a:0,w:4,d:4,h:8,back:10});
const wellness=stop('wellness','Center for Student Wellbeing',[114.6,40.4],102,38);
const curb=stop('curb','Curb Center',[727.8,106.2],716,114);
function event(id,p,variant,topic,title,goal,effect,initial,a,b,c,d,action,alt){
 return {id,p,variant,topic,title:words(title),goal:words(goal),effect,dialogue:{topic,words:[initial,a,b,c,d].map(words)},actions:[words(action),words(alt)]}
}
export const tasks=[
event('meal',byId.rand,1,'money','Meal break|Cari makan|Hora de comer','Meet Maya at Rand. Pick a meal or eat your packed lunch.|Temui Maya di Rand. Pilih makanan atau makan bekalmu supaya kuat beraktivitas.|Busca a Maya en Rand. Compra comida o come lo que trajiste.',[24,0,4,0],
'I’m heading to Rand. Have you eaten?|Aku mau ke Rand. Kamu sudah makan belum?|Voy a Rand. ¿Ya comiste?',
'Not yet. I brought lunch.|Belum. Aku bawa bekal, sih.|Aún no. Traje comida.',
'Perfect. There’s a spot here. We can fill up our water bottles, too.|Pas banget. Di sini masih ada tempat. Nanti sekalian isi botol minum, ya.|Perfecto. Queda sitio y podemos llenar las botellas.',
'What if I’m short on money for food?|Kalau uang makan mulai menipis, aku bisa cerita ke siapa?|¿Y si no me alcanza para comer?',
'Student Care Coordination can help you explore options. Want me to stay while we look?|Student Care Coordination bisa bantu cari pilihan yang sesuai. Mau aku temani sambil kita cek?|Student Care Coordination te puede orientar. ¿Lo vemos juntos?',
'Eat my packed meal|Makan bekal|Comer lo que traje','Order a meal|Pesan makanan|Pedir comida'),
event('exam',byId.library,2,'study','Practice quiz|Latihan kuis|Práctica de examen','Find Eli at Central Library and try one question before the test.|Temui Eli di Central Library. Coba satu soal latihan sebelum tes.|Busca a Eli en Central Library y practica una pregunta antes del examen.',[-4,8,3,0],
'We have a minute before the quiz. What’s confusing?|Masih ada waktu sebelum kuis. Bagian mana yang paling bikin kamu bingung?|Queda un rato. ¿Qué te cuesta más?',
'I keep forgetting what I read.|Baru selesai baca, sudah lupa lagi.|Se me olvida lo que leo.',
'Want to try one question together?|Mau coba satu soal dulu? Nanti kita bahas bareng.|¿Probamos una pregunta y luego la comentamos?',
'Who else could help me study?|Bisa minta bantuan belajar ke siapa lagi?|¿Quién más me puede ayudar a estudiar?',
'Check the course list at Tutoring Services. We can take any other questions to office hours.|Cek mata kuliah yang dibantu Tutoring Services. Sisanya kita tanyakan ke dosen saat jam konsultasi.|Mira las asignaturas de Tutoring Services. Puedes llevar tus dudas a la tutoría del profesor.',
'Try the quiz|Coba kuis|Hacer la prueba','Practice with Eli|Latihan bersama Eli|Practicar con Eli'),
event('breath',wellness,1,'feelings','Take a breather|Jeda sejenak|Tomar una pausa','Meet Maya inside the Center for Student Wellbeing. Decide what kind of support you want.|Temui Maya di dalam Center for Student Wellbeing. Pilih mau didengarkan atau merencanakan langkah berikutnya.|Encuentra a Maya dentro del Center for Student Wellbeing y decide qué apoyo necesitas.',[15,1,5,0],
'Let’s sit a minute. Want to talk, or just have some company?|Kita duduk sebentar, yuk. Mau cerita, atau mau aku temani dulu?|¿Nos sentamos? ¿Quieres hablar o prefieres compañía?',
'I just want someone to listen.|Dengarkan aku dulu, ya. Hari ini berat banget.|Solo quiero que me escuches.',
'I’m here. Take your time. If you want more support, Student Care Coordination can walk you through it.|Aku di sini. Pelan-pelan saja. Kalau kamu mau bantuan lain, Student Care Coordination bisa jelaskan pilihannya.|Estoy aquí. Tómate tu tiempo. Student Care Coordination puede orientarte.',
'I don’t know where to start.|Bingung harus mulai dari mana.|No sé por dónde empezar.',
'The center has coaches for study routines. If you need a counselor, we can check how to get in touch with CAPS.|Di sini ada pendamping buat mengatur rutinitas belajar. Kalau butuh konselor, kita bisa cek cara menghubungi CAPS.|Aquí hay apoyo para organizar tu estudio. Si buscas orientación psicológica podemos consultar CAPS.',
'Take a quiet break together|Duduk tenang bersama|Descansar juntos','Plan one small step|Pilih satu langkah kecil|Elegir un paso pequeño'),
event('draft',curb,2,'writing','Review a draft|Bahas draf tulisan|Revisar un borrador','Meet Eli inside Curb Center. Choose a question for the Writing Studio.|Temui Eli di Curb Center. Siapkan satu pertanyaan untuk Writing Studio.|Busca a Eli en Curb Center. Prepara una pregunta para Writing Studio.',[-3,7,3,0],
'Do you have the draft? Let’s read the first paragraph.|Kamu bawa drafnya? Kita baca paragraf pertama bareng, yuk.|¿Trajiste el borrador? Leamos el primer párrafo.',
'I’m not sure my point comes through.|Ide utamaku sudah kelihatan belum, ya?|¿Se entiende mi argumento?',
'Ask which sentence they think carries your argument. You can still bring an early draft.|Tanyakan kalimat mana yang paling kuat menunjukkan idemu. Drafnya belum selesai juga boleh dibawa.|Pregunta qué frase expresa mejor tu idea. Puedes llevar un borrador inicial.',
'Could we look at the order of ideas?|Boleh bantu cek urutan gagasanku?|¿Podemos revisar el orden de las ideas?',
'Try summarizing each paragraph in one line. That’s a useful place to start a consultation.|Coba ringkas tiap paragraf jadi satu kalimat. Bawa ringkasan itu saat konsultasi, yuk.|Resume cada párrafo en una frase. Llévalo a la consulta.',
'Mark the main idea|Tandai ide utama|Marcar la idea central','Sketch an outline|Susun kerangka|Hacer un esquema'),
event('career',byId.slc,5,'friends','Internship plan|Rencana magang|Plan de prácticas','Meet Leila at Student Life Center to prepare for the Career Center.|Temui Leila di Student Life Center. Siapkan bahan konsultasi magang di Career Center.|Reúnete con Leila en Student Life Center y prepara tu consulta profesional.',[-4,5,5,0],
'What would you like to get out of your internship?|Apa yang ingin kamu pelajari waktu magang nanti?|¿Qué quieres aprender en tus prácticas?',
'I need help with my résumé.|Aku belum yakin dengan CV-ku.|Quiero ayuda con mi currículum.',
'Bring one job description and your résumé to a career coach. Which project shows what you can do?|Bawa satu deskripsi lowongan dan CV saat konsultasi karier. Proyek mana yang paling menunjukkan kemampuanmu?|Lleva tu currículum y una oferta al orientador. ¿Qué proyecto destacarías?',
'I freeze in interviews.|Kalau wawancara suka mendadak blank.|Me bloqueo en las entrevistas.',
'Tell me about a problem you solved with a team. We can practice that answer first.|Ceritakan satu masalah yang pernah kamu selesaikan bersama tim. Kita latihan dari situ dulu.|Cuéntame cómo resolviste un problema en equipo. Practiquemos esa respuesta.',
'Choose a portfolio project|Pilih proyek untuk portofolio|Elegir un proyecto','Rehearse an answer|Latihan menjawab|Ensayar una respuesta'),
event('move',byId.rec,6,'stress','Move together|Bergerak bersama|Moverse en compañía','Meet Theo at the Rec Center. Choose a low-key activity between study sessions.|Temui Theo di Rec Center. Pilih aktivitas ringan di sela waktu belajar.|Busca a Theo en el Rec Center y elige una actividad entre sesiones de estudio.',[12,0,5,0],
'I need a screen break. Coming along?|Dari tadi aku lihat layar terus. Mau istirahat bareng?|Necesito descansar de la pantalla. ¿Vienes?',
'How about a short walk?|Jalan sebentar saja, yuk?|¿Damos un paseo?',
'Let’s take a lap and get some water.|Yuk. Kita jalan satu putaran, habis itu isi botol minum.|Vamos a dar una vuelta y tomar agua.',
'I’d rather sit this one out.|Hari ini aku mau duduk dulu saja.|Hoy prefiero sentarme.',
'Sure. I can keep you company.|Boleh. Aku temani, ya.|Claro. Te acompaño.',
'Take a short walk|Jalan sebentar|Dar un paseo','Rest together|Istirahat bersama|Descansar juntos'),
event('alum',byId.alumni,4,'study','Explore graduate study|Kenali studi lanjut|Conocer el posgrado','Meet Ben inside Alumni Hall. Prepare a question about graduate study.|Temui Ben di Alumni Hall. Siapkan pertanyaan tentang studi lanjut.|Busca a Ben en Alumni Hall y prepara una pregunta sobre el posgrado.',[-2,5,4,0],
'See the stone arches? This is Alumni Hall. The Graduate School has offices here.|Lihat lengkungan batunya? Ini Alumni Hall. Ada kantor Graduate School di sini.|¿Ves los arcos de piedra? Aquí está Alumni Hall y hay oficinas de Graduate School.',
'How do I find a program that fits?|Cara pilih program yang cocok gimana?|¿Cómo elijo un programa?',
'Start with a question you’d love to research. Then see which programs work on it.|Mulai dari hal yang bikin kamu penasaran. Lalu cek program mana yang meneliti topik itu.|Piensa en una pregunta que te interese y busca programas que la estudien.',
'Can I talk to a professor?|Aku bisa diskusi dulu dengan dosen?|¿Puedo hablar con un profesor?',
'Check their program page and ask about one project that caught your eye.|Baca halaman programnya. Pilih satu proyek yang menarik, lalu tanyakan ke dosennya.|Consulta el programa y pregunta por un proyecto que te interese.',
'List research interests|Catat minat penelitian|Anotar intereses','Prepare a question|Siapkan pertanyaan|Preparar una pregunta'),
event('bridge',bridgeEast,1,'access','Cross to Peabody|Seberangi jembatan|Cruzar a Peabody','Walk from the main campus across 21st Avenue to Maya on the Peabody side.|Dari kampus utama, seberangi 21st Avenue lewat jembatan. Maya menunggu di sisi Peabody.|Cruza el puente sobre la avenida 21 hasta Maya, del lado de Peabody.',[4,3,6,0],
'Here we are! You can see the Peabody bridge from here.|Kita sudah sampai. Dari sini kelihatan jembatan ke Peabody.|¡Llegamos! Desde aquí se ve el puente de Peabody.',
'Which way is the library?|Ke Peabody Library lewat mana?|¿Cómo llego a Peabody Library?',
'Follow the path toward Magnolia Circle. I’ll mark the library on your map.|Ikuti jalan ke arah Magnolia Circle. Aku tandai perpustakaannya di peta, ya.|Sigue hacia Magnolia Circle. Te marco la biblioteca en el mapa.',
'What’s across the bridge?|Di seberang jembatan ada apa?|¿Qué hay del otro lado?',
'That takes you back to the main campus. Stevenson Center is on that side.|Ke sana kamu kembali ke kampus utama. Stevenson Center ada di sisi itu.|Ese lado te lleva al campus principal, hacia Stevenson Center.',
'Mark Peabody Library|Tandai Peabody Library|Marcar Peabody Library','Remember the crossing|Ingat rute ini|Recordar la ruta')
];
export const taskById=Object.fromEntries(tasks.map(t=>[t.id,t]));
export function daily(c){
 return [tasks[1],tasks[2],tasks[0],tasks[3+c.dayNumber%5]]
}

export const aims=[
'Meet Maya by Old Gym and find your bearings before heading to Rand.|Cari Maya di depan Old Gym. Kenali jalur ke Rand sebelum berangkat.|Busca a Maya en Old Gym y orienta el mapa antes de ir a Rand.',
'Choose lunch with Maya. Save your energy for the library shift.|Tentukan makan bareng Maya atau bawa bekal. Setelah itu ada giliran jaga di perpustakaan.|Elige tu comida con Maya antes del turno de biblioteca.',
'Sort the books or prepare a question about the two articles.|Bantu Eli mengurutkan buku atau siapkan pertanyaan tentang dua artikel.|Ordena los libros o prepara una pregunta sobre los artículos.',
'Practice a kick with Amara, or rest and call home.|Latihan menendang bersama Amara atau telepon keluarga dan istirahat.|Practica un tiro con Amara o descansa y llama a casa.',
'Check if students can read your design. Plan a test with Leila.|Cek keterbacaan desainmu. Rencanakan uji coba dengan Leila.|Comprueba la legibilidad de tu diseño con Leila.',
'Invite Ben to share a meal. Find out how to welcome a newcomer.|Ajak Ben makan bersama. Cari cara menyambut teman yang baru tiba.|Invita a Ben a comer y da la bienvenida a un recién llegado.',
'Plan your deadlines with Theo or pack the teams’ gear.|Bagi waktu bersama Theo atau siapkan alat untuk tiap tim.|Organiza tus entregas con Theo o prepara el material.',
'Decide with Maya whether to finish the draft or take a break.|Putuskan bersama Maya kapan perlu jeda dan kapan melanjutkan draf.|Decide con Maya cuándo descansar y cuándo seguir escribiendo.',
'Compare two sources with Eli at a café table.|Bandingkan dua sumber bacaan bersama Eli di meja kafe.|Compara dos fuentes con Eli en la cafetería.',
'Plan a reading corner with Leila and share a story from home.|Bantu Leila menyiapkan pojok baca dan bagikan cerita dari daerahmu.|Prepara un rincón de lectura con Leila.',
'Join Theo for a game or sit with him.|Gabung dengan tim Theo atau duduk bersamanya.|Juega o descansa con Theo.',
'Ask Amara how to help at the recital.|Tanya Amara apa yang bisa kamu bantu saat resital.|Pregunta a Amara cómo ayudar en el recital.',
'Help Ben check a route for a visitor who got lost.|Bantu Ben mengecek rute untuk pengunjung yang tersesat.|Revisa con Ben una ruta para una visita.',
'Eat or refill your bottle before the presentation.|Makan atau isi botol minum sebelum presentasi.|Come o llena tu botella antes de presentar.',
'Rehearse your opening with Eli. Decide who answers questions.|Latih pembukaan bersama Eli, lalu bagi tugas menjawab pertanyaan.|Ensaya con Eli y decide quién responderá las preguntas.',
'Meet Maya on the lawn to remember how your story began.|Temui Maya di Alumni Lawn untuk mengingat hari pertama kalian.|Recuerda con Maya el primer día en el campus.'
].map(words);
export const quizzes=[
 ['A quiz covers three chapters. What will help you see what you still need to learn?|Kuisnya tiga bab. Bagaimana kamu mengecek bagian yang belum dikuasai?|El examen incluye tres capítulos. ¿Cómo compruebas qué te falta aprender?',
 'Count the pages again|Hitung halaman yang sudah dibaca|Contar las páginas leídas','Try a question from each chapter without notes|Jawab satu soal tiap bab tanpa melihat catatan|Probar una pregunta de cada capítulo sin apuntes',
 'Look at where you got stuck. Turn it into one question for your professor.|Cek bagian yang membuatmu ragu. Jadikan satu pertanyaan untuk dosen.|Convierte lo que te cueste en una pregunta para tu profesor.',1],
 ['The group assignment is vague. What can you bring to office hours?|Petunjuk tugas kelompok kurang jelas. Apa yang perlu dibawa saat konsultasi?|La consigna del trabajo no es clara. ¿Qué llevas a la tutoría?',
 'The prompt, your draft and a specific question|Instruksi tugas, draf, dan satu pertanyaan khusus|La consigna, un borrador y una pregunta concreta','An unrelated assignment|Tugas lain yang tidak berkaitan|Una tarea distinta',
 'Show what you tried so the instructor can see exactly where you need feedback.|Tunjukkan dulu apa yang sudah dicoba supaya dosen tahu bagian mana yang perlu dibahas.|Muestra lo que probaste para recibir comentarios concretos.',0],
 ['A class survey asked ten students. Which conclusion is supported?|Survei di kelas melibatkan sepuluh orang. Kesimpulan mana yang didukung datanya?|Una encuesta incluyó a diez estudiantes. ¿Qué conclusión es válida?',
 'It describes those ten responses|Data ini menggambarkan jawaban sepuluh peserta|Describe esas diez respuestas','It represents all universities|Data ini mewakili semua universitas|Representa a todas las universidades',
 'Check who was asked before making a claim about a larger group.|Cek siapa respondennya sebelum menyimpulkan tentang kelompok yang lebih besar.|Comprueba la muestra antes de generalizar.',0]
];
