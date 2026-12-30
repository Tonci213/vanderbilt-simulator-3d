import {campaign,missionCount} from './academicPath.js';
import {backgroundOf} from './enrollment.js';
import {everyday} from './everyday.js';

const t=s=>s.split('|');
const stages=[
 ['visit','Prospective · Campus visit|Prospective · Kunjungan kampus|Prospective · Visita al campus'],
 ['move','New Student · Undergrad|New Student · Undergrad|New Student · Undergrad'],
 ['undergrad','Undergrad · Campus life|Undergrad · Keseharian kuliah|Undergrad · Vida universitaria'],
 ['gradMove','New Student · Graduate|New Student · Graduate|New Student · Graduate'],
 ['master','Graduate · Capstone|Graduate · Proyek akhir|Graduate · Proyecto final'],
 ['phdMove','PhD · Joining a lab|PhD · Bergabung dengan lab|PhD · Primeros días en el laboratorio'],
 ['phd','PhD · Dissertation|PhD · Disertasi|PhD · Tesis doctoral'],
 ['alumni','Alumni · Campus community|Alumni · Komunitas kampus|Alumni · Comunidad universitaria']
];
export const stageNames=Object.fromEntries(stages.map(([k,s])=>[k,t(s)]));
export const academicStage=k=>['undergrad','master','phd'].includes(k);
export function startStage(p){
 if(p.role==='prospective'||p.status==='prospect')return 'visit';
 if(p.level==='phd')return 'phdMove';
 return p.level==='undergrad'?'move':'gradMove'
}
export function savedStage(g){
 if(Object.hasOwn(stageNames,g.stage))return g.stage;
 if(!g.profile)return 'visit';
 if(!g.step&&!g.graduated&&g.mayaPlan==null)return startStage(g.profile);
 return g.profile.level==='phd'?'phd':g.profile.level==='undergrad'?'undergrad':'master'
}
const successors={
 visit:['move','gradMove'],move:['undergrad'],undergrad:['gradMove'],gradMove:['master'],
 master:['phdMove'],phdMove:['phd'],phd:['alumni'],alumni:['alumni']
};
export const nextStages=stage=>successors[stage]||[];
export const levelNumber=g=>(g.completedLevels?.length||0)+1;

const residences={
 hank:{name:t('Hank Ingram House|Hank Ingram House|Hank Ingram House'),place:'hank',pic:'dorm-hank-double.webp'},
 murray:{name:t('Murray House|Murray House|Murray House'),place:'commons',pic:'dorm-hank-corner.webp'},
 shared:{name:t('Shared apartment|Apartemen bersama|Apartamento compartido'),place:'slc'},
 studio:{name:t('Studio apartment|Apartemen studio|Apartamento individual'),place:'library'}
};
export function housingOptions(stage){
 return ['visit','move','undergrad'].includes(stage)?['hank','murray']:['shared','studio']
}
export function residence(id){return Object.hasOwn(residences,id)?residences[id]:null}

