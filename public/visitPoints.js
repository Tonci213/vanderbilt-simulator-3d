import {communityStops} from './communityStops.js';
// Additional viewpoints are public exteriors, separate from the 34 buildings
// with interiors and from the 25 official YouVisit stops. nearIndex is the
// 1-based YouVisit stop shown to the visitor, never a made-up panorama ID.
import {places} from './geography.js';
import {schoolVisits,nearbySchool} from './peabodyVisits.js';
import {lawnOutline,pitches,track} from './grounds21.js';
const recreation='https://www.vanderbilt.edu/ohare/wp-content/uploads/sites/141/hfac_CampusRec.pdf#page=2';
const athletics='https://vucommodores.com/camp-maps';
const admissions='https://admissions.vanderbilt.edu/self-guided-tour/';
function exterior(id,name,address,spawn,front,center,short,more,url,url2){
 const lawn=id==='lawn',yaw=Math.atan2(front[0]-spawn[0],spawn[1]-front[1]);
 const [x,z]=center;
 return {id,name,names:[name,name,name],x,z,spawn,front,door:spawn,yaw,pitch:lawn?.09:-.035,
  zone:lawn?0:3,info:short,record:{name,address,short,more,url,url2},outside:true,nearIndex:lawn?3:15,
  google:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((id==='fields'?'Vanderbilt Recreation Fields, Blakemore Avenue':name+', Vanderbilt University')+', Nashville, TN'),
  w:3,d:3,h:.3,a:Math.PI-yaw,back:Math.hypot(front[0]-spawn[0],front[1]-spawn[1])}
}
const [pitch,f1,f2]=pitches;
const extra=[
 ...schoolVisits,
 exterior('soccer','Vanderbilt Soccer/Lacrosse Complex',"Children’s Way · Rec Center",[-378,382],[-384,331],[pitch.x,pitch.z],[
  'Stand with the Rec Center behind you. Across the grass, the two goals mark the home field for Vanderbilt soccer and lacrosse.',
  'Coba berdiri membelakangi Rec Center. Di depanmu ada dua gawang di ujung lapangan tempat tim sepak bola dan lacrosse Vanderbilt bertanding.',
  'Ponte de espaldas al centro deportivo. Frente a ti, las porterías delimitan el campo donde juegan los equipos de fútbol y lacrosse de Vanderbilt.'
 ],[
  'Look for the tennis courts to the east. The football practice field is to the west, beyond the sideline. The path on that side leads toward the outdoor track.',
  'Di sebelah timur ada lapangan tenis. Di barat, di balik garis tepi lapangan, ada tempat latihan sepak bola Amerika. Ikuti jalan setapak di sisi itu untuk menuju lintasan atletik.',
  'Al este están las pistas de tenis. Al oeste, al otro lado de la banda, está el campo de entrenamiento de fútbol americano. El sendero de ese lado conduce a la pista de atletismo.'
 ],'https://vucommodores.com/facilities-vanderbilt-soccer-lacrosse-complex',athletics),
 exterior('track','Vanderbilt Outdoor Track Complex','Natchez Trace · Children’s Way',[-477,377],[-536,445],[track.x,track.z],[
  'The red oval is just west of the Rec Center, along Natchez Trace. Follow the curve with your eyes and you can see where the sprint straight continues past the bend.',
  'Lintasan merah berbentuk oval ini ada di sebelah barat Rec Center, di sisi Natchez Trace. Coba ikuti lengkungannya dengan mata. Jalur lurus untuk lari cepat masih berlanjut melewati tikungan.',
  'El óvalo rojo está al oeste del centro deportivo, junto a Natchez Trace. Fíjate en cómo la recta para las pruebas de velocidad se prolonga más allá de la curva.'
 ],[
  'Inside the oval, find the narrow runways and landing areas for field events. To continue the walk, head south to Children’s Way and look across the street for the two recreation fields.',
  'Di tengah lintasan, perhatikan jalur awalan dan area pendaratan untuk nomor lompat. Lanjutkan ke selatan menuju Children’s Way. Dua lapangan rekreasi terlihat di seberang jalan.',
  'En el interior se distinguen las zonas de carrera y de caída para las pruebas de salto. Sigue hacia el sur hasta Children’s Way para ver los dos campos recreativos al otro lado de la calle.'
 ],'https://vucommodores.com/facilities-vanderbilt-track',recreation),
 exterior('fields','Recreation Fields 1 & 2','Children’s Way · Blakemore Avenue',[-451,579],[-390,618],[(f1.x+f2.x)/2,(f1.z+f2.z)/2],[
  'Here is an easy way to tell the two recreation fields apart. Field 1 is closest to 25th Avenue South. Field 2 is on the Natchez Trace side.',
  'Begini cara mudah membedakan kedua lapangan ini. Lapangan 1 paling dekat dengan 25th Avenue South, sedangkan Lapangan 2 berada di sisi Natchez Trace.',
  'Hay una forma sencilla de distinguir los campos. El campo 1 queda más cerca de 25th Avenue South. El campo 2 está del lado de Natchez Trace.'
 ],[
  'Both sit between Children’s Way and Blakemore Avenue. Turn back toward the Rec Center to see how close the playing fields are to the indoor facilities. The goal positions here illustrate a soccer setup.',
  'Keduanya terletak di antara Children’s Way dan Blakemore Avenue. Berbaliklah ke arah Rec Center untuk melihat jaraknya ke fasilitas olahraga dalam ruangan. Di tur ini, posisi gawang menggambarkan penataan untuk sepak bola.',
  'Ambos están entre Children’s Way y Blakemore Avenue. Gírate hacia el centro deportivo para ver lo cerca que están de las instalaciones cubiertas. En esta visita las porterías ilustran un montaje de fútbol.'
 ],recreation,admissions),
 exterior('lawn','Alumni Lawn','Main Campus · Alumni Hall',[19,-280],[4,-370],[9,-332],[
  'Follow the paths around this open green. On ordinary afternoons, it is a good place for a game of frisbee or a break in a hammock between classes.',
  'Coba ikuti jalan setapak yang mengelilingi halaman luas ini. Pada sore yang cerah, mahasiswa bisa bermain frisbee atau beristirahat di hammock sambil menunggu kelas berikutnya.',
  'Sigue los senderos que rodean el césped. En una tarde soleada es un buen lugar para lanzar un frisbi o descansar en una hamaca entre clases.'
 ],[
  'Now imagine the lawn filled with music. Vanderbilt holds its Rites of Spring festival here, and new students get to know this spot during Founders Walk. Look toward the northeast corner for Alumni Hall.',
  'Sekarang bayangkan halaman ini dipenuhi suara musik. Di sinilah Vanderbilt menggelar festival Rites of Spring. Mahasiswa baru juga mengenal tempat ini saat Founders Walk. Di sudut timur laut, kamu bisa melihat Alumni Hall.',
  'Imagina ahora el césped lleno de música. Aquí se celebra el festival Rites of Spring y los estudiantes nuevos conocen este lugar durante Founders Walk. Busca Alumni Hall en la esquina noreste.'
 ],admissions,'https://www.vanderbilt.edu/student-affairs/student-centers/alumni-hall/')
];
extra.push(...communityStops);
for(const [i,p] of extra.entries()){
 p.i=places.length+i;
 p.nearIndex??=10;
}
export const visitPoints=[...places,...extra];
const byId=Object.fromEntries(extra.map(p=>[p.id,p]));
const outdoors=extra.slice(schoolVisits.length);
function within(x,z,field,halfWidth,halfDepth){
 const dx=x-field.x,dz=z-field.z,c=Math.cos(field.a),s=Math.sin(field.a);
 return Math.abs(dx*c-dz*s)<halfWidth&&Math.abs(dx*s+dz*c)<halfDepth
}
function onLawn(x,z){
 if(x< -40||x>54||z< -395||z> -265)return false;
 let inside=false;
 for(let i=0,j=lawnOutline.length-1;i<lawnOutline.length;j=i++){
  const [a,b]=lawnOutline[j],[u,v]=lawnOutline[i];
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
 }
 return inside
}
export function nearbyPoint(x,z){
 for(const p of communityStops)if(Math.hypot(x-p.x,z-p.z)<8||Math.hypot(x-p.spawn[0],z-p.spawn[1])<11)return p;
 if(x>300)return nearbySchool(x,z);
 if(onLawn(x,z))return byId.lawn;
 if(x< -245&&x> -640&&z>220&&z<690){
  if(within(x,z,pitch,pitch.width/2+3,pitch.length/2+6))return byId.soccer;
  if(within(x,z,track,45,90))return byId.track;
  // Include the strip between Fields 1 and 2 as well as both pitches.
  const mid=byId.fields;
  if(within(x,z,{x:mid.x,z:mid.z,a:f1.a},f1.width/2+5,Math.hypot(f1.x-f2.x,f1.z-f2.z)/2+f1.length/2+5))return mid;
 }
 for(const p of outdoors)if(Math.hypot(x-p.spawn[0],z-p.spawn[1])<7.4)return p;
 return null
}
