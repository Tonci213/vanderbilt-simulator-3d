import {icon} from './icons.js';
const one=id=>document.getElementById(id);
const home=one('home'),scene=one('scene'),loading=one('loading'),toggle=one('motionToggle');
const quality=one('graphicsPicker');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let play=false,pano=null,start=-1,busy=false;
const word=(en,id,es)=>({en,id,es}[document.documentElement.lang]||en);

function sync(){
 const label=play?word('Pause campus panorama','Jeda panorama kampus','Pausar panorama del campus'):word('Play campus panorama','Putar panorama kampus','Reproducir panorama del campus');
 toggle.innerHTML=icon(play?'pause':'play')+'<span>360°</span>';
 toggle.setAttribute('aria-label',label);toggle.title=label;
 scene.classList.toggle('still',!play);
 const selected=one('quality').querySelector('[aria-pressed=true]');
 const picker=quality.querySelector('summary');
 picker.setAttribute('aria-label',one('quality').getAttribute('aria-label')+' · '+(selected?.innerText||''));
 picker.title=picker.getAttribute('aria-label');
 picker.querySelector('i').innerHTML=icon(['low','medium','high'][+(selected?.dataset.q||0)]);
 const locale=document.documentElement.lang.toUpperCase();
 one('lang').dataset.short=locale;
 one('loaderBar').setAttribute('aria-label',word('Loading progress','Progres pemuatan','Progreso de carga'));
}
function refresh(){
 const active=!home.hidden&&loading.hidden&&!document.hidden&&!one('modal').open;
 if(!pano&&!busy&&active&&play){
  busy=true;
  import('./courtyard.js').then(module=>{
   if(home.hidden||!loading.hidden||!play){busy=false;return}
   pano=module.createCourt(one('courtyard'),start,true);busy=false;
   if(pano){scene.classList.add('rendered');refresh()}
  }).catch(()=>{ /* The existing illustrations stay visible without WebGL. */ });
 }
 pano?.setActive(active,play)
}
toggle.onclick=()=>{play=!play;sync();refresh()};
reduced.addEventListener?.('change',()=>{if(reduced.matches)play=false;sync();refresh()});
home.addEventListener('click',e=>{
 const portal=e.target.closest('[data-start]');
 if(portal){start=+portal.dataset.start;pano?.focus(start)}
 if(e.target.closest('[data-q]')){sync();quality.open=false;quality.querySelector('summary').focus()}
});
document.addEventListener('pointerdown',e=>{if(quality.open&&!quality.contains(e.target))quality.open=false});
quality.addEventListener('keydown',e=>{
 if(e.key==='Escape'){quality.open=false;quality.querySelector('summary').focus();e.stopPropagation()}
});
quality.addEventListener('focusout',e=>{if(e.relatedTarget&&!quality.contains(e.relatedTarget))quality.open=false});
const watch=new MutationObserver(refresh);
for(const element of [home,loading,one('modal')])watch.observe(element,{attributes:true,attributeFilter:['hidden','open']});
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('visibilitychange',refresh);
window.addEventListener('resize',()=>pano?.resize());
requestAnimationFrame(()=>{sync();requestAnimationFrame(refresh)});

// Report actual completed loading milestones. Two frames let the browser paint
// before the next synchronous operation, even when compiling WebGL programs.
export function loadStep(value){
 const v=Math.max(0,Math.min(100,Math.round(value)));
 const meter=one('loaderBar');
 meter.setAttribute('aria-valuenow',v);
 one('loadValue').textContent=v+'%';
 meter.firstElementChild.style.transform='scaleX('+(v/100)+')';
 if(v===100)return new Promise(done=>setTimeout(done,reduced.matches?60:225));
 return new Promise(done=>{
  let finished=false;const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);done()};
  const timer=setTimeout(finish,160);
  requestAnimationFrame(()=>requestAnimationFrame(finish))
 })
}
