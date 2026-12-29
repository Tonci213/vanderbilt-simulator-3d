// Illustrated prop only. No device NFC, account, credential, number or network request.
// Vanderbilt describes the original at www.vanderbilt.edu/families/student-life/commodore-card/.
import {portrait} from './closet.js';
import {skinColors,outfitColors,majors,normalizeLook,outfitFor} from './looks.js';
import {icon} from './icons.js';

const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const waves='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.55" stroke-linecap="round"><path d="M7 12a8 8 0 0 1 0 8M12 9a13 13 0 0 1 0 14M17 6a18 18 0 0 1 0 20M22 3a23 23 0 0 1 0 26"/></svg>';
// Fine line drawing of the Kirkland tower. The graphic is decorative and
// intentionally separate from any official student card design.
const tower='<svg class="vpTower" viewBox="0 0 150 182" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1">'+
 '<path d="M75 0v12M70 15l5-5 5 5 14 39H56zM74 15L66 54m10-39 8 39M54 55h42v5H54zM57 60v53h36V60M54 114h42v5H54zM57 119v61m36-61v61M56 93h38M56 87h38M6 146l16-22 35 3m36 0 37-3 14 22M8 146h48m38 0h49M13 146v34m124-34v34M56 133h38M63 179v-21q12-25 24 0v21M68 179v-20q7-14 14 0v20"/>'+
 '<circle cx="75" cy="74" r="9"/><path d="M75 67v7l5 3"/>'+
 [61,69,77,85].map(x=>'<path d="M'+x+' 108v-8q2.5-7 5 0v8z"/>').join('')+
 [18,31,44,99,112,125].map(x=>'<path d="M'+x+' 173v-16q3.5-9 7 0v16z"/>').join('')+'</svg>';

