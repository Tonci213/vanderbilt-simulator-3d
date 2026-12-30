// Public destinations, abbreviated for the game. Each stop models one space.
// The floor refers to the space represented, not to every exterior entrance.
const library='https://www.library.vanderbilt.edu/';
const plans=library+'about/floor-plans/';
const peabody=library+'peabody/floorplans/';
const quiet=library+'about/quiet-study/';
const collections='https://researchguides.library.vanderbilt.edu/c.php?g=69275&p=448327';
const center='https://www.vanderbilt.edu/student-affairs/';
const event=center+'student-centers/';
const classes='https://admissions.vanderbilt.edu/visit/class-visits/';
const management='https://www.vanderbilt.edu/futurevu/ogsm/';
const portraits='https://www.vanderbilt.edu/chancellor/history/';
const rec='https://my.vanderbilt.edu/recreationandwellnesscenter/';
const recreationGuide='https://www.vanderbilt.edu/enrollmentbulletin/student-services/recreation-and-wellness-center/';
const career='https://www.vanderbilt.edu/career/';
// G and S2/S5 follow the library's stack numbering. “L” means a simulated
// lobby when a floor number for this approach has not been established.
// Magnolia Circle entrance: https://www.library.vanderbilt.edu/peabody/accessibility/
// Central main desk: https://www.vanderbilt.edu/career/drop-ins/
// Wyatt rotunda: https://pty.vanderbilt.edu/wp-content/uploads/sites/18/Skys-The-Limit-Driving-and-Parking-Directions-.pdf#page=2
// Cohen galleries: https://www.vanderbilt.edu/art-museum/plan-your-visit/
export const entranceLevels={
 peabodylib:1,library:4,alumni:1,rand:1,rec:1,commons:1,slc:1,stevenson:2,
 kirkland:'L',wyatt:3,cohen:2,feather:1,buttrick:3,furman:'G',wilson:1,benson:'L',
 law:2,owen:1,blair:'L',hank:'L',ingram:'L',carmichael:'L',zeppos:'L',rothschild:'L'
};
const definitions={
 peabodylib:[
 ['project','G','studio','Project room|Ruang proyek|Sala de proyectos',library+'peabody/library-noise-level-options/'],
 ['stack2','S2','stack','Stack level 2|Rak buku tingkat 2|Estanterías, nivel 2',peabody],
 ['fireside',1,'fireside','Fireside Reading Room · Stack 3|Ruang baca Fireside · Rak tingkat 3|Sala de lectura Fireside · Estanterías 3',library+'peabody/accessibility/'],
 ['desk',2,'desk','Service desk · Stack 4|Meja peminjaman · Rak tingkat 4|Mostrador de préstamos · Estanterías 4',peabody],
 ['stack','S5','stack','Stack level 5|Rak buku tingkat 5|Estanterías, nivel 5',peabody],
 ['lab',3,'lab','304 · Learning Commons computer lab|304 · Lab komputer Learning Commons|304 · Laboratorio de informática Learning Commons',library+'peabody/library-noise-level-options/'],
 ['presentation',3,'seminar','303 · Presentation room|303 · Ruang presentasi|303 · Sala de presentaciones',library+'technology/hardwaresoftware/equipment/?library=Peabody+Library']],
 library:[
 ['divinity',1,'stack','Divinity Library · Stacks|Perpustakaan Teologi · Koleksi buku|Biblioteca de Teología · Estanterías',collections],
 ['cheek',2,'quiet','Divinity Library · Cheek Reading Room|Perpustakaan Teologi · Ruang baca Cheek|Biblioteca de Teología · Sala de lectura Cheek',quiet],
 ['archaeology',3,'stack','Archaeology · CC|Arkeologi · CC|Arqueología · CC',collections],
 ['digital',4,'lab','Digital Lab|Lab digital|Laboratorio digital',library+'digital-lab/spaces/'],
 ['economics',5,'stack','Economics collection|Koleksi ekonomi|Colección de economía','https://researchguides.library.vanderbilt.edu/econ-graduates/collection'],
 ['quiet',6,'quiet','Periodicals Reading Room|Ruang baca terbitan berkala|Sala de publicaciones periódicas',quiet],
 ['classics',7,'stack','Greek and Latin literature · PA|Sastra Yunani dan Latin · PA|Literatura griega y latina · PA',collections],
 ['archive',8,'ssda','SSDA · Research lab|SSDA · Lab riset|SSDA · Laboratorio de investigación',library+'digital-lab/spaces/']],
 rec:[
 ['court',1,'court','Courts 1–3 · Basketball and volleyball|Lapangan 1–3 · Basket dan voli|Canchas 1–3 · Baloncesto y voleibol',recreationGuide],
 ['badminton',1,'badminton','Court 4 · Badminton|Lapangan 4 · Bulu tangkis|Cancha 4 · Bádminton',recreationGuide],
 ['swim',1,'swim','Pool · 16 lanes|Kolam renang · 16 lintasan|Piscina · 16 carriles',recreationGuide],
 ['fitness',1,'weights','Main gym · Free weights|Ruang kebugaran · Latihan beban|Gimnasio · Pesas',rec+'page/5/'],
 ['lockers',1,'lockers','Locker room corridor|Lorong ruang ganti|Pasillo de vestuarios',recreationGuide],
 ['track',2,'track','Indoor track above the courts|Lintasan lari di atas lapangan|Pista cubierta sobre las canchas',rec+'page/5/'],
 ['squash',2,'squash','Squash courts|Lapangan squash|Canchas de squash',recreationGuide],
 ['meditation',2,'quiet','Meditation room|Ruang meditasi|Sala de meditación',recreationGuide],
 ['staff',2,'staff','Offices and equipment storage|Kantor dan gudang peralatan|Oficinas y almacén de material',recreationGuide],
 ['studio',2,'movement','Studio A · Group fitness|Studio A · Kelas kebugaran|Estudio A · Clases de fitness',rec],
 ['cardio',2,'gym','Cardio loft|Area latihan kardio|Zona de cardio',rec+'page/5/']],
 stevenson:[
 ['desk',2,'desk','Science & Engineering Library · Service desk|Perpustakaan Sains & Teknik · Peminjaman|Biblioteca de Ciencias e Ingeniería · Préstamos',library+'technology/hardwaresoftware/equipment/?library=Science+and+Engineering+Library'],
 ['reading',2,'quiet','Science & Engineering Library · Reading room|Perpustakaan Sains & Teknik · Ruang baca|Biblioteca de Ciencias e Ingeniería · Sala de lectura',quiet],
 ['lecture',3,'lecture','Stevenson 4 · Lecture hall 309|Stevenson 4 · Ruang kuliah 309|Stevenson 4 · Aula 309',classes]],
 law:[['main',2,'quiet','Law Library · Main Reading Room|Perpustakaan Hukum · Ruang baca utama|Biblioteca de Derecho · Sala de lectura principal'],['top',3,'quiet','Tarkington Reading Room|Ruang baca Tarkington|Sala de lectura Tarkington',library+'law/study-rooms-and-carrels/']],
 owen:[
 ['books',2,'quiet','Management Library|Perpustakaan Manajemen|Biblioteca de Administración'],
 ['faculty',3,'hall','Faculty office corridor|Koridor kantor dosen|Pasillo de despachos del profesorado',management],
 ['events',4,'event','Indoor event space|Ruang acara dalam gedung|Sala de eventos',management]],
 blair:[['scores',2,'music','Music Library · Scores|Perpustakaan musik · Partitur|Biblioteca de música · Partituras']],
 commons:[
 ['board',2,'board','233 · Conference room|233 · Ruang konferensi|233 · Sala de conferencias',event+'commons-center/'],
 ['events',2,'event','235/237 · Multipurpose room|235/237 · Ruang serbaguna|235/237 · Sala multiusos',event+'commons-center/'],
 ['gym',2,'gym','Commons gym|Pusat kebugaran Commons|Gimnasio Commons',portraits]],
 alumni:[
 ['fitness','B','gym','Exercise room|Ruang olahraga|Sala de ejercicio'],
 ['seminar',2,'seminar','201 · Classroom|201 · Ruang kelas|201 · Aula'],
 ['memorial',2,'memorial','202 · Memorial Room|202 · Ruang Memorial|202 · Sala Memorial'],
 ['read',2,'quiet','206 · Reading Room|206 · Ruang baca|206 · Sala de lectura'],
 ['graduate',3,'hall','Graduate School · Office corridor|Sekolah Pascasarjana · Koridor kantor|Escuela de Posgrado · Pasillo de oficinas']],
 rand:[
 ['cinema',1,'cinema','Sarratt Cinema|Bioskop Sarratt|Cine Sarratt'],
 ['meeting',2,'board','Sarratt 208 · Conference room|Sarratt 208 · Ruang konferensi|Sarratt 208 · Sala de conferencias'],
 ['lounge',2,'lounge','Rand Lounge 262|Ruang santai Rand 262|Salón Rand 262'],
 ['pod',3,'event','Rand 308 · Meeting room|Rand 308 · Ruang rapat|Rand 308 · Sala de reuniones'],
 ['conference',3,'seminar','Sarratt 325/327 · Multipurpose room|Sarratt 325/327 · Ruang serbaguna|Sarratt 325/327 · Sala multiusos']],
 slc:[
 ['iris','B','booth','Iris photo booth · Lower level|Bilik foto Iris · Lantai bawah|Fotomatón Iris · Nivel inferior',career+'iris-photo-booth/'],
 ['ballroom',1,'ballroom','Commodore Ballroom|Balai pertemuan Commodore|Salón de eventos Commodore',event+'student-life-center/'],
 ['career',2,'advising','Career Center|Pusat Karier|Centro de Orientación Profesional',career]],
 kirkland:[['meeting',2,'board','202 · Conference room|202 · Ruang rapat|202 · Sala de reuniones',portraits]],
 wyatt:[
 ['portrait',2,'hall','Joe B. Wyatt · Portrait landing|Joe B. Wyatt · Selasar potret|Joe B. Wyatt · Rellano del retrato',portraits],
 ['teaching',2,'hall','244 · Teaching and Learning office corridor|244 · Koridor kantor Teaching and Learning|244 · Pasillo de Teaching and Learning','https://my.vanderbilt.edu/dtlhandbook/current-courses/']],
 cohen:[
 ['lecture',2,'lecture','203 · Art history lectures|203 · Kuliah sejarah seni|203 · Clases de historia del arte','https://my.vanderbilt.edu/arthistoryblog/2012/11/julia-murray-to-deliver-goldberg-lecture-on-thursday-november-8/'],
 ['classics',3,'seminar','309 · Greek and Latin|309 · Bahasa Yunani dan Latin|309 · Griego y latín',classes]],
 feather:[
 ['programming',1,'seminar','136 · Programming|136 · Pemrograman|136 · Programación',classes],
 ['classroom',2,'seminar','211 · Engineering classroom|211 · Kelas teknik|211 · Aula de ingeniería','https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/282/2023/05/20235838/Evacuation-Protocols-final.pdf#page=3'],
 ['valiant',3,'innovation','385 · VALIANT lounge|385 · Ruang bersama VALIANT|385 · Sala común VALIANT','https://www.vanderbilt.edu/valiant/2025/03/28/a-valiant-effort-march-2025/']],
 buttrick:[
 ['film',1,'lecture','103 · Film and media studies|103 · Kajian film dan media|103 · Cine y medios',classes],
 ['writing',2,'seminar','201 · English literature|201 · Sastra Inggris|201 · Literatura inglesa',classes]],
 furman:[
 ['lecture',1,'lecture','114 · Lecture hall|114 · Ruang kuliah|114 · Aula',classes],
 ['philosophy',2,'seminar','217 · Philosophy|217 · Filsafat|217 · Filosofía',classes],
 ['spanish',3,'seminar','311 · Spanish|311 · Bahasa Spanyol|311 · Español',classes]],
 wilson:[['attention',5,'seminar','519 · Psychology seminar|519 · Seminar psikologi|519 · Seminario de psicología',classes]],
 benson:[['literature',2,'seminar','200 · English literature|200 · Sastra Inggris|200 · Literatura inglesa',classes]]
};
export const floors={},byKey={};
for(const [id,arr] of Object.entries(definitions)){
 floors[id]=arr.map(([key,level,kind,text,url])=>{
  const label=text.includes('|')?text.split('|'):[text,text,text];
  const item={key:id+'-'+key,level,kind,label,url:url||(id==='alumni'?event+'alumni-hall/':id==='rand'?center+'sarratt-student-center-rand-hall/':plans)};
  byKey[item.key]=item;
  return item
 })
}
export function upperFloor(spec,tools){
 const {box,table,seat,screen,book,desk,shelf,palm,plaque,art,lamp,couch,solid,cyl,ball,mug,lit}=tools;
 const {kind}=spec;
 const ink=0x213542,brass=0xc39454;
 for(const side of [-1,1]){
  palm(side*6.99,7.5,1.95);
  if(!['cinema','stack','gym','weights','movement','hall','advising'].includes(kind))art(side*8.46,-2,-side*Math.PI/2,2.4,2.6,2.2)
 }
 if(kind==='movement'){
  for(let i=-4;i<=4;i++){
   box(i*1.68,1.75,-11.38,1.66,3.42,.13,i%2?0xbad6dd:0xb7cdd3);
   box(i*1.68,1.08,-11.15,1.68,.067,.067,brass)
  }
  for(const s of [-1,1]){
   for(const x of [1.66,3.82,5.98])for(const z of [-6.3,-2.65,1,4.65]){
    box(x*s,.027,z,.94,.039,2.13,z<0?0x406e79:0x6f6687);
    box(x*s,.048,z-.86,.84,.012,.036,0xe8d399);
    box(x*s+.56,.119,z-.69,.24,.21,.35,0x7992a4);
    solid(x*s+.56,z-.69,.24,.35)
   }
   for(let i=0;i<5;i++)ball(s*7.8,.38,-8+i*.86,.38,.38,.38,i%2?0x487397:0xb7a684);
   solid(s*7.8,-6.28,.78,4.26)
  }
 }else if(kind==='weights'){
  for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    const z=-6.6+j*5.6,x=4.66*side;
    box(x,.028,z,5.74,.052,4.48,0x333539);
    box(x,.48,z,.66,.18,1.91,0x161f25);
    for(const s of [-1,1]){
     box(x,.25,z+s*.75,.13,.48,.14,0x9ca4a7);
     box(x+s*1.18,.82,z-.76,.12,1.64,.12,ink);
     box(x+s*1.18,.105,z-.42,.28,.14,1.4,ink);
    }
    box(x,1.39,z-.76,3.81,.057,.057,0xc7c7bd);
    for(const s of [-1,1])for(let k=0;k<3;k++)ball(x+s*(1.52+.12*k),1.39,z-.76,.072,.26,.26,k===1?brass:ink);
    solid(x,z-.15,3.84,2.1)
   }
  }
  // Two graduated dumbbell racks and padded benches sit against the rear wall.
  for(const side of [-1,1]){
   const x=4.3*side;
   for(const q of [-1,1])box(x+q*1.85,.68,-10.22,.098,1.37,.66,0x77838e);
   for(let row=0;row<3;row++){
    const y=.34+.38*row;
    box(x,y,-10.22,3.8,.066,.62,brass);
    for(let n=-2;n<=2;n++){
     const X=x+n*.73,Y=y+.156-.021*row;
     box(X,Y,-10.22,.54,.034,.035,0xb3b4b3);
     for(const dir of [-1,1])ball(X+dir*.186,Y,-10.22,.072,.13-.02*row,.13-.02*row,ink)
    }
   }
   solid(x,-10.22,3.94,.79)
  }
 }else if(kind==='board'){
  table(0,-1.93,2.37,8,.8);
  for(const s of [-1,1])for(let i=-2;i<=2;i++){
   const z=-1.93+i*1.55;
   seat(s*1.7,z,-s*Math.PI/2,0x583e36);
   book(s*.8,.802,z,.38,.09*i);mug(s*.47,.804,z-.39)
  }
  for(const s of [-1,1]){art(s*4.76,-11.51,0,2.36,2.01,2.95);table(s*6.42,-8.98,2.13,1.02);lamp(s*6.42,.8,-8.98)}
  box(0,2.3,-11.36,5.01,2.67,.17,ink);box(0,2.3,-11.24,4.77,2.46,.048,0xcbdcdc);
 }else if(kind==='lecture'){
  box(0,2.37,-11.36,8.4,3.1,.16,ink);
  box(0,2.37,-11.22,8.13,2.85,.04,0xe7e9dc,0,0,0,lit);
  table(-4.25,-8.75,1.4,.86,1.02);screen(-4.25,1.02,-8.75);
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const z=-6.14+i*2.12;
   table(s*4.08,z,5.36,.51,.77);
   for(let j=0;j<5;j++)seat(s*(1.96+j*1.05),z+.57,Math.PI,0x324653)
  }
 }else if(kind==='booth'){
  for(const s of [-1,1]){
   couch(s*4.75,3.54,1,3.8);
   box(s*1.26,1.45,-6.58,.14,2.9,2.63,ink);
   box(s*.77,1.73,-7.73,.101,1.84,.09,0xfffbe8,0,0,0,lit)
  }
  box(0,1.4,-7.95,2.56,2.8,.16,0xbbc9d3);
  box(0,2.93,-6.62,2.7,.15,2.79,ink);plaque(0,2.89,-5.17,2.6,.45,'IRIS  ·  PHOTO');
  box(0,1.56,-7.65,1.12,.93,.066,ink);ball(0,2.15,-7.72,.11,.105,.091,ink);
  seat(0,-6.32,Math.PI);solid(0,-7.87,2.7,.36);
  for(const s of [-1,1])solid(s*1.26,-6.58,.14,2.63)
 }else if(kind==='ballroom'){
  box(0,.26,-9.7,12.84,.51,3.52,ink);solid(0,-9.7,12.84,3.52);
  box(0,2.38,-11.03,5.84,2.89,.13,0xf8edd1,0,0,0,lit);
  for(const s of [-1,1]){
   for(let j=0;j<11;j++)cyl(s*(3.24+j*.3),2.06,-10.95,.182,3.24,j%2?0x28314c:0x1c2130);
   for(const z of [-4.9,-.15,4.6]){
    const x=s*4.2;
    cyl(x,.37,z,.23,.74,ink);cyl(x,.74,z,1.12,.103,0xf8f7e2);solid(x,z,2.24,2.24);lamp(x,.798,z);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;seat(x+1.52*Math.sin(a),z+1.52*Math.cos(a),a+Math.PI,0x435059)}
   }
  }
 }else if(kind==='hall'||kind==='advising'){
  const portrait=spec.key==='wyatt-portrait';
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const z=-7+j*5.5,x=s*7.45;
    box(x,1.41,z,.23,2.82,1.89,0x59402d);box(x-s*.127,1.97,z,.05,1.07,1.47,0x88a1a3);
    ball(x-s*.21,1.2,z-.68,.079,.08,.08,brass);solid(x,z,.3,1.89);
    if(kind==='advising'){desk(s*3.74,z,true,2.8);continue}
    if(j===1){table(s*4.94,z,1.8,.86);lamp(s*4.94,.8,z)}
    else couch(s*4.94,z,1,3.28)
   }
   box(s*7.81,1.65,-1.53,.44,3.3,16.49,0xdbcfb9);solid(s*7.81,-1.53,.44,16.49)
  }
  if(portrait){
   art(0,-11.68,0,2.5,1.97,2.69);
   plaque(0,.93,-11.63,1.86,.26,'JOE B. WYATT')
  }
 }else if(kind==='innovation'||kind==='fireside'||kind==='ssda'){
  // SSDA has five workstations and a smaller central seating area.
  const research=kind==='ssda',fireside=kind==='fireside';
  if(fireside){
   box(0,1.31,-10.92,4.64,2.62,.89,0xcdb899);
   box(0,1.29,-10.44,3.16,1.9,.06,ink);
   box(0,2.64,-10.92,5.02,.159,1.11,0x805c46);solid(0,-10.92,4.68,1);
   for(let j=-3;j<=3;j++)ball(j*.37,.76,-10.31,.22,.318+.115*Math.cos(j),.12,0xffaf59,j*.19,lit)
  }else{
   box(0,2.35,-11.36,8.32,2.9,.14,ink);box(0,2.35,-11.25,8.12,2.7,.052,0xf6ecd8)
  }
  for(const s of [-1,1]){
   couch(s*2.03,-1.3,1,2.75);table(s*2.03,.03,1.93,.84,.48);mug(s*2.03,.48,.03);
   if(fireside)shelf(s*5.45,-10.87,4.6,6);
   for(let j=0;j<(research&&s===1?2:3);j++){
    const x=5.88*s,z=-7.17+j*5.61;
    table(x,z,2.26,1.19);seat(x,z+.91,Math.PI);screen(x,.8,z-.18);book(x-.65,.8,z+.25)
   }
  }
 }else if(kind==='desk'){
  for(const side of [-1,1]){
   table(side*1.63,-3,3.26,1.45,1.04);
   box(side*1.63,.535,-2.35,3.2,.94,.12,ink);
   for(let i=-7;i<=7;i++)box(side*1.63+i*.208,.53,-2.27,.024,.86,.033,brass);
   screen(side*2.14,1.04,-3.12);seat(side*2.14,-4.32,0);
   shelf(side*5.92,-10.86,4.3,6);shelf(side*7.43,-6,3.8,6,-side*Math.PI/2);
   desk(side*5.33,3.1,false);
   for(let j=0;j<3;j++)book(side*.6,1.04+j*.068,-2.72,.45,-.12*j)
  }
  plaque(0,2.44,-9.4,4,.52,'BORROW   /   RETURN');
  if(spec.key==='stevenson-desk')for(let j=0;j<3;j++){
    const x=1.15+j*.27;
    box(x,1.071,-2.55,.18,.051,.29,ink);box(x,1.10,-2.63,.135,.009,.064,0x98b6a6);
    for(let i=-1;i<=1;i++)for(let k=0;k<4;k++)box(x+i*.048,1.10,-2.544+k*.034,.035,.009,.022,k?0xddd7ca:0xec993b)
  }
 }else if(kind==='cinema'){
  box(0,2.37,-10.9,12,4,.35,ink);
  box(0,2.4,-10.69,10.4,3.38,.05,0xfff5d7,0,0,0,lit);
  for(const s of [-1,1]){
   for(let i=0;i<9;i++)cyl(s*(5.38+i*.22),2.3,-10.1,.16,4.5,i%2?0x843547:0x69203a);
   for(let row=0;row<7;row++)for(let c=0;c<6;c++)seat(s*(1.4+c*.99),-5+row*1.78,Math.PI,0x963649)
  }
 }else if(kind==='gym'){
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const x=side*(j*1.57+1.6);
   box(x,.14,-5,1.05,.21,2.5,ink);box(x,.245,-5,.83,.04,2.28,0x566675);
   for(const a of [-1,1])box(x+a*.46,.79,-5.85,.068,1.24,.09,0xb4bdbe);
   box(x,1.38,-5.88,1.02,.32,.18,ink);box(x,1.39,-5.77,.58,.15,.04,0x41d0d1);
   solid(x,-5,1.05,2.5);
   box(x,.12,2,.85,.075,2,side>0?0x36807e:0x91615a);
   ball(x,.55,1,.39,.39,.39,0x455c85);solid(x,1,.8,.8)
  }
 }else if(kind==='lounge'||kind==='cafe'){
  for(const side of [-1,1]){
   for(let j=0;j<2;j++){
    const x=side*4.9,z=-6+8.5*j;
    couch(x,z,-1,3.77);couch(x,z+3.1,1,3.77);
    table(x,z+1.55,2.49,.82,.53);mug(x-.58,.54,z+1.53);book(x+.31,.54,z+1.58);
   }
   palm(side*2.52,-8,2.27)
  }
  table(0,-10.1,5.2,1.24,1.12);plaque(0,2.3,-11.1,3,.5,kind==='lounge'?'RAND  ·  262':'ALUMNI  ·  CAFÉ')
 }else if(kind==='seminar'||kind==='studio'||kind==='event'){
  box(0,2.1,-11.3,7,2.33,.16,ink);
  box(0,2.1,-11.2,6.76,2.14,.07,kind==='studio'?0xf0efdc:0xc5dbdd);
  if(kind==='studio')for(let j=0;j<28;j++)box(-2.5+(j%7)*.77,2.82-Math.floor(j/7)*.41,-11.15,.38,.29,.02,[0xfbc664,0xfb9f7b,0x6dbeae][j%3]);
  else {table(-4.52,-8,1.5,.82,1.02);screen(-4.52,1.02,-8)}
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const x=side*(kind==='event'?4.66:3.69),z=-5.9+3.48*j;
   if(kind==='studio'){desk(x,z,false,3.2);continue}
   if(kind==='event'){desk(x,z,false,2.8);continue}
   table(x,z,4.6,1.06);for(let k=-1;k<2;k++){seat(x+1.47*k,z+.94,Math.PI);book(x+1.47*k,.802,z,.32,.09*k)}
  }
 }else{
  for(const side of [-1,1]){
   shelf(side*4.83,-10.84,4.15,6);
   for(let j=0;j<(kind==='stack'?5:3);j++){
    const z=-7.15+j*(kind==='stack'?3.12:5.65),x=side*4.2;
    if(kind==='stack'){
     shelf(x,z,5.25,6);
     const section={
      'library-archaeology':'CC', 'library-classics':'PA','library-divinity':'DIV',
      'library-economics':'ECON', 'peabodylib-stack':'S5','peabodylib-stack2':'S2'
     }[spec.key];
     plaque(x-side*2.12,2.02,z+.269,.8,.31,section+'   '+(2*j+(side>0?2:1)),side>0?0x314b57:0x804635)
    }
    else {desk(x,z,kind==='lab'||kind==='music',3.48);
     if(kind==='quiet'){lamp(x-.87,.81,z);lamp(x+.87,.81,z)}
     if(kind==='music'){box(x,1.186,z,1.52,.05,.44,ink);for(let k=0;k<22;k++)box(x-.69+k*.064,1.22,z,.057,.02,.34,0xeeeedd)}
    }
   }
   if(kind!=='stack')for(let j=-1;j<2;j++)shelf(side*7.98,5.3*j,3,5,-side*Math.PI/2)
  }
 }
 return spec.label[0]
}
