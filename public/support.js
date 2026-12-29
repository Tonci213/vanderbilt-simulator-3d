import {icon} from './icons.js';

// All role play is local to this dialog. The only navigation outside the
// game is a player-initiated link to a Vanderbilt information page.
const resources = {
  tutors: ['Tutoring Services', 'https://www.vanderbilt.edu/tutoring/about/'],
  writing: ['Writing Studio', 'https://www.vanderbilt.edu/writing/about/appointments/'],
  coach: ['Center for Student Wellbeing', 'https://www.vanderbilt.edu/student-care-network/center-for-student-wellbeing/'],
  care: ['Student Care Coordination', 'https://www.vanderbilt.edu/student-care-network/student-care-coordination/'],
  caps: ['Counseling and Psychiatric Services (CAPS)', 'https://www.vanderbilt.edu/student-care-network/schedule-an-appointment/therapy-and-psychiatry/'],
  clubs: ['Student Involvement · SOLS', 'https://www.vanderbilt.edu/student-affairs/student-organizations-leadership-and-service/student-involvement/'],
  fund: ['Student Critical Support Fund', 'https://www.vanderbilt.edu/student-care-network/financial-assistance-programs/'],
  isss: ['International Student & Scholar Services', 'https://www.vanderbilt.edu/isss/'],
  access: ['Student Access', 'https://www.vanderbilt.edu/student-access/students/'],
  events: ['Student Organizations & Events', 'https://www.vanderbilt.edu/isss/vu-orgs-activities/']
};

