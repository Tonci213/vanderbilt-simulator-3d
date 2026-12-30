import {createTourDrive} from './tourDrive.js';
import {recording,tourAudio,scripts} from './stopVoice.js';
import {storyFor,escapeText as esc} from './placeStory.js';
import {insideGuide} from './insideGuide.js';
import {same} from './tourRoute.js';
// Only explicitly saved guide clips are stored. The campus server and the
// online-player channel never receive media, microphone data or filenames.
const aliases={...same,admissions:2,lawn:3,benson:8,science:16,bookstore:21,studio:22,westrow:24,statue:1};
export function guideId(key=''){
 const [group,ref]=key.split(':');
 if(group==='tour')return 'vu'+(+ref+1);
 const id=group==='dorm'&&ref?ref.split('-')[0]:ref||group;
 return Object.hasOwn(aliases,id)?'vu'+aliases[id]:id
}
const cache=new Map();
let db,ready,dialog,stops;
export function catalogue(){return stops??=createTourDrive({}).stops}
export const studioActive=()=>!!dialog?.open;
const storageKey=(id,l)=>guideId(id)+'/'+l;
export const personalClip=(id,l)=>cache.get(storageKey(id,l))?.url||'';
function remember(key,blob){
 const old=cache.get(key);
 if(old)URL.revokeObjectURL(old.url);
 if(blob)cache.set(key,{blob,url:URL.createObjectURL(blob)});
 else cache.delete(key)
}
export function warmLibrary(){
 if(!globalThis.indexedDB)return Promise.resolve(false);
 return ready??=new Promise(resolve=>{
  const open=indexedDB.open('campus-guides-local-1',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('readings');
  open.onblocked=open.onerror=()=>resolve(false);
  open.onsuccess=()=>{
   db=open.result;db.onversionchange=()=>{db.close();ready=null;db=null};
   const cursor=db.transaction('readings').objectStore('readings').openCursor();
   cursor.onerror=()=>resolve(false);
   cursor.onsuccess=()=>{
    const c=cursor.result;
    if(!c)return resolve(true);
    if(c.value instanceof Blob&&c.value.size)remember(c.key,c.value);
    c.continue()
   }
  }
 }).catch(()=>false)
}
async function write(key,blob){
 if(!await warmLibrary()||!db)throw Error();
 await new Promise((ok,no)=>{
  const txn=db.transaction('readings','readwrite'),store=txn.objectStore('readings');
  txn.oncomplete=ok;txn.onabort=txn.onerror=no;
  if(blob)store.put(blob,key);else store.delete(key)
 });
 remember(key,blob)
}
export function copyFor(stop,l){
 if(stop.id==='gate')return [
  ['Welcome to the Old Gym gate on West End Avenue. Look right for Old Gym and left for the towers of E. Bronson Ingram College.','Selamat datang di gerbang Old Gym di West End Avenue. Old Gym ada di kanan dan menara E. Bronson Ingram College di kiri.','En la entrada de Old Gym por West End Avenue verás Old Gym a la derecha y las torres de E. Bronson Ingram College a la izquierda.'][l],
  ['Our circuit returns here after 54 stops. Hold at any stop to spend time with its photos, map or audio guide.','Rute 54 lokasi ini kembali ke gerbang yang sama. Pilih Tahan untuk melihat foto, membaca peta, atau mendengarkan panduan lebih lama.','Tras 54 paradas volveremos a esta entrada. Pulsa Pausa si quieres ver las fotos, consultar el mapa o escuchar la guía.'][l]];
 const texts=storyFor(stop.p,l).paragraphs.slice();
 const info=insideGuide[stop.place?.id]?.facts?.[l];
 if(info&&!['vu4','vu6','wilson','owen','divinity','benton','magnolia','hank','vu19','hawkins','vu14'].includes(stop.id)&&texts.join(' ').length<320&&!texts.some(v=>v.includes(info)||info.includes(v)))texts.push(info);
 const update={
   vu12:['The new Commons house is being built on the former Lot 90. The fenced area marks the expansion, not an entrance.','Asrama tambahan Commons dibangun di bekas Lot 90. Pagar menandai zona pembangunan, bukan pintu masuk.','La nueva residencia ocupa el antiguo estacionamiento 90. La valla delimita la zona de obras.'],
   stevenson:['A new science building is taking shape on the former site of Stevenson Center 6. The fenced site is separate from the library entrance.','Gedung sains baru sedang dibangun di bekas Stevenson Center 6. Area berpagar ini terpisah dari pintu perpustakaan.','Un nuevo edificio científico ocupa el antiguo Stevenson Center 6. La valla está separada del acceso a la biblioteca.'],
   vu25:['A new group of residential colleges is under construction in the Central Neighborhood. Follow the open walkways around the perimeter.','Asrama baru sedang dibangun di Central Neighborhood. Ikuti jalur yang terbuka di luar pagar.','En Central Neighborhood se construyen nuevas residencias. Sigue los caminos abiertos fuera de la valla.']
 }[stop.id]?.[l];
 if(update)texts.push(update);
 return [...new Set(texts.filter(Boolean))]
}
export function openStudio({id='gate',lang=0,lock=false,done=()=>{}}={}){
 if(studioActive())return;
 const entries=catalogue(),find=guideId(id),at=entries.findIndex(q=>q.id===find);
 if(at<0&&lock)return false;
 const tr=(...a)=>a[lang],ui=document.createElement('dialog');dialog=ui;
 ui.id='audioStudio';ui.setAttribute('aria-labelledby','studioName');
 let index=Math.max(at,0),stream,rec,preview='',draft,watch,disposed=false,seq=0,writing=false;
 const label=e=>e.p.names?.[lang]||e.name;
 const box=(id,name)=>'<button type="button" id="'+id+'">'+name+'</button>';
 ui.innerHTML='<div class="studioBar"><span>'+tr('MY TOUR AUDIO','SUARA TUR SAYA','MI AUDIOGUÍA')+'</span>'+box('studioClose',tr('Done','Selesai','Listo'))+'</div>'+
 '<h2 id="studioName">'+tr('Record a guide','Rekam panduan','Graba una guía')+'</h2>'+
 '<select aria-label="'+tr('Stop','Lokasi','Parada')+'" id="studioPoint" '+(lock?'disabled':'')+'></select>'+
 '<div id="studioScript"></div><div id="studioExternal"></div>'+
 '<div class="studioPlayer"><b id="studioKind"></b><audio controls playsinline></audio><a id="studioCopy" download hidden>'+tr('Download my audio','Unduh rekamanku','Descargar mi grabación')+' ↓</a></div>'+
 '<div class="studioBtns">'+box('studioMic',tr('Start recording','Mulai merekam','Grabar'))+
 '<label>'+tr('Choose audio','Pilih audio','Elegir audio')+'<input type="file" accept="audio/*"></label>'+
 box('studioSave',tr('Save take','Simpan rekaman','Guardar'))+box('studioDiscard',tr('Discard','Batalkan','Descartar'))+
 box('studioRemove',tr('Delete mine','Hapus rekamanku','Borrar mi audio'))+'</div>'+
 '<p id="studioNote" role="status"></p><p class="studioPrivacy">'+tr('Your recordings stay in this browser, for this language. Saved audio plays automatically on visits with sound on. Clearing site data removes it.','Rekamanmu hanya tersimpan di peramban ini untuk bahasa yang dipilih. Suara diputar otomatis saat lokasi dikunjungi dan suara aktif. Menghapus data situs menghapus rekaman.','El audio se guarda en este navegador para el idioma actual. Se reproduce al visitar la parada con sonido activado. Al borrar los datos del sitio se elimina.')+'</p>';
 document.body.append(ui);
 const $=q=>ui.querySelector(q),pick=$('select'),mic=$('#studioMic'),save=$('#studioSave'),discard=$('#studioDiscard'),remove=$('#studioRemove'),file=$('input'),viewer=$('audio'),note=$('#studioNote');
 viewer.preload='auto';
 const start=mic.textContent,cur=()=>entries[index],key=()=>storageKey(cur().id,lang);
 const local=()=>personalClip(cur().id,lang);
 const choice=()=>{pick.innerHTML=entries.map((q,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+'  ·  '+esc(label(q))+(personalClip(q.id,lang)?'  ✓':'')+'</option>').join('');pick.value=String(index)};
 function controls(busy=false){
  pick.disabled=lock||busy||!!draft;save.hidden=discard.hidden=!draft;
  remove.hidden=!!draft||!local()||busy;
  file.disabled=busy||!!draft;file.parentElement.hidden=busy||!!draft;mic.disabled=!!draft;
  mic.textContent=busy?tr('Stop recording','Hentikan rekaman','Detener'):start;mic.classList.toggle('isRecording',busy);
  $('#studioClose').disabled=busy;
  if(busy){viewer.pause();viewer.parentElement.hidden=true}
 }
 function render(){
  const q=cur(),guide=storyFor(q.p,lang),url=tourAudio(q,guide).url;
  choice();
  const transcript=preview||local()?'':'<b>'+tr('Full transcript','Transkrip lengkap · Inggris','Transcripción completa · Inglés')+'</b><p lang="en">'+esc(scripts[q.id])+'</p>';
  $('#studioScript').innerHTML=transcript+copyFor(q,lang).map(v=>'<p>'+esc(v)+'</p>').join('');
  $('#studioScript').scrollTop=0;
  $('#studioExternal').innerHTML=url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">YouVisit 360° · '+tr('Student guide','Pemandu mahasiswa','Guía estudiantil')+' ↗</a>':'';
  const src=preview||local()||recording(q.id);
  viewer.pause();viewer.removeAttribute('src');viewer.parentElement.hidden=!src;
  $('#studioKind').textContent=draft?tr('Preview','Pratinjau','Escucha previa'):local()?tr('Your recording','Rekamanmu','Tu grabación'):tr('Simulator guide · EN','Narator simulator · EN','Guía del simulador · EN');
  const download=$('#studioCopy'),blob=draft||cache.get(key())?.blob;
  download.hidden=!blob;
  if(blob){
   const mime=blob.type.split(';')[0].toLowerCase();
   const suffix=({'audio/mpeg':'mp3','audio/aac':'aac','audio/x-m4a':'m4a','audio/mp4':'m4a','audio/ogg':'ogg','audio/x-wav':'wav','audio/wav':'wav','audio/flac':'flac','audio/webm':'webm'})[mime]||'audio';
   download.href=src;
   download.download='Vanderbilt-'+q.id+'-'+['en','id','es'][lang]+'.'+suffix
  }else download.removeAttribute('href');
  if(src)viewer.src=src;
  if(url)$('#studioExternal a').onclick=()=>viewer.pause();
  controls()
 }
 function reset(){draft=null;if(preview)URL.revokeObjectURL(preview);preview='';file.value=''}
 function release(){clearInterval(watch);stream?.getTracks().forEach(t=>t.stop());stream=null}
 function take(blob){
  reset();release();rec=null;
  if(disposed)return;
  if(!blob?.size||blob.size>15000000){render();note.textContent=tr('Use an audio file up to 15 MB.','Gunakan audio maksimal 15 MB.','Usa un audio de hasta 15 MB.');return}
  draft=blob;preview=URL.createObjectURL(blob);render();save.disabled=true;
  viewer.oncanplay=()=>{save.disabled=false};
  if(viewer.readyState>=3)save.disabled=false;
  note.textContent=tr('Listen before saving. Saving replaces your previous take for this stop.','Dengarkan dulu. Simpan untuk mengganti rekamanmu di lokasi ini.','Escucha antes de guardar. Reemplazará tu grabación anterior.')
 }
 viewer.onerror=()=>{if(draft){save.disabled=true;note.textContent=tr('Unsupported file. Choose a different one.','Format tidak didukung. Pilih berkas lain.','Formato no compatible. Elige otro archivo.')}};
 file.onchange=()=>{if(file.files[0])take(file.files[0])};
 pick.onchange=()=>{index=+pick.value;note.textContent='';reset();render()};
 mic.onclick=async()=>{
  if(rec?.state==='recording'){mic.disabled=true;rec.stop();release();return}
  if(mic.disabled||stream)return;
  const ticket=++seq;viewer.pause();controls(true);mic.disabled=true;$('#studioClose').disabled=false;
  note.textContent=tr('Waiting for microphone access…','Menunggu izin mikrofon…','Esperando permiso de micrófono…');
  try{
   if(!globalThis.MediaRecorder||!navigator.mediaDevices?.getUserMedia)throw Error();
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
   if(disposed||ticket!==seq){release();return}
   const parts=[];rec=new MediaRecorder(stream);
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   rec.onstop=()=>take(new Blob(parts,{type:parts[0]?.type||'audio/webm'}));
   rec.onerror=()=>{rec.onstop=null;rec=null;release();render();note.textContent=tr('Recording stopped.','Rekaman berhenti.','Grabación detenida.')};
   rec.start();controls(true);const since=Date.now();
   function time(){const d=Math.floor((Date.now()-since)/1000);note.textContent='● '+Math.floor(d/60)+':'+String(d%60).padStart(2,'0')+' / 03:00';if(d>=180&&rec?.state==='recording'){rec.stop();release()}}
   watch=setInterval(time,300);time()
  }catch{release();render();note.textContent=tr('Allow microphone access in your browser or choose an audio file.','Izinkan mikrofon di peramban atau pilih berkas audio.','Permite el micrófono o elige un archivo de audio.')}
 };
 async function commit(blob){
  if(writing)return;
  writing=true;save.disabled=remove.disabled=file.disabled=mic.disabled=discard.disabled=pick.disabled=$('#studioClose').disabled=true;
  try{await write(key(),blob);if(disposed)return;reset();render();note.textContent=blob?tr('Saved on this device.','Tersimpan di perangkat ini.','Guardado en este dispositivo.'):tr('Recording removed.','Rekaman dihapus.','Audio eliminado.')}
  catch{note.textContent=tr('Storage unavailable. Check browser permissions and space.','Penyimpanan gagal. Cek izin dan kapasitas peramban.','Revisa el espacio y los permisos del navegador.')}
  finally{writing=false;discard.disabled=remove.disabled=save.disabled=false;if(!disposed)controls()}
 }
 save.onclick=()=>{if(draft)commit(draft)};
 discard.onclick=()=>{reset();render();note.textContent=''};
 remove.onclick=()=>{if(confirm(tr('Delete your recording for this stop?','Hapus rekamanmu di lokasi ini?','¿Borrar tu audio para esta parada?')))commit(null)};
 function end(){if(disposed)return;disposed=true;seq++;if(rec?.state==='recording')rec.stop();release();viewer.pause();reset();ui.close();ui.remove();dialog=null;window.removeEventListener('pagehide',end);done()}
 function requestClose(){
  if(writing)return;
  if((draft||rec?.state==='recording')&&!confirm(tr('Discard the unsaved recording?','Buang rekaman yang belum disimpan?','¿Descartar la grabación sin guardar?')))return;
  end()
 }
 ui.oncancel=e=>{e.preventDefault();requestClose()};
 $('#studioClose').onclick=requestClose;
 window.addEventListener('pagehide',end);
 ui.addEventListener('keydown',e=>e.stopPropagation());
 ui.addEventListener('click',e=>e.stopPropagation());
 render();ui.showModal();warmLibrary().then(()=>{if(!disposed&&!draft&&!mic.disabled&&!stream&&viewer.paused)render()});
 return true
}

