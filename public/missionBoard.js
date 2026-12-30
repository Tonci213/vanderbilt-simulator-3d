import {profileParts} from './enrollment.js';
import {esc} from './academicPath.js';
import {stageNames,savedStage,nextStage,levelNumber,housingOptions,residence} from './studentLevels.js';
import {icon} from './icons.js';

export function boardMarkup({game,missions,lang,place,preview=false}){
 const stage=savedStage(game),n=levelNumber(game),t=(...words)=>words[lang],step=game.step||0;
 const titles=stageNames[stage],home=residence(game.home);
 const [role,status]=preview?[]:profileParts(game.profile,lang);
 const profile=preview?'':'<div class="boardProfile"><div><small>'+t('Role','Peran','Rol')+'</small><strong>'+role+'</strong></div>'+
  (status?'<div><small>'+t('Status','Status','Estatus')+'</small><strong>'+status+'</strong></div>':'')+'</div>';
 const cards=missions.map((a,i)=>{
  const state=i<step?'done':i===step?'current':'later';
  const status=i<step?t('Done','Selesai','Lista'):i===step?t('Current mission','Misi aktif','Misión actual'):t('Upcoming','Berikutnya','Próxima');
  return '<li class="missionTile '+state+'"'+(!preview&&i===step?' aria-current="step"':'')+'><span class="missionOrdinal">'+(i<step?'✓ ': '')+String(i+1).padStart(2,'0')+'</span><span><strong>'+esc(a.title[lang])+'</strong><small>'+icon('pin')+esc(place(a))+'</small></span>'+(!preview&&i===step?'<em>'+status+'</em>':'')+'</li>'
 }).join('');
 return '<section class="missionBoard"><header><span>'+t('Level','Level','Nivel')+' '+n+(preview?' · '+t('Preview','Pratinjau','Vista previa'):' · '+step+'/10')+'</span><h3>'+titles[lang]+'</h3></header>'+profile+'<ol>'+cards+'</ol>'+
  (preview?'':'<button class="homeTile" id="chooseResidence">'+icon('home')+'<span><strong>'+t('My housing','Tempat tinggalku','Mi alojamiento')+'</strong><small>'+(home?esc(home.name[lang]):t('Choose housing','Pilih tempat tinggal','Elegir alojamiento'))+'</small></span>›</button>')+
  '<footer>'+t('Next level','Level berikutnya','Siguiente nivel')+' · '+stageNames[nextStage(stage)][lang]+'</footer></section>'
}
export function housingMarkup(stage,lang,home){
 const t=(...w)=>w[lang];
 return '<section class="missionBoard housingBoard"><header><span>Student Life</span><h3>'+t('Choose your housing','Pilih tempat tinggalmu','Elige tu alojamiento')+'</h3></header><div class="homeOptions">'+housingOptions(stage).map(id=>{
  const h=residence(id);
  return '<button id="home-'+id+'" aria-pressed="'+(id===home)+'">'+(h.pic?'<img src="'+h.pic+'" alt="">':'<span class="homeGlyph">'+icon('home')+'</span>')+'<strong>'+h.name[lang]+'</strong></button>'
 }).join('')+'</div><button id="homeBack" class="neutral wide">'+t('Back','Kembali','Volver')+'</button></section>'
}
