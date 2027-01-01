import {academicChallenge,stageDifficulty} from './academicChallenges.js';
import {admissionFor} from './studyPrograms.js';
import {profileParts} from './enrollment.js';
import {esc,journeyLength} from './academicPath.js';
import {missionLimit,plannedMissionCount,journeyOutline,journeyLabel,stageNames,savedStage,stageLabel,nextFor,levelNumber,housingOptions,residence} from './studentLevels.js';
import {icon} from './icons.js';

const paths={
 move:['campus-friends.webp','home','Move in and find your first class.|Pilih asrama dan temukan kelas pertamamu.|Elige residencia y encuentra tu primera clase.'],
 undergrad:['campus-friends.webp','book','Balance classes, friends and campus work.|Atur waktu untuk kelas, teman, dan kerja kampus.|Combina clases, amistades y trabajo.'],
 gradMove:['peabody.webp','cap','Meet your cohort and prepare your first seminar.|Temui teman seangkatan dan siapkan seminar pertamamu.|Conoce a tu grupo y prepara tu primer seminario.'],
 master:['library.webp','portfolio','Build and present your final project.|Kerjakan dan presentasikan proyek akhirmu.|Desarrolla y presenta tu proyecto final.'],
 phdMove:['peabody.webp','spark','Meet the lab and plan your first study.|Temui tim lab dan rancang studi pertamamu.|Conoce al equipo y planea tu primer estudio.'],
 phd:['library.webp','book','Develop your research and defend your dissertation.|Kembangkan riset dan jalani sidang disertasi.|Desarrolla tu investigación y defiende la tesis.'],
 alumni:['campus-friends.webp','friends','Keep in touch with the campus community.|Lanjutkan kegiatan bersama komunitas kampus.|Participa en la comunidad universitaria.']
};
// Put the title and all actions in the DOM so the illustrated cards stay
// readable in each language and continue to use the player's actual progress.
export function levelPoster({game,tr,pitch,caption,buttonId}){
 const stage=game?.profile?tr(...[0,1,2].map(l=>stageLabel(game,l))):'';
 return '<section class="levelPoster"><header class="levelArt">'+
  '<div class="levelType">'+(stage?'<div class="levelStage">'+esc(stage)+'</div>':'')+
  '<div class="levelTitleRow"><h3>Student Life</h3><span class="levelRibbon">'+icon('gamepad')+
  tr('20 levels · 10–15 missions each','20 level · 10–15 misi per level','20 niveles · 10–15 misiones por nivel')+'</span></div></div></header>'+
  '<div class="levelFoot"><p class="yearPitch">'+esc(pitch)+'</p>'+(buttonId?'<button id="'+buttonId+'" class="levelPlay">'+
  '<span>'+esc(caption)+'</span>'+icon('right')+'</button>':'')+'</div></section>'
}
function photo(src){
 return '<img class="posterPhoto" src="'+esc(src)+'" loading="lazy" decoding="async" alt="">'
}
function missionPhoto(a){
 if(a.kind==='tidy'||a.kind==='dormTour')return a.cover;
 if(a.kind==='housing')return a.place==='commons'?'dorm-hank-double.webp':'student-life.webp';
 if(a.place==='admissions')return a.kind==='admit'||a.variant===1?'campus-friends.webp':'old-gym.webp';
 const site=a.place||a.p?.id;
 const landmarks={library:'library.webp',peabodylib:'peabody.webp',kirkland:'kirkland.webp',hank:'dorm-hank-double.webp'};
 if(Object.hasOwn(landmarks,site))return landmarks[site];
 if(a.cover&&a.cover!=='student-life.webp')return a.cover;
 return site&&/^[a-z]+$/.test(site)?'rooms/'+site+'.webp':'student-life.webp'
}
export function pathCards(game,lang,preview=false){
 const t=(...w)=>w[lang],options=nextFor(game),limit=missionLimit(game),available=!preview&&game.step===limit;
 const status=profileParts(game.profile,lang)[1];
 const admission=savedStage(game)==='visit'&&admissionFor(game.profile?.studyKey);
 if(!options.length)return '<p>'+t('All 20 levels complete','Semua 20 level selesai','Has completado los 20 niveles')+'</p>';
 const heading=options.length>1?t('Choose your next path','Pilih jalur berikutnya','Elige tu próximo camino'):t('Next level','Level berikutnya','Siguiente nivel');
 const instruction=available?t('Start level','Mulai level','Empezar nivel')+' '+(levelNumber(game)+1):t('Unlocks after mission ','Terbuka setelah misi ','Se abre tras la misión ')+limit;
 return '<section class="pathSection"><h4>'+heading+'</h4><div class="pathGrid'+(options.length===1?' singlePath':'')+'">'+options.map(key=>{
  const [src,mark,summary]=paths[key];
  return '<button type="button" class="pathCard posterCard" id="path-'+key+'"'+(available?'':' disabled')+'>'+
   '<span class="posterTop">'+photo(src)+'<span class="posterChip">'+icon(mark)+plannedMissionCount(key,game.profile)+' '+t('missions','misi','misiones')+'</span>'+
   '<strong class="posterTitle">'+esc(admission?'New Student · '+admission.degree:key===savedStage(game)&&game.profile?.year&&key!=='alumni'?stageLabel({...game,profile:{...game.profile,year:game.profile.year+1}},lang):stageNames[key][lang])+'</strong></span>'+
   '<span class="posterBody">'+(status?'<small class="posterStatus">'+esc(status)+'</small>':'')+
   (admission?'<strong class="admittedProgram">'+esc(admission.field.program.name)+'</strong>':'')+
   '<span class="posterSummary">'+summary.split('|')[lang]+'</span>'+
   '<span class="posterAction">'+instruction+icon(available?'right':'lock')+'</span></span></button>'
 }).join('')+'</div></section>'
}
function levelGrid(game,lang,preview){
 const t=(...w)=>w[lang],now=levelNumber(game),limit=missionLimit(game);
 const admission=savedStage(game)==='visit'&&admissionFor(game.profile?.studyKey);
 const tiles=journeyOutline(game).map((row,i)=>{
  const n=i+1,difficulty=stageDifficulty(row.stage,row.profile?.year||1),done=n<now||n===now&&game.step===limit,live=n===now;
  const opening=n===now+1&&game.step===limit;
  const note=done?t('Completed','Selesai','Completado'):live?(game.step||0)+'/'+limit:opening&&admission?t('Start level','Mulai level','Empezar nivel'):opening?t('Choose path','Pilih jalur','Elige camino'):t('After level ','Setelah level ','Tras nivel ')+(n-1);
  const src=row.stage==='visit'?'old-gym.webp':paths[row.stage]?.[0]||'campus-friends.webp';
  return '<li class="missionTile levelTile '+(live?'current':done?'done':'later')+'"><button type="button" class="posterCard" data-journey="'+n+'"'+(preview||(!live&&!done&&!opening)?' disabled':'')+'>'+
   '<span class="posterTop">'+photo(src)+'<span class="posterChip">'+t('Level','Level','Nivel')+' '+n+'</span><strong class="posterTitle">'+esc(journeyLabel(row,lang))+'</strong></span>'+
   '<span class="posterBody"><span class="missionDifficulty" data-rank="'+difficulty.rank+'">'+esc(difficulty.label[lang])+'</span>'+(admission&&n===now+1?'<strong class="admittedProgram">'+esc(admission.field.program.name)+'</strong>':'')+'<small class="posterPlace">'+(row.count??plannedMissionCount(row.stage,row.profile))+' '+t('missions','misi','misiones')+'</small><span class="levelState">'+icon(done?'check':live||opening?'right':'lock')+esc(note)+'</span></span></button></li>'
 }).join('');
 const presence=preview?'':'<details class="levelPresence"><summary id="levelOnlineCount">'+t('Online players','Pemain online','Jugadores en línea')+'</summary><p id="levelOnlineNames"></p></details>';
 return '<section class="missionBoard journeyBoard">'+presence+'<header><span>Student Life</span><h3>'+t('Choose a level','Pilih level','Elige un nivel')+'</h3></header><ol>'+tiles+'</ol></section>'
}
export function boardMarkup({game,missions,lang,place,preview=false}){
 const stage=savedStage(game),n=levelNumber(game),t=(...words)=>words[lang],step=game.step||0,limit=missionLimit(game);
 const home=residence(game.home);
 const [role,status]=preview?[]:profileParts(game.profile,lang);
 const profile=preview?'':'<div class="boardProfile"><div><small>'+t('Role','Peran','Rol')+'</small><strong>'+role+'</strong></div>'+
  (status?'<div><small>'+t('Status','Status','Estatus')+'</small><strong>'+status+'</strong></div>':'')+'</div>';
 const cards=missions.map((a,i)=>{
  const state=preview?'preview':i<step?'done':i===step?'current':'later';
  const live=state==='current',difficulty=i<(game.difficultyFrom||0)&&i<step?null:academicChallenge(stage,game.profile?.year||1,i,a);
  const badge=preview?'':live?t('Play mission','Mainkan misi','Jugar misión'):i<step?t('Completed','Selesai','Completada'):t('After mission ','Setelah misi ','Tras la misión ')+i;
  return '<li class="missionTile '+state+'"'+(live?' aria-current="step"':'')+'><button type="button" class="missionAction posterCard"'+(live?' id="playBoardMission"':' disabled')+'>'+
   '<span class="posterTop">'+photo(missionPhoto(a))+'<span class="posterChip"><span class="missionChipWord">'+t('Mission','Misi','Misión')+'</span> '+(i+1)+'/'+limit+'</span>'+
   '<strong class="posterTitle">'+esc(a.title[lang])+'</strong></span><span class="posterBody"><span class="posterPlace">'+icon('pin')+esc(place(a))+'</span>'+
   (a.domainLabel?'<span class="missionDifficulty" data-rank="0">'+esc(a.domainLabel[lang])+'</span>':'')+(difficulty?'<span class="missionDifficulty" data-rank="'+difficulty.rank+'">'+esc(difficulty.label[lang])+' · '+difficulty.count+' '+t('decisions','keputusan','decisiones')+'</span>':'')+(a.background&&status?'<small class="posterStatus">'+esc(status)+'</small>':'')+(badge?'<span class="posterAction"><span class="missionActionLabel">'+badge+'</span>'+icon(live?'right':i<step?'check':'lock')+'</span>':'')+'</span></button></li>'
 }).join('');
 return levelGrid(game,lang,preview)+'<section class="missionBoard journeyDetail" hidden><button type="button" id="allLevels" class="neutral">'+icon('left')+t('All levels','Semua level','Todos los niveles')+'</button><header><span>'+t('Level','Level','Nivel')+' '+n+(preview?' · '+t('Preview','Pratinjau','Vista previa'):' · '+step+'/'+limit)+'</span><h3>'+esc(stageLabel(game,lang))+'</h3></header><div class="difficultySummary"><b>'+esc(stageDifficulty(stage,game.profile?.year||1).label[lang])+'</b><span>'+esc(stageDifficulty(stage,game.profile?.year||1).summary[lang])+'</span></div>'+profile+(step===limit?pathCards(game,lang,preview):'')+'<ol>'+cards+'</ol>'+
  (preview?'':'<button class="homeTile" id="chooseResidence">'+icon('home')+'<span><strong>'+t('My housing','Tempat tinggalku','Mi alojamiento')+'</strong><small>'+(home?esc(home.name[lang]):t('Choose housing','Pilih tempat tinggal','Elegir alojamiento'))+'</small></span>'+icon('right')+'</button>')+
  (step===limit?'':pathCards(game,lang,preview))+'</section>'
}
export function housingMarkup(stage,lang,home){
 const t=(...w)=>w[lang];
 return '<section class="missionBoard housingBoard"><header><span>Student Life</span><h3>'+t('Choose your housing','Pilih tempat tinggalmu','Elige tu alojamiento')+'</h3></header><div class="homeOptions">'+housingOptions(stage).map(id=>{
  const h=residence(id);
  return '<button id="home-'+id+'" aria-pressed="'+(id===home)+'">'+(h.pic?'<img src="'+h.pic+'" alt="">':'<span class="homeGlyph">'+icon('home')+'</span>')+'<strong>'+h.name[lang]+'</strong></button>'
 }).join('')+'</div><button id="homeBack" class="neutral wide">'+t('Back','Kembali','Volver')+'</button></section>'
}
