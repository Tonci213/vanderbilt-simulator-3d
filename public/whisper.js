// The ticket stays in peers.js. The chat and draft live only in this session.
export function createWhisper({tr,notice,send,getName}){
 let chat=null, dock=null, peers=[], ui={}, key='', busy=false, unread=false, session=0, feedback='';
 const blocked=new Set();
 const name=sid=>getName(sid)||tr('Guest','Tamu','Visitante');
 const visible=()=>dock?.isConnected&&!dock.closest('dialog:not([open])')&&!document.hidden;
 function el(parent,tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!=null)node.textContent=text;
  parent.append(node);return node
 }
 function action(row,op,label,style='neutral'){
  const b=el(row,'button',style,label);b.type='button';b.dataset.chatAction=op;
  b.onclick=()=>perform(op);return b
 }
 const incoming=()=>tr('Chat invitation','Undangan mengobrol','Invitación al chat');
 const ended=()=>tr('Chat ended.','Obrolan berakhir.','Chat finalizado.');
 function update(state){
  if(busy)return; // A pending request returns a newer snapshot than the heartbeat.
  const old=chat;
  chat=state&&!blocked.has(state.peer)?state:null;
  const changed=old?.peer!==chat?.peer||old?.status!==chat?.status;
  if(changed){unread=false;feedback=''}
  if(old&&!chat)feedback=old.status==='active'?ended():tr('Invitation closed.','Undangan berakhir.','Invitación cerrada.');
  const msg=chat?.messages?.at(-1);
  if(!visible()&&chat){
   const alert=changed&&chat.status==='incoming'?incoming():
    msg&&!msg.mine&&(changed||msg.id!==old?.messages?.at(-1)?.id)?tr('New private message','Pesan pribadi baru','Nuevo mensaje privado'):
    changed&&chat.status==='active'?tr('Chat started','Obrolan dimulai','Chat iniciado'):'';
   if(alert){if(!unread)notice(alert+' · Online');unread=true}
  }
  paint()
 }
 function errorMessage(e){
  if(e?.status===429||e?.error==='cooldown')return tr('Please wait before trying again.','Tunggu sebentar lalu coba lagi.','Espera un momento e inténtalo de nuevo.');
  if(e?.status===400||e?.error==='invalid')return tr('Use 1–160 characters.','Gunakan 1–160 karakter.','Escribe entre 1 y 160 caracteres.');
  if(e?.status>=400&&e.status<500)return tr('Chat unavailable. Check that you’re both nearby.','Obrolan tidak tersedia. Pastikan kalian berdekatan.','Chat no disponible. Comprueba que ambos estén cerca.');
  return tr('Connection lost. Check the chat before retrying.','Koneksi terputus. Periksa obrolan sebelum mencoba lagi.','Se perdió la conexión. Revisa el chat antes de reintentar.')
 }
 async function perform(op){
  if(busy||!visible())return;
  const peer=chat?.peer||ui.pick?.value, field=ui.field, text=field?.value.trim();
  if(!peer||blocked.has(peer))return;
  if(op==='send'&&(!chat?.near||!text||[...text].length>160))return;
  if(op==='accept'&&!chat?.near)return;
  const v=session;
  busy=true;feedback='';controls();
  try{
   const result=await send(op==='send'?{op,peer,text}:{op,peer});
   if(v!==session)return;
   if(result?.error)throw result;
   if(op==='block')blocked.add(peer);
   if(op==='send'&&field?.value.trim()===text)field.value='';
   busy=false;update(result.chat);
   if(op==='block')feedback=tr('Player blocked for this session.','Pemain diblokir selama sesi ini.','Jugador bloqueado durante esta sesión.');
   if(op==='accept'&&visible())ui.field?.focus({preventScroll:true})
  }catch(e){if(v===session)feedback=errorMessage(e)}
  finally{if(v===session){busy=false;paint()}}
 }
 function compose(){
  ui.log=el(dock,'div','wh-log');ui.log.setAttribute('role','log');
  ui.log.setAttribute('aria-label',tr('Messages','Pesan','Mensajes'));ui.log.tabIndex=0;
  const form=el(dock,'form','wh-row');
  const field=ui.field=el(form,'input');field.type='text';field.dir='auto';field.autocomplete='off';
  field.placeholder=tr('Message','Tulis pesan','Escribe un mensaje');
  field.setAttribute('aria-label',field.placeholder);field.maxLength=320;
  field.oninput=event=>{
   if(event.isComposing)return;
   if([...field.value].length>160)field.value=[...field.value].slice(0,160).join('');
   controls()
  };
  field.oncompositionend=field.oninput;
  ui.send=el(form,'button','primary',tr('Send','Kirim','Enviar'));ui.send.type='submit';ui.send.dataset.chatAction='send';
  form.onsubmit=e=>{e.preventDefault();perform('send')};
  ui.count=el(dock,'small','wh-count')
 }
 function build(){
  dock.replaceChildren();ui={};
  dock.dataset.chatStatus=chat?.status||'idle';
  const title=el(dock,'div','wh-title',tr('Private chat','Obrolan pribadi','Chat privado'));
  if(chat)ui.name=el(title,'bdi');
  ui.hint=el(dock,'div','wh-hint');
  if(chat?.status==='active')compose();
  const row=el(dock,'div','wh-row');
  if(!chat){
   ui.pick=el(row,'select');ui.pick.setAttribute('aria-label',tr('Nearby player','Pemain terdekat','Jugador cercano'));
   ui.invite=action(row,'invite',tr('Invite','Undang','Invitar'),'primary')
  }else{
   if(chat.status==='incoming'){
    ui.accept=action(row,'accept',tr('Accept','Terima','Aceptar'),'primary');
    action(row,'decline',tr('Decline','Tolak','Rechazar'))
   }else action(row,'end',chat.status==='active'?tr('End chat','Akhiri obrolan','Finalizar chat'):tr('Cancel invite','Batalkan undangan','Cancelar invitación'));
   action(row,'block',tr('Block','Blokir','Bloquear'),'neutral wh-block')
  }
  ui.status=el(dock,'div','wh-note');ui.status.setAttribute('role','status');
  el(dock,'small','wh-safe',tr('This session only. Keep personal details private.','Hanya untuk sesi ini. Jangan bagikan data pribadi.','Solo esta sesión. No compartas información personal.'))
 }
 function controls(){
  if(!ui.status)return;
  for(const b of dock.querySelectorAll('button,select'))b.disabled=busy;
  if(ui.accept)ui.accept.disabled=busy||!chat.near;
  if(ui.field){
   const n=[...ui.field.value].length;
   ui.count.textContent=n+' / 160';
   ui.field.disabled=!chat.near;
   ui.send.disabled=busy||!chat.near||!ui.field.value.trim()||n>160
  }
  ui.status.textContent=feedback
 }
 function paint(){
  if(!visible())return;
  unread=false;
  const next=JSON.stringify([chat?.status,chat?.peer,tr('en','id','es')]);
  if(next!==key){key=next;build()}
  if(!chat){
   const list=peers.filter(p=>!blocked.has(p.sid));
   ui.pick.parentElement.hidden=!list.length;
   ui.hint.textContent=list.length?tr('Choose a player within 8 m. Both players must agree.','Pilih pemain dalam jarak 8 m. Kalian berdua harus setuju.','Elige a alguien a menos de 8 m. Ambos deben aceptar.'):tr('Move within 8 m of another player to invite them.','Dekati pemain lain hingga jarak 8 m untuk mengundang.','Acércate a menos de 8 m de otro jugador para invitarlo.');
   const stamp=JSON.stringify(list.map(p=>[p.sid,name(p.sid)]));
   if(ui.stamp!==stamp){
    const previous=ui.pick.value;ui.stamp=stamp;ui.pick.replaceChildren();
    for(const p of list)el(ui.pick,'option','',name(p.sid)).value=p.sid;
    if(list.some(p=>p.sid===previous))ui.pick.value=previous
   }
  }else{
   ui.name.textContent=name(chat.peer);
   ui.hint.textContent=!chat.near?tr('Move back within 8 m to continue.','Kembali ke jarak 8 m untuk melanjutkan.','Vuelve a estar a menos de 8 m para continuar.'):
    chat.status==='incoming'?tr('Wants to chat with you.','Ingin mengobrol denganmu.','Quiere chatear contigo.'):
    chat.status==='outgoing'?tr('Waiting for a reply…','Menunggu persetujuan…','Esperando respuesta…'):
    tr('Last 12 messages · Ends after 90 s of inactivity.','12 pesan terakhir · Berakhir jika tidak aktif 90 detik.','Últimos 12 mensajes · Se cierra tras 90 s sin actividad.');
   if(ui.log){
    const messages=chat.messages||[], log=ui.log;
    const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<22;
    const ids=new Set(messages.map(m=>String(m.id)));
    for(const n of [...log.children])if(!ids.has(n.dataset.id))n.remove();
    for(const m of messages){
     if([...log.children].some(n=>n.dataset.id===String(m.id)))continue;
     const bubble=el(log,'div',m.mine?'wh-mine':'wh-theirs');bubble.dataset.id=String(m.id);
     el(bubble,'bdi','wh-author',m.mine?tr('You','Kamu','Tú'):name(chat.peer));
     el(bubble,'bdi','',m.text)
    }
    if(bottom||messages.at(-1)?.mine&&ui.last!==messages.at(-1)?.id)log.scrollTop=log.scrollHeight;
    ui.last=messages.at(-1)?.id
   }
  }
  controls()
 }
 function render(container,nearby=[]){
  if(container!==dock){dock=container;key='';ui={}}
  peers=nearby;paint()
 }
 function reset(){
  session++;blocked.clear();peers=[];chat=null;busy=unread=false;feedback=key='';
  dock?.replaceChildren();ui={};paint()
 }
 return {update,render,reset,badge:()=>unread?'💬':''}
}
