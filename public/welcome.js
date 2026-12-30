import {icon} from './icons.js';
export function defaultLanguage(locale='',zone=''){
 const code=locale.toLowerCase().split('-')[0];
 if(code==='es')return 2;
 if(code==='id'||code==='in')return 1;
 if(/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(zone)||/-ID$/i.test(locale))return 1;
 if(/^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/.test(zone)||/-ES$/i.test(locale))return 2;
 return 0
}
export function createWelcome({family,album,rideCampus,tr,show,close,s,running,life,get,save,begin,visit,route,map,rooms,closet,pass,cart,guide,bridge}){
 const $=id=>document.getElementById(id);
 let role=Math.max(0,Math.min(2,parseInt(get('visitor',0))||0));
 const tab=(id,mark,title,note)=>'<button class="tile21" id="'+id+'"><i>'+icon(mark)+'</i><span><strong>'+title+'</strong><small>'+note+'</small></span><b>›</b></button>';
 const roleNames=()=>[tr('Prospective student','Calon mahasiswa','Futuro estudiante'),tr('Graduate student','Pascasarjana','Posgrado'),tr('Alumni','Alumni','Exalumnos')];
 const plans=[['commons','hank','ingram'],['alumni','peabodylib','library'],['lawn','kirkland','rand']];
 const labels=[['The Commons Center','Hank Ingram House','E. Bronson Ingram College'],['Alumni Hall','Peabody Library','Central Library'],['Alumni Lawn','Kirkland Hall','Rand Hall']];
 const official=()=>tr('English student guides · English text','Pemandu berbahasa Inggris · Teks Indonesia','Guías en inglés · Texto en español');
 const gate=()=>tr('Start at Old Gym Gate','Mulai di Gerbang Old Gym','Empezar en la entrada de Old Gym');
 const purpose=game=>game?tr('Follow the gold path to meet your first friend. Study, work and make time for yourself.','Ikuti jalur emas untuk bertemu teman pertamamu. Atur waktu untuk belajar, bekerja, dan beristirahat.','Sigue la ruta dorada para conocer a tu primer amigo. Estudia, trabaja y reserva tiempo para ti.'):tr('Start at Old Gym. Follow the stories across campus and look inside residence halls along the route.','Mulai dari Old Gym. Dengarkan kisah tiap gedung dan lihat kamar asrama di sepanjang rute tur.','Empieza en Old Gym. Escucha las historias del campus y descubre las habitaciones de las residencias durante la visita.');
 const summerSky=()=>'<span class="sky23" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><svg viewBox="0 0 48 38"><path fill="#ffbc52" d="M9 17 13 32 42 3Z"/><path fill="#fff9e3" d="M1 9 42 3 10 18zM13 24 42 3 27 34Z"/><path fill="#d98849" d="m13 24 6 5-6 3Z"/></svg></span>';
 function paint(){
  const card=(id,mark,name,phrase)=>{$(id).innerHTML='<span class="medal21">'+icon(mark)+'</span><span class="cardBody"><strong>'+name+'</strong><span>'+phrase+'</span></span><i aria-hidden="true">→</i>'};
  card('enterTour','route','Vanderbilt Tour',tr('Walk the campus in 3D','Jelajahi kampus dalam 3D','Recorre el campus en 3D'));
  card('enterGame','gamepad','Student Life',tr('Your first year in 16 missions','Tahun pertamamu dalam 16 misi','Tu primer año en 16 misiones'));
  $('enterGame').insertAdjacentHTML('afterbegin',summerSky());
  $('loading').classList.toggle('storyLoading',life.active);
  $('visitPlan').innerHTML=icon('route')+'<span>'+tr('My tour','Tur saya','Mi visita')+'</span>';
  $('visitPlan').hidden=life.active;
  $('visitPlan').title=tr('Plan your visit','Rencana tur','Planifica tu visita');
  $('loadPurpose').textContent=purpose(life.active)
 }
 const head=(style,tag,name)=>'<div class="mast21 '+style+'"><div class="eyebrow">'+tag+'</div><h3>'+name+'</h3></div>';
 const primary=(name)=>'<button id="begin21" class="primary">'+name+'<b>→</b></button>';
 function intro(){
  show(head('mount21',official(),'Vanderbilt Tour')+'<p>'+purpose(false)+'</p><div class="roles21">'+roleNames().map((v,i)=>'<button aria-pressed="'+(role===i)+'" id="role'+i+'">'+v+'</button>').join('')+'</div><div id="picks21"></div>'+
   family.html('tour')+
   '<button class="under21" id="albumIntro">'+tr('Tour itinerary & photos','Jadwal tur dan foto','Itinerario y fotos')+' · 58</button>'+
   primary(running()?tr('Update my tour','Perbarui tur','Actualizar mi visita'):gate()),'board21');
  function update(){
   $('picks21').textContent=labels[role].join('  ›  ');
   for(let j=0;j<3;j++)$('role'+j).setAttribute('aria-pressed',role===j);
  }
  for(let i=0;i<3;i++)$('role'+i).onclick=()=>{role=i;update()};
  $('albumIntro').onclick=album;
  family.bind('tour');update();
  $('begin21').onclick=()=>{
   save('visitor',role);family.commit('tour');close();
   return running()?plan():begin()
  }
 }
 function game(){
  const {pitch,content,caption}=life.entry();
  show('<div class="mast21 story21">'+summerSky()+'<h3>Student Life</h3><div class="ribbon23">'+icon('gamepad')+tr('4 chapters · 16 missions','4 bab · 16 misi','4 capítulos · 16 misiones')+'</div></div><p class="yearPitch">'+pitch+'</p>'+content+primary(life.arrival?.pending()?tr('Continue check-in','Lanjutkan lapor kedatangan','Continuar registro'):caption)+
   '<button class="intlRoute" id="intl21">'+icon('studentid')+'<span><b>'+tr('International student','Mahasiswa internasional','Estudiante internacional')+'</b><small>F-1 / J-1 · SEVIS · SSN · '+tr('Jobs','Kerja','Empleos')+'</small></span>›</button>'+
   '<button class="under21 yearList" id="chooseStory21">'+icon('book')+tr('Chapters, guide & side stories','Bab, panduan, dan cerita sampingan','Capítulos, guía e historias opcionales')+'</button><div class="tileGrid21">'+
    tab('avatar21','shirt',tr('My avatar','Avatar saya','Mi avatar'),tr('Outfits & profile','Pakaian dan profil','Ropa y perfil'))+
    tab('pass21','studentid',tr('My card','Kartu saya','Mi tarjeta'),'Vanderbilt ID')+
   '</div>'+
   '<button class="under21" id="practice21">'+tr('Practice with Eli at Peabody Library','Latihan bersama Eli di Peabody Library','Practicar con Eli en Peabody Library')+'</button>','board21 game23');
  $('intl21').onclick=()=>life.arrival.open(game);
  $('begin21').onclick=life.play;$('chooseStory21').onclick=life.welcome;$('practice21').onclick=()=>{life.rehearse()};
  $('avatar21').onclick=()=>closet(game);$('pass21').onclick=()=>pass(game);
 }
 function plan(){
  show(head('mount21',roleNames()[role]+' · '+(s.familySize+1)+' '+tr('visitors','pengunjung','visitantes'),tr('My tour','Tur saya','Mi visita'))+
   '<div class="picks21">'+labels[role].map((n,i)=>'<button id="pick21'+i+'">'+icon('pin')+n+'</button>').join('')+'</div><div class="tileGrid21">'+
   (rideCampus&&!s.room?tab('autoCart21','cart',tr('Vandy Cart tour','Tur Vandy Cart','Tour en Vandy Cart'),tr('Old Gym · 58 stops','Old Gym · 58 lokasi','Old Gym · 58 paradas'))+
    tab('autoBus21','bus',tr('Bus Tour','Bus Tour','Tour en autobús'),tr('Old Gym · 58 stops','Old Gym · 58 lokasi','Old Gym · 58 paradas')):'')+
   tab('all21','map',tr('Campus map','Peta kampus','Mapa del campus'),tr('Buildings & fields','Gedung & lapangan','Edificios y campos'))+
   tab('route21','route',tr('Guided route','Rute tur','Ruta guiada'),tr('25 stops including housing','25 lokasi termasuk asrama','25 paradas con residencias'))+
   tab('cart21','cart',tr('Drive Vandy Cart','Setir Vandy Cart','Conduce Vandy Cart'),'Manual')+
   tab('album21','camera',tr('Tour itinerary','Jadwal tur','Itinerario'),tr('58 stops including housing','58 lokasi termasuk asrama','58 paradas con residencias'))+
   tab('door21','walk',tr('Visit a building','Masuk gedung','Entrar en un edificio'),tr('Doors & elevators','Pintu & lift','Puertas y ascensores'))+
   tab('bridge21','pin','Peabody Bridge','21st Ave S')+
   tab('official21','sound',tr('Audio studio','Studio suara','Estudio de audio'),tr('58 stops · Record a guide','58 lokasi · Rekam panduan','58 paradas · Graba tu guía'))+tab('family21','shirt',tr('My group','Rombongan','Mi grupo'),tr('Edit visitors','Atur pengunjung','Editar visitantes'))+'</div>','board21');
  if(rideCampus&&!s.room){
   $('autoCart21').onclick=()=>{close();rideCampus('vandy')};
   $('autoBus21').onclick=()=>{close();rideCampus('busTour')}
  }
  for(let i=0;i<3;i++)$('pick21'+i).onclick=()=>visit(plans[role][i]);
  for(const [id,action] of Object.entries({all:map,route,cart,album,door:rooms,bridge,official:guide,family:intro}))$(id+'21').onclick=()=>{close();action()}
 }
 $('enterGame').onclick=game;$('enterTour').onclick=intro;$('visitPlan').onclick=plan;
 return {intro,game,plan,paint}
}
