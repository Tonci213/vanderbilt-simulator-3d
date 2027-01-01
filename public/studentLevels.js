import {graduateLifeMissions} from './graduateLife.js';
import {admissionFor,studyProgram,fieldForRole} from './studyPrograms.js';
import {fairMissions,arrivalMissions} from './firstSemester.js';
import {extraMissions} from './extraStudentMissions.js';
import {campaign,missionCount,journeyLength} from './academicPath.js';
import {backgroundOf} from './enrollment.js';
import {yearMilestone,yearLimits,yearActivitiesFor} from './studentYears.js';
import {everyday} from './everyday.js';

const t=s=>s.split('|');
const stages=[
 ['visit','Prospective · Campus visit|Prospective · Kunjungan kampus|Prospective · Visita al campus'],
 ['move','New Student · Undergrad|New Student · Undergrad|New Student · Undergrad'],
 ['undergrad','Undergrad · Campus life|Undergrad · Keseharian kuliah|Undergrad · Vida universitaria'],
 ['gradMove','New Student · Graduate|New Student · Graduate|New Student · Graduate'],
 ['master','Graduate · Capstone|Graduate · Proyek akhir|Graduate · Proyecto final'],
 ['phdMove','New Student · PhD|New Student · PhD|New Student · PhD'],
 ['phd','PhD · Dissertation|PhD · Disertasi|PhD · Tesis doctoral'],
 ['alumni','Alumni · Campus community|Alumni · Komunitas kampus|Alumni · Comunidad universitaria']
];
export const stageNames=Object.fromEntries(stages.map(([k,s])=>[k,t(s)]));
export const academicStage=k=>['undergrad','master','phd'].includes(k);
export const plannedMissionCount=(stage,profile)=>stage==='phd'||stage==='master'&&!['edd','jd','md'].includes(profile?.level)?15:10;
export const missionLimit=g=>g.legacyGraduateComplete?10:plannedMissionCount(savedStage(g),g.profile);
export function startStage(p){
 if(p.role==='prospective'||p.status==='prospect')return 'visit';
 if(p.entryStatus&&p.status==='continuing')return p.level==='undergrad'?'undergrad':p.level==='phd'?'phd':'master';
 if(p.level==='phd')return 'phdMove';
 return p.level==='undergrad'?'move':'gradMove'
}
export function savedStage(g){
 if(Object.hasOwn(stageNames,g.stage))return g.stage;
 if(!g.profile)return 'visit';
 if(!g.step&&!g.graduated&&g.mayaPlan==null)return startStage(g.profile);
 return g.profile.level==='phd'?'phd':g.profile.level==='undergrad'?'undergrad':'master'
}
export const finalYear=g=>!g.profile?.year||g.profile.year>=yearLimits[savedStage(g)];
function optionsFrom(stage,profile){
 const admission=stage==='visit'&&admissionFor(profile?.studyKey);
 return admission?[admission.stage]:nextStages(stage)
}
export function nextFor(g){
 if(levelNumber(g)>=journeyLength)return [];
 const stage=savedStage(g);
 return academicStage(stage)&&!finalYear(g)?[stage]:optionsFrom(stage,g.profile)
}
export function stageLabel(g,lang){
 const k=savedStage(g),y=g.profile?.year,admission=admissionFor(g.profile?.studyKey);
 if(admission?.stage===k)return 'New Student · '+admission.degree;
 if(k==='master'&&y&&admission?.professional)return admission.degree+' · '+['Year ','Tahun ','Año '][lang]+y;
 if(academicStage(k)&&y)return (k==='undergrad'?'Undergrad':k==='master'?'Master':'PhD')+' · '+['Year ','Tahun ','Año '][lang]+y;
 return stageNames[k][lang]
}
const successors={
 visit:['move','gradMove','phdMove'],move:['undergrad'],undergrad:['gradMove'],gradMove:['master'],
 master:['phdMove'],phdMove:['phd'],phd:['alumni'],alumni:['alumni']
};
export const nextStages=stage=>successors[stage]||[];
export const levelNumber=g=>Math.min(journeyLength,(g.completedLevels?.length||0)+1);

