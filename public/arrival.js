import {packet,arrivalSteps,hiringSteps,cardSteps,tracks,sources} from './intlSteps.js';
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
export function createArrival({state,lang,tr,save,show,play,active,fx}){
 const record=()=>state().arrival;
 const track=()=>Object.hasOwn(tracks,record()?.track)?record().track:null;
 const route=()=>arrivalSteps(track(),lang());
 const pending=()=>!!track()&&cursor(route(),record().steps)<route().length;
 const kind=()=>track()?'ie':state().funding==='fws'?'fws':'ie';
 const key=k=>(track()||kind())+'-'+k;
 const app=k=>state().applications?.[key(k)];
 const hire=k=>hiringSteps(track(),lang(),jobs[k],kind(),app(k)?.existing);
 const unfinished=()=>Object.keys(jobs).find(k=>app(k)?.steps?.length&&!app(k).approved);
 const needsCard=()=>!!track()&&record().worked&&cursor(cardSteps(lang()),record().card)<2;
 const approved=k=>!!(app(k)?.approved&&cursor(hire(k),app(k).steps)===hire(k).length);
 const ready=k=>!pending()&&!needsCard()&&approved(k);
 function worked(){if(track()){record().worked=true;save()}}
 function panel(title,body,back,tag='Student Life'){
  show('<section class="caseFile"><header><button id="caseBack">'+icon('left')+tr('Back','Kembali','Volver')+'</button><b>'+tag+'</b></header><h3>'+title+'</h3>'+body+
   '<small class="casePrivacy">'+tr('Practice only. No submissions or real data. Check current rules with ISSS, your sponsor and HR.','Hanya latihan. Tidak ada pengiriman atau data pribadi. Cek aturan terkini dengan ISSS, sponsor, dan HR.','Solo práctica, sin trámites ni datos reales. Verifica las normas con ISSS, tu patrocinador y RR. HH.')+'</small></section>','phonePanel casePanel');
  $('caseBack').onclick=back;
 }
 function walk(steps,log,tag,back,done,tip){
  const n=cursor(steps,log),step=steps[n];
  if(!step)return done();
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
    log.splice(n,log.length,step.id);save();fx?.('bell');walk(steps,log,tag,back,done,tip)
   }
  })
 }
 function followup(back,done){walk(cardSteps(lang()),record().card??=[],'SSN · Vanderbilt',back,done)}
 function start(back,done){
  const rec=record();
  walk(route(),rec.steps??=[],tracks[track()],back,done)
 }
 function home(back,done){
  const rec=record(),path=track(),steps=route();
  const t=tr('International student','Mahasiswa internasional','Estudiante internacional');
  const missing=pending();
  if(!path){
   panel(t,'<p>'+tr('New admission from abroad, visa required, no dependents. Choose the document issuer in your case. This starts a required sequence before your next campus visit and first job.','Mahasiswa baru dari luar AS, perlu visa, tanpa tanggungan. Pilih penerbit dokumen dalam ceritamu. Setelah memilih, kamu wajib menuntaskan urutannya sebelum masuk kampus lagi dan bekerja.','Nuevo ingreso desde el extranjero con visa y sin dependientes. Elige emisor. Deberás completar los pasos antes de entrar al campus y trabajar.')+'</p>'+
    Object.entries(tracks).map(([k,v])=>button('route'+k,'<span>'+v+'<small>'+(k==='f'?'I-20':'DS-2019')+' · '+(k==='ext'?tr('External sponsor','Sponsor luar','Patrocinador externo'):'Vanderbilt ISSS')+'</small></span>›')).join('')+
    '<footer>'+link(sources.form,'ISSS')+' · '+link(sources.visa,'Visa')+'</footer>',back,'F-1 / J-1');
   for(const k of Object.keys(tracks))$('route'+k).onclick=()=>{
    if(track())return;
    state().arrival={track:k,steps:[],card:[]};save();start(back,done)
   };
   return
  }
  if(missing)return start(back,done);
  if(needsCard())return followup(back,done);
  const file=unfinished();
  const progress=file?'<div class="casePass">'+jobs[file].office+' · '+app(file).steps.length+' / '+hire(file).length+'</div>':'';
  const caption=active()?tr('Open Jobs','Buka Kerja','Ver empleos'):tr('Continue to campus','Lanjut ke kampus','Ir al campus');
  panel(t,'<div class="casePass">✓ '+tracks[path]+' · '+steps.length+' / '+steps.length+'</div><p>'+
   tr('Check-in complete. Open Phone → Jobs to apply. Your first offer unlocks employment, SSN and payroll steps. Return after your first paid shift for the SSN card follow-up.','Lapor kedatangan selesai. Buka Ponsel → Kerja untuk melamar. Tawaran pertama membuka langkah izin kerja, SSN dan administrasi gaji. Kembali setelah giliran kerja pertama untuk mengurus kartu SSN.','Registro completado. Ve a Teléfono → Empleos. La primera oferta abre autorización, SSN y nómina. Vuelve tras el primer turno para la tarjeta SSN.')+'</p>'+
   progress+button('casePlay',caption,'caseGo')+
   '<details class="caseReview"><summary>'+tr('Review my file','Tinjau berkas','Revisar expediente')+'</summary>'+steps.map(a=>'<p>'+link(a.url,a.title)+'<br>'+a.good+'</p>').join('')+(rec.card?.length===2?'<p>✓ SSN · Registrar / HR</p>':'')+'</details>',back,tracks[path]);
  $('casePlay').onclick=play
 }
 function open(back){home(back,()=>home(back,play))}
 function apply(k,done,back){
  if(!Object.hasOwn(jobs,k))return back();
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
  walk(steps,a.steps,(track()?tracks[track()]+' · ':'')+kind().toUpperCase(),back,()=>{
   if(key(k)!==token||pending()||cursor(steps,a.steps)!==steps.length)return back();
   a.approved=true;g.hired??={};g.hired[track()||'local']=true;save();
   panel(jobs[k].office,'<div class="casePass">✓ '+jobs[k].title[lang()]+'</div><p>'+tr('Cleared in this simulation. Complete the task on site to earn credits.','Administrasi simulasi selesai. Tuntaskan tugas di lokasi untuk mendapat upah dalam gim.','Trámites simulados completos. Termina la tarea en el lugar para cobrar.')+'</p>'+button('casePlay',tr('Continue','Lanjutkan','Continuar'),'caseGo'),back,'Vanderbilt · '+kind().toUpperCase());
   $('casePlay').onclick=done
  },jobs[k].hint[lang()])
 }
 return {open,start,track,pending,kind,unfinished,needsCard,apply,ready,approved,worked,progress:k=>app(k)?.steps?.length||0};
}
