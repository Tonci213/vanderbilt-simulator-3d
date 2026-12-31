import {yearLimits} from './studentYears.js';
import {icon} from './icons.js';

// Curated in-game combinations. Only codes and known names are saved, never
// form input, personal identifiers or sensitive documents.
const peabody='Peabody College',arts='College of Arts and Science',computing='College of Connected Computing';
export const programs={
 undergrad:[
  ['B.S.','Human and Organizational Development',peabody],
  ['B.A.','English',arts],
  ['B.A.','Economics',arts],
  ['B.Mus.','Music','Blair School of Music']
 ],
 master:[
  ['M.Ed.','IDEATE',peabody],
  ['M.A.','Economics',arts],
  ['M.S.','Computer Science',computing],
  ['MBA','Business Administration','Owen Graduate School of Management']
 ],
 phd:[
  ['Ph.D.','Education Policy and Leadership',peabody],
  ['Ph.D.','Computer Science',computing]
 ],
 edd:[
  ['Ed.D.','K-12 Educational Leadership and Policy',peabody],
  ['Ed.D.','Higher Education Leadership and Policy',peabody]
 ],
 jd:[['J.D.','Law','Vanderbilt Law School']],
 md:[['M.D.','Medicine','School of Medicine']]
};
const roles={
 prospective:{label:'Prospective',level:'undergrad',icon:'pin'},
 undergrad:{label:'Undergrad',level:'undergrad',icon:'book'},
 graduate:{label:'Graduate',level:'master',icon:'cap'},
 phd:{label:'PhD',level:'phd',icon:'spark'}
};
const backgrounds={international:'International Student',domestic:'Domestic Student'};
const internationalTracks=['f','j','ext'];
const incomingVisas=['pending','initial','transfer','active'];
const fundingTypes=['self','scholarship','government','fulbright','ra','ta','other'];
const degreeNames={undergrad:'Undergraduate',master:'Graduate',phd:'PhD'};
function legacyRole(p){
 if(!Object.hasOwn(programs,p.level))return null;
 if(p.status==='prospect')return 'prospective';
 if(p.level==='phd'||p.level==='undergrad')return p.level;
 return 'graduate'
}
export function backgroundOf(p){
 if(!p)return null;
 if(['citizen','local'].includes(p.background))return 'domestic';
 return Object.hasOwn(backgrounds,p.background)?p.background:
  p.track==='local'?'domestic':internationalTracks.includes(p.track)?'international':null
}
export function profileParts(p,lang=0){
 const role=p&&(Object.hasOwn(roles,p.role)?p.role:legacyRole(p));
 if(!role)return [['Student','Mahasiswa','Estudiante'][lang],null];
 const background=backgroundOf(p);
 return [roles[role].label,background?backgrounds[background]:null]
}
export function profileLabel(p,lang=0){return profileParts(p,lang).filter(Boolean).join(' · ')}
const yearsFor={undergrad:yearLimits.undergrad,graduate:yearLimits.master,phd:yearLimits.phd};
const options={prospective:'Prospective',new:'New Student',undergrad:'Undergrad',graduate:'Master',phd:'PhD'};
export function pickerState(saved={},stage){
 const degree=saved.entryStatus==='new'&&saved.role===null?null:Object.hasOwn(roles,saved.role)?saved.role:legacyRole(saved);
 const status=stage==='visit'?'prospective':['move','gradMove','phdMove'].includes(stage)?'new':
  ['undergrad','master','phd'].includes(stage)?degree:saved.entryStatus||(degree==='prospective'?'prospective':saved.status==='new'?'new':degree);
 return {entryStatus:Object.hasOwn(options,status)?status:null,role:degree,year:saved.year||1,background:backgroundOf(saved),visaTrack:internationalTracks.includes(saved.visaTrack)?saved.visaTrack:internationalTracks.includes(saved.track)?saved.track:'f'}
}
export function academicPicker({saved={},stage,locked,tr,change=()=>{}}){
 const state=pickerState(saved,stage);
 if(internationalTracks.includes(locked))state.background='international';
 if(locked==='local')state.background='domestic';
 const allowed=k=>!locked||(locked==='local'?k!=='international':k==='international');
 const ready=()=>Boolean(state.entryStatus&&state.role&&state.background);
 function optionsFor(){
  const groups=[['role',tr('Starting point','Mulai sebagai','Punto de partida'),Object.keys(options),state.entryStatus,k=>icon(roles[k]?.icon||'home')+options[k]]];
  if(state.entryStatus==='new')groups.push(['degree',tr('New student program','Program mahasiswa baru','Programa de ingreso'),['undergrad','graduate','phd'],state.role,k=>roles[k].label]);
  if(Object.hasOwn(yearsFor,state.entryStatus))groups.push(['year',tr('Year of study','Tahun kuliah','Año de estudios'),Array.from({length:yearsFor[state.role]},(_,i)=>i+1),state.year,k=>String(k)]);
  groups.push(['background',tr('Student background','Latar mahasiswa','Procedencia'),Object.keys(backgrounds),state.background,k=>backgrounds[k]]);
  if(state.background==='international'&&state.entryStatus!=='prospective')groups.push(['visaTrack',tr('Visa story','Jalur cerita visa','Historia de visado'),internationalTracks,state.visaTrack,k=>({f:'F-1',j:'J-1',ext:'J-1 · Fulbright / IIE'})[k]]);
  return groups
 }
 function html(){
  return optionsFor().map(([g,title,keys,selected,label])=>'<fieldset><legend>'+title+'</legend><div class="enrollGrid '+g+'">'+keys.map(k=>'<button type="button" id="enroll-'+g+'-'+k+'" aria-pressed="'+(selected===k)+'"'+(g==='background'&&!allowed(k)?' disabled':'')+'>'+label(k)+'</button>').join('')+'</div></fieldset>').join('')
 }
 function bind(redraw){
  for(const [g,,keys] of optionsFor())for(const k of keys){
   const id='enroll-'+g+'-'+k,el=document.getElementById(id);
   if(g==='background'&&!allowed(k))continue;
   el.onclick=()=>{
    if(document.getElementById(id)!==el||el.disabled)return;
    if(g==='role'){
     if(state.entryStatus!==k){state.entryStatus=k;state.role=k==='new'?null:k;state.year=1}
    }else if(g==='degree')state.role=k;
    else state[g]=k;
    change({...saved,...state});redraw(id)
   }
  }
 }
 function result(){
  if(!ready())return null;
  const {role,background,entryStatus}=state,oldRole=legacyRole(saved);
  const level=role===oldRole?saved.level:roles[role].level;
  const prev=programs[level]?.find(([,name])=>name===saved.program);
  const [degree,program,school]=prev||(degreeNames[level]?[degreeNames[level],'','Vanderbilt University']:programs[level][0]);
  const status=entryStatus==='prospective'?'prospect':entryStatus==='new'?'new':'continuing';
  const track=background==='international'?(internationalTracks.includes(locked)?locked:state.visaTrack||'f'):'local';
  const visa=track==='local'?'local':incomingVisas.includes(saved.visa)&&track===saved.track?saved.visa:status==='prospect'?'pending':status==='continuing'?'active':'initial';
  const profile={role,background,entryStatus,status,year:entryStatus==='prospective'?null:Math.max(1,Math.min(yearsFor[role],Math.trunc(state.year)||1)),level,degree,program,school,track,visa,
   funding:fundingTypes.includes(saved.funding)&&saved.track===track?saved.funding:'self'};
  if(track!=='local'&&saved.track===track&&typeof saved.country==='string')profile.country=saved.country;
  if(status==='prospect'&&saved.application==='community')profile.application='community';
  return profile
 }
 return {html,bind,ready,result,studyRole:()=>state.role}
}
export function chooseProfile({game,tr,show,back,done,saveDraft}){
 const locked=game.arrival?.track, picker=academicPicker({tr,saved:game.profileDraft||{},locked,change:saveDraft});
 let finished=false;
 function draw(focus='enrollTitle'){
  show('<section id="enrollWrap" aria-labelledby="enrollTitle"><div class="enrollArt" aria-hidden="true"></div>'+
   '<div class="enrollFlow"><div id="enrollBody"><h3 id="enrollTitle" tabindex="-1">'+tr('Your student profile','Profil mahasiswa','Tu perfil estudiantil')+'</h3>'+
   picker.html()+'</div><div class="enrollNav"><button id="enrollBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button><button id="enrollConfirm"'+(picker.ready()?'':' disabled')+'>'+tr('Open mission cards','Buka kartu misi','Ver misiones')+icon('right')+'</button></div></div></section>','enrollPanel');
  picker.bind(draw);
  document.getElementById('enrollBack').onclick=()=>{if(!finished){finished=true;return back()}};
  document.getElementById('enrollConfirm').onclick=()=>{if(!finished&&picker.ready()){finished=true;return done(picker.result())}};
  document.getElementById(focus)?.focus?.({preventScroll:true})
 }
 draw()
}
