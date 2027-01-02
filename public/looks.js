import {programLabels} from './studyPrograms.js';
import {shoes,packs} from './gear.js';
// All indices are stable save keys. Keep source data independent of the rendering engine.
export const skinColors=['#f5c7a2','#e9a774','#c68153','#a75f40','#784331','#512e28'];
export const hairColors=['#211b23','#513127','#93432d','#d8a45e','#554771','#9b9898','#e0dfdb','#585458'];
export const outfitColors=['#e8a328','#147775','#37579e','#bd4a43','#815398','#548043','#f2ebd9','#242f45','#772b40','#ef87a8','#9bcdf0','#483833','#81804a','#191b24','#cdd1d6','#fffdf6'];
export const bottomColors=['#283349','#506e94','#c3a277','#ebe4d2','#90404c','#375449','#765673','#282633','#96b6d4','#fffdf6','#171922','#a6a8af'];
export const tops=['summer','spring','fall','winter'];
export const garments=[...tops,'polo','cardigan','bomber','striped','shirt','trench','sweater','denim','jersey','blazer','fleece','gown','tank','vandytee','vandyhood','batik','cabana','vandyjersey','blouse','vest'];
export const bottoms=['pants','shorts','skirt','cargo','joggers','wide','boardshorts','skort'];
export const hairCount=30;
const validIndex=(i,list)=>Number.isInteger(i)&&i>=0&&i<list.length;
export function outfitFor(look,season){
 const key=tops.includes(season)?season:'fall';
 const e=look?.wardrobe?.[key];
 return {
  top:garments.includes(e?.top)?e.top:key,
  bottom:bottoms.includes(e?.bottom)?e.bottom:key==='summer'?'shorts':'pants',
  color:validIndex(e?.color,outfitColors)?e.color:validIndex(look?.outfit,outfitColors)?look.outfit:0,
  bottomColor:validIndex(e?.bottomColor,bottomColors)?e.bottomColor:key==='summer'?2:0
 }
}
// Store footwear and bag choices independently. A change of shirt must
// never swap a player's shoes or turn a hidden pack back on.
export function gearFor(look,season){
 const e=look?.gear?.[tops.includes(season)?season:'fall'];
 return {
  shoe:validIndex(e?.shoe,shoes)?e.shoe:validIndex(look?.shoe,shoes)?look.shoe:0,
  pack:validIndex(e?.pack,packs)?e.pack:validIndex(look?.pack,packs)?look.pack:0,
  bag:typeof e?.bag==='boolean'?e.bag:look?.bag!==false
 };
}
export function resolveWear(look,climate={}){
 const season=climate?.season||'fall';
 const {top,bottom,color,bottomColor}=outfitFor(look,season);
 return {...gearFor(look,season),top:climate?.weather==='rain'?'rain':top,bottom,color:outfitColors[color],bottomColor:bottomColors[bottomColor],winter:season==='winter'}
}
// Only the avatar editor and its local game pass read this choice. Keep the
// key stable when changing language or reopening an older avatar save.
export const majors=Object.freeze({
 ...programLabels,
 undecided:['Undecided','Belum memilih','Por decidir'],
 ideate:['IDeaTE · M.Ed.','IDeaTE · M.Ed.','IDeaTE · M.Ed.'],
 elementary:['Elementary Education','Pendidikan Dasar','Educación Primaria'],
 special:['Special Education','Pendidikan Khusus','Educación Especial'],
 hod:['Human and Organizational Development','Pengembangan Manusia dan Organisasi','Desarrollo Humano y Organizacional'],
 psychology:['Psychology','Psikologi','Psicología'],
 cognitive:['Cognitive Studies','Studi Kognitif','Estudios Cognitivos'],
 cs:['Computer Science','Ilmu Komputer','Informática'],
 biomedical:['Biomedical Engineering','Teknik Biomedis','Ingeniería Biomédica'],
 civil:['Civil Engineering','Teknik Sipil','Ingeniería Civil'],
 electrical:['Electrical Engineering','Teknik Elektro','Ingeniería Eléctrica'],
 mechanical:['Mechanical Engineering','Teknik Mesin','Ingeniería Mecánica'],
 math:['Mathematics','Matematika','Matemáticas'],
 chemistry:['Chemistry','Kimia','Química'],
 biology:['Biological Sciences','Ilmu Biologi','Ciencias Biológicas'],
 neuroscience:['Neuroscience','Ilmu Saraf','Neurociencia'],
 medicine:['Medicine','Kedokteran','Medicina'],
 nursing:['Nursing','Keperawatan','Enfermería'],
 political:['Political Science','Ilmu Politik','Ciencias Políticas'],
 history:['History','Sejarah','Historia'],
 economics:['Economics','Ekonomi','Economía'],
 management:['Management','Manajemen','Administración'],
 english:['English','Bahasa Inggris','Inglés'],
 music:['Musical Arts','Seni Musik','Artes Musicales'],
 law:['Law','Hukum','Derecho'],
 divinity:['Divinity','Teologi','Teología']
});
// An older profile was local-only. A visitor explicitly chooses which
// one-word nickname to display. Never publish a card name on migration.
export function displayName(input){
 const v=typeof input==='string'?input.normalize('NFC').trim():'';
 return [...v].length<=20&&/^\p{L}[\p{L}\p{M}]*(?:-\p{L}[\p{L}\p{M}]*)*$/u.test(v)?v:''
}
export const defaultLook=Object.freeze({name:'',publicName:'',major:'undecided',gender:'male',skin:2,hair:0,hairColor:0,outfit:0,glasses:false,bag:true,shades:false,hoops:false,faceShape:0,beard:0,capColor:12,shoe:0,pack:0,eyes:0,frame:0,iris:0,smile:0});
export function normalizeLook(raw){
  const o={...defaultLook,wardrobe:{},gear:{}};
  if(!raw||typeof raw!=='object')return o;
  if(typeof raw.major==='string'&&Object.hasOwn(majors,raw.major))o.major=raw.major;
  if(typeof raw.name==='string')o.name=[...raw.name.replace(/[<>&"'\x00-\x1F\x7F\u202A-\u202E\u2066-\u2069]/gu,'').trim()].slice(0,20).join('');
  o.publicName=displayName(raw.publicName);
  for(const [k,len] of [['shoe',shoes.length],['pack',packs.length],['eyes',3],['frame',3],['iris',5],['smile',3],['skin',skinColors.length],['hair',hairCount],['faceShape',4],['beard',3],['capColor',outfitColors.length],['hairColor',hairColors.length],['outfit',outfitColors.length]]){
    if(Number.isInteger(raw[k])&&raw[k]>=0&&raw[k]<len)o[k]=raw[k];
  }
  for(const k of ['glasses','bag','shades','hoops'])if(typeof raw[k]==='boolean')o[k]=raw[k];
  if(o.hair===4&&!validIndex(raw.capColor,outfitColors))o.capColor=o.outfit;
  if(o.shades)o.glasses=false;
  // Retain the previous style on older devices. Once chosen, the avatar
  // type is independent of hair, colors and accessories.
  o.gender=raw.gender==='female'||raw.gender==='male'?raw.gender:
    o.hair===1||o.hair===3?'female':'male';
  // Every season has its own independent draft. Empty records retain
  // the original automatic outfits and the player's legacy shirt color.
  for(const k of tops)if(raw.wardrobe?.[k]&&typeof raw.wardrobe[k]==='object'&&!Array.isArray(raw.wardrobe[k]))o.wardrobe[k]=outfitFor(raw,k);
  for(const k of tops)if(raw.gear?.[k]&&typeof raw.gear[k]==='object'&&!Array.isArray(raw.gear[k]))o.gear[k]=gearFor(raw,k);
  return o;
}
// Distinct, repeatable looks for classmates. Character 1 is Maya.
const friends=[
  [1,1,1,1,0,1],[4,2,0,4,1,1],[2,3,0,3,0,0],[0,0,2,2,1,1],[3,4,1,0,0,1],
  [4,2,1,5,0,0],[0,3,3,1,0,1],[2,0,0,3,0,1],[1,4,0,4,1,0],[5,1,0,0,0,1],
  [4,3,4,2,1,1],[0,4,3,5,0,1],[1,3,2,3,0,1],[3,0,0,0,0,0],[5,2,0,1,1,1],
  [3,1,0,5,0,0],[1,0,1,2,1,1],[2,4,1,3,0,1],[3,2,1,2,0,0],[1,1,2,0,0,1],
  [0,0,3,4,0,1],[4,1,0,3,0,0],[2,3,1,5,1,1],[3,0,0,1,1,1],[1,4,4,2,0,0],[5,2,0,4,0,1],
  [1,2,1,1,1,1],[3,3,0,3,0,1],[5,1,1,6,0,1],[2,4,3,7,1,1],[0,3,1,5,0,1],[4,2,0,6,0,0],[3,0,7,1,1,0],[1,1,4,7,0,1]
];
const women=new Set([1,3,5,7,10,11,13,15,17,19,22,23,25,27,28,29,31,34]);
export function classmateLook(variant=1){
  const index=Math.abs((variant|0)-1)%friends.length;
  const [skin,hair,hairColor,outfit,glasses,bag]=friends[index];
  const female=women.has(index+1);
  const wardrobe={};
  for(const season of tops){
   const bottom=female&&index%4===2?'skirt':season==='summer'&&index%4!==0?'shorts':season==='spring'&&index%5===1?'shorts':'pants';
   const top=season==='fall'&&index%3===0?'spring':season==='spring'&&index%3===1?'summer':season;
   wardrobe[season]={top,bottom,color:outfit,bottomColor:[0,1,7,2,5,6,3,4,7,1,0][index%11]}
  }
  // Face geometry and iris variation remain stable across every encounter.
  const features={faceShape:[2,1,3,0,1,2,0][index%7],eyes:[1,0,2,2,0][index%5],iris:[2,0,3,1,0,4,0][index%7],frame:index%3,smile:(index*5)%3,capColor:outfit};
  return {...features,name:'',gender:female?'female':'male',skin,hair,hairColor,outfit,glasses:!!glasses,bag:!!bag,shoe:index%6,pack:[0,1,2,6][index%4],wardrobe};
}

// Tour relatives are local character presets. The player’s name, college,
// profession and online identity never become part of a relative’s profile.
const familyStyles={
 // gender, age, scale, hair style, hair color, outfit, glasses, backpack, trousers
 father:     ['male',  'parent',1.025,0,7,2,true, false,2],
 mother:     ['female','parent', .975,1,1,1,false,false,7],
 brother:    ['male',  'young',  .88, 4,0,0,false,true, 1],
 sister:     ['female','young',  .86, 3,1,3,false,true, 0],
 grandfather:['male',  'senior', .96, 0,5,5,true, false,2],
 grandmother:['female','senior', .92, 1,6,4,true, false,7],
 husband:    ['male',  'adult', 1.015,2,0,7,false,false,1],
 wife:       ['female','adult',  .99, 3,0,6,true, false,5]
};
export const familyRoles=Object.freeze(Object.keys(familyStyles));
export function familyLook(role,avatar){
 if(typeof role!=='string'||!Object.hasOwn(familyStyles,role))return null;
 const [gender,age,scale,hair,hairColor,outfit,glasses,bag,bottomColor]=familyStyles[role];
 const skin=validIndex(avatar?.skin,skinColors)?avatar.skin:defaultLook.skin;
 const wardrobe={};
 for(const season of tops){
  const summer=season==='summer',warm=summer||season==='spring';
  const bottom=(role==='sister'&&warm||role==='wife'&&summer)?'skirt':
    summer&&age==='young'?'shorts':'pants';
  wardrobe[season]={top:season,bottom,color:outfit,bottomColor}
 }
 return {role,age,scale,gender,hair,hairColor,outfit,glasses,bag,wardrobe,skin,name:'',publicName:''}
}
