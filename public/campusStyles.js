import {normalizeLook,tops} from './looks.js';

// The number in each style is an index into this season's rack, never a save ID.
// Copy the pieces into a player's save so future collections can change freely.
const set=(name,top,color,bottom,bottomColor)=>({name:name.split('|'),pieces:{top,color,bottom,bottomColor}});
export const collections={
 summer:[
  set('Iced coffee|Es kopi|Café helado','summer',15,'shorts',3),
  set('Greenway|Jalur hijau|Vía verde','summer',9,'shorts',10),
  set('Picnic|Piknik|Pícnic','striped',6,'shorts',1),
  set('Lake day|Tepi danau|En el lago','shirt',10,'wide',9),
  set('Game day|Hari tanding|Partido','jersey',7,'shorts',0),
  set('Berry|Merah beri|Frambuesa','summer',3,'shorts',9),
  set('Seersucker|Garis biru|Rayas azules','striped',2,'skirt',3),
  set('Boardwalk|Tepi sungai|Paseo','polo',8,'pants',8),
  set('Trail|Lintas alam|Sendero','summer',14,'cargo',5),
  set('Courtyard|Teras|Patio','shirt',15,'pants',10)
 ],
 spring:[
  set('First bloom|Bunga mekar|En flor','cardigan',3,'pants',8),
  set('Lilac|Lila|Lila','sweater',4,'skirt',3),
  set('Blue skies|Langit cerah|Cielo azul','denim',10,'wide',9),
  set('Lake walk|Jalan santai|Paseo','spring',14,'joggers',10),
  set('Recess|Istirahat|Recreo','denim',2,'pants',2),
  set('Clover|Semanggi|Trébol','cardigan',6,'wide',3),
  set('Studio|Studio|Estudio','striped',1,'wide',0),
  set('Graduation|Wisuda|Graduación','gown',4,'pants',10),
  set('Spring break|Liburan|Vacaciones','polo',3,'pants',1),
  set('On the lawn|Di taman|Jardín','shirt',15,'cargo',7)
 ],
 fall:[
  set('Homecoming|Reuni|Encuentro','fall',7,'pants',1),
  set('First flight|Penerbangan|Vuelo','bomber',13,'pants',10),
  set('Maple|Mapel|Arce','cardigan',8,'pants',2),
  set('Study hall|Ruang belajar|Estudio','blazer',11,'wide',3),
  set('Concert|Konser|Concierto','denim',2,'skirt',7),
  set('Cider|Sari apel|Manzana','sweater',8,'pants',2),
  set('City walk|Jalan sore|Paseo urbano','trench',12,'pants',10),
  set('Night jog|Lari malam|Carrera','fleece',13,'joggers',10),
  set('Coffee run|Kedai kopi|Cafetería','spring',0,'cargo',5),
  set('Autumn gold|Daun emas|Oro otoñal','fall',8,'wide',0)
 ],
 winter:[
  set('First snow|Salju pertama|Nieve','winter',6,'joggers',2),
  set('Midnight|Tengah malam|Medianoche','winter',13,'pants',8),
  set('Evergreen|Cemara|Abeto','trench',12,'wide',10),
  set('Espresso|Espreso|Café solo','trench',11,'pants',11),
  set('Frost|Embun es|Escarcha','winter',10,'cargo',0),
  set('Fireplace|Perapian|Chimenea','fleece',8,'joggers',7),
  set('Mulberry|Murbei|Mora','winter',8,'wide',3),
  set('Winter sky|Langit dingin|Cielo frío','fleece',7,'pants',2),
  set('Blush|Merah muda|Rosa','winter',9,'pants',1),
  set('Pine trail|Hutan pinus|Pinar','fleece',5,'cargo',2)
 ]
};

// Each recipe specifies a local, anonymous avatar, including hair and accessories.
// No nickname, user ID, photo or linked card is part of a style.
function style(title,gender,skin,hair,hairColor,faceShape,features,summer,spring,fall,winter){
 const indexes={summer,spring,fall,winter};
 const wardrobe=Object.fromEntries(tops.map(k=>[k,{...collections[k][indexes[k]].pieces}]));
 const look=normalizeLook({gender,skin,hair,hairColor,faceShape,bag:false,...features,wardrobe});
 const {name,publicName,major,...appearance}=look;
 return {titles:title.split('|'),appearance};
}
const M='male',F='female';
export const campusStyles=[
 style('Nashville',M,3,6,0,1,{beard:1},0,4,8,0),
 style('Burgundy|Marun|Granate',M,1,13,0,1,{glasses:true},7,9,0,5),
 style('Cinnamon|Kayu manis|Canela',F,0,16,0,2,{glasses:true},6,0,2,6),
 style('Jet black|Hitam pekat|Azabache',M,1,7,0,3,{glasses:true,bag:true},4,3,1,7),
 style('Ivory|Gading|Marfil',M,3,5,1,1,{beard:1},1,6,5,0),
 style('Espresso|Espreso|Café',M,2,7,0,3,{shades:true,beard:2},0,9,3,3),
 style('Olive|Zaitun|Oliva',F,1,16,0,0,{hoops:true},3,5,6,2),
 style('Violet|Violet|Violeta',F,4,11,0,2,{shades:true,hoops:true},5,7,4,1),
 style('Lakeside|Danau|Lago',F,0,9,0,1,{},2,5,8,4),
 style('Cloud|Awan|Nube',F,1,15,0,0,{bag:true},4,3,7,7),
 style('Slate|Batu|Pizarra',M,2,0,0,0,{glasses:true,beard:2},8,4,7,3),
 style('Vanilla|Vanila|Vainilla',F,1,1,0,1,{hoops:true},2,6,4,6),
 style('Cherry|Ceri|Cereza',F,1,4,7,0,{glasses:true,capColor:6},5,8,5,5),
 style('Sunset|Senja|Ocaso',F,1,9,1,0,{shades:true},5,2,9,6),
 style('Rose|Mawar|Rosa',F,1,8,1,1,{},7,8,2,8),
 style('Ruby|Delima|Rubí',F,2,16,0,3,{hoops:true},5,0,3,2),
 style('Breeze|Semilir|Brisa',M,1,13,0,2,{},9,9,1,4),
 style('Ash|Abu|Ceniza',M,3,10,0,2,{beard:1},8,6,0,9),
 style('Sky|Langit|Cielo',F,0,16,1,0,{bag:true},3,2,6,4),
 style('Scarlet|Merah|Escarlata',M,2,14,0,3,{glasses:true},5,8,0,9),
 style('Pastel',F,0,15,0,2,{glasses:true,hoops:true},6,1,4,8),
 style('Peony|Peoni|Peonía',F,1,12,0,1,{},1,1,2,8),
 style('Onyx|Oniks|Ónix',F,4,11,0,1,{hoops:true,bag:true},3,7,9,1),
 style('Cocoa|Kakao|Cacao',M,2,7,0,0,{glasses:true,beard:2},7,3,3,3)
];

export function tryStyle(draft,index,includeOutfits){
 const style=campusStyles[index];
 if(!style)return;
 const {wardrobe,outfit,...features}=style.appearance;
 Object.assign(draft,features);
 if(includeOutfits)Object.assign(draft,{wardrobe:normalizeLook({wardrobe}).wardrobe,outfit});
}
