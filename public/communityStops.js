import {communityFront} from './communityFronts.js';
// Walking destinations placed against the Campus Viewer footprints in campusData.
// Spawn points are public approaches in the game, never medical intake locations.
export const communityPhotos={
 "zerfoss": [
  "https://www.vumc.org/student-health/sites/vumc.org.student-health/files/public_files/Zerfoss-web.jpg",
  "https://www.vumc.org/student-health/information-new-students",
  "Zerfoss Student Health Center"
 ],
 "bcm": [
  "https://images.squarespace-cdn.com/content/v1/52cdcf41e4b061389f8386d0/1709059624217-MNK5FTBHP5WQNIY2M1GH/VU%2BBCM%2B-%2BAcademic%2BArchitecture%2B-%2BCommunity%2B-%2BNashville%2B-%2BExterior.jpg",
  "https://www.architectworkshop.net/vanderbilt-bcm",
  "Baptist Collegiate Ministry · Vanderbilt Place"
 ],
 "schulman": [
  "https://static.wixstatic.com/media/1e2e4a_49cf4c4ee7f94eecb1e1a66e48560da2~mv2.jpg/v1/fill/w_980%2Ch_654%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/1e2e4a_49cf4c4ee7f94eecb1e1a66e48560da2~mv2.jpg",
  "https://vuhillel.com/",
  "Vanderbilt Hillel · Schulman Center"
 ],
 "clinic": [
  "https://medsites.vumc.org/sites/default/files/2023-10/20200514EOS0903_square.jpg?fid=5184",
  "https://medsites.vumc.org/vanderbilt-psoriatic-arthritis-spondyloarthritis-center/home",
  "The Vanderbilt Clinic · Medical Center Drive"
 ]
};
const entries=[
 ['zerfoss','Zerfoss Student Health Center','1210 Stevenson Center Lane','23B',[177.9,48.95],[181,69],17,'klinik mahasiswa kesehatan sakit student health doctor médico','https://www.vumc.org/student-health/about-center','https://collections.library.vanderbilt.edu/repositories/4/resources/667'],
 ['bcm','Baptist Collegiate Ministry (BCM)','2406 Vanderbilt Place','89',[-152.3,-117.7],[-159,-137],23,'bcm baptist ministry gereja','https://vandybloggers.vanderbilt.edu/blog/2017/07/15/cc-baptist-collegiate-ministry-bcm/','https://baptistandreflector.org/anchored-down/'],
 ['schulman','Ben Schulman Center for Jewish Life','2421 Vanderbilt Place','254',[-223.1,-47.8],[-214,-26],23,'jewish grins hillel kosher yahudi','https://news.vanderbilt.edu/2002/10/02/schulman-center-for-jewish-life-at-vanderbilt-celebrates-opening-60185/','https://www.vanderbilt.edu/student-affairs/holy-days/'],
 ['clinic','The Vanderbilt Clinic','1301 Medical Center Drive','130',[215.4,417.3],[178,422],10,'medical clinical center VUMC klinik rumah sakit hospital','https://www.vanderbilthealth.com/locations/vanderbilt-clinic','https://news.vumc.org/2026/12/03/redesigned-updated-clinical-laboratory-opens-at-the-vanderbilt-clinic/']
];
export const communityScript={
 "zerfoss": "Students called him Doctor Tom. From nineteen twenty-six to nineteen sixty-seven, Thomas Zerfoss directed student health at Vanderbilt. Today, the clinic that bears his name is next to Stevenson Center. Students come here for primary care, sports medicine, and routine lab tests. Look across the street for the separate Center for Student Wellbeing.",
 "bcm": "The glass entrance gives you a hint about the story of this building. The Baptist Collegiate Ministry building dates to nineteen sixty-three. A renovation in twenty twenty-two opened up the interior and improved access. Inside, students gather for worship, study the Bible, and meet in small groups between classes.",
 "schulman": "Ever come to a campus building just for lunch? At the Ben Schulman Center for Jewish Life, you can find a kosher vegetarian café called Grins. When the center opened in two thousand two, hospitality was at the heart of its design. Vanderbilt Hillel brings students together here for study, prayer, and Shabbat celebrations.",
 "clinic": "Follow Medical Center Drive to the covered entrance of The Vanderbilt Clinic. When it opened in nineteen eighty-eight, it brought outpatient care into a new building on the medical campus. A single visit might involve a neurology appointment and laboratory tests. The student clinic is a different building, back on Stevenson Center Lane."
};
export const communityTranslations={
 zerfoss:['Mahasiswa memanggilnya Dokter Tom. Dari 1926 sampai 1967, Thomas Zerfoss memimpin layanan kesehatan mahasiswa Vanderbilt. Kini, klinik yang menyandang namanya berada di sebelah Stevenson Center. Mahasiswa datang untuk layanan kesehatan primer, kedokteran olahraga, dan pemeriksaan laboratorium rutin. Di seberang jalan ada gedung lain, Center for Student Wellbeing.','Sus estudiantes lo llamaban doctor Tom. De 1926 a 1967, Thomas Zerfoss dirigió el servicio de salud estudiantil de Vanderbilt. Hoy la clínica que lleva su nombre está junto a Stevenson Center. Aquí se ofrecen atención primaria, medicina deportiva y análisis de rutina. Al otro lado de la calle verás otro edificio, el Center for Student Wellbeing.'],
 bcm:['Pintu kaca itu menyimpan petunjuk tentang sejarah gedung ini. Gedung Baptist Collegiate Ministry berdiri sejak 1963. Renovasi pada 2022 membuat ruang di dalam lebih terbuka dan lebih mudah diakses. Di sela kuliah, mahasiswa berkumpul untuk beribadah, mendalami Alkitab, dan bertemu dalam kelompok kecil.','La entrada de cristal da una pista sobre la historia del edificio de Baptist Collegiate Ministry, construido en 1963. La renovación de 2022 abrió el espacio interior y mejoró la accesibilidad. Entre clases, los estudiantes se reúnen para celebrar el culto, estudiar la Biblia y conversar en grupos pequeños.'],
 schulman:['Pernah masuk ke sebuah gedung kampus hanya untuk makan siang? Di Ben Schulman Center for Jewish Life ada Grins, kafe vegetarian kosher. Sejak pusat ini dibuka pada 2002, keramahan menjadi dasar rancangan bangunannya. Di sini, Vanderbilt Hillel mengajak mahasiswa belajar, berdoa, dan merayakan Sabat bersama.','¿Has entrado alguna vez en un edificio del campus solo para almorzar? En el Ben Schulman Center for Jewish Life hay una cafetería vegetariana kosher llamada Grins. La hospitalidad guio su diseño cuando abrió en 2002. Vanderbilt Hillel reúne aquí a estudiantes para estudiar, rezar y celebrar el Shabat.'],
 clinic:['Ikuti Medical Center Drive hingga pintu masuk beratap The Vanderbilt Clinic. Saat dibuka pada 1988, gedung baru ini menjadi tempat pelayanan rawat jalan di kawasan medis. Dalam satu kunjungan, pasien bisa berkonsultasi dengan dokter saraf dan menjalani tes laboratorium. Klinik mahasiswa berada di gedung lain, di Stevenson Center Lane.','Sigue Medical Center Drive hasta la entrada cubierta de The Vanderbilt Clinic. Cuando abrió en 1988, este nuevo edificio del campus médico acogió servicios ambulatorios. Una visita puede incluir una consulta de neurología y análisis de laboratorio. La clínica estudiantil está en otro edificio, en Stevenson Center Lane.']
};
const extra={
 zerfoss:['Before directing the service, Zerfoss played football and basketball at Vanderbilt and earned his medical degree here in 1922. Imagine how differently he knew this campus as an athlete, a medical student and a doctor.','Sebelum memimpin klinik, Zerfoss pernah membela Vanderbilt dalam tim sepak bola Amerika dan basket. Ia juga meraih gelar dokter di sini pada 1922. Bayangkan bagaimana ia mengenal kampus yang sama sebagai atlet, mahasiswa kedokteran, lalu dokter.','Antes de dirigir el servicio, Zerfoss jugó al fútbol americano y al baloncesto en Vanderbilt. Se graduó aquí en medicina en 1922. Imagina este campus desde sus tres perspectivas, como deportista, estudiante de medicina y médico.'],
 bcm:['For decades the building kept its original layout. Look at the glass wall facing the street. Now a passerby can see a gathering before ever stepping inside. The ribbon cutting in July 2022 marked a return to sharing the space after the isolation of the pandemic.','Selama puluhan tahun, tata ruang awal gedung ini bertahan. Sekarang, dari balik dinding kaca yang menghadap jalan, orang yang lewat bisa melihat suasana pertemuan sebelum ikut masuk. Peresmian kembali pada Juli 2022 menjadi kesempatan untuk berkumpul setelah masa isolasi pandemi.','Durante décadas se conservó la distribución original. Hoy, desde la calle, el cristal deja ver una reunión antes de entrar. La reinauguración de julio de 2022 permitió volver a compartir el espacio tras el aislamiento de la pandemia.'],
 schulman:['The center honors Ben Schulman, a Vanderbilt graduate of 1939. At its opening, a block party welcomed students from across campus. Look for the café on the ground floor. It is one place where a lunch break and a community gathering can share the same address.','Nama gedung ini diambil dari Ben Schulman, alumnus Vanderbilt angkatan 1939. Saat peresmian, mahasiswa dari berbagai penjuru kampus diundang ke pesta lingkungan. Cari kafenya di lantai dasar. Di satu alamat ini, mahasiswa bisa singgah untuk makan siang ataupun datang untuk perayaan bersama.','El centro lleva el nombre de Ben Schulman, graduado en 1939. Una fiesta de barrio reunió a estudiantes de todo el campus durante la inauguración. La cafetería está en la planta baja. Una pausa para almorzar y una celebración comunitaria comparten la misma dirección.'],
 clinic:['Part of the work here happens out of patients’ sight. The original laboratory opened in February 1988. In 2026 the laboratory moved down the hall to Suite 4915. A sample collected during a visit can help the clinical team decide what to do next.','Sebagian kegiatan di sini tidak terlihat dari ruang tunggu. Laboratorium pertama dibuka pada Februari 1988. Pada 2026, laboratorium itu pindah ke ruang 4915 di koridor yang sama. Hasil pengujian sampel pasien membantu tim klinis menentukan langkah berikutnya.','Parte del trabajo ocurre lejos de la sala de espera. El laboratorio original abrió en febrero de 1988. En 2026 se trasladó por el mismo pasillo a la sala 4915. El análisis de una muestra del paciente puede orientar al equipo clínico sobre el siguiente paso.']
};
export const communityStops=entries.map(([id,name,address,num,spawn,center,nearIndex,terms,url,url2])=>{
 const [x,z]=center,facade=communityFront(id,num,name),front=[facade.x,facade.z];
 const yaw=Math.atan2(facade.x-spawn[0],spawn[1]-facade.z);
 const back=Math.hypot(facade.x-spawn[0],facade.z-spawn[1]);
 const info=[communityScript[id],...communityTranslations[id]];
 return {id,name,num,names:[name,name,name],outside:true,community:true,terms,x,z,spawn,door:spawn,front,facade,nearIndex,
  zone:x<0?2:0,info,record:{name,address,short:info,more:extra[id],url,url2},yaw,pitch:Math.atan2(.85,back),a:Math.PI-yaw,w:5,d:5,h:facade.h,back,
  google:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+', '+address+', Nashville, TN')}
});
export const clinicStop=communityStops.find(p=>p.id==='zerfoss');
