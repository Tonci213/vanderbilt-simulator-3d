// All assignments are fictional. Each entry is a short, in-world decision.
// The artifact chosen at the start comes back during the final presentation.
const arc={
 undergrad:[
  ['slc','Make a campus exhibit|Buat pameran kampus|Organiza una exposición',
   'New students want to see campus through your eyes. What will you collect?|Mahasiswa baru ingin melihat kampus dari sudut pandangmu. Apa yang akan kamu kumpulkan?|Quieren ver el campus con tus ojos. ¿Qué vas a recopilar?',
   'Record student stories|Rekam cerita mahasiswa|Grabar relatos','Sketch a walking map|Gambar peta jalan kaki|Dibujar un mapa'],
  ['commons','A club of your own|Temukan komunitasmu|Encuentra tu grupo',
   'Two clubs meet at the same hour. Who can help build the exhibit?|Dua klub bertemu pada jam yang sama. Siapa yang bisa membantu pameranmu?|Dos clubes se reúnen a la misma hora. ¿Quién te ayudará con la exposición?',
   'Join the campus paper|Gabung pers kampus|Unirme al periódico','Trade ideas with the art club|Bertukar ide dengan klub seni|Colaborar con el club de arte'],
  ['bcc','Test the exhibit|Uji coba pameran|Ensaya la exposición',
   'A visitor gets lost halfway through. How do you help them find the next stop?|Pengunjung bingung di tengah pameran. Bagaimana kamu menunjukkan bagian selanjutnya?|Alguien se pierde a mitad del recorrido. ¿Cómo le ayudas?',
   'Add numbered signs|Pasang nomor urut|Numerar las señales','Lead a short tour|Pandu tur singkat|Guiar una visita'],
  ['neely','Opening night|Malam pembukaan|Noche de apertura',
   'Your class has arrived. Who opens the show?|Teman sekelasmu sudah datang. Siapa yang membuka pameran?|Ya llegó tu clase. ¿Quién abre la exposición?',
   'Introduce one student story|Ceritakan kisah satu mahasiswa|Contar una historia','Invite the visitors to guide us|Ajak pengunjung memandu|Invitar al público a guiar']
 ],
 master:[
  ['wyatt','Scope your capstone|Tentukan proyek akhir|Define el proyecto final',
   'Your partner has one month for a pilot. What can you deliver?|Mitra punya satu bulan untuk uji coba. Apa yang bisa kamu hasilkan?|Tu socio tiene un mes para una prueba. ¿Qué puedes entregar?',
   'Build a working prototype|Buat prototipe yang berfungsi|Crear un prototipo funcional','Write a field guide|Tulis panduan lapangan|Redactar una guía'],
  ['peabodylib','Start the practicum|Mulai praktik lapangan|Inicia las prácticas',
   'Your field partner says the first version takes too long. Where do you look first?|Mitra bilang versi awal terlalu lama dipakai. Apa yang kamu periksa dulu?|Tu socio dice que tarda demasiado. ¿Qué revisas primero?',
   'Time a trial run|Ukur waktu uji coba|Cronometrar una prueba','Watch a first-time user|Amati pengguna baru|Observar a un usuario nuevo'],
  ['feather','A second version|Versi kedua|Una segunda versión',
   'The intern who tested it stopped at step three. What do you change?|Peserta magang berhenti di langkah ketiga. Apa yang kamu ubah?|La persona en prácticas se detuvo en el tercer paso. ¿Qué cambias?',
   'Merge two steps|Gabungkan dua langkah|Unir dos pasos','Add a worked example|Tambahkan contoh lengkap|Añadir un ejemplo resuelto'],
  ['kirkland','Capstone showcase|Presentasi proyek akhir|Presenta el proyecto final',
   'Your supervisor gives you three minutes. What makes the improvement visible?|Pembimbing memberi tiga menit. Bagaimana kamu menunjukkan hasil perbaikannya?|Tienes tres minutos. ¿Cómo muestras la mejora?',
   'Compare both versions live|Bandingkan kedua versi langsung|Comparar ambas versiones','Show feedback from the pilot|Tampilkan masukan uji coba|Mostrar comentarios de la prueba']
 ],
 phd:[
  ['stevenson','Frame the research question|Rumuskan pertanyaan riset|Define la pregunta de investigación',
   'Your adviser wants one precise question for the proposal. Where will you start?|Pembimbing meminta satu pertanyaan spesifik untuk proposal. Mulai dari mana?|Tu tutor pide una pregunta concreta para la propuesta. ¿Por dónde empiezas?',
   'Compare two cohorts|Bandingkan dua angkatan|Comparar dos cohortes','Trace one case over time|Telusuri satu kasus berkala|Seguir un caso en el tiempo'],
  ['library','Qualifying meeting|Ujian kualifikasi|Examen de candidatura',
   'Two papers disagree. The committee asks how you’ll investigate the difference.|Dua artikel bertentangan. Komite bertanya bagaimana kamu menelusuri perbedaannya.|Dos estudios discrepan. El comité pregunta cómo investigarás la diferencia.',
   'Compare their definitions|Bandingkan definisinya|Comparar definiciones','Check who was included|Cek siapa saja partisipannya|Comparar las muestras'],
  ['wilson','Conference rehearsal|Latihan konferensi|Ensayo de congreso',
   'Your poster leaves out a puzzling result. How do you put it back in?|Ada temuan tak terduga yang belum masuk poster. Bagaimana kamu menampilkannya?|Falta un resultado inesperado en tu póster. ¿Cómo lo incorporas?',
   'Add a second graph|Tambahkan grafik kedua|Añadir otra gráfica','Open with the exception|Awali dengan temuan itu|Abrir con la excepción'],
  ['kirkland','Dissertation defense|Sidang disertasi|Defensa de tesis',
   'A reviewer asks where your conclusion might fail. How do you defend its scope?|Penguji bertanya kapan kesimpulanmu mungkin tidak berlaku. Apa jawabanmu?|El tribunal pregunta cuándo podría fallar tu conclusión. ¿Qué respondes?',
   'Explain a sampling limit|Jelaskan batasan sampel|Explicar un límite de la muestra','Propose a replication|Usulkan studi replikasi|Proponer una réplica']
 ],
 edd:[
  ['peabodyadmin','Choose a school priority|Pilih prioritas sekolah|Elige una prioridad educativa',
   'The school team has resources for one improvement pilot. What will you lead?|Tim sekolah hanya punya dana untuk satu uji coba. Apa yang kamu pimpin?|El equipo solo puede financiar un proyecto piloto. ¿Cuál dirigirás?',
   'Launch peer mentoring|Mulai pendampingan sebaya|Iniciar mentoría entre pares','Redesign student orientation|Rancang ulang orientasi|Rediseñar la orientación'],
  ['mayborn','Listen before the pilot|Dengar pendapat|Escucha antes de empezar',
   'The staff plan misses families who work late. How do you hear from them?|Jadwal rapat menyulitkan keluarga yang bekerja malam. Bagaimana kamu menjangkau mereka?|El horario excluye a familias que trabajan tarde. ¿Cómo las escuchas?',
   'Offer a morning session|Buka sesi pagi|Ofrecer una sesión matinal','Collect voice notes|Terima pesan suara|Recoger mensajes de voz'],
  ['magnolia','Improve the pilot|Perbaiki uji coba|Mejora la prueba',
   'Attendance fell in week two. What will you test with your partners?|Kehadiran turun pada minggu kedua. Apa yang kamu uji bersama mitra?|La asistencia bajó en la segunda semana. ¿Qué probarás con el equipo?',
   'Shorten each meeting|Persingkat pertemuan|Acortar las reuniones','Try a new time slot|Coba ganti jam|Cambiar el horario'],
  ['wyatt','Impact review|Evaluasi dampak|Evalúa el impacto',
   'The school board wants to expand the pilot. What evidence will you bring?|Dewan sekolah ingin memperluas program. Bukti apa yang kamu bawa?|La junta quiere ampliar el proyecto. ¿Qué pruebas presentarás?',
   'Compare attendance by week|Bandingkan kehadiran tiap pekan|Comparar asistencia semanal','Share a range of student views|Bagikan beragam suara siswa|Compartir opiniones diversas']
 ],
 jd:[
  ['law','Read the case file|Baca berkas perkara|Estudia el expediente',
   'A fictional dispute reaches your seminar. Which brief will you prepare?|Sengketa fiktif dibahas di kelas. Ringkasan apa yang kamu siapkan?|Llega un conflicto ficticio al seminario. ¿Qué prepararás?',
   'Map the timeline|Petakan urutan kejadian|Trazar la cronología','List disputed facts|Catat fakta yang diperdebatkan|Enumerar los hechos en disputa'],
  ['library','Prepare an argument|Susun argumen|Prepara el argumento',
   'Your teammate finds an opposing argument just before rehearsal. How do you prepare?|Rekanmu menemukan argumen lawan sebelum latihan. Apa persiapanmu?|Tu equipo encuentra una objeción antes del ensayo. ¿Qué haces?',
   'Separate the facts|Pisahkan fakta tiap kasus|Distinguir los hechos','Rehearse a rebuttal|Latih sanggahan|Ensayar una respuesta'],
  ['buttrick','Switch sides|Bertukar peran|Cambia de lado',
   'The coach asks you to take the other side. Which point will you challenge?|Pelatih memintamu membela pihak lain. Bagian mana yang kamu kritik?|La entrenadora te pide defender al otro lado. ¿Qué cuestionas?',
   'Test the timeline|Uji urutan kejadian|Examinar la cronología','Question an assumption|Pertanyakan asumsi|Cuestionar un supuesto'],
  ['law','Moot court|Peradilan semu|Tribunal simulado',
   'A mock judge interrupts your opening. How do you return to your argument?|Hakim simulasi menyela pembukaanmu. Bagaimana kamu kembali ke argumenmu?|Una jueza simulada te interrumpe. ¿Cómo retomas el argumento?',
   'Answer using the record|Jawab dengan berkas perkara|Responder con el expediente','Clarify the disputed point|Perjelas pokok sengketa|Aclarar el punto en disputa']
 ],
 md:[
  ['stevenson','Plan a simulated round|Siapkan simulasi visite|Prepara una ronda simulada',
   'Your group will role-play a fictional care team. What will you prepare?|Kelompokmu akan memerankan tim perawatan fiktif. Apa yang kamu siapkan?|Tu grupo simulará un equipo de atención. ¿Qué prepararás?',
   'Design a handover sheet|Buat lembar serah terima|Diseñar una hoja de relevo','Draft a team checklist|Rancang daftar periksa tim|Crear una lista de equipo'],
  ['wilson','Simulation lab|Laboratorium simulasi|Laboratorio de simulación',
   'Two actors speaking at once confuse the team. How will you organize the next run?|Dua pemeran berbicara bersamaan. Bagaimana kamu mengatur sesi berikutnya?|Dos actores hablan a la vez. ¿Cómo organizas el próximo ensayo?',
   'Assign a moderator|Tunjuk moderator|Asignar un moderador','Give each role a turn|Atur giliran tiap peran|Dar turnos a cada papel'],
  ['library','Reflect on a rotation|Refleksi rotasi|Reflexiona sobre la rotación',
   'One fictional case is missing a time stamp. How do you flag the gap in class?|Waktu kejadian pada satu kasus fiktif tidak tercatat. Bagaimana kamu menandainya di kelas?|A un caso ficticio le falta la hora. ¿Cómo señalas el vacío en clase?',
   'Mark the missing entry|Tandai catatan yang kosong|Marcar el dato ausente','Ask the acting team to review|Ajak tim meninjau ulang|Pedir una revisión al equipo'],
  ['slc','Final team handover|Serah terima akhir|Último relevo',
   'Your last simulated shift ends. Show the next team how to spot unresolved questions.|Giliran simulasi terakhirmu selesai. Tunjukkan cara menemukan pertanyaan yang belum terjawab.|Termina el último turno simulado. ¿Cómo verá el equipo las dudas pendientes?',
   'Highlight open questions|Sorot pertanyaan terbuka|Destacar preguntas abiertas','Invite a read-back|Minta teman mengulang poinnya|Pedir un resumen de vuelta']
 ]
};

