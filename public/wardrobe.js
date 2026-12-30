import {shoes,packs} from './gear.js';
import {collections} from './campusStyles.js';
import {tops,garments,bottoms,outfitColors,bottomColors,outfitFor,gearFor} from './looks.js';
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
// Shared silhouettes with an individual collar, seam, motif or pocket for each cut.
const jacket='<path fill="currentColor" d="m23 9-12 7-8 34 10 2 6-22-3 25h32l-3-25 6 22 10-2-8-34-12-7q-9 7-18 0Z"/>';
const tee='<path fill="currentColor" d="m23 9-11 4L2 27l11 7 5-6-2 27h32l-2-27 5 6 11-7-10-14-11-4q-9 7-18 0Z"/>';
const seam='<path stroke="#172434" stroke-width="2" d="M32 15v40M18 40l7-6m14 0 7 6"/>';
const cuffs='<path stroke="#172434" stroke-width="4" d="M17 53h30M4 48l9 2m38 0 9-2" opacity=".62"/>';
const collar='<path fill="#fff5df" stroke="#10223680" d="m24 7 8 8-9 8-3-12Zm16 0-8 8 9 8 3-12Z"/>';
const buttonRow='<path stroke="#ffde9e" stroke-width="3" d="M32 29h.1m0 7h.1m0 7h.1m0 7h.1"/>';
Object.assign(drawings,{
 polo:tee+collar+'<path stroke="#fff6df" stroke-width="2" d="M32 15v12m5 3h6M5 25l10 6m34 0 10-6"/>',
 cardigan:jacket+'<path fill="#ffeccf" d="m22 9 10 16 10-16Z"/><path stroke="#1d25376e" stroke-width="2" d="M32 25v30m-12-15v6h6v-6Zm18 0v6h6v-6Z"/>'+buttonRow,
 bomber:jacket+seam+cuffs+'<path stroke="#192737" stroke-width="5" d="M22 10Q32 20 42 10M11 23l6 2"/><path stroke="#ffde9e" stroke-width="2" d="M14 25l-1 5M32 17v4"/>',
 striped:tee+'<path stroke="#243142" stroke-width="3" d="M12 17h40M9 23h46M20 29h24M19 35h26M19 41h26M18 47h28"/>',
 shirt:tee+'<path fill="#832639" d="M25 10h14l-1 44H26Z"/>'+collar+'<g fill="#8c2745" stroke="none"><path d="M22 45q-1-11-5-10 0 6 5 10-3 3-4 6 6-1 6-10M40 41q3-19 6-14-1 6-6 14 0-8-2-8Z"/><circle cx="43" cy="43" r="2"/><circle cx="16" cy="21" r="2"/></g>',
 trench:jacket+'<path fill="currentColor" d="M18 34h28l6 27H12Z"/><path fill="#14192866" d="m18 15 5-7 11 25-16-11 6-3Zm28 0-5-7-11 25 16-11-6-3Z"/><path stroke="#192738" stroke-width="3" d="M17 36h30m-12 0 1 23"/><rect x="29" y="33" width="6" height="6" stroke="#ffde9e" stroke-width="2"/>',
 sweater:jacket+cuffs+'<rect x="23" y="5" width="18" height="10" fill="currentColor"/><path stroke="#fff1cb" stroke-width="2" d="m20 30 6-6 6 6 6-6 6 6-6 6-6-6-6 6Z"/>',
 denim:jacket+collar+seam+buttonRow+'<path stroke="#fbebc8" stroke-width="1.5" d="M20 24h8v7l-4 2-4-2Zm16 0h8v7l-4 2-4-2ZM17 50h30"/>',
 jersey:tee+'<path stroke="#fff1d9" stroke-width="3" d="m24 10 8 8 8-8M5 25l10 6m34 0 10-6M18 49h28m-22-21h6v5h-6v6h6m4-11h6v11h-6m6-6h-5"/>',
 blazer:jacket+'<path fill="#fffae8" d="m23 9 9 28 9-28Z"/><path fill="#151b2a88" d="m23 9 10 30-15-16 4-3-5-2ZM41 9 31 39l15-16-4-3 5-2Z"/><circle cx="32" cy="42" r="2" fill="#ffe094"/>',
 fleece:jacket+cuffs+'<path fill="currentColor" d="M21 6h22v10H21Z"/><path stroke="#273242" stroke-width="3" d="M32 7v21m6-6h5v7h-5Z"/><path stroke="#ffefd2" stroke-width="1.5" d="M21 36h22l3 10H18Z"/>',
 gown:'<path fill="currentColor" d="M22 8 9 14 2 50l9 3 9-24-6 32h36l-6-32 9 24 9-3-7-36-13-6Z"/><path fill="#fcf4e4" d="m19 7 13 9 13-9-1 10-12 7-12-7Z"/><path stroke="#202638" stroke-width="3" d="M20 18l12 7 12-7M32 25v34"/>',
 cargo:drawings.pants+'<path fill="currentColor" stroke="#223046" stroke-width="1.8" d="M12 27h12v13H12Zm28 0h12v13H40Zm0 4h12m-40 0h12"/>',
 joggers:'<path fill="currentColor" d="M14 6h36l1 24-4 28H36l-4-31-4 31H17l-4-28Z"/><path stroke="#fff1dd" stroke-width="2.5" d="M15 12h34M30 13l-3 9m7-9 3 9m-20 30h11m8 0h11"/>',
 wide:'<path fill="currentColor" d="M17 6h30l9 52H34l-2-31-2 31H8Z"/><path stroke="#fff1dd" stroke-width="2" d="M17 13h30M26 14l-5 43m17-43 5 43M9 54h21m4 0h21"/>'
});
const vest='<path fill="currentColor" d="M18 9L24 8Q32 18 40 8L46 9Q42 26 49 27L48 55H16L15 27Q22 26 18 9Z"/>';
const campus='<path d="M23 27L32 43 41 27" stroke="#182234" stroke-width="8"/><path d="M23 27L32 43 41 27" stroke="#ffcf75" stroke-width="5"/>';
Object.assign(drawings,{
 tank:vest+'<path stroke="#192d4a" stroke-width="2.5" d="M23 9Q32 30 41 9M18 11Q22 25 15 27M46 11Q42 25 49 27"/><path stroke="#fff" opacity=".65" stroke-width="2" d="M17 51H47M36 24H43"/>',
 vandytee:tee+campus+'<path stroke="#ffcf75" stroke-width="3" d="M4 24L15 31M49 31L60 24M21 21Q32 17 43 21"/>',
 vandyhood:drawings.spring+'<path d="M22 15Q32 23 42 15M17 54H46" stroke="#ffcf75" stroke-width="3"/><g transform="translate(8 7) scale(.75)">'+campus+'</g>',
 vandyjersey:vest+'<path stroke="#f4c46b" stroke-width="3" d="M24 9L32 19L40 9M16 50H48M22 27H29V33H22V39H29M35 27H42V39H35M35 33H42"/>',
 cabana:tee+'<path stroke="#fff9ef" stroke-width="3" d="M8 21V30M14 14V31M20 13V54M26 12V54M32 15V54M38 12V54M44 13V54M50 14V31M56 21V30"/>'+collar+'<path stroke="#233044" stroke-width="1.5" d="M37 26H44V33L40 35L37 33Z"/>',
 batik:tee+'<path stroke="#ffeac1" stroke-width="1.6" d="M16 15L12 28M21 22L27 28L21 34L26 40L22 47M51 16L55 29M39 23L44 30L39 37L44 43L38 52"/><path stroke="#572931" stroke-width="5" d="M20 17Q39 23 29 34T45 48M42 14Q38 30 32 37T18 43"/><path stroke="#fdb449" stroke-width="2" d="M20 17Q39 23 29 34T45 48M42 14Q38 30 32 37T18 43"/>'+collar,
 blouse:tee+'<path fill="#fef9ea" opacity=".7" d="M22 10L32 23L42 10L42 16L32 30L22 16Z"/><path stroke="#fff" stroke-width="2" d="M21 33l3-4 3 4-3 4ZM37 33l3-4 3 4-3 4ZM29 42l3-4 3 4-3 4ZM19 49H45"/>',
 vest:drawings.fall+'<path fill="currentColor" d="M19 17H45V51H19Z"/><path fill="#fffaed" d="M24 11L32 25L40 11Z"/><path stroke="#182234" stroke-width="2" d="M23 10L32 27L41 10M20 38L26 31L32 38L26 45ZM32 38L38 31L44 38L38 45Z"/>',
 boardshorts:'<path fill="currentColor" d="M13 8H51L56 53H34L32 32L30 53H8Z"/><path stroke="#1f2946" opacity=".72" stroke-width="6" d="M12 47L27 44M37 47L52 44M15 12H49"/><path stroke="#fff5df" stroke-width="2.7" d="M10 42L29 38M35 42L54 38M31 13L28 22M33 13L36 21"/>',
 skort:'<path fill="#263549" d="M14 13H50L54 50H34L32 39L30 50H10Z"/><path fill="currentColor" d="M15 11H49L57 44L46 46L40 38L35 46H7Z"/><path stroke="#fff5df" stroke-width="2" d="M15 17H49M9 42H33L40 33L48 42H55"/>'
});

