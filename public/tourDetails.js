import {chapterFor,chapterLinks} from './campusChapters.js';
import {compareCard,photoAt} from './photoAtlas.js';
import {insideGuide} from './insideGuide.js';
import {byId,gateStart} from './geography.js';
import {stops,viewFor} from './tourRoute.js';
import {photos} from './credits.js';
import {icon} from './icons.js';

// A stop may face a lawn or a landmark next to the building used for navigation.
// Map the view to the subject of the commentary, never to a guessed camera anchor.
const subjects=['','admissions','alumni','ingram','kirkland','kissam','furman','benson','library','magnolia','wyatt','hank','commons','blair','rec','science','feather','stadium','memorial','zeppos','bookstore','studio','slc','westrow','rand'];
const entrance=[
 'Welcome to Vanderbilt. From the gate on West End Avenue, follow the drive toward Old Gym on your right. This is where the undergraduate admissions team greets prospective students.',
 'Selamat datang di Vanderbilt. Dari gerbang di West End Avenue, ikuti jalan menuju Old Gym di sebelah kanan. Di sanalah tim penerimaan mahasiswa menyambut calon mahasiswa S1.',
 'Te damos la bienvenida a Vanderbilt. Desde la entrada de West End Avenue, sigue el camino hacia el Old Gym a tu derecha. Allí el equipo de admisiones recibe a quienes desean estudiar aquí.'
];
const focus={
 admissions:['The Old Gym opened in 1880. Today the undergraduate admissions team welcomes prospective students here, near the financial aid office.','Old Gym dibangun pada 1880. Kini tim penerimaan mahasiswa S1 menyambut calon mahasiswa di sini, dekat kantor bantuan keuangan.','El Old Gym se construyó en 1880. Hoy el equipo de admisiones de grado recibe aquí a los visitantes, cerca de la oficina de ayuda económica.'],
 kirkland:['Kirkland Hall is Vanderbilt’s administrative center. Look up at the clock tower and imagine when every classroom and laboratory fit inside this building in 1875.','Kirkland Hall kini menjadi pusat administrasi Vanderbilt. Di balik menara jam itu, semua ruang kelas dan laboratorium Vanderbilt pernah berada dalam satu gedung pada 1875.','Kirkland Hall es el centro administrativo de Vanderbilt. Mira la torre del reloj e imagina cómo en 1875 todas las aulas y laboratorios cabían en este edificio.'],
 wyatt:['The Wyatt Center has served as a center for educational technology. Under its dome is a circular hall, and the basement once housed a swimming pool.','Wyatt Center pernah menjadi pusat teknologi pendidikan. Di bawah kubahnya ada aula bundar, dan di lantai bawah tanahnya dulu ada kolam renang.','El Wyatt Center ha sido un centro de tecnología educativa. Bajo la cúpula hay un salón circular y en el sótano hubo una piscina.'],
 science:['This building brings together nanotechnology labs and the Wond’ry, where students turn ideas into prototypes. Opposite the Wond’ry, the VINSE windows offer a glimpse into the cleanroom.','Gedung ini menyatukan laboratorium nanoteknologi dan Wond’ry, tempat mahasiswa mewujudkan ide menjadi prototipe. Di seberang Wond’ry, jendela VINSE memperlihatkan bagian dalam ruang bersih penelitian.','Aquí están los laboratorios de nanotecnología y el Wond’ry, donde las ideas se convierten en prototipos. Enfrente, las ventanas de VINSE permiten ver la sala limpia de investigación.'],
 peabodylib:['Peabody Library supports education and human development research. Groups can meet in the first-floor café area. The Grand Reading Room is for quiet study.','Peabody Library mendukung penelitian di bidang pendidikan dan perkembangan manusia. Area kafe di lantai satu cocok untuk diskusi kelompok. Untuk membaca dengan tenang, pilih Grand Reading Room.','La biblioteca Peabody apoya la investigación en educación y desarrollo humano. Los grupos pueden reunirse en la cafetería de la primera planta. La Grand Reading Room se reserva para el estudio en silencio.'],
 alumni:['Alumni Hall opened in 1925 as Vanderbilt’s first student center. Today the Graduate School has offices on the first floor. Upstairs, the Memorial Room features two facing fireplaces.','Alumni Hall dibuka pada 1925 sebagai pusat kegiatan mahasiswa pertama Vanderbilt. Kini kantor Graduate School berada di lantai satu. Di lantai dua ada Memorial Room dengan dua perapian yang saling berhadapan.','Alumni Hall abrió en 1925 como el primer centro estudiantil de Vanderbilt. Hoy alberga oficinas de la Graduate School en la primera planta. Arriba, dos chimeneas se miran en la Memorial Room.']
};
const isGate=p=>!p||p.arrival||p===gateStart||(!p.record&&!Number.isInteger(p.i)&&!p.feature&&!insideGuide[p.id]);
const first=(text='')=>text.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿])/).find(v=>!v.includes('?'))||'';
export function tourText(p,lang=1){
 if(p?.outside)return p.info[lang];
 if(isGate(p))return entrance[lang];
 const stop=p.summary&&!p.record&&Number.isInteger(p.i);
 const id=stop?subjects[p.i]:p.id||p.feature;
 if(focus[id]&&(!stop||![2,6,9,11,23].includes(p.i)))return focus[id][lang];
 const brief=(p.record?.short||p.summary||p.info)?.[lang]||'';
 const inside=insideGuide[id]?.facts[lang]||'';
 const detail=stop?byId[id]?.record?.short[lang]:p.record?.more?.[lang];
 const useRecord=['benton','owen','hank','magnolia','carmichael','kissam','slc','peabodyadmin','rec'].includes(id);
 const line=stop?[2,5,6,7,9,11,14,19,20,21,23,24].includes(p.i)?'':first(detail||inside):useRecord?first(detail):first(inside||detail);
 const name=p.record?.name||p.name;
 if(id==='wilson'||id==='mayborn'||id==='cohen')return name+'. '+p.record.more[lang];
 const body=[brief,(brief.length+line.length<225?line:'')].filter(Boolean).join(' ')||inside;
 return (name&&!body.startsWith(name)?name+'. ':'')+body
}
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,text,cl='')=>'<a href="'+esc(url)+'" class="'+cl+'" target="_blank" rel="noopener noreferrer">'+text+icon('out')+'</a>';
const two=i=>String(i).padStart(2,'0');
const contexts={
 0:['West End Avenue','West End Avenue','West End Avenue'],
 2:['By Alumni Hall','Di sisi Alumni Hall','Junto a Alumni Hall'],
 6:['Nearby · Furman Hall','Di dekatnya · Furman Hall','Cerca · Furman Hall'],
 9:['Nearby · One Magnolia Circle','Di dekatnya · One Magnolia Circle','Cerca · One Magnolia Circle'],
 11:['First-year housing · Hank Ingram House','Asrama S1 · Hank Ingram House','Residencia · Hank Ingram House'],
 23:['West Side Row','West Side Row','West Side Row']
};
const exterior=[
 'This view marks the West End Avenue entrance. A second stop on the tour takes you to Old Gym, where prospective students meet the admissions team.',
 'Pemandangan ini menunjukkan pintu masuk dari West End Avenue. Di perhentian kedua ada Old Gym, tempat calon mahasiswa bertemu dengan tim penerimaan.',
 'Esta vista muestra la entrada por West End Avenue. La segunda parada lleva al Old Gym, donde el equipo de admisiones recibe a futuros estudiantes.'
];
export function tourSheet(p,lang=1){
 const isPlace=!!p.record;
 const {entry,exact}=isPlace?viewFor(p):{entry:p,exact:true};
 const i=entry.i,id=isPlace?p.id:subjects[i];
 const guide=insideGuide[id],place=byId[id],record=p.record||place?.record;
 const picks=photos.filter(q=>q.stop===i+1&&q.path).reverse();
 const images=(exact?picks:[]).map(a=>({...a,real:true}));
 if(guide)images.push({path:'rooms/'+id+'.webp',title:(record?.name||p.name)+' · 3D',real:false});
 const description=isPlace?record.short[lang]:p.arrival?entrance[lang]:p.summary[lang];
 const material=record?.more?.[lang];
 const facts=p.outside?record.more[lang]:guide?.facts[lang]||exterior[lang];
 const context=!isPlace&&contexts[i]?.[lang];
 const address=(!context||isPlace)?record?.address:null;
 const sources=[...new Set([exact&&entry.source,guide?.url,record?.url,record?.url2].filter(Boolean))];
 const key=isPlace?'place:'+id:p.arrival?'gate':'tour:'+i;
 return {i,id,key,entry,exact,images,description,material,facts,context,address,sources,guide,
  name:isPlace?record.name:p.name,isPlace,google:(isPlace?p.google:!context&&place?.google)||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((p.arrival?'Old Gym':p.name)+', Vanderbilt University, Nashville, TN'),entrance:record?.isEntrance}
}

