import {packet,arrivalPlan,hiringPlan,cardPlan,tracks} from './intlSteps.js';
import {jobs} from './campusJobs.js';
import {icon} from './icons.js';
const $=id=>document.getElementById(id);
const link=(url,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>';
const button=(id,name,cls='')=>'<button id="'+id+'" class="caseBtn '+cls+'">'+name+'</button>';
// Keep an ordered record of completed decisions. Accept only a contiguous, known prefix.
export function cursor(steps,book){
 let k=0;
 while(k<steps.length&&book?.[k]===steps[k].id)k++;
 return k;
}
export function createArrival({state,lang,tr,save,show,fx}){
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
 function groupIndex(plan,n){
  if(!plan.groups)return n;
  const index=plan.groups.findIndex(g=>g.end>n);
  return index<0?plan.groups.length:index
 }
 function activeStep(plan,n){
  const {steps,groups}=plan,index=groupIndex(plan,n);
  if(!groups)return steps[n];
  const decision=groups[index]?.decision;
  if(!decision)return;
  // Saves made mid-card by the older game resume with the first unfinished
  // item, without asking the student to repeat a decision already recorded.
  if(n>(groups[index-1]?.end||0))return steps[n];
  return decision
 }
 function walk(plan,log,tag,back,done,tip,limit=plan.steps.length){
  const {steps,groups}=plan,n=cursor(steps,log);
  if(n>=limit)return done();
  const step=activeStep(plan,n),index=groupIndex(plan,n);
  const end=groups?.[index].end??n+1,total=groups?.length??steps.length;
  const previous=groups?groups[index-1]?.decision:steps[n-1];
  const details=groups?'<details class="caseReview"><summary>'+tr('Steps & official links','Urutan dan sumber resmi','Pasos y fuentes oficiales')+'</summary><ol>'+
   steps.slice(n,end).map(x=>'<li>'+link(x.url,x.title)+'<p>'+x.scene+'</p></li>').join('')+'</ol></details>':'';
  const goodIndex=(step.id.charCodeAt(0)+n+step.id.length)%2;
  const options=[step.good,step.bad];
  if(goodIndex)options.reverse();
  const documents=!groups&&packet(step.id,track(),lang());
  const folder=documents?'<fieldset class="fileList"><legend>'+tr('Choose the required documents','Pilih berkas yang diperlukan','Elige los documentos necesarios')+'</legend>'+documents.map((d,j)=>'<label><input id="doc'+j+'" type="checkbox">'+d.name+'</label>').join('')+'</fieldset>':'';
  panel(step.title,
   '<div class="caseProgress"><progress max="'+total+'" value="'+index+'"></progress><b>'+(index+1)+' / '+total+'</b></div>'+
   (previous?'<small class="casePrev">✓ '+previous.title+'</small>':'')+
   '<p>'+step.scene+'</p>'+details+folder+'<div class="caseChoices">'+options.map((s,k)=>button('caseChoice'+k,'<b>'+['A','B'][k]+'</b><span>'+s+'</span>')).join('')+
   '</div><div class="caseFeedback" id="caseFeedback" role="status"></div>'+
   '<footer>'+link(step.url,tr('Official reference','Sumber resmi','Fuente oficial'))+
   (n?'<details><summary>'+tr('Completed steps','Langkah selesai','Pasos completados')+'</summary><ol>'+steps.slice(0,n).map(a=>'<li>'+a.title+'</li>').join('')+'</ol></details>':'')+'</footer>',back,tag);
  options.forEach((_,k)=>{
   const b=$('caseChoice'+k);
   b.onclick=()=>{
    if(cursor(steps,log)!==n||$('caseChoice'+k)!==b)return;
    if(k!==goodIndex){
     b.disabled=true;
     $('caseFeedback').textContent=(step.id==='interview'&&tip?tip+' ':'')+tr('Try again. Review the instructions above.','Coba lagi. Perhatikan petunjuk di atas.','Inténtalo de nuevo. Revisa las indicaciones.');
     return
    }
    if(documents){
     const missing=documents.filter((d,i)=>d.required&&!$('doc'+i).checked);
     const extra=documents.filter((d,i)=>!d.required&&$('doc'+i).checked);
     if(missing.length||extra.length){
      $('caseFeedback').textContent=extra.length?tr('Remove the unnecessary document','Hapus berkas yang tidak diminta','Quita el documento innecesario')+' · '+extra[0].name:
       tr('A document is missing','Berkas masih kurang','Falta un documento')+' · '+missing[0].name;
      return;
     }
    }
    log.splice(n,log.length,...steps.slice(n,end).map(x=>x.id));
    save();fx?.('bell');walk(plan,log,tag,back,done,tip,limit)
   }
  })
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
 const displayCount=()=>groupIndex(itinerary(),rawCount());
 const displayTotal=()=>itinerary().groups?.length??route().length;
 const preflight=()=>!visiting()&&!!track()&&rawCount()<itinerary().split;
 function followup(back,done){
  if(!needsCard())return done();
  return walk(card(),record().card??=[],'Student Life · SSN',back,done)
 }
 function start(back,done){
  if(!pending())return done();
  const rec=record(),trip=preflight();
  const stage=trip?(route()[0].id==='transfer'?'SEVIS':tr('Departure','Keberangkatan','Salida')):'ISSS';
  return walk(itinerary(),rec.steps??=[],stage+' · '+tracks[track()],back,done,null,trip?itinerary().split:route().length)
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
   const count=groupIndex(plan,n),total=groups?.length??steps.length;
   const recap='<ol>'+steps.slice(0,n).map(s=>'<li>'+link(s.url,s.title)+'<p>'+s.good+'</p></li>').join('')+'</ol>';
   const heading=name+' · '+count+'/'+total;
   chapters.push(groups?'<details><summary>'+heading+'</summary>'+recap+'</details>':'<h4>'+heading+'</h4>'+recap)
  }
  if(track())add(tracks[track()],itinerary(),record().steps);
  for(const [k,role] of Object.entries(jobs))if(app(k))add(role.office,hiring(k),app(k).steps);
  if(track())add('SSN',card(),record().card);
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
  walk(plan,a.steps,jobs[k].office+' · '+kind().toUpperCase(),back,()=>{
   if(key(k)!==token||pending()||cursor(steps,a.steps)!==steps.length)return back();
   a.approved=true;g.hired??={};g.hired[track()||'local']=true;save();
   panel(jobs[k].office,'<div class="casePass">✓ '+jobs[k].title[lang()]+'</div><p>'+tr('Cleared in this simulation. Complete the task on site to earn credits.','Administrasi simulasi selesai. Tuntaskan tugas di lokasi untuk mendapat upah dalam gim.','Trámites simulados completos. Termina la tarea en el lugar para cobrar.')+'</p>'+button('casePlay',tr('Continue','Lanjutkan','Continuar'),'caseGo'),back,'Vanderbilt · '+kind().toUpperCase());
   const play=$('casePlay');
   play.onclick=()=>{if(!play.disabled&&$('casePlay')===play&&ready(k)){play.disabled=true;done()}}
  },jobs[k].hint[lang()])
 }
 return {choose,chosen,count,displayCount,displayTotal,next:()=>pending()?activeStep(itinerary(),rawCount()).title:'',total:()=>track()?15:0,preflight,journal,followup,start,track,pending,kind,unfinished,needsCard,apply,ready,approved,worked,progress:k=>app(k)?.steps?.length||0};
}
