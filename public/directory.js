import {places} from './geography.js';
import {icon} from './icons.js';

// Local guide. Only the explicit university link leaves the game.
// A mission is a peer meeting and is not the service's office address.
const groups=[
 ['All','Semua','Todo'],
 ['Wellbeing','Kesehatan','Bienestar'],
 ['Study','Kuliah','Estudios'],
 ['Daily life','Sehari-hari','Vida diaria'],
 ['Community','Komunitas','Comunidad'],
 ['Career & growth','Karier & minat','Desarrollo'],
 ['Buildings','Gedung','Edificios']
];
const site='https://www.vanderbilt.edu/';
const care='student-care-network/';
const campus={
 meal:'Rand',exam:'Central Library',breath:'Center for Student Wellbeing',draft:'Curb Center',
 career:'Student Life Center',move:'Rec Center',alum:'Alumni Hall',bridge:'Peabody Bridge'
};
const list=[];
function service(group,glyph,title,path,mission,keywords,prompt,en,id,es){
 const url=path.startsWith('https://')?path:site+path;
 list.push({group,glyph,title,url,mission,keywords,prompt:prompt.split('|'),explanation:[en,id,es]});
}
service(1,'heart','Center for Student Wellbeing',care+'center-for-student-wellbeing/','breath','stres stress ansiedad cemas tidur ujian coaching overwhelmed burn out burnout mental health',
 'I feel overwhelmed|Tugasku menumpuk dan aku mulai stres|Me siento desbordado',
 'A coach can help you plan study time and build routines. Bring your deadline list and ask how to make room for breaks.',
 'Pendamping bisa membantumu mengatur waktu belajar dan istirahat. Bawa daftar tenggatmu, lalu pilih satu tugas untuk dikerjakan dulu.',
 'Con un coach puedes organizar el estudio y el descanso. Lleva tus fechas de entrega para elegir por dónde empezar.');
service(1,'chat','Student Care Coordination',care+'student-care-coordination/',null,'takut curhat sendiri bingung stres counseling lost help bantuan',
 'I’m unsure who to ask|Aku bingung harus cerita ke siapa|No sé a quién pedir ayuda',
 'A coordinator listens and helps you find campus or Nashville services. You can start by describing how the week has been.',
 'Ceritakan apa yang terasa berat minggu ini. Koordinator akan membantumu mencari layanan kampus atau di Nashville dan mengatur rujukan jika diperlukan.',
 'Cuenta cómo te ha ido esta semana. Un coordinador puede orientarte entre los servicios del campus y de Nashville y ayudarte con derivaciones.');
service(1,'heart','Counseling and Psychiatric Services (CAPS)',care+'schedule-an-appointment/therapy-and-psychiatry/',null,'stres stress mental health sedih anxiety konseling psikolog konselor terapi emosi cemas',
 'I want to speak to a counselor|Aku ingin bicara dengan konselor|Quiero hablar con un profesional',
 'CAPS offers counseling and psychiatric care. Check the first-visit steps on the university page. Share only what feels comfortable when practicing with a friend.',
 'CAPS menyediakan konseling dan layanan psikiatri. Lihat prosedur kunjungan pertama di laman resmi. Saat berlatih dengan teman, cukup ceritakan hal yang nyaman kamu bagikan.',
 'CAPS ofrece atención psicológica y psiquiátrica. Consulta los pasos para tu primera visita. Si practicas con alguien, comparte solo lo que desees.');
service(1,'heart','Zerfoss Student Health Center',care+'schedule-an-appointment/physical-health/',null,'flu demam sakit clinic kesehatan sick doctor dokter gejala',
 'I’m feeling sick|Badanku kurang enak|No me encuentro bien',
 'Student Health provides primary care for eligible students. Check how to make an appointment and note when your symptoms started.',
 'Klinik ini melayani kebutuhan kesehatan dasar mahasiswa yang memenuhi syarat. Catat sejak kapan kamu merasa sakit dan cek cara membuat janji.',
 'La clínica ofrece atención primaria a estudiantes que cumplen los requisitos. Anota cuándo empezaron los síntomas y consulta cómo pedir cita.');
