const cell=32,frames=8;
let sheet;
export function seasonSheet(){
  if(sheet)return sheet;
  sheet=document.createElement('canvas');sheet.width=cell*frames;sheet.height=cell*2;
  const g=sheet.getContext('2d');
  for(let row=0;row<2;row++)for(let frame=0;frame<frames;frame++){
    const theta=frame*Math.PI*2/frames,fold=Math.cos(theta);
    g.save();g.translate(frame*cell+16,row*cell+16);
    g.rotate(Math.sin(theta)*.32);g.scale(.28+.72*Math.abs(fold),1);
    g.fillStyle=row?(fold>0?'#ffe3e8':'#e89dbb'):(fold>0?'#e6a542':'#ba7130');
    g.beginPath();g.moveTo(0,13);
    if(row){g.bezierCurveTo(-15,-1,-9,-14,-2,-10);g.quadraticCurveTo(1,-7,4,-12);g.bezierCurveTo(14,-11,10,5,0,13);}
    else {g.bezierCurveTo(-6,8,-12,-2,-6,-7);g.quadraticCurveTo(-1,-7,3,-14);g.bezierCurveTo(11,-6,9,4,0,13);}
    g.fill();g.beginPath();g.moveTo(0,13);g.quadraticCurveTo(3,3,1,-7);
    g.strokeStyle=row?'#c47f9c':'#865733';g.lineWidth=1.15;g.stroke();g.restore();
  }
  return sheet;
}
export function drawSeasonSprite(g,petal,time,phase,x,y,size){
  const index=Math.floor(time*8+phase*8)%frames;
  g.drawImage(seasonSheet(),cell*index,petal?cell:0,cell,cell,x-size,y-size,size*2,size*2);
}
