import {residenceGuide,residenceKeywords} from './dormTours.js';
import {placeNotes,chapterLinks} from './campusChapters.js';
import {catalogue,copyFor} from './audioStudio.js';
import {photoAt,satellite} from './photoAtlas.js';
import {storyFor,escapeText as esc} from './placeStory.js';
import {icon} from './icons.js';

// A photograph and a location, independent of in-game position and quest state.
export function openAlbum({show,lang,tr,narrator,initial='gate'}){
 const list=catalogue();
 const $=id=>document.getElementById(id);
 const pad=n=>String(n).padStart(2,'0');
 const link=(url,txt)=>url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+' ↗</a>':'';
 function page(n){
  const stop=list[n],p=stop.p,img=photoAt(stop.id),l=lang(),guide=storyFor(p,l);
  const name=p.names?.[l]||stop.name;
  const credit=img.remote?img.author:img.author+' · '+img.license;
  const lines=copyFor(stop,l);
  const previous=tr('Previous','Sebelumnya','Anterior'),next=tr('Next','Berikutnya','Siguiente');
  show('<section class="albumHead"><div class="eyebrow">Vanderbilt · '+tr('Tour itinerary','Jadwal tur','Itinerario')+'</div>'+
   '<select id="albumIndex" aria-label="'+tr('Choose a stop','Pilih lokasi','Elige una parada')+'">'+list.map((item,j)=>'<option value="'+j+'"'+(j===n?' selected':'')+'>'+pad(j+1)+' · '+esc(item.p.names?.[l]||item.name)+(residenceKeywords(item.id)?' · '+tr('Housing','Asrama','Residencia'):'')+'</option>').join('')+'</select></section>'+
   '<div class="albumBody"><figure><a href="'+esc(img.path)+'" target="_blank" rel="noopener noreferrer"><img id="albumImage" referrerpolicy="no-referrer" alt="'+esc(img.title)+'" src="'+esc(img.path)+'"></a><figcaption><b>'+esc(img.title)+'</b>'+link(img.source,credit)+' '+(img.licenseUrl?link(img.licenseUrl,tr('License','Lisensi','Licencia')):'')+'</figcaption></figure>'+
   '<section class="albumText"><h3>'+esc(name)+'</h3><div id="albumAudio"></div>'+
   residenceGuide(stop.id,l)+'<div class="reading">'+placeNotes(lines,l)+chapterLinks(stop.id,l)+'</div>'+'<div class="albumLinks">'+link(satellite(p),tr('Google satellite','Satelit Google','Satélite de Google'))+link(guide.google,'Google Maps')+(guide.exact&&!p.arrival?link(guide.entry.link,'YouVisit 360°'):'')+'</div>'+
   '</section></div>'+
   '<footer class="albumNav"><button id="albumPrev">'+icon('left')+previous+'</button><strong>'+pad(n+1)+' / '+list.length+'</strong><button id="albumNext">'+next+' →</button></footer>','campusAlbum');
  $('albumIndex').onchange=e=>page(+e.target.value);
  $('albumNext').onclick=()=>page((n+1)%list.length);
  $('albumPrev').onclick=()=>page((n+list.length-1)%list.length);
  const controls=$('albumAudio');
  for(const a of controls.parentElement?.querySelectorAll?.('.residenceGuide a')||[]){
   a.addEventListener('click',()=>{if(narrator.isPlaying(stop.id))controls.querySelector('[data-full-read]')?.click()})
  }
  narrator.bindFull(stop.id,controls,null,lines,()=>{
   if(controls.isConnected===false||n===list.length-1)return;
   page(n+1)
  });
  narrator.play(stop.id,lines.join(' '),{auto:true})
 }
 page(Math.max(0,list.findIndex(q=>q.id===initial)))
}