service(2,'book','Tutoring Services','tutoring/about/','exam','tes exam ujian matematika math science kalkulus kelas sains tutor kuis',
 'I’m stuck on a practice problem|Aku belum paham soal latihan|No consigo resolver un ejercicio',
 'Tutors work through selected STEM subjects with you. Check the subjects offered and bring one problem with your attempt.',
 'Tutor mendampingi belajar untuk sejumlah mata kuliah sains, teknologi, teknik, dan matematika. Cek mata kuliah yang tersedia. Bawa satu soal beserta jawaban yang sudah kamu coba.',
 'Hay tutorías para ciertas materias de ciencias, tecnología, ingeniería y matemáticas. Revisa las asignaturas y lleva un problema que hayas intentado resolver.');
service(2,'clock','Faculty office hours','tutoring/additional-campus-resources/','exam','tes ujian exam kuis dosen nilai professor jam konsultasi',
 'I didn’t understand the feedback|Aku belum paham komentar dosen|No entendí los comentarios del profesor',
 'Office hours are a time to ask your instructor about class. Check the syllabus for the time and place. Bring the graded work and one specific question.',
 'Office hours adalah waktu konsultasi dengan dosen. Cek jadwal dan tempatnya di silabus. Bawa tugas yang sudah dinilai dan satu pertanyaan spesifik.',
 'La tutoría es un momento para preguntar al docente. Busca el horario y el lugar en el programa. Lleva tu trabajo corregido y una pregunta concreta.');
service(2,'book','Writing Studio','writing/about/appointments/','draft','menulis tulisan draf esai paper essay skripsi tesis revisi',
 'My argument is hard to follow|Alur esai masih membingungkan|Mi argumento no queda claro',
 'A writing consultant can discuss your ideas, structure or draft. Bring the prompt and point to the paragraph you most want to improve.',
 'Konsultan bisa mendiskusikan ide, susunan tulisan, atau drafmu. Bawa instruksi tugas dan tunjukkan paragraf yang paling ingin kamu perbaiki.',
 'Puedes revisar tus ideas, la estructura o el borrador con un consultor. Lleva la consigna y señala el párrafo que más te gustaría mejorar.');
service(2,'book','Jean and Alexander Heard Libraries','https://www.library.vanderbilt.edu/subject-specialists/','exam','perpustakaan jurnal tugas referensi riset skripsi research paper sumber pustaka library',
 'I need sources for a paper|Aku perlu referensi untuk makalah|Necesito fuentes para un trabajo',
 'A subject librarian can suggest databases and search terms. Find your subject and share the research question and keywords you have tried.',
 'Pustakawan sesuai bidang studimu bisa menyarankan basis data dan kata kunci. Coba sampaikan pertanyaan riset dan kata kunci yang sudah kamu pakai.',
 'Un bibliotecario de tu área puede sugerirte bases de datos y términos de búsqueda. Comparte tu pregunta de investigación y las palabras que ya probaste.');
service(2,'cap','Student Access','student-access/students/',null,'disabilitas ujian exam disability accessible akomodasi aksesibilitas kebutuhan khusus',
 'I need accommodations|Aku butuh penyesuaian belajar atau ujian|Necesito adaptaciones',
 'Student Access handles disability-related accommodation requests. Review registration and documentation steps in the Commodore Access Portal.',
 'Student Access menangani permohonan akomodasi terkait disabilitas. Cek cara mendaftar dan persyaratan dokumen di Commodore Access Portal.',
 'Student Access tramita las solicitudes de adaptaciones por discapacidad. Revisa cómo registrarte y qué documentos presentar en el Commodore Access Portal.');
service(3,'cup','Campus Dining','dining/where-to-dine/on-campus-dining/','meal','lapar makan makanan hungry food eat lunch dinner snack sarapan menu kantin hambre',
 'I need a meal|Aku lapar|Tengo hambre',
 'Look up dining halls and check current hours before you go. In the game you can meet a friend at Rand and eat together.',
 'Cari tempat makan dan cek jam bukanya sebelum berangkat. Di gim, kamu bisa menemui teman di Rand untuk makan bersama.',
 'Busca un comedor y revisa su horario antes de salir. En el juego puedes quedar con alguien en Rand para comer.');
service(3,'wallet','Student Critical Support Fund',care+'financial-assistance-programs/',null,'uang biaya keuangan financial dana butuh bantuan makan hardship darurat makanan lapar',
 'Unexpected costs are affecting school|Pengeluaran mendadak mengganggu kuliah|Un gasto imprevisto afecta mis estudios',
 'Students facing serious financial hardship can review assistance programs and eligibility. Write down the expense and how it affects your studies before applying.',
 'Ada program bantuan untuk kesulitan keuangan serius yang mengganggu studi. Cek syaratnya, lalu catat jenis biaya dan dampaknya pada kuliah sebelum mengajukan permohonan.',
 'Si un problema económico grave afecta tus estudios, revisa los programas y requisitos. Antes de solicitar ayuda, describe el gasto y su impacto.');
