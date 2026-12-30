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
const statusNames={
 prospect:'Prospective|Calon mahasiswa|Aspirante',
 new:'New student|Mahasiswa baru|Nuevo ingreso',
 continuing:'Continuing|Mahasiswa aktif|En curso'
};
const levels={
 undergrad:['book','Undergraduate|Sarjana|Grado','B.A. / B.S. / B.Mus.'],
 master:['cap','Master’s|Magister|Maestría','M.Ed. / M.S. / MBA'],
 phd:['spark','Research|Doktor riset|Investigación','Ph.D.'],
 edd:['friends','Education|Doktor pendidikan|Educación','Ed.D.'],
 jd:['portfolio','Law|Hukum|Derecho','J.D.'],
 md:['heart','Medicine|Kedokteran|Medicina','M.D.']
};
const previews={
 undergrad:'Put together your first campus exhibit.|Siapkan pameran perdanamu di kampus.|Prepara tu primera exposición en el campus.',
 master:'Complete your practicum and present your final project.|Jalani praktik lapangan dan presentasikan proyek akhirmu.|Completa tus prácticas y presenta tu proyecto final.',
 phd:'Design a study and defend your dissertation.|Rancang penelitian dan pertahankan disertasimu dalam sidang.|Diseña un estudio y defiende tu tesis doctoral.',
 edd:'Test a new idea at a school and evaluate its impact.|Uji gagasan baru di sekolah dan nilai dampaknya.|Prueba una idea en una escuela y evalúa su impacto.',
 jd:'Argue a case in moot court.|Sampaikan argumenmu dalam peradilan semu.|Defiende un caso en un juicio simulado.',
 md:'Practice in the simulation lab and hand over a case.|Berlatih di lab simulasi dan lakukan serah terima kasus.|Practica en el laboratorio de simulación y haz el relevo de un caso.'
};
const applicationTopics={
 undergrad:['Class project|Proyek kelas|Proyecto de clase','Student club|Organisasi pelajar|Club estudiantil'],
 master:['Applied project|Proyek terapan|Proyecto aplicado','Peer mentoring|Mentoring sebaya|Mentoría entre pares'],
 phd:['Research question|Pertanyaan riset|Pregunta de investigación','Research community|Komunitas riset|Comunidad científica'],
 edd:['School improvement|Inovasi di sekolah|Mejora escolar','Teacher network|Jejaring guru|Red de docentes'],
 jd:['Legal essay|Esai hukum|Ensayo jurídico','Public service|Pengabdian masyarakat|Servicio público'],
 md:['Health research|Riset kesehatan|Investigación en salud','Volunteer work|Kerja sukarela|Voluntariado']
};
const trackNames={
 f:'F-1 · Vanderbilt',j:'J-1 · Vanderbilt',ext:'J-1 · IIE / Fulbright'
};
const visas={
 initial:'Arriving from abroad|Berangkat dari luar AS|Llegada desde el extranjero',
 pending:'No visa yet|Belum punya visa|Aún sin visa',
 transfer:'Transfer from a U.S. school|Pindahan dari kampus di AS|Traslado desde otro centro en EE. UU.',
 active:'Already checked in on campus|Sudah lapor kedatangan|Registro de llegada completo'
};
const funds={
 self:'Self-funded|Biaya pribadi|Fondos propios',
 scholarship:'University scholarship|Beasiswa universitas|Beca universitaria',
 government:'Government scholarship|Beasiswa pemerintah|Beca del gobierno',
 fulbright:'Fulbright',
 ra:'Research assistantship|Asisten riset|Asistente de investigación',
 ta:'Teaching assistantship|Asisten pengajar|Asistente docente',
 other:'Other sponsor|Sponsor lain|Otro patrocinador'
};
const locales=['en','id','es'];
const countries=('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW').split(' ');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const valid=(set,key,def)=>typeof key==='string'&&Object.hasOwn(set,key)?key:def;
const display=lang=>{
 try{
  const names=new Intl.DisplayNames([locales[lang]],{type:'region'});
  return c=>names.of(c)||c
 }catch{return c=>c==='ID'?'Indonesia':c==='US'?'United States':c}
};

