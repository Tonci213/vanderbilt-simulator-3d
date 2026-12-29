import {displayName,skinColors,hairColors,outfitColors,normalizeLook,majors,resolveWear,outfitFor} from './looks.js';
import {seasons,label} from './climate.js';
import {createWardrobe} from './wardrobe.js';
import {icon} from './icons.js';

const symbols={
 glasses:'<path d="m2 13 2-7h3m15 7-2-7h-3M10 13q2-2 4 0"/><circle cx="6" cy="14" r="4"/><circle cx="18" cy="14" r="4"/>',
 bag:'<rect x="5" y="5" width="14" height="17" rx="5"/><path d="M9 5a3 3 0 1 1 6 0M5 11C1 11 2 19 5 19m14-8c4 0 3 8 0 8m-10-5h6v4H9zm1-5h4"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4" transform="rotate(12 12 12)"/><path stroke-width="3" d="M9.3 7.8h0M12 12h0m2.7 4.2h0"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>'
};
const glyph=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';

// The hair palette and lightweight preview use the same small character illustration.
export function portrait(p,hair=p.hair,small=false){
 const h=hairColors[p.hairColor],s=skinColors[p.skin],c=outfitColors[p.outfit];
 const woman=p.gender==='female';
 const top=[
  '<path d="M10 27C2 13 16 7 24 8Q33 9 36 5Q46 13 38 28L35 19Q26 24 21 20Q25 20 27 17Q16 19 12 24Z"/>',
  '<circle cx="25" cy="9" r="8"/><path d="M10 28Q5 10 23 11Q42 9 38 28Q35 19 26 17Q22 22 13 23Z"/>',
  '<circle cx="11" cy="18" r="6"/><circle cx="15" cy="13" r="6"/><circle cx="22" cy="12" r="7"/><circle cx="30" cy="12" r="6"/><circle cx="36" cy="16" r="6"/><circle cx="37" cy="21" r="5"/><circle cx="11" cy="23" r="5"/><circle cx="19" cy="17" r="5"/><circle cx="27" cy="16" r="6"/>',
  '<path d="M10 33Q1 10 24 9Q47 9 38 35Q36 38 38 43Q30 41 35 26Q28 24 23 15Q19 21 12 22Q17 38 10 43Z"/>',
  '<path d="M9 29Q5 12 23 12Q43 12 38 31L35 25Q33 22 11 23Z"/><path fill="'+c+'" d="M8 19Q8 6 23 6Q38 6 38 20Z"/><path fill="#272934" d="M7 20Q26 16 42 21Q33 24 7 23Z"/>'
 ][hair];
 return '<g>'+(hair===3?'<path d="M5 42C12 32 0 9 23 9Q40 6 41 31Q40 36 43 43Q36 49 26 43Q12 48 5 42" fill="'+h+'"/>':woman&&hair===4?'<path fill="'+h+'" d="M31 22Q43 19 42 34Q41 40 45 42Q32 44 31 32Z"/>':'')+
 '<g fill="'+s+'"><circle cx="11" cy="28" r="3.8"/><circle cx="37" cy="28" r="3.8"/>'+(woman?'<path d="M10.5 25Q10 11 24 11T37.5 25Q37.5 36 27 41Q24 42.5 21 41Q10.5 36 10.5 25Z"/>':'<rect x="10.5" y="11" width="27" height="30" rx="11.5"/>')+'</g>'+
 (woman?'<g fill="#ffd286"><circle cx="10.5" cy="31.5" r="1.35"/><circle cx="37.5" cy="31.5" r="1.35"/></g>':'')+
 [17.8,30.2].map((x,i)=>'<g transform="translate('+x+' 27)"><path stroke="'+h+'" stroke-linecap="round" stroke-width="'+(woman?1.15:1.65)+'" d="M-2.9 -5Q0 -6.2 2.9 -5" fill="none"/><ellipse rx="3.15" ry="3.65" fill="#fff9ef"/><ellipse rx="2.25" ry="2.9" fill="#2b1c1a"/><circle cx=".7" cy="-1.1" r=".87" fill="white"/>'+(woman?'<path transform="scale('+(i?1:-1)+' 1)" d="M-2.7 -1Q0 -4.9 3 -1.3L4.7 -2.8" stroke="#352222" stroke-width="1.05" stroke-linecap="round" fill="none"/>':'')+'</g>').join('')+
 '<path d="M20 34Q24 37.5 28 34" stroke="#652e28" stroke-width="1.1" fill="none" stroke-linecap="round"/><g fill="'+h+'">'+top+'</g>'+
 (p.glasses&&!small?'<g fill="none" stroke="#231e25" stroke-width="1.15"><circle cx="17.5" cy="27" r="5.5"/><circle cx="30.5" cy="27" r="5.5"/><path d="M11 26h1m11 0h2m11 0h1"/></g>':'')+'</g>';
}
function illustration(p,season){
 const skin=skinColors[p.skin],{top,bottom,color:c,bottomColor:b,winter}=resolveWear(p,{season});
 const short=top==='summer',skirt=bottom==='skirt';
 const lower=skirt?'<path d="M9 73H39L46 94Q24 100 2 94Z" fill="'+b+'"/><path fill="#0c1833" opacity=".28" d="M13 75 8 95H13L16 75M23 76 20 97H24V76M31 75 34 96H39L34 75Z"/><path d="M3 92Q24 98 45 92" stroke="#f9edd2" stroke-width="1.5"/>':bottom==='shorts'?'<path d="M9 72H39L40 91H26L24 81L22 91H8Z" fill="'+b+'"/><path d="M9 88H22M26 88H40" stroke="#ffefd3" stroke-width="1.1"/>':'';
 const cut=p.gender==='female'?'M18 43H30Q39 44 39 54L37 66L41 77H7L11 66L9 54Q9 44 18 43Z':'M18 43H30Q40 44 41 54L40 77H8L7 54Q8 44 18 43Z';
 return '<svg viewBox="-16 -1 80 125" fill="none" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+
 '<ellipse cx="24" cy="114" rx="32" ry="6" fill="#281e2c" opacity=".24"/><path d="M16 74L15 109M32 74L34 109" stroke="'+(bottom==='pants'?b:skirt&&winter?'#272839':skin)+'" stroke-width="12"/>'+
 lower+
 '<path d="M21 114H2Q1 105 14 104H21ZM28 114H47Q47 105 34 104H28Z" fill="#f8ecdd" stroke="#293446" stroke-width="1.5"/>'+
 '<path d="M3 66L1 77M45 66L47 77" stroke="'+skin+'" stroke-width="8" stroke-linecap="round"/><path d="M16 49Q3 47 2 '+(short?'59':'71')+'M32 49Q45 47 46 '+(short?'59':'71')+'" stroke="'+(top==='fall'?'#fff1d8':c)+'" stroke-width="10" stroke-linecap="round"/>'+
 '<path d="'+cut+'" fill="'+c+'"/><path d="M13 47Q15 77 40 72V77H8L10 52Z" fill="#29162c" opacity=".15"/>'+
 '<path d="M19 38H29V44Q24 53 19 44Z" fill="'+skin+'"/>'+
 (!short?'<path stroke="#ffedd2" stroke-width="1.4" d="M24 46V76M9 75H40"/>':'')+
 (p.bag?'<path d="M9 46L12 62M39 46L36 62" stroke="#2a3042" stroke-width="5" stroke-linecap="round"/>':'')+
 (top==='winter'?'<path d="M12 43Q24 50 36 43M18 47L14 63" stroke="#ffdb97" stroke-width="8" stroke-linecap="round"/>':top==='spring'?'<path d="M11 43L17 47M36 43L30 47" stroke="ivory" stroke-width="5"/>':'')+
 (short?'<path d="M19 56L24 63 29 56" stroke="#f6e9cf" stroke-width="2.3"/>':top==='spring'?'<path d="M19 62H29L34 70H14Z" fill="#0002"/>':'')+
 portrait({...p,outfit:outfitFor(p,season).color})+'</svg>';
}

