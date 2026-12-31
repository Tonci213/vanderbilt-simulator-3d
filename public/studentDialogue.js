import {opening} from './exchanges.js';
// Mirrored line order in both voice takes keeps each avatar in its own voice.
const lines=[
 ["Come in. This is one of the rooms you can see on the residence tour.","Masuk aja. Ini contoh kamar asrama yang bisa kamu lihat waktu tur.","Pasa. Esta es una de las habitaciones que enseñamos en la visita."],
 ["Oh, the desk is by the window. How do you study at night?","Oh, mejanya dekat jendela. Kalau mau belajar malam, biasanya gimana?","El escritorio está junto a la ventana. ¿Cómo estudias de noche?"],
 ["I use the desk lamp so my roommate can sleep.","Aku pakai lampu meja, biar teman sekamarku tetap bisa tidur.","Uso la lámpara del escritorio para que mi compañero pueda dormir."],
 ["Can I see the storage too? I’m figuring out what to pack.","Boleh aku lihat tempat nyimpan barang juga? Aku mau tahu perlu bawa apa.","¿Puedo ver dónde se guardan las cosas? Así sabré qué traer."],
 ["Hey, your suitcase is still in the doorway. Let me help you move it.","Eh, kopermu masih di pintu. Sini, aku bantu geser dulu.","La maleta sigue en la puerta. Te ayudo a moverla."],
 ["Thanks. My books are still mixed up with my clothes from move-in.","Makasih. Sejak pindahan, buku kuliahku nyampur sama baju.","Gracias. Desde la mudanza tengo los libros mezclados con la ropa."],
 ["Want to put your books on the desk? There’s room for your suitcase under the bed.","Gimana kalau bukunya kita taruh di meja? Kolong ranjang masih kosong buat koper.","¿Ponemos los libros en el escritorio? La maleta cabe bajo la cama."],
 ["Sounds good. Then I’ll make the bed so I can fall straight into it tonight.","Boleh. Habis itu aku rapikan tempat tidur, biar nanti malam tinggal istirahat.","Vale. Después haré la cama para descansar al llegar esta noche."],

];
const starts=[
 ['When I first registered, I nearly left the class in my cart.','Waktu aku daftar dulu, hampir saja kelasnya kutinggal di keranjang.','La primera vez casi dejé la clase en el carrito.'],
 ['Oh! I thought that put it straight onto my schedule.','Lho, aku kira sudah langsung masuk jadwal.','¡Ah! Creía que ya salía en el horario.'],
 ['Open your schedule. The class appears after you confirm enrollment.','Coba buka jadwalmu. Nama kelasnya muncul setelah pendaftaran dikonfirmasi.','Mira tu horario. Aparece después de confirmar la matrícula.'],
 ['My sponsor just emailed. I’m unsure about the dates.','Aku baru dapat surel dari sponsor. Bagian tanggalnya bikin aku ragu.','Me escribió mi patrocinador. Tengo dudas sobre las fechas.'],
 ['Compare them with the sample file. If they differ, let’s ask your sponsor.','Coba cocokkan dengan berkas contoh. Kalau berbeda, kita tanyakan ke sponsormu.','Compáralas con el ejemplo. Si difieren, consultemos al patrocinador.'],
 ['Okay, I’ll write down my questions before reporting my arrival.','Oke, aku catat pertanyaannya sebelum lapor kedatangan.','Anotaré las preguntas antes de registrar mi llegada.'],
 ['Welcome! Curious what an ordinary day in this program looks like?','Selamat datang! Kamu pengin tahu seperti apa keseharian di program ini?','¡Bienvenido! ¿Te interesa saber cómo es un día en el programa?'],
 ['Yes. I’d love to see something students actually work on.','Iya. Aku penasaran tugas mahasiswa di sini biasanya seperti apa.','Sí. Me gustaría ver un trabajo de los estudiantes.'],
 ['Come to the program table. My friend brought last semester’s project.','Yuk, mampir ke meja program. Temanku bawa contoh proyeknya semester lalu.','Vamos a la mesa del programa. Una amiga trajo su proyecto del semestre pasado.']
];
const clips=new Map();
for(const [group,rows] of [['dorm',lines],['orientation',starts]])rows.forEach((row,i)=>clips.set(row[1],[group,i]));
export function studentClip(text,slot){
 const clip=clips.get(text);
 return clip?[clip[0]+'-id-'+(slot?'m':'f'),6*clip[1],6]:null
}
export function missionOpening(m,lang){
 const part=(rows,start,n)=>rows.slice(start,start+n).map((words,i)=>[i%2===1,words[lang]]);
 if(m.kind==='dormTour')return part(lines,0,4);
 if(m.kind==='tidy')return part(lines,4,4);
 if(m.kind==='register')return part(starts,0,3);
 if(m.conversationKey==='visa')return part(starts,3,3);
 if(m.conversationKey==='program')return part(starts,6,3);
 if(m.dialogue?.intro?.length>1)return [];
 const phase=m.kind==='care'?6:m.kind==='lunch'?1:m.kind==='shift'?2:m.kind==='housing'?3:m.kind==='final'?14:m.kind==='club'?10:null;
 return phase===null?[]:opening(phase,lang).slice(0,4)
}
