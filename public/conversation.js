import {friendCheckIn} from './friendCheckIn.js';
import {missionOpening} from './studentDialogue.js';
import {opening,exchange,campusChat} from './exchanges.js';
import {speak,stopSpeech,prime} from './speaker.js';
import {portrait} from './closet.js';
import {classmateLook,outfitColors} from './looks.js';
import {frameMeeting,canMeet,meetingLens} from './meeting.js';
import {icon} from './icons.js';
import {scenes} from './dialogue.js';
import {attachReply} from './replyInput.js';

export const badge=look=>'<svg class="faceBadge" style="--base:'+outfitColors[look.outfit]+'" viewBox="0 0 48 46" aria-hidden="true">'+portrait(look)+'</svg>';
const $=id=>document.getElementById(id);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function createConversation({s,tr,lang,show,close,support,routeTo,enabled=()=>false,toggle=()=>{}}){
 function open({person,phase,place,buttons,note,decision,custom,mission,ask,friendship=0,followup,later,onDismiss,alreadyWaved=false}){
  if(!canMeet(s,person))return false;
  const cam=frameMeeting(s,person);
  const player=s.avatar.name||tr('You','Kamu','Tú'),name=person.name;
  const main=phase!=null;
  const d=custom||(main?scenes[phase]:null),words=d?.words.map(x=>x[lang()]);
  let lead=main?words[0]:null;
  let topic=d?.topic||'friends',level=0,activeOptions=[],messages=[];
  const wet=s.climate.weather==='rain'||s.climate.weather==='snow';
  const personal=[
   [tr('Mind looking at an assignment with me?', 'Boleh bantu lihat tugasku sebentar?', '¿Me ayudas a mirar una tarea?'),
    tr('Sure. What part is tripping you up? We can pick one question to take to your professor.', 'Coba lihat. Bagian mana yang bikin bingung? Kita pilih satu pertanyaan buat kamu bawa ke dosen.', 'Claro. ¿Qué parte te cuesta? Podemos preparar una pregunta para tu profe.'),'study'],
   [tr('Can we sit a minute? I’ve had a lot on my mind.', 'Bisa duduk sebentar? Aku lagi banyak pikiran.', '¿Nos sentamos? Tengo muchas cosas en la cabeza.'),
    tr('Of course. Do you want me to listen or help figure out where to start? We can just sit, too.', 'Bisa. Kamu mau aku dengarkan dulu atau bantu cari jalan keluarnya? Duduk diam juga boleh, kok.', 'Claro. ¿Prefieres que te escuche o que pensemos por dónde empezar? También podemos sentarnos en silencio.'),'feelings'],
   [tr('Have time for a break?', 'Ada waktu buat istirahat bareng?', '¿Tienes tiempo para descansar?'),
    wet?tr('Yes! Let’s find a spot indoors and warm up.', 'Boleh. Cari tempat berteduh dulu, yuk.', '¡Sí! Busquemos un lugar bajo techo.'):tr('A few minutes. Let’s walk under the trees before class.', 'Ada beberapa menit. Sebelum kelas kita jalan di bawah pohon, yuk.', 'Un rato. Paseemos bajo los árboles antes de clase.'),'friends']
  ];
  if(!main&&ask)personal.unshift([tr('I’m a little lost. Can you help?', 'Aku agak nyasar. Bisa bantu tunjukkan jalan?', 'Me perdí un poco. ¿Me ayudas?'),ask,'route']);
  if(!main)lead=wet&&!s.room?tr('Want to sit somewhere dry and talk?', 'Cari tempat berteduh sambil ngobrol, yuk?', '¿Buscamos un lugar seco para hablar?'):
   tr('I’ve got a few minutes before class. What’s up?', 'Masih ada waktu sebelum kelas. Ada apa?', 'Tengo un rato antes de clase. ¿Qué tal?');
  const friendGender=classmateLook(person.variant).gender;
  if(mission)messages.push(...missionOpening(mission,lang()));
  if(d?.intro)messages.push(...d.intro.map((line,i)=>[i%2===1,line[lang()]]));
  else if(main)messages.push(...opening(phase,lang()));
  if(!messages.length)messages.push([false,lead],...campusChat(phase,lang()));
  const story=messages;
  const checkIn=friendCheckIn({s,person,phase,friendship,alreadyWaved,tr,canRoute:!!routeTo});
  let turn=mission?null:checkIn.start;
  const exchangeLines=(mine,theirs)=>mine?[[true,mine],[false,theirs]]:[[false,theirs]];
  if(turn)messages=exchangeLines(turn.player,turn.answer);
  let pivot=messages.length,questionStart=0,clarified=false,detach=null;
  function endReply(){detach?.();detach=null}
  function clarify(){
   if(clarified||!followup)return;
   clarified=true;questionStart=messages.length;
   messages.push([true,followup.question],[false,followup.answer]);
   pivot=messages.length;draw(true)
  }
  let serial=0,delay=0,detachClose=()=>{};
  function reply(i){
   level=1;
   let mine=main?words[1+2*i]:personal[i][0];
   let other=main?words[2+2*i]:personal[i][1];
   if(!main)topic=personal[i][2]==='route'?'friends':personal[i][2];
   messages.push([true,mine],[false,other]);
   if(d?.tails?.[i])messages.push(...d.tails[i].map((line,n)=>[n%2===0,line[lang()]]));
   if(!main&&(topic==='study'||topic==='feelings')){
    const extended=exchange(topic,lang(),friendGender);
    if(lang()===1&&friendGender==='female'&&topic==='feelings'){
     messages.pop();
     messages.push([false,'Kita duduk sebentar, yuk. Mau cerita, atau mau aku temani dulu?'])
    }
    messages.push(...extended)
   }
   cam.reply=(!main&&ask)?i-1:i;
   draw(true);
  }
  const helpLink=()=>support.open(turn?turn.help||null:topic,()=>draw(false,true));
  function chooseTurn({next,id,label}){
   if(next==='support')return helpLink();
   if(next==='route'||next==='leave'){
    if(later)later.act();
    else{onDismiss?.();close()}
    if(next==='route')routeTo(id);
    return
   }
   if(next==='story'){
    turn=null;messages=story;pivot=messages.length;questionStart=0;
    return draw(true)
   }
   turn=checkIn[next];
   messages=exchangeLines(label,turn.answer);
   draw(false)
  }
  function draw(animate,quiet=false){
   if(!canMeet(s,person))return close();
   endReply();detachClose();clearTimeout(delay);serial++;stopSpeech();s.meeting=cam;
   if(turn){
    activeOptions=turn.options.map(o=>({label:o.label,glyph:o.id?'route':o.next==='support'?'heart':null,act:()=>chooseTurn(o)}));
   }else if(!level){
    activeOptions=(main?words.filter((_,i)=>i%2===1):personal.map(row=>row[0])).map((label,i)=>({label,note:decision?.labels[i],act:()=>reply(i)}));
    if(followup&&!clarified)activeOptions.push({label:followup.question,act:clarify});
    if(later)activeOptions.push(later)
   }else activeOptions=buttons(cam.reply);
   const html='<div class="onSet" id="meetNames" aria-hidden="true"><div id="nameMe"></div><div id="nameThem"></div></div>'+
    '<section class="subtitles"><div class="subToolbar"><strong id="subWho"></strong><small>'+safe(place)+'</small>'+
    '<button id="chatSupport">'+icon('heart')+tr('Support','Bantuan','Ayuda')+'</button>'+
    (level?'<button id="chatReplay">'+tr('Change reply','Ubah jawaban','Otra respuesta')+'</button>':'')+
    '<button id="hearAgain" title="'+tr('Replay','Putar ulang','Repetir')+'">↻</button>'+
    '<button id="hear" aria-label="'+tr('Dialogue audio','Suara dialog','Voces')+'"></button></div>'+
    '<div class="speechLine" id="spokenLine" aria-live="polite"></div><div id="subStatus"></div>'+
    '<div class="speechActions" hidden>'+activeOptions.map((b,i)=>'<button data-say="'+i+'" '+(b.disabled?'disabled':'')+'>'+'<b class="replyNumber">'+(i+1)+'</b>'+(b.glyph?icon(b.glyph):'')+'<span>'+safe(b.label)+(b.note?'<small>'+safe(b.note)+'</small>':'')+'</span>'+(b.sub||'')+'</button>').join('')+'</div><form id="replyInput" autocomplete="off" hidden></form></section>';
   show(html,'meetPanel');
   const panel=$('meetNames'),dialog=panel?.closest?.('dialog');
   if(onDismiss&&dialog?.addEventListener){
    const dismiss=()=>{
     if(dialog.open||$('meetNames')!==panel||!dialog.classList.contains('meetPanel'))return;
     endReply();clearTimeout(delay);serial++;onDismiss()
    };
    dialog.addEventListener('close',dismiss,{once:true});
    detachClose=()=>dialog.removeEventListener('close',dismiss)
   }
   $('nameMe').textContent=player;$('nameThem').textContent=name;
   $('chatSupport').onclick=helpLink;
   if(turn){
    // Show the complete exchange immediately and let replies interrupt audio.
    $('subWho').closest('.subtitles').setAttribute('data-check-in','');

   }
   if(level)$('chatReplay').onclick=()=>{messages.length=pivot;level=0;draw(false,true)};
   const soundLabel=()=>{$('hear').innerHTML=icon(enabled()?'sound':'mute');$('hear').setAttribute('aria-pressed',enabled())};
   soundLabel();
   const from=level?pivot:questionStart;let pos=animate&&!turn?from:messages.length-1;
   function select(i){
    const pick=activeOptions[i];
    if(pick&&!pick.disabled&&s.meeting===cam&&canMeet(s,person)){
     endReply();detachClose();stopSpeech();cam.until=0;pick.act(()=>draw(false,true))
    }
   }
   const doLine=(n,listen=true)=>{
    if(s.meeting!==cam||!$('spokenLine'))return;
    clearTimeout(delay);
    const key=++serial;
    pos=n;const [me,line,recording]=messages[n],more=n+1<messages.length;
    cam.me=me;cam.until=0;
    const who=$('subWho'),box=$('spokenLine'),status=$('subStatus');
    who.innerHTML=badge(me?s.avatar:classmateLook(person.variant))+safe(me?player:name);
    const routeNote=lang()===1&&!me&&ask&&line===ask;
    const spoken=routeNote?'Lihat titik emas di jalan itu, ya. Aku sudah tandai arah ke tujuanmu.':line;
    box.innerHTML=(!turn&&n===0&&note?'<small class="storyNote">'+safe(note)+'</small>':routeNote?'<small class="routeNote">'+safe(line)+'</small>':n>0?'<small>'+safe(messages[n-1][0]?player:name)+' · '+safe(messages[n-1][1])+'</small>':'')+'<span>'+safe(spoken)+'</span>';
    const length=messages.length-from;
    const caption=tr('Skip to choices','Ke pilihan','Ir a opciones');
    status.innerHTML=more?'<div class="talkProgress"><span aria-hidden="true">'+Array.from({length},(_,i)=>'<i class="'+(i<=pos-from?'filled':'')+'"></i>').join('')+'</span><button id="skipLine">'+tr('Next line','Lanjut','Siguiente')+'</button>'+(messages.length-n>2?'<button id="skipStory">'+caption+'</button>':'')+'</div>':!turn&&decision&&!level?'<div class="decisionPrompt">'+safe(decision.question)+'</div>':'';
    const actions=document.querySelector('.speechActions');
    endReply();actions.hidden=more;
    const live=()=>s.meeting===cam&&$('spokenLine')===box&&serial===key;
    const input=$('replyInput');
    input.hidden=more||!activeOptions.some(b=>!b.disabled);
    if(!input.hidden)detach=attachReply({root:input,options:activeOptions,select,tr,lang,live,hush:()=>{stopSpeech();cam.until=0}});
    if(turn)box.closest('.subtitles').scrollTop=0;
    const next=()=>{if(live()&&more)doLine(n+1)};
    if(more)$('skipLine').onclick=()=>{stopSpeech();next()};
    if($('skipStory'))$('skipStory').onclick=()=>{stopSpeech();doLine(messages.length-1,false)};
    if(!listen)return;
    if(turn){
     const voice=i=>{
      if(!live()||!enabled())return;
      const [mine,text]=messages[i];
      const gender=mine?s.avatar.gender:friendGender;
      speak({text,lang:lang(),gender,enabled:true,
       start:()=>{if(live()){cam.me=mine;cam.until=performance.now()+30000}},
       done:()=>{
        if(!live())return;
        cam.until=0;
        if(i+1<messages.length)delay=setTimeout(()=>voice(i+1),140)
       }})
     };
     voice(0);return
    }
    if(more&&enabled()){
     const [mine,text,recording]=messages[n+1];
     prime({lang:lang(),gender:mine?s.avatar.gender:friendGender,text,recording});
    }
    speak({text:spoken,recording,lang:lang(),gender:me?s.avatar.gender:friendGender,enabled:enabled(),
     start:()=>{cam.until=performance.now()+30000},
     done:result=>{
      if(!live())return;
      cam.until=result==='ok'?0:performance.now()+Math.min(4000,60*line.length);
      if(more){
       const pause=result==='ok'?(/[?]$/.test(spoken)?245:165):Math.max(1950,Math.min(7000,500+spoken.length*53));
       delay=setTimeout(next,pause);return
      }
      if(result==='unavailable'&&!decision)status.textContent=tr('Text only for this line.', 'Kalimat ini tersedia dalam teks.', 'Esta línea solo tiene texto.');
     }});
   };
   $('hear').onclick=()=>{toggle();soundLabel();stopSpeech();doLine(pos)};
   $('hearAgain').onclick=()=>{if(!enabled()){toggle();soundLabel()}doLine(turn?messages.length-1:from)};
   document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>select(Number(b.dataset.say)));
   doLine(pos,!quiet);
  }
  draw(true);return true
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
 function greet(person,text,{me=false,done=()=>{}}={}){
  if(!enabled()||s.meeting){done('muted');return}
  const friend=classmateLook(person.variant).gender;
  speak({text,lang:lang(),gender:me?s.avatar.gender:friend,
   enabled:true,start:()=>{},done})
 }
 return {open,labels,greet};
}
