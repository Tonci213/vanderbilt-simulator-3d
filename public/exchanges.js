import {translateLines} from './translated.js';
const stories=['intro','meal','library','home','access','soup','stress','write','compare','tales','game','music','route','food','present','last'];
const id={
 "intro": [
  "Eh, kamu juga nyari jalan ke dalam kampus? Aku Maya.",
  "Iya. Tadi aku udah lewat sini, terus balik lagi.",
  "Oh, sama! Dari tadi kamu lihat ponsel. Ada apa?",
  "Ada tugas buat besok. Aku baca tiga kali, tetap nggak ngerti dimintanya apa.",
  "Boleh lihat? Oh, ini. Pilih satu masalah yang pernah kamu alami.",
  "Kirain harus langsung punya solusinya.",
  "Belum. Tulis aja kenapa kita berdua bisa nyasar di gerbang yang sama.",
  "Eh, bisa jadi topik juga, ya?",
  "Bisa, dong. Kamu udah punya teman buat bahas ini?"
 ],
 "library": [
  "Boleh pegangin troli ini sebentar? Makasih. Aku Eli.",
  "Aku malah nyari kamu. Tugas yang kemarin, kamu udah mulai?",
  "Baru satu paragraf. Kenapa?",
  "Pas aku baca lagi, kok cuma rangkuman, ya?",
  "Kita harus cari bedanya, kan? Coba ceritain, apa kata penulisnya?",
  "Yang satu bilang anak lebih fokus. Yang satu lagi bilang anak cepat bosan.",
  "Nah, sekarang lihat, anaknya umur berapa? Kegiatannya sama nggak?",
  "Oh, beda. Yang ini anak kelas dua. Yang itu anak kelas enam.",
  "Itu bisa jadi pertanyaan pertamamu. Habis giliran kita, mau lanjut di meja dekat jendela?"
 ],
 "study": [
  "Aku bingung. Dosen minta aku lebih kritis, tapi maksudnya apa, ya?",
  "Kalau kamu baca kesimpulannya, ada bagian yang bikin kamu ragu, nggak?",
  "Katanya semua murid suka. Padahal yang ditanya cuma lima anak.",
  "Nah, itu dia. Coba tulis persis yang barusan kamu bilang.",
  "Jadi aku boleh tanya, kok buktinya cuma segitu?",
  "Iya. Nanti kita tanya ke dosen, ya. Contoh itu udah cukup atau belum."
 ],
 "feelings": [
  "Sebenarnya aku capek banget. Tiap mau tidur, yang kepikiran malah tugas besok.",
  "Pasti berat, ya. Udah berapa lama kamu ngerasa begini?",
  "Sejak minggu lalu. Aku jadi jarang balas pesan teman juga.",
  "Makasih udah cerita. Kamu pengin aku dengarkan dulu, atau kita cari bantuan bareng?",
  "Temani aku sebentar, ya. Nanti aku mau coba hubungi konselor kampus.",
  "Boleh. Kita duduk di sini dulu. Kalau kamu siap, aku temani cari kontaknya."
 ],
 "bridge": [
  "Eh, sini! Akhirnya ketemu juga.",
  "Iya. Tadi aku malah jalan di bawahnya. Kukira ada tangga di situ.",
  "Aku dulu juga begitu. Aku sampai telat masuk kelas.",
  "Nah, aku takut telat juga.",
  "Masuk pelan-pelan aja. Nanti kalau ada yang ketinggalan, kita cocokkan catatan.",
  "Oke. Terus dari sini kita ke mana?",
  "Kita udah di seberang. Kamu mau ke mana?"
 ],
 "meal": [
  "Sini, aku geser tas dulu. Duduk sini aja.",
  "Makasih. Aku mau ikut makan, tapi agak malu, sih.",
  "Lho, kenapa?",
  "Minggu ini aku harus ngirit. Buku buat kelas ternyata mahal banget.",
  "Aku juga pernah gitu. Kalau mau, kita bisa bawa bekal bareng."
 ],
 "home": [
  "Hei! Kok sendirian di sini?",
  "Ibu baru kirim foto. Mereka lagi makan malam bareng.",
  "Ah, lagi kangen rumah, ya?",
  "Iya. Padahal baru tadi pagi aku telepon ibu.",
  "Aku duduk di sini dulu, ya. Kita nggak harus buru-buru masuk."
 ],
 "access": [
  "Kalau kamu duduk di belakang, tulisannya masih kelihatan?",
  "Sebentar, aku coba dari sini. Kecil banget, ya.",
  "Iya, aku baru sadar. Kita coba ubah ukurannya, yuk."
 ],
 "soup": [
  "Aduh, hampir tumpah! Aku boleh duduk sini?",
  "Boleh. Hati-hati, mejanya goyang.",
  "Untung kamu bilang. Aku boleh geser ke situ, nggak?"
 ],
 "stress": [
  "Kamu dari tadi bolak-balik lihat jam. Harus pergi, ya?",
  "Aku janji bantu di sini, tapi ada tugas yang belum selesai.",
  "Kenapa nggak bilang dari tadi? Aku bisa ambil alih, kok.",
  "Aku takut kalian pikir aku nggak mau bantu.",
  "Mana ada. Kamu udah bantu dari pagi. Sekarang apa yang paling mendesak?"
 ],
 "write": [
  "Dari tadi kamu natap halaman itu terus. Boleh aku lihat?",
  "Jujur, aku malu. Teman lain udah selesai, aku baru punya judul.",
  "Aku juga pernah begitu. Kalau kita tutup dulu laptopnya, kamu pengin cerita soal apa?",
  "Kenapa anak yang diam di kelas malah aktif waktu main bareng.",
  "Tuh, kamu udah punya pertanyaan yang menarik. Terus, bagian mana yang bikin macet?"
 ],
 "compare": [
  "Eh, masih ingat dua artikel yang kemarin kita bahas?",
  "Ingat. Aku masih bingung kenapa hasilnya beda.",
  "Coba cek lagi. Kalau di artikelku, mereka meneliti satu sekolah. Kalau kamu?"
 ],
 "tales": [
  "Nenekku dulu suka cerita sebelum aku tidur. Aku bawa salah satu ceritanya hari ini.",
  "Pasti seru. Aku agak gugup, sih.",
  "Duduk dekat aku aja. Kita masih punya sepuluh menit."
 ],
 "game": [
  "Hei, kami kurang satu orang. Mau ikut?",
  "Aku tadi mau pulang. Nggak yakin masih ada tenaga.",
  "Nggak usah dipaksain. Aku juga bisa istirahat dulu."
 ],
 "music": [
  "Akhirnya sampai juga. Aku kira kita telat.",
  "Aku belum pernah datang ke konser di sini.",
  "Aku juga baru sekali. Mau masuk bareng?"
 ],
 "route": [
  "Ada yang nyasar waktu kita coba petunjuk jalan tadi.",
  "Yang dekat pertigaan itu, ya?",
  "Iya. Menurut kamu, apa yang kurang jelas?"
 ],
 "food": [
  "Aku dapat meja dekat jendela. Kamu udah makan?",
  "Belum. Dari tadi sibuk latihan presentasi.",
  "Ayo makan dulu. Kita masih bisa latihan sambil nunggu."
 ],
 "present": [
  "Kamu mau latihan sekali lagi sebelum kita maju?",
  "Tadi waktu latihan lancar. Sekarang tanganku dingin banget.",
  "Aku juga deg-degan. Kita bagi aja, ya. Mau aku yang buka?",
  "Aku mau coba sendiri dulu. Tapi kalau aku diam, bantu aku, ya.",
  "Pasti. Kamu takutnya apa, sih?"
 ],
 "last": [
  "Tahu nggak, tadi aku lewat gerbang tempat kita pertama kali ketemu.",
  "Yang waktu kita sama-sama nyasar itu?",
  "Iya! Sekarang malah kita yang nunjukin jalan ke orang lain."
 ]
};
export function exchange(key,lang,other){
 const personal=key==='study'||key==='feelings';
 const lines=lang===1?id[key]:translateLines(key,lang);
 if(!lines)return [];
 if(personal&&lang===1&&other==='female'){
  const say=i=>[!(i%2),lines[i],'cx-'+key+'Alt-'+i];
  return key==='study'?[say(0),[false,'Kalau bingung mulai dari mana, kita lihat satu per satu, ya.'],say(2),say(3)]:
   [say(0),[false,'Aku di sini. Pelan-pelan saja. Kalau kamu mau bantuan lain, Student Care Coordination bisa jelaskan pilihannya.'],say(4),
    [false,'Student Care Coordination bisa bantu cari pilihan yang sesuai. Mau aku temani sambil kita cek?']];
 }
 return lines.map((line,i)=>[!!(i%2)!==personal,line,lang===1?'cx-'+key+'-'+i:null])
}
export function opening(phase,lang){
 const key=phase===28?'bridge':stories[phase];
 return key?exchange(key,lang):[];
}