export function profileLabel(profile,langIndex=0){
 const level=valid(programs,profile?.level,null);
 if(!level)return ['Student','Mahasiswa','Estudiante'][langIndex]||'Student';
 const [degree,program]=programs[level].find(([,p])=>p===profile.program)||programs[level][0];
 return degree+' · '+(program==='Human and Organizational Development'?'HOD':program)
}

export function chooseProfile({game,lang,tr,show,back,done,saveDraft}){
 const get=id=>document.getElementById('enroll'+id);
 const t=s=>s.split('|')[lang()]||s.split('|')[0];
 const old=game.arrival,locked=valid({...trackNames,local:''},old?.track,null);
 const started=!!(game.step||game.job||game.route||game.position||game.shifts?.length);
 const saved=game.profileDraft||{};
 let screen=[1,2,3].includes(saved.screen)?saved.screen:1;
 let status=valid(statusNames,saved.status,started?'continuing':'new');
 let level=valid(levels,saved.level,'undergrad');
 let program=programs[level].findIndex(([,p])=>p===saved.program);
 if(program<0)program=0;
 let track=locked||valid({...trackNames,local:''},saved.track,'local');
 let application=saved.application==='community'?'community':'project';
 let visa=saved.visa,funding=saved.funding,finished=false;
 const english=display(0),local=display(lang());
 let choices;
 let country=countries.find(c=>english(c)===saved.country)||'ID';
 const visaOptions=()=>{
  if(locked&&old.steps?.length)return ['initial'];
  if(status==='continuing')return ['active'];
  return status==='prospect'?['pending','initial','transfer']:['initial','pending','transfer']
 };
 function fundOptions(){
  return Object.keys(funds).filter(k=>{
   if(k==='self')return track==='local'||track==='f';
   if(k==='fulbright')return track==='ext';
   if(k==='ra'||k==='ta')return level==='master'||level==='phd'||level==='edd';
   return true
  })
 }
 function reconcile(){
  const allowed=visaOptions();
  if(!allowed.includes(visa))visa=allowed[0];
  const options=fundOptions();
  if(!options.includes(funding))funding=track==='ext'?'fulbright':options[0]
 }
 reconcile();
 function current(){
  const [degree,name,school]=programs[level][program];
  return {status,level,degree,school,program:name,track,visa:track==='local'?'local':visa,
   funding,country:track==='local'?'United States':english(country),...(status==='prospect'?{application}:{})}
 }
 function persist(){saveDraft?.({...current(),screen})}
 function mark(key){return '<span class="enrollIcon">'+icon(key)+'</span>'}
 function buttons(id,legend,entries,selected,layout){
  return '<fieldset class="enrollGroup"><legend>'+legend+'</legend><div class="enrollGrid '+layout+'">'+
   entries.map(([key,html])=>'<button type="button" aria-pressed="'+(selected===key)+'" id="enroll-'+id+'-'+key+'">'+html+'</button>').join('')+'</div></fieldset>'
 }
 function select(id,title,options,selected){
  return '<label class="enrollField" for="enroll-'+id+'">'+title+'<span><select id="enroll-'+id+'">'+options.map(([value,l])=>
   '<option value="'+value+'"'+(value===selected?' selected':'')+'>'+escape(l)+'</option>').join('')+'</select>'+icon('down')+'</span></label>'
 }
 function headline(text){return '<h3 tabindex="-1" id="enrollTitle">'+text+'</h3>'}
 function start(){
  return headline(tr('Your student story','Cerita kuliahmu','Tu vida universitaria'))+
   buttons('status',tr('Where do you start?','Mulai dari mana?','¿Dónde empiezas?'),Object.entries(statusNames).map(([k,v])=>[k,t(v)]),status,'enrollStarts')+
   buttons('level',tr('Choose a degree','Pilih jenjang studi','Elige un título'),Object.entries(levels).map(([k,[symbol,label,degree]])=>[
    k,mark(symbol)+'<span>'+t(label)+'<small>'+degree+'</small></span>']),level,'enrollLevels')+
   '<p class="enrollPreview" aria-live="polite">'+icon('spark')+t(previews[level])+'</p>'
 }
 const regionName=()=>track==='local'?tr('Domestic','Domestik AS','Nacional'):tr('International','Internasional','Internacional');
 function travel(){
  const p=current(),intl=track!=='local';
  const names=programs[level].map(([d,name],i)=>[i,d+' · '+name]);
  const region=locked?'<div class="enrollFixed">'+icon('studentid')+'<span><strong>'+regionName()+(intl?' · '+trackNames[track]:'')+'</strong><small>'+
   tr('Kept from your saved story.','Sesuai cerita yang tersimpan.','Se conserva tu perfil guardado.')+'</small></span></div>':
   buttons('region',tr('Student background','Asal mahasiswa','Procedencia'),[
    ['local',icon('home')+tr('Domestic','Domestik AS','Nacional')],
    ['international',icon('globe')+tr('International','Internasional','Internacional')]
   ],intl?'international':'local','enrollRegions');
  let fields='';
  if(intl){
   const visaList=visaOptions();
   choices??=countries.map(code=>[code,local(code)]).sort((a,b)=>a[1].localeCompare(b[1],locales[lang()]));
   fields='<div class="enrollIntl">'+select('country',tr('Home country','Negara asal','País de origen'),choices,country)+
    (locked?'':select('track',tr('Visa & sponsor','Visa dan sponsor','Visa y patrocinador'),Object.entries(trackNames),track))+
    (visaList.length===1?'<small class="enrollHint">'+t(visas[visa])+'</small>':
     select('visa',tr('Arrival status','Status kedatangan','Situación de llegada'),visaList.map(k=>[k,t(visas[k])]),visa))+'</div>'
  }
  return headline(tr('Your campus path','Jalur kuliahmu','Tu trayectoria'))+
   (names.length===1?'<div class="enrollFixed">'+icon('cap')+'<strong>'+escape(names[0][1])+'</strong></div>':
   select('program',tr('Program','Program studi','Programa'),names,program))+
   '<div class="enrollHint" id="enrollSchool" aria-live="polite">'+(p.program==='IDEATE'?'Innovative Design and Technology in Education · ':p.program.length>23?escape(p.program)+' · ':'')+escape(p.school)+'</div>'+
   region+fields
 }
 function review(){
  const p=current(),intl=track!=='local';
  const applying=status==='prospect';
  const line=(name,value)=>'<div><dt>'+name+'</dt><dd>'+escape(value)+'</dd></div>';
  const fundTitle=k=>k==='government'&&intl&&country==='ID'?t(funds[k])+' · LPDP':t(funds[k]);
  const topic=applying?select('application',tr('Application focus','Fokus pendaftaran','Tema de la solicitud'),
    [['project',t(applicationTopics[level][0])],['community',t(applicationTopics[level][1])]],application):'';
  const aid=select('funding',applying?tr('Funding','Pendanaan','Financiación'):tr('Funding for this story','Pendanaan dalam cerita','Fondos para esta historia'),fundOptions().map(k=>[k,fundTitle(k)]),funding);
  return headline(applying?tr('Review your application','Periksa pendaftaranmu','Revisa tu solicitud'):tr('Ready for campus?','Siap kuliah?','¿Todo listo?'))+
   '<div class="enrollCard"><div>'+icon('studentid')+t(statusNames[status])+'</div><strong>'+escape(p.degree+' · '+p.program)+'</strong><small>'+escape(p.school)+'</small>'+
   '<dl>'+line(tr('From','Asal','Origen'),local(intl?country:'US'))+
   line(tr('Profile','Profil','Perfil'),intl?trackNames[track]:regionName())+
   (intl?line(tr('Arrival','Kedatangan','Llegada'),t(visas[visa])):'')+'</dl></div>'+
   (applying?'<div class="enrollApplication">'+topic+aid+'</div>':aid)+
   '<div class="enrollHint">'+tr('Simulation only. No real application, funding or work authorization.','Hanya simulasi pendaftaran, pendanaan, dan izin kerja.','La solicitud, la financiación y el permiso de trabajo son simulados.')+'</div>'
 }
 function draw(focus='Title'){
  const index=screen-1;
  const titles=[tr('Student','Mahasiswa','Estudiante'),tr('Campus','Kampus','Campus'),tr('Review','Tinjau','Resumen')];
  const pitch=[tr('From your first choice to graduation.','Dari langkah pertama sampai wisuda.','Desde tu primera decisión hasta la graduación.'),tr('Meet your classmates in Nashville.','Temui teman kuliahmu di Nashville.','Conoce a tu clase en Nashville.'),tr('One campus. Your own story.','Satu kampus. Ceritamu sendiri.','Un campus. Tu propia historia.')];
  const art='<div class="enrollArt" data-stage="'+screen+'" aria-hidden="true"><span>'+icon('cap')+' Student Life</span><div>'+pitch[index]+'</div></div>';
  const stepper='<ol class="enrollProgress">'+titles.map((name,i)=>'<li '+(i===index?'aria-current="step"':i<index?'class="done"':'')+' aria-label="'+name+'"><b>'+(i<index?icon('check'):i+1)+'</b><span>'+name+'</span></li>').join('')+'</ol>';
  const prev='<button id="enrollBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button>';
  const action=status==='prospect'?tr('Apply in game','Daftar di gim','Solicitar en el juego'):tr('Play my story','Mulai bermain','Jugar mi historia');
  const next=screen===3?'<button id="enrollConfirm">'+action+icon('play')+'</button>':
   '<button id="enrollNext">'+tr('Next','Lanjut','Siguiente')+icon('right')+'</button>';
  const prevScroll=get('Body')?.scrollTop||0;
  show('<section id="enrollWrap" aria-labelledby="enrollTitle">'+art+'<div class="enrollFlow">'+stepper+
   '<div id="enrollBody">'+[start,travel,review][index]()+'</div><div class="enrollNav">'+prev+next+'</div></div></section>','enrollPanel');
  const step=screen;
  const bind=(id,fn,method='onclick')=>{
   const el=get(id);
   if(el)el[method]=()=>{
    if(finished||step!==screen||get(id)!==el)return;
    return fn(el.value)
   }
  };
  const change=(id,fn)=>bind(id,value=>{fn(value);reconcile();persist();draw(id)},'onchange');
  const pick=(key,fn)=>bind(key,()=>{fn();reconcile();persist();draw(key)});
  if(screen===1){
   for(const k of Object.keys(statusNames))pick('-status-'+k,()=>{if(k!==status)visa=null;status=k});
   for(const k of Object.keys(levels))pick('-level-'+k,()=>{if(k!==level)program=0;level=k})
  }else if(screen===2){
   if(programs[level].length>1)change('-program',v=>{if(programs[level][+v])program=+v});
   if(!locked){
    pick('-region-local',()=>{track='local'});
    pick('-region-international',()=>{if(track==='local')track='f'})
   }
   if(track!=='local'){
    if(!locked)change('-track',v=>{track=valid(trackNames,v,'f');if(track==='ext')funding='fulbright'});
    change('-country',v=>{if(countries.includes(v))country=v});
    if(visaOptions().length>1)change('-visa',v=>{visa=v})
   }
  }else{
   change('-funding',v=>{funding=v});
   if(status==='prospect')change('-application',v=>{application=v==='community'?'community':'project'})
  }
  function move(delta){screen+=delta;persist();draw()}
  bind('Back',()=>{if(screen>1)return move(-1);finished=true;return back()});
  if(screen===3)bind('Confirm',()=>{finished=true;return done(current())});
  else bind('Next',()=>move(1));
  get('Body').scrollTop=focus==='Title'?0:prevScroll;
  get(focus)?.focus?.({preventScroll:true})
 }
 draw()
}