const openers={
 prospect:['admissions','Your offer arrives|Surat penerimaan tiba|Llega tu admisión',
  'Maya saw your application. What will you bring to your first meeting?|Maya sudah melihat lamaranmu. Apa yang kamu bawa ke pertemuan pertama?|Maya vio tu solicitud. ¿Qué llevarás a tu primera reunión?',
  'Share my application idea|Ceritakan ide di lamaran|Compartir mi propuesta','Ask for a student mentor|Minta pendamping mahasiswa|Pedir un mentor'],
 new:['admissions','Meet Maya at Old Gym|Temui Maya di Old Gym|Conoce a Maya en Old Gym',
  'It’s orientation day. You and Maya both missed the welcome group. What now?|Hari orientasi. Kamu dan Maya tertinggal dari rombongan. Kalian mau apa?|Es el día de orientación. Tú y Maya perdieron al grupo. ¿Qué harán?',
  'Walk to Rand together|Jalan bersama ke Rand|Ir juntos a Rand','Find the route on the map|Cari jalur di peta|Buscar la ruta en el mapa'],
 continuing:['admissions','A new term with Maya|Semester baru bersama Maya|Otro semestre con Maya',
  'Maya saved you a place on the welcome team. How will you help the new class?|Maya mengajakmu menyambut angkatan baru. Mau membantu dengan cara apa?|Maya te invita a dar la bienvenida al nuevo grupo. ¿Cómo ayudarás?',
  'Lead the first walk|Pandu jalan keliling|Guiar el paseo','Pair up with a newcomer|Dampingi mahasiswa baru|Acompañar a alguien nuevo']
};
const food=['rand','Make a home over lunch|Makan siang dan tempat tinggal|Comida y alojamiento',
 'Your housing and class schedules overlap. Maya saved a seat. How do you use the break?|Jadwal urusan tempat tinggal bentrok dengan kuliah. Maya sudah dapat meja. Apa rencanamu saat makan?|Se cruzan los horarios de vivienda y clase. Maya te guarda un sitio. ¿Qué haces durante la comida?',
 'Buy lunch and plan the commute|Beli makan dan atur perjalanan|Comprar comida y planear la ruta','Pack lunch and call housing|Makan bekal dan hubungi pengelola|Comer de casa y llamar a alojamiento'];
