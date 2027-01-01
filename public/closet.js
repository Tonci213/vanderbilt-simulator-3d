import {savePrivateProfile,shareNameEnabled,nameSharingAvailable} from './privateVisits.js';
import {bindStudyPicker,studyProgram} from './studyPrograms.js';
import {displayName,skinColors,hairColors,outfitColors,normalizeLook,majors,resolveWear,outfitFor,gearFor} from './looks.js';
import {seasons,label} from './climate.js';
import {campusStyles,tryStyle} from './campusStyles.js';
import {createWardrobe,paletteLabels} from './wardrobe.js';
import {academicPicker} from './enrollment.js';
import {icon} from './icons.js';

const symbols={
 shades:'<path fill="currentColor" d="M2 9h8v4a4 4 0 0 1-8 0zm12 0h8v4a4 4 0 0 1-8 0z"/><path d="M2 9l3-4m17 4-3-4M10 11h4"/>',
 hoops:'<ellipse cx="6" cy="13" rx="4" ry="6"/><ellipse cx="18" cy="13" rx="4" ry="6"/><path d="M6 5v4m12-4v4"/>',
 glasses:'<path d="m2 13 2-7h3m15 7-2-7h-3M10 13q2-2 4 0"/><circle cx="6" cy="14" r="4"/><circle cx="18" cy="14" r="4"/>',
 bag:'<rect x="5" y="5" width="14" height="17" rx="5"/><path d="M9 5a3 3 0 1 1 6 0M5 11C1 11 2 19 5 19m14-8c4 0 3 8 0 8m-10-5h6v4H9zm1-5h4"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4" transform="rotate(12 12 12)"/><path stroke-width="3" d="M9.3 7.8h0M12 12h0m2.7 4.2h0"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>'
};
const glyph=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';

