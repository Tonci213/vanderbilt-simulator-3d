// A short place-kicking game. Positive Z runs down the field toward the posts.
// Position and spin are computed from launch time, independently of frame rate.
const {PI,cos,sin,min,max,abs}=Math;
const distances=[24,30,36]; // game distances in yards
const posts=2.8194,bar=3.048,gravity=9.81;
function launch(yards,aim){
 const distance=yards*.9144;
 const time=distance/17,vy=(5.4-.151+.5*gravity*time*time)/time;
 const vx=aim*8.7/time;
 return {distance,time,hit:abs(vx*time)<posts-.12,point(t){
  return [vx*t,.151+vy*t-.5*gravity*t*t,17*t];
 }};
}

function stadium(canvas){
 const g=canvas.getContext('2d',{alpha:false});
 let w,h,f,x0,y0,eye,back;
 function project([x,y,z]){
  const scale=f/max(.05,z-back);
  return [x0+x*scale,y0+(eye-y)*scale,scale];
 }
 function shape(points,fill){
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
  g.closePath();g.fillStyle=fill;g.fill();
 }
 function path(a,b,color,size){
  g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
  g.strokeStyle=color;g.lineWidth=size;g.stroke();
 }
 function line(start,end,color,width){
  const a=project(start),b=project(end);
  // Paint on the turf thins toward the horizon.
  const foreshortening=start[2]===end[2]&&start[1]<.1?min(1,eye/(start[2]-back)):1;
  path(a,b,color,max(.62,a[2]*width*foreshortening));
 }
 function circle(x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();
 }
 function glow(x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,'#ffffff00');
  circle(x,y,r,grad);
 }
 function band(top,low,a,b){
  const grad=g.createLinearGradient(0,top,0,low);
  grad.addColorStop(0,a);grad.addColorStop(1,b);
  return grad;
 }
 function rect(x,y,z,w,d,c){
  shape([[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]].map(project),c);
 }
 // Generate one texture for the spectator stands, keeping spectators in
 // place for all frames of the follow camera.
 const stand=document.createElement('canvas');stand.width=1200;stand.height=164;
 const seats=stand.getContext('2d');
 seats.fillStyle='#202c42';seats.fillRect(0,0,1200,164);
 let seed=217;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let row=0;row<20;row++){
  const y=row*8+4;
  seats.fillStyle='#4b5769';seats.fillRect(0,y+4,1200,2);
  for(let x=3;x<1200;x+=7){
   if(x%125<11||rand()<.12)continue;
   seats.fillStyle=['#e2b052','#162330','#1a3141','#dfbc6c','#d6d8d1','#9f7940'][Math.floor(rand()*6)];
   seats.fillRect(x,y,5,4);
   seats.fillStyle=rand()>.5?'#be8c61':'#78605c';seats.fillRect(x+1,y-3,3,3);
  }
 }
 function background(d,clock){
  g.fillStyle=band(0,y0,'#0b1534','#6272a1');g.fillRect(0,0,w,h);
  for(let k=1;k<48;k++)circle((sin(k*3425)+1)*w/2,abs(sin(k*701.1))*y0,.65,'#fffcda99');
  const dy=(z,y)=>project([0,y,z])[1];
  const horizon=dy(d+24,0);
  g.fillStyle=band(horizon,h,'#33795d','#195033');g.fillRect(0,horizon,w,h-horizon);
  for(let i=0;i<29;i++){
   const a=project([(i-14)*4.4,10+3*sin(i*21)+abs(cos(i))*2,d+45]);
   g.fillStyle='#20314a';g.fillRect(a[0],a[1],a[2]*4.5,horizon-a[1]);
   g.fillStyle='#ffcd7844';g.fillRect(a[0]+a[2]*.8,a[1]+a[2],a[2]*.57,a[2]*.45);
  }
  for(const side of [-1,1]){
   const a=project([side*14,15,d+12]),b=project([side*14,0,d+12]);
   path(a,b,'#152738',.25*a[2]);
   for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)circle(a[0]+i*.63*a[2],a[1]+j*.61*a[2],.25*a[2],'#fffeda');
   glow(a[0],a[1],a[2]*4.7,'#fffbd6cd');
  }
  const low=project([0,1.28,d+4]),high=project([0,9.3,d+14]);
  const width=high[2]*92;
  g.fillStyle='#172332';g.fillRect(0,high[1],w,horizon-high[1]+1);
  g.drawImage(stand,x0-width*.5,high[1],width,low[1]-high[1]);
  g.fillStyle=band(high[1],low[1],'#26304a18','#17212d64');
  g.fillRect(0,high[1],w,low[1]-high[1]);
  g.fillStyle='#ecb65b';g.fillRect(0,high[1]-2,w,2);g.fillRect(0,low[1],w,2);
  for(let j=0;j<25;j++){
   const x=(.5+.495*sin(j*357))*w,hx=high[1]+abs(cos(j*3.79))*(low[1]-high[1]);
   if(sin(j*842+clock*2)>.98)glow(x,hx,7,'#ffffff');
  }
  // Five-yard stripes, hash marks, painted end zone and stadium lettering.
  for(let i=0;i<12;i++){
   const z1=d-9.144-i*4.572,z2=z1-4.572;
   if(z1<=back)break;
   const top=dy(z1,0),bottom=dy(z2,0);
   g.fillStyle=i%2?'#357c50':'#307448';g.fillRect(0,top,w,bottom-top+1);
   line([-25,.002,z1],[25,.002,z1],'#eef4d9ae',.085);
   for(let k=1;k<=4;k++){
    const z=z1-k*.9144;
    if(z<back)continue;
    for(const sign of [-1,1])line([sign*2.27,.003,z],[sign*2.85,.003,z],'#edf2d8a8',.098);
   }
  }
  rect(-25,0,d-9.144,50,9.144,'#192f31');
  line([-25,0,d],[25,0,d],'#efeee2',.14);
  line([-25,0,d-9.144],[25,0,d-9.144],'#efeee2',.14);
  const end=project([0,0,d-4.6]);
  g.save();g.translate(end[0],end[1]);g.scale(1,min(.34,eye*1.8/(d-4.6-back)));g.fillStyle='#dcb870';
  g.font='bold '+(end[2]*3.6)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('VANDERBILT',0,0);g.restore();
  // Side rail and end-zone safety padding.
  for(const sign of [-1,1]){
   for(let j=0;j<2;j++)line([sign*(24.2-j*.4),0,d],[sign*(24.2-j*.4),0,back+.1],'white',.12);
   const p=project([sign*14,.6,d+2.8]);g.fillStyle='#e6bc73';g.font='bold '+p[2]*.71+'px system-ui';g.textAlign='center';g.fillText('ANCHOR DOWN',p[0],p[1]);
  }
  line([0,0,d+1.3],[0,bar,d+1.3],'#d4912b',.24);
  line([0,0,d+1.3],[0,1.76,d+1.3],'#202539',.55);
  line([0,bar,d+1.3],[0,bar,d],'#fdc74e',.22);
  for(const s of [-1,1]){
   line([s*posts,bar,d],[s*posts,12.25,d],'#ffcd31',.163);
   line([s*posts-.04,bar,d],[s*posts-.04,12.25,d],'#fff096',.05);
   const p=project([s*posts,12.25,d]);
   path(p,[p[0]+p[2]*.58,p[1]+p[2]*(.16+.1*sin(5*clock))],'#f58a43',2.8);
  }
  line([-posts-.09,bar,d],[posts+.09,bar,d],'#ffd047',.17);
 }
 function football(point,angle){
  const [x,y,k]=project(point);
  const [bx,by,bk]=project([point[0],0,point[2]]);
  g.save();g.translate(bx,by);g.scale(bk*.15,bk*.039);
  circle(0,0,1,'#081d1c7d');g.restore();
  g.save();g.translate(x,y);g.rotate(-.24+angle);
  const size=max(k,.31*h);
  g.scale(size,size);
  g.beginPath();g.moveTo(0,-.149);
  g.bezierCurveTo(.119,-.098,.119,.098,0,.149);
  g.bezierCurveTo(-.119,.098,-.119,-.098,0,-.149);
  const leather=g.createRadialGradient(-.039,-.04,.001,0,0,.145);
  leather.addColorStop(0,'#dc8645');leather.addColorStop(.46,'#9f441f');leather.addColorStop(.78,'#552516');leather.addColorStop(1,'#331610');
  g.fillStyle=leather;g.fill();g.lineWidth=.003;g.strokeStyle='#34190d';g.stroke();g.clip();
  for(const sign of [-1,1])path([-.081,.096*sign],[.081,.096*sign],'#ffefca',.012);
  path([0,-.15],[0,.15],'#321b14',.004);
  path([-.001,-.059],[-.001,.059],'#f7cd96',.005);
  for(let j=-3;j<=3;j++)path([-.017,j*.016],[.017,j*.016],'#fff8de',.006);
  g.restore();
 }
 return (shot,aim,elapsed,clock)=>{
  const box=canvas.getBoundingClientRect();w=box.width;h=box.height;
  if(w<1||h<1)return;
  const ratio=min(2,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  g.setTransform(ratio,0,0,ratio,0,0);
  const u=max(0,min(1,elapsed/shot.time)),r=u*u*(3-2*u);
  const point=shot.point(max(0,elapsed));
  eye=.705+point[1]*.74*r+1.5*r;
  back=-2.23+shot.distance*r*.59;
  x0=w*.5;f=min(w*.95,h*1.27);y0=h*(.54-.113*r);
  // Track the rising ball and keep even a wide miss inside a phone screen.
  if(elapsed>=0){
   const scale=f/(point[2]-back);
   eye=max(eye,point[1]-(y0-.214*h)/scale);
   const shift=point[0]*scale;
   x0-=Math.sign(shift)*max(0,abs(shift)-w*.383);
  }
  background(shot.distance,clock);
  if(elapsed<0){
   const spot=project([aim*8.7,5.4,shot.distance]);
   const color=shot.hit?'#86ffcb':'#ffdb83';
   const radius=min(14,spot[2]*.51);
   glow(spot[0],spot[1],radius*2.2,shot.hit?'#67ffaeaa':'#ffab427a');
   g.strokeStyle=color;g.lineWidth=2;g.beginPath();g.arc(spot[0],spot[1],radius,0,2*PI);g.stroke();
   circle(spot[0],spot[1],2.9,color);
   for(let i=1;i<11;i++){
    const p=project([aim*8.7*i/11,.015,shot.distance*i/11]);
    circle(p[0],p[1],max(1.25,p[2]*.036),color);
   }
  }else{
   for(let j=1;j<10;j++){
    const stamp=elapsed-j*.015;
    if(stamp<0)break;
    const p=project(shot.point(stamp));circle(p[0],p[1],(1-j*.08)*max(1,p[2]*.046),'#fff3ce75');
   }
  }
  football(point,elapsed<0?0:elapsed*12.4);
 };
}
export function playKick({show,tr,back,done}){
 const doc=document;
 const heading=tr('Under the lights','Malam pertandingan','Bajo las luces');
 const launchText=tr('Kick','Tendang','Patear');
 const prompt=tr('Kick when the moving ring is between the yellow posts.','Tendang saat lingkaran berada di antara kedua tiang kuning.','Patea cuando el aro esté entre los postes amarillos.');
 show('<div class="kickGame"><div class="kickHeading"><div class="eyebrow">FirstBank Stadium</div><h3>'+heading+'</h3></div>'+
 '<div class="kickView"><canvas id="kickPitch"></canvas><div class="kickScore"><span id="kickRound"></span><span id="kickPips"></span></div><div class="kickResult" role="status"></div></div>'+
 '<div class="kickControls"><div class="kickMeter"><i></i><b></b></div><p id="kickInstructions"></p>'+
 '<div class="kickActions"><button class="neutral" id="kickBack">'+tr('Back','Kembali','Volver')+'</button><button id="kickNow" class="primary"></button></div></div></div>', 'kickPanel');
 const root=doc.querySelector('.kickGame'),dialog=root.closest('dialog'),$=q=>root.querySelector(q);
 const canvas=$('#kickPitch'),paint=stadium(canvas),action=$('#kickNow'),meter=$('.kickMeter b'),status=$('.kickResult');
 let phase='aim',started=performance.now(),last=0,frame=0,results=[],shot,aim=0,stopped=false;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const made=()=>results.filter(Boolean).length;
 function cleanup(){
  if(stopped)return;stopped=true;
  cancelAnimationFrame(frame);observer.disconnect();doc.removeEventListener('keydown',key,true);
  dialog.removeEventListener('close',cleanup);
 }
 const observer=new MutationObserver(()=>{if(!root.isConnected||!dialog.open)cleanup()});
 observer.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
 dialog.addEventListener('close',cleanup,{once:true});
 function setRound(){
  phase='aim';aim=-.9;started=performance.now();status.textContent='';
  $('#kickRound').textContent=(results.length+1)+' / 3  ·  '+distances[results.length]+' yd';
  $('#kickInstructions').textContent=prompt;
  action.textContent=launchText;action.disabled=false;
  shot=launch(distances[results.length],aim);
  action.focus({preventScroll:true});
  refreshPips();
 }
 function refreshPips(){
  $('#kickPips').innerHTML=[0,1,2].map(i=>'<i class="'+(results[i]===true?'scored':results[i]===false?'missed':'')+'">'+(results[i]===true?'✓':results[i]===false?'×':'')+'</i>').join('');
  $('#kickPips').setAttribute('aria-label',made()+' / 3');
 }
 function report(){
  phase='result';results.push(shot.hit);
  const complete=results.length===3;
  status.textContent=shot.hit?tr('It’s good!','Masuk!','¡Adentro!'):aim<0?tr('Wide left','Terlalu ke kiri','Desviado a la izquierda'):tr('Wide right','Terlalu ke kanan','Desviado a la derecha');
  refreshPips();
  $('#kickInstructions').textContent=complete?
    (made()+' / 3 · '+(made()===3?tr('Perfect round!','Semuanya masuk!','¡Ronda perfecta!'):tr('Nice practice with the team.','Latihan bersama tim selesai.','Fin de la práctica con el equipo.'))):
    shot.hit?tr('Great timing. Try from farther out.','Waktunya pas. Coba dari jarak yang lebih jauh.','¡Buen ritmo! Prueba desde más lejos.'):
    tr('Watch the center of the meter. Try again.','Perhatikan bagian tengah pengukur, lalu coba lagi.','Fíjate en el centro de la barra e inténtalo otra vez.');
  action.textContent=complete?tr('Finish','Selesai','Terminar'):tr('Next kick','Tendangan berikutnya','Siguiente patada');
  action.disabled=false;action.focus({preventScroll:true});
 }
 function hit(){
  if(stopped||phase==='flight')return;
  if(phase==='result'){
   if(results.length===3){cleanup();done(made());return}
   setRound();last=0;frame=requestAnimationFrame(loop);return;
  }
  phase='flight';started=performance.now();action.disabled=true;
  action.textContent=tr('In flight…','Melambung…','En vuelo…');
 }
 function loop(now){
  if(stopped||!root.isConnected||!dialog.open){cleanup();return}
  const elapsed=max(0,(now-started)/1000);
  if(now-last>=1000/60){
   last=now;
   if(phase==='aim'){
    aim=-.9*cos(elapsed*(reduced?1.08:1.55+results.length*.34));
    shot=launch(distances[results.length],aim);
    meter.style.left=(50+aim*50)+'%';
   }
   const seconds=phase==='aim'?-1:min(shot.time+.18,elapsed*(reduced?3.5:1.12));
   paint(shot,aim,seconds,now/1000);
   if(seconds>=shot.time+.18){report();return}
  }
  frame=requestAnimationFrame(loop);
 }
 function key(e){
  if(e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey||e.target===$('#kickBack')||e.target===dialog.querySelector('.close'))return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)hit();
 }
 doc.addEventListener('keydown',key,true);
 $('#kickBack').onclick=()=>{cleanup();back()};
 action.onclick=hit;
 canvas.onclick=()=>{if(phase==='aim')hit()};
 setRound();frame=requestAnimationFrame(loop);
}
