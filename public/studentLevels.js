import {campaign,missionCount} from './academicPath.js';
import {everyday} from './everyday.js';

const t=s=>s.split('|');
const stages=[
 ['visit','Prospective · Campus visit|Prospective · Kunjungan kampus|Prospective · Visita al campus'],
 ['move','New Student · Move-in|New Student · Pindah ke kampus|New Student · Llegada al campus'],
 ['undergrad','Undergrad · Campus life|Undergrad · Keseharian kuliah|Undergrad · Vida universitaria'],
 ['gradMove','Graduate · First semester|Graduate · Semester pertama|Graduate · Primer semestre'],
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
export const nextStage=k=>stages[Math.min(stages.findIndex(row=>row[0]===k)+1,stages.length-1)][0];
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
 if(k==='visit')return [visits[0],...housing,visits[1],dailyMission('invite'),dailyMission('picnic'),visits[2],visits[3],dailyMission('ask'),visits[4]];
 if(k==='alumni'){
  const pairs=['invite','picnic','flight','advisor','roommate','break','ask','coach','lateDraft','teamPlan','nightCall','quietPlan','emptyPocket','deskPlan','fastTalk','takeTurn'];
  const offset=2*(g.completedLevels||[]).filter(v=>v.stage==='alumni').length;
  return Array.from({length:missionCount},(_,i)=>dailyMission(pairs[(i+offset)%pairs.length]))
 }
 const [welcome,a,b]=starts[k],[site,title,actionA,actionB]=firstClass[k],[endSite,endTitle,endA,endB]=endings[k];
 return [scene('admissions',welcome,'Welcome to Vanderbilt. Where will you start?|Selamat datang di Vanderbilt. Mau mulai dari mana?|Te damos la bienvenida. ¿Por dónde empiezas?',a,b,'Meet your housing host next.|Selanjutnya, temui pendamping hunianmu.|Ahora conoce a tu guía de alojamiento.'),
  ...housing,scene(site,title,'What will help you feel ready?|Apa yang akan membantumu siap?|¿Qué te ayudará a prepararte?',actionA,actionB,'You have a plan for class.|Rencana kuliahmu sudah siap.|Ya tienes un plan de clase.','plan',2),
  ...({move:['invite','picnic','emptyPocket','deskPlan','coach'],gradMove:['ask','coach','lateDraft','teamPlan','quietPlan'],phdMove:['fastTalk','takeTurn','lateDraft','teamPlan','nightCall']}[k]).map(dailyMission),
  scene(endSite,endTitle,'What will you take into your next semester?|Apa yang ingin kamu siapkan untuk semester berikutnya?|¿Qué prepararás para el próximo semestre?',endA,endB,'Your next level is open.|Level berikutnya terbuka.|El siguiente nivel está disponible.','plan',4)]
}
export function advanceLevel(g){
 if(!g.profile||g.step!==missionCount)return false;
 const stage=savedStage(g),next=nextStage(stage);
 (g.completedLevels??=[]).push({stage,log:[...g.log],home:g.home||null,profile:{...g.profile}});
 const role=next==='move'?'undergrad':next==='gradMove'?'graduate':next==='phdMove'?'phd':null;
 if(role&&role!==g.profile.role){
  const level={undergrad:'undergrad',graduate:'master',phd:'phd'}[role];
  g.profile={...g.profile,role,level,status:'new',degree:{undergrad:'Undergraduate',master:'Graduate',phd:'PhD'}[level],program:'',school:'Vanderbilt University'}
 }
 Object.assign(g,{stage:next,step:0,log:[],replies:[],elapsed:0,carried:0,graduated:false,sawDiploma:false,lastBonus:null});
 delete g.mayaPlan;
 return true
}
