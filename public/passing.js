import {canMeet} from './meeting.js';
import {badge} from './conversation.js';
import {classmateLook} from './looks.js';
import {campusLines} from './campusVoice.js';

const invites=['picnic','housing','first','travel'];
export function greeter({s,tr,lang,record,marked,active,closeToHost,talk,conversation}){
 let last=-100,previous=0,card,until=0,current=null,sequence=0,room,injured,replied=false,speechCancel=null;
 const player=()=>s.avatar?.name||tr('You','Kamu','Tú');
 const recent=new Map(),line=key=>campusLines[key][lang()];
 function dismiss(){
  if(typeof speechCancel==='function')speechCancel();speechCancel=null;
  if(current)current.waving=false;
  if(card)card.hidden=true;
  current=null
 }
 function exchange(p,mine,theirs,done){
  const turn=sequence;
  const valid=()=>p===current&&turn===sequence&&!s.meeting&&!s.incident;
  card.querySelector('strong').textContent=player()+' · '+mine;
  card.querySelector('span').textContent=p.name+' · '+theirs;
  if(!conversation?.greet){done?.();return}
  speechCancel=conversation.greet(p,mine,{me:true,live:valid,done:()=>{
   if(valid())speechCancel=conversation.greet(p,theirs,{live:valid,done:()=>{if(valid())done?.()}})
  }})
 }
 function passing(candidate,people,t,walked,waypoint){
  if(s.entry||s.onBus||s.meeting||s.drone||s.liftRide||s.mode!=='walk'||s.viewPreset||!walked||waypoint?.bus||(!s.room&&!s.injured&&closeToHost())){
   if(current)dismiss();return
  }
  if(previous>t)reset();previous=t;
  if(current){
   if(s.room!==room||injured!==!!s.injured||!marked(current)||!people.includes(current)||!canMeet(s,current)||t>until)dismiss();
   return
  }
  const p=candidate;
  if(t-last<10||s.y>.26||s.speed>5.35||!p||!people.includes(p)||!marked(p)||p.host||p.online||p.partner||!p.variant||!p.name||
     (recent.get(p.name)??-Infinity)+45>t||!canMeet(s,p))return;
  const x=p.x-s.x,z=p.z-s.z,d=Math.hypot(x,z);
  if(d<.36||x*Math.sin(s.yaw)-z*Math.cos(s.yaw)<.38*d||(!p.reader&&-x*Math.sin(p.yaw)+z*Math.cos(p.yaw)<-.15*d))return;
  if(!card){card=document.createElement('aside');card.id='walkGreeting';card.setAttribute('aria-live','polite');document.querySelector('#hud').append(card)}
  current=p;room=s.room;injured=!!s.injured;replied=false;last=t;until=t+16;s.waveUntil=t+1.75;p.waving=true;recent.set(p.name,t);
  const invite=invites[sequence++%invites.length];
  const offer=!injured&&active(invite);
  card.innerHTML=badge(classmateLook(p.variant))+'<div><strong></strong><span></span><nav><button></button><button></button></nav></div>';
  card.hidden=false;
  const [yes,no]=card.querySelectorAll('button');
  yes.textContent=tr('Yes','Ya','Sí');no.textContent=tr('No','Tidak','No');
  const available=()=>current===p&&!replied&&!s.meeting&&s.room===room&&canMeet(s,p);
  yes.onclick=()=>{
   if(!available())return;
   if(!injured)record(p,offer?invite:false);
   dismiss();talk(p,true)
  };
  no.onclick=()=>{
   if(!available())return;
   sequence++;replied=true;card.querySelector('nav').hidden=true;until=previous+12;
   exchange(p,line('later'),line('bye'),()=>{until=previous+1.2})
  };
  const topic=offer?'invite'+invite[0].toUpperCase()+invite.slice(1):'here';
  // Only the nearby NPC speaks spontaneously; the player speaks after choosing a reply.
  const theirs=line(injured?'clinicAsk':topic);
  card.querySelector('strong').textContent=p.name+' · '+theirs;
  card.querySelector('span').textContent=tr('Would you like to talk?','Mau mengobrol?','¿Quieres hablar?');
  const turn=sequence,live=()=>current===p&&turn===sequence&&!card.hidden&&!s.meeting&&!s.incident&&canMeet(s,p);
  speechCancel=conversation?.greet?.(p,theirs,{live})
 }
 function reset(){dismiss();recent.clear();last=-100;previous=0}
 return {passing,reset,dismiss}
}
