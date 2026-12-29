// Each pair follows the two choices in stories.js. Each line is EN | ID | ES.
const tips = [
  [
    'New here too? Pick one spot at Rand where you and a classmate can meet again.|Sama-sama baru di kampus? Sepakati satu tempat di Rand untuk bertemu lagi.|¿Acaban de llegar al campus? Elijan un punto en Rand para volver a encontrarse.',
    'At Old Gym, find the gate on your map and face the same way as your route before you walk.|Di Old Gym, cari gerbang di peta. Sebelum melangkah, hadapkan badan searah jalur yang kamu pilih.|En Old Gym, busca la entrada en el mapa y mira hacia el inicio de tu ruta antes de caminar.'
  ],
  [
    'Before buying lunch at Rand, check your budget. Then ask the group, “Is this seat free?”|Sebelum beli makan di Rand, cek anggaranmu. Lalu sapa teman semeja, “Kursi ini kosong?”|Antes de comprar el almuerzo en Rand, revisa tu presupuesto. Luego pregunta al grupo «¿Está libre esta silla?».',
    'Bring a packed lunch to Rand and invite a friend to share a table before your shift.|Bawa bekal ke Rand dan ajak teman makan bersama sebelum giliran jagamu mulai.|Lleva el almuerzo a Rand e invita a alguien a compartir la mesa antes de tu turno.'
  ],
  [
    'At the library, group returns by the letters on the spine before you sort the numbers.|Di perpustakaan, kelompokkan buku menurut huruf pada label punggungnya, lalu urutkan angkanya.|En la biblioteca, agrupa los libros por las letras del lomo y luego ordena los números.',
    'Bring one question to office hours. Could the children’s ages explain why the studies disagree?|Saat konsultasi, coba tanya dosen, “Apa perbedaan usia anak bisa menjelaskan hasil dua studi ini?”|Lleva una pregunta a la tutoría. ¿Podría la edad de los niños explicar por qué difieren los estudios?'
  ],
  [
    'Trying a field goal? Ask a friend to watch one kick and tell you where the ball went.|Baru mencoba menendang ke gawang? Minta teman mengamati satu tendangan dan memberi tahu arah bolanya.|¿Vas a practicar un gol de campo? Pide a alguien que observe tu primer tiro y te diga hacia dónde fue el balón.',
    'Missing home on game day? Find a quiet spot and call someone you’d love to hear from.|Kangen rumah saat hari pertandingan? Cari tempat tenang dan telepon orang yang kamu rindukan.|¿Extrañas tu hogar el día del partido? Busca un lugar tranquilo y llama a alguien que extrañes.'
  ],
  [
    'Try one page of your story with a reader. Notice where they pause before you offer a hint.|Coba satu halaman ceritamu bersama seorang pembaca. Amati di mana ia berhenti sebelum memberi petunjuk.|Prueba una página con alguien que lea tu cuento. Fíjate en dónde se detiene antes de darle una pista.',
    'Read your captions from the back row. Enlarge any words you have to squint to see, then check again.|Baca teks ceritamu dari baris paling belakang. Perbesar tulisan yang sulit dibaca, lalu cek lagi.|Lee los textos desde la última fila. Agranda las palabras que te cueste leer y vuelve a probar.'
  ],
  [
    'Over soup at the Commons, ask your new tablemate what dish reminds them of home.|Saat makan sup di Commons, tanya teman barumu makanan apa yang mengingatkannya pada rumah.|Mientras toman sopa en Commons, pregunta a quien se siente contigo qué plato le recuerda a su hogar.',
    'Make room at your table. If you offer a snack, let your new friend check the ingredients first.|Geser tasmu agar teman baru bisa duduk. Kalau berbagi camilan, beri dia waktu untuk membaca komposisinya.|Haz sitio en tu mesa. Si ofreces algo de comer, deja que la otra persona revise primero los ingredientes.'
  ],
  [
    'Packing gear for Court 1? Put a checklist inside the lid so the next shift can count it back in.|Menyiapkan alat untuk Court 1? Tempel daftar isi di balik tutup kotak agar petugas berikutnya mudah mengecek.|¿Preparas material para la cancha 1? Pega una lista bajo la tapa para que el siguiente turno revise lo que vuelve.',
    'List what’s due tonight and tell a teammate which task you can finish before you leave.|Catat tugas yang harus selesai malam ini. Beri tahu teman satu tugas yang bisa kamu bereskan sebelum pulang.|Anota lo que debes entregar esta noche y dile a tu equipo qué tarea puedes terminar antes de irte.'
  ],
  [
    'Join one round of game night. Set a reminder to return to your draft when the round ends.|Ikut main satu ronde. Pasang pengingat untuk melanjutkan draf setelah permainan selesai.|Juega una ronda con el grupo. Pon un recordatorio para volver al borrador cuando acabe la partida.',
    'Stuck on the opening? Try a question like “When do quiet students start speaking up?”|Bingung mulai menulis? Coba buka dengan pertanyaan, “Kapan siswa yang pendiam mulai berani bicara?”|¿No sabes cómo empezar? Prueba con una pregunta como «¿Cuándo se animan a hablar los alumnos más callados?».'
  ],
  [
    'Before comparing results, check who took part. Was it one class or the whole school?|Sebelum membandingkan hasil, cek siapa yang ikut penelitian. Satu kelas atau seluruh sekolah?|Antes de comparar los resultados, revisa quién participó. ¿Fue una clase o toda la escuela?',
    'Give each study partner one article. Compare how the authors measured attention.|Bagi artikel dengan teman belajar, satu untuk tiap orang. Bandingkan cara peneliti mengukur perhatian siswa.|Repartan un artículo por persona y comparen cómo midió cada estudio la atención.'
  ],
  [
    'Open a story circle with a tale from home. Leave space for someone who just wants to listen.|Awali sesi dengan cerita dari daerahmu. Beri ruang bagi teman yang hanya ingin menyimak.|Abre el círculo con un cuento de tu tierra y deja espacio para quien solo quiera escuchar.',
    'Ask each reader for a favorite book and one reason to put it on the group’s list.|Minta setiap teman menyebutkan satu buku favorit dan alasan memasukkannya ke daftar bacaan bersama.|Pide a cada persona un libro favorito y una razón para sumarlo a la lista de lecturas.'
  ],
  [
    'Only have a few minutes for basketball? Tell your team how long you can play before you join.|Cuma sempat main basket sebentar? Beri tahu tim berapa lama kamu bisa ikut sebelum masuk lapangan.|¿Tienes poco tiempo para el baloncesto? Dile al equipo cuánto puedes jugar antes de entrar a la cancha.',
    'Tired after class? Invite a friend to sit beside the court and catch up for five minutes.|Lelah setelah kuliah? Ajak teman duduk di tepi lapangan dan mengobrol lima menit.|¿Te cansaste después de clase? Invita a alguien a sentarse junto a la cancha para charlar cinco minutos.'
  ],
  [
    'Greeting guests at Blair? Stand beside a first-time visitor and point out the way to their seat.|Menyambut tamu di Blair? Berdirilah di samping pengunjung baru dan tunjukkan arah ke kursinya.|¿Recibes al público en Blair? Ponte al lado de quien viene por primera vez e indícale cómo llegar a su asiento.',
    'After the recital, jot down one sound you remember and what it made you feel.|Seusai resital, catat satu bunyi yang masih teringat dan perasaan yang muncul saat mendengarnya.|Después del recital, anota un sonido que recuerdes y qué sentiste al escucharlo.'
  ],
  [
    'Ask someone new to try your route from Old Gym. Mark the first fork where they hesitate.|Ajak pengunjung baru mencoba rutemu dari Old Gym. Tandai persimpangan pertama yang membuatnya ragu.|Pide a alguien nuevo que pruebe tu ruta desde Old Gym. Marca el primer cruce donde dude.',
    'Before saying “turn right,” face the same way as the visitor and point to a landmark you both see.|Sebelum bilang “belok kanan”, menghadaplah searah dengan pengunjung dan tunjuk patokan yang kalian lihat.|Antes de decir «gira a la derecha», mira en la misma dirección que la visita y señala un punto que ambos vean.'
  ],
  [
    'Over lunch at Rand, ask your team to pick one example to open the presentation.|Saat makan bersama di Rand, ajak tim memilih satu contoh untuk membuka presentasi.|Mientras comen en Rand, elijan en equipo un ejemplo para abrir la presentación.',
    'Refill your bottle, find a shady spot and practice your opening sentence once out loud.|Isi botol minum, cari tempat teduh, lalu coba ucapkan kalimat pembuka presentasimu satu kali.|Llena tu botella, busca un lugar a la sombra y ensaya en voz alta la primera frase de tu presentación.'
  ],
  [
    'Start your demo at the confusing fork. Show the old map, then point out the new landmark.|Mulai demo dari pertigaan yang membingungkan. Tunjukkan peta lama, lalu tunjuk patokan baru.|Empieza la demostración en el cruce difícil. Enseña el mapa anterior y luego señala la referencia nueva.',
    'Rehearse the handoff. One person can describe the wrong turn and the next can show the fix.|Latih pergantian pembicara. Satu orang menjelaskan kenapa pengunjung tersesat, lalu temannya menunjukkan solusi.|Ensayen el cambio de turno. Una persona cuenta dónde se perdió la visita y otra muestra la solución.'
  ],
  [
    'Before a group photo on Alumni Lawn, ask who wants to join. Save a caption about your first day together.|Sebelum foto di Alumni Lawn, tanya siapa yang mau ikut. Tambahkan keterangan tentang hari pertama kalian bersama.|Antes de la foto en Alumni Lawn, pregunta quién quiere salir. Añade un recuerdo de su primer día juntos.',
    'Write to your future self about one person who helped you and how you’ll welcome the next newcomer.|Tulis surat untuk dirimu kelak. Ceritakan siapa yang membantumu dan caramu menyambut mahasiswa baru nanti.|Escríbele a tu yo del futuro sobre quién te ayudó y cómo recibirás a la próxima persona que llegue.'
  ]
].map(pair => pair.map(line => line.split('|')));

export function guideTip(step, choice, lang) {
  if (![step, choice, lang].every(Number.isInteger)) return '';
  return tips[step]?.[choice]?.[lang] ?? '';
}
