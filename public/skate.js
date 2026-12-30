// One personal board. Finishes are cosmetic, with matching grip, trucks and urethane wheels.
export const boardPrice=18;
export const decks=[
 {name:['Anchor Gold','Emas Jangkar','Oro ancla'],grip:'#20222d',edge:'#e0b568',stripe:'#fff4d9',base:'#242937',wheel:'#ffdea1'},
 {name:['Tidal Blue','Biru Ombak','Marea azul'],grip:'#123946',edge:'#50e4ce',stripe:'#fff4ce',base:'#0d666d',wheel:'#f78c58'},
 {name:['Afterglow','Senja Ungu','Atardecer'],grip:'#352946',edge:'#ea8cb9',stripe:'#ffdc92',base:'#704a98',wheel:'#beb6ff'}
];
export const deckId=i=>Number.isInteger(i)&&i>=0&&i<decks.length?i:0;
export function boardArt(index){
 const d=decks[deckId(index)];
 const truck=x=>'<g transform="translate('+x+' 0)">'+
  '<rect x="-10" y="13" width="20" height="28" rx="4" fill="#19272e"/>'+
  '<path fill="#c6cbca" d="M-10 17h20L4 27l6 10h-20l6-10Z"/>'+
  '<path stroke="#828f98" stroke-width="6" d="M0 8v38"/>'+
  '<circle cx="0" cy="27" r="5.8" fill="#3c454b"/><circle cx="0" cy="27" r="2.4" fill="#e5d7be"/>'+
  [4,39].map(y=>'<rect x="-7.5" y="'+y+'" width="15" height="11" rx="3" fill="'+d.wheel+'" stroke="#3a2f2b" stroke-width=".8"/>').join('')+'</g>';
 return '<svg viewBox="0 0 208 54" aria-hidden="true" class="boardArt">'+
  '<rect x="2" y="6" width="204" height="45" rx="22.5" fill="#97673d"/>'+
  '<rect x="2" y="4" width="204" height="45" rx="22.5" fill="'+d.base+'" stroke="'+d.edge+'" stroke-width="2"/>'+
  '<path fill="'+d.edge+'" d="M62 5h13L55 48H42Zm87 0h13l-20 43h-13Z"/>'+
  '<path stroke="'+d.stripe+'" stroke-width="2.5" d="m78 6-19 41m86-41-19 41"/>'+
  '<path d="m85 13 14 0-3 3 8 16 7-16-3-3h14l-18 29Z" fill="'+d.edge+'" stroke="'+d.stripe+'" stroke-width="1.4"/>'+
  truck(37)+truck(171)+'</svg>';
}
// A short coast leaves room to brake even with a digital keyboard. Down is a
// foot brake, not reverse. The existing safety controller handles acceleration.
export function skateDrive(s,dt,throttle,boost){
 const wet=['rain','snow'].includes(s.climate?.weather);
 const max=(boost?5.6:4.25)*(wet?.68:1);
 const coast=Math.max(0,s.speed-dt*(throttle<-.01?13:5.7));
 const desired=Math.max(0,max*throttle);
 return {max,throttle:Math.min(1,Math.max(coast,desired)/max),pushing:throttle>.01}
}
