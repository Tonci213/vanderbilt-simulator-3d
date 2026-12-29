// Short, contextual exercises. Support conversations have no right or wrong answer.
import {icon} from './icons.js';
const $=k=>document.getElementById(k);
export function practice({key,i,tr,show,person,where,balance,back,done}){
 const t=s=>s.includes('|')?tr(...s.split('|')):s;
 function prompt(title,choices,right=-1,hint='',note=''){
  const header='<div class="missionSheet"><div class="eyebrow">'+person.name+' · '+where+'</div>';
  const html=choices.map((a,j)=>'<button class="neutral wide response" data-response="'+j+'" '+(a[1]>balance?'disabled':'')+'>'+t(a[0])+(a[1]?' · $'+a[1]:'')+'</button>').join('');
  show(header+'<h3>'+t(title)+'</h3>'+(note?'<p>'+t(note)+'</p>':'')+html+'<p role="status" id="reason"></p><button class="littleLink" id="changeResponse">'+t('Change reply|Ubah jawaban|Cambiar respuesta')+'</button></div>','lifePanel');
  $('changeResponse').onclick=back;
  let sent=false;
  const bs=[...document.querySelectorAll('[data-response]')];
  bs.forEach((b,j)=>b.onclick=()=>{
   if(sent||b.disabled)return;
   if(right!==-1&&right!==j){
    b.classList.add('missed');b.disabled=true;$('reason').textContent=t(hint);return
   }
   sent=true;
   const [a,cost=0,msg]=choices[j];
   if(!msg)return done(t(a),cost);
   show(header+'<h3>'+t(a)+'</h3><p>'+t(msg)+'</p><button class="primary wide" id="agree">'+icon('check')+t('See next clue|Lihat petunjuk berikutnya|Ver la siguiente pista')+'</button></div>','lifePanel');
   $('agree').onclick=()=>done(t(a),cost)
  })
 }
 function test(title,a,b,right,hint){prompt(title,[[a],[b]],right,hint)}
 switch(key){
  case 'meal':
   return prompt(i?'What fits your budget?|Mana yang pas dengan uang sakumu?|¿Qué te puedes permitir?':'Where should we eat?|Kita makan di mana?|¿Dónde comemos?',i?[
    ['Share Maya’s lunch · free|Berbagi bekal Maya · gratis|Compartir la comida de Maya · gratis',0,'You eat together. For ongoing food costs, you can explore support through Student Care Coordination.|Kalian makan bersama. Kalau biaya makan sering jadi masalah, kamu bisa membahas pilihan bantuan dengan Student Care Coordination.|Comen juntos. Para necesidades frecuentes, consulta Student Care Coordination.'],
    ['Buy lunch at Rand|Beli makan di Rand|Comprar en Rand',6]
   ]:[['Eat by the window|Makan bekal di dekat jendela|Comer junto a la ventana'],['Refill our bottles and eat outside|Isi botol lalu makan bekal di luar|Llenar las botellas y comer fuera']],-1,'',
   tr('Game wallet','Uang saku di gim','Saldo del juego')+' · $'+balance);
  case 'breath':
   return prompt(i?'What could you say first?|Kalau diajak bicara, mulai dari mana?|¿Qué dirías para empezar?':'What would help right now?|Sekarang kamu butuh apa?|¿Qué te ayudaría ahora?',i?[
    ['I want to ask about counseling.|Aku mau tanya soal konseling.|Quiero preguntar por la orientación.',0,'Try “I have felt alone lately. How do I get started with CAPS?” See Support for official contacts. No request was sent.|Coba mulai dengan “Belakangan aku sering merasa sendirian. Bagaimana cara memulai konseling di CAPS?” Kontak resmi ada di Bantuan. Ini hanya latihan.|Prueba con «Últimamente me siento solo. ¿Cómo puedo empezar con CAPS?» Es una práctica. Mira los contactos en Ayuda.'],
    ['Help me plan this week.|Bantu aku mengatur minggu ini.|Ayúdame a organizar la semana.',0,'Start with the nearest deadline. Ask about academic coaching at the Center for Student Wellbeing.|Catat tenggat terdekat. Kamu bisa membawa jadwal ini saat bertanya tentang pendampingan belajar di Center for Student Wellbeing.|Anota la fecha más próxima y pregunta por el apoyo académico en el Center for Student Wellbeing.']
   ]:[
    ['Just sit with me.|Temani aku duduk dulu.|Quédate un rato.',0,'Maya puts her phone away. You sit for a moment without having to explain anything.|Maya menyimpan ponselnya. Kalian duduk sebentar. Kamu belum perlu menjelaskan apa pun.|Maya guarda su móvil. Se sientan sin tener que explicar nada.'],
    ['I miss home.|Aku kangen rumah.|Extraño mi casa.',0,'Maya listens while you tell her about a favorite place back home. You agree to meet again.|Maya mendengarkan ceritamu tentang tempat favorit di rumah. Kalian sepakat bertemu lagi.|Maya escucha tu recuerdo de un lugar favorito. Quedan para verse de nuevo.']
   ]);
  case 'draft':case 7:
   return i&&key==='draft'?test('What comes after an observation?|Sesudah menulis pengamatan, apa berikutnya?|¿Qué sigue tras observar?',
    'Explain why the example matters|Jelaskan mengapa contoh itu penting|Explicar por qué importa el ejemplo',
    'Repeat the title|Ulangi judul|Repetir el título',0,'Your reader asked “So what?” Connect the example to your claim.|Pembaca bertanya “Lalu, apa artinya?” Hubungkan contoh dengan pendapatmu.|Relaciona el ejemplo con tu idea.'):
    test('Which line introduces your question?|Kalimat mana yang menjelaskan masalahmu?|¿Qué frase presenta la pregunta?',
     'This paper discusses children.|Makalah ini membahas anak-anak.|Este texto trata sobre niños.',
     'Why do quiet pupils speak up during games?|Mengapa siswa yang pendiam lebih aktif saat bermain?|¿Por qué participan más al jugar los alumnos callados?',1,'Name the behavior you noticed and when it changed.|Sebutkan perilaku yang kamu amati dan kapan perilaku itu berubah.|Indica qué observaste y cuándo cambió.');
  case 'career':
   return test(i?'How do you answer the interviewer?|Bagaimana kamu menjawab pewawancara?|¿Cómo respondes en la entrevista?':'What belongs in a museum portfolio?|Contoh apa yang cocok untuk portofolio museum?|¿Qué incluirías en el portafolio del museo?',
    'I love museums.|Aku suka sekali museum.|Me encantan los museos.',
    'I made picture cards so children could retell an exhibit story.|Aku membuat kartu bergambar agar anak bisa menceritakan kembali isi pameran.|Hice tarjetas para que los niños narraran la exposición.',1,'Show what you did and who it helped.|Tunjukkan apa yang kamu lakukan dan siapa yang terbantu.|Muestra qué hiciste y a quién ayudaste.');
  case 'alum':
   return prompt(i?'What will you ask a professor?|Apa yang ingin kamu tanyakan ke dosen?|¿Qué preguntarías a un profesor?':'Which topic interests you?|Topik mana yang ingin kamu teliti?|¿Qué tema te interesa?',i?[
    ['Could I study picture books with your team?|Bisa ikut meneliti buku bergambar dengan tim Anda?|¿Podría investigar álbumes con su equipo?'],
    ['How do you observe children telling stories?|Bagaimana cara mengamati anak bercerita?|¿Cómo observan a los niños narrar?']
   ]:[['Pictures and language|Gambar dan perkembangan bahasa|Imágenes y lenguaje'],['Children telling stories in museums|Anak bercerita di museum|Cuentos en los museos']]);
  case 'move':
   return prompt(i?'Pick a place to rest with Theo.|Pilih tempat istirahat bersama Theo.|Elige dónde descansar con Theo.':'Choose a short loop with Theo.|Pilih rute singkat bersama Theo.|Elige una vuelta corta con Theo.',i?[
    ['Sit on the bench|Duduk di bangku|Sentarse en el banco'],['Take a water break|Minum air dulu|Beber agua']
   ]:[['Walk around Court 1|Jalan mengelilingi Court 1|Caminar por la cancha 1'],['Walk out to the lawn and back|Jalan sebentar ke halaman lalu kembali|Pasear por el césped y volver']]);
  case 'bridge':
   return test(i?'Which way leads back to Stevenson?|Arah mana yang kembali ke Stevenson?|¿Por dónde se vuelve a Stevenson?':'Which landmark is on the library side?|Penanda mana yang ada di sisi Peabody Library?|¿Qué punto está del lado de Peabody Library?',
    'One Magnolia Circle · Susan Gray School','MRB III · '+tr('Terrace','Teras','Terraza'),i?1:0,'Stevenson and MRB III are on the main campus. One Magnolia Circle is on the Peabody side.|Stevenson dan MRB III ada di kampus utama. One Magnolia Circle ada di sisi Peabody.|Stevenson y MRB III están en el campus principal. One Magnolia Circle está en Peabody.');
  case 2:return test('What will you ask during office hours?|Apa yang mau kamu tanyakan saat konsultasi?|¿Qué preguntarás en la tutoría?',
   'Does comparing second and sixth grade affect the result?|Apa pengaruh perbedaan kelas dua dan kelas enam terhadap hasilnya?|¿Cómo influye comparar segundo y sexto grado?',
   'Which paper is right?|Artikel mana yang benar?|¿Qué artículo es correcto?',0,'Eli noticed that the pupils are different ages. Ask about that.|Tadi Eli melihat perbedaan umur siswa. Jadikan itu fokus pertanyaanmu.|Eli notó la diferencia de edad. Pregunta por eso.');
  case 4:return test('A classmate cannot read the prototype. What changes first?|Temanmu sulit membaca prototipe. Apa yang perlu diubah dulu?|Cuesta leer el prototipo. ¿Qué cambias?',
   'Add another paragraph|Tambah satu paragraf|Añadir otro párrafo','Increase text size and test it again|Perbesar huruf lalu coba baca lagi|Agrandar la letra y volver a probar',1,'Leila had trouble with small text.|Leila kesulitan membaca huruf kecil.|A Leila le costaba leer la letra pequeña.');
  case 6:return test('The draft is due tonight. The slides are due Friday. What will you do first?|Draf dikumpulkan malam ini, slide tiga hari lagi. Apa langkah pertamamu?|El borrador vence hoy y las diapositivas en tres días. ¿Por dónde empiezas?',
    'Outline the draft|Susun kerangka draf|Esbozar el borrador','Pick a slide background|Pilih latar slide|Elegir el fondo de las diapositivas',0,'Theo can finish the cart. Check the nearest deadline.|Theo bisa mengurus troli. Cek tenggat yang paling dekat.|Theo se ocupa del carrito. Revisa el plazo más próximo.');
  case 8:return test(i?'What will you ask the group?|Apa yang mau ditanyakan ke kelompok?|¿Qué le preguntas al grupo?':'One class and a whole school. Which comparison is fair?|Satu kelas dan satu sekolah. Apa yang perlu dibandingkan?|Una clase y una escuela. ¿Qué comparas?',
   'Which paper is longer?|Artikel mana yang lebih panjang?|¿Cuál es más largo?',
   'Who took part and how was focus measured?|Siapa pesertanya dan bagaimana fokus diukur?|¿Quién participó y cómo midieron la atención?',1,'Use the sample and the method, not the number of pages.|Lihat peserta dan cara pengukuran yang dibahas Eli.|Compara participantes y métodos.');
  case 12:return test('At the junction, what will you tell a new visitor?|Di pertigaan, petunjuk mana yang kamu berikan kepada pengunjung?|¿Qué le dices a una visita en el cruce?',
   'Go that way.|Ke sana saja.|Por allí.',
   'Look for the Old Gym entrance on West End.|Cari gerbang Old Gym di West End.|Busca la entrada de Old Gym en West End.',1,'Name a landmark the visitor can see.|Sebutkan penanda yang bisa dilihat pengunjung.|Nombra un punto visible.');
  case 14:return test(i?'Eli is ready to help. Where will you start?|Eli siap membantumu. Mulai dari mana?|Eli te ayuda. ¿Cómo empiezas?':'What should the first demo show?|Apa yang perlu ditunjukkan di awal demo?|¿Qué enseñas primero?',
   'Show the confusing turn, then the new landmark.|Tunjukkan pertigaan yang membingungkan, lalu penanda baru.|Mostrar el cruce confuso y la nueva indicación.',
   'Read every building name.|Bacakan semua nama gedung.|Leer todos los nombres.',0,'Remember Ben’s lost visitor. Show how the map helped.|Ingat pengunjung yang tersesat tadi. Tunjukkan bagaimana petamu membantu.|Recuerda la visita que se perdió. Muestra cómo la ayudó tu mapa.');
  default:throw Error('Unknown activity '+key);
 }
}
