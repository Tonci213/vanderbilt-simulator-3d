import {bankHeight} from './terrain.js';
// The vehicles, parking spots and rental charges are fictional game objects.
// The price model is inspired by https://nashville.bcycle.com/pass-options/.
// Keep all debits in integer cents and only advance the meter on gameplay ticks.
import {icon} from './icons.js';
import {paved,collides,obstacles,localToWorld,walks,admissionsCircle,admissionsDrive,places,distanceFrom} from './geography.js';
import {floorOf} from './bridge.js';
import {ridingSurface} from './bikeSafety.js';
import {vandyLine,vumcLine,vandyStops} from './rideRoute.js';
const {sin,cos,hypot,PI,floor}=Math;
const UNLOCK=100, MINUTE=45, FIRST=UNLOCK+MINUTE, ALLOWANCE=1200;
const colors=['#ace445','#ff8439'];
const landmarks=[
 ['Old Gym',-43.81,-455.76,2.95],
 ['E. Bronson Ingram',30.26,-394.73,1.06],
 ['Alumni Lawn',26.01,-371.29,.65],
 ['Kirkland Hall',142.74,-430.71,2.32],
 ['Law School',283.63,-360.37,-1.93],
 ['Rand',4.16,-276.36,-3.11],
 ['Zeppos College',-281.93,-228.72,.40],
 ['Central Library',284.01,-137.63,-2.04],
 ['FirstBank Stadium',-355.37,85.56,2.52],
 ['Rec Center',-384.67,370.67,4.11],
 ['Student Life Center',-218.2,32.71,.64],
 ['Benton Chapel',231.43,-259.02,-2.62],
 ['Blair School of Music',-130.88,595.91,5.13],
 ['Wyatt Center',462.61,439.87,4.12],
 ['The Commons Center',601.81,351.09,.98],
 ['Peabody Library',463,222.41,.98],
 ['Magnolia Circle',448.99,142.56,.13],
 ['Featheringill Hall',141.33,-23.83,.42],
 ['Peabody Bridge · Magnolia',429.59,61.08,.42],
 ['Peabody Bridge · MRB III',362.46,23.62,-1.26],
 ['Kissam Center',210.97,-495.37,-1.55],
 ['Black Cultural Center',101.21,-126.4,2.51],
 ['Stevenson Center',238.95,-113.57,3.88]
];
const paths=[...walks,admissionsCircle,admissionsDrive];
const lanes=[vandyLine,vumcLine].map(line=>[...line,line[0]]);
const names=['bike','scooter'];
const distance=(s,p)=>hypot(s.x-p.x,s.z-p.z);
const flat=(x,z,r)=>!collides(x,z,r)&&Math.abs(floorOf({x,z})-bankHeight(x,z))<.01;
export const fleet=[];