// Small side elevations reproduce the actual collars, straps, soles and
// pocket arrangements. No network image requests or extra WebGL contexts.
const ink='#172631',ivory='#fff9ee',brass='#ffd27a';
const shape=(d,c,opacity=1)=>'<path fill="'+c+'" opacity="'+opacity+'" d="'+d+'"/>';
const trace=(d,c,w=2,opacity=1)=>'<path stroke="'+c+'" stroke-width="'+w+'" opacity="'+opacity+'" d="'+d+'"/>';
function shoeIcon({color:c,accent:a,kind,sole},id){
 const boot=kind==='boot',high=kind==='high',clog=kind==='clog';
 if(['slide','sandal','flip','clog'].includes(kind)){
  const flip=kind==='flip';
  const bed='M10 24Q18 17 24 20L64 35Q77 41 71 47Q67 53 57 51L10 36Q3 31 10 24Z';
  let art='<g transform="rotate(-12 40 33)">'+shape(bed,sole)+shape(bed,ink,.18)+
   '<g transform="translate(0 -4)">'+shape(bed,sole)+trace(bed,ivory,1,.7)+'</g>';
  if(flip)art+=trace('M25 30Q42 22 56 40Q59 25 37 21',c,5)+trace('M41 25L49 30',a,2);
  else if(clog)art+=shape('M29 39Q28 21 50 18Q71 21 72 39Q71 50 55 46Z',c)+
   trace('M37 30Q21 38 11 24L12 14Q24 13 35 26',c,5)+trace('M36 31h.1M46 27h.1M52 32h.1M58 26h.1M61 36h.1',a,4);
  else{
   if(kind==='sandal')art+=trace('M10 25L10 15Q23 9 38 22',c,6)+trace('M32 20L51 27',a,3);
   for(const [x,y] of [[23,35],[43,42]])art+='<g transform="translate('+x+' '+y+')">'+shape('M-1 0Q-2-17 10-21L21-17Q11-12 10 4Z',c)+trace('M2-5L10-2',a,4)+trace('M3-12L11-9',ivory,1,.5)+'</g>';
  }
  return art+'</g>'
 }
 const shaft=boot?'M9 43L8 11Q16 16 35 12L39 27':high?'M9 43L9 16Q23 23 35 16L39 27':'M9 43L9 24Q20 30 27 25L34 21L39 27';
 let art=shape(shaft+'Q49 35 64 36Q74 37 74 45Q49 51 9 47Z',c)+
  shape('M9 34L21 29L38 43L62 36L72 40L71 48H9Z',ink,.16)+
  shape('M7 43Q50 46 74 41V48Q65 55 8 51Z',sole)+trace('M8 49Q57 53 73 46',ink,1.8,.46);
 if(boot)art+=trace('M10 51h5m5 0h5m5 0h4m12 0h5m5-1h4m5-1h4',ink,4)+trace('M10 14Q20 18 32 15',id===11?ink:a,6);
 if(high)art+=shape('M54 44Q57 35 62 36Q72 36 74 41Z',ivory)+trace('M19 30h.1',ivory,12)+trace('M19 30h.1',ink,5);
 if(kind==='runner'){
  art+=trace('M9 38L27 30L37 39L51 36',ivory,3.5)+shape('M56 43L64 36Q74 37 74 42Z',a)+trace('M9 26L16 29',a,5);
  if(id===5)art+=trace('M14 38L32 33M17 30L28 41',a,2.8);
 }
 if(id===1)art+=trace('M18 41L24 30M25 41L31 30M32 41L37 32',a,3.5);
 if(id===2)art+=trace('M13 36Q19 32 27 36T41 34',a,2.5)+shape('M41 31h5v5h-5ZM46 36h5v5h-5ZM51 33h5v4h-5ZM56 37h5v5h-5ZM61 35h5v3h-5Z',a);
 else art+=trace('M32 26L38 24M36 30L42 28M41 33L46 31M47 36L52 34'+(boot||high?'M29 21H35':''),boot||id===1?a:ivory,2.6);
 return art
}
function bagIcon({kind,color:c,accent:a},id){
 if(kind==='backpack'){
  const square=id===2||id===6;
  let art=trace('M32 12Q40-2 48 12M25 23Q10 24 20 48M55 23Q70 24 60 48',c,5)+
   shape(square?'M20 17Q20 10 28 10H52Q60 10 60 17V50Q60 56 54 56H26Q20 56 20 50Z':'M20 29Q20 10 40 10T60 29V50Q60 56 54 56H26Q20 56 20 50Z',c)+
   shape('M22 33Q22 16 40 16T58 33V52H22Z',ivory,.08)+
   shape('M24 39Q24 34 30 34H50Q56 34 56 39V52H24Z',ink,.24)+trace('M27 39H53',ivory,1.5,.8)+trace('M48 39V42',brass,2.4);
  if(id===1)art+=trace('M36 20H44',ivory,3)+trace('M27 26L40 31L53 26M27 32L40 37L53 32M27 38L40 43L53 38',a);
  else if(id===2)art+=trace('M40 23h.1',ivory,13)+trace('M40 23h.1',a,10);
  else if(id===6)art+=trace('M29 13V47M51 13V47',a,4)+trace('M29 32V35M51 32V35',brass,6);
  else art+=shape('M32 19H48V29H32Z',a)+trace('M35 22H45',c,3)+trace('M35 26H45',ink,1.6);
  return art
 }
 if(kind==='sling')return trace('M18 39Q-1 3 32 18L60 26Q74 49 49 50',c,6)+
  shape('M13 38L53 17Q62 15 67 25L57 47L29 54Q20 54 13 38Z',c)+
  trace('M25 40L56 25',ink,3)+trace('M31 36L33 41M46 39L53 36',a,3);
 if(kind==='tote')return trace('M27 29Q28-9 52 28M32 29Q33-9 56 28',a,4)+
  shape('M10 24H70L63 54Q40 58 17 54Z',c)+shape('M10 23H70L68 29H49Q40 46 31 29H12Z',a)+
  trace('M40 31h.1',brass,5)+trace('M15 31L20 51',ivory,2,.35);
 if(kind==='duffel')return trace('M18 37Q23 4 44 16L67 33M30 30Q40 3 50 30',c,4)+
  shape('M8 46Q2 29 21 26H57Q72 26 72 43Q72 54 65 54H15Q8 54 8 46Z',c)+
  trace('M26 27V53M54 27V53M37 39H43',a,4)+trace('M15 34Q11 46 18 50',ivory,2,.4);
 return trace('M17 31Q28-10 52 17L62 31',c,3)+shape('M14 25H66V51Q66 56 60 56H20Q14 56 14 51Z',c)+
  shape('M14 24H66V34Q40 57 14 34Z',ivory,.16)+trace('M14 34Q40 57 66 34',a)+trace('M40 42V46',brass,8)+trace('M40 43V45',ink,3);
}
function gearIcon(field,id){
 const art=id===-1?trace('M20 32a20 20 0 1 1 40 0a20 20 0 1 1-40 0M26 18L54 46','#49626e',4):
  field==='shoe'?shoeIcon(shoes[id],id):bagIcon(packs[id],id);
 return '<svg viewBox="0 0 80 62" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+art+'</svg>';
}