import {portrait,illustration} from './avatarArt.js';
export {portrait};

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
    const dt=Math.min(.1,(now-previous)/1000),target=state.feet?-1:state.zoom?1:0;
    const view=[state.revision,state.angle,state.zoom,state.feet,state.season,camera.aspect,surface.clientHeight].join(',');
    if(view!==lastView||(!reduce&&dt>=1/34)){
     if(revision!==state.revision){remake();revision=state.revision}
     const speed=reduce?1:1-Math.exp(-dt*12);
     detail+=(target-detail)*speed;
     orientation+=(state.angle-orientation)*speed;
     model.group.rotation.y=Math.PI+orientation+(reduce?0:.075*Math.sin(now*.00074));
     model.update(reduce?0:now/1000,0,0,{season:state.season,period:'day',weather:'clear'},{talking:false});
     const center=.98+(detail<0?.66:.44)*detail,height=Math.max(2.26+(detail<0?1.24:-1.03)*detail,(1.16+(detail<0?.28:-.17)*detail)/camera.aspect);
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


export function createCloset({show,close,tr,lang,get,save,change,climate,onSaved,studentState,setStudent,joinOnline}){
 const key='avatar1';
 let value,previous;
 try{value=normalizeLook(JSON.parse(get(key,'null')))}catch{value=normalizeLook()}
 const profile=()=>normalizeLook(value);
 function open(after=null,tab="characters",setup=false){
  previous?.abort();
  const controller=new AbortController(),{signal}=controller;
  previous=controller;
  const current=climate?.()?.season||get('season','fall');
  const state={draft:profile(),season:seasons.includes(current)?current:'fall',zoom:false,angle:0,revision:0};
  const {draft}=state;
  const game=studentState?.();
  let academicChanged=false,study;
  const academic=game&&academicPicker({saved:game.profile||game.profileDraft||{},stage:game.profile?game.stage:null,tr,change:state=>{academicChanged=true;study?.setRole(state.role)}});
  const wardrobe=createWardrobe({state,tr,lang,current:state.season});
  const genders=[['female',tr('Female','Perempuan','Mujer')],['male',tr('Male','Laki-laki','Hombre')]];
  const cuts={female:3,male:0,[draft.gender]:draft.hair};
  const names={
   skin:tr('Skin tone','Warna kulit','Tono de piel'),hair:tr('Hairstyle','Gaya rambut','Peinado'),hairColor:tr('Hair color','Warna rambut','Color de pelo'),
   capColor:tr('Cap color','Warna topi','Color de gorra'),shades:tr('Sunglasses','Kaca hitam','Gafas de sol'),hoops:tr('Hoops','Anting','Aros'),
   glasses:tr('Glasses','Kacamata','Gafas'),bag:tr('Backpack','Ransel','Mochila')
  };
  const hairStyles=[tr('Swept','Belah samping','De lado'),tr('High bun','Cepol','Moño alto'),tr('Curls','Keriting','Rizos'),tr('Waves','Bergelombang','Ondas'),tr('Cap','Topi','Gorra'),
   tr('Loose waves','Ombak sebahu','Ondas sueltas'),tr('Backward cap','Topi terbalik','Gorra al revés'),
   tr('Brushed up','Sisir ke atas','Hacia arriba'),tr('Center part','Belah tengah','Raya al medio'),
   tr('Bob & fringe','Bob berponi','Bob con flequillo'),tr('Short curls','Ikal pendek','Rizos cortos'),
   tr('Braids','Kepang','Trenzas'),tr('Long fringe','Panjang berponi','Flequillo largo'),
   tr('Side fringe','Poni samping','Flequillo lateral'),tr('Buzz cut','Cepak','Rapado'),
   tr('Low ponytail','Kuncir rendah','Coleta baja'),tr('Long waves','Ombak panjang','Ondas largas'),
   tr('Sleek tie','Ikat rapi','Recogido'),tr('Pompadour','Pompadour','Tupé'),tr('Curly fade','Ikal gradasi','Rizos degradados'),
   tr('Twin braids','Dua kepang','Dos trenzas'),tr('Sun hat','Topi pantai','Sombrero'),tr('Graduation tam','Topi wisuda','Birrete'),
   tr('Slicked back','Sisir belakang','Peinado atrás'),tr('Shag','Acak berlapis','Despeinado'),tr('Cap & waves','Topi dan ombak','Gorra y ondas'),
   tr('Curly bob','Bob ikal','Bob rizado'),tr('High hairline','Garis tinggi','Frente amplia'),tr('Side waves','Ombak samping','Ondas laterales'),tr('Low bun','Cepol rendah','Moño bajo')];
  const colors={
   capColor:paletteLabels(tr),
   skin:skinColors.map((v,i)=>names.skin+' '+(i+1)),
   hairColor:[tr('Black','Hitam','Negro'),tr('Brown','Cokelat','Castaño'),tr('Auburn','Merah kecokelatan','Cobrizo'),tr('Blond','Pirang','Rubio'),tr('Violet','Ungu','Violeta'),tr('Gray','Abu-abu','Gris'),tr('Silver','Perak','Plateado'),tr('Salt and pepper','Hitam beruban','Entrecano')],
  };
  const swatches=(field,palette)=>'<div class="avSwatch"><span>'+names[field]+'</span><div role="group" aria-label="'+names[field]+'">'+palette.map((color,i)=>'<button type="button" data-look="'+field+'" data-id="'+i+'" aria-label="'+colors[field][i]+'" title="'+colors[field][i]+'" style="--av-chip:'+color+'"></button>').join('')+'</div></div>';
  const featureRow=(field,title,values)=>'<div class="avFeatures"><span>'+title+'</span><div role="group" aria-label="'+title+'">'+values.map((label,i)=>'<button type="button" data-look="'+field+'" data-id="'+i+'">'+label+'</button>').join('')+'</div></div>';
  const gallery=campusStyles.map(({titles,appearance},i)=>{
   const title=titles[lang()]||titles[0];
   return '<button type="button" data-preset="'+i+'" aria-pressed="false"><svg viewBox="-2 -2 52 56" aria-hidden="true">'+
    '<path fill="'+outfitColors[appearance.wardrobe[state.season].color]+'" stroke="#fff6" d="M0 56Q0 38 24 38T48 56Z"/>'+portrait(appearance)+'</svg><span>'+title+'</span><b>'+icon('check')+'</b></button>';
  }).join('');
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
    '<div class="avTabs" role="group" aria-label="'+title+'"><button type="button" data-tab="characters">'+icon('spark')+tr('Looks','Gaya','Estilos')+'</button><button type="button" data-tab="wardrobe">'+icon('shirt')+tr('Wardrobe','Pakaian','Ropa')+'</button><button type="button" data-tab="person">'+icon('studentid')+tr('Profile','Profil','Perfil')+'</button></div>'+
    '<div class="avOptions avGallery" hidden>'+
     '<div class="avGalleryHead"><strong>'+tr('Campus looks','Gaya kampus','Estilos del campus')+' · '+campusStyles.length+'</strong><button type="button" data-revert>'+tr('My saved look','Gaya tersimpan','Mi estilo guardado')+'</button></div>'+
     '<label class="avBundle"><input type="checkbox" checked>'+tr('Include all four seasonal outfits','Sertakan pakaian untuk keempat musim','Incluir conjuntos para las cuatro estaciones')+'</label>'+
     '<div class="avCards">'+gallery+'</div></div>'+
    wardrobe.html+
    '<div class="avOptions identity23" hidden>'+
     (academic?'<div id="enrollBody" class="avAcademic"></div>':'')+
     '<div class="avGender" role="group" aria-label="'+tr('Gender','Jenis kelamin','Género')+'">'+genders.map(([id,name])=>'<button type="button" data-look="gender" data-id="'+id+'"><svg viewBox="0 0 48 46" aria-hidden="true"></svg><span>'+name+'</span>'+icon('check')+'</button>').join('')+'</div>'+
     '<div class="avIdentity"><label class="avName"><span>'+tr('Nickname','Nama panggilan','Apodo')+'</span><input type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="'+tr('e.g. Kai','Misalnya Kai','Ej. Kai')+'"></label>'+
     '<div class="avMajor"><label for="studySearch">'+tr('Field of study','Bidang studi','Área de estudio')+'</label>'+
      '<input id="studySearch" type="search" autocomplete="off" placeholder="'+tr('Search a program or school','Cari program atau fakultas','Buscar programa o facultad')+'">'+
      '<select id="studySelection" aria-label="'+tr('Study program','Program studi','Programa de estudios')+'"></select>'+
      '<small id="studyDetail" hidden></small><a id="studySource" target="_blank" rel="noopener noreferrer"></a></div>'+
     '<label class="avName avOnlineName"><span>'+tr('Public nickname (optional)','Nama online (opsional)','Apodo público (opcional)')+'</span>'+
      '<input id="avOnlineName" type="text" maxlength="20" aria-describedby="avIdentityHelp" autocomplete="off" spellcheck="false" placeholder="'+tr('Guest','Tamu','Visitante')+'"></label>'+
     '<small id="avIdentityHelp">'+tr('Leave this empty to appear as a guest.','Kosongkan untuk tampil sebagai tamu.','Déjalo vacío para aparecer como visitante.')+'</small></div>'+
     '<label class="avPublic24"><input type="checkbox" id="avAnalyticsNickname"><span>'+tr('Share my profile nickname with the game owner’s private analytics (optional)','Bagikan nama panggilan profil ke analitik privat pemilik game (opsional)','Compartir mi apodo con las estadísticas privadas del propietario (opcional)')+'</span></label>'+
     '<small>'+tr('Uses a new anonymous browser ID for future stats only. Uncheck and save to remove the shared nickname. Use one nickname, not your real full name.','Menggunakan ID browser baru untuk statistik berikutnya saja. Hapus centang lalu simpan untuk menghapus nama yang dibagikan. Gunakan satu nama panggilan, bukan nama asli lengkap.','Usa un nuevo ID para las estadísticas futuras. Desmarca y guarda para retirar el apodo. Usa un apodo, no tu nombre completo.')+'</small>'+
     '<div class="avHairLabel"><span>'+names.hair+'</span><strong></strong></div>'+
     '<div class="avHair" role="group" aria-label="'+names.hair+'">'+hairStyles.map((name,i)=>'<button type="button" data-look="hair" data-id="'+i+'" title="'+name+'" aria-label="'+name+'"></button>').join('')+'</div>'+
     swatches('hairColor',hairColors)+'<div class="avCap" hidden>'+swatches('capColor',outfitColors)+'</div>'+swatches('skin',skinColors)+
     featureRow('faceShape',tr('Face','Wajah','Rostro'),[tr('Oval','Oval','Ovalado'),tr('Round','Bulat','Redondo'),tr('Slim','Tirus','Fino'),tr('Square','Persegi','Cuadrado')])+
     featureRow('eyes',tr('Eyes','Mata','Ojos'),[tr('Classic','Klasik','Clásicos'),tr('Wide','Bulat','Grandes'),tr('Almond','Almon','Almendra')])+
     featureRow('iris',tr('Iris','Iris','Iris'),[tr('Brown','Cokelat','Café'),tr('Honey','Madu','Miel'),'Hazel',tr('Blue','Biru','Azul'),tr('Gray','Abu','Gris')])+
     featureRow('smile',tr('Smile','Senyum','Sonrisa'),[tr('Warm','Hangat','Cálida'),tr('Wide','Lebar','Amplia'),tr('Soft','Tipis','Suave')])+
     featureRow('frame',tr('Frames','Bingkai','Montura'),[tr('Classic','Klasik','Clásica'),tr('Round','Bulat','Redonda'),tr('Square','Persegi','Cuadrada')])+
     featureRow('beard',tr('Beard','Janggut','Barba'),[tr('None','Tanpa','Sin barba'),tr('Stubble','Tipis','Corta'),tr('Full','Lebat','Tupida')])+
     '<div class="avAccessories">'+['glasses','shades','hoops'].map(k=>'<button type="button" data-look="'+k+'">'+glyph(k)+'<span>'+names[k]+'</span><b>'+icon('check')+'</b></button>').join('')+'</div>'+

    '</div>'+
    '<small class="privateSaveNote">'+tr('Your avatar and study choices are saved on this device.','Avatar dan pilihan studi disimpan di perangkat ini.','Tu avatar y tus estudios se guardan en este dispositivo.')+'</small>'+
    '<div class="avFooter"><button type="button" class="avDice neutral">'+glyph('dice')+tr('Shuffle','Acak','Al azar')+'</button>'+
    '<button type="submit" class="primary">'+icon('check')+(setup?tr('Save & join online','Simpan & gabung online','Guardar y unirme en línea'):tr('Save avatar','Simpan avatar','Guardar avatar'))+'</button></div>'+
   '</form></div>', 'avatarDialog');
  const root=document.querySelector('.avStudio'),dialog=root.closest('dialog');
  const $=s=>root.querySelector(s);
  const surface=$('.avSurface'),canvas=$('canvas'),nickname=$('.avName input'),zoom=$('.avZoom');
  if(academic){
   const group=$('.avAcademic');
   function drawAcademic(focus){group.innerHTML=academic.html();if(setup)$('button[type="submit"]').disabled=!academic.ready();academic.bind(drawAcademic);if(focus)document.getElementById(focus)?.focus({preventScroll:true})}
   drawAcademic()
  }
  nickname.value=value.name;
  const analyticsName=$('#avAnalyticsNickname');analyticsName.checked=shareNameEnabled();analyticsName.disabled=!nameSharingAvailable();
  const onlineName=$('#avOnlineName');onlineName.value=value.publicName;
  nickname.oninput=()=>nickname.setCustomValidity('');
  onlineName.oninput=()=>onlineName.setCustomValidity('');
  study=bindStudyPicker(root,game?.profile?.studyKey??value.major,majors,tr,academic?.studyRole());
  
  let selectedTab;
  const matchPose=appearance=>Object.keys(appearance).every(k=>['wardrobe','outfit','gear','shoe','pack','bag'].includes(k)||draft[k]===appearance[k]);
  function pickStyle(i){
   if(i===-1)Object.assign(draft,profile());
   else tryStyle(draft,i,$('.avBundle input').checked);
   cuts[draft.gender]=draft.hair;
   state.zoom=false;front();state.revision++;render();
  }
  $('.avCards').onclick=event=>{
   const item=event.target.closest('[data-preset]');
   if(item)pickStyle(Number(item.dataset.preset));
  };
  $('[data-revert]').onclick=()=>pickStyle(-1);
  function setTab(key){
   selectedTab=key;nickname.setCustomValidity('');
   $('.avGallery').hidden=key!=='characters';
   $('.identity23').hidden=key!=='person';
   $('.wardrobe23').hidden=key!=='wardrobe';
   for(const button of root.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',String(button.dataset.tab===key));
   $('.avDice').title=key==='characters'?tr('Random look','Acak gaya','Estilo al azar'):key==='person'?tr('Randomize features','Acak penampilan','Cambiar rasgos'):tr('Randomize this outfit','Acak pakaian musim ini','Cambiar este conjunto');
  }
  setTab(tab);
  for(const button of root.querySelectorAll('[data-tab]'))button.onclick=()=>{setTab(button.dataset.tab);state.zoom=false;front();render()};
  wardrobe.bind($('.wardrobe23'),(msg,viewOnly)=>{
   state.zoom=false;front();
   if(state.rack==='shoe'){state.angle=-.64;state.feet=true}
   if(state.rack==='pack'){
    const {pack,bag}=gearFor(draft,state.season);
    state.angle=!bag?0:[0,1,2,6].includes(pack)?2.83:.34
   }
   if(!viewOnly)state.revision++;render(msg)
  });
  function render(message){
   wardrobe.paint($('.wardrobe23'),message);
   const preview={...draft,outfit:outfitFor(draft,state.season).color};
   $('.avCap').hidden=![4,6,21,22,25].includes(draft.hair);
   for(const el of root.querySelectorAll('[data-preset]')){
    const {appearance}=campusStyles[el.dataset.preset];
    el.setAttribute('aria-pressed',String(matchPose(appearance)));
    el.querySelector('svg>path').setAttribute('fill',outfitColors[appearance.wardrobe[state.season].color]);
   }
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
   surface.classList.toggle('isFeet',!!state.feet);
   const hint=state.zoom||state.feet?tr('Full length','Seluruh tubuh','Cuerpo entero'):tr('Zoom in','Perbesar wajah','Acercar');
   zoom.innerHTML=glyph(state.zoom||state.feet?'full':'zoom');zoom.title=hint;zoom.setAttribute('aria-label',hint);
  }
  function front(){
   state.feet=false;state.angle=Math.round(state.angle/(2*Math.PI))*2*Math.PI;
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
    if(look==='shades'&&draft.shades)draft.glasses=false;
    if(look==='glasses'&&draft.glasses)draft.shades=false;
    if(look==='hair')cuts[draft.gender]=draft.hair;
    if(look==='frame'&&!draft.shades){draft.glasses=true;front()}
    else if(look==='outfit'){state.zoom=false;front()}
    else front();
    state.revision++;
   }
   render();
  }
  root.addEventListener('click',event=>{
   const button=event.target.closest('button[data-look]');
   if(button)setOption(button);
  },{signal});
  $('.avDice').onclick=()=>{
   if(selectedTab==='characters'){
    const i=Math.floor(Math.random()*campusStyles.length);
    pickStyle(i);$('[data-preset="'+i+'"]').scrollIntoView({block:'nearest'});return;
   }
   if(selectedTab==='wardrobe'){wardrobe.shuffle();state.angle=0;state.zoom=false;state.feet=false;state.revision++;render();return}
   const pick=n=>Math.floor(Math.random()*n);
   Object.assign(draft,{skin:pick(skinColors.length),hair:pick(hairStyles.length),hairColor:pick(hairColors.length),smile:pick(3),eyes:pick(3),iris:pick(5),frame:pick(3),glasses:!!pick(2),shades:false,hoops:!!pick(2),faceShape:pick(4),beard:0,capColor:pick(outfitColors.length)});
   cuts[draft.gender]=draft.hair;
   state.angle=0;state.zoom=false;state.feet=false;state.revision++;render();
  };
  $('.avSpin').onclick=()=>{state.angle+=Math.PI/2};
  zoom.onclick=()=>{state.zoom=!state.zoom&&!state.feet;front();render()};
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
   const publicName=displayName(onlineName.value);
   if(onlineName.value.trim()&&!publicName){
    setTab('person');
    onlineName.setCustomValidity(tr('Enter one nickname with letters only, e.g. Rafael.','Tulis satu nama panggilan dengan huruf saja, misalnya Rafael.','Escribe un apodo solo con letras, por ejemplo Rafael.'));
    onlineName.reportValidity();return
   }
   if((setup||academicChanged)&&!academic.ready()){
    setTab('person');const field=$('.avAcademic fieldset:has(button):not(:has([aria-pressed=true])) button');
    field?.focus();return
   }
   const studyKey=study.value(),field=studyProgram(studyKey);
   if(academic&&(academicChanged||setup||game.profile&&studyKey!==game.profile.studyKey)){
    const profile=academicChanged||!game.profile?academic.result():{...game.profile};
    if(profile)setStudent({...profile,studyKey,program:field?.program.name||'',school:field?.program.schools[0]||'Vanderbilt University'})
   }
   if(analyticsName.checked&&!displayName(nickname.value)){setTab('person');nickname.setCustomValidity(tr('Choose one nickname, letters only.','Pilih satu nama panggilan, huruf saja.','Elige un apodo, solo letras.'));nickname.reportValidity();return}
   value=normalizeLook({...draft,publicName,name:nickname.value,major:studyKey});
   save(key,JSON.stringify(value));
   savePrivateProfile(value,studentState?.()?.profile,analyticsName.checked);
   controller.abort();close();change?.(profile());
   if(setup){joinOnline?.();after()}else if(onSaved)onSaved(after);else if(typeof after==='function')after();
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

