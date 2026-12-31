import {placeNotes,chapterFor,chapterLinks,guideId} from './campusChapters.js';
import {gateStart} from './geography.js';
import {bridgeWest} from './bridge.js';
import {building} from './doors.js';
import {compareCard} from './photoAtlas.js';
import {tourSheet} from './tourDetails.js';
import {stops} from './tourRoute.js';
import {visitPoints} from './visitPoints.js';
import {icon} from './icons.js';

const lawn=visitPoints.find(q=>q.id==='lawn');
const local={
 kirkland:[
  ['A clock tower rises above the brick façade. The broad central stairs lead to a pointed arch. On both sides, follow the curving stone steps and iron rails to the upper landings.',
   'In 1875 the building held all of Vanderbilt’s classrooms and laboratories. After a fire in 1905 the university rebuilt it with a single tower. Today Kirkland Hall houses university administration.'],
  ['Di bawah menara jam, tangga utama mengarah ke pintu dengan lengkung runcing. Perhatikan tangga batu di kiri dan kanan. Keduanya berbelok mengikuti pagar besi menuju bordes di samping gedung.',
   'Pada 1875, seluruh ruang kelas dan laboratorium Vanderbilt berada di sini. Setelah kebakaran pada 1905, kampus membangun kembali gedung ini dengan satu menara. Kini Kirkland Hall menjadi pusat administrasi universitas.'],
  ['Bajo la torre del reloj, la escalinata central conduce a un arco apuntado. A ambos lados, las escaleras de piedra se curvan junto a las barandillas de hierro hasta los descansillos.',
   'En 1875 este edificio albergaba todas las aulas y laboratorios de Vanderbilt. Tras el incendio de 1905 se reconstruyó con una sola torre. Hoy es la sede administrativa de la universidad.']
 ],
 lawn:[
  ['Between classes, follow the paths around the lawn. On a sunny afternoon you might see friends throwing a Frisbee or reading in hammocks under the trees.',
   'This is where students gather for the Rites of Spring music festival. New students also cross the lawn during Founders Walk. Look northeast for the brick terrace and green umbrellas of Alumni Hall.'],
  ['Ikuti jalan setapak di tepi lapangan. Saat cuaca cerah, kamu bisa melihat mahasiswa bermain frisbee atau membaca di hammock di bawah pohon sambil menunggu kelas berikutnya.',
   'Saat festival Rites of Spring, mahasiswa berkumpul di sini untuk menonton konser. Mahasiswa baru juga melewati lapangan ini saat Founders Walk. Lihat ke arah timur laut untuk menemukan teras bata dan payung hijau Alumni Hall.'],
  ['Sigue los senderos que rodean el césped. Entre clases, es habitual ver a estudiantes jugando al frisbi o leyendo en hamacas bajo los árboles.',
   'El festival Rites of Spring llena el césped de música en vivo. Los estudiantes nuevos también pasan por aquí durante Founders Walk. Al noreste verás la terraza de ladrillo y las sombrillas verdes de Alumni Hall.']
 ],
 rec:[
  ['The glass lobby faces the soccer and lacrosse field. The Recreation and Wellness Center has a 16-lane, 25-yard pool, courts for basketball, volleyball and badminton, a climbing wall and a bowling alley.',
   'On the east side, a 300-meter track circles the indoor turf field in the Field House. Walk south to see the boats stored near Children’s Way and the outdoor playing fields.'],
  ['Lobi kaca menghadap lapangan sepak bola dan lacrosse. Di Recreation and Wellness Center ada kolam sepanjang 25 yard dengan 16 lintasan, lapangan basket, voli dan bulu tangkis, dinding panjat, serta arena boling.',
   'Di sisi timur, lintasan lari 300 meter mengitari lapangan rumput sintetis di dalam Field House. Berjalanlah ke selatan untuk melihat rak kayak dekat Children’s Way dan lapangan olahraga luar ruang.'],
  ['El vestíbulo acristalado da al campo de fútbol y lacrosse. El Recreation and Wellness Center cuenta con una piscina de 25 yardas y 16 carriles, canchas de baloncesto, voleibol y bádminton, un muro de escalada y una bolera.',
   'Al este, una pista de 300 metros rodea el campo de césped artificial cubierto del Field House. Al sur encontrarás los kayaks junto a Children’s Way y los campos al aire libre.']
 ],
 rand:[
  ['Walk up the front steps or follow the ramp to the terrace. The covered walkway leads past outdoor tables toward the entrance to Sarratt Student Center and Rand Dining Hall.',
   'Students meet for lunch at Rand, see exhibitions in the Sarratt Gallery and catch films in Sarratt Cinema. The buildings were once separate. A walkway ran beneath the bridge between the two parts of Sarratt.'],
  ['Naik tangga depan atau ikuti jalur landai ke teras. Koridor beratap melewati meja-meja di luar dan mengarah ke pintu masuk Sarratt Student Center dan Rand Dining Hall.',
   'Mahasiswa biasa makan siang di Rand, melihat pameran di Sarratt Gallery, lalu menonton film di Sarratt Cinema. Dulu, untuk mencapai Rand, mahasiswa berjalan di bawah jembatan yang menghubungkan dua bagian Sarratt.'],
  ['Sube los escalones de la entrada o sigue la rampa hasta la terraza. El corredor cubierto pasa junto a las mesas y conduce a Sarratt Student Center y Rand Dining Hall.',
   'Los estudiantes almuerzan en Rand, visitan exposiciones en Sarratt Gallery y ven películas en Sarratt Cinema. Antes se llegaba a Rand por debajo del puente que unía las dos secciones de Sarratt.']
 ],
 alumni:[
  ['From the lawn, a broad stone staircase leads onto the terrace between two red-brick walls. At each end of the building a shorter stairway rises to a doorway beneath a projecting window.',
   'Designed by Henry C. Hibbs, Alumni Hall opened in 1925 as Vanderbilt’s first student center. The Graduate School has offices on the first floor. In the Memorial Room upstairs, two facing fireplaces commemorate 44 members of the Vanderbilt community lost in World War I.'],
  ['Dari lapangan, naik tangga batu lebar di antara dua dinding bata merah menuju teras. Di ujung kiri dan kanan gedung ada tangga yang lebih pendek menuju pintu di bawah jendela yang menjorok keluar.',
   'Alumni Hall, karya Henry C. Hibbs, dibuka pada 1925 sebagai pusat kegiatan mahasiswa pertama Vanderbilt. Kantor Graduate School ada di lantai satu. Di Memorial Room di atasnya, dua perapian saling berhadapan. Di atasnya terukir nama 44 anggota komunitas Vanderbilt yang gugur dalam Perang Dunia I.'],
  ['Desde el césped, una ancha escalinata de piedra entre dos muros de ladrillo rojo sube a la terraza. A cada extremo del edificio hay otra escalera más corta que lleva a una puerta bajo una ventana saliente.',
   'Diseñado por Henry C. Hibbs, Alumni Hall abrió en 1925 como el primer centro estudiantil de Vanderbilt. La Graduate School tiene oficinas en la primera planta. En la sala conmemorativa de arriba, dos chimeneas recuerdan a 44 miembros de la comunidad que murieron en la Primera Guerra Mundial.']
 ]
};
const corridor=[
 ['The pedestrian bridge crosses 21st Avenue South near Edgehill Avenue. It opened in 2002 to connect Vanderbilt’s main campus and Peabody without crossing traffic at street level.',
  'Follow the covered walkway on the west side toward Stevenson. To the east, the paths lead to One Magnolia Circle, home to Susan Gray School, and the tree-lined Peabody Esplanade.'],
 ['Jembatan ini melintasi 21st Avenue South di dekat Edgehill Avenue. Sejak 2002, pejalan kaki bisa berpindah dari kampus utama Vanderbilt ke Peabody tanpa menyeberang di tengah lalu lintas.',
  'Di sisi barat, ikuti jalur beratap menuju kompleks Stevenson. Di sisi timur, jalan setapak mengarah ke One Magnolia Circle, tempat Susan Gray School berada, dan ke Peabody Esplanade yang diapit pepohonan.'],
 ['El puente peatonal cruza la avenida 21 Sur cerca de Edgehill Avenue. Desde 2002 une el campus principal de Vanderbilt y Peabody sin necesidad de cruzar entre los coches.',
  'Al oeste, sigue la pasarela cubierta hacia Stevenson. Al este, los caminos llevan a One Magnolia Circle, donde está Susan Gray School, y a los árboles de Peabody Esplanade.']
];
export const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const search=name=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+', Vanderbilt University, Nashville, TN');
const curated={2:'lawn',14:'rec',24:'rand'};
// Door meshes and map markers can arrive without a record or tour summary.
// Resolve those against the actual place before asking for its panorama.
function storyPoint(point){
 const p=point?.p||point,id=guideId(p);
 if(p?.record||p?.arrival||p?.bridgeView)return p;
 if(id==='gate')return {...stops[1],...gateStart,id,arrival:true};
 if(id==='bridge')return {...bridgeWest,id,bridgeView:true,google:p.google||bridgeWest.google};
 return visitPoints.find(q=>q.id===p?.id)||stops.find(q=>q.id===id)||
  visitPoints.find(q=>q.id===id)||building(id)||p
}
export function storyFor(p,lang=0){
 p=storyPoint(p);
 const chapter=chapterFor(p,lang);
 if(p.bridgeView)return {paragraphs:chapter?.paragraphs||corridor[lang],google:p.google,entry:stops[9],exact:false};
 if(p.id==='murray')return {paragraphs:chapter.paragraphs,google:search(p.name),entry:stops[12],exact:false};
 if(!p.record&&chapter&&(p.id==='curb'||p.id==='wellness')){
  return {paragraphs:chapter.paragraphs,google:search(p.name),entry:stops[p.id==='curb'?9:16],exact:false}
 }
 const d=tourSheet(p,lang);
 const id=d.isPlace?p.id:curated[d.i]||d.id;
 const extra=d.context&&d.i!==0?d.context+' · '+d.facts:d.facts;
 const stories=d.isPlace?[d.description,d.material]:p.arrival?[p.summary[lang],d.facts]:
 [d.description,d.material&&!d.context?d.material:extra];
 const paragraphs=chapter?.paragraphs||local[id]?.[lang]||[...new Set(stories.filter(Boolean))];
 const google=d.google||(id==='lawn'?lawn.google:search(d.i===1?'Old Gym':d.name));
 return {paragraphs,google,entry:d.entry,exact:d.exact,interior:d.guide?.panorama}
}
const out=(url,text,mark)=>'<a href="'+escapeText(url)+'" target="_blank" rel="noopener noreferrer">'+icon(mark)+'<span>'+escapeText(text)+'</span>'+icon('out')+'</a>';
export function renderStory(p,lang,showLinks=true){
 p=storyPoint(p);
 const d=storyFor(p,lang);
 const panorama=d.exact?'YouVisit 360°':['Nearby 360°','Sekitar 360°','Cerca 360°'][lang]+' · '+d.entry.name;
 const interior=['Inside','Interior','Interior'][lang];
 const actions=out(d.google,'Google Maps','pin')+(d.exact&&!p.arrival?out(d.entry.link,panorama,'sphere'):'')+(d.interior&&p.record?out(d.interior,interior,'home'):'');
 return '<div class="storyCopy23" tabindex="0">'+placeNotes(d.paragraphs,lang)+chapterLinks(p,lang)+'</div>'+(showLinks?'<div class="storyLinks23">'+actions+'</div>':'')+compareCard(p,lang)
}