export const paletteLabels=tr=>[
 tr('Gold','Emas','Dorado'),tr('Teal','Toska','Turquesa'),tr('Blue','Biru','Azul'),tr('Red','Merah','Rojo'),
 tr('Purple','Ungu','Morado'),tr('Green','Hijau','Verde'),tr('Ivory','Gading','Marfil'),tr('Navy','Biru tua','Azul marino'),
 tr('Maroon','Marun','Granate'),tr('Pink','Merah muda','Rosa'),tr('Sky','Biru muda','Celeste'),tr('Cocoa','Cokelat','Cacao'),
 tr('Olive','Zaitun','Oliva'),tr('Black','Hitam','Negro'),tr('Pearl','Abu muda','Perla'),tr('White','Putih','Blanco')
];
export const clothesIcon=k=>'<svg viewBox="0 0 64 64" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+drawings[k]+'</svg>';
export function createWardrobe({state,tr,lang,current}){
 const {draft}=state;
 const words={
  summer:tr('T-shirt','Kaus','Camiseta'),spring:tr('Hoodie','Hoodie','Sudadera'),
  fall:tr('Varsity','Varsity','Universitaria'),winter:tr('Puffer','Jaket tebal','Abrigo'),
  polo:tr('Polo','Polo','Polo'),cardigan:tr('Cardigan','Kardigan','Cárdigan'),bomber:tr('Bomber','Bomber','Bomber'),
  striped:tr('Stripes','Garis','Rayas'),shirt:tr('Botanical','Motif daun','Hojas'),trench:tr('Trench','Mantel','Gabardina'),
  sweater:tr('Knit','Rajut','Jersey'),denim:tr('Denim','Denim','Mezclilla'),jersey:tr('Jersey','Jersei','Deporte'),
  blazer:tr('Blazer','Blazer','Bléiser'),fleece:tr('Fleece','Fleece','Polar'),gown:tr('Gown','Toga','Toga'),
  cargo:tr('Cargo','Kargo','Cargo'),joggers:tr('Joggers','Jogger','Joggers'),wide:tr('Wide leg','Palazzo','Palazzo'),
  pants:tr('Trousers','Celana panjang','Pantalón largo'),shorts:tr('Shorts','Celana pendek','Pantalón corto'),skirt:tr('Pleated skirt','Rok lipit','Falda plisada'),
  tank:tr('Tank top','Tank top','Sin mangas'),vandytee:tr('Vandy tee','Kaus Vandy','Camiseta Vandy'),
  vandyhood:tr('Vandy hoodie','Hoodie Vandy','Sudadera Vandy'),vandyjersey:tr('Vandy jersey','Jersei Vandy','Jersey Vandy'),
  batik:tr('Batik','Batik','Batik'),cabana:tr('Cabana','Kemeja pantai','Guayabera'),blouse:tr('Blouse','Blus','Blusa'),
  vest:tr('Vest','Rompi','Chaleco'),boardshorts:tr('Board shorts','Celana pantai','Bañador'),skort:tr('Skort','Rok celana','Falda pantalón'),
  top:tr('Tops','Atasan','Prendas superiores'),bottom:tr('Bottoms','Bawahan','Prendas inferiores'),
  color:tr('Top color','Warna atasan','Color de arriba'),bottomColor:tr('Bottom color','Warna bawahan','Color de abajo')
 };
 const colors={
  color:paletteLabels(tr),
  bottomColor:[tr('Navy','Biru tua','Azul marino'),tr('Denim','Denim','Vaquero'),tr('Khaki','Khaki','Caqui'),tr('Cream','Krem','Crema'),tr('Burgundy','Merah anggur','Burdeos'),tr('Pine','Hijau tua','Pino'),tr('Plum','Plum','Ciruela'),tr('Charcoal','Abu gelap','Carbón'),tr('Light wash','Denim muda','Azul claro'),tr('White','Putih','Blanco'),tr('Black','Hitam','Negro'),tr('Gray','Abu-abu','Gris')]
 };
 function line(slot,ids,palette,field){
  const items=ids.map(k=>'<button type="button" class="fitTile" data-fit="'+slot+'" data-style="'+k+'">'+clothesIcon(k)+'<span>'+words[k]+'</span><b>'+icon('check')+'</b></button>').join('');
  const chips=palette.map((col,i)=>'<button type="button" class="fitChip" style="--swatch:'+col+'" data-fit="'+field+'" data-style="'+i+'" title="'+colors[field][i]+'" aria-label="'+words[field]+' · '+colors[field][i]+'"></button>').join('');
  return '<section class="fitGroup '+slot+'"><div><strong>'+words[slot]+'</strong><small data-fabric="'+field+'"></small></div><div class="fitRack" role="group" aria-label="'+words[slot]+'">'+items+'</div><div class="fitColors" role="group" aria-label="'+words[field]+'">'+chips+'</div></section>'
 }
 const racks=[
  ['sets',tr('Sets','Setelan','Conjuntos')],['top',tr('Tops','Atasan','Arriba')],['bottom',tr('Bottoms','Bawahan','Abajo')],
  ['shoe',tr('Shoes','Sepatu','Calzado')],['pack',tr('Bags','Tas','Bolsos')]
 ];
 const categories=[
  ['all',tr('All','Semua','Todo')],['campus',tr('Campus','Kampus','Campus')],['casual',tr('Casual','Santai','Diario')],
  ['sport',tr('Sport','Olahraga','Deporte')],['event',tr('Events','Acara','Eventos')]
 ];
 state.rack??='sets';
 state.category??='all';
 const noBag=tr('No bag','Tanpa tas','Sin bolso');
 const gearLabel=(slot,id)=>{
  if(id===-1)return noBag;
  const x=(slot==='shoe'?shoes:packs)[id];
  return x.brand+' · '+x.model;
 };
 const card=(slot,id)=>{
  const item=(slot==='shoe'?shoes:packs)[id];
  const details=item?'<strong>'+item.brand+'</strong><small>'+item.model+'</small>':'<strong>'+noBag+'</strong>';
  return '<button type="button" class="fitTile gearTile" data-gear="'+slot+'" data-id="'+id+'" aria-label="'+gearLabel(slot,id)+'">'+
   gearIcon(slot,id)+details+'<b>'+icon('check')+'</b></button>'
 };
 const gearRack=(slot,list,text)=>'<section class="fitGroup '+slot+'" hidden><div><strong>'+text+'</strong><small aria-live="polite" data-selection="'+slot+'"></small></div>'+
  '<div class="fitRack" role="group" aria-label="'+text+'">'+(slot==='pack'?card(slot,-1):'')+list.map((_,i)=>card(slot,i)).join('')+'</div></section>';
 const choices=(items,key)=>items.map(([id,text])=>'<button type="button" data-'+key+'="'+id+'">'+text+'</button>').join('');
 const all=tr('Apply to all seasons','Pakai semua musim','Usar todo el año');
 const restore=tr('Reset season','Reset musim ini','Restablecer estación');
 const categoryTitle=tr('Filter sets','Filter setelan','Filtrar conjuntos');
 const html='<div class="avOptions wardrobe23"><div class="fitHead"><strong aria-live="polite"></strong><span></span></div>'+
  '<div class="fitMenu" role="group" aria-label="'+tr('Wardrobe','Lemari','Vestuario')+'">'+choices(racks,'rack')+'</div>'+
  '<div class="fitFilters" role="group" aria-label="'+categoryTitle+'">'+choices(categories,'category')+'</div>'+
  '<div class="fitSets"></div>'+line('top',garments,outfitColors,'color')+line('bottom',bottoms,bottomColors,'bottomColor')+
  gearRack('shoe',shoes,tr('Shoes & sandals','Sepatu & sandal','Zapatos y sandalias'))+
  gearRack('pack',packs,tr('Bags','Tas','Bolsos'))+
  '<div class="fitActions"><button type="button" data-apply-all>'+icon('check')+'<span>'+all+'</span></button><button type="button" data-reset-one>'+restore+'</button></div>'+
  '<div class="fitNote" role="status"></div></div>';
 const fit=()=>outfitFor(draft,state.season);
 const gear=()=>gearFor(draft,state.season);
 let displayed;
 function swap(root){
  const {rack,category}=state;
  root.querySelector('.fitSets').hidden=rack!=='sets';
  root.querySelector('.fitFilters').hidden=rack!=='sets';
  for(const el of root.querySelectorAll('.fitGroup'))el.hidden=!el.classList.contains(rack);
  for(const el of root.querySelectorAll('[data-rack]'))el.setAttribute('aria-pressed',String(rack===el.dataset.rack));
  for(const el of root.querySelectorAll('[data-category]'))el.setAttribute('aria-pressed',String(category===el.dataset.category));
 }
 function paint(root,message){
  const q=sel=>root.querySelector(sel),set=fit(),wear=gear();
  const season=label(state.season,lang()),catalogue=collections[state.season];
  if(displayed!==state.season){
   displayed=state.season;
   q('.fitSets').innerHTML=catalogue.map(({name,pieces:p},i)=>
    '<button type="button" data-set="'+i+'"><span class="fitPair" style="--shirt:'+outfitColors[p.color]+';--trouser:'+bottomColors[p.bottomColor]+'">'+clothesIcon(p.top)+clothesIcon(p.bottom)+'</span>'+
    '<span><strong>'+tr(...name)+'</strong><small>'+words[p.top]+' · '+words[p.bottom]+'</small></span></button>').join('');
   root.scrollTop=0;
  }
  swap(root);
  let count=0;
  for(const item of root.querySelectorAll('[data-set]')){
   const {pieces,category}=catalogue[item.dataset.set];
   item.hidden=state.category!=='all'&&category!==state.category;
   if(!item.hidden)count++;
   item.setAttribute('aria-pressed',String(Object.keys(pieces).every(k=>pieces[k]===set[k])))
  }
  q('.fitHead strong').textContent=tr(season+' outfit','Musim '+season.toLowerCase(),'Conjunto de '+season.toLowerCase())+
   (state.rack==='sets'?' · '+tr(count+' sets',count+' setelan',count+' conjuntos'):'');
  q('.fitHead span').textContent=state.season===current?tr('In season','Musim saat ini','Temporada actual'):tr('Preview','Pratinjau','Vista previa');
  for(const button of root.querySelectorAll('[data-fit]')){
   const {fit,style}=button.dataset;
   button.setAttribute('aria-pressed',String(String(set[fit])===style))
  }
  for(const slot of ['shoe','pack']){
   const id=slot==='pack'&&!wear.bag?-1:wear[slot];
   q('[data-selection="'+slot+'"]').textContent=gearLabel(slot,id);
   for(const el of root.querySelectorAll('[data-gear="'+slot+'"]'))el.setAttribute('aria-pressed',String(+el.dataset.id===id));
  }
  for(const field of ['color','bottomColor'])q('[data-fabric="'+field+'"]').textContent=colors[field][set[field]];
  q('.fitGroup.top').style.setProperty('--fabric',outfitColors[set.color]);
  q('.fitGroup.bottom').style.setProperty('--fabric',bottomColors[set.bottomColor]);
  q('.fitNote').textContent=message||tr('Your clothes, footwear and bag change with the seasons.','Setelan, alas kaki, dan tas ikut berganti sesuai musim.','Tu ropa, calzado y bolso cambian con las estaciones.')
 }
 function bind(root,update){
  root.addEventListener('click',e=>{
   const match=key=>e.target.closest('[data-'+key+']');
   const menu=match('rack'),filter=match('category'),preset=match('set'),item=match('gear');
   if(menu||filter){
    if(menu)state.rack=menu.dataset.rack;
    if(filter)state.category=filter.dataset.category;
    root.scrollTop=0;
    if(filter)paint(root);else update(undefined,true);
    return;
   }
   if(preset){draft.wardrobe[state.season]={...collections[state.season][preset.dataset.set].pieces};update();return}
   if(item){
    const {gear:slot,id}=item.dataset;
    const choice=slot==='shoe'?{shoe:+id}:+id===-1?{bag:false}:{pack:+id,bag:true};
    draft.gear[state.season]={...gear(),...choice};
    update();return;
   }
   const option=match('fit');
   if(option){
    const {fit:field,style}=option.dataset;
    draft.wardrobe[state.season]={...fit(),[field]:field==='top'||field==='bottom'?style:Number(style)};
    update()
   }else if(match('apply-all')){
    const value=fit(),wear=gear();
    for(const k of tops){draft.wardrobe[k]={...value};draft.gear[k]={...wear}}
    update(tr('All four seasons match. Save to keep them.','Keempat musim sudah sama. Pilih Simpan avatar untuk menyimpannya.','Las cuatro estaciones coinciden. Pulsa Guardar avatar para confirmar.'))
   }else if(match('reset-one')){
    delete draft.wardrobe[state.season];delete draft.gear[state.season];
    update(tr('Season reset.','Setelan musim ini dikembalikan.','Se ha restablecido esta estación.'))
   }
  })
 }
 function shuffle(){
  const index=list=>Math.floor(Math.random()*list.length),pick=list=>list[index(list)];
  if(state.rack==='shoe'){draft.gear[state.season]={...gear(),shoe:index(shoes)};return}
  if(state.rack==='pack'){draft.gear[state.season]={...gear(),pack:index(packs),bag:true};return}
  if(state.rack==='sets'){
   const list=collections[state.season].filter(set=>state.category==='all'||set.category===state.category);
   draft.wardrobe[state.season]={...pick(list).pieces};return
  }
  draft.wardrobe[state.season]={...fit(),...(state.rack==='top'?{top:pick(garments),color:index(outfitColors)}:{bottom:pick(bottoms),bottomColor:index(bottomColors)})};
 }
 return {html,paint,bind,shuffle}
}
