import {academicChallenge,stageDifficulty,openAcademicChallenge} from './academicChallenges.js';
import {registerClass} from './firstSemester.js';
import {dormWaypoint,tidyItem} from './dormActivity.js';
import {fieldForRole,studyProgram} from './studyPrograms.js';
import {missionCount,contextFor,esc,enroll} from './academicPath.js';
import {missionLimit,missionsFor,savedStage,startStage,academicStage,levelNumber,stageNames,stageLabel,nextFor,finalYear,migrateLevel,trackKey,switchTrack,advanceLevel,housingOptions} from './studentLevels.js';
import {boardMarkup,housingMarkup,pathCards,levelPoster} from './missionBoard.js';
import {profileLabel} from './enrollment.js';
import {createVitals} from './vitals.js';
import {drainTime,workCost,afterWork,recover} from './energy.js';
import {finishWork} from './workWeek.js';
import {createArrival} from './arrival.js';
import {jobs,handover} from './campusJobs.js';
import {collides} from './geography.js';
import {cash,savedWallet} from './savedWallet.js';
import {createFarewells} from './farewells.js';
import {storyGuide} from './storyGuide.js';
import {guideTip} from './yearbook.js';
import {portal,roomKey,building,roomName} from './doors.js';
import {studentClock,restUntilOpening,officesClosed,officeLocked,lunchTime,travelAdvice} from './missionState.js';
import {gateStart} from './geography.js';
import {dateLabel} from './climate.js';
import {tasks as basicTasks,taskById as basicById,daily,aims,quizzes} from './errands.js';
import {classmateLook} from './looks.js';
import {names as studentNames} from './crowd.js';
import {chapters,routes as classicRoutes,links} from './journeys.js';
import {playShift} from './shifts.js';
import {practice} from './practice.js';
import {bridgeWest,bridgeXY,bridgeUV,bridgeHeight,bridgeTrail} from './bridge.js';
import {clubEvent} from './clubs.js';
import {createPhone,campusStart,record,connect,average} from './phone.js';
import {findHost,canMeet,friendName,frameMeeting} from './meeting.js';
import {campusLines} from './campusVoice.js';
import {badge} from './conversation.js';
import {playKick} from './fieldgoal.js';
import {photos} from './credits.js';
import {icon} from './icons.js';
import {stories,challenges} from './stories.js';
import {byId,features} from './geography.js';
import {seasons,time,label} from './climate.js';
import {dailyRoutes,everyday,sourceLinks,rememberedDialogue} from './everyday.js';
import {greeter} from './passing.js';
import {friendQuestion} from './friendQuestions.js';
const tasks=[...basicTasks,...everyday];
const taskById={...basicById,...Object.fromEntries(everyday.map(a=>[a.id,a]))};
const routes={...dailyRoutes,...classicRoutes};
const $=s=>document.querySelector(s);
const blank=()=>({...campusStart(),notes:{},invited:false,step:0,route:null,trips:{},history:[],cross:0,errand:null,meal:74,today:[],tests:0,dateKey:null,replies:[],values:[78,0,0,25],log:[],elapsed:0,rested:false,conversations:[],position:null});
// The final meeting is on Alumni Lawn, distinct from the doors of Alumni Hall.
const lawn={feature:'lawn',name:'Alumni Lawn',spawn:[9,-332],door:[9,-332],yaw:Math.atan2(46,43),x:9,z:-332,a:0,w:3,d:3};
const location=a=>a.place==='admissions'?features.admissions:a.place==='alumni'?lawn:byId[a.place]||building(a.place);
const names={admissions:'Old Gym',alumni:'Alumni Lawn',ingram:'E. Bronson Ingram College',rand:'Sarratt Rand',library:'Central Library',rec:'Rec Center',commons:'The Commons Center',slc:'Student Life Center',stadium:'FirstBank Stadium',blair:'Blair School of Music'};
const locName=a=>a.office||a.p?.name||names[a.place]||roomName(location(a));
const cap=(n,i)=>i===3?cash(n):Math.max(0,Math.min(100,n));
export function updateValues(vals,delta){return vals.map((v,i)=>cap(v+delta[i],i))}
export function restorePosition(s,game,enter){
 const v=game.position;
 if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))return false;
 const [x,z,yaw]=v;
 const saved=game.interior,p=saved&&typeof saved.id==='string'&&building(saved.id);
 const door=p&&portal(p,v);
 const inside=door&&Math.hypot(door.x-x,door.z-z)<4&&[saved.x,saved.z,saved.yaw].every(Number.isFinite);
 // A re-modeled entrance may now occupy a previously saved path.
 let point=[x,z];
 if(collides(x,z,.32)&&!inside){
  point=null;
  search:for(let r=.5;r<=6;r+=.5)for(let k=0;k<16;k++){
   const a=k*Math.PI/8,tx=x+r*Math.sin(a),tz=z+r*Math.cos(a);
   if(!collides(tx,tz,.5)){point=[tx,tz];break search}
  }
  if(!point)return false;
 }
 Object.assign(s,{x:point[0],z:point[1],y:0,yaw,face:yaw,belowBridge:!!game.under,speed:0,steer:0,mode:'walk'});
 if(inside)enter?.(saved);
 return true;
}
export function createLife({clockNow=Date.now,chooseStudent,s,get,save,restoreRoom,show,close,start,tr,lang,back,fx,refresh,settings,conversation,support,callPolice,clearWay,notice,findWay,directory}){
 let worldTime=0;
 const farewells=createFarewells({s,tr,notice,conversation,now:()=>worldTime});
 let original=null,launching=false;
 let game=blank(),active=false,last='',saveAt=0,cachedClimate=null,paperworkStop=null;
 const choose=text=>typeof text==='string'?text:text[lang()];
 const word=k=>label(k,lang());
 const modeName=()=>tr('Student life','Kehidupan mahasiswa','Vida estudiantil');
 const stats=()=>[tr('Energy','Energi','Energía'),tr('Learning','Belajar','Estudio'),tr('Friends','Pertemanan','Amistad'),tr('Wallet','Uang saku','Dinero')];
 const marks=['energy','book','friends','wallet'];
 const duties={...jobs,bookstore:{...jobs.bookstore,p:building('bookstore')},alumni:{...jobs.alumni,p:byId.alumni},
  library:{place:'library',cover:'library.webp',title:['Extra library shift','Giliran tambahan di perpustakaan','Turno extra en la biblioteca']},
  rec:{place:'rec',cover:'student-life.webp',title:['Equipment desk','Meja peminjaman alat','Material deportivo']}
 };
 let lastProfile,lastStage,lastHome,program;
 const stage=()=>savedStage(game);
 const levelTitle=()=>tr('Level','Level','Nivel')+' '+levelNumber(game)+' · '+stageLabel(game,lang());
 const curriculum=()=>{
  if(!game.profile)return stories;
  if(lastProfile!==game.profile||lastStage!==stage()||lastHome!==game.home){
   lastProfile=game.profile;lastStage=stage();lastHome=game.home;program=missionsFor(game)
  }
  return program
 };
 const peer=i=>game.profile?studentNames[curriculum()[i].variant-1]:friendName(i);
 const total=()=>game.profile?missionLimit(game):chooseStudent?missionCount:stories.length;
 const club=()=>game.clubMeet&&!game.job&&game.club!=null;
 const path=()=>routes[game.route];
 const onRoute=()=>!!path()&&!game.errand&&!game.job&&!club();
 const focus=()=>taskById[game.errand]||(onRoute()?taskById[path().steps[game.trips[game.route]]]:null)||(!game.job&&!club()&&game.step>=total()?daily(clock()).find(q=>!game.today.includes(q.id)):null);
 const planned=()=>game.practiceDone?null:paperworkStop||focus()||duties[game.job]||(club()?clubEvent(game.club,game.clubChoices.at(-1)):curriculum()[game.step]);
 const nightTask={id:'night-arrival',p:gateStart,place:'admissions',title:['After-hours arrival','Kedatangan di luar jam layanan','Llegada fuera de horario'],
  goal:['Meet Maya on the lit walk at Old Gym.','Temui Maya di jalur terang dekat Old Gym.','Busca a Maya en el camino iluminado de Old Gym.']};
 function overnight(){
  if(!active||original||!game.profile||game.practiceDone||game.clinicStage||s.incident||s.room?.carePortal||!officesClosed(clock().hour))return false;
  const next=planned();
  if(!next)return false;
  return officeLocked(next.place,clock().hour)||officeLocked(roomKey(next.p),clock().hour)||
   !game.step&&!game.errand&&!game.job&&!game.route||game.route==='picnic'||arrival.pending();
 }
 const act=()=>overnight()?nightTask:planned();
 const showInvite=()=>!!game.invited&&lunchTime(clock().hour);
 const atPeabody=()=>!paperworkStop&&onRoute()&&game.route==='cross'&&game.trips.cross===1;
 const where=a=>a===nightTask?gateStart.name:atPeabody()&&a===taskById.exam?byId.peabodylib.name:locName(a);
 const phase=()=>overnight()?101:paperworkStop?100:focus()?21+tasks.indexOf(focus()):game.job==='library'?16:game.job?17:club()?18+game.club:game.profile&&!game.step&&act()?.place!=='admissions'?10:game.step;
 let host=null;
 function partner(){
  if(!active||!act())return null;
  const seq=phase();
  const dorm=act()?.roomKey&&act().roomKey===s.room?.dormKey;
  const inRoom=s.room?.level?s.room.id+'/'+s.room.level:s.room?.id;
  if(host?.seq!==seq||host?.place!==current()||host.inside!==inRoom){
   host={...findHost(overnight()?0:seq,current(),act()?.variant),seq,place:current(),inside:inRoom};
   if(overnight())host.name='Maya';
   else if(paperworkStop)host.name=paperworkStop.role;
   else if(act()?.conversationKey==='visa')host.name=act().place==='admissions'?tr('Admissions guide','Pendamping admisi','Guía de admisión'):tr('International student adviser','Penasihat mahasiswa internasional','Asesor internacional');
   if(inRoom&&(inRoom===targetRoom()||dorm)){
    const [x,z]=dorm?[0,-.55]:s.room.host;
    Object.assign(host,{x,z,spot:[x,z+1.85],angle:0,yaw:Math.PI,approach:0})
   }
  }
  return host
 }
 function go(){
  clearWay();close();
  if(s.room&&act())return notice(checkpoint()?.clue||goals(act()));
  if(act())notice(arrived()?tr('Face your friend to talk.','Hadap ke temanmu untuk mengobrol.','Mira a tu amigo para hablar.'):(checkpoint()?.name||partner().name+' · '+where(act()))+' · '+tr('Follow the gold dots','Ikuti titik emas','Sigue los puntos dorados'));
 }
 const current=()=>overnight()?gateStart:atPeabody()?byId.peabodylib:act()?.p||(act()?location(act()):null);
 const clock=()=>cachedClimate??=studentClock(game,clockNow());
 const storageKey='campusLife1';
 try{
  const g=JSON.parse(get(storageKey,'null'));
  if(g&&Array.isArray(g.log)&&g.log.every(i=>i===0||i===1)&&Array.isArray(g.values)&&Number.isInteger(g.step)&&g.step>=0&&g.step<=(g.profile?20:16)&&g.values?.length===4&&g.values.every(Number.isFinite)&&g.log?.length===g.step)game={...blank(),...g}
 }catch{}
 if(game.job&&!Object.hasOwn(duties,game.job))game.job=null;
 const wallet=savedWallet(get,save);
 wallet.load(game);
 if(game.profile){
  game.stage=stage();migrateLevel(game);
  if(!game.profile.studyKey&&s.avatar?.major?.startsWith('vu-')){
   const key=fieldForRole(s.avatar.major,game.profile.role),field=studyProgram(key);
   if(field)Object.assign(game.profile,{studyKey:key,program:field.program.name,school:field.program.schools[0]})
  }
  // Keep a ninth mission already recorded in an older journal intact.
  game.statusMission??=game.step<9;game.editionFrom??=game.step;game.difficultyFrom??=game.step
 }
 const hasSave=()=>Boolean(game.profile||game.profileDraft||game.step||game.position||game.arrival?.track);
 function resetDay(){
  if(game.dateKey===clock().dateKey)return;
  if(game.dateKey){game.conversations=[];game.today=[];game.values[0]=Math.max(70,game.values[0]);game.meal=Math.max(62,game.meal);game.comfort=Math.max(65,game.comfort);game.studyBreaks=[]}
  game.dateKey=clock().dateKey
 }
 resetDay();
 function saveGame(){
  if(launching)return;
  if(active&&s.y<4&&Number.isFinite(s.x+s.z+s.yaw)){game.position=s.onBus?.origin?.length===3?s.onBus.origin:s.room?.outside||[s.x,s.z,s.yaw];game.under=s.room?false:!!s.belowBridge;
   game.interior=s.room?{id:s.room.id,level:s.room.level,x:s.x,z:s.z,yaw:s.yaw}:null}
  if(!original){wallet.persist(game);save(storageKey,JSON.stringify(game))}vitals.sync(game,active&&!original);last='';
 }
 function healthVisit(finished){
  if(!active)return;
  if(game.profile){
   if(!finished&&game.visitCost==null){game.injuryDrain=Math.min(game.values[0],8);game.values[0]-=game.injuryDrain}
   if(finished){game.values[0]=cap(game.values[0]+(game.injuryDrain||0),0);delete game.injuryDrain}
  }
  if(!finished)game.visitCost=Math.min(12,game.comfort);
  game.comfort=cap(game.comfort+(finished?(game.visitCost??0):-game.visitCost),0);
  if(finished)delete game.visitCost;
  saveGame()
 }
 function beginScene(){
  cachedClimate=studentClock(game,clockNow());resetDay();
  // Earlier versions could save a student half-way along the old span.
  // Recover their progress using the real walkable surface, never a point under it.
  if(active&&focus()?.id==='bridge'&&!s.belowBridge&&bridgeHeight(s.x,s.z)>0){
   const [u,v]=bridgeUV(s.x,s.z);
   const seen=Math.abs(v)<=1.6&&u>=0?3:Math.abs(v)<=1.6&&u>=-24?2:1;
   if(seen>game.cross)game.cross=seen;
  }
  saveGame();refresh();
 }
 function clearPaperworkWalk(){
  if(!paperworkStop)return;
  paperworkStop=null;host=null;clearWay();if(active)beginScene()
 }
 function walkToPaperwork(station,detail,open){
  if(!active)return false;
  paperworkStop={...station,p:building(station.place),title:detail.title,goal:tr('Meet ','Temui ','Busca a ')+station.role+' · '+detail.title,open,id:'paperwork:'+detail.id};
  host=null;clearWay();beginScene();
  // The next task at the same desk may begin when the player is already with
  // the new host; across buildings, the real doorway & walking route apply.
  if(arrived())return open(),true;
  go();return true
 }
 function showPaperworkAction(html,staff,detail,inWorld,story){
  const person=inWorld?partner():null;
  if(inWorld&&(!person||!arrived()||!paperworkStop&&act()?.conversationKey!=='visa'))return go();
  if(inWorld){greetings.dismiss();s.meeting=frameMeeting(s,person)}
  const variant=person?.variant||story.variant,gender=classmateLook(variant).gender;
  const key=detail.id==='signed'?'visa1':detail.id==='vunet'?'account2':detail.id==='interview'?'here':detail.id==='booking'?'project2':detail.id==='cv'?'work2':['here','default1','compare'][variant%3];
  const greeting=campusLines[key][lang()];
  show(html.replace('<p id="stationLine"', '<small class="stationSpeech" id="stationSpeech"></small><p id="stationLine"'),inWorld?'meetPanel':'paperworkPanel');
  const container=document.getElementById('stationView');
  if(!inWorld&&container?.isConnected&&container.append&&typeof window.requestAnimationFrame==='function')
   import('./encounterRoom.js').then(m=>{if(container.isConnected)m.meetAtStation(container,variant,story.set)}).catch(()=>{});
  const speech=document.getElementById('stationSpeech');if(speech)speech.textContent=greeting;
  const live=()=>document.getElementById('stationSpeech')===speech&&(!inWorld||!!s.meeting);
  conversation.readLines?.([{text:greeting,gender,voiceId:'npc:'+variant}],live);

 }
 const arrival=createArrival({state:()=>game,show,tr,lang,save:saveGame,fx,walkTo:walkToPaperwork,clearWalk:clearPaperworkWalk,presentAction:showPaperworkAction});
 const phone=createPhone({s,arrival,callPolice,state:()=>game,tr,lang,show,close,fx,clock,refresh:()=>{clearWay();beginScene()},agenda,go,
  afterShift:(name,amount,cost=10)=>{
   const library=name==='Central Library';
   if(host?.seq===(library?16:17))farewells.leave(host);
   connect(game,{name:friendName(library?16:17)});saveGame();
   nextClue(name,[-cost,3,5,amount],library?'library.webp':'student-life.webp')
  },
  afterClass:(name,points)=>nextClue(name,[0,points,0,0],'library.webp'),
  missionName:()=>taskNow()?.title||(act()?((checkpoint()?.name||partner().name+' · '+where(act()))+' · '+choose(act().title)):''),
  settings,support,onGraduate:finale,directory,select});
 const vitals=createVitals({tr,lang,wallet:()=>phone.wallet(),rest:()=>phone.rest()});
 function meters(){const p=partner();return p?Math.hypot(s.x-p.x,s.z-p.z):0}
 function arrived(){
  if(!active||game.clinicStage||!act())return false;
  const via=checkpoint();
  return via?.dormObject?Math.hypot(s.x-via.x,s.z-via.z)<1.22:!via&&canMeet(s,partner());
 }
 function statLine(){
  return '<div class="statLine">'+game.values.map((v,i)=>'<span title="'+stats()[i]+'" aria-label="'+stats()[i]+' '+v+'">'+icon(marks[i])+'<b>'+(i===3?'$':'')+v+'</b><small>'+stats()[i]+'</small>'+(i!==3?'<em><i style="width:'+v+'%"></i></em>':'')+'</span>').join('')+'</div>'
 }
 function change(delta){
  return '<span class="effect">'+delta.map((v,i)=>v?'<span class="'+(v>0?'gain':'cost')+'" title="'+stats()[i]+'" aria-label="'+stats()[i]+' '+v+'">'+icon(marks[i])+(v>0?'+':'−')+(i===3?'$':'')+Math.abs(v)+'</span>':'').join('')+'</span>'
 }
 function backdrop(pic,top,title,cls=''){
  const src=photos.find(item=>item.path===pic);
  const credit=src&&src.license.startsWith('CC ')?'<small class="lifeCredit"><a href="'+src.source+'" target="_blank" rel="noopener">'+src.author.split(',')[0]+'</a> · <a href="'+src.licenseUrl+'" target="_blank" rel="noopener">'+src.license+'</a></small>':'';
  return '<div class="lifeImage '+cls+'" style="--art:url('+pic+')">'+credit+'<div class="eyebrow">'+top+'</div><h3>'+title+'</h3></div>'
 }
 function present(content){
  show(content,'lifePanel');
  $('#modal').scrollTop=0;
 }
 function seasonStrip(){
  const c=clock();return '<div class="todayStrip">'+icon(c.weather==='clear'?c.period:c.weather)+dateLabel(c,lang())+' · '+word(c.season)+' · '+c.degrees+'°C</div>'
 }
 function confirmReset(){
  present('<div class="lifeBody"><div class="eyebrow">'+modeName()+'</div><h3>'+tr('Start a new story?','Mulai cerita baru?','¿Empezar una historia nueva?')+'</h3><p>'+tr('This replaces your student story. Your wallet, purchases and passport stay with you.','Cerita mahasiswa yang tersimpan akan diganti. Saldo, barang yang dibeli, dan stempel paspor tetap tersimpan.','Se sustituirá tu historia actual. Conservarás el saldo, las compras y los sellos del pasaporte.')+'</p><div class="lifeButtons"><button class="neutral" id="cancelReset">'+tr('Cancel','Batal','Cancelar')+'</button><button class="primary" id="confirmReset">'+tr('Start over','Mulai ulang','Reiniciar')+'</button></div></div>');
  $('#cancelReset').onclick=active?agenda:welcome;
  $('#confirmReset').onclick=()=>{if(original)return back();game=wallet.restart(game,blank());cachedClimate=null;wallet.persist(game);save(storageKey,JSON.stringify(game));if(active){active=false;back()}welcome()};
 }
 async function launch(backTo=welcome){
  if(launching)return;
  if(!original&&chooseStudent&&!game.profile)return chooseStudent({game,tr,lang,show,back:backTo,
   saveDraft:p=>{game.profileDraft=p;saveGame()},
   done:p=>{
    enroll(game,p);migrateLevel(game);game.editionFrom=game.step;game.difficultyFrom=game.step;game.statusMission=game.step<9;game.stage=game.carried?savedStage(game):startStage(p);host=null;saveGame();
    return showLevel(()=>launch(backTo))
   }});
  if(!original&&game.profile&&game.step===total())return finale();
  if(!original&&!arrival.chosen())return arrival.choose(backTo,()=>launch(backTo));
  if(!original&&arrival.preflight())return arrival.start(backTo,()=>launch(backTo));
  launching=true;active=true;cachedClimate=null;last='';close();
  try{
   const ok=await start(modeName());
   if(!ok){active=false;return}
   host=null;s.first=false;s.pitch=-.125;s.zoom=1;
   if(!original)restorePosition(s,game,restoreRoom);
  }finally{launching=false}
  beginScene();
  if(original)return;
  if(overnight()){go();return}
  if(game.graduated&&!game.sawDiploma)return finale();
  if(atGate()&&[0,1].includes(game.mayaPlan)&&arrived())return resumeMaya(close);
  const resume=game.paperworkResume;
  if(arrival.pending())return arrival.start(close,go);
  if(arrival.needsCard())return arrival.followup(close,go);
  if(resume?.kind==='training')return arrival.train(resume.key,agenda,()=>{notice(tr('Training rehearsal complete','Simulasi pelatihan selesai','Práctica completada'));go()});
  if(resume?.kind==='job'&&jobs[resume.key])return arrival.apply(resume.key,go,agenda);
  if(resume?.kind==='arrival'||resume?.kind==='card'){delete game.paperworkResume;saveGame()}
  const k=storyEmployer();
  if(k&&arrival.progress(k))return arrival.apply(k,go,close)
 }
 function rehearse(){
  if(active)return;
  present(backdrop('rooms/peabodylib.webp','Student Life · '+tr('Practice','Latihan','Práctica'),'Peabody Library')+
   '<div class="lifeBody"><p>'+tr('From Old Gym, follow the gold trail to Peabody Library and walk up the steps to the door. Your avatar will tap the card automatically and walk in when the light turns green. Find Eli at a table in the first-floor café and face him to start the quiz. Practice won’t affect your saved story.','Dari gerbang Old Gym, ikuti titik emas ke Peabody Library. Naik tangga dan dekati pintu. Avatarmu akan otomatis menempelkan kartu ke pemindai, lalu berjalan masuk saat lampunya hijau. Cari Eli di meja kafe lantai satu dan hadap ke arahnya untuk mulai latihan kuis. Progres cerita utamamu tetap tersimpan.','Desde Old Gym, sigue las señales doradas hasta Peabody Library y sube las escaleras. Tu avatar acercará la tarjeta al lector automáticamente y entrará cuando la luz se ponga verde. Busca a Eli en una mesa de la cafetería del primer piso y ponte frente a él para practicar. Tu partida guardada no cambiará.')+'</p><button class="primary wide" id="beginEli">'+icon('walk')+tr('Start at Old Gym Gate','Mulai di Gerbang Old Gym','Empezar en la puerta de Old Gym')+'</button></div>');
  $('#beginEli').onclick=()=>{
   original=game;
   game=wallet.restart(original,{...blank(),route:'cross',trips:{cross:1}});launch().then(()=>{if(!active&&original){game=original;original=null}})
  }
 }
 function chapter(){
  if(game.profile)return levelTitle()+' · '+(game.step<total()?mission():total()+'/'+total());
  const i=Math.min(3,Math.floor(game.step/4));
  return game.step===total()?tr('Daily missions','Misi harian','Misiones diarias'):tr('Chapter ','Bab ','Capítulo ')+(i+1)+' / 4 · '+choose(chapters[i])
 }
 const shortName=q=>q.id==='breath'?'Student Wellbeing':q.id==='bridge'?tr('Peabody Bridge','Jembatan Peabody','Puente Peabody'):locName(q);
 function routeHeader(){
  if(paperworkStop)return tr('Practical task','Tugas praktik','Tarea práctica');
  return onRoute()?choose(path().title)+' · '+(game.trips[game.route]+1)+' / '+path().steps.length:
   focus()?tr('Side activity','Kegiatan tambahan','Actividad extra'):game.job?tr('Shift','Giliran kerja','Turno'):club()?tr('Club','Klub','Club'):chapter()
 }
 function clue(){
  if(overnight())return checkpoint()?.clue||choose(nightTask.goal);
  if(checkpoint()){
   const via=checkpoint();
   const context=onRoute()?choose(game.trips[game.route]?path().link:path().context):
    !focus()&&!game.job&&!club()&&game.step<total()?(game.profile?mainScene()?.why:choose(links[game.step])):'';
   return via.door&&context?context+' '+via.clue:via.clue
  }
  if(onRoute())return choose(game.trips[game.route]?path().link:path().context);
  if(!focus()&&!game.job&&!club()&&game.step<total())return (game.profile?mainScene()?.why:choose(links[game.step]));
  return act()?goals(act()):'';
 }
 const rowsFor=(key,idx=0)=>routes[key].steps.slice(idx).map(id=>{
  const q=taskById[id];
  return [studentNames[q.variant-1],key==='cross'&&id==='exam'?byId.peabodylib.name:shortName(q),choose(q.title)]
 });
 const invitation=()=>dailyRoutes[game.invited]?.everyday?game.invited:'picnic';
 const inviteLabel=()=>choose(dailyRoutes[invitation()].title);
 function memo(a){
  const i=game.notes?.[a.id];
  return i===0||i===1?choose(a.notes[i]):''
 }
 function sources(a){
  return a.links?.length?'<div class="vandySources">'+sourceLinks(a.links)+'</div>':''
 }
 function notes(){
  const saved=everyday.filter(q=>memo(q));
  return saved.length?'<details class="lifeNotes"><summary>'+tr('My notes','Catatanku','Mis notas')+' · '+saved.length+'</summary>'+
    saved.map(q=>'<section><b>'+choose(q.title)+'</b>'+memo(q)+sources(q)+'</section>').join('')+'</details>':''
 }
 // Keep the briefing and the actual branch tied to the same action.
 const actionFor=answer=>game.profile?answer:[1,2,3,4,6,7,9,10,11,13,14].includes(game.step)?1-answer:answer;
 const mainScene=()=>!overnight()&&!original&&!paperworkStop&&!focus()&&!game.job&&!club()&&game.step<total()?storyScene():null;
 function storyScene(){
  if(!game.profile)return storyGuide(game.step,lang());
  const a=curriculum()[game.step];
  return {title:choose(a.title),why:academicStage(stage())&&game.step<9&&!['yearGoal','tidy','dormTour'].includes(a.kind)?contextFor(game,curriculum(),game.step,lang()):choose(a.prompt),question:choose(a.prompt),
   goal:tr('Meet ','Temui ','Busca a ')+peer(game.step)+' · '+where(a),lesson:choose(a.outcomes)}
 }
 const mission=()=>tr('Mission ','Misi ','Misión ')+(game.step+1)+' / '+total();
 const academicCheck=(a=act())=>game.profile&&!original&&mainScene()?academicChallenge(stage(),game.profile?.year||1,game.step,a):null;
 // Admission, check-in and work belong to the same saved student as the campus story.
 const atGate=()=>game.step===0&&!!mainScene()&&(!game.profile||act()?.place==='admissions');
 const storyEmployer=()=>!original&&(game.profile?act()?.kind==='shift':[2,6].includes(game.step))&&mainScene()&&!arrival.approved(act().place)?act().place:null;
 function taskNow(){
  if(original)return null;
  if(overnight())return {title:choose(nightTask.title),text:choose(nightTask.goal),cta:tr('Find Maya','Temui Maya','Buscar a Maya')};
  if(paperworkStop)return {title:paperworkStop.title,text:paperworkStop.goal,cta:tr('Follow the gold path','Ikuti jalur emas','Sigue la ruta dorada')};
  if(arrival.pending())return {
   title:(game.profile?.visa==='active'?tr('Review status','Tinjau status','Revisa tu estado'):tr('Arrival report','Lapor kedatangan','Registro de llegada'))+' · ISSS',
   text:(atGate()&&game.profile?.visa!=='active'?tr('Meet Maya at Old Gym, then check in online.','Temui Maya di Old Gym, lalu laporkan kedatangan secara daring.','Busca a Maya en Old Gym y registra tu llegada en línea.')+' ':'')+arrival.next(),
   cta:tr('Complete check-in','Lapor kedatangan','Registrar llegada')};
  if(arrival.needsCard())return {title:tr('Your SSN card arrived','Kartu SSN tiba','Llegó tu tarjeta SSN'),
   text:tr('Your first pay is in your wallet. Now update your university and payroll records.','Upah pertama sudah masuk ke dompet. Sekarang perbarui data kampus dan penggajianmu.','Ya recibiste tu primer pago. Actualiza los registros de la universidad y de nómina.'),
   cta:tr('Update my records','Perbarui dataku','Actualizar mis datos')};
  const k=storyEmployer();
  if(k)return {title:jobs[k].office+' · '+jobs[k].title[lang()],
    text:tr('A shift is available. Finish your application and hiring paperwork, then follow the gold path to work.','Ada giliran kerja. Selesaikan lamaran dan berkas kerja, lalu ikuti jalur emas ke tempat kerja.','Hay un turno disponible. Completa la solicitud y los trámites, luego sigue el camino dorado hasta el trabajo.'),
    cta:arrival.progress(k)?tr('Resume application','Lanjutkan lamaran','Continuar solicitud'):tr('Apply for this shift','Lamar pekerjaan ini','Solicitar el puesto')};
  return null
 }
 function storyNotice(task,clickable=false){
  if(!task)return '';
  const tag=clickable?'button':'div';
  return '<'+tag+' class="storyNotice"'+(clickable?' id="storyTask"':'')+'>'+icon('studentid')+'<span><b>'+task.title+'</b>'+task.text+(clickable?'<b>'+task.cta+' →</b>':'')+'</span></'+tag+'>'
 }
 function proceed(done,backTo=agenda){
  if(paperworkStop){if(arrived())return paperworkStop.open();return go()}
  if(atGate()&&[0,1].includes(game.mayaPlan)&&arrived())return resumeMaya(backTo);
  if(arrival.pending())return arrival.start(backTo,()=>proceed(done,backTo));
  if(arrival.needsCard())return arrival.followup(backTo,()=>proceed(done,backTo));
  const k=storyEmployer();
  if(k)return arrival.apply(k,done,backTo);
  return done()
 }
 function briefCard(compact=false){
  const g=mainScene();
  if(!g)return '';
  const place=locName(curriculum()[game.step]);
  const first=atGate()&&!active;
  const instruction=first?tr('Walk straight through the gate along the gold dots. Face Maya to start talking.','Jalan lurus melewati gerbang mengikuti titik emas. Hadap ke Maya untuk mulai mengobrol.','Cruza la entrada siguiendo los puntos dorados. Mira a Maya para conversar.'):g.goal;
  const check=academicCheck();
  return '<section class="sceneBrief"><div class="sceneTag">'+icon('pin')+mission()+' &nbsp;·&nbsp; '+peer(game.step)+' · '+place+'</div><strong>'+g.title+'</strong><p>'+g.why+'</p>'+
   (act()?.domainLabel?'<span class="missionDifficulty" data-rank="0">'+esc(choose(act().domainLabel))+'</span>':'')+
   (check?'<span class="missionDifficulty" data-rank="'+check.rank+'">'+icon('book')+choose(check.label)+' · '+check.count+' '+tr('decisions','keputusan','decisiones')+'</span>':'')+
   (compact?'':'<em>'+g.question+'</em>')+'<div class="sceneHow">'+icon(first?'walk':'friends')+'<span>'+instruction+'</span></div></section>'
 }
 function guideEntry(i){
  const chosen=game.log[i];
  return '<article><b>'+String(i+1).padStart(2,'0')+'</b><div><strong>'+locName(curriculum()[i])+' · '+peer(i)+'</strong><p>'+guideTip(i,chosen,lang())+'</p><small>'+tr('My choice','Pilihanku','Mi decisión')+' · '+choose(curriculum()[i].choices[chosen][0])+'</small></div></article>'
 }
 function journal(expand=false){
  if(!game.step)return arrival.journal();
  if(game.profile){
   const archive=game.carried?'<p>'+tr('Credit from your previous story','Progres dari cerita sebelumnya','Progreso anterior')+' · '+game.carried+' / '+total()+'</p>':'';
   const pages=curriculum().slice(0,game.step).map((m,i)=>i<game.carried?'':'<article><b>'+(i+1)+'</b><div><strong>'+choose(m.title)+'</strong><p>'+choose(m.choices[game.log[i]][0])+'</p><small>'+peer(i)+' · '+where(m)+'</small></div></article>').join('');
   const schedule=game.classSchedules?.[stage()];
   const enrolled=schedule?'<p>'+tr('My enrolled class','Kelas yang saya ambil','Mi clase inscrita')+' · '+esc(schedule)+'</p>':'';
   return '<details class="myGuide" '+(expand?'open':'')+'><summary>'+icon('book')+tr('My story','Ceritaku','Mi historia')+' <span>'+game.step+' / '+total()+'</span></summary>'+enrolled+archive+pages+'</details>'+arrival.journal()
  }
  const pages=[];
  for(let j=0;j<game.step;j+=4)pages.push('<h4>'+choose(chapters[j/4])+'</h4>'+game.log.slice(j,j+4).map((_,k)=>guideEntry(j+k)).join(''));
  return '<details class="myGuide" '+(expand?'open':'')+'><summary>'+icon('book')+tr('My campus guide','Panduan kampusku','Mi guía del campus')+' <span>'+game.step+' / 16</span></summary>'+pages.join('')+'</details>'+arrival.journal()
 }
 function board(){
  const preview=!game.profile;
  const draft=game.profileDraft;
  const sample={step:0,editionFrom:0,stage:draft?.role?startStage({...draft,level:draft.role==='graduate'?'master':draft.role,status:draft.entryStatus==='new'?'new':'continuing'}):'visit',profile:draft?.role?{...draft,level:draft.role==='graduate'?'master':draft.role}:null};
  const view=preview?sample:game;
  return boardMarkup({game:view,missions:preview?missionsFor(view):curriculum(),lang:lang(),place:locName,preview})
 }
 function bindPaths(){
  if(!game.profile||game.step!==total())return;
  for(const next of nextFor(game)){
   const id='path-'+next,el=document.getElementById(id);
   if(el&&!el.disabled)el.onclick=()=>{if(document.getElementById(id)===el)return continueLevel(next)}
  }
 }
 function bindBoard(after){
  if(!game.profile)return;
  const grid=document.querySelector('.journeyBoard'),detail=document.querySelector('.journeyDetail');
  const reveal=on=>{if(grid&&detail){grid.hidden=on;detail.hidden=!on;(on?detail:grid).scrollIntoView?.({block:'start'})}};
  const backLevels=document.getElementById('allLevels');
  if(backLevels)backLevels.onclick=()=>{reveal(false);grid?.querySelector?.('[data-journey="'+levelNumber(game)+'"]')?.focus?.({preventScroll:true})};
  for(const el of document.querySelectorAll('[data-journey]'))el.onclick=()=>{
   const n=Number(el.dataset.journey),current=levelNumber(game);
   if(el.disabled)return;
   if(n===current+1&&game.step===total()&&nextFor(game).length===1)return continueLevel(nextFor(game)[0]);
   if(n>=current){reveal(true);if(n>current)detail?.querySelector?.('.pathCard:enabled')?.focus?.();return}
   const record=game.completedLevels[n-1];
   if(!record)return;
   const titles=record.titles;
   present('<div class="lifeBody"><h3>'+tr('Level','Level','Nivel')+' '+n+' · '+esc(stageLabel(record,lang()))+'</h3><p>'+tr('Completed','Selesai','Completado')+'</p>'+
    (titles?'<ol>'+titles.map(label=>'<li>'+esc(choose(label))+'</li>').join('')+'</ol>':'')+'<button id="returnLevels" class="primary">'+tr('All levels','Semua level','Todos los niveles')+'</button></div>');
   $('#returnLevels').onclick=after
  };
  bindPaths();
  const currentButton=document.getElementById('playBoardMission'),step=game.step;
  if(currentButton)currentButton.onclick=()=>{
   if(game.step!==step||document.getElementById('playBoardMission')!==currentButton)return;
   if(path()||game.errand||game.job||game.clubMeet)return setRoute(null);
   if(!active)return launch(after);
   return arrived()?activity():go()
  };
  const button=document.getElementById('chooseResidence');
  if(!button||!game.profile)return;
  button.onclick=()=>{
   const k=stage();
   present(housingMarkup(k,lang(),game.home));
   $('#homeBack').onclick=after;
   for(const id of housingOptions(k))$('#home-'+id).onclick=()=>{game.home=id;host=null;saveGame();after()}
  }
 }
 function setStudent(profile){
  if(original)return;
  if(!game.profile){
   enroll(game,profile);migrateLevel(game);game.stage=game.carried?savedStage(game):startStage(profile);
   game.editionFrom=game.step;game.difficultyFrom=game.step;game.statusMission=game.step<9
  }else{
   const next=startStage(profile),old=trackKey(stage(),game.profile),requested=trackKey(next,profile);
   if(old!==requested){
    switchTrack(game,next,profile);
    Object.assign(game,{route:null,errand:null,job:null,clubMeet:false,elapsed:0})
   }
   if(game.profile.track!==profile.track){
    const histories=game.arrivalHistory??={};
    histories[game.profile.track]=game.arrival;
    game.arrival=histories[profile.track]||{track:profile.track,steps:[],card:[]}
   }
   game.profile=profile
  }
  host=null;lastProfile=null;clearWay();saveGame();if(active)beginScene()
 }
 function showLevel(play){
  present(levelPoster({game,tr,pitch:profileLabel(game.profile,lang())+' · '+mission(),
   buttonId:null})+
   '<div class="lifeBody">'+board()+'</div>');
  bindBoard(()=>showLevel(play))
 }
 function entry(){
  if(chooseStudent&&!game.profile)return {
   pitch:tr('Choose your starting role to see your own mission board.','Pilih peran awalmu untuk melihat kartu misi yang akan kamu mainkan.','Elige tu rol inicial para ver tus misiones.'),
   content:storyNotice({title:tr('Your student profile','Profil mahasiswamu','Tu perfil de estudiante'),
    text:game.step?tr('Choose a profile to carry over your progress and wallet.','Pilih profil untuk membawa progres dan saldo ke cerita baru.','Elige un perfil para conservar tu progreso y saldo.'):tr('Choose your role and student background to begin.','Pilih peran dan latar mahasiswa untuk memulai cerita.','Elige tu rol y tu procedencia para empezar.')})+
   '<p class="savedLife">'+icon('wallet')+' $'+game.values[3].toFixed(2)+'</p>',
   caption:game.profileDraft?tr('Continue my profile','Lanjutkan profil','Continuar mi perfil'):tr('Create my profile','Buat profilku','Crear mi perfil')};
  if(game.profile&&game.step===total())return {pitch:profileLabel(game.profile,lang())+' · '+levelTitle(),content:'',caption:tr('Next level','Level berikutnya','Siguiente nivel')};
  const a=act(),main=mainScene();
  const pitch=game.profile?profileLabel(game.profile,lang())+' · '+chapter():tr('You’re new at Vanderbilt. Turn a wrong turn at Old Gym into a guide for the next class. Balance study, friendships, energy and money as you go.','Kamu mahasiswa baru Vanderbilt. Berawal dari tersesat di Old Gym, buat panduan untuk mahasiswa berikutnya. Jaga keseimbangan antara kuliah, pertemanan, energi, dan uang saku.','Acabas de llegar a Vanderbilt. Convierte un despiste en Old Gym en una guía para quienes lleguen después. Equilibra estudio, amistades, energía y dinero.');
  const content=main?briefCard(true):'<div class="sceneBrief"><div class="sceneTag">'+routeHeader()+'</div><strong>'+(a?choose(a.title):tr('Free time','Waktu bebas','Tiempo libre'))+'</strong>'+(a?'<p>'+where(a)+' · '+(onRoute()?choose(game.trips[game.route]?path().link:path().context):goals(a))+'</p>':'')+'</div>';
  if(!arrival.chosen())return {
   pitch:tr('Your acceptance letter has arrived. Choose who you’ll play, then follow their first year from arrival to campus work.','Surat penerimaanmu sudah tiba. Pilih peranmu, lalu jalani tahun pertama dari kedatangan hingga bekerja di kampus.','Llegó tu carta de admisión. Elige a quién interpretar y vive su primer año desde la llegada hasta el trabajo en el campus.'),
   content:storyNotice({title:tr('Student profile','Profil mahasiswa','Perfil de estudiante'),
    text:tr('F-1 and J-1 students prepare for travel, meet Maya and report to ISSS. Domestic students meet Maya directly.','Mahasiswa F-1 dan J-1 mengurus dokumen perjalanan, menemui Maya, lalu lapor ke ISSS. Mahasiswa domestik langsung menemui Maya.','Los estudiantes F-1 y J-1 preparan el viaje, conocen a Maya y se registran con ISSS. Los estudiantes nacionales conocen a Maya directamente.')}),
   caption:hasSave()?tr('Continue my story','Lanjutkan ceritaku','Continuar mi historia'):tr('Open my letter','Buka suratku','Abrir mi carta')};
  if(arrival.preflight())return {pitch:tr('Prepare for your flight to Nashville. Maya will meet you at Old Gym.','Siapkan perjalananmu ke Nashville. Maya menunggumu di Old Gym.','Prepara tu viaje a Nashville. Maya te espera en Old Gym.'),
   content:storyNotice({title:arrival.next(),text:tr('Arrival','Kedatangan','Llegada')+' · '+(arrival.displayCount()+1)+' / '+arrival.displayTotal()}),caption:tr('Continue my trip','Lanjutkan perjalanan','Continuar mi viaje')};
  return {pitch,content:storyNotice(taskNow())+content,caption:hasSave()?tr('Continue','Lanjutkan','Continuar')+' · '+(main?mission():routeHeader()):tr('Meet Maya at Old Gym','Temui Maya di Old Gym','Conoce a Maya en Old Gym')}
 }
 function welcome(){
  cachedClimate=studentClock(game,clockNow());resetDay();
  const saved=hasSave(),resume=act(),trips=game.trips;
  const main=!path()&&!game.errand&&!game.job&&!club()&&game.step<total();
  const buildingProfile=chooseStudent&&!game.profile;
  const chapterList=game.profile||buildingProfile?'':chapters.map((h,j)=>'<li class="'+(game.step>=4*j+4?'done':game.step>=4*j?'now':'')+'"><b>'+(game.step>=4*j+4?'✓':j+1)+'</b>'+choose(h)+'</li>').join('');
  const caption=buildingProfile?entry().caption:saved?tr('Continue','Lanjutkan','Continuar'):tr('Begin at Old Gym','Mulai di Old Gym','Empezar en Old Gym');
  const makeCards=onlyDaily=>Object.entries(routes).filter(([,r])=>!!r.everyday===onlyDaily).map(([key,r])=>{
   const done=game.history.includes(key),idx=trips[key]||0;
   const [name,place]=rowsFor(key,idx)[0];
   return '<button class="storyCard" style="--tint:'+r.color+'" data-scenario="'+key+'"><span class="storySign">'+icon(r.icon)+'</span><small>'+(idx?tr('Continue · 2/2','Lanjut · 2/2','Seguir · 2/2'):done?tr('✓ Play again','✓ Main lagi','✓ Repetir'):tr('2 stops','2 lokasi','2 paradas'))+'</small><strong>'+choose(r.title)+'</strong><span>'+name+' · '+place+'</span></button>'
  }).join('');
  show('<div class="storiesHome"><div class="eyebrow">'+modeName()+' &nbsp; / &nbsp; Nashville · '+time(clock().hour)+'</div><h3>'+tr('Road to graduation','Perjalanan menuju wisuda','Camino a la graduación')+'</h3>'+
    (game.profile?'':'<button id="playYear" class="continueBook"><div><small>'+(buildingProfile?tr('10–15 missions','10–15 misi','10–15 misiones'):routeHeader())+'</small><strong>'+caption+'</strong><span>'+(buildingProfile?tr('Choose your role and background','Pilih peran dan latar mahasiswa','Elige tu rol y tu procedencia'):resume?choose(resume.title)+' · '+where(resume):tr('Explore the campus','Jelajahi kampus','Explora el campus'))+'</span></div>'+icon('play')+'</button>')+
    (game.profile||buildingProfile?board():main?'<ol class="chapterTrail">'+chapterList+'</ol>'+briefCard(true):'')+(buildingProfile?'':journal())+
    '<details class="optionalRoutes" open><summary>'+tr('Optional stories','Cerita sampingan','Historias opcionales')+'</summary>'+
    '<div class="storyAlt">'+tr('Everyday life','Cerita sehari-hari','Vida cotidiana')+'</div><div class="storyGrid dayStories">'+makeCards(true)+'</div>'+
    '<div class="storyAlt">'+tr('Studies & wellbeing','Kuliah dan kesejahteraan','Estudios y bienestar')+'</div><div class="storyGrid">'+makeCards(false)+'</div></details>'+
    '<div class="storyFoot"><button id="introLook">'+badge(s.avatar)+tr('Customize avatar','Atur avatar','Personalizar avatar')+'</button>'+
    (path()||game.errand||game.job||club()?'<button id="mainBook">'+tr('Main story','Cerita utama','Historia principal')+' · '+game.step+'/'+total()+'</button>':'')+
    (saved?'<button id="resetYear">'+tr('Start over','Mulai ulang','Reiniciar')+'</button>':'')+
    '</div><small class="finePrint">'+tr('Move with the joystick or arrows. Progress saves in this browser.','Gunakan joystick atau tombol panah. Progres tersimpan di peramban ini.','Usa el mando o las flechas. El progreso se guarda en este navegador.')+'</small></div>','lifePanel journeyPanel');
  bindBoard(welcome);
  $('#introLook').onclick=()=>settings(welcome);
  if(!game.profile)$('#playYear').onclick=()=>active?agenda():launch();if(saved)$('#resetYear').onclick=confirmReset;
  if($('#mainBook'))$('#mainBook').onclick=()=>setRoute(null);
  for(const b of document.querySelectorAll('[data-scenario]'))b.onclick=()=>preview(b.dataset.scenario)
 }
 function preview(key){
  const r=routes[key],idx=game.trips[key]||0;
  const previewList=rowsFor(key).map(([who,p,title],j)=>'<li class="itinerary"><time>'+(j<idx?'✓':'0'+(j+1))+'</time><div><b>'+title+'</b><small>'+who+' · '+p+'</small></div></li>').join('');
  present(backdrop(r.cover,modeName(),choose(r.title))+'<div class="lifeBody"><p>'+choose(idx?r.link:r.context)+'</p><ol class="dayList">'+previewList+'</ol><p class="walkTips">'+
    (active?tr('Start from your current spot. Your main story is saved.','Mulai dari posisi terakhir. Cerita utamamu tetap tersimpan.','Sigue desde tu lugar actual. Tu historia se guarda.'):tr('Start at the Old Gym gate.','Mulai dari gerbang Old Gym.','Empieza en la entrada de Old Gym.'))+' '+
    tr('Follow the gold dots. At a marked door, your avatar automatically taps the card and walks in when the light turns green. Face your friend to talk.','Ikuti titik emas. Saat mendekati pintu bertanda, avatarmu otomatis menempelkan kartu ke pemindai dan berjalan masuk begitu lampunya hijau. Hadap ke temanmu untuk mengobrol.','Sigue los puntos dorados. Al acercarte a una puerta señalada, tu avatar pasa la tarjeta automáticamente y entra cuando la luz se pone verde. Ponte frente a tu amigo para hablar.')+
   '</p><div class="lifeButtons"><button id="otherStory" class="neutral">'+tr('Back','Kembali','Volver')+'</button><button id="startStory" class="primary">'+icon('walk')+tr('Start walking','Mulai berjalan','Empezar a caminar')+'</button></div></div>');
  $('#otherStory').onclick=welcome;$('#startStory').onclick=()=>setRoute(key)
 }
 function setRoute(key){
  if(paperworkStop)return go();
  game.route=key;if(key)game.trips[key]??=0;
  if(key===invitation())game.invited=false;
  game.errand=null;game.job=null;game.clubMeet=false;
  host=null;clearWay();
  if(active){beginScene();go()}else{saveGame();return launch()}
 }
 function targetRoom(){
  if(!active||overnight()||!act()||phase()===0||!paperworkStop&&focus()?.id==='bridge')return null;
  const id=roomKey(current());return building(id)?id:null
 }
 const exitHint=()=>s.room?.level?tr('Use the elevator to return to the entrance floor.','Naik lift ke lantai pintu masuk.','Vuelve en ascensor a la planta de entrada.'):
  tr('Walk toward the exit. The door will open and close automatically.','Berjalanlah ke pintu keluar. Pintu akan membuka dan menutup otomatis.','Camina hacia la salida. La puerta se abrirá y cerrará automáticamente.');
 function checkpoint(){
  if(!active||!act())return null;
  const id=targetRoom();
  if(s.room){
   if(act().roomKey&&s.room.id===id)return dormWaypoint(s,game,act(),lang());
   if(s.room.level){
    const spot=s.room.lift||s.room.exit;
    return {spot,x:spot[0],z:spot[1],via:true,door:true,name:tr('Elevator','Lift','Ascensor'),clue:exitHint()}
   }
   if(s.room.id===id)return null;
   const spot=s.room.exit,name=tr('Exit','Keluar','Salir')+' · '+s.room.name;
   const clue=exitHint()+' '+tr('Then walk to ','Lalu jalan ke ','Luego camina hacia ')+where(act())+'.';
   return {spot,x:spot[0],z:spot[1],via:true,door:true,name,clue}
  }
  if(!id)return overnight()?null:bridgeCheckpoint();
  const {spot,x,z}=portal(current()),name=tr('Enter','Masuk','Entrar')+' · '+where(act());
  const approach=tr('Walk to the door. Your avatar taps the card and walks in automatically.','Dekati pintu. Avatarmu akan otomatis menempelkan kartu dan berjalan masuk.','Acércate a la puerta. Tu avatar pasa la tarjeta y entra automáticamente.');
  const clue=approach+' '+(atPeabody()?tr('Find Eli in the first-floor café.','Cari Eli di kafe lantai satu.','Busca a Eli en la cafetería del primer piso.'):
   tr('Find ','Cari ','Busca a ')+partner().name+'.');
  return {spot,x,z,via:true,door:true,name,clue}
 }
 function bridgeCheckpoint(){
  if(!active||focus()?.id!=='bridge'||game.cross>=3)return null;
  const spot=[bridgeTrail[0],bridgeWest.spawn,bridgeXY(0)][game.cross];
  const name=['Stevenson · Godchaux','MRB III · '+tr('Terrace','Teras','Terraza'),tr('Cross 21st Avenue','Seberangi 21st Avenue','Cruza 21st Avenue')][game.cross];
  const clue=[
   tr('Find the path near Stevenson leading to Godchaux.','Cari jalan di sisi Stevenson menuju Godchaux.','Busca el camino de Stevenson hacia Godchaux.'),
   tr('Turn toward the covered terrace at MRB III. Stay on the upper walk.','Belok ke teras beratap di MRB III. Tetap di jalur atas.','Gira hacia la terraza cubierta de MRB III. Sigue arriba.'),
   tr('Cross above the road toward One Magnolia Circle.','Lintasi jembatan di atas jalan menuju One Magnolia Circle.','Cruza por encima de la calle hacia One Magnolia Circle.')
  ][game.cross];
  return {x:spot[0],z:spot[1],spot,name,clue,via:true}
 }
 function nextClue(label,delta,cover,doneTitle='',journey='',lesson=''){
  clearWay();host=null;
  if(game.profile&&!original)return celebrate(label,delta,cover,doneTitle,journey,lesson);
  const a=act(),via=checkpoint();
  const task=taskNow();
  if(task){
   present(backdrop(cover||'student-life.webp',doneTitle||modeName(),tr('Activity complete','Kegiatan selesai','Actividad completada'))+
    '<div class="lifeBody"><div class="outcome"><b>'+label+'</b>'+change(delta)+'</div>'+journey+(lesson?'<p>'+lesson+'</p>':'')+storyNotice(task)+
    '<button id="nextWalk" class="primary wide">'+task.cta+' →</button></div>');
   $('#nextWalk').onclick=()=>proceed(a?go:agenda);
   return
  }
  const heading=a?((via?.door?null:via?.name)||partner().name+' · '+where(a)):tr('Free time','Waktu bebas','Tiempo libre');
  const finished=!!doneTitle&&!onRoute()&&!focus()&&!game.job&&!club();
  const text=a?(finished?tr('Back to the main story. ','Kembali ke cerita utama. ','De vuelta a la historia principal. '):'')+clue():tr('Open your agenda for more activities.','Buka agenda untuk memilih kegiatan berikutnya.','Abre tu agenda para más actividades.');
  present(backdrop(cover||'student-life.webp',doneTitle||modeName(),tr('Activity complete','Kegiatan selesai','Actividad completada'))+
  '<div class="lifeBody"><div class="outcome"><b>'+label+'</b>'+change(delta)+'</div>'+
  journey+'<div class="nextLead"><small>'+tr('Next','Berikutnya','Siguiente')+' · '+routeHeader()+'</small><strong>'+heading+'</strong><p>'+(lesson?lesson+' '+(via?.door?via.clue:mainScene().question):text)+'</p></div>'+
  '<button id="nextWalk" class="primary wide">'+icon(a?'walk':'agenda')+(a?(s.room?tr('Keep walking','Lanjut berjalan','Seguir caminando'):tr('Follow the gold dots','Ikuti titik emas','Sigue los puntos dorados')):tr('My day','Buka agenda','Mi agenda'))+'</button></div>');
  $('#nextWalk').onclick=a?go:agenda
 }
 function dayList(){
  if(overnight())return [['Maya',gateStart.name,choose(nightTask.title)]];
  if(paperworkStop)return [[paperworkStop.role,paperworkStop.office,paperworkStop.title]];
  let rows=[];
  if(checkpoint()&&!checkpoint().door)rows.push(['',checkpoint().name,checkpoint().clue]);
  if(game.errand)rows.push([partner().name,where(act()),choose(act().title)]);
  if(game.job)rows.push([friendName(game.job==='library'?16:17),locName(duties[game.job]),choose(duties[game.job].title)]);
  if(game.clubMeet&&game.club!=null){const meet=clubEvent(game.club,game.clubChoices.at(-1));rows.push([friendName(18+game.club),locName(meet),choose(meet.title)])}
  if(path())return rows.concat(rowsFor(game.route,game.trips[game.route]));
  for(let i=game.step;i<Math.min(game.step+4,total());i++)rows.push([peer(i),locName(curriculum()[i]),choose(curriculum()[i].title)]);
  if(game.step>=total())for(const q of daily(clock()))if(q.id!==game.errand&&!game.today.includes(q.id))rows.push([studentNames[q.variant-1],locName(q),choose(q.title)]);
  return rows
 }
 function goals(a){
  if(checkpoint())return checkpoint().clue;
  if(a?.id==='bridge')return tr('Meet Maya on the Peabody side of the bridge.','Temui Maya di ujung jembatan sisi Peabody.','Encuentra a Maya al final del puente hacia Peabody.');
  if(atPeabody())return tr('Meet Eli at a café table and try a practice question.','Temui Eli di meja kafe dan coba satu soal latihan.','Busca a Eli en la cafetería y practica una pregunta.');
  if(a.goal)return choose(a.goal);
  if(club())return tr('Meet your club and choose a way to help.','Temui teman klub dan pilih cara membantu.','Encuentra a tu club y decide cómo ayudar.');
  if(game.job&&!['rec','library'].includes(game.job))return choose(jobs[game.job].hint);
  if(game.job)return game.job==='rec'?tr('Read the request and pack one bag for each team.','Baca permintaan tiap tim lalu siapkan tasnya.','Lee cada solicitud y prepara una bolsa para cada equipo.'):tr('Match book codes to the three readers.','Cocokkan kode buku dengan permintaan tiga peminjam.','Busca los códigos para los tres lectores.');
  return game.profile?choose(a.prompt):choose(aims[game.step])
 }
 function need(){
  if(game.errand||onRoute())return;
  if(game.meal<32)return 'meal';
  if(game.comfort<44||game.values[0]<19||(!game.profile&&[7,14].includes(game.step)&&!game.today.includes('breath')))return 'breath';
  if(game.job||club())return;
  if(!game.profile&&game.step===3&&game.tests===0&&!game.today.includes('exam'))return 'exam'
 }
 const office=()=>directory(agenda);
 function select(id){
  if(original||paperworkStop)return agenda();
  if(!taskById[id]||!active)return;
  if(focus()?.id!==id){
   if(id==='bridge'){game.route='cross';game.trips.cross=0;game.cross=0;game.job=null;game.clubMeet=false;game.errand=null}
   else game.errand=path()?.steps[game.trips[game.route]]===id&&!game.job&&!club()?null:id;
  }
  clearWay();host=null;beginScene();agenda()
 }
 function drop(){if(onRoute())game.route=null;game.errand=null;clearWay();host=null;beginScene();agenda()}
 function nightBrief(){
  const message=tr('Maya is doing the late welcome round at Old Gym. Check in with her before the offices open at 08:00.','Maya bertugas menyambut kedatangan malam di Old Gym. Temui dia sebelum kantor buka pukul 08.00.','Maya recibe a quienes llegan tarde en Old Gym. Habla con ella antes de que las oficinas abran a las 08:00.');
  present('<div class="missionSheet"><div class="eyebrow">'+time(clock().hour)+' · Old Gym</div><h3>'+choose(nightTask.title)+'</h3><p>'+message+'</p><p>'+travelAdvice(game,clock(),tr)+'</p><button class="primary wide" id="findNightGuide">'+(arrived()?tr('Talk to Maya','Bicara dengan Maya','Hablar con Maya'):choose(nightTask.goal))+'</button></div>');
  $('#findNightGuide').onclick=arrived()?activity:go;
 }
 function nightMeeting(){
  game.nightCheckin=clock().dateKey;saveGame();greetings.dismiss();
  const rest=()=>{
   close();restUntilOpening(game,clockNow());host=null;last='';clearWay();beginScene();go();
  };
  conversation.open({person:partner(),phase:101,place:'Old Gym',activity:nightTask,game,
   note:travelAdvice(game,clock(),tr),
   buttons:i=>[{label:i?tr('Keep exploring','Lanjut jelajah','Seguir explorando'):tr('Rest until 08:00','Istirahat sampai 08.00','Descansar hasta las 08:00'),act:i?close:rest}],
   later:{label:tr('Talk later','Bicara nanti','Hablar después'),act:close}});
 }
 function agenda(){
  if(overnight())return nightBrief();
  if(original){
   if(game.practiceDone){close();return notice(exitHint())}
   if(arrived())return activity();
   present('<div class="missionSheet"><div class="eyebrow">Peabody Library · Eli</div><h3>'+tr('Practice quiz','Latihan kuis','Práctica de examen')+'</h3><p>'+(checkpoint()?.clue||goals(act()))+'</p><button class="primary wide" data-close>'+tr('Keep walking','Lanjut berjalan','Seguir caminando')+'</button><button id="leaveSample" class="littleLink">'+tr('End practice','Akhiri latihan','Terminar práctica')+'</button></div>');
   $('#leaveSample').onclick=back;return
  }
  if(!active)return welcome();
  const a=act(),c=clock(),here=arrived(),n=need();
  const list=dayList();
  const brief=a&&!mainScene()?clue():'';
  const task=taskNow(),actionable=task&&(!arrival.pending()||!atGate()||arrival.count()>10||game.mayaPlan!=null);
  const note=tr('Friends you’ve met may wave. Walk on or choose Chat to ask for directions. Your current task stays on the list.','Kalau teman yang kamu kenal melambaikan tangan, kamu bisa terus berjalan atau pilih Ngobrol untuk bertanya arah. Misi tetap tersimpan.','Tus amistades pueden saludarte. Sigue caminando o elige Hablar para pedir indicaciones. Tu tarea seguirá aquí.');
  const body='<div class="missionSheet"><div class="eyebrow">'+dateLabel(c,lang())+' · '+time(c.hour)+'</div><h3>'+routeHeader()+'</h3>'+
   '<div class="nowWeather">'+icon(c.weather==='clear'?c.period:c.weather)+word(c.season)+' · '+word(c.weather)+' · '+c.degrees+'°C · '+tr('Monthly estimate','Perkiraan bulanan','Estimación mensual')+'</div>'+
   storyNotice(task,actionable)+briefCard()+
   (a?'<div class="currentMeet">'+badge(classmateLook(partner().variant))+'<div><b>'+(checkpoint()?.name||partner().name+' · '+where(a))+'</b><small>'+goals(a)+'</small></div></div>'+
   (brief&&brief!==goals(a)?'<p class="brief">'+brief+'</p>':'')+
   '<div class="lifeButtons">'+(here?'<button class="primary" id="reach">'+icon('friends')+tr('Talk to ','Ajak bicara ','Hablar con ')+partner().name+'</button>':'<button id="walkThere" class="primary">'+icon('walk')+tr('Follow path','Ikuti jalur','Seguir ruta')+'</button>')+'</div>'+
   (game.errand||onRoute()?'<button id="dropErrand" class="littleLink">'+tr('Leave this errand for later','Tunda kegiatan ini','Dejar esta actividad para después')+'</button>':''):'<p>'+tr('Today’s list is clear. Keep exploring or try any activity below.','Daftar hari ini sudah selesai. Kamu bisa terus menjelajah atau pilih kegiatan di bawah.','Terminaste la lista de hoy. Sigue explorando o prueba otra actividad.')+'</p>')+
   (game.profile?board():list.length>1?'<h2>'+tr('Up next','Setelah ini','A continuación')+'</h2><ol class="dayList">'+list.slice(1).map(([who,p,title],i)=>'<li><time>0'+(i+2)+'</time><div><b>'+title+'</b><small>'+who+' · '+p+'</small></div></li>').join('')+'</ol>':'')+
   (showInvite()?'<button id="lawnInvite" class="neutral wide">'+icon('friends')+tr('Invitation','Ajakan teman','Invitación')+' · '+inviteLabel()+'</button>':'')+journal()+notes()+
   (s.walletOpen?'<button class="neutral wide lifeWallet" id="lifeWallet">'+icon('wallet')+tr('Wallet & purchases','Dompet dan belanja','Cartera y compras')+' · $'+game.values[3]+'</button>':'')+
   '<small class="dailyNote">'+note+'</small><button class="neutral wide" id="pickStory">'+icon('book')+tr('Choose a situation','Pilih situasi lain','Elegir otra situación')+'</button>'+
   '<h2>'+tr('What do you need?','Kamu butuh apa?','¿Qué necesitas?')+'</h2>'+
   '<div class="wellMeters"><span>'+tr('Fullness','Kenyang','Saciedad')+' '+game.meal+'%</span><span>'+tr('Mood','Suasana hati','Ánimo')+' · '+phone.mood()+'</span></div>'+
   (n?'<button class="dailyAdvice" id="needToday">'+icon(n==='meal'?'cup':n==='breath'?'heart':'book')+'<span>'+(
    n==='meal'?tr('Getting hungry? Meet Maya at Rand. You can eat a packed lunch for free.','Mulai lapar? Temui Maya di Rand. Bawa bekal kalau ingin berhemat.','¿Tienes hambre? Busca a Maya en Rand. Puedes comer lo que trajiste.'):
    n==='breath'?tr('Feeling the pressure? Meet Maya at the Center for Student Wellbeing before your next task.','Mulai kewalahan? Temui Maya di Center for Student Wellbeing sebelum melanjutkan tugas.','¿Sientes presión? Busca a Maya en el Center for Student Wellbeing antes de continuar.'):
    tr('Want to study after work? Try a practice question with Eli at Central Library.','Mau belajar setelah bekerja? Coba satu soal latihan bersama Eli di Central Library.','¿Quieres estudiar después del turno? Practica con Eli en Central Library.'))+'</span>›</button>':'')+
   '<div class="dailyTasks">'+[...basicTasks].sort((a,b)=>Number(b.id===n)-Number(a.id===n)).map(q=>'<button data-errand="'+q.id+'" aria-pressed="'+(focus()?.id===q.id)+'"><b>'+(game.today.includes(q.id)?'✓ ':'')+choose(q.title)+'</b><small>'+studentNames[q.variant-1]+' · '+where(q)+'</small></button>').join('')+'</div>'+
   (arrival.trainingOptions().length&&!paperworkStop?'<button id="rehearseTraining" class="neutral wide">'+icon('portfolio')+tr('Work authorization rehearsals · ','Simulasi izin kerja · ','Práctica de permiso laboral · ')+arrival.trainingOptions().join(' / ').toUpperCase()+'</button>':'')+
   '<button id="readServices" class="neutral wide">'+icon('heart')+tr('Campus services and contacts','Fungsi dan kontak layanan kampus','Guía de servicios')+'</button>'+
   '<small class="dailyNote">'+tr('These are game meetings. Check actual campus hours before visiting.','Ini jadwal permainan. Periksa jam buka resmi sebelum berkunjung langsung.','Reuniones ficticias. Consulta los horarios reales antes de ir.')+'</small>'+statLine()+
   '<div class="lifeFooter"><button id="agendaPhone">'+tr('Phone','Ponsel','Móvil')+'</button>'+(game.step===total()?'<button id="recap">'+tr('Milestones','Pencapaian','Logros')+'</button>':'')+'<button id="freeExit">'+tr('Save & exit','Simpan dan keluar','Guardar y salir')+'</button><button id="resetYear">'+tr('Start over','Mulai ulang','Reiniciar')+'</button></div></div>';
  present(body);bindBoard(agenda);
  if(actionable)$('#storyTask').onclick=()=>proceed(go);
  $('#agendaPhone').onclick=phone.open;
  if(showInvite())$('#lawnInvite').onclick=()=>preview(invitation());
  if(s.walletOpen)$('#lifeWallet').onclick=()=>s.walletOpen();
  $('#readServices').onclick=office;
  if($('#rehearseTraining'))$('#rehearseTraining').onclick=()=>arrival.trainingMenu(agenda,()=>{notice(tr('Training rehearsal complete · saved in your journal','Simulasi pelatihan selesai · tersimpan di jurnal','Práctica completada · guardada en tu diario'));go()});
  if(n)$('#needToday').onclick=()=>select(n);
  if(a){
   if(!here)$('#walkThere').onclick=go;
   else $('#reach').onclick=activity;
  }
  $('#pickStory').onclick=welcome;
  if(game.errand||onRoute())$('#dropErrand').onclick=drop;
  if(game.step===total())$('#recap').onclick=finale;
  for(const b of document.querySelectorAll('[data-errand]'))b.onclick=()=>select(b.dataset.errand);
  $('#resetYear').onclick=confirmReset;$('#freeExit').onclick=back;
 }
 function quiz(q,done){
  const r=quizzes[onRoute()&&game.route==='writing'?1:onRoute()&&game.route==='cross'?2:game.tests%quizzes.length],w=i=>choose(r[i].split('|'));
  present('<div class="missionSheet"><div class="eyebrow">Eli · '+where(q)+'</div><h3>'+choose(q.title)+'</h3><p>'+w(0)+'</p><div id="quizBtns">'+[0,1].map(i=>'<button class="neutral wide" data-answer="'+i+'">'+w(i+1)+'</button>').join('')+'</div><p id="quizNote" role="status">'+tr('Pick one answer. You can try again.','Pilih satu jawaban. Boleh coba lagi.','Elige una respuesta. Puedes repetir.')+'</p><button id="quizHelp" class="littleLink">'+tr('Study support','Bantuan belajar','Apoyo académico')+'</button><button class="primary wide" hidden id="quizDone">'+tr('Finish','Selesai','Terminar')+'</button></div>');
  $('#quizHelp').onclick=()=>support.open('study',()=>quiz(q,done));
  const all=document.querySelectorAll('[data-answer]');
  for(const b of all)b.onclick=()=>{
   const right=+b.dataset.answer===r[4];
   b.disabled=true;b.classList.add(right?'passed':'missed');
   $('#quizNote').textContent=(right?tr('Exactly. ','Tepat. ','Así es. '):tr('Try again. ','Coba lagi, ya. ','Inténtalo otra vez. '))+w(3);
   if(right){for(const o of all)o.disabled=true;$('#quizHelp').hidden=true;$('#quizDone').hidden=false;$('#quizDone').onclick=()=>{game.tests++;done()}}
  }
 }
 function errandChoice(a,i,person){
  const delta=a.effect.slice(),cover=onRoute()?path().cover:({meal:'visits/25.jpg',exam:'library.webp',bridge:'peabody.webp',draft:'library.webp',alum:'kirkland.webp'})[a.id];
  let outcome='';
  const next=()=>{
   if(act()!==a||!arrived())return;
   farewells.leave(person);
   const first=!game.today.includes(a.id);
   if(a.everyday)game.notes={...game.notes,[a.id]:i};
   if(first){game.today.push(a.id);connect(game,person)}
   const before=game.values;
   const d=delta.slice();if(!first){d[1]=0;d[2]=0}
   if(d[3])record(game,d[3],a.title);
   game.values=updateValues(game.values,d);
   if(['meal','breath','move','picnic'].includes(a.id))recover(game);
   game.comfort=cap(game.comfort+(['breath','move'].includes(a.id)?25:6),0);
   game.meal=a.id==='meal'?100:a.id==='picnic'&&game.notes.invite===0?Math.min(100,game.meal+35):Math.max(0,game.meal-3);
   if(a.everyday)game.elapsed+=a.id==='picnic'?10:5;
   let completed='';
   if(onRoute()){
    const r=path(),key=game.route;
    if(++game.trips[key]>=r.steps.length){
     completed=choose(r.title)+' · 2 / 2';if(!game.history.includes(key))game.history.push(key);
     game.trips[key]=0;game.route=null;
    }
   }
   if(a.id==='bridge'){
    // Include the library promised by Maya even for an old save or a daily bridge activity.
    game.cross=0;
    if(!game.route&&!game.job&&!club()&&!i){game.route='cross';game.trips.cross=1}
   }
   game.errand=null;host=null;beginScene();fx('bell');
   if(original&&a.id==='exam'){
    game.practiceDone=true;host=null;last='';
    present(backdrop('rooms/peabodylib.webp','Peabody Library',tr('Quiz complete','Kuis selesai','Prueba terminada'))+'<div class="lifeBody"><p>'+tr('Eli · Good work. For our next session, let’s book a group space or meet here again. The reading rooms are for silent study.','Eli · Sip, kuisnya beres. Lain kali kita bisa pesan ruang kelompok atau ketemu lagi di kafe ini. Ruang baca untuk belajar tenang.','Eli · ¡Bien hecho! La próxima vez podemos reservar una sala de grupo o volver aquí. Las salas de lectura son para estudiar en silencio.')+'</p><button class="primary wide" id="finishSample">'+tr('Walk to the exit','Jalan ke pintu keluar','Camina a la salida')+'</button></div>');
    $('#finishSample').onclick=()=>{close();notice(exitHint())};return
   }
   nextClue(outcome||choose(a.actions[i]),game.values.map((v,j)=>v-before[j]),cover,completed,
     a.everyday?'<p class="sidestory">'+memo(a)+'</p>'+sources(a):'');
  };
  const answers=[{label:a.id==='meal'&&i?tr('Find an affordable lunch','Cari makan sesuai anggaran','Busca un almuerzo económico'):choose(a.actions[i]),glyph:'check',act:()=>{
   if(a.everyday)return next();
   if(a.id==='exam')return quiz(a,next);
   practice({key:a.id,i,tr,show,person,where:where(a),balance:game.values[3],back:activity,done:(result,cost=0)=>{delta[3]=-cost;outcome=result;next()}})
  }}];
  if(a.id!=='bridge')answers.push({label:tr('Campus support','Bantuan kampus','Apoyo del campus'),glyph:'heart',act:()=>support.open(a.topic,activity)});
  return answers
 }
 function resumeMaya(backTo){
  const selected=game.mayaPlan;
  return arrival.start(backTo,()=>{
   if(atGate()&&arrived()&&game.mayaPlan===selected)finish(selected);
   else agenda()
  })
 }
 function activity(){
  if(!act())return agenda();
  if(!arrived())return agenda();
  if(overnight())return nightMeeting();
  if(paperworkStop)return paperworkStop.open();
  const a=act(),person=partner();
  if(atGate()&&[0,1].includes(game.mayaPlan))return resumeMaya(agenda);
  if(!original&&arrival.pending()&&(!atGate()||arrival.count()>10))return arrival.start(agenda,activity);
  if(!original&&arrival.needsCard())return arrival.followup(agenda,activity);
  if(a.conversationKey==='visa'&&game.profile&&!original&&!arrival.pending()){
   return arrival.reviewMission(a,{role:person.name,office:where(a)},agenda,()=>{if(act()===a&&arrived())finishMission(a,0)})
  }
  if(game.job&&!focus()&&!['library','rec'].includes(game.job))return phone.shift();
  if(a.kind==='tidy'&&a.roomKey){
   const point=checkpoint();
   if(!point?.dormObject)return;
   const complete=tidyItem(s,game,a,point.dormObject);
   saveGame();last='';if(complete)return finishMission(a,0);
   fx('tap');notice(point.name+' ✓');return
  }
  const goBack=()=>activity();
  let reply;
  const buttons=i=>{
   reply=i;
   if(focus())return errandChoice(a,i,person);
   if(club()){
    const delta=i?[0,1,8,0]:[0,5,4,0];
    return [{label:choose(a.actions[i]),sub:change(delta),act:()=>{
     if(!club()||game.outings.includes(clock().dateKey)||!arrived())return;
     farewells.leave(person);
     game.outings.push(clock().dateKey);game.clubChoices.push(i);game.clubMeet=false;
     connect(game,person,2);game.values=updateValues(game.values,delta);
     game.elapsed+=75;game.comfort=cap(game.comfort+7,0);beginScene();fx('bell');
     nextClue(choose(a.actions[i])+' · '+person.name,delta,a.cover);
    }}]
   }
   if(game.job)return [{label:game.values[0]<10?tr('Take a break first','Istirahat dulu','Descansar primero'):tr('Start the shift','Mulai bekerja','Iniciar turno'),glyph:'portfolio',act:phone.shift}];
   // Each answer leads to the action the two students actually agreed on.
   if(game.profile&&!original)return careerChoice(a,i);
   const chosen=actionFor(i);
   const list=a.choices.map(([text,delta],index)=>{
    const reason=game.values[0]+delta[0]<0?tr('Rest first','Istirahat dulu','Descansa primero'):game.values[3]+delta[3]<0?tr('Not enough money','Uang tidak cukup','Falta dinero'):'';
    const kick=!index&&game.step===3;
    return {label:!original&&arrival.pending()?tr('Check in with ISSS, then continue','Lapor ke ISSS, lalu lanjutkan','Registrarme con ISSS y continuar'):kick?tr('Try a field goal with Amara','Coba tendangan bersama Amara','Intentar un gol con Amara'):choose(text),disabled:!!reason,note:reason,sub:change(delta),glyph:!index&&(a.challenge||kick)?'gamepad':null,act:()=>{
     if(!original&&arrival.pending()){
      game.mayaPlan=chosen;saveGame();
      return arrival.start(agenda,()=>list[0].act())
     }
     if(delta[3]>0&&!original&&!arrival.ready(a.place))return arrival.apply(a.place,()=>list[0].act(),agenda);
     game.replies[game.step]=reply;
     if(kick)playKick({tr,show,back:goBack,done:n=>{game.kicks=n;finish(0)}});
     else if(!index&&game.step===6)playShift({place:'rec',show,tr,back:goBack,done:()=>finish(0)});
     else if(!index&&a.challenge)challenge();
     else if([2,4,6,8,12,14].includes(game.step)||game.step===7&&index){
      practice({key:game.step,i:index,tr,show,person,where:where(a),back:activity,done:()=>finish(index)})
     }else finish(index)
    }}
   }).filter((_,j)=>j===chosen);
   if(list[0].disabled&&game.values[3]+a.choices[chosen][1][3]<0){
    list.push({label:choose(a.choices[1][0]),glyph:'cup',act:()=>{game.replies[game.step]=reply;finish(1)}})
   }else if(list[0].disabled)list.push({label:tr('Rest for a bit','Istirahat sebentar','Descansar un poco'),glyph:'energy',act:()=>{game.values[0]=cap(game.values[0]+20,0);game.comfort=cap(game.comfort+8,1);game.elapsed+=75;beginScene();activity()}});
   return list
  };
  const note=original?tr('Practice together at the café.','Latihan bersama di kafe.','Practiquen en la cafetería.'):onRoute()&&game.trips[game.route]===1?choose(path().link):
    !focus()&&!game.job&&!club()&&game.step>0?(game.profile?mainScene()?.why:choose(links[game.step])):'';
  const prior=a.everyday&&onRoute()&&game.trips[game.route]===1?taskById[path().steps[0]]:null;
  const dialogue=prior?rememberedDialogue(a,game.notes?.[prior.id],clock()):a.dialogue;
  greetings.dismiss();
  const later={label:tr('Can we talk later?','Kita ngobrol nanti, ya?','¿Hablamos luego?'),act:()=>{
   farewells.leave(person,{later:true});
   close();
  }};
  const scene=mainScene();
  const intro=atGate()&&arrival.pending()&&game.profile?.visa!=='active'?tr('Maya reminds you to report your arrival online before heading to Rand.','Maya mengingatkanmu untuk lapor kedatangan secara daring sebelum pergi ke Rand.','Maya te recuerda registrar tu llegada en línea antes de ir a Rand.'):'';
  const labels=a.actions?a.actions.map(choose):a.choices?[0,1].map(i=>choose(a.choices[actionFor(i)][0])):[];
  const decision={question:scene?.question,labels};
  conversation.open({person,phase:phase(),custom:dialogue,activity:a,mission:scene&&game.profile?a:null,game,place:where(a),buttons,decision,note:intro||(scene?scene.why:prior?'':note),
   followup:scene&&game.profile?null:friendQuestion(phase(),a.id,lang()),later,
   onDismiss:()=>{if(active&&person===partner())farewells.leave(person,{later:true})}});
 }
 function challenge(){
  const a=act(),[intro,items]=challenges[a.challenge];
  const order=({shelf:[2,0,3,1],lesson:[3,2,0,1],gear:[1,3,2,0],directions:[2,1,3,0]})[a.challenge];
  present(backdrop(a.cover,locName(a),choose(a.title))+'<div class="lifeBody"><p>'+choose(intro)+'</p><div class="puzzle">'+order.map((n,i)=>'<button data-task="'+n+'" style="--item:'+i+'">'+icon(({gear:'box',lesson:'book',directions:'pin',shelf:'book'})[a.challenge])+'<b>'+choose(items[n])+'</b><small></small></button>').join('')+'</div><div class="puzzleStatus" role="status">0 / 4</div><button id="returnScene" class="littleLink">'+tr('Back to choices','Kembali ke pilihan','Volver a elegir')+'</button></div>');
  let n=0;const msg=$('.puzzleStatus');
  const clue=()=>tr('Look for ','Cari dulu ','Busca ')+ '“'+choose(items[n])+'”';
  msg.textContent=tr('First step','Langkah pertama','Primer paso')+' · '+clue();
  const showHint=document.createElement('button');
  showHint.className='neutral wide hintButton';showHint.textContent=tr('Ask for a hint','Minta petunjuk','Pedir pista');
  msg.after(showHint);showHint.onclick=()=>{msg.textContent=clue();document.querySelector('[data-task="'+n+'"]').classList.add('suggest')};
  for(const b of document.querySelectorAll('[data-task]'))b.onclick=()=>{
   if(+b.dataset.task!==n){msg.textContent=clue()+' · '+n+' / 4';b.classList.add('miss');return}
   b.disabled=true;b.classList.remove('miss','suggest');b.querySelector('small').textContent='✓ '+(++n);msg.textContent=n+' / 4';
   if(n===4){showHint.disabled=true;finish(0)}
  };
  $('#returnScene').onclick=activity;
 }
 function missionDelta(a,i){
  const d=a.choices[i][1].slice();
  if(d[3]>0)d[0]=-workCost(game);
  else {d[0]+=3;const check=academicCheck(a);if(check&&academicStage(stage()))d[0]-=check.count*(check.rank===4?2:1)}
  return d
 }
 function careerChoice(a,i){
  const d=missionDelta(a,i);
  const short=game.values[3]+d[3]<0,tired=game.values[0]+d[0]<0;
  const list=[{
   label:arrival.pending()?tr('Continue to ISSS','Lanjut ke ISSS','Continuar a ISSS'):
    d[3]>0&&!arrival.ready(a.place)?tr('Apply and work','Lamar dan bekerja','Solicitar y trabajar'):
    a.kind==='dormTour'?tr('Finish the room tour','Selesaikan tur kamar','Terminar la visita'):a.kind==='graduate'?tr('Graduate','Rayakan wisuda','Graduarme'):choose(a.choices[i][0]),
   sub:change(d),disabled:short||tired,note:short?tr('Not enough money','Saldo kurang','Falta dinero'):tired?tr('Rest first','Istirahat dulu','Descansa primero'):'',
   act:()=>{
    if(act()!==a||!arrived()||short||tired)return;
    if(arrival.pending()){
     game.mayaPlan=i;saveGame();return resumeMaya(agenda)
    }
    const valid=()=>act()===a&&arrived()&&!!mainScene();
    const commit=()=>{if(valid())finish(i);else go()};
    const check=(d[3]>0?handover(a.place,game.profile?.year||1,game.step):null)||academicCheck(a);
    const completeActivity=()=>check?openAcademicChallenge({challenge:check,title:choose(a.title),show,tr,valid,done:commit,back:activity,seed:game.step+(game.profile?.year||1)}):commit();
    if(a.kind==='register')return registerClass({m:a,game,choice:i,show,tr,valid,done:completeActivity,back:activity});
    if(d[3]>0&&!arrival.ready(a.place))return arrival.apply(a.place,completeActivity,agenda);
    return completeActivity()
   }
  }];
  if(short)list.push({label:choose(a.choices[1][0]),sub:change(missionDelta(a,1)),act:()=>{if(act()===a)finish(1)}});
  if(tired)list.push({label:tr('Take a short break','Istirahat sebentar','Tomar un descanso'),glyph:'energy',act:()=>{
   if(act()!==a)return;
   game.values[0]=cap(game.values[0]+20,0);recover(game);game.comfort=cap(game.comfort+8,0);game.elapsed+=30;beginScene();activity()
  }});
  return list
 }
 function finishMission(a,index){
  if(!mainScene()||arrival.pending()||arrival.needsCard()||![0,1].includes(index))return;
  const d=missionDelta(a,index),before=game.values,paid=d[3]>0;
  if(paid&&!arrival.ready(a.place)||before[0]+d[0]<0||before[3]+d[3]<0)return activity();
  const person=partner();
  farewells.leave(person);connect(game,person,d[2]>=10?2:1);
  if(paid){
   afterWork(game);finishWork(game,clock().dateKey);
  }else{
   const recovery=['lunch','care','club'].includes(a.kind);
   if(recovery)recover(game);
   game.meal=a.kind==='lunch'||a.kind==='care'&&index===0?100:Math.max(0,game.meal-10);
   game.comfort=cap(game.comfort+(a.kind==='care'?24:recovery?10:d[2]>6?4:-7),0)
  }
  record(game,d[3],locName(a));
  game.values=updateValues(before,d);game.replies[game.step]=index;
  if(a.housingKeys)game.home=a.housingKeys[index];
  if(a.studyKey)game.touredStudyKey=a.studyKey;
  game.log.push(index);game.step++;game.elapsed=0;delete game.mayaPlan;delete game.roomActivity;
  const diff=game.values.map((v,i)=>v-before[i]);
  if(game.step===total()){game.graduated=academicStage(stage())&&finalYear(game);game.lastBonus=diff}
  if(paid)arrival.worked();
  host=null;clearWay();beginScene();fx('bell');
  saveGame();
  return missionCompleteCard(a,index,diff)
 }
 function missionCompleteCard(done,index,delta){
  const finished=game.step===total(),next=finished?null:curriculum()[game.step],issue=taskNow();
  const check=academicChallenge(stage(),game.profile?.year||1,game.step-1,done);
  const difficulty=check?choose(check.label):choose(stageDifficulty(stage(),game.profile?.year||1).label);
  const nextLabel=finished?tr('View level completion','Lihat keberhasilan level','Ver nivel completado'):tr('Go to next mission','Lanjut ke misi berikutnya','Ir a la siguiente misión');
  const confetti='<div class="missionConfetti" aria-hidden="true">'+Array.from({length:28},(_,n)=>'<i style="--n:'+n+';--x:'+((n*37+9)%100)+'%;--h:'+((n*67+38)%360)+'deg"></i>').join('')+'</div>';
  present('<section class="missionVictory"><header class="victoryTop" style="--victory-image:url('+esc(done.cover||'student-life.webp')+')">'+confetti+
   '<div class="victoryBadge" aria-hidden="true">'+icon('check')+'</div><small>'+esc(levelTitle())+' · '+game.step+' / '+total()+'</small>'+
   '<h3>'+tr('Mission Complete!','Misi Berhasil!','¡Misión completada!')+'</h3><p>'+tr('Congratulations! Your campus journey continues.','Selamat! Perjalanan kampusmu terus berlanjut.','¡Felicidades! Tu viaje por el campus continúa.')+'</p></header>'+
   '<div class="lifeBody gradBody victoryBody">'+progressRibbon()+'<div class="victoryCompleted"><span>'+icon('check')+'</span><div><small>'+tr('Completed successfully','Berhasil diselesaikan','Completada con éxito')+' · '+esc(difficulty)+'</small><strong>'+esc(choose(done.title))+'</strong><p>'+esc(choose(done.resultNotes?.[index]||done.outcomes))+'</p></div></div>'+
   '<div class="victoryRewards">'+receipt(delta)+change([0,delta[1],delta[2],0])+'</div>'+
   (issue?storyNotice(issue):'')+
   (next?'<div class="victoryNext"><small>'+tr('Up next','Misi berikutnya','A continuación')+' · '+(game.step+1)+' / '+total()+'</small><strong>'+esc(choose(next.title))+'</strong><span>'+icon('pin')+esc(locName(next))+'</span></div>':'<div class="victoryNext"><small>'+tr('Level cleared','Level berhasil','Nivel superado')+'</small><strong>'+tr('All '+total()+' missions completed!','Seluruh '+total()+' misi selesai!','¡Las '+total()+' misiones están completas!')+'</strong></div>')+
   '<button class="primary wide victoryContinue" id="nextWalk">'+nextLabel+' '+icon('right')+'</button></div></section>');
  const button=$('#nextWalk'),step=game.step;
  button.onclick=()=>{if(game.step!==step||$('#nextWalk')!==button)return;button.disabled=true;proceed(finished?finale:go)}
 }
 function progressRibbon(){
  return '<div class="gradTrack" role="progressbar" aria-label="'+levelTitle()+'" aria-valuemin="0" aria-valuemax="'+total()+'" aria-valuenow="'+game.step+'">'+
   curriculum().map((_,i)=>'<i class="'+(i<game.step?'done':'')+'"></i>').join('')+'</div>'
 }
 function receipt(delta){
  const pay=delta[3],balance=game.values[3],scale=Math.max(50,Math.ceil(Math.max(balance,balance-pay)/50)*50);
  return '<div class="gradReceipt" aria-live="polite">'+
   '<div class="gradCash" style="--prior:'+((balance-pay)/scale*100)+'%;--now:'+(balance/scale*100)+'%">'+icon('wallet')+'<strong>$'+balance.toFixed(2)+'</strong>'+(pay?'<b class="'+(pay>0?'income':'spent')+'">'+(pay>0?'+':'−')+'$'+Math.abs(pay).toFixed(2)+'</b>':'')+'<i></i></div>'+
   '<div style="--prior:'+(game.values[0]-delta[0])+'%;--now:'+game.values[0]+'%">'+icon('energy')+'<strong>'+game.values[0]+' / 100</strong>'+(delta[0]?'<b class="'+(delta[0]>0?'income':'spent')+'">'+(delta[0]>0?'+':'')+delta[0]+'</b>':'')+'<i></i></div></div>'
 }
 function celebrate(label,delta,cover,doneTitle,journey,lesson){
  const a=act(),issue=taskNow(),via=checkpoint();
  const heading=a?(via?.door?null:via?.name)||partner().name+' · '+where(a):tr('Free time','Waktu bebas','Tiempo libre');
  const text=a?(via?.clue||mainScene()?.question||clue()):tr('Choose an activity in your agenda.','Pilih kegiatan di agenda.','Elige una actividad en la agenda.');
  present(backdrop(cover||'student-life.webp',doneTitle||tr('Activity complete','Kegiatan selesai','Actividad completa'),tr('Congratulations!','Selamat!','¡Felicidades!'),'gradHero')+
    '<div class="lifeBody gradBody">'+progressRibbon()+'<div class="outcome"><b>'+label+'</b>'+change([0,delta[1],delta[2],0])+'</div>'+
    (lesson?'<p>'+lesson+'</p>':'')+receipt(delta)+journey+
    (issue?storyNotice(issue):'<div class="nextLead"><small>'+tr('Next','Berikutnya','Siguiente')+' · '+(mainScene()?mission():routeHeader())+'</small><strong>'+heading+'</strong><p>'+text+'</p></div>')+
    '<button id="nextWalk" class="primary wide">'+(issue?issue.cta:a?tr('Continue','Lanjutkan','Continuar'):tr('My day','Buka agenda','Mi agenda'))+' →</button></div>');
  $('#nextWalk').onclick=()=>proceed(a?go:agenda)
 }
 function continueLevel(next){
  if(!advanceLevel(game,next))return;
  lastProfile=null;
  return setRoute(null)
 }
 function levelComplete(){
  present(backdrop('student-life.webp',levelTitle()+' · '+total()+'/'+total(),tr('Congratulations!','Selamat!','¡Felicidades!'),'gradHero')+
   '<div class="lifeBody">'+progressRibbon()+'<p>'+tr('All '+total()+' missions are complete.','Semua '+total()+' misi sudah selesai.','Completaste las '+total()+' misiones.')+'</p>'+
   pathCards(game,lang())+(!nextFor(game).length?'<button id="journeyHome" class="primary">'+tr('My levels','Level saya','Mis niveles')+'</button>':'')+'</div>');
  if(!nextFor(game).length)$('#journeyHome').onclick=welcome;
  bindPaths()
 }
 function diploma(){
  const g=game.profile;
  const closeDiploma=fn=>()=>{game.sawDiploma=true;saveGame();return fn()};
  present(backdrop('visits/03.jpg','Alumni Lawn · '+total()+' / '+total(),tr('Congratulations, graduate!','Selamat wisuda!','¡Felicidades por graduarte!'),'gradHero')+
   '<div class="lifeBody gradBody">'+progressRibbon()+
   '<section class="gradCard"><small>Student Life · '+tr('Class memories','Kenangan kuliah','Recuerdos de clase')+'</small><strong>'+esc(s.avatar?.name||tr('Graduate','Wisudawan','Graduado'))+'</strong><b>'+esc(g.program?g.degree+' · '+g.program:g.degree)+'</b><p>'+esc(g.school)+'</p></section>'+
   (!game.sawDiploma&&game.lastBonus?receipt(game.lastBonus):'')+
   (game.carried<total()||!game.carried?'<div class="outcome"><b>'+choose(curriculum().at(-1).choices[game.log.at(-1)][0])+'</b></div>':'')+
   '<p>'+tr('Your friends, jobs and daily activities are still here.','Teman, pekerjaan, dan kegiatan harianmu tetap tersedia.','Tus amigos, empleos y actividades diarias siguen aquí.')+'</p>'+journal()+
   pathCards(game,lang())+'<div class="lifeButtons"><button id="again" class="neutral">'+tr('New profile','Profil baru','Perfil nuevo')+'</button><button id="finishLife" class="primary">'+icon('home')+tr('Home','Beranda','Inicio')+'</button></div></div>');
  bindPaths();
  $('#again').onclick=confirmReset;$('#finishLife').onclick=closeDiploma(active?back:close)
 }

 function finish(index){
  const a=act();if(!a?.choices||!arrived())return;
  if(game.profile&&!original)return finishMission(a,index);
  const [choice,base]=a.choices[index],before=game.values;
  if(base[3]>0&&!original&&!arrival.ready(a.place))return arrival.apply(a.place,activity,agenda);
  if(before[3]+base[3]<0)return activity();
  farewells.leave(partner());
  const delta=base.slice();
  if(game.step===3&&!index)delta[2]+=Math.min(3,game.kicks||0);
  connect(game,partner(),delta[2]>=10?2:1);
  game.comfort=cap(game.comfort+(delta[0]>0?9:delta[2]>6?5:-6),0);
  if(!game.step){delete game.mayaPlan;game.replies[0]=index}
  record(game,delta[3],locName(a));
  game.values=updateValues(before,delta);game.log.push(index);game.step++;if(delta[3]>0){finishWork(game,clock().dateKey);arrival.worked()}game.elapsed=0;
  game.meal=[2,6,14].includes(game.step)?98:Math.max(0,game.meal-14);
  const diff=game.values.map((v,i)=>v-before[i]);
  beginScene();fx('bell');
  clearWay();if(game.step===total())return finale();
  const saved='<section class="earnedTip"><div class="sceneTag">'+icon('book')+tr('Added to your campus guide','Ditambahkan ke panduanmu','Añadido a tu guía')+' · '+game.step+' / 16</div><b>'+guideTip(game.step-1,index,lang())+'</b></section>';
  nextClue(game.step===4&&!index?tr('Field goals','Tendangan masuk','Goles')+' · '+game.kicks+'/3':choose(choice),diff,a.cover,where(a)+' · '+game.step+' / 16',saved,storyGuide(game.step-1,lang()).lesson)
 }
 function finale(){
  if(game.profile&&game.step>=total())return academicStage(stage())&&finalYear(game)?diploma():levelComplete();
  const v=game.values;
  const result=v[1]>=85&&v[2]>=85?tr('Campus all-rounder','Aktif di kelas dan komunitas','Equilibrio en el campus'):v[1]>v[2]?tr('Curious scholar','Penjelajah ilmu','Espíritu investigador'):tr('Community builder','Penggerak komunitas','Espíritu comunitario');
  const graduate=game.grades.every(n=>n!==null);
  present(backdrop('student-life.webp','Vanderbilt · 16 / 16',graduate?tr('Graduation on the lawn','Wisuda di Alumni Lawn','Graduación en Alumni Lawn'):result,'welcomeImage')+
   '<div class="lifeBody">'+seasonStrip()+statLine()+
   '<div class="planNext">'+(graduate?'<div class="gradPhoto">'+badge(s.avatar)+icon('cap')+'</div>':icon('cap'))+'<div><strong>'+(s.avatar.name||tr('Class of Vanderbilt','Mahasiswa Vanderbilt','Estudiante de Vanderbilt'))+' · '+tr('Game GPA','IPK gim','Media')+' '+average(game)+'</strong><small>'+
   (graduate?result:tr('Finish the four class projects to unlock the graduation celebration.','Selesaikan empat tugas kuliah untuk membuka perayaan wisuda.','Completa las cuatro tareas para celebrar tu graduación.'))+'</small></div></div>'+
   (!graduate?'<button class="neutral wide" id="lastClass">'+icon('book')+tr('Finish my coursework','Selesaikan tugas','Terminar las tareas')+'</button>':'<div class="confetti" aria-hidden="true">'+Array.from({length:30},(_,n)=>'<i style="--n:'+n+'"></i>').join('')+'</div>')+
   '<p>'+tr('Your first 16 activities are done. Daily missions continue with the Nashville calendar.','Enam belas kegiatan utama selesai. Kamu tetap bisa bermain, dan misi harian berganti mengikuti tanggal Nashville.','Terminaste las primeras 16 actividades. Las misiones diarias continúan.')+'</p>'+
   '<section class="earnedTip"><b>'+tr('From getting lost to helping others','Dari tersesat sampai bisa memandu','De perderte a orientar a los demás')+'</b><p>'+storyGuide(15,lang()).lesson+'</p></section>'+journal()+
   '<ol class="dayList">'+[2,6,9,15].map((n,i)=>'<li class="now">'+icon(seasons[i])+'<div><b>'+choose(stories[n].choices[game.log[n]][0])+'</b><small>'+locName(stories[n])+'</small></div></li>').join('')+'</ol>'+
   '<button class="primary wide" id="liveOn">'+tr('Continue campus life','Lanjutkan kehidupan kampus','Continuar en el campus')+'</button><div class="lifeButtons"><button id="again" class="neutral">'+tr('Play again','Main lagi','Otra partida')+'</button><button id="finishLife" class="primary">'+icon('home')+tr('Home','Beranda','Inicio')+'</button></div></div>');
  $('#liveOn').onclick=active?agenda:launch;if(!graduate)$('#lastClass').onclick=phone.classes;
  $('#again').onclick=confirmReset;$('#finishLife').onclick=active?back:close;
 }
 function knows(person){
  if(!active||!person||person.departing||person.family||person.partner||person.reader&&!s.room||person.online||!person.name)return false;
  if(person.reader)return !original&&!!s.room?.readers?.includes(person)&&studentNames[person.variant-1]===person.name;
  if(person.host)return person===partner()&&!checkpoint();
  return !original&&studentNames[person.variant-1]===person.name
 }
 function talk(person,alreadyWaved=false){
  if(!knows(person)||person.host||s.entry||s.meeting||s.onBus||s.drone||s.mode!=='walk'||!canMeet(s,person))return;
  greetings.dismiss();
  const first=active&&!game.conversations.includes(person.name);
  const deltas=[[0,3,1,0],[5,0,3,0],[6,0,2,0]];
  const aim=active&&act()?partner():null;
  const ask=checkpoint()?checkpoint().clue+' '+findWay():aim?tr('You’re looking for ','Kamu cari ','Buscas a ')+aim.name+' · '+where(act())+'. '+findWay()+' '+tr('Your main task is still on your list.', 'Misi utamamu tetap tersimpan.', 'Tu misión sigue en la lista.'):null;
  const sayBye=()=>{if(active)farewells.leave(person)};
  conversation.open({person,ask,place:tr('On campus','Di kampus','En el campus'),friendship:game.bonds[person.name]||0,
   onDismiss:sayBye,alreadyWaved,
   buttons:index=>index===-1?[{label:tr('Show me the path','Tunjukkan jalurnya','Mostrar el camino'),glyph:'route',act:()=>{sayBye();clearWay();close();notice(ask)}},{label:tr('See my list','Lihat daftar misi','Ver mis tareas'),act:()=>{sayBye();agenda()}}]:[{label:[tr('Compare notes','Bandingkan catatan','Comparar apuntes'),tr('Thanks for listening','Makasih sudah mendengarkan','Gracias por escucharme'),tr('Take a break together','Istirahat bersama','Descansar juntos')][index],sub:first?change(deltas[index]):'',act:()=>{
    sayBye();
    if(first){game.conversations.push(person.name);connect(game,person);game.values=updateValues(game.values,deltas[index]);game.comfort=cap(game.comfort+6,0);game.elapsed+=25;beginScene()}
    close()
   }}]});
 }
 function step(dt,t){
  if(!active)return;
  worldTime=t;
  if(!original&&!$('#modal')?.open)drainTime(game,dt,Math.abs(s.speed||0)>.2,!s.room&&!s.onBus&&clock().degrees<0);
  if(s.mode!=='walk'||s.onBus||s.entry)greetings.dismiss();
  const via=!game.clinicStage&&!s.room&&bridgeCheckpoint();
  if(via&&Math.hypot(s.x-via.x,s.z-via.z)<(game.cross===0?4:2.6)&&(!game.cross||!s.belowBridge)){
   game.cross++;clearWay();saveGame();notice(checkpoint()?.clue||tr('Meet Maya across the bridge.','Temui Maya di seberang jembatan.','Busca a Maya al otro lado del puente.'));
  }
  if(t<saveAt||t-saveAt>3){saveAt=t;const old=clock().dateKey;cachedClimate=studentClock(game,clockNow());if(old!==clock().dateKey)resetDay();saveGame()}
 }
 function hud(distance=null,marked=null){
  vitals.paint(game,active&&!original);
  const el=$('#lifeHud');
  if(!active){el.hidden=true;return}
  const a=act(),here=arrived(),c=clock(),d=distance??Math.round(checkpoint()?Math.hypot(s.x-checkpoint().x,s.z-checkpoint().z):meters()),n=need(),p=partner();
  const via=checkpoint();
  const key=[lang(),phase(),paperworkStop?.id,via?.dormObject,game.cross,game.route,s.room?.id,s.room?.level,game.invited,marked,game.meal,game.comfort,here?0:d,here,c.hour,c.dateKey,...game.values].join('/');
  el.hidden=false;if(last===key)return;last=key;
  $('#lifeOpen').innerHTML='<span class="lifeClock">'+icon(c.weather==='clear'?c.period:c.weather)+'<b>'+dateLabel(c,lang(),true)+' · '+time(c.hour)+'</b> · '+word(c.season)+' · '+c.degrees+'°C</span>'+
    '<span class="goalTitle">'+(a?(via?via.name:(original?'':onRoute()?(game.trips[game.route]+1)+'/2 · ':!focus()&&!game.job&&!club()?(game.step+1)+'/'+total()+' · ':'')+choose(a.title)):(game.practiceDone?tr('Quiz complete','Kuis selesai','Prueba terminada'):tr('All done today','Hari ini tuntas','Todo listo')))+'</span>'+
    '<span class="goalInfo">'+(a?(via?.door?p.name+' · '+choose(a.title):via?tr('Waypoint','Penanda','Punto')+' '+(game.cross+1)+'/3':p.name+' · '+where(a))+(here||marked||s.room?.carePortal?'':' · '+d+' m'):(game.practiceDone?exitHint():tr('Choose a new activity','Pilih kegiatan lain','Elige otra actividad')))+'</span>'+
    '<span class="meterRow">'+game.values.map((v,i)=>'<span>'+icon(marks[i])+(i===3?'$':'')+v+'</span>').join('')+'</span>';
  const list=game.practiceDone?[]:dayList();
  $('#priorities').innerHTML=(marked?'<button id="unpinTrip">'+icon('pin')+'<span>'+marked+'<small>'+tr('Clear waypoint','Hapus penanda','Quitar marca')+'</small></span> ×</button>':'')+(a?'<button class="goalSummary" id="moreTasks"><span>'+goals(a)+'</span>'+
   (list.length>1?'<small>'+tr('Next','Berikutnya','Después')+'</small>'+list.slice(1,3).map(([who,where,title])=>'<div><i></i><span>'+who+' · '+where+'<small>'+title+'</small></span></div>').join(''):'')+'</button>':'')+
    (showInvite()?'<button id="pendingInvite" class="needAlert">'+tr('Invitation','Ajakan teman','Invitación')+' · '+inviteLabel()+'</button>':'')+
    '<div class="needsBar"><button id="eatTrip">'+icon('cup')+game.meal+'%</button><button id="careTrip">'+icon('heart')+phone.mood()+'</button></div>'+
    (n&&a?.id!==n?'<button class="needAlert" id="quickHelp">'+(n==='meal'?tr('Hungry?','Lapar?','¿Hambre?'):n==='breath'?tr('Need a break?','Perlu jeda?','¿Una pausa?'):tr('Optional practice','Latihan tambahan','Práctica extra'))+' · '+locName(taskById[n])+'</button>':'');
  if(marked)$('#unpinTrip').onclick=()=>{clearWay();last=''};
  if(a)$('#moreTasks').onclick=agenda;
  if(showInvite())$('#pendingInvite').onclick=()=>preview(invitation());
  $('#eatTrip').onclick=()=>select('meal');$('#careTrip').onclick=()=>select('breath');
  if(n&&a?.id!==n)$('#quickHelp').onclick=()=>select(n);
  $('#studentPhone').hidden=!!original;
  $('#studentPhone').innerHTML=icon('phone')+'<span>'+tr('Phone','Ponsel','Móvil')+'</span>';
  const task=taskNow();
  if(task)$('#lifeOpen .goalTitle').textContent=!overnight()&&arrival.pending()&&atGate()?'Maya · ISSS':task.title;
  const action=$('#lifeAct');
  action.innerHTML=here?(via?.dormObject?via.name:tr('Talk','Ngobrol','Hablar')):icon('agenda')+(mainScene()?tr('Mission','Misi','Misión'):tr('My day','Buka agenda','Agenda'));
  if(task&&!here)action.innerHTML=icon('agenda')+tr('Mission','Misi','Misión');
  action.classList.toggle('ready',here);
 }
 $('#lifeAct').onclick=()=>arrived()?activity():agenda();
 $('#lifeOpen').onclick=agenda;$('#studentPhone').onclick=()=>original?agenda():phone.open();
 const greetings=greeter({s,tr,lang,conversation,talk,
  active:key=>active&&!original&&!overnight()&&lunchTime(clock().hour)&&!game.invited&&game.route!==key,
  marked:knows,
  closeToHost:()=>!!original||active&&!!act()&&!checkpoint()&&meters()<7,
  record:(p,invite)=>{
   if(!active||original)return;
   if(invite&&game.route!==invite)game.invited=invite;
   if(!game.conversations.includes(p.name)){
    game.conversations.push(p.name);connect(game,p);game.values=updateValues(game.values,[0,0,1,0])
   }
   saveGame()
  }
 });
 function suspend(){farewells.reset();greetings.reset();if(active)saveGame();vitals.sync(game,false);if(original){game=original;original=null}s.coop=false;s.partner=null;host=null;paperworkStop=null;active=false;last='';saveAt=0;$('#lifeHud').hidden=true}
 window.addEventListener('pagehide',()=>{if(active)saveGame()});
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&active)saveGame()});
 return {previewMeeting:arrival.previewMeeting,arrival,farewells,entry,board,bindBoard,setStudent,play:(backTo=welcome)=>active?agenda():launch(backTo),state:()=>game,knows,passing:greetings.passing,dismissGreeting:greetings.dismiss,get active(){return active},get complete(){return !act()},get sample(){return !!original},get sampleDone(){return !!original&&game.practiceDone},phone,partner,checkpoint,cheer(){
   if(!active||game.quests.includes('p2'+game.step))return;
   game.quests.push('p2'+game.step);game.values=updateValues(game.values,[4,0,2,0]);game.comfort=cap(game.comfort+3,0);beginScene()
  },select,rehearse,targetRoom,dormDestination:()=>active&&act()?.roomKey||null,destination:()=>act()?partner().name+' · '+where(act()):'',current,clock,step,hud,agenda,activity,arrived,talk,suspend,saveGame,healthVisit,welcome,
  paint(){ $('#studentStart strong').textContent=modeName();$('#studentStart small').textContent=!act()?total()+' / '+total():hasSave()?tr('Continue','Lanjutkan','Continuar')+' · '+game.step+'/'+total():tr('Today','Hari ini','Hoy');last=''; }
 };
}
