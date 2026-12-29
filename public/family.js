import {icon} from './icons.js';
import {guestCount} from './party.js';
import {portrait} from './closet.js';
import {familyRoles,familyLook,outfitColors} from './looks.js';

const labels={
 father:['Father','Ayah','Padre'],mother:['Mother','Ibu','Madre'],
 brother:['Brother','Saudara laki-laki','Hermano'],sister:['Sister','Saudara perempuan','Hermana'],
 grandfather:['Grandfather','Kakek','Abuelo'],grandmother:['Grandmother','Nenek','Abuela'],
 husband:['Husband','Suami','Esposo'],wife:['Wife','Istri','Esposa']
};

// Keep only known role keys in the local Tour preference. A previous
// count-only save keeps its group size and can be edited before departure.
function decode(raw){
 const legacy=Number(raw);
 if(Number.isInteger(legacy))return familyRoles.slice(0,guestCount(legacy));
 let list;
 try{list=JSON.parse(raw)}catch{return []}
 return Array.isArray(list)?[...new Set(list.filter(role=>familyRoles.includes(role)))].slice(0,4):[]
}

export function createFamily({s,get,save,tr}){
 let draft=null,session=null;
 const load=()=>session?.slice()??decode(get('party','0'));
 function set(mode,roles){
  s.familyMode=mode;
  s.familyRoles=roles.slice();
  s.familySize=roles.length;
  return roles.length
 }
 function apply(mode){return set(mode,mode==='tour'?load():[])}
 function commit(mode){
  if(mode!=='tour')return set(mode,[]);
  const roles=draft?(draft.together?draft.roles:[]):load();
  session=roles.slice();
  save('party',JSON.stringify(session));
  return set(mode,roles)
 }
 const hint=()=>tr('Pick up to four people. They will wait outside when you enter a building.',
   'Pilih hingga empat orang. Mereka menunggu di luar saat kamu masuk gedung.',
   'Elige hasta cuatro personas. Te esperarán fuera cuando entres en un edificio.');
 function option(role,roles){
  const person=familyLook(role,s.avatar),selected=roles.includes(role);
  const shirt=outfitColors[person.outfit];
  const face='<svg class="familyFace" viewBox="0 0 48 52" aria-hidden="true"><path d="M1 55Q4 39 24 39T47 55" fill="'+shirt+'"/>'+portrait(person)+'</svg>';
  return '<button type="button" data-family-role="'+role+'" aria-pressed="'+selected+'"'+(!selected&&roles.length===4?' disabled':'')+'>'+
   face+'<span>'+tr(...labels[role])+'</span><i aria-hidden="true">'+icon('check')+'</i></button>'
 }
 function html(mode){
  if(mode!=='tour')return '';
  const roles=load(),together=roles.length>0;
  draft={roles,together};
  const group=tr('Who is coming with you?','Siapa yang ikut?','¿Quién te acompaña?');
  const num=tr('Family members joining you','Anggota keluarga yang ikut','Familiares acompañantes');
  const toggle=(action,active,mark,label)=>'<button type="button" data-family-action="'+action+'" aria-pressed="'+active+'" aria-controls="familyChoices">'+icon(mark)+'<span>'+label+'</span></button>';
  return '<section class="familySwitch" data-family-mode="tour" role="group" aria-label="'+group+'">'+
    '<div class="familyTitle"><strong>'+group+'</strong><output aria-live="polite" aria-label="'+num+'">'+roles.length+' / 4</output></div>'+
    '<div class="familyControls">'+
     toggle('solo',!together,'walk',tr('Solo','Sendiri','A solas'))+
     toggle('with',together,'friends',tr('With family','Bersama keluarga','En familia'))+
    '</div>'+
    '<div id="familyChoices"'+(together?'':' hidden')+'>'+
     '<small>'+hint()+'</small>'+
     '<div class="familyRoles">'+familyRoles.map(role=>option(role,roles)).join('')+'</div>'+
    '</div>'+
   '</section>'
 }
 function bind(mode,live=false){
  if(mode!=='tour')return;
  const root=document.querySelector('[data-family-mode="tour"]');
  if(!root||!draft)return;
  const control=action=>root.querySelector('[data-family-action="'+action+'"]');
  const solo=control('solo'),family=control('with'),choices=root.querySelector('#familyChoices');
  const count=root.querySelector('output'),options=familyRoles.map(role=>[role,root.querySelector('[data-family-role="'+role+'"]')]);
  function paint(){
   const {roles,together}=draft;
   choices.hidden=!together;
   solo.setAttribute('aria-pressed',String(!together));
   family.setAttribute('aria-pressed',String(together));
   count.value=(together?roles.length:0)+' / 4';
   for(const [role,button] of options){
    const selected=roles.includes(role);
    button.setAttribute('aria-pressed',String(selected));
    button.disabled=!selected&&roles.length>=4
   }
   if(live)commit(mode)
  }
  solo.onclick=()=>{draft.together=false;paint()};
  family.onclick=()=>{draft.together=true;paint()};
  for(const [role,button] of options)button.onclick=()=>{
   if(!draft.together||button.disabled)return;
   const roles=draft.roles,i=roles.indexOf(role);
   if(i>=0)roles.splice(i,1);
   else if(roles.length<4)roles.push(role);
   paint()
  }
 }
 return {html,bind,commit,apply}
}
