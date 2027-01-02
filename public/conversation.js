import {speak,stopSpeech,prime} from './speaker.js';
import {portrait} from './closet.js';
import {classmateLook,outfitColors} from './looks.js';
import {frameMeeting,canMeet,meetingLens} from './meeting.js';
import {icon} from './icons.js';
import {scenes} from './dialogue.js';
import {attachReply} from './replyInput.js';
import {chatScene} from './chatScene.js';

export const badge=look=>'<svg class="faceBadge" style="--base:'+outfitColors[look.outfit]+'" viewBox="0 0 48 46" aria-hidden="true">'+portrait(look)+'</svg>';
const $=id=>document.getElementById(id);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function createConversation({s,tr,lang,show,close,support,routeTo,enabled=()=>false,toggle=()=>{}}){
 const visits=new Map();
 function open({person,phase,place,buttons,note,decision,custom,mission,activity,game,ask,later,onDismiss}){
  if(!canMeet(s,person))return false;
  const cam=frameMeeting(s,person);
  const player=s.avatar.name||tr('You','Kamu','Tú'),name=person.name;
  const friend=classmateLook(person.variant),language=lang(),main=phase!=null;
  const prior=visits.get(name)||0;
  if(!main)visits.set(name,prior+1);
  const scene=chatScene({mission,phase,custom,stage:game?.stage,activity,lang:language,
   avatar:s.avatar.gender,friend:friend.gender,injured:s.injured,route:ask,
   canRoute:!!routeTo&&!s.room,variant:person.variant,visitNumber:prior});
  const words=(custom||scenes[phase])?.words;
  const plans=decision?.labels?.length===2?decision.labels:[words?.[1]?.[language],words?.[3]?.[language]];
  const yes=tr('Yes','Ya','Sí'),no=tr('No','Tidak','No');
  const finish=()=>{if(later)return later.act();onDismiss?.();close()};
  let lines=scene.intro,choice=null,serial=0,timer=0,panel=null,actions=[],detach=()=>{},stopInput=()=>{};
  const live=()=>s.meeting===cam&&panel===$('meetNames')&&canMeet(s,person);
  const cancel=()=>{clearTimeout(timer);serial++;stopInput();stopInput=()=>{};stopSpeech()};
  const lastLine=()=>lines.length-1;
  function select(i){
   if(!live())return;
   if(choice!==null){
    const action=actions[i];if(!action||action.disabled)return;
    cancel();detach();action.act(()=>draw());return
   }
   choice=i;lines=scene.answers[i];draw()
  }
  function draw(){
   cancel();detach();s.meeting=cam;
   actions=choice===null?[{label:yes},{label:no}]:
    !main&&choice===1?[{label:tr('See you','Sampai nanti','Hasta luego'),act:finish}]:
    scene.clinic?[{label:tr('Show the clinic','Lihat klinik','Ver la clínica'),act:()=>{finish();routeTo?.('zerfoss')}}]:
    buttons(scene.indices[choice]);
   const actionLabel=(b,i)=>'<button data-say="'+i+'" '+(b.disabled?'disabled':'')+'><span>'+safe(b.label)+
    (choice===null&&main&&plans[i]?'<small>'+safe(plans[i])+'</small>':b.note?'<small>'+safe(b.note)+'</small>':'')+'</span>'+(b.sub||'')+'</button>';
   const audioName=tr('Dialogue audio','Suara dialog','Voces');
   show('<div class="onSet" id="meetNames" aria-hidden="true"><div id="nameMe"></div><div id="nameThem"></div></div>'+
    '<section class="subtitles"><div class="subToolbar"><strong id="subWho"></strong><small>'+safe(place)+'</small>'+
    '<button id="chatSupport" aria-label="'+tr('Campus support','Bantuan kampus','Apoyo del campus')+'">'+icon('heart')+'</button>'+
    (choice===null?'':'<button id="chatReplay">'+tr('Change reply','Ubah jawaban','Cambiar respuesta')+'</button>')+
    '<button id="hearAgain" aria-label="'+tr('Replay conversation','Putar ulang percakapan','Repetir conversación')+'">↻</button>'+
    '<button id="hear" aria-label="'+audioName+'"></button></div>'+
    '<div class="speechLine" id="spokenLine" aria-live="polite"></div><div id="subStatus"></div>'+
    '<div class="speechActions" hidden>'+actions.map(actionLabel).join('')+'</div>'+
    (choice===null?'<details id="answerTools" hidden><summary>'+tr('Reply by voice or keyboard','Jawab lewat suara atau ketikan','Responder por voz o teclado')+'</summary><form id="replyInput" autocomplete="off"></form></details>':'')+'</section>','meetPanel');
   panel=$('meetNames');const dialog=panel?.closest?.('dialog'),mine=panel;
   const dismissed=()=>{if(!dialog.open&&mine===$('meetNames')){cancel();onDismiss?.()}};
   dialog?.addEventListener?.('close',dismissed,{once:true});
   detach=()=>dialog?.removeEventListener?.('close',dismissed);
   $('nameMe').textContent=player;$('nameThem').textContent=name;
   if(choice!==null)$('chatReplay').onclick=()=>{choice=null;lines=scene.intro;draw()};
   $('chatSupport').onclick=()=>{cancel();detach();support.open(null,draw)};
   let pos=0;
   const soundLabel=()=>{const el=$('hear');el.innerHTML=icon(enabled()?'sound':'mute');el.setAttribute('aria-pressed',enabled())};
   const args=([me,text,recording])=>({text,recording,lang:language,gender:me?s.avatar.gender:friend.gender,voiceId:me?'avatar':'npc:'+person.variant});
   const actionsEl=document.querySelector('.speechActions');
   function lineAt(i){
    if(!live())return;
    cancel();pos=i;const key=serial,valid=()=>live()&&key===serial;
    const [me,text]=lines[i],more=i<lastLine();
    cam.me=me;cam.until=0;
    const who=$('subWho'),box=$('spokenLine'),status=$('subStatus');
    who.innerHTML=badge(me?s.avatar:friend)+safe(me?player:name);
    const previous=lines[i-1];
    const context=main?(mission?.prompt?.[language]||note||activity?.prompt?.[language]||words?.[0]?.[language]):choice===0&&scene.indices[0]===-1?ask:null;
    box.innerHTML=(context?'<small class="storyNote">'+safe(context)+'</small>':'')+
     (previous?'<small>'+safe(previous[0]?player:name)+' · '+safe(previous[1])+'</small>':'')+'<span>'+safe(text)+'</span>';
    actionsEl.hidden=more;
    const tools=$('answerTools');
    if(tools){
     tools.hidden=more||choice!==null;tools.open=false;
     tools.ontoggle=()=>{
      stopInput();stopInput=()=>{};
      if(valid()&&tools.open&&!tools.hidden)stopInput=attachReply({root:$('replyInput'),options:actions,select,tr,lang,live:valid,hush:()=>{stopSpeech();cam.until=0}})
     }
    }
    status.innerHTML=more?'<div class="talkProgress"><span aria-hidden="true">'+lines.map((_,n)=>'<i class="'+(n<=i?'filled':'')+'"></i>').join('')+'</span><button id="skipLine">'+tr('Next line','Lanjut','Siguiente')+'</button>'+(lastLine()-i>1?'<button id="skipStory">'+tr('Skip to question','Ke pertanyaan','Ir a la pregunta')+'</button>':'')+'</div>':'';
    if(more)$('skipLine').onclick=()=>lineAt(i+1);
    const skip=$('skipStory');if(skip)skip.onclick=()=>lineAt(lastLine());
    if(enabled()&&more)prime(args(lines[i+1]));
    speak({...args(lines[i]),enabled:enabled(),live:valid,start:()=>{if(valid())cam.until=performance.now()+30000},done:result=>{
     if(!valid())return;cam.until=0;
     if(result==='unavailable'){
      const retry=document.createElement('button');retry.textContent=tr('Tap to hear this line','Ketuk untuk dengar dialog','Toca para escuchar');retry.onclick=()=>lineAt(i);status.append(retry);return
     }
     if(more)timer=setTimeout(()=>{if(valid())lineAt(i+1)},result==='ok'?160:Math.max(1800,Math.min(6200,50*text.length)))
    }})
   }
   soundLabel();
   $('hear').onclick=()=>{toggle();soundLabel();lineAt(pos)};
   $('hearAgain').onclick=()=>{if(!enabled()){toggle();soundLabel()}lineAt(0)};
   document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>select(Number(b.dataset.say)));
   if(enabled()){prime(args(lines[0]));for(const line of [...lines.slice(1),...scene.answers.flat()])prime(args(line))}
   lineAt(0)
  }
  draw();return true
 }
 function labels(engine){
  const m=s.meeting;
  if(!m)return;
  const view=meetingLens(m,innerWidth,innerHeight);

  for(const [el,o,speaker] of [[$('nameMe'),s,m.me],[$('nameThem'),m.person,!m.me]]){
   if(!el)continue;
   const p=engine.project(o.x,2.07,o.z);
   el.hidden=!p;if(!p)continue;
   el.style.left=Math.max(46,Math.min(view.width-46,p.x))+'px';
   el.style.top=Math.max(42,Math.min(view.height-35,p.y))+'px';
   el.classList.toggle('says',speaker)
  }
 }
 function greet(person,text,{me=false,done=()=>{},live=()=>true}={}){
  if(!enabled()||s.meeting){done('muted');return}
  const friend=classmateLook(person.variant).gender;
  return speak({text,lang:lang(),gender:me?s.avatar.gender:friend,
   voiceId:me?'avatar':'npc:'+person.variant,enabled:true,live,start:()=>{},done})
 }
 let reading=0;
 function readLines(lines,live,again=false){
  const session=++reading;
  if(again&&!enabled())toggle();
  const language=lang();if(enabled())for(const line of lines)prime({...line,lang:language});
  const read=i=>{
   if(session!==reading||!live()||!enabled()||!lines[i])return;
   const line=lines[i];
   speak({...line,lang:language,voiceId:line.voiceId||line.castBank||line.gender,enabled:true,live:()=>session===reading&&live()&&enabled(),start:()=>{},done:result=>{
    if(result==='muted'||result==='cancelled'||!live()||session!==reading||!lines[i+1])return;
    setTimeout(()=>read(i+1),result==='ok'?160:Math.min(5000,Math.max(1700,line.text.length*45)))
   }})
  };
  read(0)
 }
 return {open,labels,greet,readLines};
}
