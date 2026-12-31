import {compareCard} from './photoAtlas.js';
// Each model link is a sample that Vanderbilt Student Affairs associates
// with a room type. Some houses share a sample. No occupancy data is used.
import {icon} from './icons.js';
const housing='https://www.vanderbilt.edu/student-affairs/housing/';
const first=housing+'first-year-housing/',upper=housing+'residential-colleges/';
const features=housing+'features-across-facilities/',services=housing+'amenities-and-services/';
const pano=code=>'https://my.matterport.com/show/?m='+code;
const label={
 double:['Double','Kamar berdua','Habitación doble'],
 corner:['L-shaped double','Kamar berdua bentuk L','Doble en L'],
 triple:['Triple','Kamar bertiga','Habitación triple'],
 single:['Single','Kamar sendiri','Habitación individual'],
 suite:['Four-person suite','Suite berempat','Suite para cuatro'],
 bathroom:['Double with a bathroom','Kamar berdua dengan kamar mandi','Doble con baño'],
 square:['Suite · Square','Suite · Persegi','Suite · Cuadrada'],
 long:['Suite · Long hall','Suite · Koridor panjang','Suite · Pasillo largo']
};
const firstCodes={double:'YxZfZinC7NH',corner:'sTpJdyt8jnh',triple:'6spWeQNL9QD'};
const upperCodes={single:'8eutnCYn8p3',double:'N3eDtdTEGXG',long:'P3fo2K95wqW',square:'LhQz9GynuJr'};
const halls={
 hank:['Hank Ingram House','1401 18th Ave S'],
 ingram:['E. Bronson Ingram College','2211 West End Ave'],
 zeppos:['Nicholas S. Zeppos College','2417 West End Ave'],
 rothschild:['Rothschild College','2401 West End Ave'],
 carmichael:['Oliver C. Carmichael College','2321 West End Ave']
};
const commons=[
 ['Hank Ingram',firstCodes],['Crawford',{double:firstCodes.double,corner:firstCodes.corner}],
 ['East',{double:'3MGrvGx4x7H',triple:'gHj393GstcU'}],['Gillette',{double:'cQkVUuKvKhS'}],
 ['Memorial',{double:'EaKvtqvNCwF'}],['Murray',{double:firstCodes.double,corner:firstCodes.corner}],
 ['North',{double:'JA5qkZoKr1d',bathroom:'NkdzYwcVGyD',triple:'XhJUVZu1zh2'}],
 ['Stambaugh',firstCodes],['Sutherland',firstCodes],['West',{double:'vyqicWFt37B',triple:'eMtzMCzvkeX'}]
];
const colleges=[...Object.values(halls).slice(1).map(([name])=>name),'Moore College','Warren College'];
export const dormFloors=Object.fromEntries(Object.keys(halls).map(id=>{
 const fy=id==='hank',styles=fy?['double','corner','triple']:['single','double','suite'];
 return [id,styles.map((style,i)=>{
  const code=style==='suite'?(['ingram','rothschild'].includes(id)?'long':'square'):style;
  return {id,key:id+'-'+style,level:i+2,style,label:label[style],url:fy?first:upper,tour:pano((fy?firstCodes:upperCodes)[code])}
 })]
}));
dormFloors.murray=[{...dormFloors.hank.find(r=>r.style==='corner'),id:'murray',key:'murray-corner'}];
const roomImage=key=>'dorm-'+(key==='murray-corner'?'hank-corner':key)+'.webp';
const hallName=id=>id==='murray'?'Murray House':halls[id][0];
const roomByKey=Object.fromEntries(Object.values(dormFloors).flat().map(r=>[r.key,r]));
const link=(url,text,extra='')=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'" class="'+extra+'">'+text+' <span aria-hidden="true">↗</span></a>';
// The short walking route groups several residences under a single stop.
// The longer shuttle route and the building sheets also visit individual halls.
const residenceIds={vu4:'ingram',vu6:'kissam',vu12:'commonsHouses',vu20:'westEnd'};
const residenceNames={
 ...Object.fromEntries(Object.entries(halls).map(([id,[name]])=>[id,name])),
 kissam:'Warren College · Moore College',
 commonsHouses:commons.map(([name])=>name+' House').join(' '),
 westEnd:[halls.zeppos[0],halls.rothschild[0],halls.carmichael[0]].join(' · ')
};
export function residenceKeywords(id){
 const key=residenceIds[id]||id;
 if(!Object.hasOwn(residenceNames,key))return '';
 return residenceNames[key]+' dorm dormitory housing residence rooms asrama kamar residencia habitaciones 360°';
}

