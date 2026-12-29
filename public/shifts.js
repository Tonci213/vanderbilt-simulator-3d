import {icon} from './icons.js';

// Small, fictional counter exercises. No network, account or real circulation data.
function shuffle(values){
  const a=[...values];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const art=body=>'<svg class="sf-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+body+'</svg>';

// Hand-drawn equipment with specular light, rounded edges and contact shadows.
const equipment=[
  art('<defs><radialGradient id="sfBall" cx=".33" cy=".25" r=".78"><stop stop-color="#ffc881"/><stop offset=".35" stop-color="#ff8736"/><stop offset=".77" stop-color="#db5720"/><stop offset="1" stop-color="#8b2e16"/></radialGradient></defs>'+
    '<circle cx="50" cy="48" r="40" fill="url(#sfBall)" stroke="#9a3918" stroke-width="2"/>'+
    '<g transform="rotate(32 50 48)" stroke="#552719" stroke-width="3.5" fill="none"><path d="M10 48Q50 34 90 48M50 8Q36 48 50 88M19 23C41 31 39 60 19 73M80 23C48 32 55 66 80 73"/></g>'+
    '<path d="M20 35Q28 18 41 17" stroke="#fff2c9" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" fill="none"/>'),
  art('<defs><linearGradient id="sfCone"><stop stop-color="#b44e0b"/><stop offset=".27" stop-color="#ffb530"/><stop offset=".42" stop-color="#ffdb62"/><stop offset=".7" stop-color="#f39014"/><stop offset="1" stop-color="#b65006"/></linearGradient></defs>'+
    '<path fill="#ad4408" d="M7 74 47 59 93 73V81L57 95Q52 97 48 95L7 82Z"/><path fill="#ffad22" d="M7 74 47 58 93 73 52 89Z"/>'+
    '<path fill="url(#sfCone)" d="M18 73 44 12Q50 8 56 12L82 73Q50 86 18 73"/><ellipse fill="#8c410b" cx="50" cy="12" rx="6" ry="2"/>'+
    '<path fill="#fcf2db" d="M37 29Q50 32 63 29L68 41Q50 46 32 41ZM26 55Q50 61 74 55L78 65Q50 72 22 65Z"/><path d="M54 18 73 70" stroke="#9c4516" stroke-opacity=".14" stroke-width="8"/>'),
  art('<defs><radialGradient id="sfVolley" cx=".3" cy=".25" r=".78"><stop stop-color="#fff"/><stop offset=".68" stop-color="#ddeaf0"/><stop offset="1" stop-color="#88a6b9"/></radialGradient></defs>'+
    '<circle cx="50" cy="48" r="40" stroke="#6595b6" stroke-width="2" fill="url(#sfVolley)"/>'+
    '<g fill="#2b86bf"><path d="M19 23Q48 37 48 82L54 88Q64 53 38 10Q24 14 19 23"/><path d="M51 37Q74 21 87 34L79 22Q69 15 45 25"/><path d="M44 53Q34 70 14 65L22 78Q33 84 48 71Z"/></g>'+
    '<path fill="#f4bc34" d="M47 23Q65 14 79 22Q68 8 50 8L38 10ZM54 87Q84 79 90 48Q79 71 56 70ZM13 65Q36 69 43 54L32 37Q31 51 10 51Z"/>'+
    '<path stroke="#174e77" stroke-opacity=".45" fill="none" d="M38 10Q61 52 54 87M51 37Q74 22 87 34M47 72Q33 84 22 78"/><ellipse cx="33" cy="25" rx="14" ry="6" fill="white" opacity=".22" transform="rotate(-32 33 25)"/>'),
  art('<g transform="rotate(35 50 50)"><path d="M50 52V88" stroke="#a7bfc9" stroke-width="7"/><path d="M50 71V94" stroke="#324960" stroke-linecap="round" stroke-width="10"/>'+
    '<ellipse cx="50" cy="32" rx="23" ry="29" fill="#d8fffa" fill-opacity=".52" stroke="#135c67" stroke-width="8"/>'+
    '<path fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="1.6" d="M32 19V45M38 12V52M44 7V57M50 7V58M56 7V57M62 12V52M68 18V46M35 15H65M30 22H70M29 29H71M29 36H71M31 43H69M35 50H65"/>'+
    '<ellipse cx="50" cy="31" rx="23" ry="28" fill="none" stroke="#36cfbf" stroke-width="5"/><path d="M45 75H55M45 83H55M45 91H55" stroke="#70a3af" stroke-width="3"/></g>')
];
const bookFinishes=[
 ['#286f7d','#114455','<path d="M25 46 49 16 75 46ZM24 50H77M35 46 54 33 65 46" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="69" cy="24" r="6"/>'],
 ['#a34c3f','#672534','<circle cx="49" cy="35" r="15"/><ellipse cx="49" cy="35" rx="30" ry="6" fill="none" stroke="currentColor" stroke-width="2.5" transform="rotate(-30 49 35)"/><circle cx="67" cy="18" r="3"/>'],
 ['#769954','#314731','<path d="M49 54V19M49 44Q26 46 27 24Q48 27 49 44ZM49 34Q49 14 72 14Q68 34 49 34M50 48Q59 29 74 34Q72 48 50 48" stroke="currentColor" stroke-width="2.5"/>'],
 ['#75619f','#473265','<path d="M50 10 56 26 74 26 60 37 66 55 50 44 34 55 40 37 26 26 44 26Z"/>'],
 ['#455981','#1b2d4f','<path d="M22 45Q25 33 39 40T60 40T80 43M22 55Q25 43 39 50T60 50T80 53" stroke="currentColor" stroke-width="3.5" fill="none"/><path d="M33 34A17 17 0 0 1 67 34Z"/>']
];
function book(item){
 const [a,b,drawing]=bookFinishes[item.finish];
 return '<span class="sf-book" style="--sf-top:'+a+';--sf-edge:'+b+'">'+art(drawing)+
   '<b>'+item.code+'</b><i aria-hidden="true"></i></span>';
}
function portrait(i){
 const [skin,hair,jacket]=[['#b77854','#302033','#f2ba55'],['#f1bc8e','#503520','#67c5b9'],['#77462e','#201922','#bcafe8']][i];
 const styles=['M26 41Q20 6 51 10Q88 10 76 48L67 34Q44 44 34 31L28 49Z','M26 44Q19 27 29 23Q27 10 44 12Q58 1 71 14Q87 20 73 47L68 30Q59 40 53 32Q46 40 39 30L31 44Z','M23 45Q11 43 18 29Q13 15 32 14Q42 1 51 9Q68 0 75 18Q94 18 82 35Q89 49 73 48L69 32Q57 36 49 30Q37 38 31 32L28 44Z'];
 return art('<circle cx="50" cy="50" r="49" fill="#eadeb8"/><path fill="'+hair+'" d="M22 68V42Q19 14 50 14Q83 16 78 68Z"/>'+
  '<path fill="'+jacket+'" d="M14 84Q50 53 86 84Q50 114 14 84"/><rect x="41" y="54" width="18" height="24" rx="8" fill="'+skin+'"/><ellipse cx="50" cy="45" rx="24" ry="25" fill="'+skin+'"/>'+
  '<path d="'+styles[i]+'" fill="'+hair+'"/><g fill="#2b1819"><ellipse cx="40" cy="46" rx="2.4" ry="3.4"/><ellipse cx="60" cy="46" rx="2.4" ry="3.4"/></g>'+
  '<path d="M43 56Q50 64 57 56" stroke="#ffefdf" stroke-width="2.7" fill="none" stroke-linecap="round"/>');
}

function rounds(library,tr,customer){
 const names=shuffle(['Jules','Priya','Cam','Kai','Rae','Milo','Nina','Sol','Owen','Ada']).filter(n=>n!==customer);
 if(customer)names.unshift(escapeText(customer));
 const requests=library?[
  tr('Hi! I put a book on hold. Here’s the code.','Hai! Aku sudah pesan satu buku. Ini kodenya.','¡Hola! Reservé un libro. Aquí tienes el código.'),
  tr('I’m picking up two books. Could you check both codes?','Aku mau ambil dua buku. Boleh cek kedua kodenya?','Vengo a buscar dos libros. ¿Puedes revisar los dos códigos?'),
  tr('These look almost identical. Could you scan them in this order?','Kodenya mirip sekali. Bisa pindai sesuai urutan ini?','Se parecen mucho. ¿Puedes escanearlos en este orden?')
 ]:[
  tr('We’re warming up on Court 1. Can you pack our gear?','Kami mau pemanasan di Court 1. Bisa siapkan alatnya?','Vamos a calentar en la cancha 1. ¿Nos preparas el equipo?'),
  tr('A few more friends showed up. Here’s what we need.','Teman-teman lain ikut juga. Ini yang kami perlukan.','Han venido más amigos. Esto es lo que necesitamos.'),
  tr('One last bin for the evening group, please.','Satu kotak lagi untuk kelompok sore, ya.','Una última caja para el grupo de la tarde, por favor.')
 ];
 return names.slice(0,3).map((name,index)=>{
  if(library){
   const p=pick(['QA','ED','PS','NC','LT']);
   const digits=shuffle([1,2,3,4,5,6,7,8,9]);
   const [a,b,c,d,e]=digits;
   const patterns=[
    [a+''+b,c+''+d,e+''+b,d+''+e],
    [a+''+b,c+''+b,b+''+a,d+''+e],
    [a+''+b,b+''+a,c+''+a,a+''+c]
   ];
   const finishes=shuffle([0,1,2,3,4]);
   const items=shuffle(patterns[index].map((num,i)=>({code:p+num,finish:finishes[i]})));
   const request=shuffle(items.map(v=>v.code)).slice(0,index?2:1);
   return {name,line:requests[index],items,request};
  }
  const types=shuffle([0,1,2,3]);
  const amounts=shuffle([[1,2],[2,2,1],[3,2,1]][index]);
  return {name,line:requests[index],request:amounts.map((count,i)=>({type:types[i],count}))};
 });
}

export function playShift({place,show,tr,done,back,customer}){
 const library=place==='library';
 const patrons=rounds(library,tr,customer);
 const labels=[tr('Basketball','Bola basket','Balón de básquet'),tr('Cone','Kerucut','Cono'),tr('Volleyball','Bola voli','Balón de vóley'),tr('Racket','Raket','Raqueta')];
 const job=library?'Central Library':'Rec Center · Court 1';
 const title=library?tr('The checkout desk','Meja peminjaman','Mostrador de préstamos'):tr('Pack the gear','Siapkan peralatan','Prepara el equipo');
 const how=library?tr('Choose a book by code, then scan it.','Pilih buku sesuai kode, lalu pindai.','Elige un libro por su código y escanéalo.'):tr('Tap gear to pack it. Tap a count to take one out.','Ketuk alat untuk menambah. Ketuk angka di kotak untuk mengurangi.','Toca un artículo para añadirlo y su cantidad para quitar uno.');
 const cancel=tr('Return','Kembali','Volver');
 const hand=tr('Hand over','Serahkan','Entregar');
 const scan=tr('Scan','Pindai','Escanear');
 const seal=tr('Close bin','Tutup kotak','Cerrar caja');
 const noPick=tr('Select a book first.','Pilih buku dulu.','Primero elige un libro.');
 const reactions=library?[
   tr('That’s the edition I needed. Thanks!', 'Nah, edisi ini yang kucari. Makasih!', '¡Esa es la edición que buscaba! Gracias.'),
   tr('Both books! Our study group can get started.', 'Lengkap! Sekarang kelompokku bisa mulai belajar.', '¡Ya tenemos los dos libros para el grupo de estudio!'),
   tr('You spotted the difference. See you in class!', 'Jeli juga kamu! Sampai ketemu di kelas!', '¡Viste la diferencia! Nos vemos en clase.')
 ]:[
   tr('Perfect. We can start warming up!', 'Pas! Kami bisa mulai pemanasan.', '¡Perfecto! Ya podemos calentar.'),
   tr('That’s everything. I’ll carry the bin.', 'Sudah lengkap. Aku yang bawa kotaknya, ya.', 'Ya está todo. Yo llevo la caja.'),
   tr('Great, we’ll bring it all back after practice.', 'Makasih! Nanti kami kembalikan setelah latihan.', '¡Gracias! Lo devolveremos todo al terminar.')
 ];
 const readyLine=library?tr('All checked out. Pass the books to the reader.','Sudah dipindai. Serahkan ke peminjam.','Préstamo registrado. Entrega los libros.'):tr('The bin is ready. Hand it to the group.','Kotak sudah siap. Serahkan ke kelompoknya.','La caja está lista. Entrégala al grupo.');
 const gearPack=tr('In the bin','Isi kotak','En la caja');
 const remove=tr('Remove one','Kurangi satu','Quitar uno');
 const empty=tr('Empty','Kosong','Vacía');
 let n=0,finished=false;
 // Uses a section so that the home screen's positioning rules never apply.
 show('<section class="sf-scene '+(library?'sf-library':'sf-court')+'"></section>','shiftPanel');
 const stage=document.querySelector('#inside .sf-scene');
 function customerTurn(){
  const patron=patrons[n];
  const {items,request}=patron;
  let selected=null,packed=false,complete=false;
  const scanned=[],counts=[0,0,0,0];
  const led=request.map((x,i)=>'<b data-sf-ticket="'+i+'">'+(library?x:labels[x.type]+' × '+x.count)+'</b>').join('');
  const choices=library?
   items.map((x,i)=>'<button type="button" class="sf-pick sf-volume" data-sf-item="'+i+'" aria-pressed="false" aria-label="'+x.code+'">'+book(x)+'</button>').join(''):
   labels.map((label,i)=>'<button type="button" class="sf-pick sf-prop" data-sf-item="'+i+'">'+equipment[i]+'<span>'+label+'</span></button>').join('');
  const station=library?
   '<button type="button" class="sf-reader" data-sf-work><span class="sf-glass"><i></i></span><strong class="sf-display">—</strong><span class="sf-operate">'+scan+'</span></button>':
   '<div class="sf-tote"><div class="sf-bin-body"><b>'+gearPack+'</b><div class="sf-load"></div><div class="sf-lid" aria-hidden="true">'+icon('check')+'</div></div><button class="sf-seal" type="button" data-sf-work>'+icon('box')+seal+'</button></div>';
  stage.innerHTML=
   '<div class="sf-titles"><div class="eyebrow">'+job+'</div><h3 tabindex="-1">'+title+'</h3>'+
   '<div class="sf-progress" aria-label="'+(n+1)+' / 3">'+patrons.map((_,i)=>'<span class="'+(i<n?'served':i===n?'active':'')+'">'+(i<n?icon('check'):i+1)+'</span>').join('')+'</div></div>'+
   '<div class="sf-order"><div class="sf-guest">'+portrait(n)+'<b>'+patron.name+'</b></div>'+
   '<div class="sf-bubble"><p>'+patron.line+'</p><div class="sf-ticket">'+led+'</div></div></div>'+
   '<div class="sf-counter"><div class="sf-stock">'+choices+'</div>'+station+'</div>'+
   '<div class="sf-message" role="status" aria-live="polite"></div>'+
   '<div class="sf-actions"><button class="neutral" type="button" data-sf-back>'+cancel+'</button>'+
   '<button class="primary" type="button" data-sf-finish disabled>'+icon('check')+hand+'</button></div>';
  const find=s=>stage.querySelector(s);
  const buttons=[...stage.querySelectorAll('[data-sf-item]')];
  const tickets=[...stage.querySelectorAll('[data-sf-ticket]')];
  const work=find('[data-sf-work]'),finish=find('[data-sf-finish]'),feedback=find('.sf-message');
  const signal=(line,type='')=>{feedback.textContent=line;feedback.dataset.response=type};
  find('h3').focus({preventScroll:true});
  signal(how);
  function success(){
   packed=true;
   buttons.forEach(el=>el.disabled=true);
   work.disabled=true;
   stage.classList.add('sf-ready');
   find('.sf-bubble p').textContent=reactions[n];
   finish.disabled=false;
   signal(readyLine,'yes');
   finish.focus({preventScroll:true});
  }
  if(library){
   const output=find('.sf-display');
   const prompt=()=>{const next=request.find(code=>!scanned.includes(code));return tr('Next code','Kode berikutnya','Siguiente código')+' · '+next};
   buttons.forEach((b,i)=>b.onclick=()=>{
    if(packed||b.disabled)return;
    selected=i;
    buttons.forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
    output.textContent=items[i].code;
    work.dataset.read='select';
    signal(tr('Ready to scan','Siap dipindai','Listo para escanear')+' · '+items[i].code);
   });
   work.onclick=()=>{
    if(packed)return;
    if(selected===null){signal(noPick,'warn');return}
    const code=items[selected].code;
    if(!request.includes(code)){
     work.dataset.read='no';
     signal(tr('Different code. Check the slip again.','Kodenya berbeda. Coba lihat lagi slipnya.','Ese código no coincide. Revisa la ficha.'),'warn');return;
    }
    if(n===2&&code!==request[scanned.length]){
     work.dataset.read='no';
     signal(tr('Check the order.','Periksa urutannya.','Comprueba el orden.')+' '+prompt(),'warn');return;
    }
    if(scanned.includes(code))return;
    scanned.push(code);
    const match=tickets[request.indexOf(code)];
    match.classList.add('met');
    match.textContent='✓ '+code;
    const b=buttons[selected];b.disabled=true;
    b.setAttribute('aria-pressed','false');
    b.classList.add('sf-read');
    output.textContent='✓ '+code;
    work.dataset.read='yes';
    selected=null;
    if(scanned.length===request.length)success();
    else signal(prompt(),'yes');
   };
  }else{
   const load=find('.sf-load');
   const need=labels.map((_,i)=>request.find(r=>r.type===i)?.count||0);
   function display(){
    const total=counts.reduce((s,v)=>s+v,0);
    load.innerHTML=total?counts.map((v,i)=>v?'<button type="button" data-sf-minus="'+i+'" title="'+remove+' · '+labels[i]+'" class="'+(v>need[i]?'extra':'')+'" aria-label="'+remove+' · '+labels[i]+' · '+v+'">'+iconFor(i)+'<b>'+v+'</b><span>−</span></button>':'').join(''):'<small>'+empty+'</small>';
    load.querySelectorAll('[data-sf-minus]').forEach(b=>b.onclick=()=>{
     if(packed)return;
     const i=Number(b.dataset.sfMinus);
     counts[i]=Math.max(0,counts[i]-1);
     display();
     const focus=find('[data-sf-minus="'+i+'"]')||buttons[i];
     focus.focus({preventScroll:true});
    });
    request.forEach(({count,type},i)=>{
     const ok=counts[type]===count;
     tickets[i].classList.toggle('met',ok);
     tickets[i].textContent=(ok?'✓ ':'')+labels[type]+' × '+count;
    });
    complete=need.every((v,i)=>counts[i]===v);
    const excess=counts.findIndex((v,i)=>v>need[i]);
    if(complete)signal(tr('All items match. Close the bin.','Isinya sudah sesuai. Tutup kotaknya.','Todo coincide. Cierra la caja.'),'yes');
    else if(excess>=0)signal(labels[excess]+' · '+tr('Too many. Tap the count in the bin.','Terlalu banyak. Ketuk angka di kotak.','Hay de más. Toca la cantidad de la caja.'),'warn');
    else signal(how);
   }
   // Small geometric tokens rather than duplicate SVG gradients in the bin.
   function iconFor(i){return '<i class="sf-token sf-type-'+i+'" aria-hidden="true"></i>'}
   buttons.forEach((b,i)=>b.onclick=()=>{
    if(packed)return;
    if(counts[i]<4)counts[i]++;
    display();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)b.querySelector('svg').animate?.([{transform:'translateY(-6px) scale(.91)'},{transform:'translateY(0) scale(1)'}],{duration:210});
   });
   work.onclick=()=>{
    if(packed)return;
    if(!complete){
     const extra=counts.findIndex((v,i)=>v>need[i]);
     const i=extra>=0?extra:counts.findIndex((v,i)=>v<need[i]);
     const hint=extra>=0?tr('Remove','Keluarkan','Quita'):tr('Add','Tambahkan','Añade');
     signal(hint+' '+Math.abs(need[i]-counts[i])+' · '+labels[i],'warn');
     return;
    }
    load.querySelectorAll('button').forEach(b=>b.disabled=true);
    success();
   };
   display();
  }
  finish.onclick=()=>{
   if(!packed||finished||!stage.isConnected)return;
   finish.disabled=true;
   if(++n===patrons.length){finished=true;done();return}
   stage.classList.remove('sf-ready');
   customerTurn();
   document.querySelector('#modal').scrollTop=0;
  };
  find('[data-sf-back]').onclick=()=>{if(!finished){finished=true;back()}};
 }
 customerTurn();
}
