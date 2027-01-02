import {icon} from './icons.js';
export const seasons=['fall','winter','spring','summer'],periods=['morning','day','sunset','night'];
export const skies=['clear','cloudy','rain','snow'];
const labels={
 fall:['Fall','Gugur','Otoño'],winter:['Winter','Dingin','Invierno'],spring:['Spring','Semi','Primavera'],summer:['Summer','Panas','Verano'],
 morning:['Morning','Pagi','Mañana'],day:['Afternoon','Siang','Mediodía'],sunset:['Sunset','Senja','Atardecer'],night:['Night','Malam','Noche'],
 clear:['Clear','Cerah','Despejado'],cloudy:['Cloudy','Berawan','Nublado'],rain:['Rain','Hujan','Lluvia'],snow:['Snow','Salju','Nieve'],
 auto:['Seasonal','Ikuti musim','Estacional'],local:['Nashville clock','Jam Nashville','Hora de Nashville']
};
export const label=(k,lang)=>labels[k][lang];
export const time=h=>[Math.floor(h),Math.floor((h*60+.001)%60)].map(x=>String(x).padStart(2,'0')).join(':');
export const agendaHours=[[8,12,17+40/60,20],[8.5,12.25,16.75,19.5],[8,12.5,18.75,20.5],[8.25,12,19.5,21]];
const weatherPlan=[['clear','cloudy','clear','clear'],['cloudy','snow','snow','cloudy'],['rain','cloudy','clear','clear'],['clear','clear','rain','clear']];
const temp=[[13,21,17,11],[2,0,-1,1],[14,18,19,12],[24,32,26,23]];
export function conditions(season,period,weather='auto',hour){
 const i=seasons.indexOf(season),j=periods.indexOf(period);
 if(weather==='auto'||(weather==='snow'&&season!=='winter'))weather=weatherPlan[i][j];
 const degrees=weather==='snow'?Math.min(0,temp[i][j]):temp[i][j]+({clear:1,cloudy:0,rain:-2}[weather]||0);
 return {season,period,weather,hour:hour??agendaHours[i][j],degrees}
}
// Nashville BNA monthly normals, NWS Nashville Climate Records. Day-to-day
// variation and precipitation are game estimates, not a forecast.
const normals=[[49.1,30.1,4.02],[53.8,33,4.47],[62.7,40.2,4.52],[72.6,48.9,4.72],[80.4,58.3,5.02],[87.7,66.4,4.36],[90.9,70.5,4.16],[90.4,69,3.79],[84.4,61.8,3.80],[73.5,49.9,3.36],[61.4,39.2,3.86],[52.2,33.3,4.43]];
const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric',hourCycle:'h23',hour:'numeric',minute:'numeric'});
export function dateLabel(c,lang,short=false){
 const opt={timeZone:'UTC',day:'numeric',month:short?'short':'long',...short?{}:{weekday:'long',year:'numeric'}};
 return new Intl.DateTimeFormat(['en-US','id-ID','es-ES'][lang],opt).format(new Date(c.dateKey+'T12:00:00Z'))
}
const draw=(n)=>{let a=(n^7413219)|0;a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/4294967296};
export function localClimate(date=new Date()){
 const p=Object.fromEntries(parts.formatToParts(date).map(v=>[v.type,Number(v.value)]));
 const dateKey=[p.year,...[p.month,p.day].map(v=>String(v).padStart(2,'0'))].join('-');
 const dayNumber=Math.floor(Date.UTC(p.year,p.month-1,p.day)/86400000);
 const h=p.hour+p.minute/60,m=p.month-1;
 const season=['winter','spring','summer','fall'][Math.floor((p.month%12)/3)];
 const rise=[6.95,6.55,6.85,6.2,5.65,5.45,5.65,6.05,6.48,7,6.43,6.81][m],sunset=[16.96,17.5,18.9,19.4,19.85,20.1,20,19.58,18.91,18.17,16.65,16.58][m];
 const period=h<rise-.45||h>=sunset+.56?'night':h<11?'morning':h<sunset-.85?'day':'sunset';
 const [hi,lo,rain]=normals[m],span=Math.cos((h-15)*Math.PI/12);
 const delta=(draw(dayNumber*17)-.5)*10;
 let degrees=Math.round((((hi+lo)*.5+(hi-lo)*.5*span)-32)*5/9+delta);
 const roll=draw(dayNumber*7+Math.floor(h/6)),wet=draw(dayNumber*13)<rain*.115;
 let weather=wet&&roll<.6?'rain':wet||roll<.37?'cloudy':'clear';
 if(weather==='rain'){degrees-=2;if(season==='winter'&&degrees<=1)weather='snow'}
 return {season,period,weather,hour:h,degrees,dayNumber,dateKey,month:p.month,year:p.year,day:p.day}
}
export function climateMenu({show,close,lang,tr,get,save,refresh,previewWeather,previewSeason,previewPeriod}){
 let prefs={season:get('season','fall'),period:get('day','day'),weather:get('weather','clear'),local:get('nashville','1')==='1'};
 if(!seasons.includes(prefs.season))prefs.season='fall';
 if(!periods.includes(prefs.period))prefs.period='day';
 if(![...skies,'auto'].includes(prefs.weather))prefs.weather='auto';
 // A shared weather link previews free exploration without writing a preference.
 if(skies.includes(previewWeather)){
  const season=seasons.includes(previewSeason)?previewSeason:prefs.local?localClimate().season:prefs.season;
  prefs={season:previewWeather==='snow'?'winter':season,period:periods.includes(previewPeriod)?previewPeriod:'day',weather:previewWeather,local:false};
 }
 let current=null,lastUpdate=0;
 function read(){
  if(!current||(prefs.local&&Date.now()-lastUpdate>12000)){
   current=prefs.local?localClimate():conditions(prefs.season,prefs.period,prefs.weather);lastUpdate=Date.now();
  }return current
 }
 function open(){
  let tmp={...prefs};
  const word=k=>label(k,lang());
  function paint(){
   const c=tmp.local?localClimate():conditions(tmp.season,tmp.period,tmp.weather);
   const option=(k,values,val)=>'<div class="weatherOptions">'+values.map(v=>'<button data-climate="'+k+'" value="'+v+'" aria-pressed="'+(v===val)+'" '+(v==='snow'&&c.season!=='winter'?'disabled':'')+'>'+icon(v)+'<span>'+word(v)+'</span></button>').join('')+'</div>';
   show('<div class="eyebrow">Nashville · '+(tmp.local?dateLabel(c,lang()):tr('Preview','Pratinjau','Vista previa'))+'</div><h3>'+tr('Time & weather','Waktu & cuaca','Hora y clima')+'</h3><div class="skySample '+c.period+'">'+icon(c.weather==='clear'?c.period:c.weather)+'<strong>'+time(c.hour)+'</strong><span>'+word(c.weather)+' · '+c.degrees+'°C</span></div>'+
   '<button id="localTime" aria-pressed="'+tmp.local+'">'+icon('clock')+word('local')+'<i></i></button>'+
   '<h2>'+tr('Season','Musim','Estación')+'</h2>'+option('season',seasons,c.season)+
   '<h2>'+tr('Time of day','Waktu','Momento')+'</h2>'+option('period',periods,c.period)+
   '<h2>'+tr('Weather','Cuaca','Clima')+'</h2>'+option('weather',['auto',...skies],tmp.local?'auto':tmp.weather)+
   '<p class="skyNote">'+tr('Free exploration settings. Student life uses the date and time in Nashville. Weather is estimated from monthly climate normals.','Pengaturan ini untuk jelajah bebas. Kehidupan mahasiswa mengikuti tanggal dan jam Nashville. Perkiraan cuaca dibuat dari data iklim bulanan.','Ajustes para exploración libre. La historia usa la fecha y hora de Nashville con clima estimado según el mes.')+'</p><button class="primary wide" id="skyApply">'+tr('Apply','Terapkan','Aplicar')+'</button>','weatherDialog');
   document.querySelector('#localTime').onclick=()=>{tmp.local=!tmp.local;paint()};
   document.querySelectorAll('[data-climate]').forEach(b=>b.onclick=()=>{
    if(tmp.local){tmp.season=c.season;tmp.period=c.period;tmp.weather='auto';tmp.local=false}
    tmp[b.dataset.climate]=b.value;
    if(b.dataset.climate==='season')tmp.weather='auto';
    paint()
   });
   document.querySelector('#skyApply').onclick=()=>{
    prefs={...tmp};current=null;save('nashville',prefs.local?'1':'0');save('season',prefs.season);save('day',prefs.period);save('weather',prefs.weather);
    refresh();close()
   }
  }
  paint();
 }
 return {open,read}
}
