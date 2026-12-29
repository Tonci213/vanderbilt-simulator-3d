// Active sessions only. Public nicknames are optional. Never transmit a
// private avatar profile or attach names to the simulated campus crowd.
import {displayName} from './looks.js';
import {icon} from './icons.js';
const $=id=>document.getElementById(id);
export function createPeers({s,show,tr,notice,active,now,edit}){
 const online=$('online'),wave=$('wave'),tags=$('peerTags');
 let retryAt=0;
 let ticket='',mine='',enabled=false,busy=false,last=0,lastSeen=0,failed=0,generation=0,wanted=false,cooldown=0;
 const nearby=new Map();
 let roster=[],myID='',lastList='',snapshot='';
 const guest=()=>tr('Guest','Tamu','Visitante');
 const nickname=p=>displayName(p.nickname)||guest();
 const myName=()=>displayName(s.avatar?.publicName);
 const shownName=()=>myName()||guest();
 const space=()=>s.room?s.room.id+(s.room.level?'/'+s.room.level:''):'campus';
 const quiet=()=>s.room?.id==='wellness'||!!s.room?.dormKey;
 const available=()=>active()&&!quiet()&&!document.hidden&&!s.meeting&&!s.drone&&!s.liftRide;
 const send=(body,keepalive=false)=>fetch('/api/presence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',referrerPolicy:'no-referrer',cache:'no-store',keepalive,signal:AbortSignal.timeout(6500)});
 const distance=p=>Math.hypot(p.x-s.x,p.z-s.z);
 const discard=()=>{nearby.clear();tags.replaceChildren();wave.hidden=true};
 const release=t=>{if(t)send({op:'leave',ticket:t},true).catch(()=>{})};
 function pause(){
  generation++;release(ticket);ticket=mine=myID='';roster=[];busy=false;wanted=false;discard();last=lastSeen=0
 }
 function leave(){
  if(!enabled&&!busy&&!ticket)return;
  enabled=false;failed=0;pause();refresh()
 }
 function refresh(){
  const ok=!!ticket&&available()&&Date.now()-lastSeen<8500;
  const state=Date.now()<retryAt?tr('Offline','Luring','Sin conexión'):!available()?tr('Hidden','Tersembunyi','Oculto'):ok?'Online':tr('Connecting…','Menghubungkan…','Conectando…');
  const label=ok?'Online · '+mine+' · '+roster.length:state;
  online.title=label+' (O)';online.setAttribute('aria-label',label+' · '+tr('Player list','Daftar pemain','Lista de jugadores')+' (O)');
  online.setAttribute('data-connected',String(ok));
  online.querySelector('span').textContent=label;
  const mini=online.querySelector('b');
  if(mini&&mini!==online)mini.textContent=ok?String(roster.length):'–';
  const board=$('visitors24');
  if(!board?.isConnected)return;
  const list=ok?roster:[];
  const stamp=JSON.stringify([state,mine,list,Array.from(nearby.keys()),shownName()]);
  if(stamp===lastList)return;
  lastList=stamp;
  $('count24').textContent=ok?String(list.length):'–';
  $('onlineState24').textContent=ok?tr('Online now','Sedang online','En línea ahora'):state;
  const other=list.filter(p=>p.sid!==myID);
  other.sort((a,b)=>Number(nearby.has(b.sid))-Number(nearby.has(a.sid))||nickname(a).localeCompare(nickname(b)));
  const row=(name,badge,me)=>'<li'+(me?' class="self24"':'')+'><i aria-hidden="true">'+(name===guest()?'•':Array.from(name)[0].toUpperCase())+'</i><strong dir="auto">'+name+'</strong><small>'+badge+'</small></li>';
  const content=ok?row(mine,tr('You','Kamu','Tú'),true)+other.map(p=>row(nickname(p),nearby.has(p.sid)?tr('Nearby','Di dekatmu','Cerca'):'Online',false)).join(''):'';
  board.innerHTML=content;
  $('alone24').hidden=ok&&other.length>0;
  $('alone24').textContent=ok?tr('You’re the only player online right now.','Saat ini hanya kamu yang online.','Ahora solo tú estás en línea.'):!available()?tr('Your presence is paused in this space.','Kamu tersembunyi selama berada di ruang ini.','Tu presencia está en pausa en este espacio.'):Date.now()<retryAt?tr('Trying to reconnect…','Mencoba terhubung kembali…','Intentando reconectar…'):state
 }
 function changed(){
  if(enabled&&snapshot!==myName())pause();
  discard();wanted=false;last=0;
  if(quiet()&&enabled){pause();notice(tr('Hidden in this space','Kamu tersembunyi di ruang ini','Aquí estás oculto'))}
  refresh()
 }
 function sync(list){
  for(const [id,p] of nearby)if(!list.some(x=>x.sid===id)){p.el.remove();nearby.delete(id)}
  for(const a of list){
   let p=nearby.get(a.sid);
   if(!p){
    let slot=0;while([...nearby.values()].some(v=>v.slot===slot))slot++;
    const el=document.createElement('span');el.hidden=true;tags.append(el);
    p={el,slot,online:true,x:a.x,z:a.z,name:nickname(a),variant:11+slot,speed:0};nearby.set(a.sid,p);
   }
   // Spread out simultaneous arrivals at exactly the same spawn.
   let {x,z}=a;
   if(distance(a)<.68){
    const side=(p.slot%2?-1:1)*(1.05+.15*p.slot);
    const nx=x+side*Math.cos(s.yaw),nz=z+side*Math.sin(s.yaw);
    if(!s.room||s.room.clear(nx,nz,.3)){x=nx;z=nz}
   }
   Object.assign(p,{name:nickname(a),tx:x,tz:z,yaw:a.yaw,waving:a.wave,belowBridge:a.below});
   p.el.textContent=(a.wave?tr('Hi! ','Hai! ','¡Hola! '):'')+p.name;
   p.el.classList.toggle('hello',a.wave)
  }
 }
 async function ping(){
  if(!enabled||busy||Date.now()<retryAt)return;
  if(!available()){if(ticket)pause();refresh();return}
  const stamp=Date.now();
  if(stamp-last<(wanted?720:1650))return;
  const v=generation,here=space(),first=!ticket;
  busy=true;last=stamp;snapshot=myName();
  try{
   const result=await send({nickname:snapshot,op:first?'join':'move',ticket:ticket||undefined,space:here,x:Math.round(s.x*2)/2,z:Math.round(s.z*2)/2,yaw:Math.round(Math.atan2(Math.sin(s.yaw),Math.cos(s.yaw))*8)/8,below:!!s.belowBridge,wave:wanted});
   if(!result.ok){if(result.status===409&&!first&&v===generation){pause();return}throw Error('unavailable')}
   const body=await result.json();
   if(v!==generation||!available()){release(body.ticket);if(v===generation)pause();return}
   ticket=body.ticket;myID=body.sid;roster=body.roster||[];mine=nickname(roster.find(p=>p.sid===myID)||{});lastSeen=Date.now();failed=0;
   if(here!==space()){last=0;return}

   if(body.wave&&wanted){s.waveUntil=now()+2.8;cooldown=Date.now()+5500;wanted=false;notice(tr('You waved!','Kamu melambaikan tangan!','¡Saludaste!'))}
   sync(body.peers)
  }catch{
   if(v!==generation)return;
   if(first||++failed>=3){
    pause();retryAt=Date.now()+16000;failed=0;refresh()
   }
  }finally{if(v===generation){busy=false;refresh()}}
 }
 function begin(){if(enabled)return;enabled=true;refresh();return ping()}
 setInterval(()=>{if(!enabled&&active())return begin();return ping()},350);
 addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled){pause();refresh()}else if(enabled)ping()});
 function cast(local,t){
  if(!enabled)return local;
  if(!available()){if(ticket||busy)pause();return local}
  if(Date.now()-lastSeen>8500){if(nearby.size)discard();return local}
  const result=local.slice();
  for(const p of nearby.values()){
   const dt=Math.min(.4,Math.max(0,t-(p.frame??t))),d=Math.hypot(p.tx-p.x,p.tz-p.z);
   const w=d>8?1:1-Math.exp(-dt*3.4);
   p.frame=t;p.speed=d<.13?0:Math.min(4,d*3);
   const x=p.x+(p.tx-p.x)*w,z=p.z+(p.tz-p.z)*w;
   if(s.room&&!s.room.clear(x,z,.15)){p.x=p.tx;p.z=p.tz}
   else{p.x=x;p.z=z}
   result.push(p)
  }
  return result
 }
 function paint(engine){
  if(!enabled)return;
  let can=0;
  for(const p of nearby.values()){
   const d=distance(p),pt=engine.project(p.x,2.21,p.z);
   p.el.hidden=!pt||d>25||pt.y<0||pt.x<0||pt.x>innerWidth||s.meeting;
   if(!p.el.hidden){p.el.style.left=pt.x+'px';p.el.style.top=pt.y+'px'}
   if(d<=8&&!!s.belowBridge===p.belowBridge)can++
  }
  wave.hidden=!can||!available();wave.disabled=!!wanted||Date.now()<cooldown;
  if(can)wave.textContent=wave.disabled?'👋  ✓':'👋  '+tr('Say hi','Sapa','Saluda')
 }
 wave.onclick=()=>{if(available()&&enabled&&!wave.disabled){wanted=true;ping()}};
 function panel(){
  show('<section class="online24"><div class="eyebrow">'+icon('friends')+' Vanderbilt · Online</div><h3><span id="onlineState24">Online</span> <b id="count24"></b></h3>'+
   '<ul id="visitors24"></ul><p class="noPeers24" id="alone24"></p>'+
   '<button id="editPublic24" class="neutral wide">'+icon('studentid')+tr('Edit online nickname','Atur nama online','Editar apodo en línea')+'</button>'+
   '<p>'+tr('Walk up to a player with a green name tag, then wave. Invitations and private messages are off.','Dekati pemain dengan label nama hijau, lalu pilih Sapa. Tidak ada undangan atau pesan pribadi.','Acércate a un jugador con etiqueta verde y saluda. Sin invitaciones ni mensajes privados.')+'</p>'+
   '<p class="roomFine">'+tr('Only your chosen nickname is listed. Nearby players can see your game position. Conversations, elevators, bedrooms and Student Wellbeing are private.','Hanya nama panggilan pilihanmu yang tampil di daftar. Pemain terdekat bisa melihat posisimu di gim. Kamu disembunyikan saat mengobrol, di lift, di kamar asrama, dan di Student Wellbeing.','Solo aparece tu apodo elegido. Quienes estén cerca verán tu posición en el juego. Te ocultamos en conversaciones, ascensores, dormitorios y Student Wellbeing.')+'</p>'+
   '<button class="primary wide" data-close>'+tr('Back','Kembali','Volver')+'</button></section>','roomPanel');
  lastList='';refresh();if(edit)$('editPublic24').onclick=()=>edit(panel);
  if(!enabled)begin();else ping()
 }
 online.onclick=panel;
 return {cast,paint,leave,changed,begin}
}
