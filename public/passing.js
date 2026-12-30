import {canMeet} from './meeting.js';
import {badge} from './conversation.js';
import {classmateLook} from './looks.js';

const prompts={
 rain:['Need a dry spot?','Mau berteduh sebentar?','¿Buscas refugio de la lluvia?'],
 snow:['Watch that icy patch!','Hati-hati, licin, ya!','¡Cuidado con el hielo!'],
 morning:['Morning! How are you?','Pagi! Apa kabar?','¡Buenos días! ¿Cómo estás?'],
 noon:['Taking a lunch break?','Sudah makan siang?','¿Ya has comido?'],
 late:['Long day?','Hari yang panjang, ya?','¿Un día largo?'],
 hello:['Hey! How’s your day going?','Hei! Hari ini gimana?','¡Hola! ¿Qué tal el día?'],
 class:['Got a while before class?','Kelasmu masih lama?','¿Falta mucho para tu clase?'],
 familiar:['There you are! How’ve you been?','Eh, ketemu lagi! Gimana kabarmu?','¡Qué alegría verte! ¿Qué tal todo?']
};
const invitations=[
 ['picnic','Lunch plans?|Janjian makan?|¿Comemos?','Ari saved a seat at Rand. Want to join us?|Ari sudah simpan tempat di Rand. Ikut, yuk?|Ari guardó una mesa en Rand. ¿Te vienes?'],
 ['housing','Plans for break?|Libur mau ke mana?|¿Y en vacaciones?','I’m still looking for a ride. Imani’s at Hank figuring out break plans, too.|Aku masih cari tumpangan. Imani di Hank juga lagi atur rencana liburan.|Sigo buscando transporte. Imani también está organizando sus vacaciones en Hank.'],
 ['first','Class going okay?|Gimana kuliahmu?|¿Qué tal las clases?','A little lost. Zoe’s at Central Library practicing what to ask our professor.|Masih bingung. Zoe di Central Library lagi latihan bertanya ke dosen.|Tengo dudas. Zoe está en Central Library preparando preguntas para el profe.'],
 ['travel','Going home soon?|Mau pulang, ya?|¿Vuelves a casa?','Maybe. Linh is checking the ISSS travel guide at Peabody Library. Come by!|Mungkin. Linh lagi cek panduan perjalanan ISSS di Peabody Library. Mampir, yuk!|Quizá. Linh está mirando la guía de viaje de ISSS en Peabody Library. ¡Ven!']
];
export function greeter({s,tr,lang,conversation,record,marked,active,closeToHost,talk}){
 let last=-100,previous=0,card,until=0,current,turn=0,sequence=0,answeredAt=0;
 const player=()=>s.avatar?.name||tr('You','Kamu','Tú');
 const recent=new Map();
 const dismiss=()=>{
  if(current)current.waving=false;
  if(card&&!card.hidden)card.hidden=true;
  current=null
 };
 const reset=()=>{dismiss();recent.clear();last=-100;previous=0};
 function passing(candidate,people,t,walked,waypoint){
  if(s.room||s.entry||s.onBus||s.meeting||s.drone||s.liftRide||s.mode!=='walk'||s.viewPreset||!walked||waypoint?.bus||closeToHost()){
   if(current)dismiss();
   return
  }
  if(previous>t)reset();
  previous=t;
  if(current){
   if(t>until||!marked(current)||turn<2&&(!people.includes(current)||!canMeet(s,current))){dismiss();return}
   if(turn===2&&t>=until-2){
    turn=3;current.waving=true;s.waveUntil=t+1.65;
    card.querySelector('strong').textContent=player()+' · '+tr('See you!','Dadah!','¡Nos vemos!');
    card.querySelector('span').textContent=current.name+' · '+tr('See you later!','Sampai nanti, ya!','¡Hasta luego!');
   }else if((!turn&&t-last>2.1)||(turn===3&&t>=until-.3)){
    current.waving=false;
    turn=turn===3?4:1;
   }
   return
  }
  if(t-last<45||s.y>.26||s.speed>5.35)return;
  // The crowd reuses actor slots. Keep the cooldown by name, independent of
  // whether a friend leaves view and is respawned on another walkway.
  const p=candidate;
  if(!p||!people.includes(p)||!marked(p)||p.host||p.online||p.partner||p.reader||!p.variant||!p.name||
    (recent.get(p.name)??-Infinity)+150>t||!canMeet(s,p))return;
  const x=p.x-s.x,z=p.z-s.z,d=Math.hypot(x,z);
  if(d<.36||x*Math.sin(s.yaw)-z*Math.cos(s.yaw)<.68*d||
    -x*Math.sin(p.yaw)+z*Math.cos(p.yaw)<.36*d)return;
  if(!card){
   card=document.createElement('aside');card.id='walkGreeting';
   card.setAttribute('aria-live','polite');document.querySelector('#hud').append(card)
  }
  last=t;until=t+5.8;turn=0;current=p;p.waving=true;recent.set(p.name,t);
  const c=s.climate||{},h=c.hour??12;
  const weather=c.weather==='rain'||c.weather==='snow'?c.weather:null;
  const n=sequence++;
  const key=weather||(h<10?'morning':h>=18?'late':h<14?'noon':n%2?'class':'familiar');
  const who=['Ari','Imani','Zoe','Linh'];
  const selected=n%invitations.length;
  const [invite,question,reply]=invitations[p.name===who[selected]?(selected+1)%invitations.length:selected];
  const offer=active(invite);
  const prompt=prompts[key][lang()];
  card.innerHTML=badge(classmateLook(p.variant))+'<div><strong></strong><span></span><nav><button></button><button></button><button></button></nav></div>';
  card.querySelector('strong').textContent=p.name;
  card.querySelector('span').textContent=/^(Morning|Pagi|Hei|Hey|¡Buenos|¡Hola)/.test(prompt)?prompt:
   tr('Hey! ','Hai! ','¡Hola! ')+prompt;
  const [wave,more,chat]=card.querySelectorAll('button');
  const available=()=>current===p&&turn<2&&marked(p)&&!s.entry&&!s.meeting&&!s.room&&!s.onBus&&!s.drone&&s.mode==='walk'&&canMeet(s,p);
  chat.textContent=tr('Chat','Ngobrol','Hablar');
  chat.onclick=()=>{if(!available())return;dismiss();talk(p,true)};
  wave.textContent=tr('Wave back','Balas sapa','Saludar');
  more.textContent=offer?question.split('|')[lang()]:tr('How are you?','Apa kabar?','¿Qué tal?');
  const answer=(line,route,question='')=>{
   if(!available())return;
   turn=2;answeredAt=previous;current.waving=true;
   card.querySelector('strong').textContent=player()+' · '+tr('Hey, ','Hai, ','¡Hola, ')+p.name+'! '+question;
   card.querySelector('span').textContent=p.name+' · '+line;
   card.querySelector('nav').hidden=true;
   until=answeredAt+Math.min(7.7,Math.max(4.2,2+line.length*.061));
   s.waveUntil=previous+1.9;
   record(p,route);
   conversation.greet?.(p,line);
  };
  wave.onclick=()=>answer(tr('Good to see you!','Senang ketemu kamu!','¡Qué gusto verte!'),false);
  more.onclick=()=>answer(offer?reply.split('|')[lang()]:tr('I’m good, thanks!','Baik, makasih!','¡Bien, gracias!'),offer?invite:null,more.textContent);
  card.hidden=false;
 }
 return {passing,reset,dismiss}
}