const wellbeing=['commons','A difficult week|Minggu yang berat|Una semana difícil',
 'You missed a meal and a deadline. A friend offers to sit with you. Where do you start?|Kamu melewatkan waktu makan dan tenggat tugas. Seorang teman datang menemani. Mulai dari mana?|Te saltaste una comida y una entrega. Una amiga se sienta contigo. ¿Por dónde empiezas?',
 'Have a meal together|Makan bersama teman|Comer en compañía','Plan a break and ask for help|Atur jeda dan minta bantuan|Descansar y pedir ayuda'];
const team=['rec','A team needs you|Tim menunggumu|Te espera un equipo',
 'Two teams share the court. Can you make room for first-time players?|Dua tim berbagi lapangan. Bagaimana agar pemain baru ikut bermain?|Dos equipos comparten la cancha. ¿Cómo incluyes a los principiantes?',
 'Run a beginner warm-up|Pimpin pemanasan pemula|Dirigir un calentamiento','Organize a friendly game|Atur pertandingan persahabatan|Organizar un amistoso'];
const finish=['alumni','Graduation on Alumni Lawn|Wisuda di Alumni Lawn|Graduación en Alumni Lawn',
 'There’s Maya, just past the rows of chairs. How should the two of you remember this day?|Maya menunggumu di balik deretan kursi. Bagaimana kalian mengenang hari ini?|Maya te espera detrás de las sillas. ¿Cómo van a recordar este día?',
 'Dedicate my graduation to my team|Persembahkan wisuda untuk timku|Dedicar el título a mi equipo','Leave a note for the next class|Tulis pesan untuk angkatan baru|Dejar un mensaje a la nueva clase'];
