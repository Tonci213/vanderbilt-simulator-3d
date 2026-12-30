import {icon} from './icons.js';

// Curated in-game combinations. Only codes and known names are saved, never
// form input, personal identifiers or sensitive documents.
const peabody='Peabody College',arts='College of Arts and Science',computing='College of Connected Computing';
const programs={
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
const backgrounds={international:'International Student',local:'Local Student',citizen:'US Citizen'};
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
 return Object.hasOwn(backgrounds,p.background)?p.background:
  p.track==='local'?'local':internationalTracks.includes(p.track)?'international':null
}
export function profileParts(p,lang=0){
 const role=p&&(Object.hasOwn(roles,p.role)?p.role:legacyRole(p));
 if(!role)return [['Student','Mahasiswa','Estudiante'][lang],null];
 const background=backgroundOf(p);
 return [roles[role].label,background?backgrounds[background]:null]
}
export function profileLabel(p,lang=0){return profileParts(p,lang).filter(Boolean).join(' · ')}
export function chooseProfile({game,tr,show,back,done,saveDraft}){
 const get=id=>document.getElementById('enroll'+id);
 const saved=game.profileDraft||{};
 const oldRole=legacyRole(saved);
 const locked=game.arrival?.track;
 const fixedIntl=internationalTracks.includes(locked);
 let role=Object.hasOwn(roles,saved.role)?saved.role:oldRole;
 let background=Object.hasOwn(backgrounds,saved.background)?saved.background:
  saved.track==='local'?'local':internationalTracks.includes(saved.track)?'international':null;
 if(fixedIntl)background='international';
 if(locked==='local'&&background!=='citizen')background='local';
 let finished=false;
 const allowed=key=>fixedIntl?key==='international':locked==='local'?key!=='international':true;
 function choose(group,key){
  if(group==='role')role=key;
  else background=key;
  saveDraft?.({...saved,role,background});
  draw('-'+group+'-'+key)
 }
 function result(){
  const sameStory=role===oldRole;
  const level=sameStory?saved.level:roles[role].level;
  const previous=sameStory&&programs[level].find(([,name])=>name===saved.program);
  const [degree,program,school]=previous||(degreeNames[level]?[degreeNames[level],'','Vanderbilt University']:programs[level][0]);
  const intl=background==='international';
  const track=intl?(fixedIntl?locked:internationalTracks.includes(saved.track)?saved.track:'f'):'local';
  const status=role==='prospective'?'prospect':sameStory&&saved.status==='continuing'?'continuing':'new';
  const visa=!intl?'local':locked&&game.arrival?.steps?.length?'initial':
   incomingVisas.includes(saved.visa)&&saved.track===track?saved.visa:status==='prospect'?'pending':'initial';
  const profile={role,background,status,level,degree,program,school,track,visa,
   funding:fundingTypes.includes(saved.funding)&&saved.track===track?saved.funding:'self'};
  if(intl&&saved.track===track&&typeof saved.country==='string')profile.country=saved.country;
  if(status==='prospect'&&saved.application==='community')profile.application='community';
  return profile
 }
 function draw(focus='Title'){
  function group(id,title,keys,selected,label){
   return '<fieldset><legend>'+title+'</legend><div class="enrollGrid '+id+'">'+keys.map(key=>
    '<button type="button" id="enroll-'+id+'-'+key+'" aria-pressed="'+(key===selected)+'"'+
    (id==='background'&&!allowed(key)?' disabled':'')+'>'+label(key)+'</button>').join('')+'</div></fieldset>'
  }
  const roleGroup=group('role',tr('Student role','Peran mahasiswa','Perfil estudiantil'),Object.keys(roles),role,
   key=>icon(roles[key].icon)+roles[key].label);
  const backgroundGroup=group('background',tr('Student background','Latar mahasiswa','Procedencia'),Object.keys(backgrounds),background,
   key=>icon({international:'globe',local:'home',citizen:'studentid'}[key])+backgrounds[key]);
  const ready=Boolean(role&&background);
  show('<section id="enrollWrap" aria-labelledby="enrollTitle"><div class="enrollArt" aria-hidden="true"></div>'+
   '<div class="enrollFlow"><div id="enrollBody"><h3 id="enrollTitle" tabindex="-1">'+tr('Your student profile','Profil mahasiswa','Tu perfil estudiantil')+'</h3>'+
   roleGroup+backgroundGroup+'</div><div class="enrollNav"><button id="enrollBack">'+icon('left')+tr('Back','Kembali','Volver')+
   '</button><button id="enrollConfirm"'+(ready?'':' disabled')+'>'+tr('Start playing','Mulai bermain','Empezar a jugar')+icon('play')+
   '</button></div></div></section>','enrollPanel');
  function bind(id,fn){
   const el=get(id);
   el.onclick=()=>{if(!finished&&get(id)===el&&!el.disabled)return fn()}
  }
  for(const key of Object.keys(roles))bind('-role-'+key,()=>choose('role',key));
  for(const key of Object.keys(backgrounds))if(allowed(key))bind('-background-'+key,()=>choose('background',key));
  bind('Back',()=>{finished=true;return back()});
  bind('Confirm',()=>{if(ready){finished=true;return done(result())}});
  get(focus)?.focus?.({preventScroll:true})
 }
 draw()
}
