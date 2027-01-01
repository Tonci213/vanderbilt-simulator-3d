import {primeMedia} from './audioActivation.js';
import {autoGuide,guideControls,attachGuide} from './fullGuide.js';
import {guideId,personalClip,warmLibrary,catalogue} from './audioStudio.js';
import {recording} from './stopVoice.js';
// The same script is used by the caption, the nearby card and the photo sheet.
const guides={
 "0": "Di pintu masuk kampus di West End Avenue, patung perunggu Cornelius Vanderbilt menyambut pengunjung sejak tahun 1986.",
 "1": "Dulu, mahasiswa berolahraga di Old Gym. Sekarang, calon mahasiswa bisa memulai kunjungan kampus dan mencari informasi pendaftaran di sini.",
 "2": "Ini Alumni Lawn. Mahasiswa sering bertemu di lapangan ini untuk bersantai, atau menikmati konser saat festival Rites of Spring.",
 "3": "Perhatikan pohon ginkgo di dekat pintu asrama Ingram. Bentuk bangunan ini sengaja disesuaikan agar pohon tua itu tetap tumbuh.",
 "5": "Di antara asrama Warren dan Moore ada Kissam Center. Penghuni kedua asrama biasa makan bersama dan mengikuti seminar kecil di sana.",
 "6": "Di Bishops Commons, coba perhatikan pohon katalpa berbatang pilin. Daunnya berbentuk hati, dan bunga putihnya mirip lonceng kecil.",
 "7": "Ini Benson Hall, tempat mahasiswa belajar bahasa Inggris dan sejarah. Bahan bangunan lokal digunakan saat bagian dalamnya direnovasi.",
 "8": "Central Library menyimpan koleksi seni, humaniora, dan ilmu sosial. Di sela waktu belajar, kamu juga bisa melihat pameran pilihan pustakawan.",
 "9": "Ini Magnolia Lawn. Dari sini, kamu bisa melihat deretan pohon ek putih yang membingkai jalur utama di kampus Peabody.",
 "11": "Selamat datang di Ingram Commons. Mahasiswa tahun pertama tinggal di sepuluh asrama, masing-masing bersama seorang dosen yang juga tinggal di sana.",
 "12": "Di Commons Center, mahasiswa tahun pertama bisa makan, belajar, atau bertemu teman baru. Ada pula ruang untuk makan bersama dosen.",
 "13": "Di Blair School of Music, mahasiswa belajar musik dan tampil di panggung. Salah satu ruang pertunjukannya adalah Ingram Hall.",
 "14": "Di Rec Center, mahasiswa bisa berenang, bermain boling, atau mencoba memanjat dinding rendah tanpa tali.",
 "16": "Di Featheringill Hall, mahasiswa teknik membawa rancangan dari studio desain ke bengkel. Di sela praktikum, mereka sering berkumpul di atrium.",
 "17": "Ini FirstBank Stadium, tempat tim sepak bola Amerika Vanderbilt bertanding. Di sebelahnya ada Hawkins Field, stadion untuk tim bisbol kampus.",
 "18": "Memorial Gym adalah kandang tim basket Vanderbilt. Lihat posisi lapangannya yang ditinggikan, dengan bangku kedua tim di belakang ring.",
 "19": "Di samping asrama Zeppos, ada West End Tower yang menjulang sembilan belas lantai. Dari atas, terlihat pusat kota Nashville.",
 "20": "Vanderbilt Bookstore menyediakan buku kuliah dan perlengkapan belajar. Di sini kamu juga bisa menemukan sweter dan suvenir khas kampus.",
 "21": "Di studio seni ini, mahasiswa dapat memamerkan karya mereka di Student Gallery, baik secara mandiri maupun bersama teman sekelas.",
 "22": "Student Life Center menyediakan layanan karier bagi mahasiswa. Di dalam gedung ini juga ada Commodore Ballroom untuk acara besar kampus.",
 "23": "Selamat datang di kawasan West End. Beberapa jalur teduh yang kini menghubungkan asrama di sini dulunya dipakai untuk parkir mobil.",
 "24": "Di Rand, mahasiswa sering makan siang bersama. Dari ruang makan, kamu bisa berjalan ke galeri seni atau menonton film di Sarratt Cinema.",
 "benton": "Benton Chapel menjadi tempat ibadah dan acara kampus. Di lantai bawah, ada ruang yang lebih kecil untuk berdoa dan merenung.",
 "buttrick": "Di Buttrick Hall, kamu bisa menemukan kantor dosen Kajian Asia. Dahulu, gedung ini dirancang untuk pembelajaran biologi.",
 "furman": "Furman Hall berhadapan dengan Wilson Hall. Di gedung ini, kamu bisa menemukan pusat bahasa Vanderbilt di lantai bawah.",
 "wilson": "Di Wilson Hall, peneliti psikologi mempelajari perilaku manusia. Salah satu alat di laboratoriumnya bisa melacak arah pandangan mata.",
 "neely": "Neely Auditorium dulunya sebuah kapel. Sekarang, mahasiswa menggunakan ruang ini untuk kuliah, berlatih teater, dan menggelar pertunjukan.",
 "law": "Perpustakaan di sekolah hukum Vanderbilt menyediakan bilik belajar pribadi. Di lantai atas, mahasiswa bisa membaca dengan tenang.",
 "owen": "Ini sekolah manajemen Owen. Selain ruang kuliah, ada pusat kewirausahaan dan halaman tempat mahasiswa bertemu saat jeda kelas.",
 "hawkins": "Hawkins Field dibangun khusus untuk tim bisbol Vanderbilt. Di tepi lapangan, ada gedung dua lantai dengan fasilitas latihan tim.",
 "magnolia": "Di One Magnolia Circle ada Departemen Pendidikan Khusus, Vanderbilt Kennedy Center, dan sebuah sekolah bernama Susan Gray School.",
 "peabodyadmin": "Ini gedung administrasi Peabody. Di ruang 215, mahasiswa bisa menanyakan perpindahan jurusan, transfer kredit, atau syarat kelulusan.",
 "mayborn": "Mayborn terhubung dengan gedung di 6 Magnolia Circle. Di kompleks ini, calon guru bisa berlatih mengajar di ruang observasi digital.",
 "cohen": "Cohen Memorial Hall menjadi rumah bagi museum seni Vanderbilt. Galeri di lantai dua bisa dikunjungi tanpa biaya masuk.",
 "hank": "Ini Hank Ingram House, salah satu asrama mahasiswa tahun pertama. Di sini, dua atau tiga mahasiswa bisa berbagi satu kamar.",
 "stevenson": "Kompleks Stevenson mencakup gedung matematika, biologi molekuler, dan kimia. Di perpustakaan sains dan teknik, tersedia tempat belajar kelompok.",
 "rothschild": "Di bawah asrama Rothschild College ada teater kecil. Ruangan dengan tujuh puluh enam kursi ini juga dipakai untuk kuliah umum dan pemutaran film.",
 "carmichael": "Asrama Carmichael dibuka pada Agustus 2024. Selain tempat tinggal mahasiswa, di sini juga tersedia pusat konferensi.",
 "bcc": "Di Black Cultural Center, mahasiswa bisa belajar dan mengikuti diskusi tentang sejarah serta budaya masyarakat Afrika dan Afrika Amerika.",
 "divinity": "Di Divinity School, mahasiswa mempelajari teologi. Di kompleks ini, ada ruang pertemuan yang juga berfungsi sebagai kapel.",
 "wellness": "Center for Student Wellbeing menawarkan pendampingan akademik dan dukungan teman sebaya. Mahasiswa dapat membahas cara mengatur waktu belajar di sini.",
 "curb": "Di gedung ini ada Writing Studio. Mahasiswa bisa memesan sesi konsultasi untuk membahas instruksi tugas atau memperbaiki draf tulisan."
};
const aliases={admissions:1,ingram:3,kissam:5,benson:7,library:8,commons:12,blair:13,rec:14,feather:16,stadium:17,memorial:18,zeppos:19,bookstore:20,studio:21,slc:22,westrow:23,rand:24};

