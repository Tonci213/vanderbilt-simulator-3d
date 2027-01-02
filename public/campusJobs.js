import {icon} from './icons.js';

// Illustrative shifts and game credits. These links describe the real departments,
// not vacancies, application requirements, or advertised pay rates.
const dining='https://www.vanderbilt.edu/dining/about/employment/student-employees/';
const events='https://www.vanderbilt.edu/student-affairs/student-centers/student-employment/';
const general='https://www.vanderbilt.edu/enrollmentbulletin/student-services/student-employment/';
const words=text=>text.split('|');
const job=(place,office,pay,url,title,ask,good,bad,hint)=>({
 place,office,pay,url,cover:'student-life.webp',title:words(title),ask:words(ask),good:words(good),bad:words(bad),hint:words(hint)
});
export const jobs={
 library:job('library','Central Library',12,'https://www.library.vanderbilt.edu/about/employment/',
  'Circulation assistant|Asisten peminjaman buku|Auxiliar de préstamos',
  'Two books have the same title. Which copy do you scan?|Dua buku berjudul sama. Eksemplar mana yang dipindai?|Dos libros tienen el mismo título. ¿Qué ejemplar escaneas?',
  'Match the request code first|Cocokkan kode pemesanan dulu|Compruebo el código de la solicitud',
  'Grab the newest cover|Ambil yang sampulnya paling baru|Elijo la portada más nueva',
  'Each copy has its own code.|Setiap eksemplar punya kode tersendiri.|Cada ejemplar tiene su propio código.'),
 rec:job('rec','Rec Center',15,'https://www.vanderbilt.edu/recreationandwellnesscenter/employment/',
  'Equipment assistant|Asisten perlengkapan olahraga|Auxiliar de material deportivo',
  'A team changes its order at pickup. What do you do?|Tim mengubah pesanan saat mengambil alat. Apa yang kamu lakukan?|Un equipo cambia el pedido al recogerlo. ¿Qué haces?',
  'Confirm the new list and count the gear|Konfirmasi daftar baru dan hitung ulang alatnya|Confirmo la lista nueva y cuento el material',
  'Hand over the original kit|Serahkan paket lama|Entrego el pedido original',
  'Count the items on the latest ticket.|Hitung alat sesuai pesanan terbaru.|Sigue la lista más reciente.'),
 rand:job('rand','Rand Hall',14,dining,
  'Lunch counter assistant|Asisten konter makan siang|Auxiliar de almuerzos',
  'Two people are waiting for lunch. Who gets the first bag?|Dua orang menunggu makan siang. Siapa yang menerima kantong pertama?|Dos personas esperan su almuerzo. ¿Quién recibe la primera bolsa?',
  'Check the order number|Cocokkan nomor pesanan|Compruebo el número del pedido',
  'Pick the closest person|Pilih orang yang paling dekat|Se la doy a quien esté más cerca',
  'Match the bag to its ticket.|Cocokkan kantong dengan struknya.|Relaciona la bolsa con su recibo.'),
 commons:job('commons','The Commons Center',13,dining,
  'Breakfast crew|Tim sarapan|Equipo de desayunos',
  'The fruit tray is nearly empty. What comes first?|Baki buah hampir kosong. Apa langkah pertamamu?|Queda poca fruta en la bandeja. ¿Qué haces primero?',
  'Ask the kitchen for a refill|Minta tambahan buah ke dapur|Pido más fruta a la cocina',
  'Take fruit from another order|Ambil buah dari pesanan lain|Tomo fruta de otro pedido',
  'Ask for supplies without changing existing orders.|Minta tambahan stok tanpa mengubah pesanan lain.|Pide más producto sin cambiar otros pedidos.'),
 slc:job('slc','Student Life Center',16,events,
  'Event production crew|Tim produksi acara|Equipo de producción',
  'The speaker asks for a second microphone. What next?|Pembicara meminta mikrofon kedua. Apa langkahmu?|La ponente pide otro micrófono. ¿Qué haces?',
  'Confirm with the sound operator and test both|Konfirmasi ke teknisi suara dan uji keduanya|Consulto con sonido y pruebo ambos',
  'Leave an untested mic on stage|Taruh mikrofon di panggung tanpa diuji|Dejo un micrófono sin probar',
  'Coordinate a sound check before the talk.|Koordinasikan uji suara sebelum acara.|Coordina una prueba de sonido.'),
 alumni:job('alumni','Alumni Hall',14,events,
  'Welcome desk host|Petugas meja tamu|Recepción de eventos',
  'A visitor cannot find their workshop. How do you help?|Tamu kesulitan menemukan lokasi lokakarya. Bagaimana kamu membantu?|Una visitante no encuentra su taller. ¿Cómo la ayudas?',
  'Confirm the session and point out the room|Cek sesi dan tunjukkan ruangannya|Confirmo la sesión e indico la sala',
  'Send them to the longest line|Arahkan ke antrean terpanjang|La mando a la fila más larga',
  'Use the event schedule to check the room.|Cari ruangannya di jadwal acara.|Consulta el programa para ubicar la sala.'),
 zeppos:job('zeppos','Zeppos College',14,dining,
  'Café assistant|Asisten kafe|Auxiliar de cafetería',
  'The order says decaf. The cup is unmarked. What next?|Pesanan meminta kopi tanpa kafein, tapi gelasnya tak berlabel. Bagaimana?|Pidieron descafeinado. El vaso no tiene etiqueta. ¿Qué haces?',
  'Check with the barista before serving|Konfirmasi ke barista dulu|Lo verifico con el barista',
  'Assume the cup is correct|Anggap minumannya sudah benar|Supongo que es el correcto',
  'Check first when a label is missing.|Konfirmasi dulu jika labelnya hilang.|Pregunta antes de servir.'),
 kissam:job('kissam','Kissam Center',13,dining,
  'Market stock assistant|Asisten stok minimarket|Auxiliar de inventario',
  'Your shelf count differs from the stock sheet. What next?|Jumlah barang di rak berbeda dari catatan. Bagaimana?|La cantidad del estante no coincide con el inventario. ¿Qué haces?',
  'Recount and flag the difference|Hitung ulang dan laporkan selisihnya|Vuelvo a contar y aviso de la diferencia',
  'Copy yesterday’s number|Salin angka kemarin|Copio el número de ayer',
  'Use the current shelf count.|Gunakan jumlah stok saat ini.|Comprueba las existencias actuales.'),
 ingram:job('ingram','E. Bronson Ingram College',15,dining,
  'Catering assistant|Asisten katering|Auxiliar de catering',
  'Two events share a pickup time. How do you pack?|Dua acara mengambil pesanan bersamaan. Bagaimana kamu mengemasnya?|Dos eventos recogen pedidos a la vez. ¿Cómo los preparas?',
  'Label each order with the room and count|Tulis ruang dan jumlah pada tiap pesanan|Etiqueto cada pedido con sala y cantidad',
  'Mix everything in one crate|Campur semuanya di satu kotak|Mezclo todo en una caja',
  'Keep a separate ticket for each event.|Pisahkan daftar pesanan tiap acara.|Usa un recibo por evento.'),
 rothschild:job('rothschild','Rothschild College',14,dining,
  'Dinner service assistant|Asisten layanan makan malam|Auxiliar de cenas',
  'An item has sold out. What do you tell the guest?|Satu menu habis. Apa yang kamu sampaikan kepada tamu?|Se acabó un plato. ¿Qué le dices a la persona?',
  'Explain and ask which alternative they prefer|Jelaskan dan tanyakan pilihan penggantinya|Explico y pregunto qué alternativa prefiere',
  'Choose another dish without asking|Pilihkan makanan lain tanpa bertanya|Elijo otro plato sin preguntar',
  'Confirm substitutions with the guest.|Konfirmasi dulu sebelum mengganti menu.|Confirma los cambios con la persona.'),
 blair:job('blair','Blair School of Music',16,general,
  'Recital stage assistant|Asisten panggung resital|Auxiliar de escenario',
  'The quartet needs stands for the next piece. What do you check?|Kuartet perlu penyangga partitur untuk lagu berikutnya. Apa yang kamu cek?|El cuarteto necesita atriles. ¿Qué revisas?',
  'Check the stage plan with the manager|Cek denah panggung bersama koordinator|Confirmo el plano con el responsable',
  'Use the last concert’s setup|Gunakan penataan konser sebelumnya|Copio el montaje del concierto anterior',
  'Each ensemble has its own stage plan.|Setiap grup punya tata panggung sendiri.|Cada grupo tiene su propio montaje.'),
 bookstore:job('bookstore','Vanderbilt Bookstore',12,general,
  'Order pickup assistant|Asisten pengambilan buku|Auxiliar de pedidos',
  'The course code matches but the shelf is different. What now?|Kode mata kuliah cocok, tetapi raknya berbeda. Bagaimana?|Coincide el curso pero no el estante. ¿Qué haces?',
  'Check both codes against the ticket|Cek kedua kode pada tiket|Comparo ambos códigos con el recibo',
  'Use the course code alone|Pakai kode mata kuliah saja|Uso solo el código del curso',
  'The shelf and course must both match.|Rak dan kode mata kuliah harus cocok.|Deben coincidir estante y curso.')
};

