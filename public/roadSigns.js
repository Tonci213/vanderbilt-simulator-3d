// Original sign artwork on a shared texture sheet. Fixed UVs let the countdown
// change without allocating a material, a texture or a DOM node each second.
import {approaches} from './roadControls.js';
const symbols=['white','pool','STOP','YIELD','BACK8','BACK3','one','oneBack','noEntry','noRed','hand','walk','push'];
for(let i=0;i<=78;i++)symbols.push('count:'+i);
for(let i=1;i<=7;i++)symbols.push('turn:'+i);
for(const l of approaches){for(const s of [l.cross,l.road])if(s)symbols.push('street:'+s);if(l.mph)symbols.push('speed:'+l.mph)}
const names=[...new Set(symbols)],index=new Map(names.map((s,i)=>[s,i]));
const W=192,H=108,cols=16,rows=Math.ceil(names.length/cols);
export function signCell(label){
 const n=index.get(label)??0;
 return [(n%cols)*W,Math.floor(n/cols)*H,W,H]
}
export function signUV(label){
 const [x,y,w,h]=signCell(label),sx=cols*W,sy=rows*H;
 return [[(x+1)/sx,1-(y+h-1)/sy],[(x+w-1)/sx,1-(y+h-1)/sy],[(x+w-1)/sx,1-(y+1)/sy],[(x+1)/sx,1-(y+1)/sy]]
}
let sheet;
export function signAtlas(){
 if(sheet)return sheet;
 sheet=document.createElement('canvas');sheet.width=cols*W;sheet.height=rows*H;
 const g=sheet.getContext('2d');
 function paint(name){
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function text(s,x,y,h,c='#fff',w=176){g.fillStyle=c;g.font='bold '+h+'px Arial, sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y,w)}
  function path(pts,fill,stroke,line=2){
   g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=fill;g.fill();
   if(stroke){g.lineWidth=line;g.strokeStyle=stroke;g.stroke()}
  }
  const white='#f4f2e7',black='#24292a',red='#ba322e';
  if(name==='white'){rect(0,0,W,H,'#fff');return}
  if(name==='pool'){
   g.save();g.translate(96,54);g.scale(96,54);const gradient=g.createRadialGradient(0,0,0,0,0,1);
   gradient.addColorStop(0,'rgba(255,220,149,.43)');gradient.addColorStop(.5,'rgba(245,210,141,.19)');gradient.addColorStop(1,'rgba(255,215,133,0)');
   rect(-1,-1,2,2,gradient);g.restore();return
  }
  if(name==='STOP'||name==='BACK8'){
   path(Array.from({length:8},(_,i)=>[96+99*Math.cos((i+.5)*Math.PI/4),54+55*Math.sin((i+.5)*Math.PI/4)]),name==='STOP'?red:'#878c87',white,3.5);
   if(name==='STOP')text('STOP',96,55,47,white);return
  }
  if(name==='YIELD'||name==='BACK3'){path([[6,4],[186,4],[96,104]],name==='YIELD'?red:'#878c87');
   if(name==='YIELD'){path([[29,15],[163,15],[96,86]],white);text('YIELD',96,36,22,red,82)}return
  }
  if(name.startsWith('street:')){rect(0,0,W,H,'#1b6253');g.strokeStyle='#e8eadb';g.lineWidth=3;g.strokeRect(3,3,186,102);text(name.slice(7),96,57,70,white,178);return}
  if(name==='walk'||name==='hand'||name.startsWith('count:')){
   rect(0,0,W,H,'#171e20');const walk=name==='walk',c=walk?'#e8fbef':'#fc8d34',cx=name.startsWith('count:')?52:96;
   g.save();g.translate(cx,2);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=8;g.lineCap='round';g.lineJoin='round';
   if(walk){
    g.beginPath();g.arc(7,15,8,0,7);g.fill();
    for(const line of [[[4,29],[-4,52],[-12,68],[-27,88]],[[0,51],[13,67],[23,89]],[[3,30],[14,43],[30,46]],[[2,32],[-13,36],[-23,51]]]){
     g.beginPath();g.moveTo(...line[0]);for(const p of line.slice(1))g.lineTo(...p);g.stroke()
    }
   }else{
    path([[-21,48],[-20,36],[19,36],[23,48],[21,71],[12,86],[-12,86],[-30,64],[-35,48],[-31,44],[-25,48],[-18,55]],c);
    for(let i=0;i<4;i++){g.beginPath();g.moveTo(-16+i*10,49);g.lineTo(-16+i*10,[21,13,16,24][i]);g.stroke()}
   }g.restore();if(name.startsWith('count:'))text(name.slice(6),137,54,65,c,74);return
  }
  rect(0,0,W,H,white);g.strokeStyle=black;g.lineWidth=3;g.strokeRect(3,3,186,102);
  if(name.startsWith('speed:')){text('SPEED LIMIT',96,21,20,black);text(name.slice(6),96,72,68,black);return}
  if(name==='push'){text('PUSH',96,24,32,black);text('BUTTON',96,56,26,black);text('FOR WALK',96,84,19,black);return}
  if(name==='noRed'){text('NO TURN',96,32,32,black);text('ON RED',96,78,34,black);return}
  if(name==='one'||name==='oneBack'){
   g.save();if(name==='oneBack'){g.translate(W,0);g.scale(-1,1)}
   path([[11,29],[131,29],[131,13],[180,53],[131,95],[131,78],[11,78]],black);g.restore();text('ONE WAY',name==='one'?77:115,54,29,white,112);return
  }
  if(name==='noEntry'){g.fillStyle=red;g.beginPath();g.ellipse(96,54,88,50,0,0,7);g.fill();rect(35,43,122,18,white);text('DO NOT',96,25,18,white);text('ENTER',96,80,18,white);return}
  if(name.startsWith('turn:')){
   const k=Number(name.split(':')[1]),left=k===1||k===7,straight=k===5||k===6;
   const label=['','NO LEFT TURN','NO RIGHT TURN','NO U TURN','RIGHT ONLY','STRAIGHT ONLY','MUST TURN','LEFT ONLY'][k];
   g.save();g.translate(96,1);if(left)g.scale(-1,1);
   if(straight)path([[-7,74],[-7,31],[-22,31],[0,8],[22,31],[7,31],[7,74]],black);
   else if(k===3){g.lineWidth=10;g.strokeStyle=black;g.beginPath();g.moveTo(16,70);g.lineTo(16,38);g.bezierCurveTo(16,14,-23,13,-23,39);g.lineTo(-23,51);g.stroke();path([[-35,48],[-11,48],[-23,64]],black)}
   else path([[-18,74],[-18,33],[-10,26],[16,26],[16,13],[39,33],[16,54],[16,40],[-3,40],[-3,74]],black);
   if(k<=3||k===6){g.strokeStyle=red;g.lineWidth=5;g.beginPath();g.ellipse(0,42,36,35,0,0,7);g.moveTo(-25,17);g.lineTo(26,69);g.stroke()}
   g.restore();text(label,96,92,18,black)
  }
 }
 for(const label of names){const [x,y]=signCell(label);g.save();g.translate(x,y);paint(label);g.restore()}
 return sheet
}
