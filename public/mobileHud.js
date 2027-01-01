const phoneQuery='(max-width: 600px), (orientation: landscape) and (max-height: 540px) and (max-width: 1100px)';
export const isPhoneView=()=>globalThis.matchMedia?.(phoneQuery)?.matches??false;

export function createMobileHud({game,$,tr,icon,get,save,show,close,audioControls,onControlChange=()=>{}}){
 const menu=$('#mobileTools'),travel=$('#mobileTravel'),inside=$('#inside'),movement=$('#movementToggle');
 const movementMode=()=>get('movementControl','joystick')==='arrows'?'arrows':'joystick';
 function chooseMode(mode){onControlChange();save('movementControl',mode);paint()}
 const prefs=[
  {key:'phoneMinimap',defaultOn:false,name:()=>tr('Mini-map','Peta mini','Minimapa')},
  {key:'phoneTravelBar',defaultOn:true,name:()=>tr('Transport bar','Baris transportasi','Barra de transporte')},
 ];
 const enabled=pref=>get(pref.key,pref.defaultOn?'1':'0')==='1';
 function paint(){
  game.classList.toggle('dpadMode',movementMode()==='arrows');
  if(movement){movement.textContent=movementMode()==='arrows'?tr('Joystick','Joystick','Joystick'):tr('8 arrows','8 panah','8 flechas');movement.setAttribute('aria-label',movementMode()==='arrows'?tr('Switch to joystick','Ganti ke joystick','Cambiar a joystick'):tr('Switch to 8-direction buttons','Ganti ke tombol 8 arah','Cambiar a 8 direcciones'))}
  game.classList.toggle('phoneMinimap',enabled(prefs[0]));
  game.classList.toggle('phoneTravelHidden',!enabled(prefs[1]));
  menu.setAttribute('aria-label',tr('Game menu','Menu permainan','Menú del juego'));
  travel.querySelector('span').textContent=tr('Transport','Transportasi','Transporte');
 }
 function openMenu(){
  const actions=[];
  const group=(id,label)=>{
   const section=document.createElement('section'),title=document.createElement('h3');
   title.textContent=label;section.setAttribute('aria-labelledby',id);title.id=id;section.append(title);
   return section
  };
  function addAction(parent,source,glyph,label){
   if(!source||source.hidden)return;
   const link=source.tagName==='A',el=document.createElement(link?'a':'button');
   const name=label||source.title||source.getAttribute('aria-label')||source.textContent.trim();
   if(!name)return;
   if(link){if(!source.getAttribute('href'))return;el.href=source.href;el.target='_blank';el.rel='noopener noreferrer'}
   else actions.push([el,source]);
   el.className='phoneAction';el.innerHTML=icon(glyph);
   const text=document.createElement('span');text.textContent=name;el.append(text);parent.append(el)
  }
  show('<h2 id="phoneMenuTitle"></h2><div id="phoneMenuBody"></div>','hudMenu');
  $('#phoneMenuTitle').textContent=tr('Game menu','Menu permainan','Menú del juego');
  const body=$('#phoneMenuBody');
  const display=group('phoneDisplay',tr('On screen','Tampilkan di layar','Mostrar en pantalla'));
  for(const pref of prefs){
   const button=document.createElement('button');button.className='phoneToggle';
   button.setAttribute('role','switch');button.setAttribute('aria-checked',String(enabled(pref)));button.textContent=pref.name();
   button.onclick=()=>{const on=!enabled(pref);save(pref.key,on?'1':'0');paint();button.setAttribute('aria-checked',String(on))};
   display.append(button)
  }
  body.append(display);
  const motion=group('phoneMovement',tr('Movement controls','Kontrol arah','Controles de movimiento'));
  for(const [value,label] of [['joystick',tr('Joystick','Joystick','Joystick')],['arrows',tr('8-direction arrows','8 anak panah','8 direcciones')]]){
   const b=document.createElement('button');b.className='phoneToggle';b.textContent=label;b.setAttribute('aria-pressed',String(movementMode()===value));b.onclick=()=>{chooseMode(value);for(const el of motion.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b))};motion.append(b)
  }body.append(motion);
  const quick=group('phoneActions',tr('Shortcuts','Akses cepat','Accesos directos'));
  if(game.classList.contains('living')){
   addAction(quick,$('#lifeOpen'),'agenda',tr('Missions','Misi','Misiones'));
   addAction(quick,$('#studentPhone'),'phone',tr('Student phone','Ponsel mahasiswa','Teléfono estudiantil'))
  }else if(!game.classList.contains('indoors')){
   addAction(quick,$('#visitPlan'),'route');addAction(quick,$('#backTour'),'route');addAction(quick,$('#freePan'),'sphere');
   const views=$('#views');
   if(!views.hidden&&views.children.length){
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=views.getAttribute('aria-label');details.append(summary);
    for(const el of views.querySelectorAll('button,a'))addAction(details,el,el.matches('a')?'out':'camera');
    quick.append(details)
   }
  }
  addAction(quick,$('#cam'),'camera');addAction(quick,$('#playLang'),'globe');addAction(quick,$('#pause'),'pause');
  quick.insertAdjacentHTML('beforeend',audioControls());
  body.append(quick);
  for(const [button,target] of actions)button.onclick=()=>{close();target.click()};
  inside.closest('dialog').scrollTop=0
 }
 menu.onclick=openMenu;
 if(movement)movement.onclick=()=>chooseMode(movementMode()==='arrows'?'joystick':'arrows');
 globalThis.matchMedia?.(phoneQuery)?.addEventListener('change',e=>{if(!e.matches&&$('#modal.hudMenu[open]'))close()});
 travel.onclick=()=>{save('phoneTravelBar','1');paint();$('#modes button:not([hidden])')?.focus({preventScroll:true})};
 return {paint}
}
