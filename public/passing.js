import {canMeet} from './meeting.js';
import {badge} from './conversation.js';
import {classmateLook} from './looks.js';

const prompts={
 rain:['A little wet, but good!','Agak kehujanan, tapi baik!','Me mojé un poco, ¡pero bien!'],
 snow:['Cold, but good!','Kedinginan, tapi baik!','¡Con frío, pero bien!'],
 morning:['Morning! Still waking up.','Pagi! Masih ngantuk, nih.','¡Buenos días! Aún tengo sueño.'],
 noon:['Good! Ready for lunch.','Baik! Sudah siap makan siang.','¡Bien! Ya tengo hambre.'],
 late:['Tired, but glad to see you!','Capek, tapi senang ketemu kamu!','¡Ha sido un día largo! Qué bueno verte.'],
 hello:['Good, thanks!','Baik, makasih!','¡Bien, gracias!'],
 familiar:['Better now that you’re here!','Senang ketemu kamu lagi!','¡Mejor ahora que estás aquí!']
};
const invitations=[
 ['picnic','Lunch plans?|Janjian makan?|¿Comemos?','Ari saved a seat at Rand. Want to join us?|Ari sudah simpan tempat di Rand. Ikut, yuk?|Ari guardó una mesa en Rand. ¿Te vienes?'],
 ['housing','Plans for break?|Libur mau ke mana?|¿Y en vacaciones?','I’m still looking for a ride. Imani’s at Hank figuring out break plans, too.|Aku masih cari tumpangan. Imani di Hank juga lagi atur rencana liburan.|Sigo buscando transporte. Imani también está organizando sus vacaciones en Hank.'],
 ['first','Class going okay?|Gimana kuliahmu?|¿Qué tal las clases?','A little lost. Zoe’s at Central Library practicing what to ask our professor.|Masih bingung. Zoe di Central Library lagi latihan bertanya ke dosen.|Tengo dudas. Zoe está en Central Library preparando preguntas para el profe.'],
 ['travel','Going home soon?|Mau pulang, ya?|¿Vuelves a casa?','Maybe. Linh is checking the ISSS travel guide at Peabody Library. Come by!|Mungkin. Linh lagi cek panduan perjalanan ISSS di Peabody Library. Mampir, yuk!|Quizá. Linh está mirando la guía de viaje de ISSS en Peabody Library. ¡Ven!']
];
export function greeter({s,tr,lang,record,marked,active,closeToHost,talk,conversation}){
 let last=-100,previous=0,card,until=0,current,turn=0,sequence=0,room,injured;
 const player=()=>s.avatar?.name||tr('You','Kamu','Tú');
 const recent=new Map();
 const dismiss=()=>{
  if(current)current.waving=false;
  if(card&&!card.hidden)card.hidden=true;
  current=null
 };
 function sayBoth(){
  const who=current,state=turn;
  const lines=['strong','span'].map(tag=>card.querySelector(tag).textContent.split(' · ').slice(1).join(' · '));
  conversation?.greet?.(who,lines[0],{me:true,done:result=>{
   if(current===who&&(state===turn||(!state&&turn===1))&&result!=='muted'&&!s.meeting&&!s.incident)conversation.greet(who,lines[1])
  }})
 }
 const reset=()=>{dismiss();recent.clear();last=-100;previous=0};
 function passing(candidate,people,t,walked,waypoint){
  if(s.entry||s.onBus||s.meeting||s.drone||s.liftRide||s.mode!=='walk'||s.viewPreset||!walked||waypoint?.bus||(!s.room&&!s.injured&&closeToHost())){
   if(current)dismiss();
   return
  }
  if(previous>t)reset();
  previous=t;
  if(current){
   if(s.room!==room||injured!==!!s.injured||!marked(current)||!people.includes(current)||t>until){dismiss();return}
   // Walking away also closes a greeting. Never make the player stop.
   if((turn<2&&!canMeet(s,current))||(turn===2&&t>=until-2)){
    turn=3;until=t+2;current.waving=true;s.waveUntil=t+1.65;
    card.querySelector('strong').textContent=player()+' · '+tr('See you!','Dadah!','¡Nos vemos!');
    card.querySelector('span').textContent=current.name+' · '+tr('See you later!','Sampai nanti, ya!','¡Hasta luego!');
    card.querySelector('nav').hidden=true;sayBoth();
   }else if((!turn&&t-last>2.1)||(turn===3&&t>=until-.3)){
    current.waving=false;
    turn=turn===3?4:1;
   }
   return
  }
  if(t-last<10||s.y>.26||s.speed>5.35)return;
  // The crowd reuses actor slots. Keep the cooldown by name, independent of
  // whether a friend leaves view and is respawned on another walkway.
  const p=candidate;
  if(!p||!people.includes(p)||!marked(p)||p.host||p.online||p.partner||!p.variant||!p.name||
    (recent.get(p.name)??-Infinity)+45>t||!canMeet(s,p))return;
  const x=p.x-s.x,z=p.z-s.z,d=Math.hypot(x,z);
  if(d<.36||x*Math.sin(s.yaw)-z*Math.cos(s.yaw)<.38*d||
    (!p.reader&&-x*Math.sin(p.yaw)+z*Math.cos(p.yaw)<-.15*d))return;
  if(!card){
   card=document.createElement('aside');card.id='walkGreeting';
   card.setAttribute('aria-live','polite');document.querySelector('#hud').append(card)
  }
  room=s.room;injured=!!s.injured;last=t;until=t+6;s.waveUntil=t+1.75;turn=0;current=p;p.waving=true;recent.set(p.name,t);
  const c=s.climate||{},h=c.hour??12;
  const weather=!s.room&&(c.weather==='rain'||c.weather==='snow')?c.weather:null;
  const n=sequence++;
  const key=n%3===1?'familiar':n%3===2?'hello':weather||(h<10?'morning':h>=18?'late':h>=11&&h<14?'noon':'hello');
  const who=['Ari','Imani','Zoe','Linh'];
  const selected=n%invitations.length;
  const [invite,question,reply]=invitations[p.name===who[selected]?(selected+1)%invitations.length:selected];
  const offer=!injured&&active(invite);
  const prompt=prompts[key][lang()];
  card.innerHTML=badge(classmateLook(p.variant))+'<div><strong></strong><span></span><nav><button></button><button></button><button></button></nav></div>';
  const name=p.reader?'':', '+p.name;
  card.querySelector('strong').textContent=player()+' · '+tr('Hello'+name+'! How are you?','Hai'+name+(s.avatar?.gender==='female'?'! Gimana kabarmu?':'! Apa kabar?'),'¡Hola'+name+'! ¿Cómo estás?');
  card.querySelector('span').textContent=p.name+' · '+prompt;
  const [wave,more,chat]=card.querySelectorAll('button');
  if(injured){
   card.querySelector('strong').textContent=player()+' · '+tr('Hey, I had a fall.','Hai, aku habis jatuh.','Hola, me he caído.');
   card.querySelector('span').textContent=p.name+' · '+tr('Are you okay? Need help finding the clinic?', 'Kamu nggak apa-apa? Perlu bantuan cari klinik?', '¿Estás bien? ¿Necesitas ayuda para encontrar la clínica?');
   more.hidden=true;
  }
  const available=()=>current===p&&turn<2&&marked(p)&&!s.entry&&!s.meeting&&s.room===room&&!s.onBus&&!s.drone&&s.mode==='walk'&&canMeet(s,p);
  chat.textContent=injured?tr('Ask for help','Minta bantuan','Pedir ayuda'):tr('Chat','Ngobrol','Hablar');
  chat.onclick=()=>{if(!available())return;dismiss();talk(p,true)};
  wave.textContent=tr('Wave goodbye','Pamit','Despedirme');
  more.textContent=offer?question.split('|')[lang()]:tr('Busy today?','Lagi sibuk?','¿Tienes planes?');
  const answer=(line,route,question='')=>{
   if(!available())return;
   turn=2;current.waving=true;
   card.querySelector('strong').textContent=player()+' · '+question;
   card.querySelector('span').textContent=p.name+' · '+line;
   card.querySelector('nav').hidden=true;
   until=previous+Math.min(7.7,Math.max(4.2,2+line.length*.061));
   s.waveUntil=previous+1.9;
   record(p,route);sayBoth();
  };
  wave.onclick=()=>{if(available()){turn=2;until=previous+2;if(!injured)record(p,false)}};
  more.onclick=()=>answer(offer?reply.split('|')[lang()]:tr('Just catching up on reading.','Lagi mengejar bacaan kuliah.','Estoy poniéndome al día con las lecturas.'),offer?invite:null,more.textContent);
  card.hidden=false;sayBoth();
 }
 return {passing,reset,dismiss}
}
