import {workCost,afterWork,recover} from './energy.js';
import {cash} from './savedWallet.js';
import {clubs as clubNames} from './clubs.js';
import {icon} from './icons.js';
import {time,label,seasons,localClimate} from './climate.js';
import {badge} from './conversation.js';
import {classmateLook} from './looks.js';
import {names} from './crowd.js';
import {mountDorm} from './dorm.js';
import {courses,playCourse} from './courses.js';
import {workWeek,finishWork} from './workWeek.js';
import {jobs as roles,dutyShift} from './campusJobs.js';
import {sources,tracks} from './intlSteps.js';
import {playShift} from './shifts.js';

const $=k=>document.getElementById(k);
const milestones=g=>g.profile?[0,3,5,7]:[0,4,8,12];
export const campusStart=()=>({track:null,grades:[null,null,null,null],upgrades:[],ledger:[],shifts:[],bonds:{},comfort:66,food:1,job:null,club:null,clubMeet:false,clubChoices:[],outings:[],studyBreaks:[],quests:[]});
export function average(g){
 const a=g.grades.filter(n=>n!=null);return a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2):'–'
}
export function record(g,amount,title){
 if(!amount)return;
 g.ledger.unshift({amount,title,season:seasons.indexOf(localClimate().season)});
 g.ledger.length=Math.min(45,g.ledger.length)
}
export function connect(g,p,amount=1){g.bonds[p.name]=Math.min(5,(g.bonds[p.name]||0)+amount)}
export function createPhone({s,arrival,state,tr,lang,show,close,fx,clock,refresh,agenda,go,afterShift,afterClass,missionName,settings,support,callPolice,onGraduate,select}){
 const say=a=>a[lang()],choose=()=>state(),season=()=>milestones(choose()).filter(n=>choose().step>=n).length-1;
 const office=k=>roles[k].office;
 const cost=k=>roles[k].pay;
 const mood=()=>choose().comfort<44?tr('Needs a break','Butuh jeda','Necesita una pausa'):choose().comfort<65?tr('Settling in','Mulai nyaman','Adaptándose'):tr('Feeling good','Bersemangat','Con ánimo');
 const styles=[['agenda','#ffbd52'],['cap','#71d7db'],['portfolio','#f49474'],['friends','#c0a2f0'],['home','#f8ca8b'],['cup','#7dddb0'],['wallet','#a7c2f6'],['heart','#f8a6b0'],['shirt','#8dd4ee']];
 const titles=()=>[tr('My day','Agenda','Agenda'),tr('Classes','Kuliah','Clases'),tr('Jobs','Kerja','Trabajo'),tr('Friends','Teman','Amistad'),tr('My room','Kamar','Mi cuarto'),tr('Break','Jeda','Pausa'),tr('Wallet','Dompet','Cartera'),tr('Support','Bantuan','Apoyo'),tr('Avatar','Avatar','Avatar')];
 const getNames=()=>clubNames.map(say);
 function shell(i,html){
  const c=clock(),g=choose();
  show('<div class="phoneTop"><button id="phoneHome">'+icon(i<0?'phone':'left')+(i<0?time(c.hour)+' · '+label(c.season,lang()):tr('Phone','Ponsel','Móvil'))+'</button><strong>'+icon('wallet')+'$'+g.values[3]+'</strong></div>'+
    '<div class="phoneBody">'+(i>=0?'<h3>'+titles()[i]+'</h3>':'')+html+'</div>','phonePanel');
  $('phoneHome').onclick=i<0?close:open;
 }
 function row(id,text,extra,sign,disabled=false){
  return '<button class="phoneRow" id="'+id+'" '+(disabled?'disabled':'')+'><span><b>'+text+'</b><small>'+extra+'</small></span><strong>'+sign+'</strong></button>'
 }
 const note=msg=>msg?'<p class="phoneNote" role="status">'+msg+'</p>':'';
 function applyEffect(delta,m,minutes=10,reason=''){
  const g=choose();
  if(g.values[3]+(delta[3]||0)<0||g.values[0]+delta[0]<0)return false;
  g.values=g.values.map((v,i)=>i===3?cash(v+(delta[i]||0)):Math.max(0,Math.min(100,v+(delta[i]||0))));
  g.comfort=Math.min(100,Math.max(0,g.comfort+m));g.elapsed+=minutes*5;
  if(delta[3])record(g,delta[3],reason);
  refresh();fx('bell');return true;
 }
 function open(){
  if(arrival?.needsCard())return arrival.followup(close,open);
  const g=choose(),i=season();
  const level=1+Math.floor((g.step+g.shifts.length+g.grades.filter(x=>x!=null).length)/4);
  const task=missionName?.(),resume=arrival?.unfinished();
  const noteText=task||(g.job?office(g.job)+' · '+tr('Shift booked','Ada giliran kerja','Turno reservado'):g.clubMeet?getNames()[g.club]+' · '+tr('Meet your club','Temui teman klub','Encuentro del club'):g.values[0]<30?tr('Time for a break. Check your bag for a snack.','Waktunya jeda. Cek camilan di tasmu.','Hora de descansar. Revisa tu mochila.'):g.grades[i]==null?tr('A course project is ready.','Ada proyek kuliah yang bisa kamu kerjakan.','Ya puedes hacer el proyecto.'):tr('Class done. See who’s around.','Tugas beres. Coba temui temanmu.','Tarea lista. Saluda a tus amistades.'));
  shell(-1,'<div class="myCard">'+badge(s.avatar)+'<div><b>'+(s.avatar.name||tr('New student','Mahasiswa','Estudiante'))+'</b><small>'+tr('Level','Level','Nivel')+' '+level+' · '+mood()+'</small></div><span>'+icon('energy')+g.values[0]+'</span></div>'+
   '<button class="phoneInbox" id="phoneInbox">'+icon(g.job?'portfolio':g.clubMeet?'friends':g.values[0]<30?'cup':'book')+noteText+'</button>'+
   (resume?row('resumeApp',tr('Continue application','Lanjutkan lamaran','Continuar solicitud'),office(resume),'›'):'')+
   (callPolice?row('callPolice','VUPD',tr('Simulated phone call','Telepon simulasi','Llamada simulada'),icon('phone')):'')+
   '<div class="appTiles">'+titles().map((a,j)=>'<button data-app="'+j+'"><i style="--tile:'+styles[j][1]+'">'+icon(styles[j][0])+'</i>'+a+'</button>').join('')+'</div>'+
   '<button class="coopSwitch" id="coopSwitch" aria-pressed="'+!!s.coop+'">'+icon('gamepad')+tr('Local co-op','Main berdua','Dos jugadores')+'<strong>'+(s.coop?tr('On','Aktif','Sí'):tr('Off','Nonaktif','No'))+'</strong></button>'+
   (s.coop?'<small class="phoneCaption">'+tr('Arrows for you. Your study partner uses W A S D to move and F to cheer you on nearby. Share one keyboard.','Kamu pakai panah. Temanmu pakai W A S D untuk bergerak dan F untuk menyemangati dari dekat. Gunakan satu papan ketik.','Usa las flechas. La otra persona usa W A S D y pulsa F para animarte de cerca. Compartan un teclado.')+'</small>':''));
  if(callPolice)$('callPolice').onclick=callPolice;
  const apps=[agenda,classes,jobs,friends,room,rest,wallet,()=>support.open(null,open),()=>settings(open)];
  document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>apps[b.dataset.app]());
  $('phoneInbox').onclick=()=>task?agenda():apps[g.job?2:g.clubMeet?0:g.values[0]<30?5:g.grades[i]==null?1:3]();
  if(resume)$('resumeApp').onclick=jobs;
  $('coopSwitch').onclick=()=>{s.coop=!s.coop;s.partner=null;open()}
 }
 function classes(){
  const g=choose(),i=season(),pick=g.track===null;
  const term=j=>tr('Project ','Proyek ','Proyecto ')+(j+1);

  const optional=tr('Optional projects open at the start and after missions 3, 5 and 7. They do not delay graduation.','Proyek pilihan terbuka saat mulai dan setelah misi 3, 5, dan 7. Kamu bisa lulus tanpa mengerjakannya.','Hay proyectos opcionales al inicio y después de las misiones 3, 5 y 7. No son necesarios para graduarte.');
  shell(1,pick?'<p>'+(g.profile?optional:tr('Choose a track for this story. Complete four projects as the story unfolds.','Pilih bidang yang kamu minati. Setiap empat kegiatan utama, satu proyek baru terbuka.','Elige un itinerario. Se abre un proyecto cada cuatro actividades.'))+'</p>'+courses.map((a,j)=>row('track'+j,say(a),tr('Four projects','Empat proyek','Cuatro proyectos'),icon('book'))).join(''):
    '<div class="courseStat"><b>'+say(courses[g.track])+'</b><strong>'+tr('Game GPA','IPK gim','Media')+' '+average(g)+'</strong></div>'+
    g.grades.map((v,j)=>row('course'+j,term(j),v===null?(j>i?(g.profile?tr('After mission ','Setelah misi ','Después de la misión '):tr('After activity ','Setelah kegiatan ','Después de la actividad '))+milestones(g)[j]:tr('Take assignment','Kerjakan tugas','Hacer tarea')):tr('Completed','Selesai','Completada'),v===null?icon(j>i?'clock':'play'):v.toFixed(1)+' / 4',j>i||v!==null)).join('')+
    '<button class="neutral wide" id="examTrip">'+icon('book')+tr('Practice quiz with Eli','Latihan kuis bersama Eli','Practicar con Eli')+'</button><small class="phoneCaption">'+(g.profile?optional+' ':'')+tr('Fictional course and grades. Older assignments remain available.','Mata kuliah dan IPK ini fiktif. Tugas yang terlewat masih bisa dikerjakan.','Curso y notas ficticias. Puedes completar tareas anteriores.')+'</small>'+
    '<button class="littleLink" id="askCoach">'+tr('Need study help?','Butuh bantuan belajar?','¿Necesitas apoyo académico?')+'</button>');
  if(pick)courses.forEach((a,j)=>$('track'+j).onclick=()=>{g.track=j;refresh();classes()});
  else{
   $('examTrip').onclick=()=>select('exam');
   $('askCoach').onclick=()=>support.open('study',classes);
   g.grades.forEach((v,j)=>$('course'+j).onclick=()=>{
    if(j>i||g.grades[j]!=null)return;
    playCourse({track:g.track,season:j,tr,show,back:classes,done:grade=>{
     if(g.grades[j]!=null||!Number.isFinite(grade))return;
     g.grades[j]=Math.max(0,Math.min(4,grade));
     applyEffect([0,Math.round(grade*2)+(g.upgrades.includes('laptop')?3:0),0,0],3,15);
     if(!g.profile&&g.step===16&&g.grades.every(n=>n!==null))return onGraduate();
     afterClass(term(j)+' · '+g.grades[j]+' / 4',Math.round(grade*2)+(g.upgrades.includes('laptop')?3:0))
    }})
   });
  }
 }
 function jobs(){
  if(arrival?.needsCard())return arrival.followup(close,jobs);
  const g=choose(),i=clock().dateKey;
  const pool=Object.keys(roles).filter(k=>k!=='bookstore'||s.bookstoreShift);
  const retry=arrival?.unfinished();
  if(retry&&pool.includes(retry))pool.unshift(...pool.splice(pool.indexOf(retry),1));
  const intl=arrival?.track(),fws=arrival?.kind()==='fws',week=workWeek(g,i);
  const limit=week.full?tr('Extra shifts are full for this week.','Giliran tambahan minggu ini penuh.','No quedan turnos extra esta semana.'):'';
  const hours=intl?'<div class="weekMeter"><b>'+tr('Teaching week','Pekan kuliah','Semana lectiva')+' · '+week.count/2+' / 19 h</b><progress value="'+week.count+'" max="38"></progress><small>'+tr('30 min per shift. Reserved for story','30 menit tiap giliran. Cadangan cerita','30 min por turno. Reserva para la historia')+' · '+week.reserved/2+' h. '+limit+'</small></div>':'';
  const id=k=>k==='bookstore'?'store-'+i:i+k;
  const status=k=>arrival?.approved(k)?tr('Book','Ambil','Reservar'):arrival?.progress(k)?tr('Resume','Lanjut','Seguir'):tr('Apply','Lamar','Solicitar');
  shell(2,'<p class="jobsIntro">'+tr('Practice listings and game credits only. Apply, interview, then follow the gold path to work. One extra shift per site per day.','Lowongan latihan dan upah dalam gim. Lamar, ikuti wawancara, lalu ikuti jalur emas. Satu giliran tambahan tiap lokasi per hari.','Vacantes y créditos ficticios. Solicita, haz la entrevista y sigue la ruta dorada. Un turno extra por lugar al día.')+'</p>'+
   '<div class="jobTypes">'+(intl?'<b>'+tracks[intl]+' · IE</b>':g.job?'<b>'+arrival?.kind().toUpperCase()+'</b>':'<button id="useIE" aria-pressed="'+!fws+'">IE</button><button id="useFWS" aria-pressed="'+!!fws+'">FWS</button>')+
   '<a href="'+sources.jobs+'" target="_blank" rel="noopener noreferrer">HireADore ↗</a></div>'+
   '<small class="phoneCaption">'+(intl?tr('Institutional Employment only. Confirm eligibility and permission before each job.','Hanya Institutional Employment. Pastikan kelayakan serta izin untuk tiap pekerjaan.','Solo empleo institucional. Confirma elegibilidad y autorización antes de cada empleo.'):fws?tr('Practice with a Federal Work-Study award. Check the real posting and your award before applying.','Latihan dengan alokasi Federal Work-Study. Cek dana dan syarat posisi asli sebelum melamar.','Práctica con ayuda Federal Work-Study. Confirma fondos y vacante antes de solicitar.'):tr('Institutional Employment · no FWS award in this exercise.','Institutional Employment · latihan tanpa bantuan FWS.','Empleo institucional · práctica sin ayuda FWS.'))+'</small>'+
   hours+
   (g.profile?'<div class="courseStat"><b>'+tr('Next shift','Giliran berikut','Próximo turno')+'</b><strong>−'+workCost(g)+' '+tr('energy','energi','energía')+'</strong></div>'+
    (g.values[0]<workCost(g)?'<button class="neutral wide" id="restFirst">'+tr('Take a break first','Istirahat dulu','Descansa primero')+'</button>':''):'')+
   (g.job?'<div class="courseStat"><b>'+office(g.job)+'</b><strong>+$'+cost(g.job)+'</strong></div><button class="primary wide" id="toJob">'+icon('walk')+tr('Follow the path to work','Ikuti jalur ke tempat kerja','Seguir el camino al trabajo')+'</button><button id="unbook" class="littleLink">'+tr('Cancel shift','Batalkan giliran','Cancelar turno')+'</button>':
   pool.map((k,j)=>{const done=g.shifts.includes(id(k));return row('accept'+j,office(k),say(roles[k].title)+' · '+(done?tr('Completed','Selesai','Completado'):status(k)),done?icon('check'):'+$'+cost(k),done||week.full)}).join(''))+
   '<small class="phoneCaption"><a href="'+sources.work+'" target="_blank" rel="noopener noreferrer">Vanderbilt Student Employment ↗</a></small>');
  if(g.profile&&g.values[0]<workCost(g))$('restFirst').onclick=()=>rest();
  if(!intl&&!g.job)for(const [id,kind] of [['useFWS','fws'],['useIE','ie']])$(id).onclick=()=>{if(g.job||g.funding===kind)return;g.funding=kind;refresh();jobs()};
  if(g.job){
   $('toJob').onclick=()=>arrival&&!arrival.ready(g.job)?arrival.apply(g.job,go,jobs):go();
   $('unbook').onclick=()=>{g.job=null;refresh();jobs()}
  }else pool.forEach((k,j)=>$('accept'+j).onclick=()=>{
   const book=()=>{if(!g.job&&!g.shifts.includes(id(k))&&(!arrival||arrival.ready(k))){g.job=k;g.errand=null;refresh()}jobs()};
   if(week.full||g.shifts.includes(id(k)))return jobs();
   if(arrival)return arrival.apply(k,book,jobs);
   book()
  })
 }
 function shift(){
  const g=choose(),place=g.job,id=clock().dateKey+place;
  if(!place||workWeek(g,clock().dateKey).full||g.shifts.includes(id))return jobs();
  if(arrival&&!arrival.ready(place))return arrival.apply(place,shift,jobs);
  if(place==='bookstore')return s.bookstoreShift();
  const fatigue=workCost(g);
  if(g.values[0]<fatigue)return rest(tr('Energy needed for this shift','Energi yang diperlukan untuk bekerja','Energía necesaria para este turno')+' · '+fatigue);
  const play=place==='library'||place==='rec'?playShift:dutyShift;
  play({place,show,tr,back:jobs,done:()=>{
   if(g.job!==place||g.shifts.includes(id)||g.values[0]<fatigue||arrival&&!arrival.ready(place))return;
   finishWork(g,clock().dateKey);g.shifts.push(id);g.job=null;
   afterWork(g);
   applyEffect([-fatigue,3,5,cost(place)],g.profile?0:2,30,office(place));
   arrival?.worked();afterShift(office(place),cost(place),fatigue);
  }});
 }
 function wallet(){
  const g=choose();
  shell(6,'<div class="payment"><b>$'+g.values[3].toFixed(2)+'</b><span>'+tr('Available in game','Saldo dalam gim','Saldo del juego')+'</span></div>'+
    g.ledger.slice(0,14).map(r=>'<div class="bill"><span>'+label(seasons[r.season],lang())+' · '+(Array.isArray(r.title)?say(r.title):r.title)+'</span><b>'+(r.amount>0?'+':'−')+'$'+Math.abs(r.amount)+'</b></div>').join('')+
    '<div class="bill"><span>'+tr('Keep this balance on this browser, even in a new year.','Saldo tersimpan di browser ini, termasuk saat mulai tahun baru.','Tu saldo se guarda en este navegador incluso al comenzar otro año.')+'</span></div><button id="workWallet" class="primary wide">'+tr('Find a shift','Cari giliran kerja','Buscar turno')+'</button>');
  if(s.walletOpen){
   $('workWallet').insertAdjacentHTML('beforebegin','<button id="supplyWallet" class="neutral wide">'+icon('wallet')+tr('Shop, borrow or travel','Belanja, pinjam, dan berkendara','Comprar, pedir o viajar')+'</button>');
   $('supplyWallet').onclick=s.walletOpen
  }
  $('workWallet').onclick=jobs
 }
 function room(msg=''){
  const g=choose(),items=[
    ['lamp',9,['Desk lamp','Lampu meja','Lámpara'],tr('+2 learning per study session','Belajar +2 per sesi','+2 al estudiar')],
    ['plant',7,['Potted fern','Tanaman pakis','Helecho'],tr('+4 comfort on breaks','Kenyamanan +4 saat jeda','+4 al descansar')],
    ['chair',18,['Desk chair','Kursi belajar','Silla'],tr('Study for 3 less energy','Hemat 3 energi per sesi','Estudiar cuesta 3 menos')],
    ['laptop',32,['Laptop','Laptop','Portátil'],tr('+3 learning per assignment','Belajar +3 per tugas','+3 por tarea')]];
  shell(4,'<div id="room3D"></div>'+note(msg)+items.map(([key,price,title,desc])=>row(key,say(title),desc,g.upgrades.includes(key)?icon('check'):'$'+price,g.upgrades.includes(key)||g.values[3]<price)).join('')+'<button id="studyDesk" class="primary wide">'+tr('Study at my desk','Belajar di meja','Estudiar en el escritorio')+'</button><button class="littleLink" id="toWork">'+tr('Earn more with a shift','Tambah saldo dengan bekerja','Ganar dinero trabajando')+'</button>');
  mountDorm($('room3D'),g.upgrades,clock());
  for(const [key,price,title] of items)$(key).onclick=()=>{
   refresh();
   if(g.upgrades.includes(key)||g.values[3]<price)return;
   g.upgrades.push(key);applyEffect([0,0,0,-price],3,0,title);room(say(title)+' · −$'+price)
  };
  $('studyDesk').onclick=()=>{
   const needs=g.upgrades.includes('chair')?5:8,point=g.upgrades.includes('lamp')?7:5;
   if(g.studyBreaks.includes(g.step))return classes();
   if(g.values[0]<needs)return rest();
   g.studyBreaks.push(g.step);applyEffect([-needs,point,0,0],-2,15);room(tr('Notes reviewed','Catatan selesai dipelajari','Repaso listo')+' · +'+point+' '+tr('learning','belajar','estudio'))
  };
  if(g.studyBreaks.includes(g.step))$('studyDesk').textContent=tr('Open classes','Lihat tugas','Ver tareas');
  $('toWork').onclick=jobs
 }
 function rest(msg=''){
  const g=choose(),bonus=g.upgrades.includes('plant')?4:0;
  const energy=tr('Energy','Energi','Energía'),food=tr('Fullness','Kenyang','Saciedad'),comfort=tr('Mood','Suasana hati','Ánimo');
  const earn=n=>Math.min(n,100-g.values[0]);
  const canEat=()=>g.food>0&&(g.values[0]<100||g.meal<100);
  const freeMeal=()=>g.profile&&g.values[3]<4&&!g.food&&g.meal<60;
  const canRest=()=>g.values[0]<100||g.comfort<100||!!g.workStreak;
  const nextShift=tr('Next shift','Giliran berikut','Próximo turno')+' · −'+workCost(g)+' '+energy.toLowerCase();
  const tip=tr('Back-to-back shifts take more energy. Rest to reset the extra cost. Hunger or stress also drains energy while you play.','Kerja berturut-turut lebih melelahkan. Istirahat untuk menghapus beban tambahan. Lapar atau stres juga menguras energi selama bermain.','Los turnos seguidos cuestan más energía. Descansa para eliminar el recargo. El hambre o el estrés también reducen la energía al jugar.');
  const boost=(label,points,fullness,mood,minutes)=>{
   const before=[g.values[0],g.meal,g.comfort];
   recover(g);
   g.meal=Math.min(100,g.meal+fullness);
   applyEffect([points,0,0,0],mood,minutes);
   const result=[g.values[0],g.meal,g.comfort].map((n,i)=>n>before[i]?[energy,food,comfort][i]+' +'+(n-before[i]):'').filter(Boolean);
   rest([label,...result].join(' · '))
  };
  shell(5,'<div class="myCard">'+badge(s.avatar)+'<div><b>'+mood()+'</b><small>'+energy+' '+g.values[0]+' / 100</small></div></div>'+note(msg)+
    '<div class="courseStat"><b>'+food+' '+g.meal+'%</b><strong>'+comfort+' '+g.comfort+'%</strong></div>'+
    (g.profile?'<p class="phoneCaption"><b>'+nextShift+'</b><br>'+tip+'</p>':'')+
    (freeMeal()?row('mealShare',tr('Share lunch with a friend','Makan bersama teman','Compartir el almuerzo'),tr('Free in this story · 15 min','Gratis dalam cerita · 15 menit','Gratis en la historia · 15 min'),'+'+earn(16)+' '+icon('energy')):'')+
    row('restBench',tr('Sit under a tree','Duduk di bawah pohon','Sentarse bajo un árbol'),tr('10 min · Free','10 menit · Gratis','10 min · Gratis'),'+'+earn(12)+' '+icon('energy'),!canRest())+
    row('eatNow',tr('Have a snack','Makan camilan','Comer algo'),tr('In your bag','Di dalam tas','En la mochila')+' · '+g.food,'+'+earn(22)+' '+icon('energy'),!canEat())+
    row('buyNow',tr('Pack a snack','Beli camilan','Comprar merienda'),tr('Save for later','Simpan untuk nanti','Para luego'),'$4',g.food>=4||g.values[3]<4)+
    row('feedTrip',tr('Meet Maya for food','Makan bersama Maya','Comer con Maya'),'Rand Hall',icon('walk'))+
    row('wellTrip',tr('Find support','Cari dukungan','Buscar apoyo'),'Center for Student Wellbeing',icon('heart'))+
    '<button id="careMenu" class="neutral wide">'+icon('heart')+tr('Talk through a problem','Latihan meminta bantuan','Practicar cómo pedir ayuda')+'</button>');
  $('feedTrip').onclick=()=>select('meal');$('wellTrip').onclick=()=>select('breath');
  if(freeMeal())$('mealShare').onclick=()=>{if(freeMeal())boost(tr('Lunch shared','Selesai makan bersama','Almuerzo compartido'),16,45,6,15)};
  $('restBench').onclick=()=>{if(canRest())boost(tr('Short break taken','Selesai beristirahat','Pausa terminada'),12,0,12+bonus,10)};
  $('eatNow').onclick=()=>{if(!canEat())return;g.food--;boost(tr('Snack eaten','Selesai makan camilan','Merienda terminada'),22,28,6,5)};
  $('buyNow').onclick=()=>{if(g.food>=4||g.values[3]<4)return;g.food++;applyEffect([0,0,0,-4],0,0,['Snack','Camilan','Merienda']);rest(tr('Snack packed.','Camilan masuk tas.','Merienda guardada.')+' · −$4')};
  $('careMenu').onclick=()=>support.open('feelings',()=>rest())
 }
 function friends(){
  const g=choose(),i=clock().dateKey,all=Object.entries(g.bonds).sort((a,b)=>b[1]-a[1]);
  const clubs=getNames(),joined=g.club!=null,already=g.outings.includes(i);
  shell(3,'<div class="contacts">'+(all.length?all.map(([name,value])=>'<div>'+badge(classmateLook(names.indexOf(name)+1))+'<strong>'+name+'</strong><span>'+icon('heart')+value+' / 5</span></div>').join(''):note(tr('Meet another student in person to make your first connection.','Dekati mahasiswa di kampus dan ajak mengobrol untuk mulai berteman.','Acércate a otra persona y habla con ella para conocerla.')))+'</div>'+
    '<h2>'+tr('Student clubs','Klub mahasiswa','Clubes estudiantiles')+'</h2>'+
    (!joined?clubs.map((n,j)=>row('club'+j,n,tr('Join this year','Gabung tahun ini','Unirse este año'),icon('friends'))).join(''):
     row('outing',clubs[g.club],already?tr('See you tomorrow!','Sampai besok!','¡Hasta mañana!'):g.job?tr('Finish your shift first','Selesaikan giliran kerja dulu','Termina tu turno primero'):tr('Meet in person','Temui teman klub','Reunirse en el campus'),already?icon('check'):icon('pin'),already||!!g.job))+
    (g.clubMeet?'<button id="laterClub" class="littleLink">'+tr('Meet another time','Ketemu lain kali','Quedar otro día')+'</button>':'')+
    '<button id="realClubs" class="littleLink">'+tr('Find a real organization','Cari organisasi di Vanderbilt','Encontrar una organización')+'</button>');
  if(!joined)clubs.forEach((n,j)=>$('club'+j).onclick=()=>{g.club=j;refresh();friends()});
  else $('outing').onclick=()=>{if(!already&&!g.job){g.clubMeet=true;g.errand=null;refresh();agenda()}};
  if(g.clubMeet)$('laterClub').onclick=()=>{g.clubMeet=false;refresh();friends()};
  $('realClubs').onclick=()=>support.open('friends',friends);
 }
 return {open,jobs,shift,rest,classes,friends,mood,room,wallet};
}
