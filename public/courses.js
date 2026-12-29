import {icon} from './icons.js';
export const courses=[
 ['Learning design','Desain pembelajaran','Diseño educativo'],
 ['Computer science','Ilmu komputer','Informática'],
 ['Communication','Komunikasi','Comunicación']
];
// Each brief has four independent decisions, one point each. The first character
// of an item is the answer key. It is never displayed before the review.
const assignments=[
 [
  ['First prototype|Prototipe pertama|Primer prototipo',
   'Two children try your reading game. You want to learn where they get stuck without nudging them.|Dua anak mencoba gim bacaanmu. Cari tahu bagian yang membuat mereka bingung tanpa mengarahkan jawaban.|Dos niños prueban tu juego de lectura. Averigua dónde se pierden sin orientar sus respuestas.',
   '+Ask “What would you do next?”|Tanya “Setelah ini kamu mau apa?”|Pregunta «¿Qué harías ahora?»',
   '-Point out the correct button first.|Tunjuk dulu tombol yang benar.|Indica primero el botón correcto.',
   '-Ask “This is easy, right?”|Tanya “Ini gampang, kan?”|Pregunta «Es fácil, ¿verdad?»',
   '+Note where each child pauses.|Catat kapan tiap anak ragu.|Anota cuándo duda cada niño.',
   'A neutral prompt and a close look at pauses reveal problems a hint might hide.|Pertanyaan netral dan catatan saat anak ragu membantu menemukan kesulitan yang bisa tertutup oleh petunjuk.|Una pregunta neutral y las pausas revelan dificultades que una pista podría ocultar.'],
  ['A lesson for everyone|Materi untuk semua|Una lección para todos',
   'Your lesson uses a silent map and spoken directions. One student uses a screen reader and another cannot hear the audio.|Materimu memakai peta dan petunjuk suara. Seorang siswa memakai pembaca layar, siswa lain tidak bisa mendengar audionya.|Tu clase usa un mapa e instrucciones orales. Un estudiante usa lector de pantalla y otro no oye el audio.',
   '-Describe the route only by line color.|Jelaskan rute hanya dengan warna garis.|Explica la ruta solo por colores.',
   '+Provide written directions with landmarks.|Sediakan rute tertulis dengan penanda lokasi.|Incluye la ruta escrita con puntos de referencia.',
   '+Add accurate captions to the video.|Tambahkan takarir video yang akurat.|Añade subtítulos precisos al vídeo.',
   '-Put all instructions in a screenshot.|Simpan semua petunjuk sebagai tangkapan layar.|Pon todo el texto en una captura de pantalla.',
   'Readable text, captions and named landmarks make the same information available in different ways.|Teks yang dapat dibaca perangkat, takarir, dan nama tempat memberi beberapa cara memahami informasi yang sama.|Texto accesible, subtítulos y lugares identificables ofrecen distintas formas de entender la información.'],
  ['Team studio|Kerja kelompok|Taller en equipo',
   'A teammate has a shift during your only in-person meeting. The group still needs their ideas before choosing a design.|Temanmu harus bekerja saat rapat tatap muka. Kelompok tetap membutuhkan idenya sebelum memilih desain.|Un compañero trabaja durante la única reunión presencial. Necesitan sus ideas antes de elegir el diseño.',
   '+Invite sketches before the meeting.|Minta sketsa sebelum rapat.|Pide bocetos antes de la reunión.',
   '-Give them only the printing tasks.|Beri dia tugas mencetak saja.|Déjale solo la impresión.',
   '+Keep the vote open until after their shift.|Tunggu sampai giliran kerjanya selesai untuk menutup pemungutan suara.|Mantén la votación abierta hasta que termine su turno.',
   '-Take silence as agreement.|Anggap diam berarti setuju.|Interpreta el silencio como aprobación.',
   'Invite input before the decision. Sharing notes afterward helps, but it cannot replace a chance to contribute.|Beri kesempatan menyampaikan ide sebelum keputusan dibuat. Membagikan notula setelah rapat saja belum cukup.|Invita a participar antes de decidir. Las actas ayudan, pero no sustituyen la oportunidad de contribuir.'],
  ['Honest results|Melaporkan hasil|Resultados honestos',
   'Six of eight learners finished a prototype. Your report includes a teaching idea from a journal article.|Enam dari delapan siswa menyelesaikan prototipe. Laporanmu memakai ide mengajar dari artikel jurnal.|Seis de ocho estudiantes terminaron el prototipo. Incluyes una idea de un artículo académico.',
   '-Report that all eight finished.|Tulis kedelapan siswa berhasil.|Afirma que terminaron los ocho.',
   '-Omit the citation after paraphrasing.|Hapus sitasi setelah memparafrasakan ide.|Omite la cita al parafrasear.',
   '+Report 75% and the sample size.|Laporkan 75% serta jumlah peserta.|Indica el 75 % y el tamaño de la muestra.',
   '+Cite the article near the borrowed idea.|Cantumkan sumber di dekat ide yang dipakai.|Cita el artículo junto a la idea prestada.',
   'Six divided by eight is 75%. Keep the sample visible and credit the source even when using your own words.|Enam dibagi delapan adalah 75%. Sertakan jumlah sampel dan sebutkan sumber meski memakai kata-kata sendiri.|Seis de ocho es el 75 %. Incluye la muestra y reconoce la fuente incluso al usar tus propias palabras.']
 ],
 [
  ['A study finder|Pencari teman belajar|Grupos de estudio',
   'Build a tool to match students by available time. It only needs weekly availability, not a live location.|Buat aplikasi untuk mencocokkan jadwal belajar. Kamu hanya perlu waktu luang mingguan.|Crea una herramienta para acordar sesiones de estudio. Solo necesitas la disponibilidad semanal.',
   '-Publish everyone’s full calendar.|Publikasikan kalender lengkap semua orang.|Publica todos los calendarios.',
   '+Let each student choose shared time slots.|Izinkan tiap mahasiswa memilih jam yang dibagikan.|Deja elegir qué horarios compartir.',
   '-Require live location all day.|Wajibkan berbagi lokasi sepanjang hari.|Exige ubicación en directo todo el día.',
   '+Let users remove their availability.|Sediakan cara menghapus waktu luang yang dibagikan.|Permite quitar los horarios compartidos.',
   'Matching only needs overlapping time slots. Collecting less personal information gives students more control.|Untuk mencocokkan jadwal cukup cari waktu yang sama. Batasi data pribadi agar mahasiswa bisa mengendalikan informasi mereka.|Solo necesitas franjas comunes. Pedir menos datos personales da más control al alumnado.'],
  ['The last seat|Kursi terakhir|La última plaza',
   'A lab has ten seats. The sign-up form accepts a group only if everyone fits. Review the tests.|Lab punya sepuluh kursi. Sistem menerima kelompok hanya jika semua anggotanya mendapat tempat. Periksa pengujiannya.|Hay diez plazas en el laboratorio. Un grupo solo entra si caben todos. Revisa las pruebas.',
   '+8 seated, 2 more. Accept.|Sudah 8, tambah 2. Terima.|Hay 8 y llegan 2. Aceptar.',
   '+10 seated, 1 more. Decline.|Sudah 10, tambah 1. Tolak.|Hay 10 y llega 1. Rechazar.',
   '-9 seated, 2 more. Accept.|Sudah 9, tambah 2. Terima.|Hay 9 y llegan 2. Aceptar.',
   '-9 seated, 1 more. Decline.|Sudah 9, tambah 1. Tolak.|Hay 9 y llega 1. Rechazar.',
   'Check the total after adding the entire group. Exactly ten fits. Eleven exceeds capacity.|Hitung jumlah setelah semua anggota ditambahkan. Tepat sepuluh masih muat. Sebelas melebihi kapasitas.|Suma todo el grupo. Diez caben exactamente y once superan el límite.'],
  ['Keyboard test|Uji papan ketik|Prueba de teclado',
   'Your course planner works with a mouse. Test whether a classmate can use it with just a keyboard.|Perencana kuliahmu bisa dipakai dengan tetikus. Uji apakah teman bisa memakainya hanya dengan papan ketik.|Tu planificador funciona con ratón. Comprueba si se puede usar solo con teclado.',
   '-Show the save button only on hover.|Tampilkan tombol simpan hanya saat kursor mendekat.|Muestra Guardar solo al pasar el ratón.',
   '+Try reaching every control using Tab.|Coba jangkau semua kontrol dengan Tab.|Prueba a llegar a cada control con Tab.',
   '+Show which control has focus.|Tandai kontrol yang sedang aktif.|Muestra qué control tiene el foco.',
   '-Allow only drag-and-drop to add classes.|Tambahkan kelas hanya dengan seret dan lepas.|Permite añadir clases solo arrastrándolas.',
   'Every action needs a reachable control and a visible focus indicator. Try completing the whole task without a mouse.|Setiap tindakan perlu kontrol yang bisa dijangkau dan penanda fokus yang jelas. Coba selesaikan tugas tanpa tetikus.|Cada acción necesita un control accesible y foco visible. Completa la tarea sin ratón.'],
  ['Code review|Tinjauan kode|Revisión de código',
   'Your instructor allows discussion, but the final program must be your own work. A friend shares their solution.|Dosen mengizinkan diskusi, tetapi program akhir harus hasil kerjamu sendiri. Teman membagikan solusinya.|Puedes debatir ideas, pero debes programar por tu cuenta. Un amigo comparte su solución.',
   '+Talk through the algorithm together.|Diskusikan alur algoritma bersama.|Debate el algoritmo con tu amigo.',
   '-Copy the solution and rename variables.|Salin kode lalu ganti nama variabel.|Copia y cambia los nombres de las variables.',
   '-Submit their program with a thank-you note.|Kumpulkan program teman dengan ucapan terima kasih.|Entrega su programa con un agradecimiento.',
   '+Write your version and explain each step.|Tulis versimu dan jelaskan tiap langkah.|Escribe tu versión y explica cada paso.',
   'The brief allows ideas to be shared. Giving credit does not override the requirement to write the program yourself.|Tugas ini mengizinkan berbagi ide. Meski mencantumkan sumber, kamu tetap harus menulis program sendiri.|Aquí se pueden compartir ideas. Dar crédito no reemplaza el requisito de programar por tu cuenta.']
 ],

 [
  ['Breaking news?|Kabar terbaru?|¿Última hora?',
   'A forwarded screenshot claims the library will close early tomorrow. You write the campus newsletter.|Tangkapan layar yang beredar menyebut perpustakaan tutup lebih awal besok. Kamu menulis buletin kampus.|Una captura reenviada dice que la biblioteca cerrará temprano mañana. Escribes el boletín del campus.',
   '+Find the original library announcement.|Cari pengumuman asli dari perpustakaan.|Busca el aviso original de la biblioteca.',
   '-Treat reposts as independent sources.|Hitung unggahan ulang sebagai sumber terpisah.|Cuenta cada reenvío como fuente independiente.',
   '+Check the date and library branch.|Periksa tanggal dan cabang perpustakaannya.|Comprueba la fecha y la sede.',
   '-Publish first and verify later.|Terbitkan sekarang dan periksa nanti.|Publica primero y verifica después.',
   'Many reposts can trace back to one outdated image. Verify the original source, place and date before sharing.|Banyak unggahan bisa berasal dari satu foto lama. Periksa sumber, tempat, dan tanggal sebelum membagikan kabar.|Muchos reenvíos pueden venir de una foto antigua. Verifica fuente, lugar y fecha antes de publicar.'],
  ['An interview|Wawancara|Una entrevista',
   'A classmate agrees to talk about homesickness but wants to stay anonymous. Choose how to prepare the story.|Temanmu bersedia bercerita tentang rindu rumah, tetapi ingin identitasnya dirahasiakan. Pilih cara menulis kisahnya.|Una compañera acepta hablar de cuánto extraña su hogar pero pide anonimato. Prepara la historia.',
   '-Post a recognizable photo.|Unggah foto yang memperlihatkan wajahnya.|Publica una foto reconocible.',
   '+Ask what details may be shared.|Tanyakan detail mana yang boleh dibagikan.|Pregunta qué detalles se pueden compartir.',
   '-List their exact dorm room.|Sebutkan nomor kamar asramanya.|Incluye el número de su habitación.',
   '+Check that the final quote preserves meaning.|Pastikan kutipan akhir tetap sesuai maksudnya.|Comprueba que la cita mantiene el sentido.',
   'A room number or photograph can reveal a person without naming them. Respect the limits they set.|Foto atau nomor kamar dapat mengungkap identitas meski nama disamarkan. Hormati batas yang disepakati.|Una foto o habitación puede revelar la identidad sin dar el nombre. Respeta los límites acordados.'],
  ['Open invitation|Undangan terbuka|Invitación abierta',
   'Your team is promoting a student event. Some students use screen readers and many are new to campus.|Timmu mempromosikan acara mahasiswa. Sebagian memakai pembaca layar dan banyak yang baru mengenal kampus.|Tu equipo anuncia un evento. Algunos usan lectores de pantalla y muchos son nuevos en el campus.',
   '-Leave the time only on the poster image.|Cantumkan waktu hanya pada gambar poster.|Deja la hora solo en la imagen.',
   '-Identify the venue by an inside joke.|Gunakan julukan yang hanya dipahami panitia.|Nombra el lugar con una broma privada.',
   '+Write out the building name and room.|Tulis nama gedung dan nomor ruangan.|Escribe el nombre del edificio y la sala.',
   '+Include a descriptive registration link.|Sertakan tautan yang bertuliskan “Daftar acara”.|Incluye un enlace llamado «Inscríbete al evento».',
   'A plain-text time, exact location and clearly named link help everyone act on the invitation.|Waktu dalam teks, lokasi yang jelas, dan tautan yang deskriptif memudahkan semua orang mengikuti acara.|Una hora en texto, un lugar exacto y un enlace claro facilitan la participación.'],
  ['The survey headline|Judul berita survei|Titular de la encuesta',
   'Twelve of twenty students in one club prefer evening meetings. Choose accurate claims for your story.|Dua belas dari dua puluh anggota satu klub lebih suka rapat malam. Pilih klaim yang akurat untuk beritamu.|Doce de veinte miembros de un club prefieren reunirse por la noche. Elige afirmaciones precisas.',
   '+60% of this group chose evenings.|60% kelompok ini memilih malam.|El 60 % del grupo eligió la noche.',
   '+This survey covered one club.|Survei ini mencakup satu klub.|La encuesta incluyó un club.',
   '-Most Vanderbilt students prefer evenings.|Mayoritas mahasiswa Vanderbilt memilih malam.|La mayoría de Vanderbilt prefiere la noche.',
   '-Evening meetings improve grades.|Rapat malam meningkatkan nilai.|Reunirse de noche mejora las notas.',
   'The survey measured preferences in one group. It cannot establish a campus-wide preference or an effect on grades.|Survei mengukur pilihan satu kelompok. Hasilnya belum mewakili seluruh kampus atau membuktikan pengaruh pada nilai.|Solo se midió la preferencia de un grupo. No demuestra qué prefiere todo el campus ni un efecto en las notas.']
 ]
];

