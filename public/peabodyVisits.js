// School viewpoints use the surveyed public sidewalks for FIS 161 and 531.
// Neither site is an additional residence, game room or automatic card reader.
import {bridgeXY,bridgeUV} from './bridge.js';
function stop(id,name,address,offset,face,radius,short,more,url,url2){
 const spawn=bridgeXY(...offset),front=bridgeXY(...face);
 const [x,z]=front;
 const yaw=Math.atan2(x-spawn[0],spawn[1]-z);
 const google='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+', '+address+', Nashville, TN');
 return {id,name,names:[name,name,name],x,z,spawn,front,door:spawn,yaw,pitch:id==='sgs'?.31:.25,zone:1,radius,info:short,google,
  record:{name,address,short,more,url,url2},outside:true,
  // Extents of the featured face only. The collision volumes come from campusData.
  w:id==='sgs'?16:21,d:1,a:Math.PI-yaw,h:16,back:radius}
}
export const schoolVisits=[
 stop('sgs','Susan Gray School','One Magnolia Circle · 110 Magnolia Circle',[65.64,67.23],[59.54,65.88],16,[
  'Susan Gray School shares One Magnolia Circle with the Vanderbilt Kennedy Center and the Department of Special Education. Children with and without disabilities learn and play together here.',
  'Di Susan Gray School, anak-anak dengan dan tanpa disabilitas belajar dan bermain bersama. Sekolah ini berbagi gedung One Magnolia Circle dengan Vanderbilt Kennedy Center dan Departemen Pendidikan Khusus.',
  'En Susan Gray School, niños con y sin discapacidad aprenden y juegan juntos. Comparte One Magnolia Circle con el Vanderbilt Kennedy Center y el Departamento de Educación Especial.'
 ],[
  'Peabody educators study early intervention in these inclusive classrooms. From the bridge, turn right at the end of the path and follow Magnolia Circle to the red brick building. Finan Family Playground includes accessible swings, a fort and raised garden beds. Find the playground on the campus map.',
  'Para pendidik di Peabody mempelajari intervensi dini di kelas inklusif ini. Dari jembatan, belok kanan di ujung jalur dan ikuti Magnolia Circle menuju gedung bata merah. Di Finan Family Playground ada ayunan aksesibel, benteng bermain, dan bak kebun. Cari taman bermain ini di peta kampus.',
  'Los educadores de Peabody estudian la intervención temprana en estas aulas inclusivas. Desde el puente, gira a la derecha al final del sendero y sigue Magnolia Circle hasta el edificio de ladrillo rojo. El Finan Family Playground tiene columpios accesibles, un fuerte y jardineras. Puedes localizarlo en el mapa.'
 ],'https://peabody.vanderbilt.edu/susan-gray-school/about/','https://news.vanderbilt.edu/2012/01/23/one-magnolia-circle-2/'),
 stop('usn','University School of Nashville','2000 Edgehill Avenue',[122.52,-18.96],[122.57,-40.12],28,[
  'Across Edgehill Avenue from Magnolia Lawn, the columns mark the historic entrance to University School of Nashville. This independent K–12 school succeeded Peabody Demonstration School in 1975.',
  'Di seberang Magnolia Lawn, deretan pilar putih menandai pintu bersejarah University School of Nashville. Sekolah independen untuk jenjang TK hingga kelas 12 ini meneruskan Peabody Demonstration School sejak 1975.',
  'Frente a Magnolia Lawn, las columnas marcan la entrada histórica de University School of Nashville. Este centro independiente, desde infantil hasta el último curso de secundaria, sucedió a Peabody Demonstration School en 1975.'
 ],[
  'The gym stands at the western end, near the pedestrian bridge. Follow Edgehill east to see the portico. Today, visitors approach the main entrance from 19th Avenue South. This is an exterior stop.',
  'Gedung olahraga ada di sisi barat, dekat jembatan pejalan kaki. Susuri Edgehill ke timur untuk melihat serambi berpilar. Kini akses utama pengunjung melalui 19th Avenue South. Tur ini hanya menampilkan bagian luar sekolah.',
  'El gimnasio está al oeste, cerca del puente peatonal. Sigue Edgehill hacia el este para ver el pórtico. Actualmente, los visitantes llegan a la entrada principal por 19th Avenue South. Esta es una parada exterior.'
 ],'https://www.usn.org/about','https://www.usn.org/about/directions-parking-weather')
];
export function nearbySchool(x,z){
 const [u,v]=bridgeUV(x,z);
 if(u>14&&u<188&&v< -7.5&&v> -48)return schoolVisits[1];
 // Leave the central approach free for One Magnolia Circle's own spatial guide.
 if((v>37&&v<=57&&u>23&&u<68)||(v>57&&v<76&&u>57&&u<73))return schoolVisits[0];
 return null
}
