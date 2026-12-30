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
 ["Got your schedule? On my first day I walked into the wrong building.",null,"¿Tienes tu horario? Mi primer día entré al edificio equivocado."]
];
const index=new Map(lines.map((line,i)=>[line[1],i]));
export function studentClip(text,slot){
 const i=index.get(text);if(i===undefined)return null;
 const pack=i<8?'dorm':'campus',part=i<8?i:i-8;
 return [pack+'-id-'+(slot?'m':'f'),6*part,6]
}
export function missionOpening(m,lang){
 let start=14,count=3;
 if(m.kind==='dormTour'){start=0;count=4}
 else if(m.kind==='tidy'){start=4;count=4}
 else if(m.kind==='admit'||m.kind==='housing'||m.place==='admissions'){start=8}
 else if(['lunch','shift','care','club'].includes(m.kind)){start=11}
 else if(['final','graduate','test'].includes(m.kind)||m.place==='peabodylib'){start=17}
 return lines.slice(start,start+count).map((words,i)=>[i%2===1,words[lang]])
}
