import {profileParts} from './enrollment.js';
import {esc,missionCount} from './academicPath.js';
import {stageNames,savedStage,nextStages,levelNumber,housingOptions,residence} from './studentLevels.js';
import {icon} from './icons.js';

const paths={
 move:['dorm-hank-double.webp','home','Move in and find your first class.|Pilih asrama dan temukan kelas pertamamu.|Elige residencia y encuentra tu primera clase.'],
 undergrad:['campus-friends.webp','book','Balance classes, friends and campus work.|Atur waktu untuk kelas, teman, dan kerja kampus.|Combina clases, amistades y trabajo.'],
 gradMove:['peabody.webp','cap','Meet your cohort and prepare your first seminar.|Temui teman seangkatan dan siapkan seminar pertamamu.|Conoce a tu grupo y prepara tu primer seminario.'],
 master:['library.webp','portfolio','Build and present your final project.|Kerjakan dan presentasikan proyek akhirmu.|Desarrolla y presenta tu proyecto final.'],
 phdMove:['peabody.webp','spark','Meet the lab and plan your first study.|Temui tim lab dan rancang studi pertamamu.|Conoce al equipo y planea tu primer estudio.'],
 phd:['library.webp','book','Develop your research and defend your dissertation.|Kembangkan riset dan jalani sidang disertasi.|Desarrolla tu investigación y defiende la tesis.'],
 alumni:['campus-friends.webp','friends','Keep in touch with the campus community.|Lanjutkan kegiatan bersama komunitas kampus.|Participa en la comunidad universitaria.']
};
export function pathCards(game,lang,preview=false){
 const t=(...w)=>w[lang],options=nextStages(savedStage(game)),available=!preview&&game.step===missionCount;
 const status=profileParts(game.profile,lang)[1];
 const heading=options.length===2?t('Choose your next path','Pilih jalur berikutnya','Elige tu próximo camino'):t('Next level','Level berikutnya','Siguiente nivel');
 const instruction=available?t('Start level','Mulai level','Empezar nivel'):t('Unlocks after mission 10','Terbuka setelah misi 10','Se abre tras la misión 10');
 return '<section class="pathSection"><h4>'+heading+'</h4><div class="pathGrid'+(options.length===1?' singlePath':'')+'">'+options.map(key=>{
  const [photo,mark,summary]=paths[key];
  return '<button type="button" class="pathCard" id="path-'+key+'"'+(available?'':' disabled')+'>'+
   '<span class="pathPhoto" style="background-image:url('+photo+')">'+icon(mark)+'</span><span class="pathDetails"><strong>'+stageNames[key][lang]+'</strong>'+
   (status?'<small>'+esc(status)+'</small>':'')+'<span>'+summary.split('|')[lang]+'</span>'+
   '<b>'+icon(available?'right':'lock')+instruction+(available?' '+(levelNumber(game)+1):'')+'</b></span></button>'
 }).join('')+'</div></section>'
}
export function boardMarkup({game,missions,lang,place,preview=false}){
 const stage=savedStage(game),n=levelNumber(game),t=(...words)=>words[lang],step=game.step||0;
 const home=residence(game.home);
 const [role,status]=preview?[]:profileParts(game.profile,lang);
 const profile=preview?'':'<div class="boardProfile"><div><small>'+t('Role','Peran','Rol')+'</small><strong>'+role+'</strong></div>'+
  (status?'<div><small>'+t('Status','Status','Estatus')+'</small><strong>'+status+'</strong></div>':'')+'</div>';
 const cards=missions.map((a,i)=>{
  const state=preview?'preview':i<step?'done':i===step?'current':'later';
  const live=state==='current';
  const badge=preview?'':live?t('Play mission','Mainkan misi','Jugar misión'):i<step?t('Completed','Selesai','Completada'):t('After mission ','Setelah misi ','Tras la misión ')+i;
  return '<li class="missionTile '+state+'"'+(live?' aria-current="step"':'')+'><button type="button" class="missionAction"'+(live?' id="playBoardMission"':' disabled')+'>'+
   '<span class="missionOrdinal">'+String(i+1).padStart(2,'0')+'</span><span class="missionInfo"><strong>'+esc(a.title[lang])+'</strong>'+
   '<small>'+icon('pin')+esc(place(a))+'</small>'+(a.background&&status?'<small class="missionAudience">'+esc(status)+'</small>':'')+
   (badge?'<span class="missionBadge">'+icon(live?'play':i<step?'check':'lock')+badge+'</span>':'')+'</span></button></li>'
 }).join('');
 return '<section class="missionBoard"><header><span>'+t('Level','Level','Nivel')+' '+n+(preview?' · '+t('Preview','Pratinjau','Vista previa'):' · '+step+'/'+missionCount)+'</span><h3>'+stageNames[stage][lang]+'</h3></header>'+profile+'<ol>'+cards+'</ol>'+
  (preview?'':'<button class="homeTile" id="chooseResidence">'+icon('home')+'<span><strong>'+t('My housing','Tempat tinggalku','Mi alojamiento')+'</strong><small>'+(home?esc(home.name[lang]):t('Choose housing','Pilih tempat tinggal','Elegir alojamiento'))+'</small></span>›</button>')+
  pathCards(game,lang,preview)+'</section>'
}
export function housingMarkup(stage,lang,home){
 const t=(...w)=>w[lang];
 return '<section class="missionBoard housingBoard"><header><span>Student Life</span><h3>'+t('Choose your housing','Pilih tempat tinggalmu','Elige tu alojamiento')+'</h3></header><div class="homeOptions">'+housingOptions(stage).map(id=>{
  const h=residence(id);
  return '<button id="home-'+id+'" aria-pressed="'+(id===home)+'">'+(h.pic?'<img src="'+h.pic+'" alt="">':'<span class="homeGlyph">'+icon('home')+'</span>')+'<strong>'+h.name[lang]+'</strong></button>'
 }).join('')+'</div><button id="homeBack" class="neutral wide">'+t('Back','Kembali','Volver')+'</button></section>'
}