// Housing reuses the same example scans for rooms of a given type at
// different colleges. Do not imply that a scan shows a particular assignment.
export function residenceGuide(id,lang=1){
 if(!residenceKeywords(id))return '';
 const key=residenceIds[id]||id,t=(...values)=>values[lang];
 const group=key==='commonsHouses',fresh=group||key==='hank';
 const heading=fresh?t('First-year rooms','Asrama tahun pertama','Residencias de primer año'):
  t('Upper-division rooms','Asrama tahun lanjutan','Residencias de cursos superiores');
 const info=group?t('First-year students live in ten houses. Compare three room layouts at Hank Ingram House.','Mahasiswa baru tinggal di sepuluh asrama. Coba bandingkan tiga tata kamar di Hank Ingram House.','Los estudiantes de primer año viven en diez casas. Compara tres distribuciones de Hank Ingram House.'):
  fresh?t('Two or three students share a room. Where would you put your desk in the L-shaped double?','Satu kamar dihuni dua atau tiga orang. Di kamar berbentuk L, di mana kamu ingin menaruh meja belajar?','Dos o tres estudiantes comparten habitación. ¿Dónde pondrías tu escritorio en la doble en L?'):
  key==='kissam'?t('Warren and Moore also have suites for four, five or six students.','Warren dan Moore juga menyediakan suite untuk empat, lima, atau enam mahasiswa.','Warren y Moore también tienen suites para cuatro, cinco o seis estudiantes.'):
  key==='westEnd'?t('Zeppos, Rothschild and Carmichael offer singles, doubles and four-person suites.','Di Zeppos, Rothschild, dan Carmichael tersedia kamar sendiri, kamar berdua, dan suite berempat.','Zeppos, Rothschild y Carmichael ofrecen habitaciones individuales, dobles y suites para cuatro.'):
  t('Compare a single or a double with a suite shared by four students.','Bandingkan kamar sendiri dan kamar berdua dengan suite yang dihuni empat mahasiswa.','Compara una habitación individual o doble con una suite para cuatro estudiantes.');
 const model=fresh?'hank':key==='westEnd'?'zeppos':key==='kissam'?'ingram':key;
 // The small game illustration remains visible when the external preview
 // cannot load. The photo link always opens the full Housing scan.
 const rooms=Object.entries(fresh?firstCodes:upperCodes).map(([style,code])=>{
  const type=style==='long'||style==='square'?'suite':style;
  const preview='https://my.matterport.com/api/v2/player/models/'+code+'/thumb';
  return link(pano(code),'<span class="residencePreview" aria-hidden="true"><img alt="" loading="lazy" src="dorm-'+model+'-'+type+'.webp"><span style="background-image:url('+preview+')"></span><b>360°</b></span><span>'+label[style][lang]+'</span>','residenceRoom');
 }).join('');
 const others=group?'<details class="residenceHouses"><summary>'+t('Rooms in all 10 houses','Kamar di 10 asrama','Habitaciones de las 10 casas')+'</summary>'+
  commons.map(([name,dirs])=>'<div><b>'+name+' House</b>'+Object.entries(dirs).map(([style,code])=>link(pano(code),label[style][lang]+' · 360°')).join('')+'</div>').join('')+
  '<a class="residencePhoto" href="https://admissions.vanderbilt.edu/insidedores/2019/11/vanderbilt-dorms-and-housing-options/" target="_blank" rel="noopener noreferrer"><img alt="Sutherland House" loading="lazy" referrerpolicy="no-referrer" src="https://cdn.vanderbilt.edu/vu-web/insidedores-wpcontent/20191107153616/IMG_6399-225x300.jpg"><span>Sutherland House · 2017<br>Lauren Ruby · Inside ’Dores ↗</span></a></details>':'';
 return '<section class="residenceGuide" aria-label="'+heading+'"><strong>'+icon('home')+heading+'</strong><div class="residenceInfo">'+info+'</div>'+
  '<div class="residenceRooms">'+rooms+'</div>'+others+
  '<div class="residenceCredit">'+t('Sample rooms','Contoh kamar','Ejemplos de habitaciones')+' · '+link(fresh?first:upper,'Vanderbilt Housing')+'</div></section>';
}
const $=id=>document.getElementById(id);
const descriptions={
 double:['Two students share this room. The desks by the window give both roommates daylight for studying, with separate lamps for reading at night.','Kamar ini dihuni dua mahasiswa. Kedua meja dekat jendela mendapat cahaya alami saat siang. Saat malam, penghuni bisa memakai lampu meja masing-masing.','Dos estudiantes comparten esta habitación. Los escritorios junto a la ventana reciben luz natural y cada estudiante puede utilizar su propia lámpara de noche.'],
 corner:['The L-shaped layout puts the two desks in different corners. The bend separates one study space from the other.','Bentuk L membuat kedua meja belajar berada di sudut yang berbeda. Lekukan dinding memberi jarak antara dua area belajar.','La habitación tiene forma de L. Cada escritorio ocupa una esquina distinta y el recodo separa las dos zonas de estudio.'],
 triple:['Three students share this room, each with a desk. Storing luggage under the beds keeps the center aisle open.','Tiga mahasiswa berbagi kamar ini dan masing-masing punya meja belajar. Koper bisa disimpan di kolong ranjang agar jalur di tengah kamar tetap lapang.','Tres estudiantes comparten esta habitación y cada uno tiene su escritorio. Las maletas caben debajo de las camas para dejar libre el paso central.'],
 single:['This room has a reading corner and storage under the raised bed. The common room downstairs is a place to meet other residents.','Kamar untuk satu mahasiswa ini memiliki sudut baca dan tempat penyimpanan di kolong ranjang. Di lantai bawah ada ruang bersama untuk bertemu penghuni lain.','La habitación individual tiene un rincón de lectura y espacio para guardar cosas bajo la cama elevada. La sala común está en la planta baja.'],
 suite:['This example has four individual bedrooms along one hallway. The seating area is shared by all four residents.','Dalam contoh ini, empat kamar pribadi menghadap koridor yang sama. Keempat penghuni berbagi area duduk untuk bersantai dan mengobrol.','Este ejemplo tiene cuatro dormitorios individuales a lo largo del mismo pasillo. Los cuatro residentes comparten la sala de estar.']
};
const roomFacts=[
 [['Bedding','Tempat tidur','Ropa de cama'],['The standard mattress measures 36 by 78 inches. With a mattress topper, Vanderbilt recommends Twin XL sheets.','Kasur standar berukuran 36 kali 78 inci. Vanderbilt menyarankan seprai Twin XL jika kasur memakai lapisan tambahan.','El colchón estándar mide 36 por 78 pulgadas. Con un sobrecolchón, Vanderbilt recomienda sábanas Twin XL.']],
 [['Study space','Area belajar','Zona de estudio'],['The room comes with a desk and a chair. Leave space around air vents so air can circulate.','Meja dan kursi belajar sudah tersedia. Beri jarak antara perabot dan ventilasi agar udara bisa mengalir.','La habitación incluye escritorio y silla. Conviene dejar libres las rejillas de ventilación para que circule el aire.']],
 [['Housing desk','Layanan asrama','Recepción'],['If a key is locked inside, the assigned housing desk can lend a spare. Return the spare within 24 hours.','Jika kunci tertinggal di kamar, penghuni bisa meminjam kunci cadangan di meja layanan asramanya. Kembalikan kunci itu dalam 24 jam.','Si la llave queda dentro de la habitación, la recepción asignada presta una copia. Hay que devolverla en un plazo de 24 horas.']]
];
const tasks=[
 {
  names:['Choose sheets','Pilih seprai','Elige sábanas'],source:services,
  q:['You brought a mattress topper. Which sheets does Vanderbilt recommend?','Kamu membawa pelapis tambahan untuk kasur. Seprai ukuran apa yang disarankan Vanderbilt?','Trajiste un sobrecolchón. ¿Qué sábanas recomienda Vanderbilt?'],
  choices:[['Twin','Twin','Twin'],['Twin XL','Twin XL','Twin XL']],ok:1,
  hint:['Regular twin sheets fit the standard mattress alone. The extra layer needs more fabric.','Seprai Twin biasa pas untuk kasur standar tanpa pelapis. Lapisan tambahan membutuhkan kain lebih panjang.','Las sábanas Twin sirven sin el sobrecolchón. La capa extra requiere más tela.'],
  done:['Twin XL goes on your list. Vanderbilt lists the standard mattress as 36 × 78 inches.','Twin XL masuk daftar bawaanmu. Ukuran kasur standar Vanderbilt adalah 36 × 78 inci.','Anotaste Twin XL. El colchón estándar mide 36 × 78 pulgadas.']
 },
 {
  names:['Set up the desk','Atur meja belajar','Organiza el escritorio'],source:features,
  q:['You want to move your desk. Which spot would keep the room comfortable?','Kamu ingin menggeser meja. Di mana sebaiknya meja diletakkan agar kamar tetap nyaman?','Quieres mover el escritorio. ¿Dónde estará mejor?'],
  choices:[['Leave the air vent clear','Sisakan ruang di depan ventilasi AC','Dejar libre la ventilación'],['Right against the AC unit','Tempelkan ke unit AC','Junto a la salida del aire']],ok:0,
  hint:['Blocking the unit can limit airflow. Pick a spot where air can circulate.','Meja yang menutup unit AC bisa menghalangi aliran udara. Cari tempat yang lebih lapang.','Un mueble junto al equipo puede bloquear el aire. Busca un lugar con ventilación.'],
  done:['Air can circulate now. The room includes a desk and chair, so there is no need to bring them.','Sekarang udara bisa mengalir. Meja dan kursi belajar sudah disediakan, jadi kamu bisa menghemat biaya pindahan.','Ahora circula el aire. El escritorio y la silla vienen incluidos.']
 },
 {
  names:['Find a spare key','Cari kunci cadangan','Busca otra llave'],source:services,
  q:['You locked yourself out before class. How can you get back in?','Kunci tertinggal di kamar saat kamu hendak ke kelas. Bagaimana cara masuk lagi?','Dejaste la llave dentro antes de clase. ¿Cómo puedes entrar?'],
  choices:[['Borrow another resident’s card','Pinjam kartu penghuni lain','Pedir prestada una tarjeta'],['Go to the assigned front desk','Datangi meja layanan asrama','Ir a la recepción asignada']],ok:1,
  hint:['Keep access cards personal. The housing desk can check out a spare room key.','Kartu akses dipakai oleh pemiliknya. Petugas layanan asrama bisa meminjamkan kunci cadangan.','Cada tarjeta es personal. En recepción pueden prestarte una llave.'],
  done:['You checked out a spare. Return it within 24 hours. The housing map lists the desk for your building.','Kamu berhasil meminjam kunci cadangan. Kembalikan dalam 24 jam. Lokasi meja layanan tiap asrama ada di peta resmi.','Conseguiste una llave. Devuélvela en 24 horas. Consulta en el mapa dónde está tu recepción.']
 }
];
export function createDormTours({show,close,tr,lang,visit,narrator,inStory=()=>false}){
 const t=arr=>arr[lang()],cleared=new Set();
 const fresh=()=>tr('First year','Tahun pertama','Primer año');
 const later=()=>tr('Upper division','Tahun lanjutan','Cursos superiores');
 const roomNote=()=>tr('Room layouts and floors are illustrative. Real residence floors require authorized card access.','Tata kamar dan lantai di gim adalah ilustrasi. Akses lantai hunian sebenarnya memerlukan kartu dengan izin yang sesuai.','La distribución y las plantas son ilustrativas. Las zonas residenciales reales requieren una tarjeta autorizada.');
 const modal=(html)=>show(html,'dormExplore');
 let remembered='hank-double';
 function tabs(which){
  return '<div class="dormTabs">'+[fresh(),later(),tr('All 360° tours','Semua tur 360°','Todas las visitas 360°')].map((v,i)=>'<button data-d-tab="'+i+'" aria-pressed="'+(i===which)+'">'+v+'</button>').join('')+'</div>'
 }
 function heading(){
  return '<div class="eyebrow">'+tr('Undergraduate visit','Tur calon mahasiswa S1','Visita de grado')+'</div><h3>'+tr('Explore the dorm rooms','Jelajahi kamar asrama','Explora las habitaciones')+'</h3>'
 }
 function wireTabs(){
  for(const b of document.querySelectorAll('[data-d-tab]'))b.onclick=()=>{
   const idx=Number(b.dataset.dTab);
   if(idx===2){gallery();return}
   const isFirst=remembered.startsWith('hank-');
   details(idx===0?(isFirst?remembered:'hank-double'):(isFirst?'ingram-single':remembered))
  }
 }
 function gallery(){
  function row(title,dirs){
   return '<article><b>'+title+'</b><div>'+Object.entries(dirs).map(([style,code])=>link(pano(code),t(label[style]))).join('')+'</div></article>'
  }
  modal(heading()+tabs(2)+'<p class="dormCopy">'+tr('These Matterport examples are linked by Vanderbilt Housing. Some buildings share a room tour.','Vanderbilt Housing menyediakan contoh tur Matterport ini. Beberapa asrama memakai contoh kamar yang sama.','Vanderbilt Housing enlaza estos ejemplos de Matterport. Algunos edificios comparten una visita.')+'</p>'+
   '<div class="dormGallery"><div><h4>'+link(first,'The Ingram Commons')+'</h4>'+commons.map(([name,dirs])=>row(name+' House',dirs)).join('')+'</div>'+
   '<div><h4>'+link(upper,'Residential Colleges')+'</h4>'+colleges.map(name=>row(name,upperCodes)).join('')+'</div></div>');
  wireTabs()
 }
 function listenButton(){
  return narrator&&!inStory()?'<div class="dormAudio"><button id="dormSound" aria-pressed="false">'+icon('sound')+'<span>'+tr('Student guide · EN','Pemandu · EN','Guía · EN')+'</span><b>'+tr('Stop','Hentikan','Detener')+'</b></button><span id="dormVoiceNote" role="status"></span></div>':''
 }
 function wireVoice(key,text){
  const button=$('dormSound'),note=$('dormVoiceNote');
  if(!button||!narrator||inStory())return;
  const id='dorm:'+key;
  narrator.bindFull?.(id,button.parentElement,note,[text]);
  const listen=auto=>{
   if(narrator.isPlaying(id))return narrator.stop();
   note.textContent='';
   narrator.play(id,text,{button,auto,onUnavailable:()=>{note.textContent=tr('Audio unavailable on this device.','Audio tidak tersedia di perangkat ini.','Audio no disponible en este dispositivo.')}})
  };
  button.onclick=()=>listen(false);
  listen(true)
 }
 function spoken(key){
  const r=roomByKey[key];
  return r?hallName(r.id)+'. '+t(r.label)+'. '+t(descriptions[r.style]):''
 }
 function details(roomKey,inside=false){
  const r=roomByKey[roomKey]||roomByKey['hank-double'],[name,address]=halls[r.id]||['Murray House','The Ingram Commons'],isFirst=['hank','murray'].includes(r.id);
  remembered=r.key;
  const level=tr('Game floor ','Lantai gim ','Planta del juego ')+r.level;
  const progress=inside&&inStory()?'<div class="dormChecklist"><b>'+tr('Move-in day','Hari pindahan','Día de mudanza')+'</b>'+tasks.map((task,idx)=>'<span>'+(cleared.has(r.key+'|'+idx)?'✓ ':'○ ')+t(task.names)+' · '+[tr('Bed','Ranjang','Cama'),tr('Desk','Meja belajar','Escritorio'),tr('Hall noticeboard','Papan pengumuman koridor','Tablón del pasillo')][idx]+'</span>').join('')+'</div>':'';
  const option=!inside&&!isFirst?'<div class="dormHalls">'+Object.keys(halls).slice(1).map(id=>'<button data-d-key="'+id+'-'+r.style+'" aria-pressed="'+(r.id===id)+'">'+halls[id][0].replace(/College$/,'').replace('Nicholas S. ','').replace('Oliver C. ','')+'</button>').join('')+'</div>':'';
  const controls=inside?'':'<div class="dormTypes">'+dormFloors[r.id].map(o=>'<button aria-pressed="'+(o.key===r.key)+'" data-d-key="'+o.key+'"><img src="'+roomImage(o.key)+'" alt=""><span>'+t(o.label)+'</span></button>').join('')+'</div>';
  modal((inside?'<div class="eyebrow">'+tr('Room guide','Panduan kamar','Guía de la habitación')+'</div><h3>'+name+'</h3>':heading()+tabs(isFirst?0:1)+option)+
   '<section class="dormBody"><div><figure><img src="'+roomImage(r.key)+'" alt="'+t(r.label)+'"><figcaption>'+level+'</figcaption></figure>'+controls+'</div>'+
   '<div class="dormText"><small>'+address+'</small><strong>'+(inside?t(r.label):name)+'</strong><p class="dormCopy">'+t(descriptions[r.style])+'</p>'+listenButton()+progress+(!inside?compareCard(r.id,lang(),false):'')+
   (inside?'':'<p class="dormNext">'+tr('Walk in from outside, then use the elevator to visit floor ','Mulai di luar, dekati pintu, lalu naik lift ke lantai ','Entra desde el exterior y sube en ascensor a la planta ')+r.level+'.</p>')+
   '<div class="dormActions">'+(inside?'<button id="dormGo" class="primary" data-close>'+tr('Keep exploring','Lanjut jelajah','Seguir explorando')+'</button>':'<button id="dormGo" class="primary">'+icon('walk')+tr('Walk to the door','Jelajahi asrama','Ir a la entrada')+'</button>')+
   link(r.tour,icon('sphere')+tr('Real room · 360°','Kamar asli · 360°','Habitación real · 360°'),'dormOfficial')+'</div></div></section>'+
   '<div class="dormNote">'+(isFirst?tr('This is a preview. Housing assigns first-year students to a house. ','Tur ini hanya pratinjau. Pihak kampus menentukan penempatan asrama mahasiswa tahun pertama. ','Esta visita es una muestra. La universidad asigna la residencia de primer año. '):'')+roomNote()+' '+link(r.url,'Vanderbilt Housing')+' · '+link(features,tr('Furnishings & access','Fasilitas dan akses','Mobiliario y acceso'))+'</div>');
  wireVoice(r.key,spoken(r.key));
  if(inside)return;
  $('dormGo').onclick=()=>{close();visit(r.id,r.key)};
  wireTabs();
  for(const b of document.querySelectorAll('[data-d-key]'))b.onclick=()=>details(b.dataset.dKey)
 }
 function open(){details('hank-double')}
 function fact(key,idx){
  const [title,info]=roomFacts[idx],r=roomByKey[key];
  modal('<div class="eyebrow">'+hallName(r.id)+'</div><div class="dormQuestion"><img src="'+roomImage(key)+'" alt="'+t(r.label)+'">'+
   '<div><h3>'+t(title)+'</h3><p class="dormCopy">'+t(info)+'</p>'+listenButton()+
   '<button data-close class="primary">'+tr('Keep exploring','Lanjut jelajah','Seguir explorando')+'</button>'+
   link(tasks[idx].source,tr('Housing guide','Panduan asrama','Guía de residencias'),'dormLink')+'</div></div>');
  wireVoice(key+'-'+idx,t(title)+'. '+t(info))
 }
 function exercise(key,idx,feedback=-1){
  if(!inStory())return fact(key,idx);
  const task=tasks[idx],r=roomByKey[key],correct=feedback===task.ok,answered=feedback>=0;
  if(correct)cleared.add(key+'|'+idx);
  modal('<div class="eyebrow">'+hallName(r.id)+' · '+tr('Move-in day','Hari pindahan','Día de mudanza')+'</div>'+
   '<div class="dormQuestion"><img src="'+roomImage(key)+'" alt=""><div><h3>'+t(task.names)+'</h3><p class="dormCopy">'+t(task.q)+'</p>'+
   (answered?'<div class="dormAnswer '+(correct?'ok':'')+'">'+t(correct?task.done:task.hint)+'</div>':'')+
   (correct?'<button data-close class="primary">'+icon('check')+tr('Continue','Lanjut','Continuar')+'</button>':task.choices.map((choice,i)=>'<button class="neutral" data-pack="'+i+'">'+t(choice)+'</button>').join(''))+
   link(task.source,tr('Housing guide','Panduan asrama','Guía de residencias'),'dormLink')+'</div></div>');
  for(const b of document.querySelectorAll('[data-pack]'))b.onclick=()=>exercise(key,idx,Number(b.dataset.pack))
 }
 let cue,last='';
 function hud(key,s){
  const room=Object.hasOwn(roomByKey,key)?roomByKey[key]:null;
  if(!room||s.entry||s.onBus||!s.room){if(cue)cue.hidden=true;last='';return}
  if(!cue){cue=document.createElement('button');cue.id='dormPrompt';$('hud').append(cue)}
  // Tie each question to a spot in the 3D room; no interruptions while walking.
  const {x,z}=s,kind=room.style, suite=kind==='suite';
  let task=-1;
  if(z>=3&&z<5.9&&x>2.6)task=2;
  else if(suite){
   if(Math.abs(x)>6.1&&z<-.84)task=0;
   else if(Math.abs(x)>3.2&&z<-.84)task=1
  }else if(z<1.61){
   if(z<(kind==='triple'?-3.2:kind==='corner'?(x<1?-2.57:-.66):-1.61))task=1;
   else if(kind!=='single'||x<.15)task=0
  }
  const playing=inStory(),marker=key+'|'+task,done=playing&&cleared.has(marker),st=marker+'|'+done+'|'+lang()+'|'+playing;
  cue.hidden=z>8.45;
  if(cue.hidden||last===st)return;
  last=st;
  const progress=task<0?tasks.filter((t,index)=>cleared.has(key+'|'+index)).length:0;
  const text=task<0?tr('Room guide','Panduan kamar','Guía del cuarto')+(playing?' · '+progress+'/3':''):t(playing?tasks[task].names:roomFacts[task][0]);
  cue.innerHTML=icon(task<0?'home':done?'check':'info')+'<span>'+text+'</span>';
  cue.onclick=()=>task<0?details(key,true):exercise(key,task)
 }
 return {open,spoken,details,hud,gallery}
}
