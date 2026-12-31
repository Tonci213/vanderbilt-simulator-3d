// Active sessions only. Public nicknames are optional. Never transmit a
// private avatar profile or attach names to the simulated campus crowd.
import {createWhisper} from './whisper.js';
import {displayName} from './looks.js';
import {icon} from './icons.js';
const $=id=>document.getElementById(id);
export function createPeers({s,show,tr,notice,active,now,launch,close,waitingAt=()=>null}){
 const online=$('online'),wave=$('wave'),tags=$('peerTags');
 let retryAt=0;
 let ticket='',mine='',enabled=false,busy=false,last=0,lastSeen=0,failed=0,generation=0,wanted=false,cooldown=0;
 const nearby=new Map();
 let roster=[],myID='',lastList='',snapshot='';
 const guest=()=>tr('Guest','Tamu','Visitante');
 const nickname=p=>displayName(p.nickname)||guest();
 let launching=false,chatVersion=0;
 const myName=()=>displayName(s.avatar?.publicName);
 function rosterName(p){
  const name=nickname(p);
  return !displayName(p.nickname)||roster.some(r=>r.sid!==p.sid&&nickname(r)===name)?name+' · '+p.sid.slice(0,5):name
 }
 const space=()=>!waitingAt()&&s.room?s.room.id+(s.room.level?'/'+s.room.level:''):'campus';
 const quiet=()=>s.room?.id==='wellness'||!!s.room?.dormKey;
 const available=()=>!document.hidden&&(!!waitingAt()||(active()&&!quiet()&&!s.meeting&&!s.drone&&!s.liftRide));
 const pages=globalThis.location?.origin==='https://tonci213.github.io';
 const endpoint=pages?'https://vandy-nashville-simulator.toncirafael.chatgpt.site':'';
 const post=(path,body,keepalive=false)=>fetch(endpoint+'/api/'+path,{
  method:'POST',mode:'cors',credentials:'omit',redirect:'error',
  headers:{'Content-Type':pages?'text/plain;charset=UTF-8':'application/json'},
  body:JSON.stringify(body),referrerPolicy:'strict-origin',cache:'no-store',keepalive,signal:AbortSignal.timeout(6500)
 });
 const send=(body,keepalive)=>post('presence',body,keepalive);
 const whisper=createWhisper({tr,notice,getName:sid=>{
   const entry=roster.find(x=>x.sid===sid);
   if(!entry)return guest();
   return rosterName(entry)
 },send:async body=>{
   if(!enabled||!available()||!ticket)throw {status:409};
   const handle=ticket;chatVersion++;
   try{
    const r=await post('whisper',{...body,ticket:handle});
    if(ticket!==handle)throw {status:409};
    const result=await r.json();
    if(!r.ok)throw {status:r.status,error:result.error};
    return result;
   }finally{chatVersion++}
 }});
 const distance=p=>Math.hypot(p.x-s.x,p.z-s.z);
 const discard=()=>{nearby.clear();tags.replaceChildren();wave.hidden=true};
 const release=t=>{if(t)send({op:'leave',ticket:t},true).catch(()=>{})};
 function pause(){
  generation++;chatVersion++;whisper.reset();release(ticket);ticket=mine=myID='';roster=[];busy=false;wanted=false;discard();last=lastSeen=0
 }
 function leave(){
  if(!enabled&&!busy&&!ticket)return;
  enabled=false;failed=0;retryAt=0;pause();refresh()
 }
 function refresh(){
  const ok=!!ticket&&available()&&Date.now()-lastSeen<8500;
  const state=!enabled?tr('Join online','Gabung online','Unirse en línea'):Date.now()<retryAt?tr('Offline','Luring','Sin conexión'):!available()?tr('Hidden','Tersembunyi','Oculto'):ok?'Online':tr('Connecting…','Menghubungkan…','Conectando…');
  const alert=whisper.badge();
  const count=roster.length;
  const label=ok?tr(count+(count===1?' player online':' players online'),count+' orang online',count+(count===1?' persona en línea':' personas en línea')):state;
  online.dataset.alert=String(!!alert);
  online.title=label+' (O)';
  online.setAttribute('aria-label',label+(ok?' · '+tr('Player list','Daftar pemain','Lista de jugadores'):'')+(alert?' · '+alert:'')+' (O)');
  online.setAttribute('data-connected',String(ok));
  online.querySelector('span').textContent=label;
  online.dataset.short=ok?count+' '+tr('online','online','en línea'):!enabled?tr('Join','Gabung','Unirse'):Date.now()<retryAt?tr('Offline','Luring','Sin red'):!available()?tr('Paused','Dijeda','Pausa'):'…';
  const levelCount=$('levelOnlineCount');
  if(levelCount?.isConnected){
   if(levelCount.textContent!==label)levelCount.textContent=label;
   const names=ok?roster.map(rosterName).join(', '):'';
   const list=$('levelOnlineNames');if(list&&list.textContent!==names)list.textContent=names
  }
  const board=$('visitors24');
  if(!board?.isConnected)return;
  const list=ok?roster:[];
  const dock=$('peerChatDock');
  if(dock?.isConnected){
   dock.hidden=!ok;
   const closePeers=[...nearby.values()].filter(p=>p.within).map(p=>({sid:p.sid,nickname:p.name}));
   if(ok)whisper.render(dock,closePeers)
  }
  const retry=$('retryOnline');
  if(retry)retry.hidden=Date.now()>=retryAt;
  const stamp=JSON.stringify([state,mine,list,Array.from(nearby.keys())]);
  if(stamp===lastList)return;
  lastList=stamp;
  $('count24').textContent=ok?String(list.length):'–';
  $('onlineState24').textContent=ok?tr('Online now','Sedang online','En línea ahora'):state;
  const other=list.filter(p=>p.sid!==myID);
  other.sort((a,b)=>Number(nearby.has(b.sid))-Number(nearby.has(a.sid))||nickname(a).localeCompare(nickname(b)));
  const row=(name,badge,me)=>'<li'+(me?' class="self24"':'')+'><i aria-hidden="true">'+(name===guest()?'•':Array.from(name)[0].toUpperCase())+'</i><strong dir="auto">'+name+'</strong><small>'+badge+'</small></li>';
  const content=ok?row(mine,tr('You','Kamu','Tú'),true)+other.map(p=>row(rosterName(p),nearby.has(p.sid)?tr('Nearby','Di dekatmu','Cerca'):'Online',false)).join(''):'';
  board.innerHTML=content;
  $('alone24').hidden=ok&&other.length>0;
  $('alone24').textContent=ok?tr('You’re the only player online right now.','Saat ini hanya kamu yang online.','Ahora solo tú estás en línea.'):!available()?tr('Your presence is paused in this space.','Kamu tersembunyi selama berada di ruang ini.','Tu presencia está en pausa en este espacio.'):Date.now()<retryAt?tr('Trying to reconnect…','Mencoba terhubung kembali…','Intentando reconectar…'):state
 }
 function changed(){
  if(enabled&&snapshot!==myName())pause();
  discard();wanted=false;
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
    p={el,slot,sid:a.sid,online:true,x:a.x,z:a.z,name:rosterName(a),variant:11+slot,speed:0};nearby.set(a.sid,p);
   }
   // Spread out simultaneous arrivals at exactly the same spawn.
   let {x,z}=a;
   if(distance(a)<.68){
    const side=(p.slot%2?-1:1)*(1.05+.15*p.slot);
    const nx=x+side*Math.cos(s.yaw),nz=z+side*Math.sin(s.yaw);
    if(!s.room||s.room.clear(nx,nz,.3)){x=nx;z=nz}
   }
   p.within=distance(a)<=8&&!!a.below===!!s.belowBridge;
   if(!p.frame){p.x=x;p.z=z}
   Object.assign(p,{name:rosterName(a),tx:x,tz:z,aim:a.yaw,waving:a.wave,belowBridge:a.below});
   p.el.textContent=(a.wave?tr('Hi! ','Hai! ','¡Hola! '):'')+p.name;
   p.el.classList.toggle('hello',a.wave)
  }
 }
 async function ping(){
  if(!enabled||busy||Date.now()<retryAt)return;
  if(!available()){if(ticket)pause();refresh();return}
  const stamp=Date.now();
  const delay=wanted?700:nearby.size||s.speed>.1?850:1750;
  if(stamp-last<delay)return;
  const v=generation,here=space(),first=!ticket,previous=ticket,version=chatVersion;
  busy=true;last=stamp;snapshot=myName();
  try{
   const gate=waitingAt();
   const [x,z]=gate?gate.spawn:[s.x,s.z];
   const yaw=gate?gate.yaw||0:s.face??s.yaw;
   const result=await send({nickname:snapshot,op:first?'join':'move',ticket:ticket||undefined,space:here,x:Math.round(x*2)/2,z:Math.round(z*2)/2,yaw:Math.round(Math.atan2(Math.sin(yaw),Math.cos(yaw))*8)/8,below:!gate&&!!s.belowBridge,wave:!gate&&wanted});
   if(!result.ok){if(v!==generation||previous!==ticket)return;if(result.status===409&&!first&&v===generation){pause();return}throw Error('unavailable')}
   const body=await result.json();
   if(v!==generation||!available()){release(body.ticket);if(v===generation)pause();return}
   ticket=body.ticket;myID=body.sid;roster=body.roster||[];mine=rosterName(roster.find(p=>p.sid===myID)||{sid:myID});lastSeen=Date.now();failed=0;
   if(here!==space())return;
   if(version===chatVersion)whisper.update(body.chat??null);

   if(body.wave&&wanted){s.waveUntil=now()+2.8;cooldown=Date.now()+5500;wanted=false;notice(tr('You waved!','Kamu melambaikan tangan!','¡Saludaste!'))}
   if(!waitingAt())sync(body.peers)
  }catch{
   if(v!==generation)return;
   if(first||++failed>=3){
    pause();retryAt=Date.now()+16000;failed=0;refresh()
   }
  }finally{if(v===generation){busy=false;refresh()}}
 }
 function begin(){if(enabled)return;enabled=true;retryAt=0;refresh();return ping()}
 setInterval(()=>enabled?ping():undefined,225);
 addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled){pause();refresh()}else if(enabled)ping()});
 function cast(local,t){
  if(!enabled)return local;
  if(!available()){if(ticket||busy)pause();return local}
  if(Date.now()-lastSeen>8500){if(nearby.size)discard();return local}
  const result=local.slice();
  for(const p of nearby.values()){
   const dt=Math.min(.4,Math.max(0,t-(p.frame??t))),d=Math.hypot(p.tx-p.x,p.tz-p.z);
   const w=d>16?1:1-Math.exp(-dt*4.1);
   const turn=p.aim-p.yaw;p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6.5);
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
   if(p.within&&d<=8.5)can++
  }
  wave.hidden=!can||!available();wave.disabled=!!wanted||Date.now()<cooldown;
  if(can)wave.textContent=wave.disabled?'👋  ✓':'👋  '+tr('Say hi','Sapa','Saluda')
 }
 wave.onclick=()=>{if(available()&&enabled&&!wave.disabled){wanted=true;ping()}};

 async function join(fromHome=false){
  if(launching||enabled&&(!fromHome||active()))return;
  if(!fromHome)return begin();
  launching=true;
  try{
   await launch();
   if(active())return begin()
  }finally{launching=false}
 }
 function panel(){
  if(!enabled)return join(false);
  show('<section class="online24"><div class="eyebrow">'+icon('friends')+' Vanderbilt · Multiplayer</div><h3><span id="onlineState24">Online</span> <b id="count24"></b></h3>'+
   '<ul id="visitors24"></ul><p class="noPeers24" id="alone24"></p><div id="peerChatDock" hidden></div>'+
   '<p class="roomFine">'+tr('Meet at Old Gym. Walk within 8 m of a green label to wave or invite someone to chat. Your game position is hidden in bedrooms, elevators and Student Wellbeing.','Temui teman di Old Gym. Dekati label hijau hingga jarak 8 m untuk menyapa atau mengundang teman mengobrol. Posisi gim disembunyikan di kamar, lift dan Student Wellbeing.','Queda en Old Gym. Acércate a 8 m de una etiqueta verde para saludar o invitar a un chat. Tu posición se oculta en dormitorios, ascensores y Student Wellbeing.')+'</p>'+
   '<div class="netButtons"><button id="retryOnline" class="neutral" hidden>'+tr('Retry','Coba lagi','Reintentar')+'</button>'+
   '<button id="leaveOnline" class="subtleNet">'+tr('Go offline','Main sendiri','Desconectar')+'</button>'+
   '<button class="primary" data-close>'+tr('Back','Kembali','Volver')+'</button></div></section>','meetOnline');
  $('leaveOnline').onclick=()=>{leave();close()};
  $('retryOnline').onclick=()=>{retryAt=0;refresh();ping()};
  lastList='';refresh();ping()
 }
 online.onclick=panel;
 const home=$('joinHome');if(home)home.onclick=()=>join(true);
 refresh();
 return {cast,paint,leave,changed,begin,join,refresh,isEnabled:()=>enabled}
}
