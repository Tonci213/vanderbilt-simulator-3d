// A reply always resolves to an existing story action. Never send, speak or
// save the raw text. Speech is opt-in and scoped to one turn.
const choices=[
 ['1','satu','pertama','one','first','uno','una','primera','primero'],
 ['2','dua','kedua','two','second','dos','segunda','segundo'],
 ['3','tiga','ketiga','three','third','tres','tercera','tercero'],
 ['4','empat','keempat','four','fourth','cuatro','cuarta','cuarto'],
 ['5','lima','kelima','five','fifth','cinco','quinta','quinto']
];
const plain=text=>String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const fill=new Set(('aku saya bisa ingin mau yang dong boleh ada ya nih tolong bantu sama kamu ini itu untuk dan di ke dari dulu sih aja juga dengan buat lagi pilih pilihan jawab jawaban nomor i am can could want the and a an you please me my at to it let us of in with for de la el que en por con un una quiero mi te yo').split(' '));
const stems={tersesat:'nyasar',kesasar:'nyasar',arah:'jalan',rute:'jalan',maps:'peta',map:'peta',petanya:'peta',gerbangnya:'gerbang',terbalik:'kebalik',lunch:'makan',lapar:'makan',teman:'kenal',nanti:'later',besok:'later',tugasku:'tugas',tugasnya:'tugas',belajar:'tugas',break:'istirahat',rehat:'istirahat',bicarakan:'cerita',bicara:'cerita',ngobrol:'cerita',bercerita:'cerita',jelaskan:'jelas',jelasin:'jelas',explain:'jelas',berkenalan:'kenal',kenalan:'kenal',bertanya:'tanya'};
const terms=t=>new Set(t.split(' ').filter(w=>w.length>=3&&!fill.has(w)).map(w=>Object.hasOwn(stems,w)?stems[w]:w));
export function matchReply(text,options){
 const q=plain(text);
 if(!q)return -1;
 const labels=options.map(b=>plain(b.label));
 const exact=labels.indexOf(q);
 if(exact!==-1)return !options[exact].disabled?exact:-1;
 if(labels.length===2&&['yes','ya','si'].includes(labels[0])&&['no','tidak'].includes(labels[1])){
  const answer=/^(yes|yeah|yep|ya|iya|si)$/.test(q)?0:/^(no|nope|tidak|enggak|nggak|gak)$/.test(q)?1:-1;
  if(answer>=0)return options[answer].disabled?-1:answer
 }
 const number=q.replace(/^(?:(?:saya|aku|mau|ambil|jawab|jawaban|pilih|pilihan|nomor|nomer|opsi|yang|ke|option|answer|number|choice|i|pick|choose|the|elijo|la|opcion|numero|respuesta) )+/,'').replace(/ (dong|aja|saja|ya|please|por favor)$/,'');
 const n=choices.findIndex(group=>group.includes(number));
 if(n!==-1)return options[n]&&!options[n].disabled?n:-1;
 const words=terms(q);
 if(!words.size||/\b(tidak|bukan|nggak|gak|ga|no|not|never|don t)\b/.test(q))return -1;
 const score=labels.map((label,i)=>{
  const bag=terms(label);
  const same=[...words].filter(w=>bag.has(w)).length;
  return {i,rank:same+((q.length>=4&&(' '+label+' ').includes(' '+q+' '))?.5:0)}
 }).sort((a,b)=>b.rank-a.rank);
 const top=score[0];
 return top&&top.rank>0&&top.rank>(score[1]?.rank||0)&&!options[top.i].disabled?top.i:-1
}

const micIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M9 21.5h6"/></svg>';
const sendIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m3 3 18 9-18 9 3-9-3-9ZM6 12h15"/></svg>';
const locales=['en-US','id-ID','es-ES'];
const tags=['EN','ID','ES'];
const localeName=['English','Bahasa Indonesia','Español'];

// Keep the first transcript unless the remaining alternatives all point to
// one selectable action. The player must still confirm the highlighted reply.
function transcript(results,options){
 const rows=Array.from(results||[]);
 const lines=rows.map(row=>row[0]?.transcript?.trim()||'');
 const best=lines.join(' ').trim();
 if(!best||rows.length!==1||matchReply(best,options)>=0||/\b(no|not|never|tidak|bukan|nggak|gak|ga|don t)\b/.test(plain(best)))return best;
 const matches=new Map();
 for(const alt of Array.from(rows[0]).slice(1)){
  const text=alt.transcript?.trim()||'';
  const id=matchReply(text,options);
  if(id>=0&&!matches.has(id))matches.set(id,text)
 }
 return matches.size===1?[...matches.values()][0]:best
}