// Each campus activity retains its own first line, choices and consequences.
const continuations={
 "16": [
  [
   0,
   "I’m nervous. What if I hand out the wrong book?",
   "Aku agak gugup. Gimana kalau salah kasih buku?",
   "Me da miedo entregar el libro equivocado."
  ],
  [
   1,
   "I nearly did that once.",
   "Pernah sekali aku hampir salah juga.",
   "Casi me pasó una vez."
  ],
  [
   2,
   "How did you catch it?",
   "Terus, kamu sadar dari mana?",
   "¿Cómo te diste cuenta?"
  ],
  [
   3,
   "The names were similar but the codes were different. Want to try?",
   "Nama yang pinjam mirip, tapi kodenya beda. Kamu mau coba dulu?",
   "Los nombres se parecían, pero los códigos eran distintos. ¿Quieres probar?"
  ]
 ],
 "17": [
  [
   0,
   "Sure. I miscounted the balls earlier, though.",
   "Bisa. Tapi tadi aku salah hitung bolanya.",
   "Sí. Pero antes conté mal los balones."
  ],
  [
   1,
   "Guess where the last one was?",
   "Coba tebak, yang satunya ada di mana?",
   "¿Adivinas dónde estaba el que faltaba?"
  ],
  [
   2,
   "Don’t tell me it was under the table.",
   "Jangan bilang di bawah meja.",
   "No me digas que debajo de la mesa."
  ],
  [
   3,
   "Exactly! I just spotted it.",
   "Nah, itu! Aku juga baru lihat.",
   "¡Justo ahí! Lo acabo de ver."
  ]
 ],
 "18": [
  [
   0,
   "Hang on. I keep thinking about the story.",
   "Bentar. Aku masih kepikiran cerita itu.",
   "Espera. Sigo pensando en la historia."
  ],
  [
   1,
   "Which part?",
   "Bagian yang mana?",
   "¿Qué parte?"
  ],
  [
   2,
   "When they left. It reminded me of my last day at home.",
   "Waktu dia pergi. Aku jadi ingat hari terakhir di rumah.",
   "La partida. Me recordó mi último día en casa."
  ],
  [
   3,
   "We can take it slow if you want.",
   "Kalau kamu mau, kita baca pelan-pelan aja.",
   "Podemos leer despacio si quieres."
  ]
 ],
 "19": [
  [
   0,
   "I’m worried I’ll cost us the game.",
   "Aku takut bikin tim kita kalah, sih.",
   "Me da miedo que perdamos por mi culpa."
  ],
  [
   1,
   "You think I’m good? I just missed three times.",
   "Kamu pikir aku jago? Lihat, tadi aku gagal tiga kali.",
   "¿Crees que juego bien? Acabo de fallar tres veces."
  ],
  [
   2,
   "I thought that was on purpose!",
   "Aku kira kamu sengaja!",
   "¡Creí que era a propósito!"
  ],
  [
   3,
   "Very funny. Let’s try together.",
   "Enak aja. Ayo, kita coba bareng.",
   "Qué gracia. Vamos a intentarlo juntos."
  ]
 ],
 "20": [
  [
   0,
   "I’ve changed the colors three times. People still get confused.",
   "Aku udah ubah warnanya tiga kali. Masih aja ada yang bingung.",
   "Cambié los colores tres veces y sigue habiendo dudas."
  ],
  [
   1,
   "You sat next to them while they tried it, right?",
   "Waktu mereka nyoba, kamu duduk di sebelahnya, kan?",
   "Te sentaste a su lado cuando lo probaron, ¿verdad?"
  ],
  [
   2,
   "Yeah. They asked where to tap.",
   "Iya. Mereka tanya harus pencet yang mana.",
   "Sí. Me preguntaron dónde tocar."
  ],
  [
   3,
   "Let’s look at it through their eyes.",
   "Nah, coba kita lihat dari sisi mereka.",
   "Vamos a verlo desde su punto de vista."
  ]
 ],
 "21": [
  [
   0,
   "I only had time for coffee this morning.",
   "Tadi pagi cuma sempat minum kopi.",
   "Esta mañana solo tomé café."
  ],
  [
   1,
   "Oh, look at the time! Let’s eat together.",
   "Aduh, sekarang udah jam berapa? Yuk, aku temani makan.",
   "¡Mira la hora! Vamos a comer juntos."
  ]
 ],
 "22": [
  [
   0,
   "I knew the answer. As soon as I closed the book I went blank.",
   "Tadi aku bisa jawab. Begitu bukunya ditutup, langsung kosong.",
   "Sabía la respuesta. Cerré el libro y me quedé en blanco."
  ],
  [
   1,
   "How do you normally study?",
   "Biasanya kamu belajar gimana?",
   "¿Cómo estudias normalmente?"
  ],
  [
   2,
   "I highlight the important bits and read them again.",
   "Aku tandai yang penting, terus aku baca lagi.",
   "Subrayo lo importante y lo vuelvo a leer."
  ],
  [
   3,
   "Have you tried explaining it to someone?",
   "Pernah coba jelasin isinya ke teman?",
   "¿Probaste explicárselo a alguien?"
  ],
  [
   4,
   "No. I’m afraid I’ll get it wrong.",
   "Belum. Aku takut salah.",
   "No, me da miedo equivocarme."
  ],
  [
   5,
   "It’s okay to get it wrong here. Give it a go?",
   "Salah di sini nggak apa-apa. Kita coba, yuk?",
   "Aquí puedes equivocarte. ¿Probamos?"
  ]
 ],
 "23": [
  [
   0,
   "Everyone else seems to know where they’re going. I’m still lost.",
   "Kayaknya semua orang udah tahu mau ke mana. Aku masih bingung.",
   "Parece que todo el mundo tiene claro su rumbo. Yo tengo dudas."
  ],
  [
   3,
   "I’m glad you told me. We have time.",
   "Aku senang kamu cerita. Kita punya waktu, kok.",
   "Gracias por contármelo. Tenemos tiempo."
  ]
 ],
 "24": [
  [
   0,
   "Yeah. There are so many comments, though.",
   "Iya. Cuma, komentarnya banyak banget.",
   "Sí, pero hay muchísimos comentarios."
  ],
  [
   1,
   "Is one of them bothering you?",
   "Ada satu yang bikin kamu kepikiran?",
   "¿Hay alguno que te preocupe?"
  ],
  [
   2,
   "It says, “So what?” I don’t know what that means.",
   "Di sini ditulis, terus apa? Aku nggak ngerti maksudnya.",
   "Aquí dice «¿Y qué?». No sé a qué se refiere."
  ],
  [
   3,
   "Why should the reader care about this?",
   "Menurutmu, kenapa pembaca perlu tahu soal ini?",
   "¿Por qué le importa al lector?"
  ]
 ],
 "25": [
  [
   0,
   "I’d like to work at a museum, but I have no experience.",
   "Aku mau coba kerja di museum. Tapi aku belum punya pengalaman.",
   "Me gustaría trabajar en un museo, pero no tengo experiencia."
  ],
  [
   null,
   "We can take it one step at a time.",
   "Kalau bingung mulai dari mana, kita lihat satu per satu, ya.",
   "Podemos verlo paso a paso."
  ]
 ],
 "26": [
  [
   2,
   "Me too! What should we do?",
   "Sama! Terus kita mau ngapain?",
   "¡Yo también! ¿Qué hacemos?"
  ],
  [
   3,
   "Still have the energy for a walk?",
   "Kamu masih ada tenaga buat jalan?",
   "¿Te quedan fuerzas para caminar?"
  ]
 ],
 "27": [
  [
   0,
   "I almost went in, then turned around.",
   "Tadi aku hampir masuk, terus balik lagi.",
   "Casi entré, pero me di la vuelta."
  ],
  [
   1,
   "Why?",
   "Lho, kenapa?",
   "¿Por qué?"
  ],
  [
   2,
   "I wanted to ask about grad school, but I don’t even have a clear research topic.",
   "Aku mau tanya soal lanjut kuliah. Tapi topik penelitianku aja belum jelas.",
   "Quería preguntar por el posgrado, pero ni siquiera tengo claro el tema de investigación."
  ],
  [
   3,
   "Think back to teaching. What made you curious?",
   "Coba ingat waktu kamu ngajar. Apa yang bikin kamu penasaran?",
   "Piensa en cuando dabas clase. ¿Qué te daba curiosidad?"
  ],
  [
   4,
   "One child hardly spoke, but had so many ideas for stories.",
   "Ada anak yang jarang bicara. Tapi kalau bikin cerita, idenya banyak banget.",
   "Un niño apenas hablaba, pero tenía muchísimas ideas para cuentos."
  ],
  [
   5,
   "Now I’m curious how they told them.",
   "Nah, aku malah pengin tahu gimana caranya dia cerita.",
   "Ahora me da curiosidad cómo los contaba."
  ],
  [
   6,
   "Drawing made them more confident.",
   "Kalau pakai gambar, dia lebih berani.",
   "Con dibujos se atrevía más."
  ],
  [
   7,
   "That’s interesting. Start there. What do you want to ask first?",
   "Itu menarik. Coba mulai dari situ. Kamu mau tanya apa dulu?",
   "Es interesante. Empieza por ahí. ¿Qué quieres preguntar primero?"
  ]
 ]
};
export function campusChat(phase,lang){
 return (continuations[phase]||[]).map(([part,...words],i)=>[
  i%2===0,words[lang],lang===1&&part!==null?'cx-camp'+phase+'-'+part:null
 ])
}
