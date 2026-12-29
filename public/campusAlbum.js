import {catalogue,copyFor} from './audioStudio.js';
import {photoAt,satellite} from './photoAtlas.js';
import {storyFor,escapeText as esc} from './placeStory.js';
import {recording} from './stopVoice.js';
import {icon} from './icons.js';

// A photograph and a location, independent of in-game position and quest state.
export function openAlbum({show,lang,tr,narrator}){
 const list=catalogue();
 const $=id=>document.getElementById(id);
 const pad=n=>String(n).padStart(2,'0');
 const link=(url,txt)=>url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+' ↗</a>':'';
 function page(n){
  const stop=list[n],p=stop.p,img=photoAt(stop.id),l=lang(),guide=storyFor(p,l);
  const name=p.names?.[l]||stop.name;
  const credit=img.remote?img.author:img.author+' · '+img.license;
  const lines=copyFor(stop,l);
  if(stop.id==='gate')lines[1]=tr(
   'Choose any of the 54 stops above, or tap Next to follow the tour in order. Tap a photo to enlarge it.',
   'Pilih salah satu dari 54 lokasi di atas atau ketuk Berikutnya untuk mengikuti urutan tur. Ketuk foto untuk memperbesar.',
   'Elige una de las 54 paradas o pulsa Siguiente para seguir el recorrido. Toca la foto para ampliarla.');
  const previous=tr('Previous','Sebelumnya','Anterior'),next=tr('Next','Berikutnya','Siguiente');
  show('<section class="albumHead"><div class="eyebrow">Vanderbilt · '+tr('Campus photos','Foto kampus','Fotos del campus')+'</div>'+
   '<select id="albumIndex" aria-label="'+tr('Choose a stop','Pilih lokasi','Elige una parada')+'">'+list.map((item,j)=>'<option value="'+j+'"'+(j===n?' selected':'')+'>'+pad(j+1)+' · '+esc(item.p.names?.[l]||item.name)+'</option>').join('')+'</select></section>'+
   '<div class="albumBody"><figure><a href="'+esc(img.path)+'" target="_blank" rel="noopener noreferrer"><img id="albumImage" referrerpolicy="no-referrer" alt="'+esc(img.title)+'" src="'+esc(img.path)+'"></a><figcaption><b>'+esc(img.title)+'</b>'+link(img.source,credit)+' '+(img.licenseUrl?link(img.licenseUrl,tr('License','Lisensi','Licencia')):'')+'</figcaption></figure>'+
   '<section class="albumText"><h3>'+esc(name)+'</h3><div class="albumLinks">'+link(satellite(p),tr('Google satellite','Satelit Google','Satélite de Google'))+link(guide.google,'Google Maps')+(guide.exact&&!p.arrival?link(guide.entry.link,'YouVisit 360°'):'')+'</div><div id="albumAudio"></div>'+
   lines.map(line=>'<p>'+esc(line)+'</p>').join('')+'</section></div>'+
   '<footer class="albumNav"><button id="albumPrev">'+icon('left')+previous+'</button><strong>'+pad(n+1)+' / '+list.length+'</strong><button id="albumNext">'+next+' →</button></footer>','campusAlbum');
  $('albumIndex').onchange=e=>page(+e.target.value);
  $('albumNext').onclick=()=>page((n+1)%list.length);
  $('albumPrev').onclick=()=>page((n+list.length-1)%list.length);
  const controls=$('albumAudio');
  narrator.bindFull(stop.id,controls,null,lines);
  if(recording(stop.id)&&controls.querySelector('.fullGuide')){
   const summary=document.createElement('button');
   summary.type='button';
   summary.id='albumClip';
   summary.setAttribute('aria-pressed','false');
   summary.textContent=tr('Short guide · EN','Panduan singkat · EN','Resumen · EN');
   summary.onclick=()=>{
    if(summary.getAttribute('aria-pressed')==='true')narrator.stop();
    else narrator.play(stop.id,lines.join(' '),{button:summary,englishOnly:true})
   };
   controls.querySelector('[data-full-note]').before(summary)
  }
  narrator.play(stop.id,lines.join(' '),{auto:true})
 }
 page(0)
}