const funding={
 self:'Plan your own budget|Susun anggaran pribadi|Prepara tu presupuesto',
 scholarship:'Review your scholarship|Tinjau beasiswa kampus|Revisa tu beca',
 government:'Check the sponsor’s terms|Cek ketentuan sponsor pemerintah|Consulta las condiciones de la beca pública',
 fulbright:'Check in with your sponsor|Hubungi sponsor Fulbright|Consulta a tu patrocinador',
 ra:'Coordinate research hours|Susun jadwal asisten riset|Coordina las horas de investigación',
 ta:'Plan around teaching hours|Atur jadwal asisten pengajar|Coordina el horario de docencia',
 other:'Confirm your funding plan|Konfirmasi rencana pendanaan|Confirma tu financiación'
};
const byProgram={
 'Computer Science':'feather','Business Administration':'owen',Economics:'buttrick',English:'furman',Music:'blair',
 'Human and Organizational Development':'peabodyadmin','Education Policy and Leadership':'wyatt'
};
const split=t=>t.split('|');
const text=(t,i)=>split(t)[i];
const character=[1,1,2,2,5,4,6,3,5,1];
// Peers react while the choice is still reversible. Actual results are
// displayed only after the player confirms and any paperwork is finished.
const replies=[
 'Let’s meet again at Rand. I’ll save a seat.|Sampai ketemu di Rand, ya. Aku simpan satu kursi buatmu.|Nos vemos en Rand. Te guardo un sitio.',
 'We can go over your class schedule while we eat.|Sambil makan, kita bisa cek jadwal kuliahmu.|Podemos ver tu horario mientras comemos.',
 'Keep that idea in your notes. We’ll need it for the next session.|Catat ide itu, ya. Kita akan memakainya lagi di sesi berikutnya.|Guarda esa idea para la próxima sesión.',
 'Ready? The reader is waiting at the desk.|Siap? Peminjamnya menunggu di meja layanan.|¿Listo? El lector espera en el mostrador.',
 'Let’s try that first and write down what changes.|Yuk, coba dulu dan catat apa yang berubah.|Probemos eso y anotemos qué cambia.',
 'I’m here. Let’s take our time.|Aku di sini. Pelan-pelan saja, ya.|Estoy aquí. Vamos sin prisa.',
 'Good point. Can we show the difference to the team?|Ide bagus. Bisa kita tunjukkan bedanya ke tim?|Buena idea. ¿Mostramos la diferencia al equipo?',
 'I’ll round up the others. You lead!|Aku panggil yang lain. Kamu yang pimpin, ya!|Yo reúno al resto. ¡Tú diriges!',
 'Take a breath. They’re ready for you.|Tarik napas dulu. Mereka siap mendengarkanmu.|Respira. Ya te esperan.',
 'I remember our first walk here. I’m glad we made it together.|Aku ingat pertama kali kita jalan di sini. Senang kita bisa sampai di titik ini bersama.|Recuerdo nuestro primer paseo. Me alegra que llegáramos juntos.'
].map(split);
const flags=['admit','lunch','topic','shift','practice','care','test','club','final','graduate'];
export const missionCount=flags.length;
export const degreeLevels=Object.keys(arc);
export const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const termIndex=i=>i<3?0:i<5?1:i<8?2:3;
export const terms=['Arrival|Kedatangan|Llegada','Work & study|Kerja dan kuliah|Trabajo y estudios','Life on campus|Kehidupan kampus|Vida universitaria','Graduation|Wisuda|Graduación'].map(split);
export function fundingGoal(p,i){return text(funding[p.funding]||funding.self,i)}
export function campaign(p){
 const path=arc[p.level]||arc.undergrad;
 const promptByProgram={
  'IDEATE':'A teacher needs a digital learning activity that fits into one lesson. What will you try?|Seorang guru butuh kegiatan belajar digital untuk satu pertemuan. Apa yang kamu buat?|Una docente necesita una actividad digital para una clase. ¿Qué prepararás?',
  'Computer Science':p.level==='phd'?'A tool suggests code fixes. How will you study whether students learn from them?|Sebuah alat menyarankan perbaikan kode. Bagaimana kamu meneliti apakah mahasiswa belajar darinya?|Una herramienta sugiere correcciones de código. ¿Cómo estudiarás si se aprende con ellas?':'A campus club needs a more accessible booking tool. What will you test first?|Klub kampus perlu sistem pemesanan yang lebih mudah diakses. Apa yang kamu uji dulu?|Un club busca reservas más accesibles. ¿Qué probarás primero?',
  'Business Administration':'A small business wants to shorten its checkout line. What will you bring to the pilot?|Usaha kecil ingin memperpendek antrean kasir. Apa yang kamu siapkan untuk uji coba?|Una tienda quiere reducir la fila de caja. ¿Qué llevarás a la prueba?',
  'Economics':p.level==='undergrad'?'Your exhibit explores how students stretch a weekly budget. What will you collect?|Pameranmu membahas cara mahasiswa mengelola uang mingguan. Apa yang kamu kumpulkan?|Tu exposición explora el presupuesto semanal. ¿Qué recogerás?':'Students need a simple way to compare weekly costs. What can you test this month?|Mahasiswa butuh cara sederhana membandingkan biaya mingguan. Apa yang bisa kamu uji bulan ini?|Los estudiantes quieren comparar gastos semanales. ¿Qué probarás este mes?',
  'English':'You’re curating a literary walk on campus. Where will you start?|Kamu menyusun pameran jelajah sastra di kampus. Mulai dari mana?|Organizas un recorrido literario. ¿Por dónde empiezas?',
  'Music':'Your exhibit follows the sounds of campus, from rehearsals to the lawn. How will you document it?|Pameranmu mengangkat suara kampus, dari ruang latihan hingga halaman. Bagaimana merekamnya?|Tu muestra recorre los sonidos del campus. ¿Cómo los documentarás?',
  'Higher Education Leadership and Policy':'The college wants first-year students to feel at home. Which pilot will you lead?|Kampus ingin mahasiswa baru merasa betah. Uji coba apa yang kamu pimpin?|La universidad quiere acoger mejor a sus estudiantes. ¿Qué proyecto dirigirás?'
 };
 const work=['library',funding[p.funding]||funding.self,
  'After checking your schedule, take a paid library shift. A student needs a book for class. Which task will you handle?|Setelah mengecek jadwal, ambil giliran kerja di perpustakaan. Temanmu butuh buku kuliah. Tugas mana yang kamu ambil?|Tras revisar tu horario, acepta un turno en la biblioteca. Alguien necesita un libro. ¿Qué tarea harás?',
  'Match the hold code and scan the book|Cocokkan kode pesanan dan pindai buku|Verificar el código y escanear el libro',
  'Find the edition on the shelf|Cari edisi yang sesuai di rak|Buscar la edición en la estantería'];
 const sequence=[openers[p.status]||openers.new,food,path[0],work,path[1],wellbeing,path[2],team,path[3],finish];
 return sequence.map(([site,title,prompt,a,b],index)=>{
  if(index===2&&Object.hasOwn(promptByProgram,p.program))prompt=promptByProgram[p.program];
  const place=index===2&&Object.hasOwn(byProgram,p.program)?byProgram[p.program]:site;
  const cover=index===9?'visits/03.jpg':index===0?'old-gym.webp':'rooms/'+place+'.webp';
  const deltas=[
   [[-2,3,10,0],[-1,7,5,0]],[[20,2,7,-7],[15,6,4,0]],
   [[-5,12,4,0],[-3,9,6,0]],[[-10,9,4,12],[-10,4,9,12]],
   [[-6,13,3,0],[-3,7,8,0]],[[26,3,6,0],[18,7,5,0]],
   [[-4,12,2,0],[-2,8,8,0]],[[14,1,9,0],[10,4,12,0]],
   [[-5,14,3,0],[-3,9,7,0]],[[12,4,14,0],[12,9,9,0]]
  ][index];
  const options=[split(a),split(b)];
  const outcomes=[
   ['You have a plan for orientation.','Rencana orientasimu sudah siap.','Ya tienes un plan de orientación.'],
   ['Your first campus lunch is a chance to meet again.','Makan siang ini jadi awal pertemanan kalian.','Ya tienen planes para volver a verse.'],
   ['Your project now has a focus.','Proyekmu kini punya fokus.','Tu proyecto ya tiene una dirección.'],
   ['The book reached its reader. Your pay is in your wallet.','Buku sampai ke pembaca. Upah masuk ke dompet.','El libro llegó a su lector. Ya cobraste.'],
   ['Bring your notes to the next session.','Bawa catatanmu ke sesi berikutnya.','Lleva tus apuntes a la próxima sesión.'],
   ['You made room to recover.','Kamu memberi diri waktu untuk pulih.','Te diste tiempo para recuperarte.'],
   ['You have something to show your team.','Kini ada hasil untuk ditunjukkan ke timmu.','Ya tienes algo que mostrar a tu equipo.'],
   ['Everyone got a turn.','Semua mendapat giliran.','Todos pudieron participar.'],
   ['Your final presentation is complete.','Presentasi akhirmu selesai.','Terminaste tu presentación final.'],
   ['We did it. See you on the lawn!','Kita berhasil. Sampai jumpa di halaman kampus!','¡Lo logramos! ¡Nos vemos en el césped!']
  ][index];
  return {place,title:split(title),cover,variant:character[index],kind:flags[index],outcomes,
   choices:options.map((x,k)=>[x,deltas[k]]),prompt:split(prompt),
   dialogue:{topic:index===5?'feelings':'study',intro:[split(prompt)],words:[split(prompt),options[0],replies[index],options[1],replies[index]]}};
 })
}
export function contextFor(g,plan,i,lang){
 const p=g.profile,t=s=>text(s,lang),prev=j=>plan[j]?.choices[g.log[j]]?.[0][lang];
 if(g.carried&&i<=g.carried)return plan[i]?.title[lang]||'';
 if(i===0&&p.role==='prospective')return t('Your offer has arrived. Meet Maya at Old Gym to talk about your next step.|Surat penerimaanmu sudah tiba. Temui Maya di Old Gym untuk membahas langkah berikutnya.|Tu carta de admisión ha llegado. Habla con Maya en Old Gym sobre el siguiente paso.');
 if(i===0)return (p.status==='prospect'?(p.application==='community'?t('Your community work earned a place in the class.|Kamu diterima lewat cerita kontribusi sosialmu.|Tu propuesta comunitaria fue aceptada.'):t('Your project proposal was accepted.|Usulan proyekmu diterima.|Tu proyecto fue aceptado.')):p.status==='continuing'?t('Welcome back for the new term.|Selamat kembali di semester baru.|Bienvenido al nuevo semestre.'):t('Welcome to Vanderbilt!|Selamat datang di Vanderbilt!|¡Te damos la bienvenida a Vanderbilt!'))+' '+(p.program?esc(p.degree)+' · '+esc(p.program):esc(p.degree));
 if(i===1&&p.status!=='new')return t('Maya is waiting at Rand. Bring your class schedule.|Maya menunggu di Rand. Bawa jadwal kuliahmu.|Maya te espera en Rand. Trae tu horario.');
 if(i===1)return g.log[0]===0?t('Maya is saving you a seat.|Maya menyimpan satu kursi untukmu.|Maya te guarda un sitio.'):t('You found Rand using the campus map.|Kamu menemukan Rand lewat peta kampus.|Encontraste Rand en el mapa.');
 if(i===2)return esc(p.school)+(p.program?' · '+esc(p.program):'')+' · '+t('Confirm your course plan with a classmate.|Susun rencana kuliah bersama teman.|Prepara tu plan de estudios con un compañero.');
 if(i===3)return fundingGoal(p,lang)+' · '+t('Simulated shift|Giliran kerja simulasi|Turno simulado');
 if([4,6,8].includes(i)&&prev(2)&&!(g.carried>2))return t('Your project|Proyekmu|Tu proyecto')+' · '+prev(2)+(i>4&&prev(i-2)?' / '+prev(i-2):'');
 if(i===9)return esc(p.degree)+' · '+(prev(8)||esc(p.program||p.school));
 if(i===5)return t('Check your energy before your next class.|Periksa energimu sebelum kelas berikutnya.|Comprueba tu energía antes de clase.');
 if(i===7)return t('Take a break from your project and meet new friends.|Istirahat dari proyekmu dan berkenalan dengan teman baru.|Descansa de tu proyecto y haz nuevos amigos.');
 return plan[i].title[lang]
}
// Convert the old yearbook without replaying paid scenes, resetting cash or
// counting a diploma until the old ending was actually reached.
export function enroll(g,p){
 const previous=g.step,log=g.log.slice();
 if(previous||g.position){
  g.previousYear={log,step:previous,replies:g.replies?.slice()||[]};
  const indices=[0,1,3,2,5,7,9,10,13,15].filter(j=>j<previous);
  if(previous===3||previous===2&&Object.keys(g.applications||{}).some(k=>k.endsWith('-library')))indices.splice(2,0,null);
  g.step=indices.length;
  g.log=indices.map(j=>log[j]??0);
  g.replies=indices.map(j=>g.replies?.[j]??0);
  g.carried=g.step;
 }
 g.profile=p;
 if(!g.arrival?.track)g.arrival={track:p.track,steps:[],card:[]};
 delete g.profileDraft;
}
