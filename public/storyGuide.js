// One briefing per main encounter, in stories.js order. Each row is EN | ID | ES.
// The closing thought must work for either branch, including the free meal fallback.
const briefings = [
 // Old Gym
 [
  'Lost at the same gate|Sama-sama tersesat|En la misma entrada',
  'You and Maya keep passing the same sign at Old Gym. Tomorrow’s assignment asks you to describe a problem you’ve experienced.|Kamu dan Maya sudah dua kali melewati papan yang sama di Old Gym. Besok kamu harus mengumpulkan tugas tentang masalah yang pernah kamu alami.|Maya y tú vuelven a pasar por el mismo cartel de Old Gym. Para mañana tienes que describir un problema que hayas vivido.',
  'What made both of you lose your way at this gate?|Apa yang bikin kalian berdua tersesat di gerbang ini?|¿Qué hizo que los dos se perdieran en esta entrada?',
  'Tell Maya you’re new here or check the map together. Pick one thing that confused you.|Ajak Maya berteman atau cek peta bersamanya. Coba sebutkan satu hal yang bikin kamu bingung.|Cuéntale a Maya que apenas conoces a nadie o revisen el mapa. Identifica qué te confundió.',
  'Start your assignment with the sign you walked past twice. On the way to Rand, look for a landmark you can see from the path.|Mulai tulisanmu dari papan yang dua kali kamu lewati. Di jalan menuju Rand, cari patokan yang terlihat dari jalur pejalan kaki.|Empieza el trabajo con el cartel por el que pasaste dos veces. Camino a Rand, busca una referencia visible desde el sendero.'
 ],
 // Rand
 [
  'A seat on a budget|Makan bareng, tetap hemat|Una mesa para dos',
  'Maya saved you a seat at Rand. Your textbooks cost more than expected, and you have a library shift after lunch.|Maya sudah menyiapkan tempat untukmu di Rand. Uangmu menipis setelah beli buku, padahal habis makan kamu harus jaga di perpustakaan.|Maya te guardó un sitio en Rand. Los libros te salieron caros y después de comer tienes turno en la biblioteca.',
  'How can you have lunch with Maya and stay within your budget?|Gimana caranya tetap makan bareng Maya dengan uang yang kamu punya?|¿Cómo puedes comer con Maya sin gastar de más?',
  'Check your wallet and choose between your packed lunch and buying a meal with the group.|Cek uang sakumu. Pilih makan bekal bersama Maya atau beli makan dan gabung dengan teman-teman.|Revisa tu saldo y elige entre comer lo que trajiste o comprar el almuerzo con el grupo.',
  'You can share a table even if you bring your own food. Next, Eli needs help with the returns cart at Central Library.|Bawa bekal pun kamu tetap bisa makan bareng. Sekarang Eli butuh bantuanmu mengurus troli buku di Central Library.|Puedes compartir mesa aunque lleves tu propia comida. Ahora Eli necesita ayuda con las devoluciones en Central Library.'
 ],
 // Central Library
 [
  'Two studies, one cart|Dua artikel, satu troli|Dos estudios y un carrito',
  'At Central Library, Eli is sorting returns. You’re also comparing two studies for class. One reports better focus, the other boredom.|Di Central Library, Eli sedang memilah buku yang dikembalikan. Kalian juga punya tugas membandingkan dua penelitian. Hasilnya berbeda soal fokus anak.|En Central Library, Eli ordena devoluciones. Para clase comparan dos estudios. Uno describe mayor atención y el otro, aburrimiento.',
  'How can you help Eli on shift and still make progress on the assignment?|Bagaimana kamu bisa membantu Eli sambil tetap mencicil tugas kuliah?|¿Cómo puedes ayudar a Eli en el turno y avanzar con el trabajo de clase?',
  'Sort books by their shelf codes or prepare a question about the difference between second and sixth graders.|Urutkan buku sesuai kode rak atau siapkan pertanyaan untuk dosen tentang perbedaan siswa kelas dua dan kelas enam.|Ordena los libros por código o prepara una pregunta sobre la diferencia entre alumnos de segundo y sexto.',
  'Keep one question for later. Could the children’s ages explain the different results? Your shift is over and Amara is at the stadium.|Simpan satu pertanyaan untuk nanti. Apakah usia anak memengaruhi hasilnya? Giliran jagamu selesai, Amara menunggu di stadion.|Guarda una pregunta para después. ¿Influyó la edad de los niños en los resultados? Terminó tu turno y Amara te espera en el estadio.'
 ],
 // FirstBank Stadium
 [
  'A photo from home|Kiriman foto dari rumah|Una foto de casa',
  'After your shift, Amara finds you outside the stadium looking at a photo of your family having dinner together.|Seusai jaga, Amara melihatmu di luar stadion. Kamu sedang menatap foto keluarga yang lagi makan malam bersama.|Al salir del turno, Amara te encuentra frente al estadio mirando una foto de tu familia reunida para cenar.',
  'What would help more right now, a kick with Amara or a call home?|Sekarang kamu lebih ingin latihan menendang bersama Amara atau menelepon keluarga?|¿Qué te vendría mejor ahora, practicar un tiro con Amara o llamar a casa?',
  'Tell Amara how you feel. Pick a little time on the field or a quiet break to call home.|Ceritakan yang kamu rasakan ke Amara. Pilih latihan sebentar atau cari tempat tenang untuk menelepon.|Cuéntale a Amara cómo te sientes. Elige entre salir al campo y buscar un lugar tranquilo para llamar.',
  'Amara gave you time to decide. In your next class at Peabody, give Leila time to show you what she sees from the back row.|Amara memberimu waktu untuk memilih. Di kelas Peabody nanti, beri Leila kesempatan menunjukkan apa yang terlihat dari bangku belakang.|Amara te dio tiempo para elegir. En la clase de Peabody, deja que Leila te muestre qué ve desde la última fila.'
 ],
 // Wyatt
 [
  'From the back row|Dari bangku belakang|Desde la última fila',
  'At Peabody, you and Leila are designing an interactive story for children. The captions look tiny from the back of the room.|Di Peabody, kamu dan Leila membuat cerita interaktif untuk anak SD. Dari bangku belakang, hurufnya kelihatan kecil sekali.|En Peabody, Leila y tú diseñan un cuento interactivo para niños. Desde el fondo apenas se lee el texto.',
  'How will you find out whether children can read the story?|Bagaimana cara memastikan anak-anak bisa membaca tulisan di cerita kalian?|¿Cómo averiguarán si los niños pueden leer el cuento?',
  'Decide whether to enlarge the text and check it again or plan a classroom test with readers.|Kamu bisa memperbesar huruf lalu mengeceknya lagi atau merancang uji coba bersama siswa di kelas.|Elige entre agrandar la letra y volver a probar o preparar una prueba con lectores en clase.',
  'Watch where a reader pauses before you explain. At the Commons, pay attention to someone else who might need a hand.|Amati bagian yang membuat pembaca berhenti sebelum kamu membantu. Di Commons nanti, perhatikan siapa yang mungkin butuh bantuan.|Observa dónde se detiene quien lee antes de explicarle nada. En Commons, fíjate en quién podría necesitar ayuda.'
 ],
 // The Commons
 [
  'Room for Ben|Satu kursi untuk Ben|Un sitio para Ben',
  'After class, Ben nearly spills his soup at a wobbly table in the Commons. He asks if he can move closer to you.|Sepulang kuliah, sup Ben hampir tumpah karena meja di Commons goyang. Dia ingin pindah ke kursi di dekatmu.|Después de clase, a Ben casi se le cae la sopa en una mesa que se mueve en Commons. Te pregunta si puede sentarse a tu lado.',
  'How could you make Ben feel as welcome as Maya made you feel at Rand?|Bagaimana kamu bisa menyambut Ben seperti Maya menyambutmu di Rand?|¿Cómo puedes hacer que Ben se sienta tan bien recibido como tú en Rand?',
  'Offer Ben a seat. Decide whether to share soup and stories or offer some of your snacks.|Persilakan Ben duduk. Pilih makan sup sambil bertukar cerita atau berbagi bekal dengannya.|Ofrécele un sitio a Ben. Elige entre conversar mientras toman sopa o compartir tu merienda.',
  'A free seat or a napkin can start a friendship. At the Rec Center, ask Theo what help he needs with Court 1.|Menawarkan kursi atau tisu bisa jadi awal pertemanan. Di Rec Center, tanya Theo apa yang masih perlu disiapkan di Court 1.|Un asiento o una servilleta pueden iniciar una amistad. En el Rec Center, pregúntale a Theo qué falta en la cancha 1.'
 ],
 // Rec Center shift
 [
  'Two deadlines and a shift|Dua tugas di sela kerja|Un turno y dos entregas',
  'After lunch, Theo needs gear for Court 1. Your draft is due tonight, your slides later, and you’re worried about letting the team down.|Selepas makan, Theo butuh alat untuk Court 1. Drafmu harus masuk malam ini, slide menyusul. Kamu sungkan meninggalkan tim.|Después de comer, Theo necesita material para la cancha 1. El borrador vence esta noche y las diapositivas después. No quieres fallarle al equipo.',
  'What can you take care of before tonight’s deadline?|Apa yang sanggup kamu kerjakan sebelum tenggat malam ini?|¿De qué puedes encargarte antes de la entrega de esta noche?',
  'Agree on a split with Theo. Pack the gear if you have time or let him take the cart while you sort your deadlines.|Bagi tugas dengan Theo. Siapkan kotak alat atau biarkan Theo mengurus troli sementara kamu mengurutkan tugas sesuai tenggat.|Repártanse el trabajo. Prepara el material si tienes tiempo o deja el carrito a Theo y organiza las entregas.',
  'Name the task due first and one step you can finish. At Ingram, Maya can help you find a way into that draft.|Tentukan tugas yang paling dekat tenggatnya dan satu langkah yang bisa kamu tuntaskan. Di Ingram, Maya bisa membantumu mulai menulis.|Identifica la entrega más próxima y un primer paso. En Ingram, Maya puede ayudarte a empezar el borrador.'
 ],
 // E. Bronson Ingram College
 [
  'Past the title|Baru sampai judul|Después del título',
  'Maya has a seat for you at game night. Your draft is stuck on a puzzle from class. Why do quiet children speak up during games?|Maya mengajakmu main bareng. Drafmu baru sampai judul. Kamu penasaran kenapa anak yang pendiam di kelas jadi aktif saat bermain.|Maya te guarda un sitio para jugar. Solo tienes el título del trabajo. ¿Por qué participan más al jugar los niños que suelen callar en clase?',
  'Would it help to say your idea out loud or take a one-round break?|Mau coba ceritakan idemu dulu atau istirahat sambil main satu putaran?|¿Te ayudaría decir tu idea en voz alta o descansar jugando una ronda?',
  'Turn the classroom observation into an opening question, or choose a short game with Maya before writing.|Ubah pengamatan di kelas jadi pertanyaan pembuka atau main sebentar bersama Maya sebelum lanjut menulis.|Convierte lo que observaste en clase en una pregunta inicial o juega un rato con Maya antes de escribir.',
  'A useful opening names who changed and when. At Peabody Library, check with Eli whether the studies cover the same children.|Pembuka yang jelas menyebutkan siapa yang berubah dan kapan. Di Peabody Library, cek bersama Eli apakah kedua penelitian mengamati kelompok yang sama.|Una buena pregunta indica quién cambió y cuándo. En Peabody Library, revisa con Eli a qué alumnos estudió cada equipo.'
 ],
 // Peabody Library
 [
  'One class or a whole school?|Satu kelas atau satu sekolah?|¿Una clase o toda la escuela?',
  'Eli brings back the two articles from your library shift. One study followed a class. The other covered a whole school.|Eli membawa lagi dua artikel yang kalian bahas saat jaga. Penelitian di artikelmu melibatkan satu kelas, sedangkan di artikel Eli satu sekolah.|Eli vuelve a traer los dos artículos del turno en la biblioteca. Uno estudió a una clase y el otro a toda una escuela.',
  'Can you compare the results if the groups and measures differ?|Kalau peserta dan cara mengukurnya berbeda, bagaimana membandingkan hasilnya?|¿Cómo comparan los resultados si cambian los grupos y la forma de medir?',
  'Compare the studies yourself or ask your group to check who took part and how each study measured focus.|Bandingkan sendiri atau ajak kelompokmu memeriksa siapa pesertanya dan bagaimana peneliti mengukur konsentrasi.|Compara los estudios o pide al grupo que revise quién participó y cómo midió la atención cada estudio.',
  'A result from one class may not fit every student. At Leila’s reading corner, think about whose stories the group will hear.|Hasil dari satu kelas belum tentu berlaku untuk semua siswa. Di pojok baca Leila, pikirkan cerita siapa saja yang akan didengar teman-teman.|Lo observado en una clase quizá no se repita en todas. En el rincón de lectura de Leila, piensa en qué voces escuchará el grupo.'
 ],
 // Student Life Center
 [
  'A tale from home|Cerita dari rumah|Un cuento de casa',
  'Leila brought a story her grandmother used to tell. The reading circle starts in ten minutes and you hardly know anyone in the club.|Leila membawa dongeng yang dulu sering diceritakan neneknya. Sepuluh menit lagi sesi cerita dimulai, tapi kamu belum kenal teman-teman di klub.|Leila trajo un cuento que le contaba su abuela. Faltan diez minutos para empezar y apenas conoces a los demás.',
  'How would you like to take part in the reading circle?|Kamu ingin ikut berperan seperti apa di pojok baca ini?|¿Cómo te gustaría participar en el círculo de lectura?',
  'Share a story from home and lead the circle, or listen first and help make a reading list.|Pandu sesi dengan cerita dari daerahmu atau simak dulu lalu bantu menyusun daftar bacaan.|Dirige la sesión con un cuento de tu tierra o escucha primero y ayuda a preparar la lista de lecturas.',
  'Listening gives you ideas for what to read next. At the Rec Center, Theo has another invitation. Check your energy before you answer.|Dari mendengarkan, kamu bisa dapat ide bacaan berikutnya. Theo punya ajakan lain di Rec Center. Cek tenagamu sebelum menjawab.|Escuchar te da ideas para la próxima lectura. Theo tiene otra invitación en el Rec Center. Piensa en cuánta energía te queda.'
 ],
 // Rec Center basketball
 [
  'One player short|Kurang satu pemain|Falta alguien en la cancha',
  'After the reading circle, Theo’s basketball team needs one more player. You were about to head home after a long week.|Sepulang dari pojok baca, kamu bertemu Theo. Tim basketnya kurang satu orang, tapi setelah minggu yang melelahkan ini kamu sudah ingin pulang.|Después del círculo de lectura, al equipo de baloncesto de Theo le falta una persona. Ya pensabas irte a casa tras una semana larga.',
  'Do you have energy to play, or would you rather sit with Theo?|Masih punya tenaga buat main atau lebih ingin duduk bareng Theo?|¿Te quedan fuerzas para jugar o prefieres sentarte con Theo?',
  'Tell Theo what feels manageable. Join for a few minutes or ask him to sit with you.|Sampaikan ke Theo apa yang sanggup kamu lakukan. Ikut main sebentar atau ajak dia duduk menemanimu.|Dile a Theo qué te apetece. Juega unos minutos o pídele que se siente contigo.',
  '“Just a few minutes” is a clear way to set a limit. At Blair, you can also choose how much to take on.|“Aku ikut sebentar, ya” cukup untuk menyampaikan batasmu. Di Blair nanti, kamu juga bisa memilih seberapa banyak mau terlibat.|«Solo unos minutos» deja claro tu límite. En Blair también puedes decidir cuánto quieres hacer.'
 ],
 // Blair
 [
  'Before the first note|Sebelum nada pertama|Antes de la primera nota',
  'You meet Amara as the doors open at Blair. It’s your first recital here and the student hosts need help by the programs.|Kamu bertemu Amara saat pintu Blair dibuka. Ini resital pertamamu di sini. Panitia mencari bantuan di meja buku acara.|Te encuentras con Amara al abrirse las puertas de Blair. Es tu primer recital aquí y hace falta ayuda junto a los programas.',
  'Would you like to welcome guests or experience the recital from the audience?|Mau membantu menyambut tamu atau menikmati resital dari kursi penonton?|¿Prefieres recibir al público o disfrutar del recital desde tu asiento?',
  'Help people find their way in or sit with Amara and reflect on what you hear. Notice how newcomers find their seats.|Bantu tamu saat masuk atau duduk bersama Amara dan catat kesanmu. Perhatikan cara penonton baru menemukan kursinya.|Orienta al público o siéntate con Amara y reflexiona sobre lo que escuchas. Observa cómo encuentra su asiento quien llega por primera vez.',
  'A useful direction starts where the visitor is standing. Ben needs that perspective for a confusing turn near Old Gym.|Petunjuk yang jelas berawal dari posisi pengunjung. Ben butuh sudut pandang itu untuk mengecek pertigaan dekat Old Gym.|Las buenas indicaciones parten de donde está la persona. Ben necesita esa perspectiva para revisar un cruce cerca de Old Gym.'
 ],
 // Featheringill
 [
  'Whose right turn?|Kanan dari arah mana?|¿A la derecha de quién?',
  'Ben watched a visitor get lost on your route from Old Gym to Rand. At the fork, the visitor was facing the opposite way.|Ben melihat pengunjung tersesat saat mencoba rute kalian dari Old Gym ke Rand. Di pertigaan, dia menghadap ke arah sebaliknya.|Ben vio cómo alguien se perdía al probar su ruta de Old Gym a Rand. Al llegar al cruce miraba en sentido contrario.',
  'What could a visitor see at the fork that would make the turn clear?|Apa yang bisa dilihat pengunjung di pertigaan untuk memastikan arah yang benar?|¿Qué puede ver una persona en el cruce para saber por dónde seguir?',
  'Test the instructions step by step or guide the visitor using a visible landmark, such as the Old Gym entrance on West End.|Uji petunjuknya langkah demi langkah atau pandu pengunjung dengan patokan yang terlihat, seperti gerbang Old Gym di West End.|Prueba las indicaciones paso a paso o guía a la persona con una referencia visible, como la entrada de Old Gym en West End.',
  '“Turn right” changes with your starting direction. The gate stays put. Take that example to Rand for the presentation rehearsal.|Arti “belok kanan” berubah tergantung arah datang. Letak gerbang tetap sama. Bawa contoh itu ke Rand untuk latihan presentasi.|«Gira a la derecha» depende de dónde vengas. La entrada sigue en el mismo sitio. Lleva ese ejemplo a Rand para el ensayo.'
 ],
 // Rand before the presentation
 [
  'Lunch before the demo|Jeda sebelum presentasi|Una pausa antes de presentar',
  'You’ve been rehearsing the new directions and skipped lunch. Leila saved a table by the window at Rand.|Kamu sibuk latihan menjelaskan rute baru sampai lupa makan. Leila sudah dapat meja dekat jendela di Rand.|Llevas tanto tiempo ensayando las nuevas indicaciones que no has comido. Leila te guardó una mesa junto a la ventana en Rand.',
  'What do you need before you present your map?|Apa yang kamu butuhkan sebelum mempresentasikan peta kalian?|¿Qué necesitas antes de presentar el mapa?',
  'Choose lunch with the team or refill your bottle and take a break. Keep one opening example in mind.|Pilih makan bersama tim atau isi botol minum dan istirahat sebentar. Ingat satu contoh untuk membuka presentasi.|Elige entre comer con el equipo o llenar tu botella y descansar. Piensa en un ejemplo para empezar.',
  'Try a one-sentence opening about the visitor at the fork. Eli is waiting near the clock tower to practice with you.|Coba buka dengan satu kalimat tentang pengunjung di pertigaan. Eli menunggu di dekat menara jam untuk latihan bareng.|Prueba una frase sobre la persona que se perdió en el cruce. Eli te espera junto a la torre del reloj para ensayar.'
 ],
 // Kirkland
 [
  'Our turn to speak|Giliran kita maju|Nos toca presentar',
  'At Kirkland, your team is up next. You know the opening but your hands are cold. Eli offers to help if you lose your place.|Di Kirkland, sebentar lagi giliran timmu. Pembukaannya sudah hafal, tapi tanganmu dingin. Eli siap membantu kalau kamu mendadak lupa.|En Kirkland, su equipo es el siguiente. Recuerdas la primera frase, pero tienes las manos frías. Eli puede ayudarte si pierdes el hilo.',
  'How will you show the confusing turn and what your team changed?|Bagaimana kamu akan menunjukkan letak masalah di pertigaan dan perbaikan yang timmu buat?|¿Cómo mostrarán qué confundía a la gente en el cruce y qué cambiaron?',
  'Lead the demo or share the presentation with Eli. Start with the visitor’s problem, then show the new landmark.|Pandu demo atau bagi peran dengan Eli. Mulai dari kesulitan pengunjung, lalu tunjukkan patokan baru di peta.|Haz la demostración o comparte la presentación con Eli. Empieza por el problema y enseña la nueva referencia del mapa.',
  'One confusing turn shows why the guide matters. Maya remembers when you were the ones who got lost. Meet her on Alumni Lawn.|Satu pertigaan sudah cukup untuk menunjukkan gunanya peta kalian. Dulu kamu dan Maya yang tersesat. Temui dia di Alumni Lawn.|Un solo cruce explica para qué sirve la guía. Maya recuerda cuando ustedes se perdieron. Búscala en Alumni Lawn.'
 ],
 // Alumni Lawn
 [
  'Back to the first day|Kembali ke hari pertama|El recuerdo del primer día',
  'After the presentation, Maya joins you on Alumni Lawn. The two students who got lost at Old Gym can now help a visitor find the way.|Seusai presentasi, kamu dan Maya bertemu di Alumni Lawn. Dulu kalian tersesat di Old Gym. Sekarang kalian bisa menunjukkan jalan ke orang lain.|Después de la presentación, te reúnes con Maya en Alumni Lawn. Antes se perdían en Old Gym. Ahora pueden orientar a otras personas.',
  'What do you want to remember about the year you spent here?|Hal apa dari setahun di sini yang ingin kamu ingat nanti?|¿Qué te gustaría recordar de este año aquí?',
  'Choose a group photo or a letter to your future self. Think of one moment that shows how you’ve changed.|Pilih foto bersama atau surat untuk dirimu di masa depan. Ingat satu kejadian yang menunjukkan perubahanmu.|Elige una foto de grupo o una carta para tu yo del futuro. Piensa en un momento que muestre cuánto has cambiado.',
  'Getting lost gave you the idea for a guide. When you meet someone new, what could you do for them that Maya did for you?|Pengalaman tersesat jadi bekal untuk membantu orang lain. Kalau bertemu mahasiswa baru, kebaikan Maya yang mana yang ingin kamu teruskan?|De aquel despiste salió una guía para los demás. Cuando llegue alguien nuevo, ¿qué gesto de Maya te gustaría repetir?'
 ]
].map(scene=>scene.map(line=>line.split('|')));

export function storyGuide(step,lang=0){
 if(!Number.isInteger(step)||step<0||step>=briefings.length)return null;
 const [title,why,question,goal,lesson]=briefings[step].map(row=>row[lang]??row[0]);
 return {title,why,question,goal,lesson};
}
