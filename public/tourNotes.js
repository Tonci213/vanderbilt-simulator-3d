// Approximate viewpoints on the Vanderbilt campus plan, before xy() conversion.
// The anchor id is the nearest modeled landmark. Several stops share an anchor.
// The three summaries are in English, Indonesian and Spanish, respectively.
const admissions = 'https://admissions.vanderbilt.edu/self-guided-tour/';
const arboretum = 'https://news.vanderbilt.edu/2022/07/08/how-to-enjoy-vanderbilts-arboretum/';
const westEnd = 'https://news.vanderbilt.edu/2024/11/26/watch-5-things-you-didnt-know-about-vanderbilts-west-end-neighborhood/';

export const tourNotes = [
  {
    id:'ingram', name:'Campus Entrance', xy:[1067,179],
    summary:[
      'The bronze statue of Cornelius Vanderbilt has welcomed visitors here on West End Avenue since 1986.',
      'Sejak 1986, patung perunggu Cornelius Vanderbilt menyambut pengunjung di pintu masuk kampus di West End Avenue.',
      'Desde 1986, la estatua de bronce de Cornelius Vanderbilt da la bienvenida a quienes llegan por West End Avenue.'
    ],
    source:'https://news.vanderbilt.edu/2011/09/02/history-test-were-you-there-answer/'
  },
  {
    id:'ingram', name:'Admissions and Financial Aid', xy:[982,306],
    summary:[
      'Imagine the sound of a gym class in the Old Gym, where admissions staff now greet visitors near the financial aid office.',
      'Bayangkan riuhnya kelas olahraga di Old Gym, tempat staf penerimaan mahasiswa kini menyambut tamu di dekat kantor bantuan keuangan.',
      'Imagina el eco de una clase de gimnasia en el Old Gym, donde hoy te recibe el equipo de admisiones, cerca de la oficina de ayuda económica.'
    ],
    source:admissions
  },
  {
    id:'alumni', name:'Alumni Lawn', xy:[1003,317],
    summary:[
      'Picture this stretch of grass filled with students listening to live music at the Rites of Spring festival.',
      'Bayangkan lapangan rumput ini dipenuhi mahasiswa yang menikmati konser di festival Rites of Spring.',
      'Imagina este césped lleno de estudiantes disfrutando de la música en vivo del festival Rites of Spring.'
    ],
    source:admissions
  },
  {
    id:'ingram', name:'E. Bronson Ingram College', xy:[1012,297],
    summary:[
      'The architects shaped this residence around a single tree, the century-old Galloway ginkgo beside the entrance.',
      'Arsitek menyesuaikan bentuk asrama ini demi menjaga pohon ginkgo Galloway yang berusia seabad di samping pintu masuk.',
      'Los arquitectos adaptaron la forma de la residencia para conservar el ginkgo centenario de Galloway junto a la entrada.'
    ],
    source:westEnd
  },
  {
    id:'kirkland', name:'Kirkland Hall', xy:[1134,260],
    summary:[
      'Look up at the clock tower and imagine 1875, when every classroom and laboratory at Vanderbilt fit inside Kirkland Hall.',
      'Pandang menara jamnya dan bayangkan tahun 1875, saat semua ruang kelas dan laboratorium Vanderbilt masih muat di Kirkland Hall.',
      'Mira la torre del reloj e imagina el año 1875, cuando todas las aulas y laboratorios de Vanderbilt cabían en Kirkland Hall.'
    ],
    source:'https://www.vanderbilt.edu/futurevu/kirkland-hall-renovation/'
  },
  {
    id:'kissam', name:'Warren and Moore Colleges', xy:[1181,200],
    summary:[
      'Neighbors from Warren and Moore meet for meals and small seminars at the Kissam Center.',
      'Mahasiswa dari dua asrama bertetangga, Warren dan Moore, bertemu di Kissam Center untuk makan bersama dan mengikuti seminar kecil.',
      'En el Kissam Center, los vecinos de Warren y Moore comparten la mesa y participan en seminarios en grupos pequeños.'
    ],
    source:'https://www.vanderbilt.edu/student-affairs/student-centers/kissam-center/'
  },
  {
    id:'furman', name:'Bishops Commons', xy:[1215,339],
    summary:[
      'A twisting catalpa grows near Bishop McTyeire’s grave, with heart-shaped leaves and white flowers like little bells.',
      'Di dekat makam Uskup McTyeire tumbuh pohon katalpa berbatang berpilin, dengan daun berbentuk hati dan bunga putih mirip lonceng kecil.',
      'Junto a la tumba del obispo McTyeire crece una catalpa de tronco retorcido, hojas de corazón y flores blancas como campanitas.'
    ],
    source:arboretum
  },
  {
    id:'neely', name:'Benson Hall', xy:[1120,346],
    summary:[
      'English and history share a home in Benson Hall, where builders used local materials to renovate the interior.',
      'Departemen Bahasa Inggris dan Sejarah berbagi gedung di Benson Hall, yang interiornya direnovasi dengan bahan lokal.',
      'Los departamentos de Inglés e Historia comparten Benson Hall, cuyo interior se renovó con materiales de la zona.'
    ],
    source:'https://www.vanderbilt.edu/facilities/pdc/past-projects/benson-hall/'
  },
  {
    id:'library', name:'Central Library', xy:[1226,495],
    summary:[
      'Beyond the quiet reading corners, the librarians put together exhibits that bring the collections to life.',
      'Selain sudut baca yang tenang, ada pameran yang disusun pustakawan yang mengangkat kisah di balik koleksi perpustakaan.',
      'Además de los rincones tranquilos para leer, hay exposiciones que el equipo de la biblioteca prepara para dar vida a sus colecciones.'
    ],
    source:admissions
  },
  {
    id:'magnolia', name:'Magnolia Lawn', xy:[1395,712],
    summary:[
      'From this lawn, look down the Peabody Esplanade and see how the rows of white oaks frame the long green space.',
      'Dari halaman ini, pandang Peabody Esplanade dan perhatikan deretan pohon ek putih yang mengapit hamparan rumput panjang.',
      'Desde aquí, mira cómo las hileras de robles blancos enmarcan la larga explanada verde de Peabody.'
    ],
    source:arboretum
  },
  {
    id:'wyatt', name:'Wyatt Center', xy:[1372,937],
    summary:[
      'Beneath the dome at the end of the lawn lies a grand circular hall, and the basement once held a swimming pool.',
      'Di bawah kubah di ujung halaman ada aula bundar yang megah, dan di lantai bawah tanahnya dulu ada kolam renang.',
      'Bajo la cúpula al fondo del jardín hay un gran salón circular y, en el sótano, antes había una piscina.'
    ],
    source:'https://newsonline.library.vanderbilt.edu/2021/08/vanderbilts-historic-buildings-the-faye-and-joe-wyatt-center/'
  },
  {
    id:'hank', name:'The Martha Rivers Ingram Commons', xy:[1497,949],
    summary:[
      'First-year students settle into ten houses here, each with a faculty member who lives alongside them.',
      'Di sini, mahasiswa tahun pertama tinggal di sepuluh asrama, masing-masing bersama seorang dosen yang juga menetap di sana.',
      'Aquí, los estudiantes de primer año se instalan en diez residencias y en cada una conviven con un integrante del profesorado.'
    ],
    source:admissions
  },
  {
    id:'commons', name:'The Commons Center', xy:[1505,889],
    summary:[
      'Alongside the busy dining hall, smaller rooms give students a chance to share a meal and a conversation with professors.',
      'Di samping ruang makan yang ramai, ada ruang kecil tempat mahasiswa bisa makan sambil mengobrol dengan dosen.',
      'Junto al animado comedor hay salas más pequeñas donde los estudiantes pueden compartir una comida y conversar con sus profesores.'
    ],
    source:'https://www.vanderbilt.edu/student-affairs/student-centers/commons-center/'
  },
  {
    id:'blair', name:'Blair School of Music', xy:[861,1086],
    summary:[
      'Imagine the first notes of a Vanderbilt Orchestra concert reaching all 547 seats in Blair’s Ingram Hall.',
      'Bayangkan nada pembuka konser Vanderbilt Orchestra terdengar hingga ke seluruh 547 kursi di Ingram Hall, Blair School of Music.',
      'Imagina las primeras notas de un concierto de la Orquesta de Vanderbilt llegando a las 547 butacas de Ingram Hall, en Blair.'
    ],
    source:'https://blair.vanderbilt.edu/events/facilities/'
  },
  {
    id:'rec', name:'Student Recreation Center', xy:[687,922],
    summary:[
      'At the Rec, students can switch from swimming laps in a 35-meter pool to bowling on one of four lanes.',
      'Di Rec Center, mahasiswa bisa berenang di kolam sepanjang 35 meter lalu bermain boling di salah satu dari empat lintasan.',
      'En el centro deportivo, los estudiantes pueden nadar en la piscina de 35 metros y después jugar a los bolos en una de las cuatro pistas.'
    ],
    source:admissions
  },
  {
    id:'hawkins', name:'Engineering and Science Building', xy:[816,681],
    summary:[
      'What would you build in the Wond’ry, the workshop that shares this building with nanotechnology labs?',
      'Apa yang ingin kamu buat di Wond’ry, ruang kreasi yang satu gedung dengan laboratorium nanoteknologi?',
      '¿Qué te gustaría crear en el Wond’ry, el taller que comparte este edificio con laboratorios de nanotecnología?'
    ],
    source:admissions
  },
  {
    id:'feather', name:'Featheringill-Jacobs Engineering Complex', xy:[1105,614],
    summary:[
      'Between lab sessions, engineering students gather in an atrium that rises through three floors of Featheringill Hall.',
      'Di sela praktikum, mahasiswa teknik berkumpul di atrium setinggi tiga lantai di Featheringill Hall.',
      'Entre prácticas de laboratorio, los estudiantes de ingeniería se reúnen en un atrio que abarca tres plantas de Featheringill Hall.'
    ],
    source:'https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/282/2023/06/20235705/VU-ChBE-Brochure-2018.pdf#page=2'
  },
  {
    id:'stadium', name:'Vanderbilt Stadium and Hawkins Field', xy:[666,647],
    summary:[
      'From here you can cheer for Commodores football at FirstBank Stadium or catch a VandyBoys baseball game next door at Hawkins Field.',
      'Di FirstBank Stadium, suporter menyemangati tim sepak bola Amerika Commodores, sementara di sebelahnya VandyBoys bermain bisbol di Hawkins Field.',
      'Aquí puedes animar a los Commodores de fútbol americano en FirstBank Stadium o ver a los VandyBoys jugar al béisbol al lado, en Hawkins Field.'
    ],
    source:admissions
  },
  {
    id:'memorial', name:'Memorial Gym', xy:[719,634],
    summary:[
      'Picture a basketball game on Memorial’s raised court with the team benches tucked behind the baskets.',
      'Bayangkan laga basket di lapangan Memorial yang ditinggikan, dengan bangku kedua tim di belakang ring.',
      'Imagina un partido de baloncesto en la cancha elevada de Memorial, con los bancos de los equipos detrás de las canastas.'
    ],
    source:admissions
  },
  {
    id:'zeppos', name:'West End Residential Colleges', xy:[778,453],
    summary:[
      'Look up at West End Tower beside Zeppos College and imagine the view of downtown Nashville from the 19th floor.',
      'Pandang West End Tower di samping Zeppos College dan bayangkan pemandangan pusat kota Nashville dari lantai 19.',
      'Mira la torre West End junto a Zeppos College e imagina la vista del centro de Nashville desde el piso 19.'
    ],
    source:'https://www.vanderbilt.edu/conferences/west-end-tower/'
  },
  {
    id:'zeppos', name:'Vanderbilt Bookstore', xy:[685,506],
    summary:[
      'Alongside textbooks for the first day of class, the campus bookstore stocks Vanderbilt sweatshirts for chilly mornings.',
      'Selain buku untuk hari pertama kuliah, toko buku kampus menjual sweter Vanderbilt untuk menghangatkan badan di pagi yang sejuk.',
      'Además de libros para el primer día de clase, la librería del campus ofrece sudaderas de Vanderbilt para las mañanas frescas.'
    ],
    source:admissions
  },
  {
    id:'slc', name:'E. Bronson Ingram Studio Arts Center', xy:[885,683],
    summary:[
      'At the Student Gallery, art students can present a solo show or bring their work together in a group exhibition.',
      'Di Student Gallery, mahasiswa seni bisa menggelar pameran tunggal atau memamerkan karya bersama teman-temannya.',
      'En la galería estudiantil, los alumnos de arte pueden presentar una muestra individual o reunir sus obras en una exposición colectiva.'
    ],
    source:'https://as.vanderbilt.edu/art/galleries/'
  },
  {
    id:'slc', name:'Student Life Center', xy:[840,623],
    summary:[
      'Picture the Commodore Ballroom filled with music for a concert one evening and a student dance the next.',
      'Bayangkan aula Commodore Ballroom dipenuhi alunan musik saat konser atau pesta dansa mahasiswa.',
      'Imagina el salón Commodore lleno de música, una noche para un concierto y otra para un baile estudiantil.'
    ],
    source:admissions
  },
  {
    id:'rothschild', name:'West End Neighborhood', xy:[844,446],
    summary:[
      'Some of the leafy paths through West End trace spaces where students once parked their cars.',
      'Sebagian jalur teduh di West End ini dulu merupakan tempat mahasiswa memarkir mobil.',
      'Algunos senderos arbolados de West End ocupan espacios donde antes los estudiantes estacionaban sus autos.'
    ],
    source:westEnd
  },
  {
    id:'rand', name:'Sarratt Rand', xy:[1030,401],
    summary:[
      'A meal with friends at Rand and a film at Sarratt Cinema are just a short walk apart inside this student center.',
      'Setelah makan bersama teman di Rand, mahasiswa cukup berjalan sebentar di dalam pusat kegiatan ini untuk menonton film di Sarratt Cinema.',
      'En este centro estudiantil, basta con dar unos pasos para pasar de una comida con amigos en Rand a una película en el cine de Sarratt.'
    ],
    source:'https://www.vanderbilt.edu/student-affairs/sarratt-student-center-rand-hall/'
  }
];

// View targets in the same plan coordinates as the stops above.
export const gazes = [
  [1070,185], // 1
  [971,280], // 2
  [1055,376], // 3
  [1022,246], // 4
  [1098,280], // 5
  [1181,159], // 6
  [1224,319], // 7
  [1130,375], // 8
  [1269,500], // 9
  [1384,827], // 10
  [1364,1005], // 11
  [1528,978], // 12
  [1509,846], // 13
  [855,1133], // 14
  [680,984], // 15
  [849,685], // 16
  [1070,593], // 17
  [638,651], // 18
  [773,604], // 19
  [748,399], // 20
  [656,465], // 21
  [898,652], // 22
  [870,606], // 23
  [870,431], // 24
  [1051,438], // 25
];