// Each round builds a different ticket. A worker can correct individual
// quantities without losing the other items or restarting the shift.
const stations={
 rand:['Lunch pickup|Pesanan makan siang|Recogida de almuerzos','Sandwich|Roti isi|Sándwich','Apple|Apel|Manzana','Juice|Jus|Zumo'],
 commons:['Breakfast tray|Baki sarapan|Bandeja de desayuno','Bagel|Bagel|Rosquilla','Yogurt|Yoghurt|Yogur','Banana|Pisang|Plátano'],
 zeppos:['Café order|Pesanan kafe|Pedido de cafetería','Latte|Latte|Café con leche','Tea|Teh|Té','Muffin|Muffin|Magdalena'],
 kissam:['Restock the shelf|Isi ulang rak|Reponer el estante','Water|Air mineral|Agua','Granola|Granola|Granola','Crackers|Biskuit|Galletas'],
 ingram:['Catering crate|Kotak katering|Caja de catering','Plate|Piring|Plato','Cup|Gelas|Vaso','Napkin|Serbet|Servilleta'],
 rothschild:['Dinner order|Pesanan makan malam|Pedido de cena','Soup|Sup|Sopa','Salad|Salad|Ensalada','Rice bowl|Nasi mangkuk|Bol de arroz'],
 slc:['Stage equipment|Peralatan panggung|Equipo de escenario','Mic|Mikrofon|Micro','Cable|Kabel|Cable','Stand|Penyangga|Soporte'],
 alumni:['Welcome desk|Meja tamu|Recepción','Badge|Tanda nama|Credencial','Map|Peta|Mapa','Program|Susunan acara|Programa'],
 blair:['Recital setup|Perlengkapan resital|Preparación del recital','Chair|Kursi|Silla','Stand|Penyangga|Atril','Score|Partitur|Partitura']
};
export function dutyShift({place,show,tr,back,done}){
 const job=jobs[place],station=stations[place];
 if(!job||!Array.isArray(station))return back();
 const [label,...items]=station.map(text=>tr(...words(text)));
 const start=Math.floor(Math.random()*3),order=Math.floor(10+Math.random()*87);
 const goals=[[1,0,2],[1,2,1],[3,1,2]];
 let phase=0,finished=false;
 function round(){
  const active=phase;
  const need=items.map((_,i)=>goals[active][(i+start+active)%3]);
  const count=[0,0,0];
  const progress=goals.map((_,i)=>'<span class="'+(active===i?'active':active>i?'served':'')+'">'+(active>i?icon('check'):i+1)+'</span>').join('');
  const lines=items.map((item,i)=>'<b id="goal'+i+'">'+need[i]+' × '+item+'</b>').join('');
  const adjust=items.map((item,i)=>'<div style="display:flex;align-items:center;gap:8px;padding:5px 0">'+
   '<b style="flex:1;overflow-wrap:anywhere;color:#fff">'+item+'</b>'+
   '<button type="button" class="neutral" id="less'+i+'" aria-label="'+tr('Remove','Kurangi','Quitar')+' '+item+'" style="min-width:44px">−</button>'+
   '<output id="qty'+i+'" style="min-width:2ch;text-align:center;color:#fff">0</output>'+
   '<button type="button" class="neutral" id="more'+i+'" aria-label="'+tr('Add','Tambah','Añadir')+' '+item+'" style="min-width:44px">+</button></div>').join('');
  show('<section class="sf-scene"><div class="sf-titles"><div class="eyebrow">'+job.office+'</div>'+
   '<div class="sf-progress">'+progress+'</div><h3 tabindex="-1" id="dutyLabel">'+label+' #'+(order+active)+'</h3></div>'+
   '<div class="sf-order"><div class="sf-bubble"><p>'+tr('Use + and − to match this list.','Gunakan + dan − untuk menyiapkan pesanan ini.','Usa + y − para completar esta lista.')+'</p>'+
   '<div class="sf-ticket">'+lines+'</div></div></div><div style="padding:7px var(--sf-gutter)">'+adjust+'</div>'+
   '<div class="sf-message" id="dutyFeedback" role="status"></div>'+
   '<div class="sf-actions"><button type="button" id="dutyBack" class="neutral">'+tr('Back','Kembali','Volver')+'</button>'+
   '<button type="button" id="dutySend" class="primary" disabled>'+icon('check')+
   (active===2?tr('Finish shift','Selesaikan giliran','Terminar turno'):tr('Hand over','Serahkan','Entregar'))+'</button></div></section>','shiftPanel');
  const find=id=>document.getElementById(id);
  const send=find('dutySend'),status=find('dutyFeedback');
  const valid=()=>!finished&&active===phase&&send.isConnected;
  const match=()=>need.every((v,i)=>v===count[i]);
  function update(){
   items.forEach((_,i)=>{
    find('less'+i).disabled=!count[i];
    find('more'+i).disabled=count[i]>=4;
    find('qty'+i).textContent=String(count[i]);
    find('goal'+i).classList.toggle('met',count[i]===need[i])
   });
   const over=count.findIndex((n,i)=>n>need[i]);
   send.disabled=!match();
   status.dataset.response=over>=0?'warn':match()?'yes':'';
   status.textContent=over>=0?items[over]+' · '+tr('Remove','Kurangi','Quita')+' '+(count[over]-need[over]):
    match()?tr('All quantities match.','Semua jumlah sudah cocok.','Todas las cantidades coinciden.'):
    tr('Items ready','Jenis yang siap','Productos listos')+' · '+count.filter((v,i)=>v===need[i]).length+'/3'
  }
  for(let i=0;i<3;i++){
   find('less'+i).onclick=()=>{if(valid()&&count[i]>0){count[i]--;update()}};
   find('more'+i).onclick=()=>{if(valid()&&count[i]<4){count[i]++;update()}}
  }
  find('dutyBack').onclick=()=>{if(valid()){finished=true;back()}};
  send.onclick=()=>{
   if(!valid()||!match())return;
   if(++phase<goals.length)return round();
   finished=true;done()
  };
  update();find('dutyLabel').focus({preventScroll:true})
 }
 round()
}