function scene(place,title,prompt,a,b,reply,kind='plan',variant=1){
 const question=t(prompt),answerA=t(a),answerB=t(b),response=t(reply);
 return {place,title:t(title),prompt:question,cover:place==='admissions'?'old-gym.webp':'student-life.webp',variant,kind,
  outcomes:response,choices:[answerA,answerB].map(label=>[label,[kind==='care'?12:0,3,4,0]]),
  dialogue:{topic:'study',intro:[question],words:[question,answerA,response,answerB,response]}}
}
// Each starting role has a different decision for its ninth mission. Keeping
// it in one slot preserves the ten-mission structure and the housing follow-up.
const studentMissions={
 visit:{
  international:['slc','Meet your international host|Temui pendamping internasional|Conoce a tu guía internacional','What would you like to learn before arriving?|Apa yang ingin kamu ketahui sebelum tiba?|¿Qué quieres saber antes de llegar?','Map the trip to campus|Petakan perjalanan ke kampus|Trazar el viaje al campus','Ask about move-in day|Tanya soal hari pindahan|Preguntar por la mudanza'],
  local:['admissions','Try your route to campus|Coba rute menuju kampus|Prueba tu ruta al campus','Which part of the trip will you check on this visit?|Bagian perjalanan mana yang ingin kamu cek saat berkunjung?|¿Qué parte del trayecto probarás?','Time the morning trip|Hitung waktu perjalanan pagi|Medir el trayecto de mañana','Find a backup route|Cari rute cadangan|Buscar una ruta alternativa'],
  citizen:['commons','Ask a student ambassador|Tanya duta mahasiswa|Habla con un embajador estudiantil','What would help you decide whether to enroll?|Apa yang membantumu memutuskan untuk kuliah di sini?|¿Qué te ayudará a decidir si te matriculas?','Compare a typical class day|Bandingkan jadwal kuliah harian|Comparar un día de clases','Ask about student clubs|Tanya soal organisasi kampus|Preguntar por asociaciones']
 },
 move:{
  international:['commons','Join the global welcome table|Gabung di meja penyambutan internasional|Únete a la mesa de bienvenida internacional','A classmate is visiting the dining hall for the first time. How will you spend lunch?|Teman sekelasmu baru pertama kali ke kantin. Apa rencanamu saat makan siang?|Una compañera visita el comedor por primera vez. ¿Qué haréis?','Share a meal from home|Ceritakan makanan dari rumah|Hablar de una comida de casa','Plan a campus walk together|Rencanakan jalan keliling bersama|Planear un paseo juntos'],
  local:['rand','Plan a commuter lunch|Atur makan siang dengan teman komuter|Planea una comida entre clases','You have an hour between classes. What works for your group?|Ada jeda satu jam di antara kelas. Apa rencana kelompokmu?|Tenéis una hora libre. ¿Qué le conviene al grupo?','Meet over packed lunches|Makan bekal bersama|Compartir comida de casa','Pick a stop near the next class|Pilih tempat dekat kelas berikutnya|Elegir un sitio cerca de clase'],
  citizen:['slc','Join a campus service day|Ikuti hari relawan kampus|Únete a una jornada de voluntariado','The student volunteers have two tables to staff. Which do you choose?|Tim relawan butuh bantuan di dua meja. Kamu pilih yang mana?|El equipo de voluntariado tiene dos mesas. ¿Cuál eliges?','Welcome new volunteers|Sambut relawan baru|Recibir al voluntariado','Sort book donations|Pilah buku donasi|Clasificar libros donados']
 },
 gradMove:{
  international:['peabodylib','Find a seminar practice partner|Cari teman latihan seminar|Busca pareja para ensayar el seminario','Which part of your seminar would you like to rehearse with your cohort?|Bagian seminar mana yang ingin kamu latih bersama teman seangkatan?|¿Qué parte del seminario quieres ensayar?','Practice the opening explanation|Latih penjelasan pembuka|Ensayar la introducción','Take questions from a peer|Coba jawab pertanyaan teman|Responder preguntas de un compañero'],
  local:['wyatt','Plan a local field visit|Rencanakan kunjungan lapangan|Planea una visita de campo','A local partner can meet your cohort. How will you prepare?|Mitra setempat bersedia menemui kelompokmu. Apa persiapanmu?|Una organización local recibirá al grupo. ¿Cómo os prepararéis?','Plan the visit schedule|Susun jadwal kunjungan|Organizar el horario','Prepare observation notes|Siapkan catatan observasi|Preparar notas de observación'],
  citizen:['slc','Meet a practicum partner|Temui mitra praktik lapangan|Conoce a un socio de prácticas','A community partner asks about your project. What will you bring?|Mitra komunitas ingin tahu tentang proyekmu. Apa yang akan kamu bawa?|Un socio comunitario quiere conocer tu proyecto. ¿Qué llevarás?','Bring an example activity|Bawa contoh kegiatan|Llevar una actividad','Ask which problem matters most|Tanyakan masalah yang paling penting|Preguntar por la mayor necesidad']
 },
 phdMove:{
  international:['stevenson','Connect two research groups|Hubungkan dua kelompok riset|Conecta dos grupos de investigación','Collaborators work in different time zones. How should both labs share results?|Rekan risetmu bekerja di zona waktu berbeda. Bagaimana kedua lab bisa bertukar hasil?|Los equipos trabajan en husos distintos. ¿Cómo compartirán resultados?','Rotate meeting times|Gilir waktu pertemuan|Alternar horarios','Share annotated lab notes|Bagikan catatan lab beranotasi|Compartir notas comentadas'],
  local:['wyatt','Plan a community research meeting|Rencanakan pertemuan riset komunitas|Planea una reunión de investigación local','Local participants want to hear about your study. How will you include their questions?|Warga setempat ingin mendengar tentang studimu. Bagaimana kamu menampung pertanyaan mereka?|Vecinos quieren conocer tu estudio. ¿Cómo recogerás sus preguntas?','Run a listening session|Adakan sesi dengar pendapat|Organizar una sesión de escucha','Invite written questions|Undang pertanyaan tertulis|Invitar preguntas escritas'],
  citizen:['library','Share research at the library|Bagikan riset di perpustakaan|Comparte tu investigación en la biblioteca','How will you explain a research result at a public workshop?|Bagaimana kamu menjelaskan hasil riset dalam lokakarya publik?|¿Cómo explicarás un resultado en un taller público?','Build a hands-on demonstration|Buat peragaan langsung|Preparar una demostración','Tell the story behind one graph|Ceritakan makna satu grafik|Explicar la historia de un gráfico']
 }
};
function statusMission(g,stage,fallback){
 const background=backgroundOf(g.profile);
 const row=studentMissions[stage]?.[background];
 if(!g.statusMission||!Array.isArray(row))return fallback;
 const result={visit:'You have a question to take to admissions.|Kamu punya bahan untuk bertemu tim penerimaan.|Ya tienes algo que comentar con admisiones.',
  move:'You made a connection for your first semester.|Kamu punya kenalan baru untuk semester pertama.|Has hecho un contacto para tu primer semestre.',
  gradMove:'Bring that plan to your next project meeting.|Bawa rencana itu ke pertemuan proyek berikutnya.|Lleva ese plan a la próxima reunión del proyecto.',
  phdMove:'Add that decision to your research plan.|Tambahkan keputusan itu ke rencana risetmu.|Añade esa decisión a tu plan de investigación.'};
 return {...scene(...row,result[stage],'plan',5),background}
}
function dailyMission(id){
 const q=everyday.find(row=>row.id===id);
 return {p:q.p,variant:q.variant,title:q.title,cover:'student-life.webp',kind:['invite','picnic','emptyPocket'].includes(id)?'lunch':['coach','quietPlan'].includes(id)?'care':'daily',prompt:q.goal,dialogue:q.dialogue,
  choices:q.actions.map(label=>[label,q.effect.map((n,i)=>i===3?0:n)]),outcomes:q.goal,resultNotes:q.notes}
}
const visits=[
 ['admissions','Start your campus visit|Mulai kunjungan kampus|Empieza tu visita','What would you like to see on your visit?|Apa yang ingin kamu lihat saat berkunjung?|¿Qué te gustaría ver?','Meet current students|Temui mahasiswa|Conocer estudiantes','Find my first classroom|Cari ruang kuliah|Buscar un aula','Let’s meet the residents at The Commons.|Yuk, temui penghuni asrama di The Commons.|Vamos a conocer a los residentes.'],
 ['library','Try a study spot|Coba tempat belajar|Prueba un lugar de estudio','Which seat suits your study habits?|Tempat seperti apa yang cocok buatmu?|¿Dónde estudias mejor?','Try the quiet desks|Coba meja tenang|Probar las mesas tranquilas','Try a group table|Coba meja kelompok|Probar una mesa de grupo','You have a study spot to return to.|Sekarang kamu punya tempat belajar pilihan.|Ya tienes un lugar para volver a estudiar.'],
 ['peabodylib','Sit in on a class|Ikuti kelas percobaan|Asiste a una clase','How will you take part in the sample lesson?|Bagaimana kamu mau ikut kelas percobaan?|¿Cómo participarás en la clase?','Ask the instructor a question|Bertanya ke pengajar|Preguntar al docente','Work with a student partner|Kerjakan tugas berpasangan|Trabajar en pareja','Keep your class notes for orientation.|Simpan catatan kelas untuk orientasi.|Guarda tus apuntes para la orientación.'],
 ['slc','Compare student clubs|Kenali organisasi mahasiswa|Conoce las asociaciones','Which group would you like to meet again?|Kelompok mana yang ingin kamu temui lagi?|¿Qué grupo quieres volver a ver?','Visit the arts table|Datangi meja seni|Visitar la mesa de arte','Meet student volunteers|Temui relawan kampus|Conocer al voluntariado','You saved a club contact.|Kontak organisasi sudah kamu simpan.|Has guardado un contacto.'],
 ['admissions','Accept your place|Konfirmasi tempat kuliahmu|Confirma tu plaza','Your offer is here. How will you get ready for move-in?|Surat penerimaan tiba. Apa persiapan pertamamu?|Ya llegó tu admisión. ¿Cómo prepararás la mudanza?','Make a packing list|Susun daftar barang|Hacer una lista de equipaje','Arrange the trip|Atur perjalanan|Organizar el viaje','Your first week as a new student is next.|Berikutnya, minggu pertamamu sebagai mahasiswa baru.|Te espera tu primera semana como estudiante.']
].map(row=>scene(...row));
const starts={
 move:['Start as a new undergrad|Mulai sebagai mahasiswa S1 baru|Empieza el primer año','Find my orientation group|Cari kelompok orientasi|Buscar mi grupo','Meet my peer mentor|Temui mentor mahasiswa|Conocer a mi mentor'],
 gradMove:['Start graduate orientation|Ikuti orientasi pascasarjana|Inicia la orientación de posgrado','Meet my cohort|Temui teman seangkatan|Conocer a mi grupo','Find my program adviser|Cari pembimbing program|Buscar a mi tutor'],
 phdMove:['Meet your doctoral cohort|Temui angkatan PhD-mu|Conoce a tu grupo doctoral','Meet the lab team|Temui tim lab|Conocer al equipo','Set up adviser office hours|Atur waktu dengan pembimbing|Agendar una tutoría']
};
const firstClass={
 move:['buttrick','Find your first class|Cari kelas pertamamu|Encuentra tu primera clase','Try the walk before class|Coba rute sebelum kuliah|Probar el camino','Meet a classmate at the door|Temui teman di pintu kelas|Esperar a un compañero'],
 gradMove:['wyatt','Plan your first seminar|Siapkan seminar pertama|Prepara tu primer seminario','Bring a fieldwork question|Bawa pertanyaan praktik|Preparar una pregunta','Compare reading notes|Bandingkan catatan bacaan|Comparar lecturas'],
 phdMove:['stevenson','Plan your first lab meeting|Siapkan pertemuan lab pertama|Prepara la primera reunión del laboratorio','Bring a research question|Bawa pertanyaan riset|Llevar una pregunta','Review the lab notebook|Pelajari catatan lab|Revisar el cuaderno']
};
const endings={
 move:['commons','Finish orientation|Tuntaskan orientasi|Completa la orientación','Build next week’s timetable|Susun jadwal minggu depan|Preparar mi horario','Arrange a study group|Bentuk kelompok belajar|Formar un grupo'],
 gradMove:['wyatt','Choose a capstone direction|Pilih arah proyek akhir|Elige tu proyecto final','Meet a project partner|Temui mitra proyek|Visitar a un socio','Draft a proposal|Tulis usulan proyek|Escribir una propuesta'],
 phdMove:['stevenson','Agree on a research plan|Sepakati rencana riset|Acuerda un plan de investigación','Plan a pilot study|Rancang studi awal|Diseñar un piloto','Schedule a proposal review|Jadwalkan ulasan proposal|Agendar una revisión']
};
function housingMission(stage){
 const keys=housingOptions(stage),dorm=keys[0]==='hank';
 const m=scene(dorm?'commons':'slc',dorm?'Choose your dorm|Pilih asramamu|Elige tu residencia':'Choose graduate housing|Pilih hunian pascasarjana|Elige tu alojamiento',
  'Where would you like to live in the game?|Di mana kamu ingin tinggal dalam permainan ini?|¿Dónde quieres vivir en el juego?',
  ...keys.map(k=>residence(k).name.join('|')),'Your housing choice sets the next meeting point.|Pilihan tempat tinggalmu menentukan lokasi pertemuan berikutnya.|Tu alojamiento determina el próximo punto de encuentro.','housing',5);
 return {...m,housingKeys:keys}
}
function housingVisit(stage,id){
 const keys=housingOptions(stage),selected=keys.includes(id)?residence(id):null;
 const place=selected?.place||(keys[0]==='hank'?'commons':'slc');
 const title=selected?selected.name.map((s,i)=>['Meet your host · ','Temui pendamping · ','Conoce a tu guía · '][i]+s).join('|'):
  'Visit your housing meeting point|Kunjungi titik temu hunianmu|Visita el punto de encuentro';
 return scene(place,title,'Your host has a floor plan. What do you want to check first?|Pendampingmu membawa denah. Apa yang mau kamu cek dulu?|Tu guía tiene un plano. ¿Qué revisarás primero?',
  'Plan the route to class|Rencanakan rute ke kelas|Trazar la ruta a clase','Check the move-in list|Cek daftar pindahan|Revisar la lista de mudanza','Your move-in notes are ready.|Catatan pindahanmu sudah siap.|Ya tienes tus notas de llegada.','plan',5)
}
export function missionsFor(g){
 const k=savedStage(g);
 if(academicStage(k))return campaign(g.profile);
 const housing=[housingMission(k),housingVisit(k,g.home)];
 if(k==='visit')return [visits[0],...housing,visits[1],dailyMission('invite'),dailyMission('picnic'),visits[2],visits[3],statusMission(g,k,dailyMission('ask')),visits[4]];
 if(k==='alumni'){
  const pairs=['invite','picnic','flight','advisor','roommate','break','ask','coach','lateDraft','teamPlan','nightCall','quietPlan','emptyPocket','deskPlan','fastTalk','takeTurn'];
  const offset=2*(g.completedLevels||[]).filter(v=>v.stage==='alumni').length;
  return Array.from({length:missionCount},(_,i)=>dailyMission(pairs[(i+offset)%pairs.length]))
 }
 const everydayIds={move:['invite','picnic','emptyPocket','deskPlan','coach'],gradMove:['ask','coach','lateDraft','teamPlan','quietPlan'],phdMove:['fastTalk','takeTurn','lateDraft','teamPlan','nightCall']}[k];
 const routines=everydayIds.map(dailyMission);
 routines[4]=statusMission(g,k,routines[4]);
 const [welcome,a,b]=starts[k],[site,title,actionA,actionB]=firstClass[k],[endSite,endTitle,endA,endB]=endings[k];
 return [scene('admissions',welcome,'Welcome to Vanderbilt. Where will you start?|Selamat datang di Vanderbilt. Mau mulai dari mana?|Te damos la bienvenida. ¿Por dónde empiezas?',a,b,'Meet your housing host next.|Selanjutnya, temui pendamping hunianmu.|Ahora conoce a tu guía de alojamiento.'),
  ...housing,scene(site,title,'What will help you feel ready?|Apa yang akan membantumu siap?|¿Qué te ayudará a prepararte?',actionA,actionB,'You have a plan for class.|Rencana kuliahmu sudah siap.|Ya tienes un plan de clase.','plan',2),
  ...routines,
  scene(endSite,endTitle,'What will you take into your next semester?|Apa yang ingin kamu siapkan untuk semester berikutnya?|¿Qué prepararás para el próximo semestre?',endA,endB,'Your next level is open.|Level berikutnya terbuka.|El siguiente nivel está disponible.','plan',4)]
}
export function advanceLevel(g,next){
 const stage=savedStage(g);
 if(!g.profile||g.step!==missionCount||g.log?.length!==missionCount||!nextStages(stage).includes(next))return false;
 (g.completedLevels??=[]).push({stage,log:[...g.log],home:g.home||null,profile:{...g.profile}});
 const role=next==='move'?'undergrad':next==='gradMove'?'graduate':next==='phdMove'?'phd':null;
 if(role&&role!==g.profile.role){
  const level={undergrad:'undergrad',graduate:'master',phd:'phd'}[role];
  g.profile={...g.profile,role,level,status:'new',degree:{undergrad:'Undergraduate',master:'Graduate',phd:'PhD'}[level],program:'',school:'Vanderbilt University'}
 }
 Object.assign(g,{stage:next,statusMission:true,step:0,log:[],replies:[],elapsed:0,carried:0,graduated:false,sawDiploma:false,lastBonus:null});
 delete g.mayaPlan;
 return true
}