// Project the route using the selected field until the player chooses the next branch.
export function journeyOutline(g){
 let community=0;
 const rows=(g.completedLevels||[]).slice(0,journeyLength-1).map(r=>({stage:r.stage,profile:r.profile,count:r.titles?.length||r.log?.length||plannedMissionCount(r.stage,r.profile),community:r.stage==='alumni'?community++:0}));
 let stage=savedStage(g),profile={...g.profile};
 while(rows.length<journeyLength){
  rows.push({stage,profile,count:rows.length===(g.completedLevels?.length||0)?missionLimit(g):plannedMissionCount(stage,profile),community:stage==='alumni'?community++:0});
  if(academicStage(stage)&&profile.year&&profile.year<yearLimits[stage]){
   profile={...profile,year:profile.year+1};continue
  }
  stage=optionsFrom(stage,profile)[0];
  if(academicStage(stage))profile={...profile,year:1}
 }
 return rows
}
const communityThemes=[
 'Welcome new students|Sambut mahasiswa baru|Recibe a nuevos estudiantes','Campus mentoring|Dampingi mahasiswa|Mentoría en el campus',
 'Life after graduation|Kehidupan setelah wisuda|Vida después de graduarse','Learning together|Belajar bersama|Aprender juntos',
 'A campus reunion|Reuni kampus|Reencuentro en el campus','Peer support|Dukungan teman sebaya|Apoyo entre compañeros',
 'Community service|Pengabdian masyarakat|Servicio comunitario','Student partnerships|Kemitraan mahasiswa|Colaboración estudiantil',
 'Library days|Kegiatan perpustakaan|Días de biblioteca','The research community|Komunitas peneliti|Comunidad investigadora',
 'Teaching on campus|Mengajar di kampus|Enseñanza en el campus','Student organizations|Organisasi mahasiswa|Organizaciones estudiantiles',
 'Community projects|Proyek komunitas|Proyectos comunitarios','Return to the classroom|Kembali ke kelas|Regreso al aula',
 'Alumni connections|Jejaring alumni|Red de egresados','Your campus story|Kisah kampusmu|Tu historia universitaria',
 'Passing it on|Berbagi pengalaman|Compartir experiencias','A new generation|Generasi berikutnya|La próxima generación',
 'Campus memories|Kenangan kampus|Recuerdos del campus','The next chapter|Bab berikutnya|El siguiente capítulo'
].map(t);
export function journeyLabel(row,lang){
 return row.stage==='alumni'?communityThemes[(row.community||0)%communityThemes.length][lang]:stageLabel(row,lang)
}