service(3,'map','Campus Map','transportation-parking/maps/campus-building-map/','bridge','tersesat jembatan lokasi peta gedung arah jalan tujuan hilang bingung lost map directions',
 'I can’t find my building|Aku tersesat di kampus|No encuentro mi edificio',
 'Use the campus map to locate buildings and review accessible paths. Heading to Peabody from main campus? Look for the bridge across 21st Avenue South near Edgehill.',
 'Peta resmi menampilkan gedung dan pilihan jalur aksesibel. Kalau menuju Peabody dari kampus utama, cari jembatan di atas 21st Avenue South dekat Edgehill Avenue.',
 'Consulta los edificios y las rutas accesibles del mapa oficial. Desde el campus principal hacia Peabody, busca el puente sobre 21st Avenue South junto a Edgehill.');
service(3,'home','Student Affairs · Housing','student-affairs/housing/',null,'asrama tempat tinggal kamar teman sekamar dorm housing',
 'I have a dorm question|Aku mau bertanya soal asrama|Tengo una duda sobre mi residencia',
 'Housing is a starting point for questions about living on campus. Find your residence or the housing contact and explain what you need help with.',
 'Hubungi Housing untuk pertanyaan seputar tempat tinggal di kampus. Cari nama asramamu dan sampaikan bagian yang perlu dibantu.',
 'Housing te orienta sobre la vida en las residencias. Busca tu edificio o el contacto de alojamiento y explica qué necesitas.');
service(3,'route','VandyRide','https://studenthandbook.vanderbilt.edu/transportation-parking',null,'transport bus malam pulang shuttle kendaraan',
 'I’m heading home at night|Aku pulang malam|Vuelvo de noche',
 'VandyRide is a nighttime campus shuttle. Check current service hours and the route before leaving, especially during breaks.',
 'VandyRide adalah layanan antar-jemput kampus pada malam hari. Cek rute dan jam layanannya sebelum berangkat, terutama saat liburan.',
 'VandyRide es un transporte nocturno del campus. Consulta las rutas y horarios antes de salir, sobre todo en vacaciones.');

service(4,'friends','Student Involvement · SOLS','student-affairs/student-organizations-leadership-and-service/student-involvement/',null,'sepi kesepian teman klub organisasi sendiri komunitas friends lonely',
 'I want to make friends|Aku ingin punya teman baru|Quiero conocer gente',
 'Student Involvement can help you find organizations that match your interests. Name two things you enjoy and ask about a group that welcomes new members.',
 'Tim ini membantumu mencari organisasi sesuai minat. Ceritakan dua hal yang kamu sukai dan tanyakan klub mana yang sedang menerima anggota.',
 'El equipo te conecta con organizaciones afines a tus intereses. Comenta dos cosas que te gustan y pregunta qué grupo recibe a nuevos miembros.');
service(4,'globe','International Student & Scholar Services (ISSS)','isss/',null,'mahasiswa internasional international visa student visa imigrasi paspor kerja dokumen J1 F1',
 'I’m an international student|Aku mahasiswa internasional|Soy estudiante internacional',
 'Ask ISSS about international student documents, immigration questions and work authorization. For a planned job, prepare the proposed dates and role for your adviser.',
 'Tanyakan dokumen mahasiswa internasional, keimigrasian, dan izin kerja kepada ISSS. Kalau mendapat tawaran kerja, siapkan tanggal dan rincian posisi untuk dibahas dengan penasihat.',
 'Consulta a ISSS sobre documentos, inmigración y permisos de trabajo. Si tienes una oferta, prepara las fechas y la descripción del puesto para tu asesor.');
service(4,'friends','ISSS · Student Organizations & Events','isss/vu-orgs-activities/',null,'sepi homesick kangen rumah rindu keluarga teman baru organisasi kegiatan acara sendiri',
 'I’m new in Nashville|Aku baru pindah ke Nashville|Acabo de llegar a Nashville',
 'The ISSS guide points to student organizations and events. Pick one activity and ask the organizer if it’s fine to come alone.',
 'Panduan ISSS memuat kegiatan dan organisasi mahasiswa. Pilih satu acara yang menarik lalu tanyakan ke panitia apakah kamu bisa datang sendiri.',
 'La guía de ISSS reúne actividades y organizaciones. Elige un evento y pregunta a quien lo organiza si puedes ir sin acompañante.');
