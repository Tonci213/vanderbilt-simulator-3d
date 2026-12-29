import {tops,bottoms,outfitColors,bottomColors,outfitFor} from './looks.js';
import {icon} from './icons.js';
import {label} from './climate.js';

// The catalogue uses the same identifiers and colour palette as the 3D tailor.
const drawings={
 summer:'<path fill="currentColor" d="M23 9l-10 3-10 13 11 7 4-5-1 27h30l-1-27 4 5 11-7L51 12 41 9Q32 19 23 9Z"/><path stroke="#f7eace" stroke-width="3" d="M22 10Q32 22 42 10M6 22l10 7m32 0 10-7M26 27l6 10 6-10"/><path fill="#172233" opacity=".14" d="M19 21Q24 43 45 48l2 6H17Z"/>',
 spring:'<path fill="currentColor" d="M18 16 19 8Q32-2 45 8l2 9 7 5 6 28-10 3-5-20 2 24H17l2-24-5 20-10-3 6-28Z"/><path fill="#233346" opacity=".35" d="M18 16q13-15 28 0L32 26Z"/><path stroke="#fff0d3" stroke-width="2" d="m28 23-1 11m9-11 2 10"/><path fill="#192533" opacity=".23" d="M26 37H38L45 47H19Z"/><path stroke="#ffefd0" stroke-width="2" d="M6 46l8 2m36 0 8-2M18 53h28"/>',
 fall:'<path fill="#fff1d8" d="M22 13Q11 11 9 23L4 50l10 3 7-24m21-16q11-2 13 10l5 27-10 3-7-24"/><path fill="currentColor" d="M22 9Q32 14 42 9l6 6-2 18 2 24H16l2-24-2-18Z"/><path stroke="#29394e" stroke-width="4" d="M23 10 32 18 41 10M32 18v36M4 50l10 3m36 0 10-3M17 54H47"/><path stroke="#fff2d6" stroke-width="2.5" d="M36 22l4 7 4-7M20 45l5-5m14 0 5 5"/><path stroke="#ffe7a4" stroke-width="2.5" d="M32 24h.1M32 32h.1M32 40h.1M32 48h.1"/>',
 winter:'<path fill="currentColor" d="M19 13 11 17 4 48l9 5 5-15-3 20h34l-3-20 5 15 9-5-7-31-8-4Z"/><path stroke="#18283c" opacity=".38" stroke-width="2.8" d="M17 28H47M17 37H47M16 47H48M32 21V56M7 34l9 2m32 0 9-2M9 25l8 2m30 0 8-2"/><path fill="#ffc561" d="M18 6Q32 11 46 6l2 11Q42 20 29 20l-1 20-8-1 3-20-7-2Z"/><path stroke="#fff1c5" stroke-width="2.3" d="M19 12Q32 16 45 12M21 34l7 1"/>',
 pants:'<path fill="currentColor" d="M16 6H48L50 58H36L32 26 28 58H14Z"/><path opacity=".42" stroke="#fff2d9" stroke-width="2" d="M17 12h30M16 21q7 0 9-8m14 0q2 8 9 8M15 53h13m8 0h13"/><path stroke="#192a40" stroke-width="2.6" opacity=".42" d="M32 11v13m-1 3-5 29m7-29 5 29"/><circle cx="32" cy="9" r="2" fill="#fbd280"/>',
 shorts:'<path fill="currentColor" d="M13 12H51L55 48H35L32 32 29 48H9Z"/><path stroke="#ffefd2" stroke-width="2.5" opacity=".6" d="M14 18h36M10 43h19m6 0h19M12 27q8-1 10-8m20 0q2 7 10 8"/><path stroke="#172639" opacity=".38" stroke-width="2.4" d="M32 19v14m-1-1-4 14m6-14 4 14"/><circle cx="32" cy="15" r="2" fill="#ffda89"/>',
 skirt:'<path fill="currentColor" d="M17 10H47L58 48Q32 58 6 48Z"/><path fill="#1a2840" opacity=".28" d="M18 16 12 50l7 1 3-35m8 0-4 37 5 1 1-38m6 0 2 37 6-1-5-36m4 0 5 35 5-2-8-33Z"/><path stroke="#fff0d6" stroke-width="2.2" d="M17 16H47M8 44Q32 53 56 44"/>'
};
export const clothesIcon=k=>'<svg viewBox="0 0 64 64" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+drawings[k]+'</svg>';
export function createWardrobe({state,tr,lang,current}){
 const {draft}=state;
 const words={
  summer:tr('T-shirt','Kaus','Camiseta'),spring:tr('Hoodie','Hoodie','Sudadera'),
  fall:tr('Varsity','Varsity','Universitaria'),winter:tr('Puffer','Jaket tebal','Abrigo'),
  pants:tr('Trousers','Celana panjang','Pantalón largo'),shorts:tr('Shorts','Celana pendek','Pantalón corto'),skirt:tr('Pleated skirt','Rok lipit','Falda plisada'),
  top:tr('Tops','Atasan','Prendas superiores'),bottom:tr('Bottoms','Bawahan','Prendas inferiores'),
  color:tr('Top color','Warna atasan','Color de arriba'),bottomColor:tr('Bottom color','Warna bawahan','Color de abajo')
 };
 const colors={
  color:[tr('Gold','Emas','Dorado'),tr('Teal','Toska','Turquesa'),tr('Blue','Biru','Azul'),tr('Red','Merah','Rojo'),tr('Purple','Ungu','Morado'),tr('Green','Hijau','Verde'),tr('Ivory','Gading','Marfil'),tr('Navy','Biru tua','Azul marino')],
  bottomColor:[tr('Navy','Biru tua','Azul marino'),tr('Denim','Denim','Vaquero'),tr('Khaki','Khaki','Caqui'),tr('Cream','Krem','Crema'),tr('Burgundy','Merah anggur','Burdeos'),tr('Pine','Hijau tua','Pino'),tr('Plum','Plum','Ciruela'),tr('Charcoal','Abu gelap','Carbón')]
 };
 function line(slot,ids,palette,field){
  const items=ids.map(k=>'<button type="button" class="fitTile" data-fit="'+slot+'" data-style="'+k+'">'+clothesIcon(k)+'<span>'+words[k]+'</span><b>'+icon('check')+'</b></button>').join('');
  const chips=palette.map((col,i)=>'<button type="button" class="fitChip" style="--swatch:'+col+'" data-fit="'+field+'" data-style="'+i+'" title="'+colors[field][i]+'" aria-label="'+words[field]+' · '+colors[field][i]+'"></button>').join('');
  return '<section class="fitGroup '+slot+'"><div><strong>'+words[slot]+'</strong><small data-fabric="'+field+'"></small></div><div class="fitRack" role="group" aria-label="'+words[slot]+'">'+items+'</div><div class="fitColors" role="group" aria-label="'+words[field]+'">'+chips+'</div></section>'
 }
 const all=tr('Apply to all seasons','Pakai semua musim','Usar todo el año');
 const restore=tr('Reset season','Reset musim ini','Restablecer estación');
 const html='<div class="avOptions wardrobe23"><div class="fitHead"><strong></strong><span></span></div>'+
  line('top',tops,outfitColors,'color')+line('bottom',bottoms,bottomColors,'bottomColor')+
  '<div class="fitActions"><button type="button" data-apply-all>'+icon('check')+'<span>'+all+'</span></button><button type="button" data-reset-one>'+restore+'</button></div>'+
  '<div class="fitNote" role="status"></div></div>';
 const fit=()=>outfitFor(draft,state.season);
 function paint(root,message){
  const q=sel=>root.querySelector(sel),set=fit();
  const season=label(state.season,lang());
  q('.fitHead strong').textContent=tr(season+' outfit','Musim '+season.toLowerCase(),'Conjunto de '+season.toLowerCase());
  q('.fitHead span').textContent=state.season===current?tr('In season','Musim saat ini','Temporada actual'):tr('Preview','Pratinjau','Vista previa');
  for(const button of root.querySelectorAll('[data-fit]')){
   const {fit,style}=button.dataset;
   button.setAttribute('aria-pressed',String(String(set[fit])===style))
  }
  for(const field of ['color','bottomColor'])q('[data-fabric="'+field+'"]').textContent=colors[field][set[field]];
  q('.fitGroup.top').style.setProperty('--fabric',outfitColors[set.color]);
  q('.fitGroup.bottom').style.setProperty('--fabric',bottomColors[set.bottomColor]);
  q('.fitNote').textContent=message||tr('Your saved looks switch with the seasons. A raincoat goes over your top when it rains.','Setelan berganti otomatis tiap musim. Saat hujan, avatar memakai jas hujan.','Los conjuntos cambian con las estaciones. Si llueve, se añade un impermeable.')
 }
 function bind(root,update){
  root.addEventListener('click',e=>{
   const option=e.target.closest('[data-fit]');
   if(option){
    const {fit:field,style}=option.dataset;
    draft.wardrobe[state.season]={...fit(),[field]:field==='top'||field==='bottom'?style:Number(style)};
    update()
   }else if(e.target.closest('[data-apply-all]')){
    const value=fit();
    for(const k of tops)draft.wardrobe[k]={...value};
    update(tr('All four seasons match. Save to keep them.','Keempat musim sudah sama. Pilih Simpan avatar untuk menyimpannya.','Las cuatro estaciones coinciden. Pulsa Guardar avatar para confirmar.'))
   }else if(e.target.closest('[data-reset-one]')){
    delete draft.wardrobe[state.season];update(tr('Season reset.','Setelan musim ini dikembalikan.','Se ha restablecido esta estación.'))
   }
  })
 }
 function shuffle(){
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  draft.wardrobe[state.season]={top:pick(tops),bottom:pick(bottoms),color:Math.floor(Math.random()*outfitColors.length),bottomColor:Math.floor(Math.random()*bottomColors.length)}
 }
 return {html,paint,bind,shuffle}
}