// Proximity can start local tracks only. External guides require a click.
export function createNarrator({lang,canPlay,guide,unmute,enabled=()=>true}){
 function text(key,original){
  if(lang()!==1||!key.startsWith('tour:')&&!key.startsWith('place:'))return original;
  const name=key.split(':')[1];
  return guides[aliases[name]??name]||original
 }

 let a=null,serial=0,current='',paused=false,control=null,nearKey='',arrival=0,read=false,nearEngaged=false;
 let advance=null,finished='',ui,boundKey='',boundLang=-1,automatic=false,retry=null,resumePage=null;
 const source=id=>personalClip(id,lang())?'personal':recording(id)?'recording':'external';
 const isPlaying=key=>!!current&&!paused&&(!key||current===key);
 const panel=key=>key===boundKey&&boundLang===lang()?ui:null;
 function report(key){
  if(current!==key||!a)return;
  panel(key)?.progress(Number(a.currentTime)||0,Number(a.duration))
 }
 function pause(key){
  if(!isPlaying(key))return;
  paused=true;a?.pause();control?.setAttribute?.('aria-pressed','false');panel(key)?.status('paused')
 }
 function stop(mode='ready'){
  const host=panel(current);
  finished=mode==='ended'?current:'';
  serial++;retry=resumePage=null;current='';paused=automatic=false;
  control?.setAttribute?.('aria-pressed','false');control=null;
  if(a){a.onended=a.onerror=a.onloadedmetadata=a.ontimeupdate=null;a.pause()}
  host?.status(mode)
 }
 function bindFull(key,host,note,lines=[],onComplete=null){
  if(!host?.insertAdjacentHTML||!canPlay())return;
  const id=guideId(key);
  if(!catalogue().some(p=>p.id===id))return;
  host.querySelector?.('.fullGuide')?.remove?.();
  host.insertAdjacentHTML('beforeend',guideControls());
  boundKey=key;boundLang=lang();advance=onComplete;
  const l=boundLang;
  ui=attachGuide(host,l,{
   unmute,
   playing:()=>isPlaying(key),
   stop:()=>pause(key),
   autoOff(){if(automatic&&current===key)stop()},
   start(){
    if(note)note.textContent='';
    play(key,lines?.join(' ')||'',{resume:true})
   },
   seek(value){if(!a||!Number.isFinite(value)||!Number.isFinite(a.duration))return;
    if(finished===key&&value<a.duration){current=key;paused=true;finished='';ui.status('paused')}
    if(current===key){a.currentTime=Math.min(a.duration,Math.max(value,0));report(key)}}
  });
  ui.setSource(source(id));
  if(!enabled())ui.status('muted');
  if(current===key){ui.status(paused?'paused':'speaking');report(key)}
 }
 function prime(allowRetry=true){
  if(typeof Audio==='undefined'||!enabled()||!canPlay()||globalThis.document?.hidden)return;
  if(retry){if(allowRetry){const playAgain=retry;retry=null;playAgain()}return}
  if(!current&&autoGuide())primeMedia(a??=new Audio());
 }
 function play(key,line,{auto=false,button,onUnavailable,resume=false,ready=false}={}){
  if(!key||!canPlay()||auto&&!autoGuide())return false;
  const host=panel(key);
  if(!enabled()){host?.status('muted');return false}
  const id=guideId(key);
  // On a gallery deep link, IndexedDB may not have been opened by the lobby.
  if(auto&&!ready&&globalThis.indexedDB&&!personalClip(id,lang())){
   stop();const token=serial,l=lang();
   warmLibrary().then(()=>{if(token===serial&&l===lang()&&!document.hidden)play(key,line,{auto,button,onUnavailable,ready:true})});
   return true
  }
  const mine=personalClip(id,lang()),src=mine||recording(id);
  const keep=resume&&current===key&&paused&&a;
  if(!keep)stop();
  host?.setSource(source(id));
  if(!src){
   if(auto)return false;
   if(!guide){onUnavailable?.();return false}
   guide(key,text(key,typeof line==='function'?line():line));return true
  }
  if(typeof Audio==='undefined'){host?.status('error');onUnavailable?.();return false}
  a??=new Audio();a.muted=false;
  current=key;automatic=auto;paused=false;control=button||control;
  control?.setAttribute?.('aria-pressed','true');
  if(nearKey===id+'/'+lang())read=true;
  const token=++serial;
  const update=()=>{if(token===serial)report(key)};
  a.onloadedmetadata=a.ontimeupdate=update;
  a.onended=()=>{
   if(token!==serial||paused)return;
   const complete=panel(key)===host&&host&&advance;
   update();stop('ended');
   if(complete&&autoGuide()&&!globalThis.document?.hidden)complete()
  };
  const fail=error=>{
   if(token!==serial||paused)return;
   stop('error');
   if(error?.name==='NotAllowedError'){
    const originalLang=lang();
    retry=()=>{if(lang()===originalLang)play(key,line,{auto,button,onUnavailable,ready:true})}
   }else if(!host&&!auto)onUnavailable?.()
  };
  a.onerror=fail;
  if(!keep)a.src=src;
  host?.status(mine?'personal':'speaking');update();
  try{a.play()?.catch(fail)}catch{fail()}
  return true
 }
 function near(key,line,t,{engaged=true,...opts}={}){
  const k=key?guideId(key)+'/'+lang():'';nearEngaged=!!k&&engaged;
  if(nearKey!==k){
   const previous=nearKey;nearKey=k;arrival=t;read=false;retry=null;
   if(current&&(!key||guideId(current)!==guideId(key)||previous&&previous!==k))stop();
   if(current)read=true
  }
  if(!nearEngaged){arrival=t;retry=null;if(current&&automatic){stop();read=true}return}
  if(!k||read||!canPlay()||!enabled()||!autoGuide()||t-arrival<1.65)return;
  read=true;
  const token=serial;
  warmLibrary().then(()=>{if(token===serial&&nearKey===k&&nearEngaged&&!globalThis.document?.hidden)play(key,line,{...opts,auto:true,ready:true})})
 }
 function suspend(){
  if(!isPlaying(current))return;
  const key=current,auto=automatic,target=control;
  pause(key);
  resumePage=()=>{if(paused&&current===key)play(key,'',{auto,button:target,resume:true,ready:true})}
 }
 function restore(){const pending=resumePage;resumePage=null;if(enabled()&&canPlay())pending?.()}
 return {text,play,stop,prime,suspend,restore,get blocked(){return !!retry},bindFull,reset(){stop();nearKey='';read=false},near,isPlaying,
  replay:(key,line,t,opts)=>play(key,line,opts)}
}
