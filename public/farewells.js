// The first hello comes from the visitor, before anyone has introduced themself.
import {canAdvance,distanceFrom,walks,streets} from './geography.js';
import {clipFor} from './speaker.js';
import {classmateLook} from './looks.js';
import {campusLines} from './campusVoice.js';
import {floorOf} from './bridge.js';
import {trafficBlocked} from './traffic.js';
const {sin,cos,atan2,hypot,min,max,abs}=Math;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const toward=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const wrap=a=>atan2(sin(a),cos(a));

export function greeting(person,phase,lang=0){
 const i=lang===1||lang===2?lang:0;
 if(!person?.name||phase===0||phase===2)return ['Hey there!','Hai!','¡Hola!'][i];
 return ['Hey, '+person.name+'!','Hai, '+person.name+'!','¡Hola, '+person.name+'!'][i]
}

// Keep original takes intact. Many already begin with a greeting. When a
// recording goes straight to the question, give the friend a short turn first.
const alreadyGreets=/^\s*[¡¿]?(?:hi|hey|hello|hola|oye|buenos días|buenas|hai|hei|halo|pagi|selamat (?:pagi|siang|sore|malam))\b/iu;
export function sayHello(messages,person,phase,lang,player='',alreadyWaved=false){
 const i=lang===1||lang===2?lang:0;
 const met=phase!==0&&phase!==2;
 const name=player&&met?', '+player:'';
 const response=['Hi'+name+'!',name?'Hai'+name+'!':'Hai juga!','¡Hola'+name+'!'][i];
 const opening=[];
 if(!messages[0]?.[0]||!alreadyGreets.test(messages[0][1]))opening.push([true,greeting(person,phase,i)]);
 const line=messages[0];
 if(!alreadyWaved&&line&&!line[0]&&!alreadyGreets.test(line[1]))opening.push([false,response]);
 return [...opening,...messages]
}

const goodbyes=[
 ['See you at Rand!','Sampai ketemu di Rand, ya!','¡Nos vemos en Rand!'],
 ['Have a good shift. See you later!','Selamat bertugas. Sampai nanti!','¡Que te vaya bien en el turno! ¡Hasta luego!'],
 ['Thanks for the help. See you around!','Makasih sudah bantu. Sampai ketemu lagi!','¡Gracias por la ayuda! ¡Nos vemos!'],
 ['Take care. See you soon!','Jaga diri, ya. Sampai nanti!','¡Cuídate! ¡Hasta pronto!'],
 ['See you in class!','Sampai ketemu di kelas!','¡Nos vemos en clase!'],
 ['Thanks for making room. Bye!','Makasih sudah kasih tempat. Dadah!','¡Gracias por hacerme sitio! ¡Hasta luego!'],
 ['I’ve got it from here. See you!','Sisanya biar aku yang urus. Sampai nanti!','¡Yo me encargo del resto! ¡Nos vemos!'],
 ['Good luck with the draft. Bye!','Semangat nulisnya, ya! Dadah!','¡Suerte con el borrador! ¡Hasta luego!'],
 ['Let me know what you find. See you!','Nanti ceritakan hasilnya, ya. Dadah!','¡Ya me contarás! ¡Nos vemos!'],
 ['See you at the next reading circle!','Sampai ketemu di sesi cerita berikutnya!','¡Nos vemos en la próxima lectura!'],
 ['Catch you later. Get some rest!','Sampai nanti. Jangan lupa istirahat!','¡Hasta luego! ¡Descansa!'],
 ['Glad you came. See you soon!','Senang kamu bisa datang. Sampai ketemu!','¡Qué bueno que viniste! ¡Hasta pronto!'],
 ['Good luck with the demo. Bye!','Semoga demonya lancar. Dadah!','¡Suerte con la demostración! ¡Nos vemos!'],
 ['See you at the presentation!','Sampai ketemu saat presentasi!','¡Nos vemos en la presentación!'],
 ['We did it! See you later!','Berhasil juga! Sampai nanti, ya!','¡Lo logramos! ¡Hasta luego!'],
 ['I’ll miss you. See you next year!','Aku bakal kangen. Sampai tahun depan!','¡Te voy a extrañar! ¡Hasta el año que viene!']
];
const casual=[
 ['Thanks for stopping by. See you!','Makasih sudah mampir. Dadah!','¡Gracias por venir! ¡Hasta luego!'],
 ['Take care. Bye for now!','Jaga diri, ya. Sampai nanti!','¡Cuídate! ¡Nos vemos pronto!'],
 ['See you around campus!','Sampai ketemu lagi di kampus!','¡Nos vemos por el campus!']
];