service(4,'walk','David Williams II Recreation and Wellness Center','recreationandwellnesscenter/','move','olahraga gym renang basket gerak lelah capek senam rekreasi stres olahraga rec',
 'I need to get moving|Aku butuh olahraga sebentar|Me apetece hacer ejercicio',
 'The Rec Center offers space for fitness and recreation. Check the schedule and pick something that fits your energy today.',
 'Rec Center menyediakan fasilitas olahraga dan rekreasi. Cek jadwalnya, lalu pilih kegiatan yang sesuai dengan energimu hari ini.',
 'El Rec Center ofrece espacios de ejercicio y recreación. Consulta el horario y elige algo acorde a tu energía de hoy.');
service(5,'portfolio','Career Center · Peer Career Advisers','career/drop-ins/','career','CV kerja karier karir magang internship resume lamaran career job',
 'I’m applying for an internship|Aku mau melamar magang|Quiero solicitar prácticas',
 'Peer career advisers offer feedback on résumés and cover letters. Bring the role description and a draft, then ask what you could make more specific.',
 'Penasihat karier sebaya bisa memberi masukan untuk CV dan surat lamaran. Bawa deskripsi posisi dan drafmu. Tanyakan bagian mana yang perlu dibuat lebih spesifik.',
 'Los asesores estudiantiles comentan tu currículum y carta de presentación. Lleva la descripción del puesto y un borrador para preguntar qué concretar.');
service(5,'cap','Graduate School · Prospective Students','https://gradschool.vanderbilt.edu/admissions/prospective-students/','alum','PhD master S2 S3 beasiswa pascasarjana daftar graduate program studi lanjut',
 'I’m considering graduate school|Aku ingin lanjut kuliah|Me interesa un posgrado',
 'Explore graduate programs and admissions resources. Pick two programs and compare research interests and application requirements on their own pages.',
 'Cari informasi program pascasarjana dan proses pendaftaran. Pilih dua program, lalu bandingkan bidang riset serta syarat pendaftaran di laman masing-masing.',
 'Explora programas de posgrado y recursos de admisión. Elige dos programas y compara áreas de investigación y requisitos en sus páginas.');
service(5,'spark','Curb Center for Art, Enterprise & Public Policy','curbcenter/programs/','draft','kreatif desain seni art design writing cerita karya media',
 'I want to try a creative project|Aku punya ide proyek kreatif|Tengo un proyecto creativo',
 'Explore the Curb Center’s arts programs and creative inquiry opportunities. Draft a short description of what you hope to make and who it’s for.',
 'Cek program seni dan eksplorasi kreatif Curb Center. Tulis singkat karya apa yang ingin kamu buat dan untuk siapa.',
 'Explora los programas artísticos y de investigación creativa del Curb Center. Escribe qué quieres crear y para quién.');
service(5,'globe','English Language Center','elc/courses/',null,'bahasa inggris english language menulis speaking presentasi international graduate',
 'I want to practice academic English|Aku mau berlatih bahasa Inggris akademik|Quiero practicar inglés académico',
 'The ELC offers English language courses. Check which ones are open to you and pick a specific goal, like explaining your research in class.',
 'ELC menawarkan kelas bahasa Inggris. Cek pilihan yang tersedia untukmu dan tentukan sasaran, misalnya menjelaskan riset di depan kelas.',
 'El ELC ofrece cursos de inglés. Revisa cuáles puedes tomar y fija una meta concreta, como explicar tu investigación en clase.');