// The English version of each opener is available even if the interface
// is in Indonesian or Spanish. Players never need to enter personal details.
const topics = {
  study: {
    icon: 'book',
    title: ['A tough class','Kesulitan kuliah','Una clase difícil'],
    intro: ['You’ve read the example three times. Where did it stop making sense?',
      'Sudah tiga kali baca contoh soal, tapi masih bingung. Di bagian mana kamu mulai kehilangan arah?',
      'Ya has leído el ejemplo tres veces. ¿En qué parte te perdiste?'],
    links: ['tutors'],
    paths: [
      {
        option: ['I’m stuck halfway','Buntu di tengah soal','Me atasco a la mitad'],
        opener: ['I can do the first two steps. Could we work through a similar example so I can try the third?',
          'Saya paham dua langkah pertama. Boleh kita bahas soal serupa supaya saya bisa mencoba langkah ketiganya?',
          'Entiendo los dos primeros pasos. ¿Podríamos ver un ejemplo parecido para que pueda intentar el tercero?'],
        step: ['Mark the exact line in your notes. Check whether Tutoring Services covers your course. If it does, take your attempt to a free session.',
          'Tandai baris yang membingungkan. Cek apakah mata kuliahmu tersedia di Tutoring Services. Kalau ada, bawa hasil percobaanmu ke sesi gratis.',
          'Marca la línea que te cuesta. Comprueba si Tutoring Services cubre tu curso. Si es así, lleva tu intento a una sesión gratuita.']
      },{
        option: ['I did poorly on a quiz','Nilai kuisku rendah','Me fue mal en una prueba'],
        opener: ['I tried this again after the quiz. Could you show me where my reasoning goes off track?',
          'Saya sudah mencoba lagi setelah kuis. Boleh tunjukkan bagian mana dari cara berpikir saya yang keliru?',
          'Volví a intentarlo después de la prueba. ¿Podría mostrarme en qué parte falla mi razonamiento?'],
        step: ['Redo one problem without looking at the key. Bring both attempts to your instructor’s office hours, especially if tutoring isn’t offered for your course.',
          'Coba ulang satu soal tanpa melihat kunci. Bawa kedua jawaban ke jam konsultasi dosen, terutama jika mata kuliahmu belum tersedia di layanan tutor.',
          'Repite un problema sin mirar la solución. Lleva ambos intentos al horario de consulta de tu docente, sobre todo si tu curso no tiene tutorías.']
      }
    ]
  },
  writing: {
    icon: 'pen',
    title: ['Papers & writing','Tugas menulis','Trabajos escritos'],
    intro: ['Your paper is due Friday. What would you like a second pair of eyes on?',
      'Makalah harus dikumpulkan hari Jumat. Bagian mana yang ingin kamu diskusikan dengan pembaca lain?',
      'Entregas el trabajo el viernes. ¿Qué te gustaría revisar con otra persona?'],
    links: ['writing'],
    paths: [
      {
        option: ['I have ideas, no draft','Baru ada ide','Solo tengo ideas'],
        opener: ['I’ve got three ideas and one page to write. Could you help me decide which question to focus on?',
          'Saya punya tiga ide, tapi hanya boleh menulis satu halaman. Bisa bantu saya memilih pertanyaan utama?',
          'Tengo tres ideas y solo una página. ¿Me ayudarías a elegir una pregunta central?'],
        step: ['Bring the prompt and your three ideas to the Writing Studio. You can talk through an outline before you have a draft.',
          'Bawa petunjuk tugas dan tiga idemu ke Writing Studio. Kamu bisa mendiskusikan kerangka meski belum punya draf.',
          'Lleva las instrucciones y tus tres ideas al Writing Studio. Puedes hablar del esquema aunque todavía no tengas un borrador.']
      },{
        option: ['My argument feels unclear','Argumenku belum jelas','Mi argumento no se entiende'],
        opener: ['After reading this paragraph, what do you think I’m arguing? I want to check that my evidence fits.',
          'Setelah membaca paragraf ini, menurutmu apa argumen utama saya? Saya ingin memastikan buktinya mendukung argumen itu.',
          'Al leer este párrafo, ¿qué idea crees que defiendo? Quiero comprobar si los ejemplos la respaldan.'],
        step: ['Underline your main claim and circle one piece of evidence. Ask a Writing Studio consultant to read that section with you. Revise it in your own words.',
          'Garisbawahi pendapat utama dan lingkari satu bukti. Minta konsultan Writing Studio membaca bagian itu bersamamu. Revisi dengan kata-katamu sendiri.',
          'Subraya la idea central y marca una prueba. Revisa ese apartado con alguien del Writing Studio. Reescríbelo con tus propias palabras.']
      }
    ]
  },
  stress: {
    icon: 'agenda',
    title: ['Too many deadlines','Tugas menumpuk','Demasiadas entregas'],
    intro: ['Two assignments, a shift, and a group meeting all land on Thursday. What would make tomorrow easier?',
      'Hari Kamis ada dua tenggat, jadwal kerja, dan rapat kelompok. Apa yang bisa meringankan bebanmu besok?',
      'El jueves coinciden dos entregas, un turno y una reunión. ¿Qué haría más llevadero el día de mañana?'],
    links: ['coach'],
    paths: [
      {
        option: ['Find a place to start','Tentukan tugas pertama','Elegir por dónde empezar'],
        opener: ['Could we look at my calendar together? I need a study plan that still leaves time to eat and sleep.',
          'Bisa kita lihat kalender saya bersama? Saya perlu jadwal belajar yang tetap memberi waktu untuk makan dan tidur.',
          '¿Podemos mirar mi calendario? Necesito un plan de estudio que me deje tiempo para comer y dormir.'],
        step: ['Pick one ten-minute task, like reading the instructions. Bring your calendar to an academic coach at the Center for Student Wellbeing to plan the rest.',
          'Pilih satu hal untuk dikerjakan selama sepuluh menit, misalnya membaca petunjuk tugas. Bawa kalendermu ke sesi pendampingan akademik di Center for Student Wellbeing.',
          'Elige una tarea de diez minutos, como leer las instrucciones. Lleva tu calendario a una sesión de orientación académica en el Center for Student Wellbeing.']
      },{
        option: ['Talk to my group','Bicara dengan tim','Hablar con mi grupo'],
        opener: ['My shift overlaps with our meeting. Can I send my section by noon and catch up with one of you afterward?',
          'Jam kerjaku bentrok dengan rapat kita. Boleh aku kirim bagianku sebelum siang lalu minta kabar dari salah satu dari kalian?',
          'Mi turno coincide con la reunión. ¿Puedo mandar mi parte al mediodía y hablar después con alguien del grupo?'],
        step: ['Tell the group early and agree on one deliverable. If conflicts keep coming up, a wellbeing coach can help you practice setting limits.',
          'Kabari tim lebih awal dan sepakati satu tugas yang bisa kamu selesaikan. Kalau jadwal sering bentrok, kamu bisa berlatih menetapkan batas dengan pendamping kampus.',
          'Avisa con tiempo y acuerda una tarea concreta. Si los conflictos se repiten, puedes practicar cómo poner límites con un orientador de bienestar.']
      }
    ]
  },
  feelings: {
    icon: 'heart',
    title: ['How I’m feeling','Perasaan saya','Cómo me siento'],
    intro: ['Sometimes the hardest part is finding the first few words. Who would you like to talk to?',
      'Kadang yang paling berat itu memulai cerita. Kamu ingin bicara dengan siapa dulu?',
      'A veces lo más difícil es encontrar las primeras palabras. ¿Con quién te gustaría hablar?'],
    links: ['care','caps'],
    paths: [
      {
        option: ['A friend I trust','Teman tepercaya','Alguien de confianza'],
        opener: ['I’ve had a rough week. Do you have a few minutes to listen? I’m not looking for advice just yet.',
          'Minggu ini berat banget. Kamu punya waktu sebentar untuk dengar ceritaku? Sekarang aku cuma ingin didengarkan dulu.',
          'He tenido una semana difícil. ¿Tienes unos minutos para escucharme? Por ahora solo necesito que me escuches.'],
        step: ['Choose a quiet spot. Share only what feels comfortable. You can also ask Student Care Coordination to walk you through campus support options.',
          'Pilih tempat yang tenang. Ceritakan sebatas yang membuatmu nyaman. Student Care Coordination juga bisa membantumu mencari dukungan yang sesuai di kampus.',
          'Busca un lugar tranquilo. Cuenta solo lo que quieras compartir. Student Care Coordination también puede ayudarte a conocer los apoyos del campus.']
      },{
        option: ['A counselor','Konselor','Un profesional'],
        opener: ['Lately it’s been hard to focus in class. I’d like to talk to a counselor. How do I arrange my first visit?',
          'Akhir-akhir ini saya sulit fokus di kelas. Saya ingin berbicara dengan konselor. Bagaimana cara membuat janji pertama?',
          'Últimamente me cuesta concentrarme en clase. Me gustaría hablar con un profesional. ¿Cómo pido mi primera cita?'],
        step: ['For a first counseling appointment with CAPS, follow the intake form link on the university page and meet with Student Care Coordination to arrange a visit.',
          'Untuk janji konseling pertama dengan CAPS, isi formulir awal melalui laman resmi CAPS. Lalu temui Student Care Coordination untuk mengatur jadwal.',
          'Para tu primera cita de orientación con CAPS, completa el formulario de admisión de la página de la universidad y reúnete con Student Care Coordination para programarla.']
      }
    ]
  },
  friends: {
    icon: 'friends',
    title: ['Meeting people','Mencari teman','Conocer gente'],
    intro: ['You’re at Rand with a tray and looking for a seat. Would you rather say hello now or make a plan for later?',
      'Di Rand, kamu sudah membawa nampan dan sedang mencari tempat duduk. Mau menyapa sekarang atau membuat rencana untuk nanti?',
      'Estás en Rand con la bandeja buscando sitio. ¿Te apetece saludar ahora o hacer planes para otro día?'],
    links: ['clubs','events'],
    paths: [
      {
        option: ['Say hello','Sapa teman sekelas','Saludar en el comedor'],
        opener: ['Hey, aren’t we in the same seminar? Is this seat free?',
          'Hai, kita satu kelas seminar, kan? Kursi ini kosong?',
          'Hola, ¿no estamos en el mismo seminario? ¿Está libre este sitio?'],
        step: ['Try a small question about class. If the seat is taken, that’s okay. You can try again after your next seminar.',
          'Coba tanyakan satu hal ringan tentang kelas. Kalau kursinya sudah dipesan, tidak apa-apa. Kamu bisa menyapa lagi setelah seminar berikutnya.',
          'Prueba con una pregunta sencilla sobre la clase. Si el sitio está ocupado, no pasa nada. Puedes saludar al acabar el próximo seminario.']
      },{
        option: ['Try a club','Coba ikut komunitas','Buscar un club'],
        opener: ['I’m new here and would love to try photography. Can I come to one meeting before deciding to join?',
          'Saya baru di sini dan ingin mencoba fotografi. Boleh ikut satu pertemuan dulu sebelum memutuskan untuk bergabung?',
          'Acabo de llegar y me interesa la fotografía. ¿Puedo ir a una reunión antes de decidir si me apunto?'],
        step: ['Look up one interest in Anchor Link. If you’d like help finding a group, request a Student Involvement appointment with SOLS.',
          'Cari satu kegiatan yang kamu sukai di Anchor Link. Kalau bingung memilih komunitas, ajukan pertemuan Student Involvement dengan tim SOLS.',
          'Busca una actividad que te guste en Anchor Link. Si necesitas ayuda para encontrar un grupo, pide una cita de Student Involvement con SOLS.']
      }
    ]
  },
  money: {
    icon: 'wallet',
    title: ['Food & expenses','Makan dan biaya hidup','Comida y gastos'],
    intro: ['An unexpected bill has eaten up this week’s budget. What needs attention first?',
      'Pengeluaran tak terduga menghabiskan uang minggu ini. Apa yang paling mendesak?',
      'Un gasto imprevisto ha consumido el presupuesto de la semana. ¿Qué necesitas resolver primero?'],
    links: ['care','fund'],
    paths: [
      {
        option: ['Meals this week','Makan minggu ini','Comidas de esta semana'],
        opener: ['I’m short on grocery money this week. Could you help me find food resources I can use now?',
          'Uang belanja makanan saya kurang minggu ini. Bisa bantu saya mencari bantuan pangan yang tersedia sekarang?',
          'Esta semana me falta dinero para comprar comida. ¿Podrían ayudarme a encontrar recursos de alimentación disponibles ahora?'],
        step: ['Tell Student Care Coordination what you need and how soon. Ask which campus or community resources you can contact today.',
          'Sampaikan kebutuhanmu dan seberapa mendesak situasinya kepada Student Care Coordination. Tanyakan layanan kampus atau komunitas yang bisa kamu hubungi hari ini.',
          'Explica a Student Care Coordination qué necesitas y para cuándo. Pregunta con qué servicios del campus o de la comunidad puedes contactar hoy.']
      },{
        option: ['An unexpected expense','Biaya mendadak','Un gasto inesperado'],
        opener: ['An unexpected expense is affecting my studies. Which support fund could I apply to, and what should I prepare?',
          'Biaya tak terduga mulai mengganggu kuliah saya. Dana bantuan apa yang bisa saya ajukan dan apa yang perlu saya siapkan?',
          'Un gasto imprevisto está afectando mis estudios. ¿Qué ayuda podría solicitar y qué debo preparar?'],
        step: ['Write down the amount, deadline and impact on your studies. Review the Student Critical Support Fund criteria. Funding depends on eligibility and review.',
          'Catat jumlah biaya, tenggat, dan dampaknya pada kuliah. Baca kriteria Student Critical Support Fund. Pemberian bantuan bergantung pada syarat dan hasil peninjauan.',
          'Apunta el importe, la fecha límite y el efecto en tus estudios. Revisa los requisitos del Student Critical Support Fund. La ayuda depende de la evaluación de cada solicitud.']
      }
    ]
  },
  international: {
    icon: 'globe',
    title: ['International students','Mahasiswa internasional','Estudiantes internacionales'],
    intro: ['Moving to a new country means learning lots of unwritten rules. Which conversation would help?',
      'Kuliah di negara baru berarti belajar banyak kebiasaan yang jarang dijelaskan. Obrolan seperti apa yang kamu butuhkan?',
      'Estudiar en otro país implica aprender muchas costumbres que nadie explica. ¿Qué conversación te serviría?'],
    links: ['isss','events'],
    paths: [
      {
        option: ['Ask about paperwork','Tanya soal dokumen','Consultar un trámite'],
        opener: ['I got a notice and I’m unsure what it means for my student status. Could an ISSS adviser review it with me?',
          'Saya menerima pemberitahuan dan belum paham pengaruhnya pada status saya. Bisakah penasihat ISSS membahasnya bersama saya?',
          'Recibí un aviso y no sé cómo afecta a mi situación de estudiante. ¿Podría revisarlo con alguien de ISSS?'],
        step: ['Use “Book an Advising Session” on the ISSS site. Note the deadline and bring your notice to the adviser. Keep personal documents out of game chats.',
          'Pilih “Book an Advising Session” di laman ISSS. Catat tenggat dan bawa pemberitahuanmu saat bertemu penasihat. Simpan dokumen pribadi di luar obrolan permainan.',
          'Elige “Book an Advising Session” en la web de ISSS. Anota el plazo y lleva el aviso a la cita. No compartas documentos personales en el juego.']
      },{
        option: ['I miss home','Rindu rumah','Echo de menos mi hogar'],
        opener: ['I miss cooking with my family. Do you know of a cultural group or an upcoming community dinner?',
          'Aku rindu masak bareng keluarga. Kamu tahu komunitas budaya atau acara makan bersama dalam waktu dekat?',
          'Echo de menos cocinar con mi familia. ¿Conoces algún grupo cultural o alguna cena comunitaria próximamente?'],
        step: ['Explore one event on the ISSS activities page. Invite a classmate to go with you. You could also plan a call home around a favorite meal.',
          'Lihat satu acara dari laman kegiatan ISSS dan ajak teman sekelas untuk ikut. Kamu juga bisa menjadwalkan panggilan ke rumah sambil menikmati makanan favorit.',
          'Mira las actividades de ISSS e invita a alguien de clase a un evento. También puedes llamar a casa mientras preparas tu comida favorita.']
      }
    ]
  },
  access: {
    icon: 'access',
    title: ['Access & accommodations','Akses dan akomodasi','Accesibilidad y adaptaciones'],
    intro: ['A class format or assignment is getting in the way of learning. Where does the barrier come up?',
      'Ada hambatan untuk mengikuti kelas atau mengerjakan tugas. Kapan biasanya hambatan itu muncul?',
      'El formato de una clase o tarea te dificulta aprender. ¿Cuándo ocurre?'],
    links: ['access'],
    paths: [
      {
        option: ['During exams','Saat ujian','Durante los exámenes'],
        opener: ['The exam format creates a barrier for me. Could you explain how to request an accommodation and what documentation is needed?',
          'Format ujian menimbulkan hambatan bagi saya. Bagaimana cara mengajukan akomodasi dan dokumen apa yang diperlukan?',
          'El formato del examen supone una barrera para mí. ¿Cómo solicito una adaptación y qué documentación necesito?'],
        step: ['Check the exam date and contact Student Access early. Review the registration steps and use the official application to submit documentation.',
          'Cek tanggal ujian dan hubungi Student Access sedini mungkin. Baca prosedur pendaftaran dan kirim dokumen melalui formulir resmi kampus.',
          'Consulta la fecha del examen y contacta con Student Access con antelación. Revisa el proceso de registro y usa la solicitud oficial para enviar los documentos.']
      },{
        option: ['With course materials','Saat membaca materi','Con los materiales'],
        opener: ['My screen reader can’t read this scan. Is there a version with selectable text or another accessible format?',
          'Pembaca layar saya tidak bisa membaca hasil pindai ini. Apakah ada versi dengan teks yang bisa dipilih atau format lain yang aksesibel?',
          'Mi lector de pantalla no puede leer este documento escaneado. ¿Hay una versión con texto seleccionable u otro formato accesible?'],
        step: ['Tell the instructor which file is affected and when you need it. For ongoing barriers, ask Student Access about accommodations for your course.',
          'Beri tahu dosen nama berkas dan kapan kamu memerlukannya. Jika hambatan berulang, diskusikan pilihan akomodasi dengan Student Access.',
          'Indica al docente qué archivo necesitas y para cuándo. Si la dificultad continúa, consulta con Student Access las adaptaciones para tu curso.']
      }
    ]
  }
};