// Keep the editor GPU context separate from the running campus. The preview
// owns its geometry, but the rig factory also uses shared game materials.
async function showModel(surface,state,signal){
 const [T,{makeRider}]=await Promise.all([import('./three.module.min.js'),import('./riders.js')]);
 if(signal.aborted)return;
 const canvas=surface.querySelector('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)return;
 let renderer,observer,model,frame,previous=0,orientation=0,detail=0;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.05,25);
 const mats=new Map(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function release(){
  if(!model)return;
  scene.remove(model.group);
  model.group.traverse(n=>{n.geometry?.dispose();n.skeleton?.dispose()});
  model=null;
 }
 function stop(){
  cancelAnimationFrame(frame);observer?.disconnect();release();
  for(const m of mats.values())m.dispose();
  mats.clear();renderer?.dispose();renderer?.forceContextLoss();
  surface.classList.remove('hasModel');
 }
 signal.addEventListener('abort',stop,{once:true});
 try{
  renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.setClearColor(0,0);
  const size=()=>{
   const w=surface.clientWidth,h=surface.clientHeight;
   if(!w||!h)return;
   camera.aspect=w/h; camera.updateProjectionMatrix();
   renderer.setSize(w,h,false);
  };
  observer=new ResizeObserver(size);observer.observe(surface);size();
  scene.add(new T.HemisphereLight(0xfff6ee,0xeadccf,1.62));
  for(const [color,intensity,x,y,z] of [[0xffe5c8,2.04,3,5,4],[0xffce86,2.7,-2,3,-3],[0xdceaff,.6,-4,1,2]]){
   const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);scene.add(lamp);
  }
  const remake=()=>{
   release();
   model=makeRider('walk',0,state.draft);
   model.group.traverse(o=>{
    if(o.material?.isMaterial){
     const mat=o.material;
     if(!mats.has(mat))mats.set(mat,mat.clone());
     o.material=mats.get(mat);
    }
   });
   scene.add(model.group);
  };
  let revision=-1,lastView='';
  function animate(now){
   if(signal.aborted)return;
   try{
    const dt=Math.min(.1,(now-previous)/1000),target=state.zoom?1:0;
    const view=[state.revision,state.angle,state.zoom,state.season,camera.aspect,surface.clientHeight].join(',');
    if(view!==lastView||(!reduce&&dt>=1/34)){
     if(revision!==state.revision){remake();revision=state.revision}
     const speed=reduce?1:1-Math.exp(-dt*12);
     detail+=(target-detail)*speed;
     orientation+=(state.angle-orientation)*speed;
     model.group.rotation.y=Math.PI+orientation+(reduce?0:.075*Math.sin(now*.00074));
     model.update(reduce?0:now/1000,0,0,{season:state.season,period:'day',weather:'clear'},{talking:false});
     const center=.98+.44*detail,height=Math.max(2.26-1.03*detail,(1.16-.17*detail)/camera.aspect);
     const dist=height/(2*Math.tan(camera.fov*Math.PI/360));
     camera.position.set(0,center+.17,dist);
     camera.lookAt(0,center,0);
     renderer.render(scene,camera);
     previous=now;lastView=view;
     surface.classList.add('hasModel');
    }
    frame=requestAnimationFrame(animate);
   }catch{signal.removeEventListener('abort',stop);stop()}
  }
  animate(performance.now());
 }catch{signal.removeEventListener('abort',stop);stop()}
}