const clean=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const officeCount=list.length;
for(const p of places){
 const r=p.record;
 list.push({group:6,place:p,glyph:'pin',title:clean(r.address),url:clean(r.url),
   keywords:p.name+' '+r.address,prompt:[0,1,2].map(()=>clean(r.name)),explanation:r.short.map((v,i)=>clean(v+' '+r.more[i]))});
}
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const words=list.map(d=>normalize([d.title,d.keywords,...d.prompt,...d.explanation,...groups[d.group],campus[d.mission]].join(' ')));
export function openDirectory({show,close,lang,tr,back,visit,mark}){
 const i=lang();
 let active=0;
 const title=tr('Who can help?','Siapa yang bisa membantu?','¿Quién puede ayudarme?');
 const label=tr('Search situations, offices or buildings','Cari masalah, layanan, atau gedung','Busca problemas, servicios o edificios');
 const example=tr('Try “exam”, “stress” or “dining”','Coba “ujian”, “stres”, atau “lapar”','Prueba con “examen”, “estrés” o “hambre”');
 show('<section class="od"><header><div class="eyebrow">Vanderbilt University</div><h3>'+title+'</h3>'+
  '<label class="odQuery">'+icon('book')+'<input type="search" id="odQuery" autocomplete="off" aria-label="'+label+'" placeholder="'+example+'"></label>'+
  '<div class="odTabs" role="group" aria-label="'+tr('Topic','Topik','Tema')+'">'+groups.map((x,k)=>'<button data-od="'+k+'" type="button" aria-pressed="'+(k===0)+'">'+x[i]+'</button>').join('')+'</div></header>'+
  '<div class="odList"></div><footer><span role="status"></span><button type="button" id="odBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button></footer></section>','officePanel');
 const root=document.querySelector('#inside .od');
 const select=s=>root.querySelector(s);
 const input=select('#odQuery'),body=select('.odList'),buttons=root.querySelectorAll('[data-od]');
 select('#odBack').onclick=()=>typeof back==='function'?back():close();
 const linked=typeof visit==='function';
 function render(){
  const search=normalize(input.value).split(' ').filter(Boolean);
  const results=list.filter((d,k)=>(!active||active===d.group)&&search.every(q=>words[k].includes(q)));
  const summary=(!active&&!search.length)?officeCount+' '+tr('resources','layanan','recursos')+' · '+places.length+' '+tr('buildings','gedung','edificios'):results.length+' '+tr('matches','hasil','resultados');
  select('footer span').textContent=summary;
  body.innerHTML=(results.length?results.map((d,k)=>{
   const ready=linked&&d.mission;
   const activity=d.place&&mark?'<div class="odVisit"><button data-building="'+d.place.i+'">'+icon('route')+tr('Walk here','Ikuti jalur ke sini','Caminar hasta aquí')+'</button></div>':ready?'<div class="odVisit"><button data-friend="'+d.mission+'">'+icon('friends')+tr('Meet a friend','Temui teman','Ver a un amigo')+' · '+campus[d.mission]+'</button>'+
    '<small>'+tr('In-game meeting point only. Check the official page for the office location.','Ini titik temu di gim. Untuk alamat layanan, cek laman resmi.','Punto de encuentro del juego. Consulta la dirección real en la web oficial.')+'</small></div>':'';
   return '<details '+(k===0?'open':'')+' name="universityOffice"><summary><i>'+icon(d.glyph)+'</i><span><b>'+d.prompt[i]+'</b><small>'+d.title+'</small></span>'+icon('upsmall')+'</summary>'+
    '<div class="odDetail"><p>'+d.explanation[i]+'</p><a href="'+d.url+'" target="_blank" rel="noopener noreferrer">'+tr('Official page','Laman resmi','Web oficial')+icon('out')+'</a>'+activity+'</div></details>'
  }).join(''):'<div class="odNo"><p>'+tr('No match. Try another word or see all resources.','Belum ketemu. Coba kata lain atau buka semua layanan.','Sin resultados. Prueba otra palabra o consulta todos los recursos.')+'</p><button id="odReset">'+groups[0][i]+'</button></div>');
  body.scrollTop=0;
  for(const b of body.querySelectorAll('[data-building]'))b.onclick=()=>mark(places[Number(b.dataset.building)]);
  for(const b of body.querySelectorAll('[data-friend]'))b.onclick=()=>visit(b.dataset.friend);
  for(const entry of body.querySelectorAll('details'))entry.addEventListener('toggle',()=>{
   if(!entry.open||!entry.isConnected)return;
   const box=entry.getBoundingClientRect(),view=body.getBoundingClientRect();
   if(box.top<view.top||box.bottom>view.bottom)body.scrollTop+=box.top-view.top;
  });
  if(!results.length)select('#odReset').onclick=()=>{input.value='';change(0);input.focus()};
 }
 function change(k){
  active=k;
  for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.od===k));
  render()
 }
 for(const b of buttons)b.onclick=()=>change(+b.dataset.od);
 input.oninput=render;
 render()
}
