import {campusLines} from './campusVoice.js';
// Separate a walking exchange from a story invitation. No actor has to enter
// dialogue mode, accept a quest, or turn the camera to finish a greeting.
const day=[campusLines.hello,['Good, thanks!','Baik, makasih!','¡Bien, gracias!']];
const classDay=[["How’s that class treating you?","Gimana kelasmu sejauh ini?","¿Qué tal te va en clase?"],["It’s a lot of reading, but I like it.","Bacaannya banyak, tapi aku suka.","Hay mucho que leer, pero me gusta."]];
const weather=[["Staying warm out here?","Di luar dingin, kamu cukup hangat?","¿Te estás abrigando bien?"],['Cold, but good!','Kedinginan, tapi baik!','¡Con frío, pero bien!']];
const late=[["Evening! Heading home too?","Malam! Kamu juga mau pulang?","¡Buenas noches! ¿También vuelves a casa?"],["Just about. Have a good night!","Iya, sebentar lagi. Selamat malam!","Ya casi. ¡Que descanses!"]];
const exams=[["Surviving finals?","Masih kuat menghadapi ujian akhir?","¿Cómo llevas los finales?"],["One more to go. Good luck with yours!","Tinggal satu. Semoga ujianmu lancar!","Me queda uno. ¡Suerte con los tuyos!"]];
const shift=[["How’s your shift going?","Gimana sif kerjamu?","¿Qué tal el turno?"],["Almost done. Thanks for asking!","Hampir selesai. Makasih sudah tanya!","Ya casi termino. ¡Gracias por preguntar!"]];
export function passingLines(person,climate,visit,lang){
 const h=climate?.hour??12,m=Number(climate?.month),cold=climate?.degrees<3,night=h<6||h>=19;
 const choices=[day];
 if(cold)choices.push(weather);
 if(night)choices.push(late);else if(person.role==='student')choices.push(classDay);
 if(person.role==='commuter'||person.role==='campus staff')choices.push(shift);
 if(person.role==='student'&&(m===5||m===12))choices.push(exams);
 const row=choices[((person.variant||1)+visit)%choices.length];
 const goodbye=row===weather?['You too. Stay warm!','Kamu juga. Jaga diri, ya!','¡Tú también, abrígate!']:
  row===classDay?['I remember that class. Have a good one!','Aku ingat kelas itu. Semoga harimu menyenangkan!','Me acuerdo de esa clase. ¡Que te vaya bien!']:
  row===exams?['Thanks. See you on the other side!','Makasih. Sampai ketemu setelah ujian!','¡Gracias! ¡Nos vemos después de los finales!']:
  campusLines.bye;
 return [...row,goodbye].map(line=>line[lang]||line[0]);
}