const symbols = {
  heart:'<path d="M20.5 5.4a5.3 5.3 0 0 0-7.5 0l-1 1-1-1a5.3 5.3 0 0 0-7.5 7.5L12 21l8.5-8.1a5.3 5.3 0 0 0 0-7.5Z"/><path d="M7 12h2l1.6-2.8 2.5 5.5 1.4-2.7H17"/>',
  pen:'<path d="m15.5 5.5 3 3M4 20l4.5-1L21 6.5a2.1 2.1 0 0 0 0-3l-.5-.5a2.1 2.1 0 0 0-3 0L5 15.5Z"/><path d="M13 20h7"/>',
  access:'<circle cx="12" cy="4.5" r="2.3"/><path d="M3 8.5Q12 11 21 8.5M12 10v5m0 0-4 6m4-6 4 6"/>',
  talk:'<path d="M7 18H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-6 4Z"/><path d="M7 9h10M7 13h6"/>'
};
function mark(id){
  return symbols[id]?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>':icon(id);
}
function resource(key){
  const [name,url]=resources[key];
  return '<a href="'+url+'" target="_blank" rel="noopener noreferrer"><span>'+name+'</span>'+icon('out')+'</a>';
}

export function createSupport({show,close,lang,tr,directory}){
  const word = strings => strings[lang()];
  const directoryName = () => tr('Campus support','Dukungan kampus','Apoyo en el campus');
  const find = selector => document.querySelector('#inside '+selector);

  function open(topic=null,back=null){
    const entry=Object.hasOwn(topics,topic)?topics[topic]:null;
    const fromChat=typeof back==='function';
    const otherTopics=tr('All topics','Semua topik','Todos los temas');
    const toGame=fromChat?tr('Back to chat','Kembali ke obrolan','Volver a la conversación'):tr('Done','Selesai','Listo');
    const navigation='<div class="su-nav">'+(entry?'<button type="button" data-su-all>'+icon('book')+otherTopics+'</button>':'')+
      '<button type="button" data-su-return>'+(fromChat?mark('talk'):icon('check'))+toGame+'</button></div>';
    const badge='<div class="eyebrow">'+directoryName()+'</div>';
    const topicMark=key=>'<i class="su-mark" data-su-color="'+key+'">'+mark(topics[key].icon)+'</i>';
    let body;
    if(!entry){
      body=badge+'<h3 tabindex="-1">'+tr('Where do I start?','Mulai dari mana?','¿Por dónde empiezo?')+'</h3>'+
        '<p class="su-intro">'+tr('Pick a situation. Practice what to say and find the right people at Vanderbilt.',
          'Pilih situasi untuk berlatih memulai percakapan dan mencari bantuan di Vanderbilt.',
          'Elige una situación. Practica qué decir y descubre a quién acudir en Vanderbilt.')+'</p>'+
        '<div class="su-grid">'+Object.entries(topics).map(([key,t])=>
          '<button type="button" data-su-topic="'+key+'">'+topicMark(key)+'<span>'+word(t.title)+'</span></button>').join('')+'</div>'+
        '<div class="su-links"><h4>'+tr('Unsure who to ask? Start here.','Belum tahu harus menemui siapa?','¿No sabes a quién acudir?')+'</h4>'+resource('care')+'</div>';
    }else{
      body=badge+'<h3 tabindex="-1">'+topicMark(topic)+word(entry.title)+'</h3>'+
        '<p class="su-intro">'+word(entry.intro)+'</p>'+
        '<div class="su-picks" role="group" aria-label="'+word(entry.title)+'">'+entry.paths.map((path,i)=>
          '<button type="button" aria-pressed="false" data-su-pick="'+i+'">'+word(path.option)+'</button>').join('')+'</div>'+
        '<div class="su-response" aria-live="polite" aria-atomic="true"></div>'+
        '<div class="su-links"><h4>'+tr('Official Vanderbilt resources','Laman resmi Vanderbilt','Recursos oficiales de Vanderbilt')+'</h4>'+entry.links.map(resource).join('')+'</div>';
    }
    show('<section class="su-content">'+body+'<button class="neutral wide" id="serviceList">'+icon('book')+tr('All 22 campus services','Kenali 22 layanan kampus','Ver los 22 servicios')+'</button>'+navigation+'</section>','supportDialog');
    // Opening from the in-game conversation restores that exact scene via back().
    find('#serviceList').onclick=()=>directory(()=>open(topic,back));
    find('[data-su-return]').onclick=fromChat?()=>back():close;
    find('h3').focus({preventScroll:true});
    if(!entry){
      for(const b of find('.su-grid').querySelectorAll('[data-su-topic]')){
        b.onclick=()=>open(b.dataset.suTopic,back);
      }
      return;
    }
    find('[data-su-all]').onclick=()=>open(null,back);
    const buttons=find('.su-picks').querySelectorAll('[data-su-pick]');
    const response=find('.su-response');
    for(const b of buttons)b.onclick=()=>{
      const path=entry.paths[Number(b.dataset.suPick)];
      for(const item of buttons)item.setAttribute('aria-pressed',String(item===b));
      const english=lang()===0?'':'<button type="button" aria-pressed="false" data-su-english>'+icon('globe')+'English</button>';
      response.innerHTML='<div class="su-sample"><div><b>'+tr('Try saying','Contoh kalimat','Puedes decir')+'</b>'+english+'</div>'+
        '<blockquote dir="auto"></blockquote></div>'+
        '<div class="su-step"><b>'+tr('One step to take','Langkah berikutnya','Tu próximo paso')+'</b><p>'+word(path.step)+'</p></div>'+
        '<small>'+tr('Practice only. No message was sent.','Ini latihan. Tidak ada pesan yang dikirim.','Es una práctica. No se envió ningún mensaje.')+'</small>';
      const quote=response.querySelector('blockquote');
      function displayLine(index){
        quote.lang=['en','id','es'][index];
        quote.textContent='“'+path.opener[index]+'”';
      }
      displayLine(lang());
      if(english){
        const translate=response.querySelector('[data-su-english]');
        let original=true;
        translate.onclick=()=>{
          original=!original;
          translate.setAttribute('aria-pressed',String(!original));
          translate.innerHTML=icon('globe')+(original?'English':tr('English','Indonesia','Español'));
          displayLine(original?lang():0);
        };
      }
      // Keep the chosen line visible on narrow and landscape screens.
      const first=response.querySelector('.su-sample');
      const dialog=document.querySelector('#modal');
      if(first.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom-16){
        first.scrollIntoView({block:'nearest'});
      }
    };
  }
  return {open};
}