export function playCourse({track,season,show,tr,back,done}){
 const a=assignments[track][season],local=s=>tr(...s.split('|'));
 const choices=a.slice(2,6).map(s=>({text:local(s.slice(1)),valid:s[0]==='+'}));
 const labels=[tr('Keep','Sesuai','Mantener'),tr('Revise','Revisi','Revisar')];
 const title=tr(...courses[track]),seasonKey='book';
 const answers=Array(4).fill(null);
 let graded=false,score=0,closed=false;
 show('<section class="cuAssignment" data-track="'+track+'">'+
  '<div class="cuArt"><div class="cuCourse">'+icon(seasonKey)+title+' · '+(season+1)+' / 4</div><h3>'+local(a[0])+'</h3></div>'+
  '<div class="cuWork"><p>'+local(a[1])+'</p>'+
  '<div class="cuInfo"><b>'+tr('Keep a useful idea. Revise one that needs work.','Pilih Sesuai jika idenya membantu, atau Revisi jika perlu diubah.','Elige Mantener si ayuda o Revisar si necesita cambios.')+'</b><output aria-live="polite">0 / 4</output></div>'+
  '<div class="cuItems">'+choices.map((item,i)=>'<div class="cuItem"><span>'+item.text+'</span><div role="group" aria-label="'+item.text+'">'+labels.map((name,j)=>'<button type="button" data-row="'+i+'" data-answer="'+j+'" aria-pressed="false">'+name+'</button>').join('')+'</div></div>').join('')+'</div>'+
  '<div class="cuReview" role="status" hidden></div>'+
  '<div class="cuButtons"><button type="button" class="neutral cuBack">'+tr('Back','Kembali','Volver')+'</button><button type="button" class="primary cuSubmit" disabled>'+tr('Submit','Kumpulkan','Entregar')+'</button></div>'+
  '<small>'+tr('Practice assignment · game grades only','Tugas latihan · nilai hanya untuk permainan','Ejercicio · notas solo del juego')+'</small></div></section>','coursePanel');
 const root=document.querySelector('.cuAssignment'),submit=root.querySelector('.cuSubmit'),cancel=root.querySelector('.cuBack'),count=root.querySelector('output');
 const rows=[...root.querySelectorAll('.cuItem')];
 for(const button of root.querySelectorAll('[data-answer]'))button.onclick=()=>{
  if(graded||closed)return;
  const row=Number(button.dataset.row),answer=Number(button.dataset.answer);
  answers[row]=answer;
  for(const el of rows[row].querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===button));
  const n=answers.filter(ans=>ans!==null).length;
  count.textContent=n+' / 4';submit.disabled=n!==4;
  rows[row].classList.add('cuPicked');
  const next=rows[answers.findIndex(a=>a===null)];
  if(next&&next.getBoundingClientRect().bottom>innerHeight-90)next.scrollIntoView({behavior:'smooth',block:'center'});
 };
 cancel.onclick=()=>{if(!closed&&!graded){closed=true;back()}};
 submit.onclick=()=>{
  if(closed||answers.includes(null))return;
  if(graded){closed=true;done(score);return}
  graded=true;
  rows.forEach((row,i)=>{
   const correct=choices[i].valid?0:1;
   if(answers[i]===correct)score++;
   for(const b of row.querySelectorAll('button')){
    b.disabled=true;
    if(Number(b.dataset.answer)===correct){b.classList.add('cuRight');b.innerHTML=icon('check')+labels[correct]}
    else if(Number(b.dataset.answer)===answers[i])b.classList.add('cuWrong');
   }
  });
  count.textContent=tr('Grade','Nilai','Nota')+' '+score+' / 4';
  const review=root.querySelector('.cuReview');review.hidden=false;
  review.innerHTML='<strong>'+count.textContent+'</strong>'+local(a[6]);
  cancel.hidden=true;submit.textContent=tr('Record grade','Simpan nilai','Guardar nota');
  submit.scrollIntoView({block:'nearest'});
 };
}
