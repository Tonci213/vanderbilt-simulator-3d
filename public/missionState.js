import {localClimate} from './climate.js';

const offices=new Set(['admissions','kirkland','peabodyadmin','registrar','isss']);
export const officesClosed=h=>Number.isFinite(h)&&(h<8||h>=17);
export const officeLocked=(id,h)=>offices.has(id)&&officesClosed(h);
export const lunchTime=h=>h>=11&&h<14;
export function studentClock(game,now=Date.now()){
 const minutes=Number.isFinite(game.storyOffsetMinutes)?game.storyOffsetMinutes:0;
 return localClimate(new Date(now+minutes*60000));
}
export function restUntilOpening(game,now=Date.now()){
 const {hour}=studentClock(game,now);
 if(!officesClosed(hour))return;
 const advance=Math.round(((8-hour+24)%24)*60);
 game.storyOffsetMinutes=(game.storyOffsetMinutes||0)+advance;
 // Reconcile Nashville's clock across the spring/fall DST transition.
 game.storyOffsetMinutes+=Math.round((8-studentClock(game,now).hour)*60);
}
export function travelAdvice(game,climate,tr){
 if(game.values[0]<30)return tr('Rest before a long walk.','Istirahat sebelum berjalan jauh.','Descansa antes de una caminata larga.');
 if(game.meal<=40&&climate.degrees<0)return tr('Take the short, lit route indoors. Warm up and eat your packed snack.','Ikuti rute pendek yang terang untuk masuk, menghangatkan diri, dan makan bekal.','Sigue la ruta corta e iluminada. Entra en calor y come tu merienda.');
 if(game.meal<=40)return tr('Plan a snack stop before a long trip.','Makan bekal sebelum perjalanan jauh.','Come una merienda antes de un viaje largo.');
 if(climate.degrees<0)return tr('It’s below freezing. Keep the walk short and warm up indoors.','Suhu di bawah nol. Pilih jalan kaki pendek lalu hangatkan diri di dalam.','Hace menos de cero. Camina poco y entra en calor bajo techo.');
 return tr('Follow the lit path to the welcome guide.','Ikuti jalur yang terang menuju pemandu.','Sigue el camino iluminado hasta la guía.');
}