function photograph(p){
 const shirt=outfitColors[p.outfit];
 return '<svg class="vpPortrait" viewBox="-3 -3 54 65" aria-hidden="true">'+
 '<path fill="'+shirt+'" d="M-3 64L0 53Q1 47 16 43H32Q47 47 48 53L51 64Z"/>'+
 '<path fill="'+skinColors[p.skin]+'" d="M18 37V44Q24 57 30 44V37Z"/>'+
 '<path stroke="#ffefca" stroke-width="1.4" d="M16 44Q24 60 32 44" fill="none"/>'+
 '<path opacity=".25" d="M4 62L8 50L10 62ZM38 62L40 50L44 62Z"/>'+portrait(p)+'</svg>'
}
export function createPass({s,show,close,tr=(en,id)=>id,fx,edit}){
 let session;
 function card(){
  const p=normalizeLook(s.avatar);p.outfit=outfitFor(p,s.climate?.season).color;
  const name=p.name||tr('You','Kamu','Tú'),field=tr(...majors[p.major]);
  return '<span class="vpCard"><span class="vpPlastic">'+tower+
   '<span class="vpTop"><span class="vpUniversity">Vanderbilt</span>'+waves+'</span>'+
   '<span class="vpBody">'+photograph(p)+'<span class="vpBio">'+
   '<small>'+tr('Student','Mahasiswa','Estudiante')+'</small>'+
   '<b class="'+(name.length>13?'vpSmall':'')+'">'+safe(name)+'</b>'+
   '<span>'+safe(field)+'</span></span></span>'+
   '<span class="vpRail"><b>Commodore Card</b><strong>'+tr('GAME ONLY','KHUSUS GIM','SOLO JUEGO')+'</strong></span>'+
   '</span></span>'
 }
 function open(after){
  session?.();
  show('<section class="vpWallet"><div class="eyebrow">Campus Explorer</div><h3>'+tr('My campus card','Kartu mahasiswa','Mi tarjeta universitaria')+'</h3>'+
    card()+
    '<p>'+tr('Walk toward a door and your avatar will tap automatically. On VandyRide, tap the card yourself.','Berjalanlah ke arah pintu. Avatar akan memindai kartu secara otomatis. Saat naik VandyRide, ketuk kartumu sendiri.','Camina hacia la puerta y tu avatar pasará la tarjeta automáticamente. En VandyRide, toca la tarjeta tú mismo.')+'</p>'+
    '<div class="vpKey">'+['yellow','green','blue','red'].map((c,i)=>'<span data-tone="'+c+'">'+[tr('Ready','Siap dipindai','Listo'),tr('Granted','Akses diterima','Permitido'),tr('Restricted area','Di luar izin akses','Área restringida'),tr('Card rejected','Kartu ditolak','Tarjeta rechazada')][i]+'</span>').join('')+'</div>'+
    '<label class="vpRetry">'+tr('Try at the next door','Simulasi pintu berikutnya','Simular en la próxima puerta')+
    '<select id="vpTest"><option value="green">'+tr('Normal access','Akses biasa','Acceso normal')+'</option><option value="blue" '+(s.tryRestricted?'selected':'')+'>'+tr('Restricted area','Area terbatas','Área restringida')+'</option><option value="red" '+(s.tryDenied?'selected':'')+'>'+tr('Rejected card','Kartu ditolak','Tarjeta rechazada')+'</option></select></label>'+
    '<div class="vpControls">'+(edit?'<button type="button" id="vpEdit" class="neutral">'+tr('Edit avatar','Ubah avatar','Editar avatar')+'</button>':'')+
    '<button type="button" id="vpContinue" class="primary">'+icon('check')+tr('Continue','Lanjut','Continuar')+'</button></div>'+
    '<small class="vpFoot">'+tr('Game card only. Your card and major stay private.','Kartu khusus gim. Kartu dan jurusanmu tetap pribadi.','Solo para el juego. Tu tarjeta y carrera son privadas.')+'</small></section>','passDialog');
  document.getElementById('vpTest').onchange=e=>{s.tryDenied=e.target.value==='red';s.tryRestricted=e.target.value==='blue'};
  const next=document.getElementById('vpContinue');
  next.onclick=()=>{close();if(typeof after==='function')after()};
  const change=document.getElementById('vpEdit');
  if(change)change.onclick=()=>{close();edit(after)};
  next.focus({preventScroll:true})
 }
 function tap({kind='door',label,onSuccess,onCancel,onLight}){
  session?.();
  const bus=kind==='bus',ready=tr('Tap card','Tap kartu','Tocar tarjeta');
  const accepted=bus?tr('Welcome aboard!','Selamat naik!','¡Te damos la bienvenida!'):tr('Door unlocked','Pintu terbuka','Puerta abierta');
  const title=bus?tr('Board VandyRide','Naik VandyRide','Subir a VandyRide'):tr('Enter building','Masuk gedung','Entrar al edificio');
  const cancel=tr('Cancel','Batal','Cancelar');
  const status={
   yellow:tr('Ready · Tap your card or the black reader.','Siap · Ketuk kartu atau pemindai hitam.','Listo · Toca la tarjeta o el lector negro.'),
   green:tr('Access granted','Akses diterima','Acceso permitido'),
   red:tr('Access denied · No card detected. Tap your game card to try again.','Akses ditolak · Kartu tidak terdeteksi. Ketuk kartu gim untuk mencoba lagi.','Acceso denegado · No se detectó una tarjeta. Toca tu tarjeta para volver a intentarlo.')
  };
  const retry=tr('Retry with card','Coba lagi dengan kartu','Reintentar con tarjeta');
  show('<section class="vpGate"><div class="eyebrow">'+title+'</div><h3>'+safe(label||'Vanderbilt')+'</h3>'+
   '<button type="button" id="vpTap" aria-label="'+ready+'">'+
    '<span class="vpTray"><span class="vpReader" aria-hidden="true"><span class="vpLed"></span><span class="vpTouch">'+waves+icon('check')+'</span></span>'+card()+'</span>'+
    '<span class="vpCall" role="status" aria-live="polite"><span>'+ready+'</span><kbd>E</kbd></span>'+
   '</button><div class="vpStatus" aria-live="polite"></div><div class="vpSub">'+
   '<button type="button" id="vpWithout">'+tr('Try without a card','Coba tanpa kartu','Probar sin tarjeta')+'</button>'+
   '<button type="button" id="vpCancel">'+cancel+'</button></div></section>','passDialog tapDialog');
  const root=document.querySelector('.vpGate'),dialog=root.closest('dialog'),button=root.querySelector('#vpTap'),back=root.querySelector('#vpCancel');
  const without=root.querySelector('#vpWithout'),feedback=root.querySelector('.vpStatus');
  function light(color){
   root.dataset.lamp=color;feedback.textContent=status[color];
   onLight?.(color)
  }
  light('yellow');
  const controller=new AbortController(),{signal}=controller;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const visible=()=>root.isConnected&&dialog.open&&!signal.aborted;
  const watch=new MutationObserver(()=>{if(!visible())end(false,false)});
  watch.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  let busy=false,tapAt,doneAt;
  function end(ok,closeOwn=true){
   if(signal.aborted)return;
   const valid=visible();
   watch.disconnect();controller.abort();clearTimeout(tapAt);clearTimeout(doneAt);
   if(session===abandon)session=null;
   if(closeOwn&&valid)close();
   if(ok&&valid)onSuccess?.();
   else {onLight?.('yellow');onCancel?.()}
  }
  function abandon(){end(false,false)}
  session=abandon;
  function scan(){
   if(busy||!visible())return;
   busy=true;without.disabled=true;
   if(root.dataset.lamp==='red')light('yellow');
   button.setAttribute('aria-disabled','true');
   const reader=root.querySelector('.vpReader').getBoundingClientRect();
   const pass=root.querySelector('.vpCard').getBoundingClientRect();
   button.style.setProperty('--vp-dx',((reader.left+reader.right-pass.left-pass.right)*.5)+'px');
   button.style.setProperty('--vp-dy',((reader.top+reader.bottom-pass.top-pass.bottom)*.5)+'px');
   button.classList.add('vpTapping');
   tapAt=setTimeout(()=>{
    if(!visible())return;
    light('green');
    button.classList.add('vpAccepted');button.setAttribute('aria-label',accepted);
    root.querySelector('.vpCall span').textContent=accepted;
    fx?.('tap');
   },reduced?0:340);
   doneAt=setTimeout(()=>end(true),reduced?920:1520)
  }
  without.addEventListener('click',()=>{
   if(busy||!visible())return;
   light('red');fx?.('denied');without.disabled=true;
   root.querySelector('.vpCall span').textContent=retry;
   button.setAttribute('aria-label',retry);
   button.focus({preventScroll:true})
  },{signal});
  button.addEventListener('click',scan,{signal});
  back.addEventListener('click',()=>end(false),{signal});
  window.addEventListener('keydown',event=>{
   if(!visible()||event.ctrlKey||event.altKey||event.metaKey)return;
   if(event.code==='KeyE'||(event.key==='Enter'&&event.target!==back&&event.target!==without&&event.target!==dialog.querySelector('.close'))){
    event.preventDefault();event.stopPropagation();
    if(!event.repeat)scan()
   }
  },{signal,capture:true});
  button.focus({preventScroll:true})
 }
 return {open,tap,card}
}