export function handover(place,year,step){
 const job=jobs[place];if(!job)return null;
 const lead={prompt:job.ask,options:[job.good,job.bad,words('Close the ticket without checking it|Tutup pesanan tanpa memeriksanya|Cerrar el pedido sin revisarlo')],why:job.hint};
 const received=2+((year+step)%3),requested=received+1;
 const check={prompt:words('At '+job.office+', your colleague counts '+received+' items on a ticket for '+requested+'. What will you enter in the handover log?|Di '+job.office+', rekanmu menghitung '+received+' barang untuk pesanan '+requested+'. Apa yang kamu tulis saat serah terima?|En '+job.office+' cuentas '+received+' artículos de un pedido de '+requested+'. ¿Qué anotas en el relevo?'),
  options:[words('Record '+received+' received and one still due|Catat '+received+' diterima dan satu masih kurang|Anotar '+received+' recibidos y uno pendiente'),words('Mark all '+requested+' as received|Tandai '+requested+' sudah diterima|Anotar '+requested+' recibidos'),words('Erase the request and start again|Hapus pesanan dan mulai lagi|Borrar la solicitud y empezar de nuevo')],
  why:words('The next shift needs both the count and the outstanding item.|Petugas berikutnya perlu tahu jumlah yang diterima dan yang masih kurang.|El siguiente turno necesita el recuento y el artículo pendiente.')};
 return {count:2,rank:1,label:job.title,heading:words('On shift|Saat bertugas|Durante el turno'),questions:[lead,check]};
}