export function createCloset({show,close,tr,lang,get,save,change,climate,onSaved}){
 const key='avatar1';
 let value,previous;
 try{value=normalizeLook(JSON.parse(get(key,'null')))}catch{value=normalizeLook()}
 const profile=()=>normalizeLook(value);
 function open(after=null,tab="wardrobe"){
  previous?.abort();
  const controller=new AbortController(),{signal}=controller;
  previous=controller;
  const current=climate?.()?.season||get('season','fall');
  const state={draft:profile(),season:seasons.includes(current)?current:'fall',zoom:false,angle:0,revision:0};
  const {draft}=state;
  const wardrobe=createWardrobe({state,tr,lang,current:state.season});
  const genders=[['female',tr('Female','Perempuan','Mujer')],['male',tr('Male','Laki-laki','Hombre')]];
  const cuts={female:3,male:0,[draft.gender]:draft.hair};
  const names={
   skin:tr('Skin tone','Warna kulit','Tono de piel'),hair:tr('Hairstyle','Gaya rambut','Peinado'),hairColor:tr('Hair color','Warna rambut','Color de pelo'),
   glasses:tr('Glasses','Kacamata','Gafas'),bag:tr('Backpack','Ransel','Mochila')
  };
  const hairStyles=[tr('Swept','Belah samping','De lado'),tr('High bun','Cepol','Moño alto'),tr('Curls','Keriting','Rizos'),tr('Waves','Bergelombang','Ondas'),tr('Cap','Topi','Gorra')];
  const colors={
   skin:skinColors.map((v,i)=>names.skin+' '+(i+1)),
   hairColor:[tr('Black','Hitam','Negro'),tr('Brown','Cokelat','Castaño'),tr('Auburn','Merah kecokelatan','Cobrizo'),tr('Blond','Pirang','Rubio'),tr('Violet','Ungu','Violeta'),tr('Gray','Abu-abu','Gris'),tr('Silver','Perak','Plateado'),tr('Salt and pepper','Hitam beruban','Entrecano')],
  };
  const swatches=(field,palette)=>'<div class="avSwatch"><span>'+names[field]+'</span><div role="group" aria-label="'+names[field]+'">'+palette.map((color,i)=>'<button type="button" data-look="'+field+'" data-id="'+i+'" aria-label="'+colors[field][i]+'" title="'+colors[field][i]+'" style="--av-chip:'+color+'"></button>').join('')+'</div></div>';
  const spin=tr('Turn avatar','Putar avatar','Girar avatar');
  const left=tr('Drag to turn','Geser untuk memutar','Arrastra para girar');
  const title=tr('My avatar','Avatar saya','Mi avatar');
  const notice=tr('Choose a season above to edit its outfit.','Pilih musim di atas untuk mengatur pakaiannya.','Selecciona una estación arriba para elegir tu ropa.');
  const seasonLabel=tr('Try a season','Coba tampilan tiap musim','Probar estación');
  const getSeason=k=>label(k,lang());
  show('<div class="avStudio">'+
   '<section class="avStage" data-season="'+state.season+'" aria-label="'+seasonLabel+'">'+
    '<div class="avSeason" role="group" aria-label="'+seasonLabel+'">'+seasons.map(k=>'<button type="button" data-look="season" data-id="'+k+'" aria-label="'+getSeason(k)+'">'+icon(k)+'<span>'+getSeason(k)+'</span></button>').join('')+'</div>'+
    '<div class="avSurface">'+
     '<div class="avAir" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<span style="left:'+(i*37%100)+'%;animation-delay:-'+(i*1.3)+'s;animation-duration:'+(6+i%5)+'s"></span>').join('')+'</div>'+
     '<div class="avPedestal"></div><div class="avSketch"></div>'+
     '<canvas tabindex="0" aria-label="'+spin+' · '+left+'"></canvas>'+
    '</div>'+
    '<div class="avControl">'+
      '<button type="button" class="avSpin" aria-label="'+spin+'" title="'+spin+'">'+icon('rotate')+'<span>'+spin+'</span></button>'+
      '<button type="button" class="avZoom"></button>'+
    '</div>'+
    '<span class="avNote">'+notice+'</span>'+
   '</section>'+
   '<form class="avForm">'+
    '<div class="avHeading"><div class="eyebrow">Vanderbilt</div><h3>'+title+'</h3></div>'+
    '<div class="avTabs" role="group" aria-label="'+title+'"><button type="button" data-tab="person">'+icon('studentid')+tr('Profile','Profil','Perfil')+'</button><button type="button" data-tab="wardrobe">'+icon('shirt')+tr('Wardrobe','Pakaian','Ropa')+'</button></div>'+
    wardrobe.html+
    '<div class="avOptions identity23" hidden>'+
     '<div class="avGender" role="group" aria-label="'+tr('Gender','Jenis kelamin','Género')+'">'+genders.map(([id,name])=>'<button type="button" data-look="gender" data-id="'+id+'"><svg viewBox="0 0 48 46" aria-hidden="true"></svg><span>'+name+'</span>'+icon('check')+'</button>').join('')+'</div>'+
     '<div class="avIdentity"><label class="avName"><span>'+tr('Nickname','Nama panggilan','Apodo')+'</span><input type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="'+tr('e.g. Kai','Misalnya Kai','Ej. Kai')+'"></label>'+
     '<label class="avName avMajor"><span>'+tr('Field of study','Jurusan','Área de estudio')+'</span><select aria-describedby="avIdentityHelp">'+
     Object.entries(majors).map(([key,titles])=>'<option value="'+key+'">'+tr(...titles)+'</option>').join('')+'</select></label>'+
     '<label class="avPublic24"><input type="checkbox" id="avPublic"><span>'+tr('Show this nickname in Online','Tampilkan nama panggilan ini di Online','Mostrar este apodo en línea')+'</span></label>'+
     '<small id="avIdentityHelp">'+tr('One word, letters only. Leave unchecked to appear as Guest. Your major and card stay private.','Gunakan satu kata, huruf saja. Kosongkan centang untuk tampil sebagai Tamu. Jurusan dan kartumu tetap pribadi.','Una palabra, solo letras. Sin marcar aparecerás como Visitante. Tu carrera y tarjeta son privadas.')+'</small></div>'+
     '<div class="avHairLabel"><span>'+names.hair+'</span><strong></strong></div>'+
     '<div class="avHair" role="group" aria-label="'+names.hair+'">'+hairStyles.map((name,i)=>'<button type="button" data-look="hair" data-id="'+i+'" title="'+name+'" aria-label="'+name+'"></button>').join('')+'</div>'+
     swatches('hairColor',hairColors)+swatches('skin',skinColors)+
     '<div class="avAccessories">'+['glasses','bag'].map(k=>'<button type="button" data-look="'+k+'">'+glyph(k)+'<span>'+names[k]+'</span><b>'+icon('check')+'</b></button>').join('')+'</div>'+

    '</div>'+
    '<div class="avFooter"><button type="button" class="avDice neutral">'+glyph('dice')+tr('Shuffle','Acak','Al azar')+'</button>'+
    '<button type="submit" class="primary">'+icon('check')+tr('Save avatar','Simpan avatar','Guardar avatar')+'</button></div>'+
   '</form></div>', 'avatarDialog');
  const root=document.querySelector('.avStudio'),dialog=root.closest('dialog');
  const $=s=>root.querySelector(s);
  const surface=$('.avSurface'),canvas=$('canvas'),nickname=$('.avName input'),zoom=$('.avZoom');
  nickname.value=value.name;
  const publish=$('#avPublic');publish.checked=!!value.publicName;
  nickname.oninput=()=>nickname.setCustomValidity('');
  publish.onchange=()=>nickname.setCustomValidity('');
  const major=$('.avMajor select');major.value=value.major;
  nickname.setAttribute('aria-describedby','avIdentityHelp');
  let selectedTab;
  function setTab(key){
   selectedTab=key;nickname.setCustomValidity('');
   $('.identity23').hidden=key!=='person';
   $('.wardrobe23').hidden=key!=='wardrobe';
   for(const button of root.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',String(button.dataset.tab===key));
   $('.avDice').title=key==='person'?tr('Randomize features','Acak penampilan','Cambiar rasgos'):tr('Randomize this outfit','Acak pakaian musim ini','Cambiar este conjunto');
  }
  setTab(tab);
  for(const button of root.querySelectorAll('[data-tab]'))button.onclick=()=>{setTab(button.dataset.tab);state.zoom=false;front();render()};
  wardrobe.bind($('.wardrobe23'),msg=>{
   state.zoom=false;front();state.revision++;render(msg)
  });
  function render(message){
   wardrobe.paint($('.wardrobe23'),message);
   const preview={...draft,outfit:outfitFor(draft,state.season).color};
   $('.avStage').dataset.season=state.season;
   $('.avHairLabel strong').textContent=hairStyles[draft.hair];
   for(const button of root.querySelectorAll('[data-look]')){
    const {look,id}=button.dataset;
    const on=look==='season'?state.season===id:look==='gender'?draft.gender===id:id===undefined?draft[look]:draft[look]===Number(id);
    button.setAttribute('aria-pressed',String(on));
    if(look==='gender')button.querySelector('svg').innerHTML=portrait({...preview,gender:id},cuts[id],true);
    if(look==='hair')button.innerHTML='<svg viewBox="0 0 48 46" aria-hidden="true">'+portrait(preview,Number(id),true)+'</svg>';
   }
   $('.avSketch').innerHTML=illustration(draft,state.season);
   surface.classList.toggle('isClose',state.zoom);
   const hint=state.zoom?tr('Full length','Seluruh tubuh','Cuerpo entero'):tr('Zoom in','Perbesar wajah','Acercar');
   zoom.innerHTML=glyph(state.zoom?'full':'zoom');zoom.title=hint;zoom.setAttribute('aria-label',hint);
  }
  function front(){
   state.angle=Math.round(state.angle/(2*Math.PI))*2*Math.PI;
  }
  function setOption(button){
   const {look,id}=button.dataset;
   if(look==='season'){
    state.season=id;state.zoom=false;front();setTab("wardrobe");
   }else if(look==='gender'){
    if(id===draft.gender)return;
    draft.gender=id;draft.hair=cuts[id];
    front();state.zoom=false;state.revision++;
   }else{
    draft[look]=id===undefined?!draft[look]:Number(id);
    if(look==='hair')cuts[draft.gender]=draft.hair;
    if(look==='bag'){state.angle=draft.bag?Math.PI:0;state.zoom=false}
    else if(look==='outfit'){state.zoom=false;front()}
    else if(look==='hair'||look==='glasses'||look==='hairColor'||look==='skin')front();
    state.revision++;
   }
   render();
  }
  root.addEventListener('click',event=>{
   const button=event.target.closest('button[data-look]');
   if(button)setOption(button);
  },{signal});
  $('.avDice').onclick=()=>{
   if(selectedTab==='wardrobe'){wardrobe.shuffle();state.angle=0;state.zoom=false;state.revision++;render();return}
   const pick=n=>Math.floor(Math.random()*n);
   Object.assign(draft,{skin:pick(skinColors.length),hair:pick(hairStyles.length),hairColor:pick(hairColors.length),bag:!!pick(2),glasses:!!pick(2)});
   cuts[draft.gender]=draft.hair;
   state.angle=0;state.zoom=false;state.revision++;render();
  };
  $('.avSpin').onclick=()=>{state.angle+=Math.PI/2};
  zoom.onclick=()=>{state.zoom=!state.zoom;front();render()};
  let drag=null;
  canvas.onpointerdown=e=>{
   if(!e.isPrimary)return;
   drag={x:e.clientX,angle:state.angle};
   canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
   if(drag&&canvas.hasPointerCapture(e.pointerId))state.angle=drag.angle+(e.clientX-drag.x)*Math.PI*2/canvas.clientWidth;
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='Home')front();else state.angle+=e.key==='ArrowLeft'?-.34:.34;
  };
  $('.avForm').onsubmit=e=>{
   e.preventDefault();
   if(signal.aborted)return;
   const publicName=publish.checked?displayName(nickname.value):'';
   if(publish.checked&&!publicName){
    setTab('person');
    nickname.setCustomValidity(tr('Enter one nickname with letters only, e.g. Rafael.','Tulis satu nama panggilan dengan huruf saja, misalnya Rafael.','Escribe un apodo solo con letras, por ejemplo Rafael.'));
    nickname.reportValidity();return
   }
   value=normalizeLook({...draft,publicName,name:nickname.value,major:major.value});
   save(key,JSON.stringify(value));
   controller.abort();close();change?.(profile());
   if(onSaved)onSaved(after);else if(typeof after==='function')after();
  };
  // The global modal is reused across screens, including when a user presses
  // Escape or reopens it on the same tick. Retire only this studio instance.
  const observer=new MutationObserver(()=>{
   if(!root.isConnected||!dialog.open)controller.abort();
  });
  observer.observe(dialog,{attributes:true,attributeFilter:['open'],childList:true,subtree:true});
  signal.addEventListener('abort',()=>{observer.disconnect();if(previous===controller)previous=null},{once:true});
  render();
  showModel(surface,state,signal).catch(()=>{});
 }
 return {open,profile};
}

