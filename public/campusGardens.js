// Lawn pockets beside mapped walks. The same beds and planting positions
// are used by the 3D and Canvas worlds.
export const gardenCenters=[
 [33,-361],[23,-370],[36,-375],[471,232],[466,221],[479,220],
 [-390,392],[-402,391],[-378,394],[461,435],[449,437],[452,425],
 [614,356],[602,358],[626,356]
];
export const newTrees=gardenCenters.filter((_,i)=>i%3===2&&i!==2).map(([x,z],i)=>[x,z,7.4+i*.7]);
const colors=['#bc5969','#f3be55','#a78ac6','#fff1cf'];
export function plantBeds(draw,start){
 for(const [i,[x,z]] of gardenCenters.entries()){
  start?.(x,z);
  const angle=i*1.9,cs=Math.cos(angle),sn=Math.sin(angle);
  function pt(u,v,h){return [x+cs*u-sn*v,h,z+sn*u+cs*v]}
  function oval(u,v,w,d,h,color){
   const ring=Array.from({length:18},(_,j)=>pt(u+Math.cos(j*Math.PI/9)*w,v+Math.sin(j*Math.PI/9)*d,h));
   draw(ring,color)
  }
  oval(0,0,2.95,1.67,.035,'#769957');
  oval(0,0,2.65,1.32,.057,'#a39376');
  oval(0,0,2.51,1.19,.067,'#654c39');
  // Ornamental grass behind clumps of low flowers.
  for(let j=0;j<7;j++){
   const u=(j-3)*.58,v=.39*Math.sin(j*.88);
   for(let k=0;k<7;k++){
    const a=k*2.4+j,dx=Math.cos(a),dz=Math.sin(a);
    draw([pt(u-dz*.09,v+dx*.09,.07),pt(u+dz*.09,v-dx*.09,.07),pt(u+dx*.39,v+dz*.39,.44+.22*Math.sin(k))],k%3?'#648952':'#95ab65')
   }
   if(i%3===2)continue;
   for(let k=0;k<3;k++){
    const fu=u+.2*Math.cos(k*2.15),fv=v-.38+.15*Math.sin(k*2.15),y=.36+k*.054;
    draw([pt(fu-.022,fv,.07),pt(fu+.022,fv,.07),pt(fu+.022,fv,y),pt(fu-.022,fv,y)],'#698353');
    for(let n=0;n<4;n++){
     const a=n*Math.PI/2,dx=.12*Math.cos(a),dz=.12*Math.sin(a);
     draw([pt(fu,fv,y-.025),pt(fu+dx*.7-dz*.53,fv+dz*.7+dx*.53,y+.018),pt(fu+dx,fv+dz,y+.046),pt(fu+dx*.7+dz*.53,fv+dz*.7-dx*.53,y+.018)],colors[(i+Math.floor(j/3))%4])
    }
    oval(fu,fv,.039,.039,y+.016,'#eeb74c')
   }
  }
 }
}
