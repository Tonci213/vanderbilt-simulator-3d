import {cash} from './savedWallet.js';
import {clubs as clubNames} from './clubs.js';
import {icon} from './icons.js';
import {time,label,seasons,localClimate} from './climate.js';
import {badge} from './conversation.js';
import {classmateLook} from './looks.js';
import {names} from './crowd.js';
import {mountDorm} from './dorm.js';
import {courses,playCourse} from './courses.js';
import {playShift} from './shifts.js';

const $=k=>document.getElementById(k);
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
export function createPhone({s,state,tr,lang,show,close,fx,clock,refresh,agenda,go,afterShift,afterClass,missionName,settings,support,onGraduate,select}){
 const say=a=>a[lang()],choose=()=>state(),season=()=>Math.min(3,Math.floor(choose().step/4));
 const office=k=>k==='rec'?'Rec Center':'Central Library';
 const cost=k=>k==='rec'?15:12;
 const mood=()=>choose().comfort<35?tr('Needs a break','Butuh jeda','Necesita una pausa'):choose().comfort<65?tr('Settling in','Mulai nyaman','Adaptándose'):tr('Feeling good','Bersemangat','Con ánimo');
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
  const g=choose(),i=season();
  const level=1+Math.floor((g.step+g.shifts.length+g.grades.filter(x=>x!=null).length)/4);
  const task=missionName?.();
  const noteText=task||(g.job?office(g.job)+' · '+tr('Shift booked','Ada giliran kerja','Turno reservado'):g.clubMeet?getNames()[g.club]+' · '+tr('Meet your club','Temui teman klub','Encuentro del club'):g.values[0]<30?tr('Time for a break. Check your bag for a snack.','Waktunya jeda. Cek camilan di tasmu.','Hora de descansar. Revisa tu mochila.'):g.grades[i]==null?tr('A course project is ready.','Ada proyek kuliah yang bisa kamu kerjakan.','Ya puedes hacer el proyecto.'):tr('Class done. See who’s around.','Tugas beres. Coba temui temanmu.','Tarea lista. Saluda a tus amistades.'));
  shell(-1,'<div class="myCard">'+badge(s.avatar)+'<div><b>'+(s.avatar.name||tr('New student','Mahasiswa','Estudiante'))+'</b><small>'+tr('Level','Level','Nivel')+' '+level+' · '+mood()+'</small></div><span>'+icon('energy')+g.values[0]+'</span></div>'+
   '<button class="phoneInbox" id="phoneInbox">'+icon(g.job?'portfolio':g.clubMeet?'friends':g.values[0]<30?'cup':'book')+noteText+'</button>'+
   '<div class="appTiles">'+titles().map((a,j)=>'<button data-app="'+j+'"><i style="--tile:'+styles[j][1]+'">'+icon(styles[j][0])+'</i>'+a+'</button>').join('')+'</div>'+
   '<button class="coopSwitch" id="coopSwitch" aria-pressed="'+!!s.coop+'">'+icon('gamepad')+tr('Local co-op','Main berdua','Dos jugadores')+'<strong>'+(s.coop?tr('On','Aktif','Sí'):tr('Off','Nonaktif','No'))+'</strong></button>'+
   (s.coop?'<small class="phoneCaption">'+tr('Arrows for you. Your study partner uses W A S D to move and F to cheer you on nearby. Share one keyboard.','Kamu pakai panah. Temanmu pakai W A S D untuk bergerak dan F untuk menyemangati dari dekat. Gunakan satu papan ketik.','Usa las flechas. La otra persona usa W A S D y pulsa F para animarte de cerca. Compartan un teclado.')+'</small>':''));
  const apps=[agenda,classes,jobs,friends,room,rest,wallet,()=>support.open(null,open),()=>settings(open)];
  document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>apps[b.dataset.app]());
  $('phoneInbox').onclick=()=>task?agenda():apps[g.job?2:g.clubMeet?0:g.values[0]<30?5:g.grades[i]==null?1:3]();
  $('coopSwitch').onclick=()=>{s.coop=!s.coop;s.partner=null;open()}
 }
 function classes(){
  const g=choose(),i=season(),pick=g.track===null;
  const term=j=>tr('Project ','Proyek ','Proyecto ')+(j+1);

  shell(1,pick?'<p>'+tr('Choose a track for this story. Complete four projects as the story unfolds.','Pilih bidang yang kamu minati. Setiap empat kegiatan utama, satu proyek baru terbuka.','Elige un itinerario. Se abre un proyecto cada cuatro actividades.')+'</p>'+courses.map((a,j)=>row('track'+j,say(a),tr('Four projects','Empat proyek','Cuatro proyectos'),icon('book'))).join(''):
    '<div class="courseStat"><b>'+say(courses[g.track])+'</b><strong>'+tr('Game GPA','IPK gim','Media')+' '+average(g)+'</strong></div>'+
    g.grades.map((v,j)=>row('course'+j,term(j),v===null?(j>i?tr('After activity ','Setelah kegiatan ','Después de la actividad ')+(j*4):tr('Take assignment','Kerjakan tugas','Hacer tarea')):tr('Completed','Selesai','Completada'),v===null?icon(j>i?'clock':'play'):v.toFixed(1)+' / 4',j>i||v!==null)).join('')+
    '<button class="neutral wide" id="examTrip">'+icon('book')+tr('Practice quiz with Eli','Latihan kuis bersama Eli','Practicar con Eli')+'</button><small class="phoneCaption">'+tr('Fictional course and grades. Older assignments remain available.','Mata kuliah dan IPK ini fiktif. Tugas yang terlewat masih bisa dikerjakan.','Curso y notas ficticias. Puedes completar tareas anteriores.')+'</small>'+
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
     if(g.step===16&&g.grades.every(n=>n!==null))return onGraduate();
     afterClass(term(j)+' · '+g.grades[j]+' / 4',Math.round(grade*2)+(g.upgrades.includes('laptop')?3:0))
    }})
   });
  }
 }
 function jobs(){
  const g=choose(),i=clock().dateKey;
  shell(2,'<p>'+tr('Take one extra shift at each desk each day. A shift costs 10 energy. Earnings are game credits.','Ada satu giliran tambahan di setiap tempat per hari. Kerja memakai 10 energi. Upahnya uang dalam gim.','Hay un turno extra por lugar cada día. Cuesta 10 de energía y se paga con dinero del juego.')+'</p>'+
   (g.job?'<div class="courseStat"><b>'+office(g.job)+'</b><strong>+$'+cost(g.job)+'</strong></div><button class="primary wide" id="toJob">'+icon('walk')+tr('Follow the path to work','Ikuti jalur ke tempat kerja','Seguir el camino al trabajo')+'</button><button id="unbook" class="littleLink">'+tr('Cancel shift','Batalkan giliran','Cancelar turno')+'</button>':
   ['library','rec'].map((k,j)=>{const done=g.shifts.includes(i+k);return row('accept'+j,office(k),done?tr('Completed','Selesai','Completado'):j?tr('Pack team gear','Siapkan alat untuk tim','Preparar el equipo'):tr('Check out books','Layani peminjaman buku','Prestar libros'),done?icon('check'):'+$'+cost(k),done)}).join(''))+
    '<small class="phoneCaption">'+tr('You’ll resume your story after work.','Setelah bekerja, kamu bisa lanjutkan cerita utama.','La historia continúa después del turno.')+'</small>');
  if(s.walletOpen){
   const n=$('toJob')||$('accept0');
   n.insertAdjacentHTML('beforebegin','<p class="phoneCaption">'+tr('The game uses fictional shifts. Vanderbilt has both Federal Work-Study and other positions. Ask financial aid about eligibility. International students should check with ISSS before working.','Giliran kerja di gim bersifat fiktif. Vanderbilt memiliki pekerjaan Federal Work-Study dan non-FWS. Tanyakan kelayakanmu ke Financial Aid. Mahasiswa internasional perlu berkonsultasi dengan ISSS sebelum bekerja.','Los turnos son ficticios. Vanderbilt ofrece puestos de Federal Work-Study y de otros tipos. Consulta tu elegibilidad con Ayuda Financiera y, si eres estudiante internacional, con ISSS.')+' <a href="https://www.vanderbilt.edu/enrollmentbulletin/student-services/student-employment/" target="_blank" rel="noopener">Student Employment ↗</a></p>');
  }
  if(g.job){
   $('toJob').onclick=go;
   $('unbook').onclick=()=>{g.job=null;refresh();open()}
  }else ['library','rec'].forEach((k,j)=>$('accept'+j).onclick=()=>{if(!g.shifts.includes(i+k)){g.job=k;g.errand=null;refresh();jobs()}})
 }
 function shift(){
  const g=choose(),place=g.job,id=clock().dateKey+place;
  if(!place||g.shifts.includes(id))return jobs();
  if(g.values[0]<10)return rest();
  playShift({place,show,tr,back:jobs,done:()=>{
   if(g.job!==place||g.shifts.includes(id))return;
   g.shifts.push(id);g.job=null;applyEffect([-10,3,5,cost(place)],2,30,office(place));
   afterShift(office(place),cost(place));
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
  shell(5,'<div class="myCard">'+badge(s.avatar)+'<div><b>'+mood()+'</b><small>'+tr('Avatar energy','Energi karakter','Energía')+' '+g.values[0]+' / 100</small></div></div>'+note(msg)+
    row('feedTrip',tr('Meet Maya for food','Makan bersama Maya','Comer con Maya'),'Rand Hall',icon('walk'))+row('wellTrip',tr('Find support','Cari dukungan','Buscar apoyo'),'Center for Student Wellbeing',icon('heart'))+row('restBench',tr('Sit under a tree','Duduk di bawah pohon','Sentarse bajo un árbol'),tr('10 min · Free','10 menit · Gratis','10 min · Gratis'),'+12 '+icon('energy'),g.values[0]>=100&&g.comfort>=100)+
    row('eatNow',tr('Have a snack','Makan camilan','Comer algo'),tr('In your bag','Di dalam tas','En la mochila')+' · '+g.food,'+22 '+icon('energy'),g.food===0||g.values[0]===100)+
    row('buyNow',tr('Pack a snack','Beli camilan','Comprar merienda'),tr('Save for later','Simpan untuk nanti','Para luego'),'$4',g.food>=4||g.values[3]<4)+
    '<button id="careMenu" class="neutral wide">'+icon('heart')+tr('Talk through a problem','Latihan meminta bantuan','Practicar cómo pedir ayuda')+'</button>');
  $('feedTrip').onclick=()=>select('meal');$('wellTrip').onclick=()=>select('breath');
  $('restBench').onclick=()=>{applyEffect([12,0,0,0],12+bonus,10);rest(tr('Short break taken.','Selesai istirahat sebentar.','Pausa terminada.'))};
  $('eatNow').onclick=()=>{if(!g.food)return;g.food--;g.meal=Math.min(100,g.meal+28);applyEffect([22,0,0,0],6,5);rest(tr('Feeling refueled.','Energi bertambah.','Energía recuperada.'))};
  $('buyNow').onclick=()=>{if(g.food>=4||g.values[3]<4)return;g.food++;applyEffect([0,0,0,-4],0,0,['Snack','Camilan','Merienda']);rest(tr('Snack packed.','Camilan masuk tas.','Merienda guardada.'))};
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
