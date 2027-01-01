import {campusLines} from './campusVoice.js';
import {classmateLook} from './looks.js';
import {speak,prime} from './speaker.js';

const chats=[['overwhelmed','studyAsk','studyYes','studyAnswer'],['breakAsk','breakYes','breakAnswer'],['food1','food2']];
// Only nearby walking partners share a conversation. A direct interaction always takes priority.
export function nearbyChat({s,language,enabled,caption,play=speak}){
 let scene=null,quietUntil=0,nextChat=0,lastTime=0;
 const welcomed=new WeakSet();
 const distance=p=>Math.hypot(s.x-p.x,s.z-p.z);
 function reset(){
  if(scene){scene.cancel?.();scene=null;caption(null)}
  quietUntil=lastTime+9
 }
 function tick(people,time,clear,resident=null){
  if(time<lastTime){reset();quietUntil=0}
  lastTime=time;
  if(!clear||!enabled()){if(scene)reset();return}
  if(scene){
   if(scene.room!==s.room||!scene.pair.every(p=>p===s||people.includes(p)&&distance(p)<8)||scene.language!==language())reset();
   return
  }
  if(resident&&s.room){
   if(!welcomed.has(s.room)){welcomed.add(s.room);start([s,resident],['tidy1','tidy2'],time)}
   return
  }
  if(time<quietUntil)return;
  const close=people.filter(p=>p.name&&p.variant&&p.companion&&!p.online&&!p.host&&!p.departing&&!p.partner&&!p.family&&distance(p)<5&&!!p.belowBridge===!!s.belowBridge);
  const a=close.find(p=>p.companion===1&&close.some(q=>q.companion===-1&&q.variant===p.variant+1&&Math.hypot(q.x-p.x,q.z-p.z)<3));
  if(!a)return;
  const pair=[a,close.find(q=>q.variant===a.variant+1&&q.companion===-1)];
  start(pair,chats[nextChat++%chats.length],time)
 }
 function start(pair,lines,time){
  const lang=language();
  const active=scene={room:s.room,pair,cancel:null,language:lang};
  quietUntil=time+38;
  const args=i=>{const person=pair[i%2];return {text:campusLines[lines[i]][lang],lang,gender:person===s?s.avatar.gender:classmateLook(person.variant).gender,voiceId:person===s?'avatar':'npc:'+person.variant}};
  if(enabled())for(let i=0;i<lines.length;i++)prime(args(i));
  function turn(i){
   if(active!==scene)return;
   if(!enabled()||i>=lines.length){scene=null;caption(null);return}
   const person=pair[i%2],text=campusLines[lines[i]][lang];
   active.cancel=play({...args(i),enabled:true,live:()=>active===scene&&scene.room===s.room&&enabled()&&scene.language===language()&&scene.pair.every(p=>p===s||distance(p)<8),
    volume:s.room?1:Math.max(.26,.78-distance(person)*.085),
    start:()=>{if(active===scene)caption(person===s?s.avatar.name||['You','Kamu','Tú'][lang]:person.name,text)},
    done:result=>{if(active!==scene)return;if(result==='ok')turn(i+1);else{scene=null;caption(null)}}
   })
  }
  turn(0)
 }
 return {tick,reset}
}