// Each farewell owns the outgoing actor's render slot in this room. It never
// changes the host used for navigation or the player's location or heading.
export function createFarewells({s,tr,notice,conversation,now=()=>0}){
 const leaving=new Map();
 function leave(person,{later=false}={}){
  if(!person||!person.name||person.online||person.partner||person.family||person.departing)return;
  const {name,variant,x,z,yaw,seq}=person;
  if(!Number.isFinite(x+z)||!variant||dist(s,person)>3.3)return;
  const p={name,variant,x,z,yaw:yaw??toward(person,s),speed:0,waving:true,departing:true,
   belowBridge:person.belowBridge??!!s.belowBridge};
  if(leaving.has(variant))release(leaving.get(variant));
  leaving.set(variant,{p,reader:person.reader?person:null,room:s.room||null,level:s.room?.level,age:0,seq,later,
   away:toward(s,p),retry:0,walked:0,said:false,answered:false,goal:null})
 }
 const localized=(text,gender,fallback)=>{
  const lang=tr(0,1,2);return clipFor({lang,gender,text})?text:campusLines[fallback][lang]
 };
 function goodbye(a){
  const p=a.p;
  if(!a.said){
   a.said=true;
   const mine=localized(a.later?tr('See you in a bit!','Sampai nanti, ya!','¡Hasta luego!'):
    a.seq===15?tr('See you next year!','Sampai tahun depan!','¡Hasta el año que viene!'):
    p.variant%2?tr('Thanks! See you later!','Makasih, sampai nanti!','¡Gracias! ¡Hasta luego!'):
    tr('I’ll see you around!','Sampai ketemu lagi!','¡Nos vemos pronto!'),s.avatar?.gender,'goodbye');
   if(s.mode==='walk')s.waveUntil=max(s.waveUntil||0,now()+1.9);
   notice?.((s.avatar?.name||tr('You','Kamu','Tú'))+' · '+mine);
   conversation?.greet?.(p,mine,{me:true,done:()=>{a.finished=true}})
  }
  // The simulation clock pauses with menus. Never begin the response behind
  // a result screen or cut off the player's line in the middle of a word.
  if(!a.answered&&a.age>=1.18&&(a.finished||a.age>=7)){
   const line=localized(a.later?tr('Sure, see you soon!','Boleh, sampai nanti!','¡Claro, nos vemos!'):
    tr(...(goodbyes[a.seq]||casual[p.variant%casual.length])),classmateLook(p.variant).gender,'bye');
   a.answered=true;a.answerTime=a.age;
   notice?.(p.name+' · '+line);
   conversation?.greet?.(p,line)
  }
 }
 function clear(a,q,others,p=a.p){
  const tooNear=(b,r)=>dist(q,b)<r&&dist(q,b)<=dist(p,b);
  if(tooNear(s,.84)||others.some(b=>b!==p&&b.variant!==p.variant&&tooNear(b,.8)))return false;
  if(a.room){
   // Keep the entrance and the lift landing clear, even with doors open.
   if(q.z>9.03||!a.room.clear(q.x,q.z,.4))return false;
   return [a.room.exit,a.room.lift].every(pt=>!pt||hypot(q.x-pt[0],q.z-pt[1])>1.24)
  }
  if(floorOf(q)<.7&&(trafficBlocked(q.x,q.z,.4)||
     distanceFrom(q.x,q.z,streets)<min(2.8,distanceFrom(p.x,p.z,streets))-.001))return false;
  const probe={x:p.x,z:p.z,belowBridge:p.belowBridge};
  if(!canAdvance(probe,q.x,q.z,.37))return false;
  q.belowBridge=probe.belowBridge;
  return true
 }
 function plan(a,others){
  const p=a.p,side=p.variant%2===0?-1:1;
  let best=null,bestScore=-Infinity;
  // Scan the local aisles, preferring the far side of the visitor, then a
  // diagonal toward a free edge. Actual movement is checked every frame.
  for(const offset of [.71,-.71,.38,-.38,1.08,-1.08,0,1.46,-1.46,1.86,-1.86,2.3,-2.3,Math.PI]){
   const yaw=a.away+side*offset;
   let target;
   const limit=a.room?6.3:10.8;
   for(let d=.24;d<=limit;d+=.24){
    const q={x:p.x+sin(yaw)*d,z:p.z-cos(yaw)*d,belowBridge:p.belowBridge};
    if(!clear(a,q,others,target||p))break;
    target=q
   }
   if(!target)continue;
   const d=dist(p,target);
   if(d<.6)continue;
   const offAisle=a.room?min(1,abs(target.x)*.45):1-min(2,distanceFrom(target.x,target.z,walks));
   const score=d+.46*dist(s,target)+offAisle-.55*abs(abs(offset)-.71);
   if(score>bestScore){bestScore=score;best=target}
  }
  return best
 }
 function tick(a,others,dt){
  const p=a.p;
  a.age+=dt;
  p.waving=!a.answered||a.age-a.answerTime<1.18;
  let heading=toward(p,s);
  if(a.answered&&a.age-a.answerTime>=.91){
   const close=dist(s,p)<1.15;
   if(a.rest&&!close){p.speed=0;return}
   if(a.rest&&close){a.rest=false;a.away=toward(s,p);a.retry=0}
   a.retry-=dt;
   if(!a.goal&&a.retry<=0){
    a.goal=plan(a,others);a.retry=.6;
    if(!a.goal&&a.walked>1.4)a.rest=true
   }
   if(a.goal)heading=toward(p,a.goal)
  }
  const diff=wrap(heading-p.yaw);
  p.yaw+=max(-4.8*dt,min(4.8*dt,diff));
  if(!a.goal||abs(diff)>.62){p.speed=0;return}
  const d=dist(p,a.goal);
  if(d<.04){a.goal=null;p.speed=0;a.rest=true;return}
  const speed=min(1.63,p.speed+dt*4.4,Math.sqrt(7*d)),step=min(d,speed*dt);
  const q={x:p.x+step*sin(heading),z:p.z-step*cos(heading),belowBridge:p.belowBridge};
  if(!clear(a,q,others)){p.speed=0;a.goal=null;a.retry=.18;return}
  Object.assign(p,q,{speed});a.walked+=step
 }
 function release(a){
  if(a.stationary)a.stationary.waving=false;
  leaving.delete(a.p.variant)
 }
 function reset(){for(const a of leaving.values())release(a)}
 function cast(people,seconds){
  if(!leaving.size)return people;
  if(s.onBus||s.drone||s.liftRide){reset();return people}
  const out=people.filter(p=>!p.departing);
  for(const [variant,a] of leaving){
   const p=a.p;
   if(a.room!==(s.room||null)||a.level!==s.room?.level||dist(s,p)>48){
    release(a);continue
   }
   const live=seconds>0&&!s.meeting&&!s.entry;
   if(live)goodbye(a);
   // A follow-up with the same host in the same room keeps the live host.
   const waiting=a.reader||out.find(b=>b.variant===variant&&(b.host||b.partner));
   if(waiting){
    // A seated reader stays at their desk. A continuing mission keeps its
    // waypoint and gets a reciprocal goodbye even if its next host is far away.
    if(!waiting.partner){
     a.stationary=waiting;
     if(live)a.age+=min(.22,seconds);
     const waving=!a.answered||a.age-a.answerTime<1.18;
     waiting.waving=waving&&dist(s,waiting)<4;
     if(waving)continue
    }
    release(a);continue
   }
   for(let i=out.length-1;i>=0;i--)if(out[i].variant===variant&&!out[i].online)out.splice(i,1);
   if(!s.meeting&&!s.entry){
    const elapsed=min(.22,max(0,seconds||0)),steps=Math.ceil(elapsed/.035);
    for(let i=0;i<steps;i++)tick(a,out,elapsed/steps)
   }
   out.push(p)
  }
  return out
 }
 return {leave,cast,reset}
}