export function showTourSheet({p,lang,show,narrator,startImage=0,auto=true,back,backLabel,visit}){
 const t=(...a)=>a[lang];
 const d=tourSheet(p,lang),{entry,i,name,context,images,exact,guide}=d;
 const phrase=narrator?.text?.(d.key,tourText(p,lang))||tourText(p,lang);
 const panorama=exact?t('Open 360° panorama','Buka panorama 360°','Abrir panorama 360°'):t('Nearby panorama','Panorama sekitar','Panorama cercana');
 const imageLabel=img=>img.real?t('Reference photo','Foto referensi','Foto de referencia'):t('Simulated interior','Interior simulasi','Interior simulado');
 const media=images.map((img,n)=>'<button aria-pressed="false" data-take="'+n+'"><img src="'+esc(img.path)+'" alt=""><span>'+imageLabel(img)+(n&&img.real?' '+(n+1):'')+'</span></button>').join('');
 const title=d.isPlace?t('Building guide','Panduan gedung','Guía del edificio'):p.arrival?'West End Avenue':t('Stop','Lokasi','Parada')+' '+two(i+1)+' / 25';
 const extras=guide?.panorama?link(guide.panorama,icon('home')+t('Inside · Virtual tour','Tur virtual interior','Visita del interior'),'visitRooms'):'';
 const links=d.sources.map((url,n)=>link(url,d.sources.length>1?t('Source ','Sumber ','Fuente ')+(n+1):t('Source','Sumber','Fuente'))).join('')+
  (exact&&entry.video?link(entry.video,t('Video','Video','Vídeo')):'')+(d.google?link(d.google,'Google Maps'):'');
 const extra=content=>content?.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿])/).filter(v=>!phrase.includes(v)).join(' ');
 const isGym=d.id==='admissions';
 const isAlumni=d.id==='alumni';
 const aside=isGym||(!d.isPlace&&lang===1&&[2,6,7,8,11,14,17,19,20,21,23].includes(d.i))?'':extra(d.description);
 const facts=isGym?t(
  'Built in 1880, the Old Gym now serves undergraduate visitors. For scholarship questions, continue to the nearby financial aid office.',
  'Old Gym dibangun pada 1880. Saat berkunjung, kamu bisa menanyakan proses penerimaan S1 di sini. Untuk informasi beasiswa, lanjutkan ke kantor bantuan keuangan di dekatnya.',
  'El Old Gym se construyó en 1880. Aquí puedes preguntar por las admisiones de grado. Para conocer las becas, visita la oficina de ayuda económica cercana.'
 ):extra(d.facts);
 const detail=isAlumni||p.outside?'':extra(d.material);
 const chapter=chapterFor(p,lang);
 const topic=p.outside?t('Around here','Di sekitar sini','Alrededores'):context||t('Inside the building','Di dalam gedung','En el edificio');
 show('<article class="visitSheet">'+
  '<figure class="visitImage"><img id="visitPhoto" alt=""><figcaption id="visitBadge"></figcaption></figure>'+
  '<div class="visitCopy"><div class="eyebrow">'+title+'</div><h3>'+esc(name)+'</h3>'+
  (d.address?'<div class="visitStreet">'+icon('pin')+esc((d.entrance?t('Entrance near ','Pintu masuk dekat ','Entrada cerca de '):'')+d.address)+'</div>':'')+
  '<div class="visitAudio"><button id="visitVoice" aria-pressed="false">'+icon('sound')+'<span>'+t('Listen to the guide','Dengarkan pemandu','Escuchar la guía')+'</span><b>'+t('Stop','Hentikan','Detener')+'</b></button><span id="visitStatus" role="status"></span></div>'+
  (chapter?'<div class="campusChapter">'+chapter.paragraphs.map((line,i)=>'<p'+(i?'':' id="visitDescription"')+'>'+esc(line)+'</p>').join('')+chapterLinks(p,lang)+'</div>':
  '<p id="visitDescription">'+esc(phrase)+'</p>'+
  (aside?'<p class="visitAside">'+esc(aside)+'</p>':'')+
  (facts?'<h4>'+esc(topic)+'</h4><p>'+esc(facts)+'</p>':'')+
  (detail?'<p>'+esc(detail)+'</p>':''))+
  '<div class="visitActions">'+(exact&&!p.arrival?link(entry.link,icon('sphere')+'<span>'+panorama+'<small>YouVisit</small></span>','visit360'):'')+extras+'</div>'+
  (photoAt(p)?.remote?compareCard(p,lang,true):'')+'<div class="visitSources">'+links+'</div></div>'+
  '<div class="visitGallery">'+(images.length>1?'<div class="visitImages">'+media+'</div>':'')+'<div id="visitCredit"></div></div>'+
  '<footer><button class="neutral" id="returnTour">'+icon('left')+esc(backLabel)+'</button>'+
  (visit?'<button id="visitStart" class="primary">'+icon('walk')+t('Tour from here','Mulai tur dari sini','Iniciar aquí')+'</button>':'')+'</footer></article>','visitDialog');
 const $=id=>document.getElementById(id);
 function select(n){
  const img=images[n]||images[0];
  if(!img){document.getElementById('visitPhoto').parentElement.hidden=true;return}
  $('visitPhoto').dataset.type=img.real?'photo':'model';$('visitPhoto').src=img.path;$('visitPhoto').alt=img.title;
  $('visitBadge').textContent=imageLabel(img);
  document.querySelectorAll('[data-take]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.take===n));
  $('visitCredit').innerHTML=img.real?link(img.source,esc(img.author))+' · '+(img.licenseUrl?link(img.licenseUrl,esc(img.license)):esc(img.license)):
   t('An illustration of a space in the game. The actual layout may differ.','Contoh ruang dalam gim. Tata ruang sebenarnya bisa berbeda.','Ejemplo del juego. La distribución real puede variar.')
 }
 select(startImage);
 for(const b of document.querySelectorAll('[data-take]'))b.onclick=()=>select(+b.dataset.take);
 $('returnTour').onclick=back;
 if(visit)$('visitStart').onclick=visit;
 const button=$('visitVoice'),status=$('visitStatus');
 button.closest?.('dialog')?.classList.toggle('manualGuide',!auto);
 narrator?.bindFull?.(d.key,button.parentElement,status,[phrase,aside,facts,detail].filter(Boolean));
 const transcript=button.parentElement?.querySelector('[data-guide-script]');
 if(!chapter&&transcript&&!transcript.hidden&&transcript.textContent.trim()===phrase.trim())$('visitDescription').hidden=true;
 const unavailable=()=>{status.textContent=t('Audio unavailable. Read the guide below.','Audio tidak tersedia. Silakan baca panduan di bawah.','Audio no disponible. Lee la guía abajo.')};
 const listen=automatic=>{
  status.textContent='';
  if(!narrator)return unavailable();
  narrator.play(d.key,phrase,{button,auto:automatic,onUnavailable:unavailable})
 };
 button.onclick=()=>narrator?.isPlaying(d.key)?narrator.stop():listen(false);
 if(auto)listen(true)
}
