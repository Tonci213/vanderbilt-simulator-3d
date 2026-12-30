import {icon} from './icons.js';
const objects=[
 ['bed','Bed|Kasur|Cama','Folded blanket|Selimut lipat|Manta','Make the bed|Rapikan ranjang|Hacer la cama','The bed is made.|Ranjang sudah rapi.|La cama está hecha.'],
 ['desk','Desk|Meja belajar|Escritorio','Course books|Buku kuliah|Libros','Shelve the books|Susun buku|Colocar los libros','Your books are ready for class.|Buku kuliahmu sudah tersusun.|Los libros están listos para clase.'],
 ['storage','Under the bed|Kolong ranjang|Bajo la cama','Suitcase|Koper|Maleta','Put away the suitcase|Simpan koper|Guardar la maleta','The door is clear now.|Jalan ke pintu sekarang lega.|Ya está despejada la puerta.']
];
const tourNotes=['You can bring linens that fit the bed.|Catat ukuran kasur sebelum membawa seprai.|Anota la medida de la cama antes de llevar sábanas.',
 'Each desk has room for books and a lamp. Ask your roommate about quiet hours.|Ada tempat untuk buku dan lampu. Sepakati jam tenang dengan teman sekamar.|Hay espacio para libros y lámpara. Acuerda horas de silencio con tu compañero.',
 'A small case can fit under the bed. Keep the entrance clear.|Koper kecil bisa masuk kolong ranjang. Sisakan jalan ke pintu.|Cabe una maleta pequeña. Deja libre la entrada.'];
export function playDorm({mission,game,choice,show,tr,lang,save,valid,done,back}){
 const tour=mission.kind==='dormTour',key=[game.stage,game.profile?.year||0,game.step,game.home||'hank'].join('/');
 const stored=game.roomActivity;
 const visited=new Set(stored?.key===key&&Array.isArray(stored.items)?stored.items.filter(x=>objects.some(o=>o[0]===x)):[]);
 const word=s=>s.split('|')[lang()],order=choice?[0,1,2]:[1,0,2];
 let selected=tour?null:order.find(i=>!visited.has(objects[i][0])),message='',finished=false;
 function draw(focus){
  const title=mission.title[lang()],complete=visited.size===3;
  const spots=objects.map(([id,name],i)=>'<button type="button" id="roomSpot-'+id+'" class="spot-'+id+'"'+(visited.has(id)?' disabled':'')+'>'+icon(visited.has(id)?'check':'pin')+word(name)+'</button>').join('');
  const items=order.map(i=>{const [id,,name]=objects[i];return '<button type="button" id="roomItem-'+id+'" aria-pressed="'+(i===selected)+'"'+(visited.has(id)?' disabled':'')+'>'+icon(visited.has(id)?'check':'box')+word(name)+'</button>'}).join('');
  show('<section class="roomActivity"><h3>'+title+'</h3><div class="roomPhoto"><img src="'+mission.cover+'" alt="'+tr('Residence room','Kamar asrama','Habitación')+'">'+spots+'</div>'+
   '<div class="roomWork"><b>'+tr('Room','Kamar','Habitación')+' · '+visited.size+'/3</b><p>'+ (complete?tr('Ready to finish.','Siap menyelesaikan misi.','Todo listo.'):tour?tr('Tap each area to explore the room.','Ketuk tiap area untuk melihat isi kamar.','Toca cada zona para conocerla.'):tr('Pick an item, then tap where it belongs.','Pilih barang, lalu ketuk tempatnya di kamar.','Elige un objeto y toca su lugar.'))+'</p>'+
   (!tour?'<div class="roomItems">'+items+'</div>':'')+'<p aria-live="polite">'+message+'</p><div class="lifeButtons"><button id="roomBack" class="neutral">'+tr('Back','Kembali','Volver')+'</button>'+
   (complete?'<button class="primary" id="roomDone">'+tr('Finish mission','Selesaikan misi','Completar misión')+'</button>':'')+'</div></div></section>','lifePanel');
  const bind=(id,act)=>{const el=document.getElementById(id);if(el&&!el.disabled)el.onclick=()=>{if(!finished&&valid()&&document.getElementById(id)===el)act()}};
  order.forEach(i=>{const [id]=objects[i];
   if(!tour)bind('roomItem-'+id,()=>{selected=i;message='';draw('roomItem-'+id)});
   bind('roomSpot-'+id,()=>{
    if(!tour&&selected!==i){message=tr('Try another place for that item.','Coba tempat lain untuk barang itu.','Prueba otro lugar.');return draw('roomSpot-'+id)}
    visited.add(id);game.roomActivity={key,items:[...visited]};save();
    message=word(tour?tourNotes[i]:objects[i][4]);selected=order.find(n=>!visited.has(objects[n][0]));draw(visited.size===3?'roomDone':null)
   })
  });
  bind('roomBack',back);bind('roomDone',()=>{if(visited.size===3){finished=true;done()}});if(focus)document.getElementById(focus)?.focus?.({preventScroll:true})
 }
 draw()
}
