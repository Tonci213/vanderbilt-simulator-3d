// Route 3 stop positions and simplified trip shapes from WeGo's static GTFS.
// https://www.wegotransit.com/googleexport/google_transit.zip
export const cityStops=[
 {id:'WES21AEN',x:223.8,z:-631.2,name:'West End Ave & 21st Ave S · EB'},
 {id:'WES21AWN',x:259.6,z:-681.4,name:'West End Ave & 21st Ave S · WB'}
];
// Waiting buses stand beside the two mapped curb signs, facing their travel direction.
export const cityFleet=cityStops.map((stop,i)=>{
 const direction=i?-1:1,yaw=i?-2.12:1.025;
 return {kind:'wego',x:stop.x-direction*3.4,z:stop.z-direction*1.45,yaw,door:1,speed:0}
});
export function cityBusBlocks(s,x,z,r){
 if(!s.rentalsEnabled||s.room)return false;
 return cityFleet.some(b=>{
  const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>6||Math.abs(dz)>6)return false;
  const sn=Math.sin(b.yaw),cs=Math.cos(b.yaw);
  return Math.abs(dx*sn-dz*cs)<4.15+r&&Math.abs(dx*cs+dz*sn)<1.23+r
 })
}
const central='Elizabeth Duff Transit Center at WeGo Central';
const address='400 Dr. Martin Luther King Jr. Blvd., Nashville';
const paths=['M38 236 L59 225 97 206 141 186 196 160 240 141 267 128 256 109 233 73 226 61 247 51 270 41 267 37 276 32',
 'M277 32 L278 29 275 29 265 33 270 41 255 48 267 68 285 98 266 107 257 111 267 128 248 137 204 157 167 174 128 190 87 211 43 233'];
export function createCityBus({s,life,tr,show,close,btn,title,guide,arrive,notice}){
 const current=()=>life.state().cityTrip;
 const stop=cityStops[0],near=()=>!s.room&&!s.onBus&&!s.entry&&!s.incident&&s.mode==='walk'&&Math.hypot(s.x-stop.x,s.z-stop.z)<6;
 const save=trip=>{if(trip)life.state().cityTrip=trip;else delete life.state().cityTrip;life.saveGame()};
 const transitMap=(back,moving)=>{
  const path=paths[Number(back)],from=back?[277,32]:[38,236];
  return '<svg class="cityMap" viewBox="0 0 320 260" role="img" aria-label="West End Avenue — WeGo Central"><defs><pattern id="cityBlocks" width="24" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(-26)"><rect x="2" y="2" width="19" height="14" rx="2" fill="#23444b"/></pattern></defs><rect width="320" height="260" rx="15" fill="url(#cityBlocks)"/><path d="'+path+'" fill="none" stroke="#d9b0ff" stroke-width="5" stroke-linejoin="round"/><g fill="#fff"><circle cx="38" cy="236" r="6"/><circle cx="276" cy="32" r="6"/></g><g fill="white" font-size="13" font-family="system-ui" font-weight="700"><text x="16" y="215">Vanderbilt</text><text x="286" y="19" text-anchor="end">WeGo Central</text></g>'+(moving?'<g><animateMotion dur="8s" fill="freeze" path="'+path+'"/><rect x="-11" y="-8" width="22" height="16" rx="4" fill="#a867d6" stroke="white"/><path d="M-7 -4h14v5H-7z" fill="#1a2540"/><circle cx="-6" cy="4" r="1.4" fill="white"/><circle cx="6" cy="4" r="1.4" fill="white"/></g>':'<circle cx="'+from[0]+'" cy="'+from[1]+'" r="9" fill="none" stroke="#e9ba66"/>')+'</svg>'
 };
 function open(){
  if(!life.active||life.sample||s.onBus)return;
  const trip=current(),back=trip?.phase==='terminal'||trip?.phase==='back';
  const moving=trip?.phase==='out'||trip?.phase==='back';
  const at=near(),terminal=trip?.phase==='terminal';
  const heading=moving?tr('On board','Di dalam bus','A bordo'):terminal?central:tr('Ride downtown','Naik bus ke pusat kota','Viaja al centro');
  const action=moving?tr('Finish ride','Selesaikan perjalanan','Terminar viaje'):terminal?tr('Return to Vanderbilt','Kembali ke Vanderbilt','Volver a Vanderbilt'):at?tr('Board WeGo 3','Naik WeGo 3','Subir al WeGo 3'):tr('Walk to the eastbound stop','Jalan ke halte arah pusat kota','Caminar a la parada hacia el centro');
  show(title('WeGo · 3 West End',heading)+'<div class="cityTrip">'+transitMap(back,moving)+'<section><small>'+tr('Simulated service','Perjalanan simulasi','Servicio simulado')+'</small><h4>'+(back?central:stop.name)+'</h4>'+(back?'<p>'+address+'</p>':'')+'<p>↓</p><h4>'+(back?cityStops[1].name:central)+'</h4>'+(!back?'<p>'+address+'</p>':'')+
   (moving?'<p role="status" id="cityStatus">'+tr('Bus en route','Bus sedang berjalan','Autobús en marcha')+'</p>':'')+
   btn(action,'id="cityGo"',true)+'<a href="https://www.wegotransit.com/community/vanderbilt/" target="_blank" rel="noopener">WeGo · Vanderbilt ↗</a></section></div>','cityBusPanel');
  const button=document.getElementById('cityGo');
  const valid=()=>button.isConnected&&document.getElementById('cityGo')===button&&trip===current();
  function finish(){
   if(!valid())return;
   if(back){save(null);arrive(cityStops[1]);life.saveGame();close();notice(cityStops[1].name)}
   else{save({phase:'terminal'});open()}
  }
  if(moving){
   const elapsed=Math.max(0,Date.now()-(trip.started||0)),left=Math.max(0,8000-elapsed);
   const svg=document.querySelector('.cityMap');svg?.setCurrentTime?.(Math.min(8,elapsed/1000));
   setTimeout(finish,left);button.onclick=finish;
  }else button.onclick=()=>{
   if(!valid())return;
   if(!terminal&&!near()){guide(stop);close();notice(stop.name);return}
   save({phase:terminal?'back':'out',started:Date.now()});open()
  }
 }
 return {near,open,resume(){if(!life.active||life.sample||!current())return false;open();return true}}
}
