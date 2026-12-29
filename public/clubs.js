// Optional, fictional clubs. Their meetings use the same proximity and camera
// rules as story encounters. Only completed activities are remembered.
export const clubs=[
 ['Reading circle','Klub buku','Club de lectura'],
 ['Court crew','Klub basket','Baloncesto'],
 ['Design studio','Klub desain','Club de diseño']
];
const places=['library','rec','wyatt'];
const covers=['library.webp','student-life.webp','peabody.webp'];
const scripts=[
 [
  'I marked the page where she leaves home. Where do we start?|Aku tandai halaman waktu dia pergi dari rumah. Mau mulai dari mana?|Marqué la página en que se va de casa. ¿Por dónde empezamos?',
  'What do you think she packed?|Kira-kira apa yang dia bawa, ya?|¿Qué crees que se llevó?',
  'My guess? That old radio. She still falls asleep listening to her dad’s show.|Tebakanku, radio tua itu. Dia kan masih suka ketiduran sambil dengar acara bapaknya.|Yo diría que la radio vieja. Todavía se duerme oyendo el programa de su papá.',
  'Can we read the last letter out loud?|Kita bacakan surat terakhirnya, yuk?|¿Leemos en voz alta la última carta?',
  'You start. I always get stuck on the line about the empty chair.|Kamu duluan, ya. Aku selalu tercekat pas sampai bagian kursi kosong itu.|Empieza tú. Siempre me cuesta llegar a la frase de la silla vacía.',
  'I asked around. Half the group thinks she packed the radio. What should we read next?|Aku sempat tanya yang lain. Separuh klub juga menebak radio! Sekarang kita baca bagian mana?|Pregunté al grupo y la mitad también eligió la radio. ¿Qué leemos ahora?',
  'Remember that letter? Someone found an earlier draft in the appendix. What should we look at first?|Ingat surat yang kita baca? Ada draf lamanya di lampiran, lho. Kita lihat bagian mana dulu?|¿Recuerdas la carta? Hay otra versión en el apéndice. ¿Por dónde empezamos?',
  'Compare our notes|Bandingkan catatan|Comparar apuntes',
  'Take turns reading|Baca bergantian|Leer por turnos'
 ],
 [
  'We’re one player short. Want to warm up with me?|Tim kita kurang satu orang. Mau pemanasan bareng?|Nos falta alguien. ¿Calentamos juntos?',
  'I haven’t played in ages. Passes first?|Sudah lama banget aku nggak main. Latihan oper dulu, ya?|Hace mucho que no juego. ¿Empezamos con pases?',
  'Sure. I’ll move toward the basket. Pass when I raise my hand.|Boleh. Aku lari ke arah ring. Kalau tanganku terangkat, oper ke aku, ya.|Claro. Voy hacia la canasta. Pásame cuando levante la mano.',
  'Can we make room for the person by the door?|Boleh ajak yang berdiri dekat pintu itu juga?|¿Invitamos a quien está junto a la puerta?',
  'Good idea. I’ll grab another ball and we can play in pairs.|Boleh banget. Aku ambil satu bola lagi, nanti kita berpasangan.|Buena idea. Traigo otro balón y jugamos en parejas.',
  'That pass we practiced worked in the game! What should we try today?|Operan yang kita latih kemarin berhasil pas tanding! Hari ini mau coba apa?|¡El pase que practicamos funcionó en el partido! ¿Qué probamos hoy?',
  'Remember the person you invited? They brought two friends. Want to warm up?|Yang kemarin kamu ajak main datang lagi, bawa dua teman. Pemanasan dulu, yuk?|La persona que invitaste trajo a dos amigos. ¿Calentamos?',
  'Practice passing|Latihan mengoper|Practicar pases',
  'Mix up the teams|Bagi tim baru|Mezclar los equipos'
 ],
 [
  'Two kids closed our story before page two. Could you try the first screen?|Dua anak menutup cerita kita sebelum halaman kedua. Coba lihat layar pertamanya, deh.|Dos niños cerraron el cuento antes de la segunda página. ¿Pruebas la primera pantalla?',
  'I thought this star was the next button.|Kukira bintang ini tombol lanjut.|Pensé que la estrella era el botón de avanzar.',
  'I tapped it too! Let’s try a paper version with a page you can turn.|Aku juga sempat pencet itu! Coba kita buat versi kertas yang halamannya bisa dibalik.|¡Yo también la toqué! Hagamos una versión en papel con páginas que se puedan pasar.',
  'Can we watch someone try it without hints?|Coba minta teman pakai tanpa kita kasih petunjuk, yuk?|¿Observamos a alguien probarlo sin pistas?',
  'I’ll ask the group next door. Can you note where they pause?|Aku ajak teman dari kelompok sebelah. Tolong catat bagian yang bikin mereka ragu, ya.|Voy a invitar al grupo de al lado. ¿Anotas dónde se detienen?',
  'The paper version worked. Now everyone taps the cat instead. Any ideas?|Yang versi kertas berhasil. Sekarang malah semua mencet gambar kucingnya. Ada ide?|Funcionó el papel, pero ahora pulsan el gato. ¿Alguna idea?',
  'I kept your notes. Everyone paused on the same page. Can we take another look?|Catatanmu masih kusimpan. Semua berhenti di halaman yang sama. Kita cek lagi, yuk?|Guardé tus notas. Todos se detuvieron en la misma página. ¿La revisamos?',
  'Build the paper model|Buat contoh dari kertas|Hacer el prototipo',
  'Test with a classmate|Uji coba dengan teman|Probar con alguien'
 ]
].map(a=>a.map(line=>line.split('|')));
export function clubEvent(i,last){
 const script=scripts[i],words=script.slice(0,5);
 if(last===0||last===1)words[0]=script[5+last];
 return {title:clubs[i],place:places[i],cover:covers[i],dialogue:{words,topic:['friends','friends','study'][i]},actions:script.slice(-2)}
}