const residences={
 hank:{name:t('Hank Ingram House|Hank Ingram House|Hank Ingram House'),place:'hank',pic:'dorm-hank-double.webp'},
 guestDouble:{name:t('Shared residence room (simulation)|Kamar asrama berdua (simulasi)|Habitación compartida (simulación)'),place:'rothschild',pic:'dorm-rothschild-double.webp'},
 guestSingle:{name:t('Single residence room (simulation)|Kamar asrama tunggal (simulasi)|Habitación individual (simulación)'),place:'ingram',pic:'dorm-ingram-single.webp'},
 murray:{name:t('Murray House|Murray House|Murray House'),place:'murray',pic:'dorm-hank-corner.webp'},
 shared:{name:t('Shared apartment|Apartemen bersama|Apartamento compartido'),place:'slc'},
 studio:{name:t('Studio apartment|Apartemen studio|Apartamento individual'),place:'library'}
};
export function housingOptions(stage,edition=true){
 if(edition&&['phdMove','gradMove'].includes(stage))return ['guestDouble','guestSingle'];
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
 const row=studentMissions[stage]?.[background==='domestic'?'citizen':background];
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
 ['admissions','Join the on-campus admissions tour|Ikuti tur penerimaan di kampus|Únete a la visita de admisiones','What would you like to see on your visit?|Apa yang ingin kamu lihat saat berkunjung?|¿Qué te gustaría ver?','Meet current students|Temui mahasiswa|Conocer estudiantes','Find my first classroom|Cari ruang kuliah|Buscar un aula','Let’s meet the residents at The Commons.|Yuk, temui penghuni asrama di The Commons.|Vamos a conocer a los residentes.'],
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
function housingMission(stage,edition){
 const keys=housingOptions(stage,edition),dorm=keys[0]==='hank';
 const m=scene(dorm?'commons':'slc',dorm?'Choose your dorm|Pilih asramamu|Elige tu residencia':'Choose graduate housing|Pilih hunian pascasarjana|Elige tu alojamiento',
  'Where would you like to live in the game?|Di mana kamu ingin tinggal dalam permainan ini?|¿Dónde quieres vivir en el juego?',
  ...keys.map(k=>residence(k).name.join('|')),'Your housing choice sets the next meeting point.|Pilihan tempat tinggalmu menentukan lokasi pertemuan berikutnya.|Tu alojamiento determina el próximo punto de encuentro.','housing',5);
 if(edition){
   const title=stage==='visit'?'Choose a dorm to tour|Pilih asrama untuk tur|Elige una residencia para visitar':'Choose your residence room|Pilih kamar asramamu|Elige tu habitación';
   m.title=t(title);m.cover=residence(keys[0]).pic||m.cover;m.conversationKey=stage==='visit'?'tour':'home'
  }
 return {...m,housingKeys:keys}
}
function housingVisit(stage,id,edition){
 const keys=housingOptions(stage,edition),selected=keys.includes(id)?residence(id):null;
 const place=selected?.place||(keys[0]==='hank'?'commons':'slc');
 if(edition){
  const tour=stage==='visit',home=selected||residence(keys[0]);
  const label=t(tour?'Tour the dorm room|Keliling kamar asrama|Visita la habitación':'Tidy your dorm room|Bereskan kamar asrama|Ordena tu habitación');
  const m=scene(home.place,label.map((s,i)=>s+' · '+home.name[i]).join('|'),
   tour?'What would you like to see first?|Mau lihat bagian mana dulu?|¿Qué quieres ver primero?':'Where should we start unpacking?|Kita mulai beres-beres dari mana?|¿Por dónde empezamos?',
   tour?'Look at the desk|Lihat meja belajar|Ver el escritorio':'Start with my desk|Mulai dari meja belajar|Empezar por el escritorio',
   tour?'Check the space under the bed|Lihat ruang di kolong ranjang|Ver el espacio bajo la cama':'Start with my bed|Mulai dari tempat tidur|Empezar por la cama',
   tour?'You know what to pack for move-in.|Kini kamu tahu barang apa yang perlu dibawa.|Ya sabes qué llevar.':'There is a clear path to the door and your desk is ready for class.|Jalan ke pintu sudah lega dan mejamu siap dipakai belajar.|La salida está despejada y el escritorio está listo.',tour?'dormTour':'tidy',5);
  m.dialogue.words[2]=t(tour?'Sure. Try sitting here and see if the light works for you.|Boleh. Coba duduk di sini, lihat apakah cahayanya cukup buatmu.|Claro. Siéntate y prueba la luz.':'I’ll hold the lamp while you put the books down.|Aku pegang lampunya, kamu taruh bukunya di meja, ya.|Sujeto la lámpara mientras colocas los libros.');
  m.dialogue.words[4]=t(tour?'Let me move my bag so you can see how deep it is.|Sebentar, aku geser tasku biar kamu bisa lihat sampai belakang.|Aparto mi bolso para que veas el espacio.':'Good idea. Pass me the blanket and we’ll clear the doorway next.|Boleh. Sini selimutnya, habis itu kita kosongkan jalan ke pintu.|Pásame la manta y después despejamos la puerta.');
  return {...m,roomKey:home.place+'-'+({murray:'corner',ingram:'single'}[home.place]||'double'),cover:home.pic||'dorm-hank-double.webp',conversationKey:tour?'tour':'tidy'}
 }
 const title=selected?selected.name.map((s,i)=>['Meet your host · ','Temui pendamping · ','Conoce a tu guía · '][i]+s).join('|'):
  'Visit your housing meeting point|Kunjungi titik temu hunianmu|Visita el punto de encuentro';
 return scene(place,title,'Your host has a floor plan. What do you want to check first?|Pendampingmu membawa denah. Apa yang mau kamu cek dulu?|Tu guía tiene un plano. ¿Qué revisarás primero?',
  'Plan the route to class|Rencanakan rute ke kelas|Trazar la ruta a clase','Check the move-in list|Cek daftar pindahan|Revisar la lista de mudanza','Your move-in notes are ready.|Catatan pindahanmu sudah siap.|Ya tienes tus notas de llegada.','plan',5)
}
function baseMissions(g){
 const k=savedStage(g);
 const updated=i=>i>=(g.editionFrom??(g.profile?.entryStatus?0:Infinity));
 if(academicStage(k)){
  const plan=campaign(g.profile),year=g.profile?.year;
  if(k==='undergrad'&&updated(7))plan[7]=housingVisit(k,g.home,true);
  const task=yearMilestone(k,year);
  if(task){
   const bg=backgroundOf(g.profile);
   const row=studentMissions[{undergrad:'move',master:'gradMove',phd:'phdMove'}[k]]?.[bg==='domestic'?'citizen':bg];
   if(row)plan[4]={...scene(...row,'We have a time and place to meet again.|Kita sudah sepakat kapan dan di mana akan bertemu lagi.|Ya tenemos hora y lugar para volver a vernos.'),background:bg};
   const [place,title,prompt,a,b]=task;
   plan[2]=scene(place,title,prompt,a,b,'Bring the plan to your next meeting.|Bawa rencana itu ke pertemuan berikutnya.|Lleva el plan a la próxima reunión.','yearGoal',2);
   if(!finalYear(g)){
    plan[8]=scene(place,'Review your progress with a peer|Tinjau perkembanganmu bersama teman|Revisa tu avance con un colega',
     'Your partner missed the last meeting. What will help them catch up?|Temanmu melewatkan pertemuan terakhir. Apa yang bisa membantunya mengejar?|Tu compañero faltó a la última reunión. ¿Cómo lo pondrás al día?',
     'Walk through an example together|Bahas satu contoh bersama|Revisar juntos un ejemplo','Compare notes and flag an open question|Bandingkan catatan dan tandai satu pertanyaan|Comparar notas y señalar una duda','Your classmate helped you revise the plan.|Temanmu membantu memperbaiki rencana itu.|Tu colega te ayudó a revisar el plan.','plan',3);
    plan[9]=scene('library','Plan your next year|Siapkan tahun kuliah berikutnya|Prepara el próximo año','You have one afternoon before the break. What will you take into next year?|Ada satu sore sebelum libur. Apa yang mau kamu siapkan untuk tahun depan?|Queda una tarde antes de las vacaciones. ¿Qué prepararás para el próximo año?','Write a note for my adviser|Tulis catatan untuk pembimbing|Escribir una nota para mi tutor','Save a portfolio of this year’s work|Simpan hasil kerjaku tahun ini|Guardar un portafolio','Next year is open.|Tahun berikutnya terbuka.|El próximo año está disponible.');
   }
  }
  // Different academic outputs within each year; shared meals, housing,
  // work, clubs and daily care remain familiar across degrees.
  const newFrom=g.difficultyFrom??0;
  if(g.profile?.level===k){
   const rows=yearActivitiesFor(k,year);
   for(const [j,slot] of [6,8].entries()){
    const row=rows[j];if(!row||slot<newFrom)continue;
    plan[slot]=scene(...row,'Your academic notes are ready for the next milestone.|Catatan akademikmu siap untuk tahap selanjutnya.|Tus apuntes están listos para el próximo hito.','academicReview',j?4:3);
   }
  }
  return plan
 }
 const housing=[housingMission(k,updated(1)),housingVisit(k,g.home,updated(2))];
 if(k==='visit')return [visits[0],...housing,visits[1],dailyMission('invite'),dailyMission('picnic'),visits[2],visits[3],statusMission(g,k,dailyMission('ask')),visits[4]];
 if(k==='alumni'){
  const index=(g.completedLevels||[]).filter(v=>v.stage==='alumni').length;
  const pool=everyday.filter(m=>backgroundOf(g.profile)==='international'||!['flight','advisor'].includes(m.id));
  const theme=communityThemes[index%communityThemes.length];
  const kickoff=scene(['slc','library','commons','alumni'][index%4],theme.map((v,i)=>['Plan: ','Rencanakan: ','Planifica: '][i]+v).join('|'),
   'Our alumni group has one afternoon to help. What should we do first?|Kelompok alumni punya satu sore untuk membantu. Kita mulai dari mana?|Nuestro grupo tiene una tarde para ayudar. ¿Por dónde empezamos?',
   'Meet the student organizers|Temui pengurus mahasiswa|Reunirnos con estudiantes','Review requests from students|Baca permintaan mahasiswa|Revisar propuestas estudiantiles','We agreed on a plan for the week.|Kami menyepakati rencana pekan ini.|Acordamos el plan de la semana.');
  return [kickoff,...Array.from({length:9},(_,i)=>dailyMission(pool[(index*3+i)%pool.length].id))]
 }
 const everydayIds={move:['invite','picnic','emptyPocket','deskPlan','coach'],gradMove:['ask','coach','lateDraft','teamPlan','quietPlan'],phdMove:['fastTalk','takeTurn','lateDraft','teamPlan','nightCall']}[k];
 const routines=everydayIds.map(dailyMission);
 routines[4]=statusMission(g,k,routines[4]);
 const [welcome,a,b]=starts[k],[site,title,actionA,actionB]=firstClass[k],[endSite,endTitle,endA,endB]=endings[k];
 return [scene('admissions',welcome,'Welcome to Vanderbilt. Where will you start?|Selamat datang di Vanderbilt. Mau mulai dari mana?|Te damos la bienvenida. ¿Por dónde empiezas?',a,b,'Your orientation contact is saved.|Kontak pendamping orientasi sudah tersimpan.|Has guardado el contacto de orientación.'),
  ...housing,scene(site,title,'What will help you feel ready?|Apa yang akan membantumu siap?|¿Qué te ayudará a prepararte?',actionA,actionB,'You have a plan for class.|Rencana kuliahmu sudah siap.|Ya tienes un plan de clase.','plan',2),
  ...routines,
  scene(endSite,endTitle,'What will you take into your next semester?|Apa yang ingin kamu siapkan untuk semester berikutnya?|¿Qué prepararás para el próximo semestre?',endA,endB,'Your next level is open.|Level berikutnya terbuka.|El siguiente nivel está disponible.','plan',4)]
}
function formerMissions(g){
 const stage=savedStage(g),base=baseMissions(g);
 const more=extraMissions(stage,base,backgroundOf(g.profile),scene,dailyMission,everyday.map(m=>m.id));
 if(stage==='visit'){
  const fairs=fairMissions(scene);
  if(g.legacyTen)return [...base,...fairs,more[0],more[2],more[9]];
  const route=[base[0],more[0],base[1],base[2],base[3],base[6],...fairs,more[2],base[7],more[5],base[8],more[8],more[9],base[9]];
  const prior=base.slice(0,g.legacyPrefix||0),used=new Set(prior.map(m=>m.title[0]));
  return [...prior,...route.filter(m=>!used.has(m.title[0]))].slice(0,20)
 }
 if(['move','gradMove','phdMove'].includes(stage)){
  const next=arrivalMissions(stage,g.profile,base,more,scene);
  if(!g.legacyTen&&!g.legacyPrefix)return next;
  const count=g.legacyTen?10:g.legacyPrefix,prior=base.slice(0,count),used=new Set(prior.map(m=>m.title[0]));
  return [...prior,...next.filter(m=>!used.has(m.title[0]))].slice(0,20)
 }
 return g.legacyTen?[...base,...more]:[...base.slice(0,-1),...more,base.at(-1)]
}
// Meeting points are playable campus locations, not department office addresses.
function programVisit(g,fallback){
 const entry=studyProgram(g.touredStudyKey||g.profile?.studyKey);
 if(!entry)return fallback;
 const program=entry.program, name=program.name;
 const school=program.schools.find(s=>s!=='Graduate School');
 const sites={'Blair School of Music':'blair','College of Connected Computing':'feather','School of Engineering':'feather',
  'Peabody College of Education and Human Development':'peabodyadmin','School of Medicine':'science',
  'School of Nursing':'science','Law School':'law','Divinity School':'divinity','Owen Graduate School of Management':'owen'};
 const site=sites[school]||(/chem|biolog|physics|math|neuro|science/i.test(name)?'stevenson':'buttrick');
 const m=scene(site,'Visit '+name+'|Kunjungan program '+name+'|Visita a '+name,
  'Welcome to our '+name+' tour stop. I brought a student project. Would you like to see how it started or hear what a typical week is like?|Selamat datang di tur '+name+'. Aku membawa proyek mahasiswa. Mau lihat bagaimana proyek ini dimulai atau dengar seperti apa kegiatan kami selama seminggu?|Bienvenido a nuestra visita de '+name+'. Traje un proyecto estudiantil. ¿Quieres ver cómo empezó o saber cómo es una semana de clases?',
  'Look through the project|Lihat proses pengerjaan proyek|Ver el proyecto','Ask about a typical week|Tanyakan kegiatan dalam seminggu|Preguntar por una semana típica',
  'I wrote down a question for the program team.|Aku mencatat pertanyaan untuk tim program.|Anoté una pregunta para el equipo del programa.','programVisit',2);
 return {...m,conversationKey:'program',studyKey:entry.key}
}
function shortMissions(g){
 const stage=savedStage(g),base=baseMissions(g);
 if(stage==='visit')return [base[0],programVisit(g,base[3]),base[1],base[2],base[6],base[4],base[5],base[7],base[8],base[9]];
 if(['move','gradMove','phdMove'].includes(stage)){
  const more=extraMissions(stage,base,backgroundOf(g.profile),scene,dailyMission,everyday.map(m=>m.id));
  const route=arrivalMissions(stage,g.profile,base,more,scene);
  return [route[0],route[1],route[2],route[3],route[4],route[8],route[10],route[12],route[17],route[19]]
 }
 if(missionLimit(g)===15)return [...base.slice(0,9),...graduateLifeMissions(stage,g.profile?.year||1,scene,g.profile),base[9]];
 return base
}
export function missionsFor(g){
 const fresh=shortMissions(g),limit=missionLimit(g),count=g.previousMissionRun?Math.min(g.previousMissionRun.log.length,missionCount):0;
 if(!count)return fresh;
 const old=formerMissions(g).slice(0,count),titles=new Set(old.map(m=>m.title[0]));
 const slots=limit-count;
 if(!slots)return old;
 const remain=fresh.filter(m=>!titles.has(m.title[0]));
 const tour=remain.find(m=>m.kind==='programVisit');
 const tail=remain.filter(m=>m!==tour);
 const room=slots-(tour?1:0);
 return [...old,...(tour?[tour]:[]),...(room>0?tail.slice(-room):[])]
}
export function migrateLevel(g,profileOverride){
 if(!g)return;
 if(g.missionEdition!=='10x20'&&g.step>0&&g.log?.length===g.step){
  if(g.missionEdition!==20)g.legacyPrefix=Math.min(g.step,10);
  g.previousMissionRun={log:[...g.log],replies:[...(g.replies||[])]};
  g.step=Math.min(g.step,missionCount);
  g.log=g.log.slice(0,g.step);g.replies=(g.replies||[]).slice(0,g.step);
  if(g.carried)g.carried=Math.min(g.carried,g.step);
  if(g.step===missionCount&&g.profile)g.graduated=academicStage(savedStage(g))&&finalYear(g)
 }
 g.missionEdition='10x20';
 if(!g.graduateMissionEdition){
  // A finished 10-mission graduate year, including a diploma already
  // awarded, is not reopened. A partially completed year continues to 15.
  g.legacyGraduateComplete=plannedMissionCount(savedStage(g),profileOverride||g.profile)===15&&g.step===10&&g.log?.length===10;
  g.graduateMissionEdition=1;
 }
}
const progressFields=['touredStudyKey','previousMissionRun','legacyPrefix','legacyTen','missionEdition','stage','step','log','replies','home','roomActivity','graduated','sawDiploma','lastBonus','completedLevels','mayaPlan','carried','editionFrom','statusMission','difficultyFrom','graduateMissionEdition','legacyGraduateComplete'];
export const trackKey=(stage,profile)=>stage+'-'+(academicStage(stage)?profile.year||1:0);
export function archiveTrack(g){
 const tracks=g.studentPaths??={};
 const snapshot=Object.fromEntries(progressFields.filter(k=>g[k]!==undefined).map(k=>[k,g[k]]));
 // Keep the old year's journal separate when the next level is appended.
 tracks[trackKey(savedStage(g),g.profile)]=structuredClone(snapshot)
}
export function switchTrack(g,next,profile){
 archiveTrack(g);
 const saved=g.studentPaths[trackKey(next,profile)];
 for(const field of progressFields)delete g[field];
 Object.assign(g,{stage:next,step:0,log:[],replies:[],completedLevels:[],editionFrom:0,statusMission:true,difficultyFrom:saved?.difficultyFrom??saved?.step??0,graduateMissionEdition:saved?undefined:1,legacyGraduateComplete:false},saved?structuredClone(saved):{});migrateLevel(g,profile)
}
export function advanceLevel(g,next){
 const stage=savedStage(g);
 if(!g.profile||g.step!==missionLimit(g)||g.log?.length!==missionLimit(g)||!nextFor(g).includes(next))return false;
 archiveTrack(g);
 (g.completedLevels??=[]).push({stage,log:[...g.log],home:g.home||null,profile:{...g.profile},titles:missionsFor(g).map(m=>m.title),...(g.previousMissionRun?{previousMissionRun:g.previousMissionRun}:{})});
 const role=next==='move'?'undergrad':next==='gradMove'?'graduate':next==='phdMove'?'phd':null;
 if(role){
  const level={undergrad:'undergrad',graduate:'master',phd:'phd'}[role];
  const admission=stage==='visit'&&admissionFor(g.profile.studyKey);
  const studyKey=admission?g.profile.studyKey:fieldForRole(g.profile.studyKey,role),field=studyProgram(studyKey);
  g.profile={...g.profile,studyKey,visa:g.profile.visa==='pending'?'initial':g.profile.visa,role,level,entryStatus:'new',year:1,status:'new',degree:admission?.degree||{undergrad:'Undergraduate',master:'Graduate',phd:'PhD'}[level],program:field?.program.name||'',school:field?.program.schools[0]||'Vanderbilt University'}
 }
 if(academicStage(next))g.profile={...g.profile,status:'continuing',entryStatus:g.profile.role,year:next===stage?(g.profile.year||1)+1:1};
 delete g.previousMissionRun;delete g.touredStudyKey;
 Object.assign(g,{legacyPrefix:0,legacyTen:false,missionEdition:'10x20',graduateMissionEdition:1,legacyGraduateComplete:false,editionFrom:0,difficultyFrom:0,roomActivity:null,stage:next,statusMission:true,step:0,log:[],replies:[],elapsed:0,carried:0,graduated:false,sawDiploma:false,lastBonus:null});
 delete g.mayaPlan;
 const prior=g.studentPaths[trackKey(next,g.profile)];
 if(prior&&next!=='alumni'){
  const history=g.completedLevels;
  const restored=structuredClone(prior);restored.difficultyFrom??=restored.step;migrateLevel(restored);Object.assign(g,restored,{completedLevels:history})
 }
 return true
}