export function attachReply({root,options,select,lang,tr,hush,live}){
 const api=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 const secure=globalThis.isSecureContext!==false;
 const policy=document.permissionsPolicy||document.featurePolicy;
 const allowed=policy?.allowsFeature?.('microphone')!==false;
 const usable=!!api&&secure&&allowed;
 const binary=options.length===2&&['Yes','Ya','Sí'].includes(options[0].label);
 const label=binary?options.map(x=>x.label).join(' / '):tr('Number or keywords','Nomor atau kata kunci','Número o palabras clave');
 const speak=tr('Speak','Bicara','Hablar'),cancel=tr('Cancel','Batal','Cancelar');
 const submit=tr('Send','Kirim','Enviar');
 const keyboard=tr('Tap the text box to type or use keyboard dictation.','Ketuk kolom untuk mengetik atau gunakan dikte di papan ketik.','Toca el campo para escribir o dictar con el teclado.');
 const unsupported=tr('Speech recognition is unavailable in this browser. Try Chrome.','Browser ini belum mendukung pengenalan suara. Coba Chrome.','Este navegador no admite el reconocimiento de voz. Prueba Chrome.');
 const restricted=tr('Microphone access is restricted here. Open the game directly in a secure browser tab.','Akses mikrofon dibatasi di sini. Buka langsung situs game di tab HTTPS.','Acceso al micrófono restringido. Abre el juego en una pestaña HTTPS.');
 const permission=tr('Allow microphone access in your browser’s site settings and device privacy settings, then try again.','Mikrofon diblokir. Izinkan mikrofon di setelan situs browser dan privasi perangkat, lalu coba lagi.','Permite el micrófono en los ajustes del sitio y de privacidad del dispositivo y vuelve a intentarlo.');
 const noDevice=tr('Check your microphone connection and selected audio input.','Periksa koneksi dan pilihan mikrofon di pengaturan suara.','Revisa la conexión del micrófono y la entrada de audio.');
 const network=tr('Speech service unreachable. Check your connection and try again.','Layanan suara tidak terhubung. Periksa internet dan coba lagi.','Servicio de voz sin conexión. Revisa internet y vuelve a intentarlo.');
 const chooseLanguage=tr('Speech language','Bahasa untuk bicara','Idioma de voz');
 const wrongLanguage=tr('Language unavailable. Choose a different language beside the microphone.','Bahasa belum tersedia. Ganti bahasa di samping mikrofon.','Idioma no disponible. Elige otro junto al micrófono.');
 const starting=tr('Starting microphone… Allow access if asked.','Menyiapkan mikrofon… Pilih Izinkan jika diminta.','Iniciando micrófono… Permite el acceso si se solicita.');
 const failed=tr('No speech detected. Try again and say a number.','Suara belum terdengar. Coba lagi dan sebut nomor pilihan.','No se detectó voz. Vuelve a intentarlo y di un número.');
 const timeout=tr('Microphone did not start. Check site permissions and try again.','Mikrofon belum aktif. Periksa izin situs dan coba lagi.','El micrófono no se inició. Revisa los permisos del sitio e inténtalo de nuevo.');
 const processing=tr('Checking your reply…','Memeriksa jawaban…','Revisando tu respuesta…');
 const example=options.findIndex(x=>!x.disabled);
 const tip=binary?tr('Say yes or no. Check your reply before sending. Your browser may process audio online.','Ucapkan ya atau tidak. Periksa jawaban sebelum mengirim. Browser bisa memproses suara secara online.','Di sí o no. Revisa la respuesta antes de enviarla. El navegador puede procesar el audio en línea.'):tr('Tap Speak, say a number and pause. Check the reply before sending. Your browser may process audio online.','Tekan Bicara, sebut nomor, lalu diam sejenak. Cek jawaban sebelum mengirim. Browser bisa memproses suara secara online.','Pulsa Hablar, di un número y haz una pausa. Revisa antes de enviar. El navegador puede procesar audio en línea.');
 const picker='<select aria-label="'+chooseLanguage+'" title="'+chooseLanguage+'">'+locales.map((code,i)=>'<option value="'+code+'" lang="'+code+'" aria-label="'+localeName[i]+'"'+(i===lang()?' selected':'')+'>'+tags[i]+'</option>').join('')+'</select>';
 const explain=usable?tip:(!secure||!allowed?restricted:unsupported)+' '+keyboard;
 root.innerHTML='<div class="answerBar"><input type="text" aria-label="'+label+'" placeholder="'+label+'" autocomplete="off" enterkeyhint="send" spellcheck="false" maxlength="180" aria-describedby="answerHint">'+
  (usable?picker:'')+'<button class="answerMic" type="button" aria-pressed="false" aria-describedby="answerNotice" '+(usable?'':'disabled')+'>'+micIcon+'<span>'+speak+'</span></button>'+
  '<button type="submit" aria-label="'+submit+'" title="'+submit+'" disabled>'+sendIcon+'<span>'+submit+'</span></button></div>'+
  '<div id="answerHint" role="status" aria-atomic="true"></div><div id="answerNotice">'+explain+'</div>';
 const el=q=>root.querySelector(q);
 const field=el('input'),send=el('[type=submit]'),mic=el('.answerMic'),hint=el('#answerHint'),notice=el('#answerNotice'),language=el('select');
 const sheet=root.closest('.subtitles'),buttons=sheet.querySelectorAll('[data-say]');
 const modal=root.closest('dialog');
 let index=-1,rec=null,timer,disposed=false,draft='';
 const active=()=>!disposed&&root.isConnected&&modal.open&&live();
 const scroll=()=>{sheet.scrollTop=sheet.scrollHeight};
 // Expose the reply controls on short screens as soon as the choices appear.
 scroll();
 function stop(){
  clearTimeout(timer);
  if(!rec)return;
  const prior=rec;rec=null;
  prior.onresult=prior.onend=prior.onerror=prior.onnomatch=prior.onstart=prior.onaudiostart=prior.onaudioend=null;
  try{prior.abort()}catch{}
  mic.classList.remove('hearing');el('.answerMic span').textContent=speak;
  mic.setAttribute('aria-pressed','false');
  field.readOnly=false;language.disabled=false;
  field.value=draft;draft=''
 }
 function update(alert=''){
  index=matchReply(field.value,options);
  buttons.forEach((b,i)=>b.classList.toggle('predicted',index===i));
  send.disabled=index<0||!!rec;
  hint.textContent=alert||(index>=0?
   tr('Send','Kirim','Enviar')+' '+(index+1)+' · '+options[index].label:
   field.value.trim()?tr('Try the number beside your reply.','Coba nomor di sebelah jawabanmu.','Prueba el número junto a tu respuesta.'):'');
  notice.hidden=!!hint.textContent;
  if(alert||field.value)scroll()
 }
 function start(){
  if(!active()||rec||!usable)return;
  hush();draft=field.value||'';
  try{
   const speech=rec=new api();
   const locale=locales.includes(language.value)?language.value:locales[lang()];
   speech.lang=locale;
   speech.continuous=false;speech.interimResults=true;speech.maxAlternatives=3;
   let partial='',started=false;
   const finish=(text,problem='')=>{
    if(speech!==rec)return;
    stop();
    if(!active())return;
    if(text)field.value=text.trim().slice(0,180);
    update(problem)
   };
   const arm=(duration,cb)=>{clearTimeout(timer);timer=setTimeout(cb,duration)};
   const done=()=>finish(partial,partial?'':failed);
   const listening=()=>{
    if(speech!==rec||started)return;
    started=true;
    const exampleIndex={'en-US':3,'id-ID':1,'es-ES':5}[locale];
    const word=choices[example]?.[exampleIndex]||String(example+1);
    mic.classList.add('hearing');
    update(tr('Listening… Try “'+word+'”.','Mendengarkan… Coba ucapkan “'+word+'”.','Escuchando… Prueba «'+word+'».'));
    arm(20000,done)
   };
   const reportsAudio='onaudiostart' in speech;
   speech.onstart=()=>{if(!reportsAudio)listening()};
   speech.onaudiostart=listening;
   speech.onaudioend=()=>{
    if(speech!==rec)return;
    mic.classList.remove('hearing');update(processing);arm(5500,done)
   };
   speech.onresult=e=>{
    if(speech!==rec||!active())return;
    const rows=Array.from(e.results||[]);
    if(!rows.length)return;
    if(rows.some(r=>r.isFinal===false)){
     partial=rows.map(r=>r[0]?.transcript||'').join(' ').trim().slice(0,180);
     field.value=partial;update(tr('Listening…','Mendengarkan…','Escuchando…'));
     return
    }
    const text=transcript(rows,options)||partial;
    finish(text,text?'':failed)
   };
   speech.onnomatch=done;
   speech.onerror=e=>{
    const problem={'not-allowed':permission,'service-not-allowed':restricted,'audio-capture':noDevice,'language-not-supported':wrongLanguage,'network':network,'no-speech':failed,'aborted':failed}[e.error]||unsupported;
    finish('',problem+' '+keyboard)
   };
   speech.onend=done;
   arm(45000,()=>finish('',timeout));
   field.value='';field.readOnly=true;language.disabled=true;
   mic.setAttribute('aria-pressed','true');el('.answerMic span').textContent=cancel;
   update(starting);mic.focus({preventScroll:true});speech.start()
  }catch(e){stop();update((['NotAllowedError','SecurityError'].includes(e?.name)?permission:timeout)+' '+keyboard)}
 }
 function visibility(){if(document.hidden&&rec){stop();update()}}
 function cleanup(){
  if(disposed)return;
  disposed=true;stop();field.value='';hint.textContent='';
  observer.disconnect();modal.removeEventListener('close',cleanup);
  document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',cleanup)
 }
 const observer=new MutationObserver(()=>{if(!active())cleanup()});
 observer.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 modal.addEventListener('close',cleanup);window.addEventListener('pagehide',cleanup);
 document.addEventListener('visibilitychange',visibility);
 field.oninput=()=>{if(!rec)update()};
 field.onfocus=scroll;
 mic.onclick=()=>{if(rec){stop();update();return}start()};
 root.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape'&&rec){e.preventDefault();stop();update()}
 };
 root.onsubmit=e=>{
  e.preventDefault();if(!active()||rec||index<0||index!==matchReply(field.value,options))return;
  select(index)
 };
 return cleanup
}
