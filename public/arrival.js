import {packet,arrivalSteps,hiringSteps,cardSteps,tracks} from './intlSteps.js';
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
 const route=()=>{
  const k=track()+'-'+lang();
  if(k!==cacheKey){cached=arrivalSteps(track(),lang());cacheKey=k}
  return cached
 };
 const pending=()=>!!track()&&cursor(route(),record().steps)<route().length;
 const kind=()=>track()?'ie':state().funding==='fws'?'fws':'ie';
 const key=k=>(track()||kind())+'-'+k;
 const app=k=>state().applications?.[key(k)];
 const hire=k=>hiringSteps(track(),lang(),jobs[k],kind(),app(k)?.existing);
 const unfinished=()=>Object.keys(jobs).find(k=>app(k)?.steps?.length&&!app(k).approved);
 const needsCard=()=>!!track()&&record().worked&&cursor(cardSteps(lang()),record().card)<2;
 const approved=k=>!!(app(k)?.approved&&cursor(hire(k),app(k).steps)===hire(k).length);
 const ready=k=>chosen()&&!pending()&&!needsCard()&&approved(k);
 function worked(){if(track()){record().worked=true;save()}}
 function panel(title,body,back,tag='Student Life'){
  show('<section class="caseFile"><header><button id="caseBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button><b>'+tag+'</b></header><h3>'+title+'</h3>'+body+
   '<small class="casePrivacy">'+tr('Practice only. No submissions or real data. Check current rules with ISSS, your sponsor and HR.','Hanya latihan. Tidak ada pengiriman atau data pribadi. Cek aturan terkini dengan ISSS, sponsor, dan HR.','Solo práctica, sin trámites ni datos reales. Verifica las normas con ISSS, tu patrocinador y RR. HH.')+'</small></section>','phonePanel casePanel');
  $('caseBack').onclick=back;
 }
 function walk(steps,log,tag,back,done,tip,limit=steps.length){
  const n=cursor(steps,log),step=steps[n];
  if(!step||n>=limit)return done();
  const goodIndex=(step.id.charCodeAt(0)+n+step.id.length)%2;
  const options=[step.good,step.bad];
  if(goodIndex)options.reverse();
  const documents=packet(step.id,track(),lang());
  const folder=documents?'<fieldset class="fileList"><legend>'+tr('Choose the required documents','Pilih berkas yang diperlukan','Elige los documentos necesarios')+'</legend>'+documents.map((d,j)=>'<label><input id="doc'+j+'" type="checkbox">'+d.name+'</label>').join('')+'</fieldset>':'';
  panel(step.title,
   '<div class="caseProgress"><progress max="'+steps.length+'" value="'+n+'"></progress><b>'+(n+1)+' / '+steps.length+'</b></div>'+
   (n?'<small class="casePrev">✓ '+steps[n-1].title+'</small>':'')+
   '<p>'+step.scene+'</p>'+folder+'<div class="caseChoices">'+options.map((s,k)=>button('caseChoice'+k,'<b>'+['A','B'][k]+'</b><span>'+s+'</span>')).join('')+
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
    log.splice(n,log.length,step.id);save();fx?.('bell');walk(steps,log,tag,back,done,tip,limit)
   }
  })
 }
 const chosen=()=>!!track()||record()?.track==='local';
 const count=()=>track()?cursor(route(),record().steps):0;
 const preflight=()=>!!track()&&count()<10;
 function followup(back,done){
  if(!needsCard())return done();
  return walk(cardSteps(lang()),record().card??=[],'Student Life · SSN',back,done)
 }
 function start(back,done){
  if(!pending())return done();
  const rec=record(),trip=preflight();
  const stage=trip?tr('Departure','Keberangkatan','Salida'):'ISSS';
  return walk(route(),rec.steps??=[],stage+' · '+tracks[track()],back,done,null,trip?10:route().length)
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
  function add(name,list,log){
   const n=cursor(list,log);
   if(!n)return;
   chapters.push('<h4>'+name+' · '+n+'/'+list.length+'</h4><ol>'+list.slice(0,n).map(s=>'<li>'+link(s.url,s.title)+'<p>'+s.good+'</p></li>').join('')+'</ol>')
  }
  if(track())add(tracks[track()],route(),record().steps);
  for(const [k,role] of Object.entries(jobs))if(app(k))add(role.office,hire(k),app(k).steps);
  if(track())add('SSN',cardSteps(lang()),record().card);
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
  const steps=hire(k);
  walk(steps,a.steps,jobs[k].office+' · '+kind().toUpperCase(),back,()=>{
   if(key(k)!==token||pending()||cursor(steps,a.steps)!==steps.length)return back();
   a.approved=true;g.hired??={};g.hired[track()||'local']=true;save();
   panel(jobs[k].office,'<div class="casePass">✓ '+jobs[k].title[lang()]+'</div><p>'+tr('Cleared in this simulation. Complete the task on site to earn credits.','Administrasi simulasi selesai. Tuntaskan tugas di lokasi untuk mendapat upah dalam gim.','Trámites simulados completos. Termina la tarea en el lugar para cobrar.')+'</p>'+button('casePlay',tr('Continue','Lanjutkan','Continuar'),'caseGo'),back,'Vanderbilt · '+kind().toUpperCase());
   $('casePlay').onclick=done
  },jobs[k].hint[lang()])
 }
 return {choose,chosen,count,next:()=>pending()?route()[count()].title:'',total:()=>route().length,preflight,journal,followup,start,track,pending,kind,unfinished,needsCard,apply,ready,approved,worked,progress:k=>app(k)?.steps?.length||0};
}
