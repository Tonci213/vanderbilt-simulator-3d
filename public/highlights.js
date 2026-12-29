// Every text pair is [English, Bahasa Indonesia]. The first sentence is shown on approach.
// Street addresses follow Vanderbilt's venue pages and its campus facilities inventory.
const inventory='https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/20/2025/05/2024-Facility-Report-Final-1.pdf';

export const highlights={
  kirkland:{
    name:'Kirkland Hall',
    address:'2201 West End Avenue',
    short:[
      'When Vanderbilt dedicated this building in 1875, it held every classroom and laboratory on campus.',
      'Saat Vanderbilt meresmikan gedung ini pada 1875, semua ruang kelas dan laboratorium kampus berada di sini.',
      'Cuando Vanderbilt inauguró este edificio en 1875, aquí estaban todas las aulas y los laboratorios del campus.'
    ],
    more:[
      'A fire swept through the building in 1905. Vanderbilt rebuilt it in 1906. In 2022, workers found a time capsule sealed inside the cornerstone in 1874.',
      'Setelah kebakaran pada 1905, Vanderbilt membangun kembali gedung ini pada 1906. Pada 2022, para pekerja menemukan kapsul waktu yang tersimpan di dalam batu pertama sejak 1874.',
      'Un incendio arrasó el edificio en 1905 y Vanderbilt lo reconstruyó en 1906. En 2022, unos obreros hallaron una cápsula del tiempo que se había sellado en la piedra angular en 1874.'
    ],
    url:'https://www.vanderbilt.edu/futurevu/kirkland-hall-renovation/',
    addressSource:inventory+'#page=42'
  },
  library:{
    name:'Central Library',
    address:'419 21st Avenue South',
    short:[
      'Vanderbilt’s largest library brings together collections in the arts, humanities and social sciences.',
      'Perpustakaan terbesar di Vanderbilt ini menyimpan koleksi seni, humaniora, dan ilmu sosial.',
      'La biblioteca más grande de Vanderbilt reúne colecciones de arte, humanidades y ciencias sociales.'
    ],
    more:[
      'The building stands on the former site of Wesley Hall. When it opened as the General Library Building, it had room for nearly 400,000 volumes.',
      'Gedung ini berdiri di bekas lokasi Wesley Hall. Saat pertama kali dibuka dengan nama General Library Building, kapasitasnya mencapai hampir 400.000 jilid buku.',
      'El edificio ocupa el terreno donde antes se alzaba Wesley Hall. Cuando abrió sus puertas con el nombre de General Library Building, tenía capacidad para casi 400 000 volúmenes.'
    ],
    url:'https://www.library.vanderbilt.edu/central/about/',
    url2:'https://www.library.vanderbilt.edu/about/history/',
    addressSource:'https://exhibitions.library.vanderbilt.edu/150exhibits/the-central-library/'
  },
  wyatt:{
    name:'Wyatt Center',
    address:'1930 South Drive',
    short:[
      'Beneath the dome at the south end of Peabody’s campus is a grand circular hall. A swimming pool once occupied the basement.',
      'Di bawah kubah di ujung selatan kampus Peabody terdapat aula bundar yang megah. Dahulu, lantai bawah tanahnya punya kolam renang.',
      'Bajo la cúpula del extremo sur del campus de Peabody hay un gran salón circular. En el sótano hubo una piscina.'
    ],
    more:[
      'Built in 1914–15, the building once housed Peabody’s music library. After renovations turned it into a center for educational technology, Vanderbilt named it for Faye and Joe Wyatt in 2000.',
      'Gedung yang dibangun pada 1914–1915 ini pernah menjadi perpustakaan musik Peabody. Setelah renovasi menjadikannya pusat teknologi pendidikan, Vanderbilt menamainya untuk menghormati Faye dan Joe Wyatt pada 2000.',
      'Construido entre 1914 y 1915, el edificio albergó la biblioteca de música de Peabody. Tras renovarlo para convertirlo en un centro de tecnología educativa, Vanderbilt lo bautizó en honor a Faye y Joe Wyatt en 2000.'
    ],
    url:'https://newsonline.library.vanderbilt.edu/2021/08/vanderbilts-historic-buildings-the-faye-and-joe-wyatt-center/',
    addressSource:inventory+'#page=45'
  },
  alumni:{
    name:'Alumni Hall',
    address:'2205 West End Avenue',
    short:[
      'Vanderbilt’s first student center opened here in 1925. Henry C. Hibbs designed it in the Collegiate Gothic style.',
      'Pusat kegiatan mahasiswa pertama Vanderbilt dibuka di sini pada 1925. Henry C. Hibbs merancangnya dengan gaya Gotik khas kampus.',
      'El primer centro estudiantil de Vanderbilt abrió aquí en 1925. Henry C. Hibbs lo diseñó en estilo gótico universitario.'
    ],
    more:[
      'In the Memorial Room upstairs, the stone above two fireplaces bears the names of 44 members of the Vanderbilt community who died in World War I.',
      'Di Memorial Room di lantai dua, nama 44 anggota komunitas Vanderbilt yang gugur dalam Perang Dunia I terukir pada batu di atas dua perapian.',
      'En la planta superior, sobre las dos chimeneas del Memorial Room, están grabados en piedra los nombres de 44 miembros de la comunidad de Vanderbilt que murieron en la Primera Guerra Mundial.'
    ],
    url:'https://www.vanderbilt.edu/student-affairs/student-centers/alumni-hall/'
  },
  rand:{
    name:'Sarratt Student Center & Rand Hall',
    address:'2302 Vanderbilt Place',
    short:[
      'Students have gathered at Rand for meals since 1952. Sarratt added a cinema and an art gallery in 1974.',
      'Sejak 1952, mahasiswa berkumpul di Rand untuk makan bersama. Pada 1974, Sarratt hadir dengan bioskop dan galeri seni.',
      'Desde 1952, los estudiantes se reúnen en Rand para comer. En 1974, Sarratt sumó un cine y una galería de arte.'
    ],
    more:[
      'Sarratt started as two buildings linked by a raised walkway. Students passed underneath on their way to Rand. Later renovations brought all three spaces together.',
      'Awalnya, sebuah jembatan menghubungkan dua gedung Sarratt. Mahasiswa berjalan di bawahnya untuk menuju Rand. Renovasi kemudian menyatukan ketiga gedung itu.',
      'Al principio, una pasarela elevada unía los dos edificios de Sarratt. Los estudiantes pasaban por debajo para llegar a Rand. Las reformas posteriores unieron los tres edificios.'
    ],
    url:'https://www.vanderbilt.edu/student-affairs/sarratt-student-center-rand-hall/'
  },
  zeppos:{
    name:'Nicholas S. Zeppos Residential College',
    address:'2417 West End Avenue',
    short:[
      'West End Tower rises 19 stories above this residential college. Its upper floors overlook Centennial Park and downtown Nashville.',
      'West End Tower menjulang 19 lantai di kompleks asrama ini. Dari lantai atas, terlihat Centennial Park dan pusat kota Nashville.',
      'En esta residencia se alza la torre West End, de 19 pisos. Desde los más altos se ven Centennial Park y el centro de Nashville.'
    ],
    more:[
      'Zeppos College has room for up to 335 students in their second, third or fourth year. A classroom and the Great Room also bring people together for seminars and receptions.',
      'Zeppos College menampung hingga 335 mahasiswa tahun kedua, ketiga, dan keempat. Ruang kelas dan Great Room juga menjadi tempat seminar dan acara penyambutan.',
      'Zeppos College aloja hasta 335 estudiantes de segundo, tercer y cuarto año. Tanto el aula como el salón principal, el Great Room, acogen seminarios y recepciones.'
    ],
    url:'https://www.vanderbilt.edu/student-affairs/student-centers/nicholas-s-zeppos-residential-college/',
    url2:'https://www.vanderbilt.edu/conferences/west-end-tower/'
  },
  stadium:{
    name:'FirstBank Stadium',
    address:'2600 Jess Neely Drive',
    short:[
      'The Vanderbilt Commodores have played American football on this site since 1922, when it was known as Dudley Field.',
      'Sejak 1922, tim sepak bola Amerika Vanderbilt Commodores bermain di lokasi yang dahulu bernama Dudley Field ini.',
      'Los Vanderbilt Commodores juegan al fútbol americano en este terreno desde 1922, cuando se llamaba Dudley Field.'
    ],
    more:[
      'More than 20,000 fans watched Vanderbilt hold Michigan to a 0–0 draw at the opening game on October 14, 1922. The stadium took the FirstBank name a century later, in 2022.',
      'Lebih dari 20.000 penonton menyaksikan Vanderbilt menahan imbang Michigan 0–0 pada laga pembuka, 14 Oktober 1922. Seabad kemudian, pada 2022, stadion ini mendapat nama FirstBank.',
      'Más de 20 000 aficionados vieron a Vanderbilt y Michigan empatar 0–0 en el partido inaugural del 14 de octubre de 1922. Un siglo después, en 2022, el estadio adoptó el nombre de FirstBank.'
    ],
    url:'https://vucommodores.com/firstbankstadium-history',
    addressSource:inventory+'#page=43'
  },
  rec:{
    name:'David Williams II Recreation and Wellness Center',
    address:"2700 Children's Way",
    short:[
      'At the Rec Center, students can swim laps or try bouldering on an indoor climbing wall.',
      'Di Rec Center, mahasiswa bisa berenang atau mencoba bouldering, olahraga memanjat dinding rendah tanpa tali.',
      'En el Rec Center, los estudiantes pueden nadar en la piscina o probar la escalada en bloque en un muro cubierto.'
    ],
    more:[
      'The wall welcomes climbers of all levels and offers free climbing shoes. The aquatics team runs the pool and teaches water safety and emergency response.',
      'Pemula maupun pemanjat berpengalaman dapat meminjam sepatu panjat gratis. Tim pengelola kolam juga memberikan pelatihan keselamatan di air dan penanganan keadaan darurat.',
      'Pueden escalar personas de cualquier nivel y se prestan zapatos de escalada sin costo. El equipo que gestiona la piscina imparte cursos de seguridad acuática y de respuesta ante emergencias.'
    ],
    url:'https://www.vanderbilt.edu/recreationandwellnesscenter/climbing-wall/',
    url2:'https://www.vanderbilt.edu/recreationandwellnesscenter/aquatics-and-safety/',
    addressSource:'https://www.vanderbilt.edu/recreationandwellnesscenter/hours-and-location/'
  },
  peabodylib:{
    name:'Peabody Library',
    address:'1210 21st Avenue South',
    short:[
      'On May 30, 1919, students, faculty and staff helped move about 45,000 books into this new library.',
      'Pada 30 Mei 1919, mahasiswa, dosen, dan staf bergotong royong memindahkan sekitar 45.000 buku ke perpustakaan baru ini.',
      'El 30 de mayo de 1919, estudiantes, docentes y personal de la universidad ayudaron a trasladar unos 45 000 libros a esta nueva biblioteca.'
    ],
    more:[
      'Andrew Carnegie pledged $180,000 toward its construction in 1917. Today, Peabody librarians support teaching and research in education and human development.',
      'Pada 1917, Andrew Carnegie menjanjikan dana sebesar 180.000 dolar AS untuk pembangunan gedung ini. Kini, pustakawan Peabody mendukung pengajaran dan penelitian di bidang pendidikan dan perkembangan manusia.',
      'En 1917, Andrew Carnegie se comprometió a aportar 180 000 dólares para construirla. Hoy, el personal de la biblioteca de Peabody apoya la docencia y la investigación en educación y desarrollo humano.'
    ],
    url:'https://betweenthelines.library.vanderbilt.edu/article/peabody-library-brief-history-given-at-centennial-celebration/',
    url2:'https://www.library.vanderbilt.edu/peabody/about/',
    addressSource:inventory+'#page=45'
  },
  commons:{
    name:'The Commons Center',
    // Vanderbilt specifically recommends this map target near the main entrance.
    address:'1820 DeFord Bailey Avenue',
    isEntrance:true,
    short:[
      'First-year students gather at the heart of The Ingram Commons to share meals, study together and meet classmates.',
      'Di pusat kawasan Ingram Commons, mahasiswa tahun pertama berkumpul untuk makan bersama, belajar, dan berkenalan dengan teman seangkatan.',
      'En el corazón de Ingram Commons, los estudiantes de primer año se reúnen para comer, estudiar y conocer a sus compañeros.'
    ],
    more:[
      'Alongside the main dining hall, smaller rooms let students share a meal with faculty. The building also has a café, a market, study spaces and an academic support center.',
      'Selain ruang makan utama, tersedia ruang kecil untuk makan bersama dosen. Gedung ini juga memiliki kafe, toko, ruang belajar, dan pusat bantuan akademik.',
      'Además del comedor principal, hay salas pequeñas donde los estudiantes pueden comer con sus profesores. El edificio también cuenta con una cafetería, una tienda, zonas de estudio y un centro de apoyo académico.'
    ],
    url:'https://www.vanderbilt.edu/student-affairs/student-centers/commons-center/',
    url2:'https://admissions.vanderbilt.edu/profile/'
  }
};