const grounded=(x,z,a)=>[-.57,0,.57].every(u=>paved(x+u*cos(a),z-u*sin(a),'park'));
function parked(name,kind,x,z,a,spawn){
 const p={id:'velo'+fleet.length,name,x,z,a,spawn,door:spawn,rental:true,kind,taken:false,top:1.24,size:1.24};
 fleet.push(p);return p
}
function clear(x,z,spacing){
 return flat(x,z,1.06)&&distanceFrom(x,z,lanes)>4.1&&vandyStops.every(q=>distance(q,{x,z})>3.5)&&
  fleet.every(q=>distance(q,{x,z})>spacing)&&
  places.every(p=>hypot(p.spawn[0]-x,p.spawn[1]-z)>2.8&&hypot(p.door[0]-x,p.door[1]-z)>4.4)
}
// Locations precomputed along the edges of paved paths. Each entry has
// a separate unobstructed walk-up point. Only the Old Gym arrival has a pair.
// test-rentals verifies clearance, wheel positions and walking routes.
for(const spot of [
 ["Old Gym", "bike", -39.75802, -465.05862, -2.171593, [-41.28818, -464.12974]],
 ["Old Gym", "scooter", -43.08593, -463.06377, -3.031593, [-41.54549, -463.9755]],
 ["Old Gym", "bike", -50.09932, -463.41125, 0.544083, [-50.86542, -464.67754]],
 ["Old Gym", "scooter", -35.77897, -471.15498, 1.063698, [-37.07272, -471.87373]],
 ["E. Bronson Ingram", "bike", 24.65042, -400.56465, 3.690142, [25.42217, -399.30179]],
 ["E. Bronson Ingram", "scooter", 35.56575, -396.79713, 1.277609, [34.14891, -397.22486]],
 ["Alumni Lawn", "bike", 19.49706, -366.67982, 2.175395, [18.27942, -365.83854]],
 ["Alumni Lawn", "scooter", 36.98608, -371.02775, -2.600431, [37.74847, -369.75922]],
 ["Kirkland Hall", "bike", 137.11553, -425.12345, 2.10383, [135.84085, -424.37139]],
 ["Kirkland Hall", "scooter", 131.33467, -434.96541, 2.100753, [130.05768, -434.21727]],
 ["Law School", "bike", 284.65503, -364.35818, 2.990577, [284.43238, -362.89502]],
 ["Law School", "scooter", 278.08006, -361.58675, 6.234045, [278.15276, -363.06496]],
 ["Rand", "bike", 6.53001, -277.05271, 5.75064, [7.28145, -278.32775]],
 ["Rand", "scooter", -7.19179, -277.73615, -1.036527, [-5.91804, -278.48979]],
 ["Zeppos College", "bike", -291.29503, -240.49419, 0.539898, [-292.05583, -241.76367]],
 ["Zeppos College", "scooter", -269.75126, -243.22373, 0.549374, [-270.52405, -244.48595]],
 ["Central Library", "bike", 294.91669, -134.3705, -1.694062, [296.38546, -134.18853]],
 ["Central Library", "scooter", 278.78907, -123.70398, 0.207104, [278.48474, -125.15235]],
 ["FirstBank Stadium", "bike", -284.26456, 53.29039, 5.057391, [-282.87177, 52.78985]],
 ["FirstBank Stadium", "scooter", -277.19823, 45.211, 5.534041, [-276.19033, 44.12724]],
 ["Rec Center", "bike", -387.26617, 400.52152, 3.023746, [-387.44018, 401.99126]],
 ["Rec Center", "scooter", -395.34109, 402.5663, 6.165339, [-395.16708, 401.09657]],
 ["Student Life Center", "bike", -217.13819, 33.06693, -1.516795, [-215.66035, 32.98705]],
 ["Student Life Center", "scooter", -200.92568, 28.83452, 1.680115, [-202.39685, 28.99599]],
 ["Benton Chapel", "bike", 234.79043, -257.85983, 6.049442, [235.13323, -259.29958]],
 ["Benton Chapel", "scooter", 223.79009, -263.49142, 1.475845, [222.31676, -263.63174]],
 ["Blair School of Music", "bike", -131.3389, 591.3645, -0.128911, [-131.14864, 589.89678]],
 ["Blair School of Music", "scooter", -128.96317, 612.82476, 0.134209, [-129.16121, 611.35807]],
 ["Wyatt Center", "bike", 465.82508, 419.22842, 6.173088, [465.98769, 417.75738]],
 ["Wyatt Center", "scooter", 453.59017, 461.26257, 3.045366, [453.44798, 462.73572]],
 ["The Commons Center", "bike", 599.5718, 343.40029, 0.479271, [598.88933, 342.08704]],
 ["The Commons Center", "scooter", 606.91379, 340.66667, 0.479271, [606.23131, 339.35342]],
 ["Peabody Library", "bike", 461.51509, 227.37508, -0.111777, [461.68017, 225.90432]],
 ["Peabody Library", "scooter", 450.81154, 214.87304, 1.482994, [449.33724, 214.74326]],
 ["Magnolia Circle", "bike", 457.0121, 131.69644, 5.550635, [458.00188, 130.5961]],
 ["Magnolia Circle", "scooter", 464.02603, 138.00562, 5.550635, [465.01581, 136.90529]],
 ["Featheringill Hall", "bike", 141.96168, -19.1683, 3.981663, [143.06382, -18.18054]],
 ["Featheringill Hall", "scooter", 145.09549, -24.95972, 1.535723, [143.6164, -25.01162]],
 ["Peabody Bridge · Magnolia", "bike", 431.76862, 70.55406, 4.594421, [433.23833, 70.72825]],
 ["Peabody Bridge · Magnolia", "scooter", 434.05871, 63.51676, 2.891035, [433.69175, 64.95055]],
 ["Peabody Bridge · MRB III", "bike", 366.62726, 22.27686, 4.595524, [368.09717, 22.44943]],
 ["Peabody Bridge · MRB III", "scooter", 365.30733, 33.4627, 4.592198, [366.77666, 33.64015]],
 ["Kissam Center", "bike", 211.30382, -496.84267, 0.619066, [210.44502, -498.04801]],
 ["Kissam Center", "scooter", 214.82821, -479.31898, -2.379628, [215.84992, -478.24823]],
 ["Black Cultural Center", "bike", 101.9, -127.8, -1.570796, [103.38, -127.8]],
 ["Black Cultural Center", "scooter", 104.28357, -143.05939, -1.375515, [105.73544, -143.34657]],
 ["Stevenson Center", "bike", 240.25893, -115.75169, 0.200914, [239.96358, -117.20192]],
 ["Stevenson Center", "scooter", 229.8525, -105.63329, -0.102701, [230.00424, -107.10549]]
])parked(...spot);
export function nearestVehicle(s,kind){
 let vehicle=null,d=Infinity;
 for(const p of fleet){
  if(p.taken||kind&&kind!==p.kind)continue;
  const r=distance(p,s);
  if(r<d){vehicle=p;d=r}
 }
 return {vehicle,distance:d}
}
// Dynamic obstacles are registered only in Student Life. The game and
// renderer share the same object identity when unlocking or parking.
const walls=new Map();
function wallFor(p){
 const w=p.kind==='bike'?1.81:1.31;
 return Object.assign([p.x,p.z,w,.43,p.a],{c:cos(p.a),s:sin(p.a),radius:1.03,h:1.21,id:''})
}
function register(p){
 const wall=wallFor(p);walls.set(p,wall);obstacles.push(wall)
}
function remove(p){
 const i=obstacles.indexOf(walls.get(p));if(i>=0)obstacles.splice(i,1);
 walls.delete(p)
}
let enabled=false;
export function syncFleet(active){
 if(!!active===enabled)return;
 enabled=!!active;
 for(const p of fleet)if(enabled&&!p.taken)register(p);else remove(p)
}
function park(p,s){
 if(!s.room&&!s.entry&&!s.onBus&&!s.belowBridge&&Math.abs(floorOf(s)-bankHeight(s.x,s.z))<.01&&ridingSurface(s,s.x,s.z)){
  let candidate=null,best=Infinity;
  for(const gap of [1.7,2.15,1.5])for(const side of [-1,1])for(const shift of [0,1,-1]){
   const a=-(s.face??s.yaw??0);
   const [x,z]=localToWorld({...s,a},side*gap,shift);
   if(!grounded(x,z,a+PI*.5)||!clear(x,z,1.88)||!flat(.5*(s.x+x),.5*(s.z+z),.37)||Math.hypot(s.x-x,s.z-z)>2.45)continue;
   const score=gap+Math.abs(shift)*.6+Math.max(0,2-distanceFrom(x,z,paths))*2;
   if(score>=best)continue;
   candidate={x,z,a:a+PI*.5};best=score
  }
  if(candidate){
   const spawn=[s.x,s.z],landmark=landmarks.reduce((a,b)=>hypot(b[1]-s.x,b[2]-s.z)<hypot(a[1]-s.x,a[2]-s.z)?b:a);
   Object.assign(p,candidate,{name:landmark[0],spawn,door:spawn,parts:null})
  }
 }
 p.taken=false;if(enabled)register(p)
}
function inRange(s,p){
 if(!p||p.taken||s.mode!=='walk'||s.room||s.entry||s.onBus||s.drone||s.belowBridge||s.liftRide||s.y>.18||Math.abs(floorOf(s)-bankHeight(s.x,s.z))>.26)return false;
 const d=distance(s,p);
 if(d>2.5||!ridingSurface(s,s.x,s.z))return false;
 for(let j=.17;j<d-.18;j+=.17){
  const x=s.x+(p.x-s.x)*j/d,z=s.z+(p.z-s.z)*j/d;
  // Stop at the body of this vehicle. Walls or other parked vehicles
  // between the walker and the reader always block a tap.
  if(collides(x,z,.07)){
   const dx=x-p.x,dz=z-p.z;
   if(Math.abs(dx*cos(p.a)-dz*sin(p.a))<(p.kind==='bike'?.98:.73)&&Math.abs(dx*sin(p.a)+dz*cos(p.a))<.29)break;
   return false
  }
 }
 return true
}
const secondsText=v=>String(floor(v/60)).padStart(2,'0')+':'+String(floor(v)%60).padStart(2,'0');
export function createRentals({s,tr,lang,get,save,bank,show,close,notice,fx,mount,dismount,guideTo,clearRoute}){
 const $=q=>document.querySelector(q);
 const key='veloCardBalance1',cached=Number(get(key,ALLOWANCE));
 let balance=Number.isSafeInteger(cached)&&cached>=0&&cached<=ALLOWANCE?cached:ALLOWANCE;
 let ride=null,style=0,stamp='',checking=0;
 const money=n=>'$'+(n/100).toFixed(2).replace('.',lang()===0?'.':',');
 const label=i=>i===0?tr('Bike','Sepeda','Bici'):tr('Scooter','Skuter','Patinete');
 const title=()=>tr('Bike & scooter','Sepeda & skuter','Bici y patinete');
 const symbol=i=>i===0?icon('bike'):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><circle cx="4.5" cy="18" r="2.3"/><circle cx="19.5" cy="18" r="2.3"/><path d="M19.5 18 16.4 4H13m4.8 8.5L14 18H7m-5-4a5 5 0 0 1 7 2"/></svg>';
 const cardName=()=>bank?.usable()?tr('Wallet','Dompet','Billetera'):tr('Game card','Kartu gim','Tarjeta del juego');
 const charge=n=>{if(bank?.usable()){if(!bank.debit(n,names[style]))return false;balance=bank.cents()}else{balance-=n;save(key,String(balance))}return true};
 const parkText=()=>tr('Park (1)','Parkir (1)','Aparcar (1)');
 const lockedText=()=>tr('Not enough credit for another minute. Wheels locked. Choose Walk (1) to park.','Saldo untuk menit berikutnya kurang. Roda terkunci. Pilih Jalan (1) untuk parkir.','Falta saldo para otro minuto. Ruedas bloqueadas. Elige A pie (1) para aparcar.');
 const endText=()=>tr('End ride','Akhiri sewa','Finalizar viaje');
 const price=()=>money(UNLOCK)+' '+tr('to unlock','buka kunci','desbloqueo')+' + '+money(MINUTE)+tr('/min','/menit','/min');
 const simulated=()=>tr('All prices in game dollars. No real payment.','Semua biaya memakai dolar dalam game. Tidak ada pembayaran sungguhan.','Precios en dólares del juego. No se cobra dinero real.');
 const stop=()=>{if(!ride)return;finish();dismount()};
 function finish(){
  if(!ride)return;
  const {elapsed,spent,vehicle}=ride;ride=null;park(vehicle,s);s.rentalKind=null;
  s.rentalColor=null;s.rentalLocked=false;stamp='';checking=0;
  notice(label(style)+' · '+tr('Parked','Terparkir','Aparcado')+' · '+secondsText(elapsed)+' · '+money(spent)+' · '+tr('Balance','Saldo','Saldo')+' '+money(balance));
  updateMeter()
 }
 function updateMeter(){
  const individual=$('#modes [data-mode="'+names[style]+'"]');
  const el=individual||$('#modes [data-mode="own"]');
  if(!el)return;
  const second=ride?floor(ride.elapsed):-1;
  const id=second+'|'+lang()+'|'+(ride?.spent||0)+'|'+!!s.rentalLocked;
  if(stamp===id&&el.dataset.meter===id)return;
  stamp=id;el.dataset.meter=id;
  const caption=el.querySelector('span');
  if(ride){
   const time=secondsText(second),amount=money(ride.spent);
   el.style.setProperty('--veloColor',s.rentalLocked?'#ffbe76':colors[style]);
   el.dataset.riding='true';
   el.title=s.rentalLocked?lockedText():tr('Trip and return','Perjalanan dan pengembalian','Viaje y devolución');
   el.setAttribute('aria-label',(individual?label(style):tr('Ride','Ride','Transporte'))+' · '+el.title+' · '+time+' · '+amount);
   caption.innerHTML='<b>'+(individual?label(style):s.rentalLocked?parkText():time)+'</b><em>'+(individual?time+' · ':'')+amount+'</em>';
  }else if(!individual){
   delete el.dataset.riding;el.removeAttribute('title');caption.textContent=tr('Ride','Ride','Transporte');el.setAttribute('aria-label',caption.textContent)
  }else{
   delete el.dataset.riding;el.setAttribute('aria-label',label(style));
   el.title=label(style);
   caption.textContent=label(style);
  }
 }
 function tick(dt){
  if(bank?.usable())balance=bank.cents();
  if(ride){
   if(s.mode!==ride.vehicle.kind){finish();return}
   if(!s.rentalLocked)ride.elapsed+=Math.max(0,dt);
   while(!s.rentalLocked&&ride.elapsed+1e-8>=ride.paidUntil){
    if(balance<MINUTE||!charge(MINUTE)){
     ride.elapsed=ride.paidUntil;
     // Never unseat the player or resume charging automatically if the
     // wallet later changes. Parking is still an explicit action.
     s.rentalLocked=true;s.speed=0;
     notice(lockedText());
     break
    }
    ride.spent+=MINUTE;ride.paidUntil+=60;
   }
   const left=Math.ceil(ride.paidUntil-ride.elapsed);
   if(!s.rentalLocked&&left<=15&&balance<MINUTE&&ride.warned!==ride.paidUntil){
    ride.warned=ride.paidUntil;
    notice(tr('Low balance. Find a spot to park.','Saldo hampir habis. Cari tempat parkir.','Saldo bajo. Busca dónde aparcar.')+' · '+secondsText(left))
   }
  }
  updateMeter();
  checking-=dt;
  if(checking<=0){
   checking=.33;
   const nearby=ride?[]:fleet.filter(p=>distance(p,s)<2.51&&inRange(s,p));
   for(const kind of names)$('#modes [data-mode="'+kind+'"]')?.toggleAttribute('data-nearby',nearby.some(p=>p.kind===kind));
   for(const vehicle of nearby)clearRoute(vehicle)
  }
 }
 function header(vehicle,title){
  return '<div class="eyebrow">'+vehicle.name+'</div><h3>'+title+'</h3>'
 }
 function trip(){
  const meter=secondsText(ride.elapsed),paid=money(ride.spent);
  show(header(ride.vehicle,tr('Your ride','Perjalananmu','Tu viaje'))+
   '<div class="veloReceipt"><div class="veloHero" style="--bike:'+colors[style]+'">'+symbol(style)+'<span>'+label(style)+'</span><strong>'+meter+'</strong></div>'+
   '<div class="split">'+tr('Charged so far','Total sementara','Cobrado hasta ahora')+'<span>'+paid+'</span></div>'+
   '<div class="split">'+cardName()+'<span>'+money(balance)+'</span></div>'+
   '<p>'+(s.rentalLocked?lockedText():tr('Meter paused. Next charge in ','Waktu sewa dijeda. Biaya berikutnya dalam ','Reloj en pausa. Próximo cobro en ')+secondsText(Math.ceil(ride.paidUntil-ride.elapsed))+'.')+'</p></div>'+
   '<div class="row stretch">'+(s.rentalLocked?'':'<button class="neutral" data-close>'+tr('Keep riding','Lanjut naik','Seguir')+'</button>')+
   '<button class="primary" id="veloStop">'+endText()+'</button></div>','velo');
  const current=ride;
  $('#veloStop').onclick=()=>{if(ride!==current)return;close();stop()}
 }
 function open(kind,chosen){
  if(bank?.usable())balance=bank.cents();
  if(ride)return trip();
  if(s.rentalsEnabled===false||s.room||s.onBus||s.entry||s.liftRide||s.drone)return;
  const options=names.map(k=>k===chosen?.kind?chosen:nearestVehicle(s,k).vehicle);
  if(!kind)kind=options.find(p=>inRange(s,p))?.kind||nearestVehicle(s).vehicle?.kind;
  style=kind==='scooter'?1:0;
  const vehicle=options[style],ready=inRange(s,vehicle),low=balance<FIRST;
  const choices='<div class="veloPick">'+options.map((p,k)=>
    '<button type="button" data-fleet="'+k+'" style="--bike:'+colors[k]+'" aria-pressed="'+(style===k)+'">'+symbol(k)+
    '<span>'+label(k)+'<small>'+(inRange(s,p)?tr('Nearby','Terdekat','Cerca'):'~'+Math.ceil(distance(s,p))+' m')+'</small></span>'+icon('check')+'</button>').join('')+'</div>';
  let handled=false;
  const base=header(vehicle,title())+choices;
  if(!ready){
   show(base+'<p>'+tr('Stand on the path beside the vehicle, then tap it or select its icon.','Berdiri di jalur di samping kendaraan. Ketuk kendaraannya atau pilih ikon kendaraannya.','Párate en el camino junto al vehículo. Tócalo o elige su icono.')+'</p>'+
    '<div class="veloNote">'+price()+'</div><button id="veloRoute" class="primary wide">'+icon('route')+tr('Show walking route','Tunjukkan rute jalan kaki','Ver ruta a pie')+'</button>','velo');
   $('#veloRoute').onclick=()=>{if(handled)return;handled=true;close();guideTo({...vehicle,name:label(style)+' · '+vehicle.name});notice(vehicle.name+' · '+tr('Follow the gold path','Ikuti jalur emas','Sigue el camino dorado'))}
  }else{
   const rules=style?'<div class="veloPolicy">'+tr('Game only. Vanderbilt restricts shared scooters in many areas.','Khusus simulasi. Vanderbilt membatasi skuter sewaan di banyak area.','Solo para el juego. El campus restringe los patinetes de alquiler en muchas zonas.')+' <a href="https://www.vanderbilt.edu/transportation-parking/transportation-and-mobility/coummutecampus/micromobility/" target="_blank" rel="noopener noreferrer">MoveVU ↗</a></div>':'';
   const advice=tr('Yield to pedestrians. Walk in crowds. Ring your bell with R.','Dahulukan pejalan kaki. Turun saat ramai. Tekan R untuk membunyikan bel.','Cede el paso. Baja si hay mucha gente. Usa R para el timbre.');
   const coat=s.climate?.weather==='rain'?tr(' Raincoat on. Ride slowly.',' Jas hujan otomatis terpasang. Berkendaralah pelan.',' Impermeable puesto. Ve despacio.'):'';
   const caption=tr('Tap card','Tap kartu','Toca la tarjeta')+' · '+money(FIRST);
   show(base+'<div class="veloPrice">'+price()+'</div><div class="veloInfo">'+advice+coat+'</div>'+
    '<div class="veloInfo">'+tr('Your tap includes the first minute. The meter pauses in menus. Select Walk to park.','Tap kartu sudah termasuk menit pertama. Waktu dijeda saat menu terbuka. Pilih Jalan untuk parkir.','El toque incluye el primer minuto. El reloj se pausa en los menús. Elige A pie para aparcar.')+'</div>'+rules+
    '<div class="veloCard"><div>'+icon('wallet')+cardName()+'</div><div><small>'+tr('Available credit','Saldo tersedia','Saldo disponible')+'</small><strong>'+money(balance)+'</strong></div><span>VELO</span></div>'+
    (low?'<div class="veloNote">'+tr('Earn more on a shift.','Saldo kurang. Ambil giliran kerja dulu.','Gana dinero con un turno.')+'</div>':'')+
    '<button id="veloTap" class="primary wide">'+(low?icon('wallet')+tr('Open wallet','Buka dompet','Abrir billetera'):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 10q1.6 2 0 4m4-7q3 5 0 10m4-13q5 8 0 16m5-18q6 10 0 20"/></svg>'+caption)+'</button><small class="veloFine">'+simulated()+'</small>','velo');
   $('#veloTap').onclick=()=>{
    if(handled||ride||s.rentalsEnabled===false)return;handled=true;
    if(low){if(bank?.usable())return bank.open();return notice(lockedText())}
    if(!inRange(s,vehicle)||balance<FIRST||!charge(FIRST))return open(kind);
    ride={vehicle,elapsed:0,spent:FIRST,paidUntil:60};
    vehicle.taken=true;remove(vehicle);
    s.rentalLocked=false;s.rentalColor=colors[style];s.rentalKind=kind;s.first=false;clearRoute();
    close();mount(kind);updateMeter();fx?.('bell');
    notice(label(style)+' · '+tr('Paid','Terbayar','Pagado')+' '+money(FIRST)+' · '+tr('Balance','Saldo','Saldo')+' '+money(balance))
   }
  }
  document.querySelectorAll('[data-fleet]').forEach(b=>b.onclick=()=>{
   if(handled||ride)return;
   const k=Number(b.dataset.fleet);
   if(k===style)return;
   handled=true;open(names[k],options[k])
  })
 }
 function pick(engine,x,y){
  if(ride||s.rentalsEnabled===false||!engine?.project)return false;
  let hit=null,score=Infinity;
  for(const p of fleet){
   if(distance(s,p)>2.5||p.taken||s.room||s.mode!=='walk')continue;
   const project=(u,h)=>{const [x,z]=localToWorld(p,u,0);return engine.project(x,h,z)};
   const bottom=project(0,0),top=project(0,1.2);
   if(!bottom||!top)continue;
   const height=Math.abs(bottom.y-top.y);
   const points=p.kind==='bike'?[[-.55,.35],[-.24,.69],[0,.42],[.26,.63],[.57,.36],[-.23,.97],[.46,1]]:[[-.5,.16],[0,.14],[.5,.15],[.47,.48],[.42,.81],[.39,1.16]];
   for(const [u,h] of points){
    const q=project(u,h);
    if(!q)continue;
    const d=hypot(q.x-x,q.y-y);
    if(d<score&&d<Math.max(22,height*(p.kind==='bike'?.31:.23))){score=d;hit=p}
   }
  }
  if(!hit)return false;
  open(hit.kind,hit);return true
 }
 return {open,pick,tick,finish,get active(){return Boolean(ride)},get balance(){return balance},get color(){return s.rentalColor}}
}

// Common metre-based silhouettes keep wheel placement, baskets and touch
// targets aligned in the accelerated renderer and in Canvas.
function frame(kind,{wheel,bar,box}){
 const black='#182431',alum='#a6b4ba',white='#fff4cf',red='#f14d43';
 const paint=colors[names.indexOf(kind)];
 if(kind==='scooter'){
  for(const dir of [-1,1])wheel(dir*.5,.136,.136,.039);
  bar(black,-.5,.136,.5,.136,.064,.135);
  box(paint,0,.131,0,.74,.08,.23);
  box(black,0,.187,0,.73,.033,.22);
  bar(black,.32,.152,.484,.318,.094);
  bar(black,.5,.136,.386,1.194,.071);
  bar(paint,.48,.32,.396,1.055,.092);
  bar(white,.468,.59,.451,.77,.018);
  box(black,.383,1.182,0,.067,.069,.578);
  box(black,.4,1.201,0,.14,.072,.111);
  box('#7adaec',.38,1.244,0,.074,.013,.082);
  box(white,.455,1.099,0,.056,.046,.092);
  box(paint,-.485,.293,0,.175,.04,.136);
  box(red,-.569,.281,0,.027,.055,.092);
  for(const side of [-1,1])box(paint,.384,1.182,side*.29,.073,.08,.028);
 }else{
  for(const side of [-1,1]){
   const x=side*.571;
   wheel(x,.342,.342,.037);
   for(let j=0;j<4;j++){
    const dx=.285*cos(j*PI/4),dy=.285*sin(j*PI/4);
    bar(alum,x-dx,.342-dy,x+dx,.342+dy,.009)
   }
  }
  bar(paint,-.571,.342,-.061,.356,.046);
  bar(paint,-.571,.342,-.22,.823,.042);
  bar(paint,-.06,.355,-.217,.855,.072);
  bar(paint,-.047,.36,.46,.721,.106);
  bar(paint,.571,.342,.396,.954,.056);
  bar(black,.423,.944,.36,1.15,.043);
  bar(alum,-.216,.84,-.253,.977,.04);
  box(black,-.235,.969,0,.264,.077,.156);
  box(black,.349,1.14,0,.066,.052,.53);
  box(paint,.594,.846,0,.296,.231,.297);
  box(black,.594,.971,0,.331,.042,.338);
  box(white,.747,.835,0,.037,.062,.133);
  box(black,-.054,.36,0,.146,.15,.12);
  box(paint,-.524,.742,0,.336,.093,.14);
  box(red,-.702,.74,0,.034,.068,.133)
 }
}
export function createFleet(scene,T,{box,node,flatten}){
 // Bake each of the two reusable frames once, then share the geometry.
 const templates=names.map(kind=>{
  const model=new T.Group(),template=new T.Group();
  template.userData.lampPower=scene.userData.lampPower;
  const tire=new Map();
  frame(kind,{
   wheel(x,y,r,t){
    if(!tire.has(r))tire.set(r,new T.TorusGeometry(r-t,t,6,24));
    node(model,tire.get(r),'#20242a',x,y,0,1,1,1);
    box(model,'#172331',x,y,0,.068,.068,.154)
   },
   bar(c,x,y,u,v,w,d=w){
    box(model,c,(x+u)*.5,(y+v)*.5,0,hypot(x-u,y-v),w,d).rotation.z=Math.atan2(v-y,u-x)
   },
   box:(...args)=>box(model,...args)
  });
  flatten(template,model,new Set());
  return template
 });
 // Keep the original frame beside the player until the incident ends.
 const parked=fleet.map(p=>{
  const mesh=templates[names.indexOf(p.kind)].clone();scene.add(mesh);return mesh
 });
 const dropped=templates.map(model=>{const bike=model.clone();scene.add(bike);bike.visible=false;return bike});
 return s=>{
  syncFleet(s.rentalsEnabled);
  for(const [i,m] of dropped.entries()){
   m.visible=s.incident?.mode===names[i];
   if(!m.visible)continue;
   const k=s.incident.fall,a=s.face;
   m.position.set(s.x+cos(a)*(.42+.37*k)-sin(a)*.5,floorOf(s)+.18*k,s.z+sin(a)*(.42+.37*k)+cos(a)*.5);
   m.rotation.set(-k*1.44,Math.PI/2-a,0,'YXZ')
  }
  for(const [i,p] of fleet.entries()){
   const m=parked[i];m.visible=enabled&&!p.taken&&distance(p,s)<102;
   if(!m.visible)continue;
   m.position.set(p.x,bankHeight(p.x,p.z),p.z);m.rotation.y=p.a
  }
 }
}
export function vehicleFaces(p){
 if(p.parts)return p.parts;
 const parts=[],ground=bankHeight(p.x,p.z);
 const point=(x,y,z=0)=>[p.x+x*cos(p.a)+z*sin(p.a),y+ground,p.z-x*sin(p.a)+z*cos(p.a)];
 const add=(color,points,holes=null)=>parts.push({color,points,holes});
 frame(p.kind,{
  wheel(x,y,r,t){
   const ring=r=>Array.from({length:18},(_,j)=>point(x+cos(j*PI/9)*r,y+sin(j*PI/9)*r));
   add('#1c272d',ring(r),[ring(r-t*2)])
  },
  bar(c,x,y,u,v,w){
   const t=w/2/hypot(x-u,y-v),a=t*(v-y),b=t*(x-u);
   add(c,[point(x+a,y+b),point(u+a,v+b),point(u-a,v-b),point(x-a,y-b)])
  },
  box(c,x,y,z,w,h,d){
   const face=(...points)=>add(c,points.map(([a,b,k])=>point(x+a*w*.5,y+b*h*.5,z+k*d*.5)));
   face([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);
   for(const i of [-1,1]){
    face([-1,1,i],[1,1,i],[1,-1,i],[-1,-1,i]);
    face([i,1,-1],[i,1,1],[i,-1,1],[i,-1,-1])
   }
  }
 });
 p.parts=parts;return parts
}
