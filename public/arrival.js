import {packet,arrivalPlan,hiringPlan,cardPlan,trainingPlan,trainingOptions,tracks} from './intlSteps.js';
import {jobs} from './campusJobs.js';
import {icon} from './icons.js';
import {stationFor,stageFor,actionDocuments,outcomeFor} from './paperworkActions.js';
const $=id=>document.getElementById(id);
const link=(url,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>';
const button=(id,name,cls='')=>'<button id="'+id+'" class="caseBtn '+cls+'">'+name+'</button>';
// Keep an ordered record of completed decisions. Accept only a contiguous, known prefix.
export function cursor(steps,book){
 let k=0;
 while(k<steps.length&&book?.[k]===steps[k].id)k++;
 return k;
}
export function createArrival({state,lang,tr,save,show,fx,walkTo,clearWalk,presentAction}){
 const record=()=>state().arrival;
 const track=()=>Object.hasOwn(tracks,record()?.track)?record().track:null;
 let cached,cacheKey;
 const itinerary=()=>{
  const profile=state().profile,history=record()?.steps;
  const k=[track(),lang(),profile?.visa,profile?.country,profile?.funding,history?.[0],history?.[5]].join('-');
  if(k!==cacheKey){cached=arrivalPlan(track(),lang(),profile,history);cacheKey=k}
  return cached
 };
 const route=()=>itinerary().steps;
 const visiting=()=>state().stage==='visit';
 const betweenCards=()=>['move','gradMove','phdMove'].includes(state().stage)&&state().step===0&&rawCount()>=itinerary().split;
 const pending=()=>!visiting()&&!!track()&&!betweenCards()&&cursor(route(),record().steps)<route().length;
 const kind=()=>track()?'ie':state().funding==='fws'?'fws':'ie';
 const key=k=>(track()||kind())+'-'+k;
 const app=k=>state().applications?.[key(k)];
 const hiring=k=>hiringPlan(track(),lang(),jobs[k],kind(),app(k)?.existing,state().profile);
 const hire=k=>hiring(k).steps;
 const card=()=>cardPlan(lang(),state().profile);
 const unfinished=()=>Object.keys(jobs).find(k=>app(k)?.steps?.length&&!app(k).approved);
 const needsCard=()=>!visiting()&&!!track()&&!!record().worked&&cursor(card().steps,record().card)<2;
 const approved=k=>!!(app(k)?.approved&&cursor(hire(k),app(k).steps)===hire(k).length);
 const ready=k=>chosen()&&!pending()&&!needsCard()&&approved(k);
 function worked(){if(track()){record().worked=true;save()}}
 function panel(title,body,back,tag='Student Life'){
  show('<section class="caseFile"><header><button id="caseBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button><b>'+tag+'</b></header><h3>'+title+'</h3>'+body+
   '<small class="casePrivacy">'+tr('Practice only. No submissions or real data. Check current rules with ISSS, your sponsor and HR.','Hanya latihan. Tidak ada pengiriman atau data pribadi. Cek aturan terkini dengan ISSS, sponsor, dan HR.','Solo práctica, sin trámites ni datos reales. Verifica las normas con ISSS, tu patrocinador y RR. HH.')+'</small></section>','phonePanel casePanel');
  $('caseBack').onclick=back;
 }
 // A task is an action performed on fictional paperwork, never a true/false
 // or A/B assessment. Keep the same ordered IDs so existing saves resume.
 function walk(plan,log,tag,back,done,tip,limit=plan.steps.length,context={},onsite=false){
  const {steps}=plan,n=cursor(steps,log);
  if(n>=limit)return done();
  const step=steps[n],station=context.station||stationFor(step,{...context,track:track(),lang:lang()});
  if(!onsite&&station&&walkTo?.(station,step,()=>walk(plan,log,tag,back,done,tip,limit,context,cursor(steps,log)===n)))return;
  const inWorld=onsite&&!!station,visual=stageFor(step.id,lang());
  const sceneName=inWorld?station.office:visual.location,staff=inWorld?station.role:visual.role;
  const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const documents=actionDocuments(step,packet(step.id,track(),lang()),lang());
  const labels=documents.map(escape),total=limit,index=n;
  const details='<a class="paperReference" href="'+escape(step.url)+'" target="_blank" rel="noopener noreferrer">'+tr('Official guide','Panduan resmi','Guía oficial')+' ↗</a>';
  const stageHint=tr('Tap or drag each practice document onto the desk.','Ketuk atau seret setiap dokumen simulasi ke meja.','Toca o arrastra cada documento de práctica a la mesa.');
  const wait=['request','signed','booking','fee','ds160','letter','applySSA','optFile','optReceipt','atRequest','cptRequest'].includes(step.id);
  const nextLabel=wait?tr('Advance simulated review time','Majukan waktu tinjauan simulasi','Avanzar tiempo de revisión simulado'):context.kind==='training'&&n+1===limit?tr('Finish training rehearsal','Selesaikan latihan pelatihan','Finalizar práctica de formación'):tr('Continue the simulation','Lanjutkan simulasi','Continuar la simulación');
  const noReal=tr('Simulation only · no real personal data, payments, applications or authorization.','Hanya simulasi · tanpa data asli, pembayaran, permohonan atau izin nyata.','Solo simulación · sin datos reales, pagos, solicitudes ni permisos.');
  const documentTray=labels.length?'<div class="paperWorkspace"><div class="paperSource" aria-label="'+escape(tr('Your practice folder','Map latihanku','Tu expediente de práctica'))+'">'+labels.map((label,i)=>'<button id="paperDoc'+i+'" draggable="true" class="paperDocument"><span>▤</span><b>'+label+'</b><small>'+tr('PRACTICE','SIMULASI','PRÁCTICA')+'</small></button>').join('')+'</div><div class="paperDrop" id="paperDrop" aria-live="polite"><strong>'+tr('Desk / document tray','Meja / baki dokumen','Mesa / bandeja')+'</strong><span id="paperCount">0 / '+labels.length+'</span></div></div><small class="paperInstruction">'+stageHint+'</small>':'';
  const timeControl=step.id==='hours'?'<label class="paperHours" for="paperHours">'+tr('Hours to add this week','Jam tambahan pekan ini','Horas adicionales esta semana')+' <output id="paperHourCount">0 · 14 / 19</output><input id="paperHours" type="range" min="0" max="5" value="0" step="1"></label>':'';
  const stage=inWorld?'':'<div class="paperDiorama" data-set="'+visual.set+'" aria-hidden="true"><div class="paperWall"><b>'+escape(sceneName)+'</b><i></i><i></i><i></i></div>'+(visual.set==='desk'?'':'<img class="paperFigure" alt="" src="arrival-adviser.webp">')+'<div class="paperDesk"><div class="paperScreen"></div><div class="paperStack"></div><div class="paperStamp">✓</div></div><div class="paperFloor"></div></div>';
  const content=stage+'<section class="paperScene '+(inWorld?'paperInWorld':'paperPreflight')+'"><div class="paperToolbar"><button id="caseBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button><span>'+escape(tag)+' · '+(index+1)+' / '+total+'</span>'+details+'</div><div class="paperProgress"><progress max="'+total+'" value="'+index+'"></progress></div><div class="paperStory"><small>'+escape(staff)+' · '+escape(sceneName)+'</small><h3>'+escape(step.title)+'</h3><p>'+escape(step.scene)+'</p></div>'+documentTray+timeControl+'<div class="paperReceipt" id="paperReceipt" role="status" hidden></div><div class="paperActions"><button id="caseAction" '+(labels.length?'disabled':'')+'>'+icon('check')+'<span>'+escape(step.good)+'</span></button><button id="caseNext" hidden>'+nextLabel+' →</button></div><small class="casePrivacy">'+noReal+'</small></section>';
  if(presentAction)presentAction(content,staff,step,inWorld);
  else show(content,'paperworkPanel');
  const action=$('caseAction'),next=$('caseNext'),receipt=$('paperReceipt');
  action.disabled=!!labels.length;next.hidden=true;receipt.hidden=true;
  $('caseBack').onclick=back;
  const placed=new Set();
  function moveDocument(i){
   if(placed.has(i)||cursor(steps,log)!==n||$('caseAction')!==action||!labels[i])return;
   placed.add(i);const item=$('paperDoc'+i);
   item.disabled=true;item.classList?.add?.('paperPlaced');
   $('paperCount').textContent=placed.size+' / '+labels.length+' ✓';
   action.disabled=placed.size!==labels.length;fx?.('tap');
  }
  labels.forEach((_,i)=>{
   const doc=$('paperDoc'+i);
   doc.onclick=()=>moveDocument(i);
   doc.ondragstart=e=>{e.dataTransfer?.setData('text/plain',String(i))};
  });
  if(labels.length){
   $('paperDrop').ondragover=e=>e.preventDefault();
   $('paperDrop').ondrop=e=>{e.preventDefault();const val=e.dataTransfer?.getData('text/plain');if(/^\d+$/.test(val||''))moveDocument(+val)};
  }
  if(step.id==='hours'){
   const range=$('paperHours');
   range.oninput=()=>{$('paperHourCount').textContent=range.value+' · '+(14+ +range.value)+' / 19'};
  }
  action.onclick=()=>{
   if(action.disabled||placed.size!==labels.length||cursor(steps,log)!==n||$('caseAction')!==action)return;
   action.disabled=true;action.hidden=true;
   log.splice(n,log.length,step.id);save();fx?.('bell');
   receipt.hidden=false;receipt.textContent='✓ '+outcomeFor(step.id,lang())+(step.id==='hours'?' · '+($('paperHours').value||0)+' h': '');
   receipt.classList?.add?.('paperStamped');next.hidden=false;
  };
  next.onclick=()=>{
   if(next.hidden||next.disabled||$('caseNext')!==next||cursor(steps,log)!==n+1)return;
   next.disabled=true;walk(plan,log,tag,back,done,tip,limit,context)
  };
 }
 function run(plan,log,tag,back,done,tip,limit,context){
  const g=state(),token={kind:context.kind,key:context.key||null};
  g.paperworkResume=token;save();
  const complete=()=>{
   if(g.paperworkResume?.kind===token.kind&&g.paperworkResume?.key===token.key)delete g.paperworkResume;
   clearWalk?.();save();return done()
  };
  walk(plan,log,tag,back,complete,tip,limit,context)
 }
 const chosen=()=>!!track()||record()?.track==='local';
 const rawCount=()=>track()?cursor(route(),record().steps):0;
 // The campus engine uses 10 as the old pre-travel boundary. Keep that
 // internal contract without recording fake travel or interview steps.
 const count=()=>{
  if(!track())return 0;
  const n=rawCount(),{split,steps}=itinerary();
  return n>=steps.length?15:n<split?n:10+n-split
 };
 const displayCount=()=>rawCount();
 const displayTotal=()=>route().length;
 const preflight=()=>!visiting()&&!!track()&&rawCount()<itinerary().split;
 function followup(back,done){
  if(!needsCard())return done();
  return run(card(),record().card??=[],'Student Life · SSN',back,done,null,card().steps.length,{kind:'card'})
 }
 function start(back,done){
  if(!pending())return done();
  const rec=record(),trip=preflight();
  const stage=trip?(route()[0].id==='transfer'?'SEVIS':tr('Departure','Keberangkatan','Salida')):'ISSS';
  return run(itinerary(),rec.steps??=[],stage+' · '+tracks[track()],back,done,null,trip?itinerary().split:route().length,{kind:'arrival',preflight:trip})
 }
 function choose(back,done){
  if(chosen())return done();
  const options={...tracks,local:tr('Domestic student','Mahasiswa domestik AS','Estudiante nacional de EE. UU.')};
  const note=tr('You’re in! Which student are you playing? This choice stays with your story.','Kamu diterima! Pilih profil yang kamu perankan sepanjang cerita ini.','¡Te aceptaron! Elige el perfil que interpretarás durante esta historia.');
  panel(tr('Your Vanderbilt letter','Surat dari Vanderbilt','Tu carta de Vanderbilt'),
   '<p>'+note+'</p>'+Object.entries(options).map(([k,name])=>button('route'+k,'<span>'+name+'<small>'+
    (k==='local'?tr('Meet Maya at Old Gym','Temui Maya di Old Gym','Conoce a Maya en Old Gym'):
    (k==='f'?'I-20':'DS-2019')+' · '+(k==='ext'?tr('External sponsor','Sponsor luar','Patrocinador externo'):'Vanderbilt ISSS'))+'</small></span>→')).join(''),back);
  for(const k of Object.keys(options))$('route'+k).onclick=()=>{
   if(chosen())return;
   state().arrival={track:k,steps:[],card:[]};save();return done()
  }
 }
 function journal(){
  if(!chosen())return '';
  const chapters=[];
  function add(name,plan,log){
   const {steps,groups}=plan,n=cursor(steps,log);
   if(!n)return;
   const count=n,total=steps.length;
   const recap='<ol>'+steps.slice(0,n).map(s=>'<li>'+link(s.url,s.title)+'<p>'+s.good+'</p></li>').join('')+'</ol>';
   const heading=name+' · '+count+'/'+total;
   chapters.push(groups?'<details><summary>'+heading+'</summary>'+recap+'</details>':'<h4>'+heading+'</h4>'+recap)
  }
  if(track())add(tracks[track()],itinerary(),record().steps);
  for(const [k,role] of Object.entries(jobs))if(app(k))add(role.office,hiring(k),app(k).steps);
  if(track())add('SSN',card(),record().card);
  for(const type of trainingOptions(track()))if(state().training?.[track()]?.[type])add(type.toUpperCase(),trainingPlan(track(),lang(),type),state().training[track()][type]);
  return chapters.length?'<details class="lifeRecords"><summary>'+tr('My paperwork & jobs','Berkas dan pekerjaanku','Mis trámites y empleos')+'</summary>'+chapters.join('')+'</details>':''
 }
 function apply(k,done,back){
  if(!Object.hasOwn(jobs,k))return back();
  if(!chosen())return choose(back,()=>apply(k,done,back));
  if(pending())return start(back,()=>apply(k,done,back));
  if(needsCard())return followup(back,()=>apply(k,done,back));
  if(approved(k))return done();
  const g=state(),token=key(k);
  g.applications??={};
  const a=g.applications[token]??={existing:!!g.hired?.[track()||'local'],steps:[]};
  // An unfinished second application must not request a second SSN.
  if(!a.existing&&g.hired?.[track()||'local'])a.existing=true;
  save();
  const plan=hiring(k),steps=plan.steps;
  run(plan,a.steps,jobs[k].office+' · '+kind().toUpperCase(),back,()=>{
   if(key(k)!==token||pending()||cursor(steps,a.steps)!==steps.length)return back();
   a.approved=true;g.hired??={};g.hired[track()||'local']=true;save();
   if(ready(k))return done()
  },jobs[k].hint[lang()],steps.length,{kind:'job',key:k,job:jobs[k]})
 }
 function train(type,back,done){
  if(!trainingOptions(track()).includes(type))return back();
  if(pending())return start(back,()=>train(type,back,done));
  if(needsCard())return followup(back,()=>train(type,back,done));
  const g=state(),plan=trainingPlan(track(),lang(),type);
  g.training??={};g.training[track()]??={};const log=g.training[track()][type]??=[];
  return run(plan,log,type.toUpperCase(),back,done,null,plan.steps.length,{kind:'training',key:type})
 }
 function reviewMission(m,station,back,done){
  const visa=m.place==='admissions',doc=track()==='f'?'I-20':'DS-2019',source=visa?'https://www.vanderbilt.edu/isss/new-students-and-scholars/':'https://www.vanderbilt.edu/isss/check-in/';
  const steps=[{id:visa?'signed':'i94',title:m.title[lang()],url:source,
   scene:visa?tr('Review the sample passport and '+doc+' with your guide. Immigration documents in this game are fictional. Consult your actual issuer about errors.','Periksa paspor dan '+doc+' contoh bersama pendamping. Dokumen imigrasi dalam gim ini fiktif. Konsultasi dengan penerbit asli jika ada kesalahan.','Revisa el pasaporte y '+doc+' de muestra con tu guía. Los documentos del juego son ficticios. Consulta errores con el emisor real.'):
    tr('Bring your sample arrival record to the adviser. Record your check-in practice; confirm actual SEVIS registration or validation with your real ISSS office or sponsor.','Bawa catatan kedatangan contoh ke penasihat. Simpan latihan check-in; konfirmasikan registrasi atau validasi SEVIS nyata dengan ISSS atau sponsor asli.','Lleva el registro de llegada al asesor. Guarda la práctica; confirma el registro o validación SEVIS real con ISSS o patrocinador.'),
   good:visa?tr('Review and file the sample document','Periksa dan simpan dokumen contoh','Revisar y guardar el documento de muestra'):tr('Save the sample arrival record','Simpan catatan kedatangan contoh','Guardar registro de llegada de muestra')}];
  walk({steps},[],'Student Life · ISSS',back,done,null,1,{kind:'review',station},true)
 }
 function trainingMenu(back,done){
  if(!trainingOptions(track()).length)return back();
  const options=trainingOptions(track());
  panel(tr('Practical training rehearsals','Simulasi pelatihan kerja','Prácticas profesionales'),
   '<p>'+tr('Walk to each fictional adviser or service station on campus. Complete actions using sample records, not real applications.','Datangi setiap penasihat atau loket layanan fiktif di kampus. Tuntaskan tindakan dengan berkas contoh, bukan permohonan nyata.','Visita a cada asesor o servicio ficticio en el campus. Completa acciones con registros de muestra, no solicitudes reales.')+'</p>'+
   options.map(type=>{const plan=trainingPlan(track(),lang(),type),n=cursor(plan.steps,state().training?.[track()]?.[type]);return button('training-'+type,'<span><b>'+type.toUpperCase()+'</b> · '+n+' / '+plan.steps.length+'</span>→')}).join(''),back);
  for(const type of options)$('training-'+type).onclick=()=>train(type,back,done);
 }
 return {choose,chosen,count,displayCount,displayTotal,next:()=>pending()?route()[rawCount()]?.title||'':'',train,reviewMission,trainingMenu,trainingOptions:()=>visiting()?[]:trainingOptions(track()),total:()=>track()?15:0,preflight,journal,followup,start,track,pending,kind,unfinished,needsCard,apply,ready,approved,worked,progress:k=>app(k)?.steps?.length||0};
}
