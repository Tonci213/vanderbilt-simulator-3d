import {workCost,afterWork,recover} from './energy.js';
import {workWeek,finishWork} from './workWeek.js';
import {boardPrice,deckId,decks,boardArt} from './skate.js';
import {trafficRule,trafficBlocked} from './traffic.js';
import {ridingSurface} from './bikeSafety.js';
import {record} from './phone.js';
import {icon} from './icons.js';
import {building,roomName} from './doors.js';
import {closestStop,driveAt,driveMark,courseLength} from './service.js';
import {sidewalk} from './transport.js';
import {bridgeHeight} from './bridge.js';
import {stairHeight} from './terrain.js';
const $=id=>document.getElementById(id);
const gear='https://www.library.vanderbilt.edu/technology/hardwaresoftware/equipment/?library=Science+and+Engineering+Library';
const policy='https://studenthandbook.vanderbilt.edu/battery-operated-mobility-devices';
const link=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+' ↗</a>';
const prices={skate:boardPrice,scooter:46,car:90,calculator:18,pencil:2,meal:7};
const money=n=>'$'+Number(n).toFixed(2);
export function account(g,amount,title){
 const value=Math.round((g.values[3]+amount)*100)/100;
 if(value<0||!Number.isSafeInteger(Math.round(value*100)))return false;
 g.values[3]=value;record(g,amount,title);return true
}
export function createPocket({s,life,beforeSkate,lang,tr,show,close,notice,route,aim,repaint,walk,fx,clear}){
 let backToLevels=null;
 let pending=null,reason='',driver=null,lastHint=0,crowdHint=0;
 const game=()=>life.state(),wallet=()=>game().values[3];
 const usable=()=>life.active&&!life.sample;
 const shopping=()=>usable()||!!(backToLevels&&game().profile&&!life.sample);
 const bag=()=>game().kit??={};
 const owns=k=>!!bag()[k];
 const room=()=>s.room?.id;
 const here=(key,level='')=>room()===key&&(s.room.level||'')===level;
 const item={
  skate:['Skateboard','Skateboard','Monopatín'],
  scooter:['E-scooter','Skuter listrik','Patinete eléctrico'],car:['Campus mini car','Mobil mini','Minicoche'],
  calculator:['Scientific calculator','Kalkulator ilmiah','Calculadora científica'],
  pencil:['Pencil set','Set pensil','Lápices'],meal:['Lunch','Makan siang','Almuerzo'],
  rent:['Shared scooter','Sewa skuter','Patinete de alquiler'],bike:['Bike rental','Sewa sepeda','Alquiler de bici'],
  job:['Bookstore shift','Giliran di toko buku','Turno en la librería']
 };
 const word=k=>item[k][lang()];
 const balance=()=>'<div class="pocketBal">'+icon('wallet')+'<span>'+tr('Game wallet','Dompet gim','Saldo del juego')+'</span><b>'+money(wallet())+'</b></div>';
 const choices=[];
 function row(glyph,title,sub,side,run){
  const i=choices.push(run)-1;
  return '<button data-buy="'+i+'" class="buyRow" '+(!run?'disabled':'')+'>'+icon(glyph)+'<span>'+title+'<small>'+sub+'</small></span><b>'+(side||icon('right'))+'</b></button>'
 }
 function panel(title,body,links='',home=false){
  show('<div class="eyebrow">Vanderbilt · Student Life</div><h3>'+title+'</h3>'+balance()+
  (reason?'<div role="status" class="receipt">'+reason+'</div>':'')+body+'<div class="roomSources">'+links+'</div><p class="roomFine">'+tr('Prices, work, vehicle routes and credits are simulated.','Harga, pekerjaan, rute kendaraan, dan saldo hanya berlaku di gim.','Precios, empleo, rutas y saldo simulados.')+'</p><div class="roomButtons">'+(home?'':'<button id="pBack" class="neutral">'+tr('Wallet','Dompet','Billetera')+'</button>')+'<button class="primary" '+(backToLevels?'id="garageDone"':'data-close')+'>'+tr('Continue','Lanjut','Continuar')+'</button></div>','roomPanel pocket');
  reason='';
  const actions=choices.splice(0);
  for(const button of document.querySelectorAll('[data-buy]'))button.onclick=()=>{if(button.isConnected)actions[+button.dataset.buy]?.()};
  if($('pBack'))$('pBack').onclick=backToLevels?rides:open;
  if($('garageDone'))$('garageDone').onclick=()=>{const back=backToLevels;backToLevels=null;back()}
 }
 function transact(amount,key){
  if(!usable()||!account(game(),amount,item[key]))return false;
  life.saveGame();return true
 }
 function save(){life.saveGame();fx('bell');repaint()}
 function follow(target,label){
  close();pending=s.room?target:null;
  if(s.room){notice(tr('Walk out first. Then follow the dots.','Keluar gedung dulu, lalu ikuti titik emas.','Sal primero y sigue los puntos.'));return}
  if(driver)walk();
  if(driver)return;
  route(target);notice(label||roomName(target))
 }
 const go=(id,key)=>{aim(key);follow(building(id))};
 function saveReceipt(k){
  const r={time:Date.now(),paid:Math.round(prices[k]*100),balance:Math.round(wallet()*100)};
  (game().receipts??={})[k]=r
 }
 function receiptText(k,r){
  const time=new Date(r.time).toLocaleString(['en-US','id-ID','es-ES'][lang()]);
  return '<article class="rideReceipt"><strong>'+word(k)+'</strong><small>VU-'+r.time.toString(36).toUpperCase()+'-'+k.toUpperCase()+' · '+time+'</small><span>'+tr('Paid','Dibayar','Pagado')+' <b>'+money(r.paid/100)+'</b></span><span>'+tr('Balance after purchase','Saldo setelah pembelian','Saldo tras la compra')+' <b>'+money(r.balance/100)+'</b></span></article>'
 }
 function history(){
  const list=Object.keys(prices).filter(k=>game().receipts?.[k]).sort((a,b)=>game().receipts[b].time-game().receipts[a].time);
  panel(tr('Purchase history','Riwayat pembelian','Historial de compras'),list.map(k=>receiptText(k,game().receipts[k])).join('')||'<p>'+tr('Your next ride purchase will appear here.','Struk pembelian kendaraan berikutnya akan muncul di sini.','Aquí aparecerá el recibo de tu próxima compra.')+'</p>')
 }
 function paid(k,next){
  saveReceipt(k);save();
  if(!owns(k)||!game().receipts?.[k]){reason=tr('Check your wallet balance.','Periksa saldo dompetmu.','Revisa tu saldo.');return rides()}
  reason=tr('Purchase receipt','Struk pembelian','Recibo de compra')+receiptText(k,game().receipts[k]);next()
 }
 function trade(k,next){
  if(!(k==='car'||k==='scooter'?shopping():usable()))return;
  if(k==='car'&&!owns('license'))return permitDesk();
  life.saveGame();
  if(owns(k)&&k!=='meal')return next();
  if(!account(game(),-prices[k],item[k])){reason=tr('Still needed','Saldo kurang','Faltan')+' '+money(prices[k]-wallet())+' · '+tr('Earn more from campus shifts.','Tambah saldo dengan bekerja di kampus.','Gana más con un turno en el campus.');return ['car','scooter'].includes(k)?vehicle(k):open()}
  const g=game();
  const energyBefore=g.values[0];
  if(k==='meal'){recover(g);g.meal=Math.min(100,g.meal+52);g.values[0]=Math.min(100,g.values[0]+24)}
  else {bag()[k]=true;if(k==='scooter')bag().registered=true}
  if(k==='car'||k==='scooter')return paid(k,next);
  reason=word(k)+' · −'+money(prices[k]);
  if(k==='meal')reason+=' · '+tr('Energy','Energi','Energía')+' +'+(g.values[0]-energyBefore);
  save();next()
 }
 const arriveHere=()=>here('bookstore')||here('rand')||here('commons')||here('stevenson','stevenson-desk');
 const label=()=>here('bookstore')?'Bookstore':here('rand')||here('commons')?word('meal'):here('stevenson','stevenson-desk')?tr('Loans','Pinjam','Préstamos'):tr('Wallet','Dompet','Billetera');
 function tools(){
  const desk=here('stevenson','stevenson-desk'),store=here('bookstore'),g=game(),has=owns('calculator')||owns('loan');
  const order=(k,sub)=>row('book',word(k),sub,owns(k)?'✓':tr('Buy','Beli','Comprar')+' · '+money(prices[k]),owns(k)?null:()=>store?trade(k,tools):go('bookstore'));
  const loan=()=>{
   if(!desk&&room()==='stevenson'){close();aim('stevenson-desk');s.liftOpen();return}
   if(!desk)return go('stevenson','stevenson-desk');
   bag().loan=!bag().loan;save();tools()};
  const today='store-'+life.clock().dateKey;
  let body='<p>'+tr('Your study group needs a calculator to split a supply budget. Borrow one or buy your own.','Teman kelompokmu perlu kalkulator untuk membagi anggaran perlengkapan. Pinjam dulu atau beli sendiri.','Tu grupo necesita una calculadora para repartir un presupuesto. Pide una o compra la tuya.')+'</p>';
  body+=row('book',owns('loan')?tr('Return TI-84 Plus','Kembalikan TI-84 Plus','Devolver TI-84 Plus'):tr('Borrow TI-84 Plus','Pinjam TI-84 Plus','Pedir TI-84 Plus'),tr('Stevenson · Level 2 · Service desk','Stevenson · Lift 2 · Meja peminjaman','Stevenson · Nivel 2 · Préstamos'),desk?'$0':icon('route'),loan);
  body+=order('calculator','Vanderbilt Bookstore')+order('pencil','Vanderbilt Bookstore');
  body+=row('cap',tr('Group budget','Anggaran kelompok','Presupuesto del grupo'),has?tr('Try a problem','Kerjakan soal','Resolver ejercicio'):tr('Find a calculator first','Cari kalkulator dulu','Consigue una calculadora'),owns('solved')?'✓':'+5',has&&!owns('solved')?quiz:null);
  const energy=g.profile&&!g.shifts.includes(today)?' · −'+workCost(g)+' '+tr('energy','energi','energía'):'';
  body+=row('portfolio',word('job'),tr('Sort a pickup order','Siapkan pesanan buku','Preparar un pedido')+energy,g.shifts.includes(today)?'✓':'+$12',g.shifts.includes(today)?null:()=>store?shift(today):go('bookstore'));
  panel(tr('Study supplies','Peralatan kuliah','Material de estudio'),body,link(gear,tr('Equipment list','Katalog peminjaman','Catálogo de préstamos')))
 }
 function quiz(){
  const body='<p>'+tr('Five students share $96 of supplies after a $16 discount. What does each pay?','Lima mahasiswa membeli perlengkapan seharga total $96. Setelah potongan $16, berapa bagian masing-masing?','Cinco estudiantes comparten una compra de $96 con un descuento de $16. ¿Cuánto paga cada uno?')+'</p>';
  panel(tr('Split the bill','Bagi biaya','Dividir la cuenta'),body+[19.2,16,20].map(n=>row('wallet',money(n),'','',()=>{
    if(n!==16){reason=tr('Subtract the discount, then divide by five.','Kurangi diskon dulu, lalu bagi lima.','Resta el descuento y divide entre cinco.');return quiz()}
    if(!owns('solved')){bag().solved=true;game().values[1]=Math.min(100,game().values[1]+5);save()}
    reason=tr('Exactly! $80 ÷ 5 = $16. Learning +5','Benar! $80 ÷ 5 = $16. Belajar +5','¡Exacto! $80 ÷ 5 = $16. Estudio +5');tools()
  })).join(''))
 }
 function shift(key,i=0){
  const tasks=['BIO 120 · B7','EDUC 203 · A5','MATH 101 · C4'],task=tasks[i];
  if(!here('bookstore')||game().shifts.includes(key))return tools();
  if(workWeek(game(),life.clock().dateKey).full)return life.phone.jobs();
  if(life.arrival&&!life.arrival.ready('bookstore'))return life.arrival.apply('bookstore',()=>shift(key),tools);
  const g=game(),fatigue=g.profile?workCost(g):8;
  if(g.values[0]<fatigue){
   const msg=tr('Eat or rest first. Energy needed','Makan atau istirahat dulu. Kebutuhan energi','Come o descansa primero. Energía necesaria')+' · '+fatigue;
   if(life.phone.rest)return life.phone.rest(msg);
   reason=msg;return open()
  }
  panel(word('job')+' · '+(i+1)+'/3','<p>'+tr('Match the course AND shelf on the ticket.','Cocokkan kode mata kuliah dan rak pada tiket.','Busca el curso y estante del recibo.')+'</p><div class="pocketTicket">'+task+'</div>'+
  [task,task.slice(0,-1)+'2',tasks[(i+1)%3]].sort().map(a=>row('book',a,'','',()=>{
   if(a!==task){reason=tr('Check the course and shelf.','Cek kembali kode dan rak.','Revisa el código y el estante.');return shift(key,i)}
   if(i<2)return shift(key,i+1);
   if(g===game()&&g.values[0]>=fatigue&&!g.shifts.includes(key)&&usable()&&(!life.arrival||life.arrival.ready('bookstore'))&&account(game(),12,item.job)){
    finishWork(g,life.clock().dateKey);g.shifts.push(key);if(g.job==='bookstore')g.job=null;
    g.values[0]-=fatigue;afterWork(g);g.elapsed+=150;life.arrival?.worked();save();
    reason=tr('Order ready. You earned $12.','Pesanan siap. Kamu mendapat $12.','Pedido listo. Ganaste $12.')+' · '+tr('Energy','Energi','Energía')+' −'+fatigue;
    if(life.arrival?.needsCard())return life.arrival.followup(close,tools)
   }
   tools()
  })).join(''))
 }
 function open(){
  if(!usable())return;
  const meal=here('rand')||here('commons');
  panel(tr('My wallet','Dompetku','Mi billetera'),
   row('portfolio',tr('Find a shift','Cari giliran kerja','Buscar turno'),tr('Campus jobs','Pekerjaan kampus','Empleos en el campus'),'HireADore',life.phone.jobs)+
   row('book',tr('Books, equipment & shifts','Buku, peralatan & kerja','Libros, equipo y trabajo'),'Bookstore · Stevenson',owns('solved')?'✓':'',tools)+
   row('cup',word('meal'),meal?tr('Eat now · Energy +24','Makan sekarang · Energi +24','Comer · Energía +24'):'Rand · Commons',money(prices.meal),()=>meal?trade('meal',open):go('rand'))+
   (!meal?row('cup','The Commons Center',tr('Find lunch','Cari makan siang','Almuerzo'),icon('route'),()=>go('commons')):'')+
   row('own',tr('My transportation','Kendaraanku','Mis vehículos'),word('skate')+' · '+word('scooter')+' · '+word('car'),'',rides)+
   row('wallet',tr('Transactions','Riwayat transaksi','Transacciones'),tr('Check your earnings and spending','Periksa upah dan pengeluaran','Ingresos y gastos'),'',life.phone.wallet)+
   (here('bookstore')?row('portfolio',word('job'),'Vanderbilt Bookstore','+$12',tools):''),
   link('https://www.vanderbilt.edu/enrollmentbulletin/student-services/student-employment/','Student Employment · FWS')+link('https://www.vanderbilt.edu/isss/','ISSS'),true)
 }
 function rules(){
  const lines=[
   tr('Register before riding. Use designated outdoor racks and charging areas.','Daftarkan skuter sebelum berkendara. Gunakan rak dan area pengisian daya khusus di luar.','Regístralo antes de usarlo. Utiliza aparcamientos y zonas de carga al aire libre.'),
   tr('Yield to walkers. Dismount at posted zones and in crowds. No riding indoors, in garages or on covered walks.','Dahulukan pejalan kaki. Turun di zona bertanda dan saat ramai. Dilarang berkendara di dalam gedung, garasi, dan jalur beratap.','Cede el paso. Baja en zonas señalizadas o concurridas. No circules en interiores, garajes ni pasos cubiertos.'),
   tr('Keep the scooter and battery outside. Use a front light and rear light or reflector after dark.','Skuter dan baterai harus tetap di luar. Saat gelap gunakan lampu depan dan lampu atau reflektor belakang.','Deja patinete y batería afuera. De noche utiliza luz delantera y luz o reflector trasero.')
  ];
  return '<ul class="rules">'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ul>'
 }
 function rides(){
  if(!shopping())return;
  const owned=(k,glyph,sub)=>row(glyph,word(k),sub,owns(k)?'✓':money(prices[k]),()=>vehicle(k));
  const here=driver||s.mode==='scooter'||s.mode==='bike'||s.mode==='skate';
  panel(tr('My transportation','Kendaraanku','Mis vehículos'),
   (here?row('walk',tr('Park & walk','Parkir dan jalan','Aparcar y caminar'),'',icon('walk'),()=>{close();walk()}):'')+
   owned('skate','skate',owns('skate')?decks[deckId(bag().skateFinish)].name[lang()]+' · '+tr('Owned','Milikmu','En propiedad'):tr('Personal · 3 designs · No rental fees','Pribadi · 3 desain · Bebas biaya sewa','Personal · 3 diseños · Sin alquiler'))+
   (owns('scooter')?row('scooter',word('scooter'),tr('Owned · My Ride','Milikmu · MyRide','En propiedad · Mis vehículos'),
    s.mode==='scooter'&&!s.rentalKind?tr('Park','Parkir','Aparcar'):tr('Ride','Pakai','Usar'),rideScooter):
    owned('scooter','scooter',tr('Personal scooter','Skuter pribadi','Patinete personal')))+
   owned('car','own',tr('Own a car · Street circuit','Mobil sendiri · Sirkuit jalan raya','Coche propio · Circuito urbano'))+
   row('wallet',tr('Purchase history','Riwayat pembelian','Historial de compras'),tr('View your ride receipts','Lihat struk kendaraanmu','Ver recibos de vehículos'),'',history)+
   '<p>'+tr('Need more funds? Work a shift from your phone.','Saldo kurang? Buka Ponsel dan ambil giliran kerja.','¿Falta saldo? Trabaja un turno desde el móvil.')+'</p>')
 }
 function skateboard(selected=deckId(bag().skateFinish)){
  if(!shopping())return;
  const id=deckId(selected),own=owns('skate'),mounted=s.mode==='skate',finish=decks[id].name[lang()];
  const choices=decks.map((d,i)=>'<button type="button" data-deck="'+i+'" aria-pressed="'+(i===id)+'">'+boardArt(i)+'<span>'+d.name[lang()]+'</span></button>').join('');
  const rack='<div class="boardRack" role="group" aria-label="'+tr('Deck finish','Desain papan','Diseño de la tabla')+'">'+choices+'</div>';
  const note=own?tr('Yours · No rental fees','Milikmu · Bebas biaya sewa','Tuya · Sin alquiler'):tr('Buy once · All three designs included','Beli sekali · Termasuk ketiga desain','Compra única · Incluye los tres diseños');
  const heading=own?mounted?tr('Pick up & walk','Angkat papan dan jalan','Recoger y caminar'):tr('Ride skateboard','Naik skateboard','Usar monopatín'):tr('Buy skateboard','Beli skateboard','Comprar monopatín');
  const run=()=>{
   if(!shopping())return;
   if(!own){
    // Sync the wallet before charging. A detached button or second tab cannot
    // run the same purchase again. The debit and board share one save.
    life.saveGame();
    if(owns('skate'))return skateboard();
    if(!account(game(),-boardPrice,item.skate)){
     reason=tr('Earn the remaining ','Kumpulkan lagi ','Gana los ')+money(boardPrice-wallet())+tr(' with a work shift.',' dengan bekerja satu giliran.',' restantes con un turno.');
     return skateboard(id)
    }
    Object.assign(bag(),{skate:true,skateFinish:id});
    return paid('skate',()=>skateboard(id))
   }
   if(!usable())return startRideHint();
   if(mounted){close();walk();return}
   if(!owns('skate')||s.room||s.mode!=='walk'||s.drone||s.onBus||s.entry||s.liftRide||s.incident||s.rentalKind||s.y>.01){
    close();notice(tr('Choose Walk outdoors first.','Pilih Jalan di luar gedung dulu.','Elige A pie al aire libre primero.'));return
   }
   if(!ridingSurface(s,s.x,s.z)||s.belowBridge||bridgeHeight(s.x,s.z)>.12||Math.abs(stairHeight(s.x,s.z))>.04){
    close();notice(tr('Find flat pavement before stepping on.','Cari jalur datar beraspal atau berpaving dahulu.','Busca pavimento plano antes de subir.'));return
   }
   close();clear();beforeSkate?.();
   Object.assign(s,{mode:'skate',skateFinish:id,skatePush:false,first:false,speed:0,steer:0,y:0,face:s.yaw,pitch:-.15,zoom:1,viewPreset:null});
   repaint();fx('tap');notice(tr('Push forward · Pull back to brake · Walk to dismount','Maju untuk meluncur · Tarik mundur untuk mengerem · Jalan untuk turun','Avanza para impulsarte · Retrocede para frenar · A pie para bajar'))
  };
  const guide=tr('Push forward to coast. Steer left or right. Pull back to brake. Choose Walk for crowds, stairs or grass.','Dorong ke depan untuk meluncur. Belok ke kiri atau kanan. Tarik mundur untuk mengerem. Pilih Jalan saat ramai, di tangga, atau di rumput.','Empuja hacia delante y gira a izquierda o derecha. Tira hacia atrás para frenar. Elige A pie entre personas, en escaleras o en césped.');
  panel(word('skate'),rack+
   row(mounted?'walk':'skate',heading,note,own?icon('right'):money(boardPrice),run)+
   (!own&&usable()&&wallet()<boardPrice?row('portfolio',tr('Find a shift','Cari giliran kerja','Buscar turno'),tr('Campus jobs','Pekerjaan kampus','Empleos en el campus'),'HireADore',life.phone.jobs):'')+
   '<p class="skateHint">'+guide+' '+tr('Hold Shift to kick harder. Tap the speed meter for slow mode.','Tahan Shift untuk memacu papan. Ketuk indikator kecepatan untuk mode pelan.','Mantén Mayús para acelerar. Toca el velocímetro para ir despacio.')+'</p>'+
   row('own',tr('My ride','Kendaraanku','Mi vehículo'),'',icon('right'),rides));
  for(const button of document.querySelectorAll('[data-deck]'))button.onclick=()=>{
   if(!shopping()||!button.isConnected)return;
   const i=deckId(+button.dataset.deck);
   if(id===i)return;
   if(own){
    bag().skateFinish=i;if(mounted)s.skateFinish=i;
    life.saveGame()
   }
   skateboard(i)
  }
 }
 function startRideHint(){
  reason=tr('Start a mission and open MyRide outdoors to use your vehicle.','Mulai misi lalu buka MyRide di luar gedung untuk memakai kendaraanmu.','Inicia una misión y abre Mis vehículos al aire libre para conducir.');rides()
 }
 function permitDesk(step=0){
  const prompts=[tr('A pedestrian has the white WALK signal. What do you do?','Pejalan kaki mendapat sinyal putih. Apa yang kamu lakukan?','Un peatón tiene señal blanca. ¿Qué haces?'),
   tr('A crash blocks your lane. What do you do?','Ada kecelakaan di lajurmu. Apa yang kamu lakukan?','Un choque bloquea tu carril. ¿Qué haces?')];
  const correct=[tr('Stop before the stripes','Berhenti sebelum zebra cross','Parar antes del paso'),tr('Stop and wait for a clear lane','Berhenti dan tunggu sampai lajur aman','Parar y esperar a que se despeje')];
  const wrong=[tr('Drive through first','Melintas duluan','Pasar primero'),tr('Squeeze past immediately','Langsung menyelip','Pasar inmediatamente')];
  function answer(ok){if(!shopping()||owns('license'))return vehicle('car');
   if(!ok){reason=tr('Try again. Give people space to cross or receive help.','Coba lagi. Beri ruang untuk menyeberang atau mendapat pertolongan.','Inténtalo de nuevo. Deja espacio para cruzar o recibir ayuda.');return permitDesk(step)}
   if(!step)return permitDesk(1);
   bag().license=true;save();reason=tr('Game license issued','SIM gim telah terbit','Permiso del juego emitido');vehicle('car')
  }
  panel(tr('Game driving license','SIM gim','Permiso de conducción del juego'),'<p>'+String(step+1)+'/2 · '+prompts[step]+'</p>'+
   (step?[false,true]:[true,false]).map(ok=>row('own',ok?correct[step]:wrong[step],'','',()=>answer(ok))).join(''))
 }
 function rideScooter(){
  if(shopping()&&!usable())return startRideHint();
  if(!usable()||!owns('scooter'))return;
  if(s.mode==='scooter'&&!s.rentalKind){close();walk();return}
  if(room()||s.drone||s.onBus||s.entry||s.liftRide||s.incident||driver||s.rentalKind||s.y>.01){
   notice(tr('Start on foot outdoors. Your scooter is saved in My Ride.','Mulai dengan berjalan kaki di luar. Skutermu tersimpan di MyRide.','Empieza a pie al aire libre. Tu patinete está guardado.'));return
  }
  if(!ridingSurface(s,s.x,s.z)){notice(tr('Find a paved path to ride.','Cari jalur beraspal atau berpaving untuk berkendara.','Busca un camino pavimentado para empezar.'));return}
  if(!owns('registered')){bag().registered=true;life.saveGame()}
  close();clear();beforeSkate?.();
  Object.assign(s,{mode:'scooter',first:false,speed:0,steer:0,y:0,pitch:-.16,zoom:1,viewPreset:null});
  repaint();fx('tap')
 }
 function vehicle(k){
  if(k==='skate')return skateboard();
  if(k==='scooter'){
   if(owns(k))return rideScooter();
   return panel(word(k),rules()+row('scooter',tr('Buy','Beli','Comprar'),tr('Saved to My Ride','Tersimpan di MyRide','Se guarda en Mis vehículos'),money(prices[k]),()=>trade(k,rides)),link(policy,'Vanderbilt · Mobility'))
  }
  const own=owns('car');
  const st=closestStop(s),point=sidewalk(st);
  const available=!room()&&s.mode==='walk'&&!s.onBus&&Math.hypot(s.x-point[0],s.z-point[1])<7.2;
  const name=st.name;
  const dest={id:'parking-'+st.id,name:st.name,x:point[0],z:point[1],door:point,spawn:point};
  const goal=tr('Follow the dots, then open My transportation here.','Ikuti titik emas, lalu buka Kendaraanku di sini.','Sigue los puntos y abre Mis vehículos allí.');
  if(!owns('license'))return panel(word(k),'<p>'+tr('Complete two driving checks to unlock this car.','Selesaikan dua pertanyaan berkendara untuk membuka mobil ini.','Completa dos preguntas de conducción para desbloquear el coche.')+'</p>'+
   row('own',tr('Get game license','Urus SIM gim','Obtener permiso del juego'),tr('Free · 2 questions','Gratis · 2 pertanyaan','Gratis · 2 preguntas'),'',()=>permitDesk()));
  const text=!own?tr('Buy','Beli','Comprar'):available?tr('Ride','Mulai perjalanan','Conducir'):tr('Walk to pickup','Berjalan ke lokasi','Ir a recogerlo');
  panel(word(k),'<p>'+tr('Drive the street loop using ↑ and ↓. Park at a marked stop. Stop for red lights and pedestrians. Keep a safe distance. This circuit and its speed limits are simulated.','Gunakan ↑ dan ↓ untuk mengemudi di sirkuit jalan raya. Parkir dekat pemberhentian. Berhenti saat lampu merah. Dahulukan pejalan kaki dan jaga jarak. Rute dan batas kecepatan hanya simulasi.','Conduce con ↑ y ↓ en el circuito. Aparca junto a una parada. Respeta el semáforo, cede el paso y guarda distancia. Circuito y límites simulados.')+'</p>'+
   row('own',text,name,!own?money(prices[k]):icon('route'),()=>{
    if(!own)return trade(k,()=>vehicle(k));
    if(!usable())return startRideHint();
    if(!owns('license'))return permitDesk();
    if(driver){close();return notice(tr('Park first','Parkir dulu','Aparca primero'))}
    if(!available){follow(dest,goal);return}
    close();clear();
    driver={m:driveMark(st)};position();
    Object.assign(s,{mode:'cart',first:false,speed:0,y:0,pitch:-.16,zoom:1,viewPreset:null});
    repaint();fx('tap')
   }))
 }
 function position(){
  const {m}=driver,p=driveAt(m);
  s.x=p.x;s.z=p.z;s.face=s.yaw=p.yaw
 }
 function stop(){
  if(!driver)return true;
  const st=closestStop(s);
  if(Math.hypot(st.x-s.x,st.z-s.z)>16){
    notice(tr('Drive to a stop to park','Kemudikan ke pemberhentian untuk parkir','Conduce a una parada para aparcar'));return false
  }
  [s.x,s.z]=sidewalk(st);driver=null;return true
 }
 function steer(dt,fw,people){
  if(!driver)return false;
  const info=trafficRule(s.x,s.z,s.face+(fw<0?Math.PI:0),people,s.speed);
  const limit=fw<0?3:info.limit*.44704, safe=Math.sqrt(8*Math.max(0,info.remaining));
  const v=Math.min(limit,safe,Math.abs(s.speed||0)+dt*4);
  let delta=fw*Math.min(dt*v,Math.max(0,info.remaining));
  const target=driveAt((driver.m+delta+courseLength)%courseLength);
  if(trafficBlocked(target.x,target.z,1.25))delta=0;
  if(fw&&(!delta||info.remaining<4)&&Date.now()>lastHint){
    lastHint=Date.now()+2400;
    notice(info.reason==='red'?tr('Red light · Wait for green','Lampu merah · Tunggu hijau','Semáforo rojo · Espera al verde'):info.reason==='walker'?tr('Yield to pedestrians','Dahulukan pejalan kaki','Cede el paso a peatones'):tr('Keep a safe gap','Jaga jarak aman','Guarda distancia'))
  }
  driver.m=(driver.m+delta+courseLength)%courseLength;
  position();s.speed=dt>0?Math.abs(delta/dt):0;s.steer=0;
  const st=closestStop(s);
  const hint=Math.hypot(s.x-st.x,s.z-st.z)<16;
  if(hint&&Date.now()>lastHint){lastHint=Date.now()+3700;notice(st.name+' · '+tr('Choose Walk to park','Pilih Jalan untuk parkir','Elige A pie para aparcar'))}
  return true
 }
 function permit(x,z,people){
  if(s.mode!=='scooter'&&s.mode!=='skate')return true;
  if(stairHeight(x,z)>.04||bridgeHeight(x,z)>.12||s.belowBridge||people.filter(p=>!p.family&&Math.hypot(p.x-x,p.z-z)<3.2).length>=4){
   if(Date.now()>=crowdHint){
    notice(tr('Walking zone. Choose Walk (1) to park.','Zona pejalan kaki. Pilih Jalan (1) untuk parkir.','Zona peatonal. Elige A pie (1) para aparcar.'));
    crowdHint=Date.now()+5100
   }
   return false
  }
  // Wheel contact and giving way are handled together in rollingStep.
  return true
 }
 return {bookstoreShift:()=>shift('store-'+life.clock().dateKey),open(){backToLevels=null;return usable()&&(here('bookstore')||here('stevenson','stevenson-desk')?tools():open())},fromBoard(after){backToLevels=after;rides()},rides(){backToLevels=null;rides()},label,steer,stop,permit,usable,get driving(){return !!driver},
  debit:(n,kind)=>transact(-n/100,kind==='scooter'?'rent':'bike'),cents:()=>Math.round(wallet()*100),
  reset(){pending=null;driver=null},
  arrive(r){if(!usable())return;if(pending&&building(r.id)===pending)pending=null;if(arriveHere())notice(label()+' · '+tr('Use the wallet button','Pilih tombol dompet','Usa el botón de billetera'))},
  leave(){if(usable()&&pending){const target=pending;pending=null;route(target)}}
 }
}
