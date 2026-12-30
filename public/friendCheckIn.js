// Local conversation turns. Only "story" hands control back to the original
// mission. Talking about a concern must never spend time, submit a request,
// award a quest, or save a student's answer in their profile.
export function friendCheckIn({s,person,phase,friendship=0,alreadyWaved=false,tr,canRoute=false}){
 const t=line=>tr(...line.split('|'));
 const option=(next,line)=>({next,label:t(line)});
 const topic=(line,options,help)=>({answer:t(line),options,help});
 const story=option('story','Thanks. What were you saying?|Makasih. Tadi kamu mau bilang apa?|Gracias. ¿Qué me ibas a decir?');
 const leave=option('leave','I’ve got to go. See you later!|Aku pergi dulu, ya. Sampai nanti!|Me tengo que ir. ¡Hasta luego!');
 const practice=option('support','Can we practice what to say?|Boleh latihan ngomongnya dulu?|¿Ensayamos qué decir?');
 const more=option('other','Can I ask something else?|Boleh tanya hal lain?|¿Te puedo preguntar otra cosa?');
 const route=(id,label)=>canRoute&&!s.room?[{...option('route',label),id}]:[];
 const clinic=option('clinic','I’m feeling sick. Where’s the clinic?|Aku kurang enak badan. Kliniknya di mana?|Me siento mal. ¿Dónde está la clínica?');
 const counseling=option('caps','I think I need a counselor.|Kayaknya aku perlu konseling.|Creo que necesito hablar con un terapeuta.');
 const wellness=option('wellbeing','I’m losing sleep over deadlines.|Aku susah tidur mikirin tugas.|Los plazos me quitan el sueño.');
 const study=option('study','I’m falling behind in class.|Aku mulai ketinggalan di kelas.|Me estoy atrasando en clase.');
 const social=option('social','I’m still settling in.|Aku masih coba beradaptasi.|Aún me estoy adaptando.');
 const rec=option('rec','What can I do at the Rec?|Di Rec Center bisa ngapain aja?|¿Qué se puede hacer en el Rec?');
 const hub=option('other','I have a campus question.|Aku mau tanya soal kampus.|Tengo una duda sobre el campus.');
 const returnToStory=phase==null?option('story','I’m good. Got a minute?|Baik. Ada waktu sebentar?|Bien. ¿Tienes un momento?'):option('story','I’m okay, thanks. What’s up?|Baik, makasih. Ada apa?|Bien, gracias. ¿Qué me cuentas?');
 const tired=option('care','Honestly, it’s been a rough week.|Jujur, minggu ini berat banget.|La verdad, ha sido una semana difícil.');
 const known=phase!==0&&phase!==2&&(!person.reader||friendship>0);
 const name=known?', '+person.name:'';
 const hello=tr('Hello'+name+'! How are you?', 'Hai'+name+(s.avatar?.gender==='female'?'! Gimana kabarmu?':'! Apa kabar?'), '¡Hola'+name+'! ¿Cómo estás?');
 const wet=!s.room&&['rain','snow'].includes(s.climate?.weather);
 const greeting=s.injured&&alreadyWaved?'Let’s get you to the Student Health Center at Zerfoss. Want me to mark it on your map?|Yuk, ke Student Health Center di Zerfoss. Mau kutandai di petamu?|Vamos al Student Health Center en Zerfoss. ¿Te lo marco en el mapa?':
  s.injured?'Hey, are you hurt? Do you need help getting to the clinic?|Kamu terluka? Perlu bantuan mencari klinik?|¿Te has hecho daño? ¿Necesitas ayuda para llegar a la clínica?':
  alreadyWaved?'Good to catch up. How are things with you?|Senang bisa ngobrol. Kamu sendiri gimana?|Me alegra verte. ¿Y tú, cómo estás?':
  wet?'A little cold! How are you doing?|Agak kedinginan, nih! Kamu gimana?|¡Tengo un poco de frío! ¿Y tú, cómo estás?':
  person.reader?'Good! I just finished this chapter. How are you?|Baik! Baru selesai baca satu bab. Kamu gimana?|¡Bien! Acabo de terminar este capítulo. ¿Cómo estás?':
  friendship>0?'Better now that you’re here! How’ve you been?|Senang ketemu kamu lagi! Gimana kabarmu?|¡Qué gusto verte de nuevo! ¿Cómo te ha ido?':
  (s.climate?.hour??12)<10?'Good morning! A bit sleepy. How about you?|Pagi! Masih agak ngantuk. Kamu gimana?|¡Buenos días! Tengo algo de sueño. ¿Y tú?':
  (s.climate?.hour??12)>=18?'A bit tired after today. How was your day?|Agak capek, nih. Harimu gimana?|Ha sido un día largo. ¿Qué tal tu día?':
  'Pretty good, thanks! How are you doing?|Baik, makasih! Kamu sendiri gimana?|¡Muy bien, gracias! ¿Y tú, cómo estás?';
 const start={...topic(greeting,[returnToStory,tired,hub,leave]),player:alreadyWaved?null:hello};
 if(s.injured){
  start.player=null;
  start.options=[...route('zerfoss','Yes, show me the clinic.|Iya, tunjukkan kliniknya.|Sí, muéstrame la clínica.'),option('clinic','Where can I get checked out?|Aku bisa periksa di mana?|¿Dónde pueden atenderme?'),leave];
 }
 const turns={
  start,
  other:topic('Sure, what’s on your mind?|Boleh. Lagi kepikiran apa?|Claro. ¿Qué te preocupa?',[clinic,study,rec,social,story]),
  care:topic('I’m sorry. Want to tell me what’s been hardest?|Aduh, pasti capek banget. Yang paling berat apa?|Lo siento. ¿Me cuentas qué ha sido lo más difícil?',[counseling,wellness,clinic,option('listen','Can you just listen?|Bisa dengerin aku dulu?|¿Puedes escucharme un rato?'),story],'feelings'),
  listen:topic('Of course. We can sit here a minute. You can share as much or as little as you like.|Boleh banget. Kita duduk sebentar, ya. Ceritanya senyamanmu aja.|Claro. Podemos sentarnos un rato. Cuéntame solo lo que quieras.',[option('homesick','I miss home.|Aku kangen rumah.|Echo de menos mi casa.'),counseling,story,leave],'feelings'),
  clinic:topic('The Student Health Center at Zerfoss is the campus clinic. Want to work out what to say when you ask for a visit?|Kliniknya Student Health Center di Zerfoss. Mau latihan cara minta jadwal periksa?|La clínica es el Student Health Center en Zerfoss. ¿Practicamos cómo pedir una cita?',[
   option('appointment','Yes, how do I ask for an appointment?|Iya, minta jadwalnya gimana?|Sí, ¿cómo pido una cita?'),
   ...route('zerfoss','Mark the clinic on my map.|Tandai kliniknya di peta, ya.|Márcame la clínica en el mapa.'),counseling,story,leave]),
  appointment:topic('Try “Hi, I haven’t been feeling well since yesterday. When could I see someone?” Tell them what’s actually going on.|Coba bilang, “Halo, saya kurang sehat sejak kemarin. Kapan bisa periksa?” Sesuaikan dengan yang kamu rasakan.|Prueba con «Hola, me siento mal desde ayer. ¿Cuándo podrían atenderme?». Explica lo que te pasa.',[
   ...route('zerfoss','Show me the way to the clinic.|Tunjukkan jalan ke klinik.|Muéstrame el camino a la clínica.'),more,story,leave]),
  caps:topic('I’m glad you told me. Counseling and Psychiatric Services, or CAPS, offers mental health care. Want to try a first sentence together?|Makasih sudah cerita. CAPS menyediakan konseling dan layanan kesehatan mental. Kita latihan kalimat pertamanya, yuk?|Gracias por contármelo. CAPS ofrece terapia y atención de salud mental. ¿Practicamos cómo empezar?',[practice,option('careCoord','What if I don’t know what I need?|Kalau belum tahu butuh bantuan apa?|¿Y si no sé qué necesito?'),wellness,story,leave],'feelings'),
  careCoord:topic('Student Care Coordination can help you sort through the options. You can start with “I don’t know who to talk to.”|Student Care Coordination bisa bantu memilah pilihan. Mulai saja dengan “Saya belum tahu harus bicara ke siapa.”|Student Care Coordination te ayuda a explorar opciones. Puedes empezar con «No sé con quién hablar».',[practice,more,story,leave],'feelings'),
  wellbeing:topic('The Center for Student Wellbeing offers coaching. Bring your deadlines and ask for help making a week that leaves room for sleep.|Center for Student Wellbeing punya layanan coaching. Bawa daftar tenggatmu dan minta bantuan menyusun jadwal yang menyisakan waktu tidur.|El Center for Student Wellbeing ofrece orientación. Lleva tus fechas de entrega y pide ayuda para organizar la semana y poder dormir.',[practice,counseling,study,story,leave],'stress'),
  study:topic('Let’s pick one thing first. Where did you get stuck?|Kita ambil satu dulu. Bagian mana yang bikin bingung?|Vamos por partes. ¿Dónde te atascaste?',[
   option('tutor','I got lost in calculus.|Aku bingung sama kalkulus.|No entiendo cálculo.'),
   option('writing','My essay is still a blank page.|Esaiku masih kosong.|Mi ensayo sigue en blanco.'),
   option('access','I need exam accommodations.|Aku perlu penyesuaian saat ujian.|Necesito adaptaciones para un examen.'),wellness,story],'study'),
  tutor:topic('Let’s check whether Tutoring Services covers your course. Bring your attempt and show the tutor the first step that stopped making sense.|Cek dulu mata kuliahmu di Tutoring Services. Bawa hasil kerjamu dan tunjukkan langkah pertama yang bikin bingung.|Veamos si Tutoring Services cubre tu curso. Lleva tu intento y señala dónde te perdiste.',[practice,option('office','What if my course isn’t listed?|Kalau kelasku nggak ada di daftar?|¿Y si mi curso no aparece?'),...route('library','Let’s study at Central Library.|Belajar di Central Library, yuk.|Vamos a estudiar a Central Library.'),story,leave],'study'),
  office:topic('Ask your instructor during office hours. Try “I can do the first step. Could we go over what comes next?”|Temui dosen di jam konsultasi. Coba bilang, “Langkah pertama sudah bisa. Boleh bahas langkah selanjutnya?”|Habla con tu profe en horario de consulta. Prueba «Entiendo el primer paso. ¿Vemos el siguiente?»',[practice,more,story,leave],'study'),
  writing:topic('You can take just the assignment to the Writing Studio. Say what interests you and ask for help turning it into a question.|Bawa instruksi tugasnya ke Writing Studio. Ceritakan apa yang menarik buatmu dan minta bantuan merumuskan pertanyaan.|Lleva la consigna al Writing Studio. Cuenta qué te interesa y pide ayuda para convertirlo en una pregunta.',[practice,...route('library','Mark Central Library so I can study.|Tandai Central Library buat belajar.|Márcame Central Library para estudiar.'),more,story,leave],'writing'),
  access:topic('Student Access handles requests for accommodations. We can look at the Commodore Access Portal and list your questions first.|Student Access menangani permintaan akomodasi. Kita bisa lihat Commodore Access Portal dan catat dulu pertanyaanmu.|Student Access tramita las adaptaciones. Podemos revisar el Commodore Access Portal y anotar tus dudas.',[practice,more,story,leave],'access'),
  social:topic('It took me a while too. What would make this week a little easier?|Aku juga dulu butuh waktu. Apa yang bisa sedikit meringankan minggumu?|A mí también me costó. ¿Qué te haría más fácil esta semana?',[
   option('homesick','I miss home. I eat alone a lot.|Kangen rumah. Aku sering makan sendiri.|Echo de menos mi casa. Suelo comer a solas.'),
   option('isss','I’m unsure about my travel documents.|Aku ragu soal dokumen perjalanan.|Tengo dudas sobre mis documentos de viaje.'),
   option('money','An unexpected bill wiped out my budget.|Ada tagihan mendadak. Uangku menipis.|Un gasto imprevisto me dejó sin dinero.'),rec,story],'friends'),
  homesick:topic('I know that feeling. Want to find a table at Rand? We could also try a student club together.|Aku tahu rasanya. Cari meja di Rand, yuk? Kita juga bisa coba ikut klub mahasiswa bareng.|Te entiendo. ¿Buscamos una mesa en Rand? También podemos probar un club estudiantil.',[...route('rand','Show me where Rand is.|Tunjukkan Rand di peta.|Enséñame dónde está Rand.'),practice,rec,story,leave],'friends'),
  isss:topic('Ask International Student & Scholar Services (ISSS) before booking. We can write down your travel dates and what you’re unsure about.|Tanya ISSS, layanan mahasiswa internasional, sebelum memesan tiket. Kita catat tanggal perjalanan dan hal yang masih bikin ragu.|Consulta a ISSS, la oficina de estudiantes internacionales, antes de reservar. Anotemos tus fechas de viaje y tus dudas.',[practice,more,story,leave],'international'),
  money:topic('That sounds stressful. Student Care Coordination can explain what support you might qualify for. Want to practice asking?|Pasti bikin kepikiran. Student Care Coordination bisa jelaskan bantuan yang mungkin tersedia buatmu. Mau latihan bertanya?|Qué agobio. Student Care Coordination puede orientarte sobre posibles ayudas. ¿Practicamos cómo preguntar?',[practice,more,story,leave],'money'),
  rec:topic('At the Rec Center you can swim, work out in the gym or play basketball. What sounds fun?|Di Rec Center kamu bisa berenang, latihan di gym, atau main basket. Lagi pengin yang mana?|En el Rec Center puedes nadar, entrenar en el gimnasio o jugar al baloncesto. ¿Qué te apetece?',[
   option('swim','I’d like to swim.|Aku mau berenang.|Me apetece nadar.'),
   option('gym','I’m new to the gym.|Aku baru pertama kali ke gym.|Nunca he ido al gimnasio.'),
   option('basket','Can I shoot hoops on my own?|Bisa latihan basket sendiri?|¿Puedo practicar tiros por mi cuenta?'),story,leave])
 };
 if(s.injured){
  turns.clinic=topic('The campus clinic is the Student Health Center at Zerfoss. Follow the gold marker on your map.|Klinik kampus ada di Student Health Center, Zerfoss. Ikuti penanda emas di petamu.|La clínica es el Student Health Center en Zerfoss. Sigue la marca dorada del mapa.',start.options.filter(o=>o.next!=='clinic'))
 }
 const recOptions=[...route('rec','Mark the Rec Center on my map.|Tandai Rec Center di petaku.|Márcame el Rec Center en el mapa.'),option('rec','What else can I try?|Bisa coba apa lagi?|¿Qué más puedo probar?'),story,leave];
 turns.swim=topic('Head to the pool. I like to start with one easy lap and see how I feel.|Ke kolam renang, yuk. Aku biasanya coba satu putaran santai dulu.|Vamos a la piscina. Yo empiezo con un largo tranquilo y luego decido si sigo.',recOptions);
 turns.gym=topic('Start in the fitness area. If a machine looks unfamiliar, ask the staff to show you how it works.|Coba ke area gym. Kalau belum kenal alatnya, minta staf tunjukkan cara pakainya.|Busca la zona de entrenamiento. Si no conoces una máquina, pide al personal que te enseñe a usarla.',recOptions);
 turns.basket=topic('Sure! Pick a free hoop on the court. Want to see how many shots you can make?|Bisa! Cari ring kosong di lapangan. Mau coba hitung berapa tembakan yang masuk?|¡Claro! Busca una canasta libre en la cancha. ¿Cuántos tiros crees que puedes encestar?',recOptions);
 return turns;
}
