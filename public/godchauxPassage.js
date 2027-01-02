// Facing east from Google Street View 0XjrIam4TR8tVjCm3EGJdg (March 2026).
// Modelled in bridge metres, with the two returns tied to Godchaux's footprint.
export const brickStart=-66.1, brickEnd=-53.3, brickFace=-73.40, stoneFace=-69.42;
export const brickMaterial='#8b5248', grilleMaterial='#435256';

export function passageDetails(box,lite,floor){
 const panel=(color,u,y,v,width,height,depth)=>box(color,u,floor+y,v,width,height,depth);
 const top=7.15,length=brickEnd-brickStart;
 const sections=lite?8:1;
 for(let i=0;i<sections;i++){
  panel(brickMaterial,brickStart+(i+.5)*length/sections,top/2,brickFace-.35,length/sections,top,.70);
 }
 // The west end is visible across the garden, before the path turns into the passage.
 panel(brickMaterial,brickStart-.03,top/2,brickFace-4.56,.18,top,9.14);
 for(const h of [2.9,6.58]){
  panel('#a39987',(brickStart+brickEnd)/2,h,brickFace+.018,length+.10,.13,.09);
  panel('#a39987',brickStart-.12,h,brickFace-4.50,.09,.13,9.13);
 }
 function sash(u,y,v,west=false){
  const part=(c,dx,dy,out,w,h,d)=>west?panel(c,u-out,y+dy,v+dx,d,h,w):panel(c,u+dx,y+dy,v+out,w,h,d);
  part('#65554b',0,.02,.028,1.05,1.82,.09);
  part('#ddd4c0',0,0,.084,.96,1.74,.065);
  part('#53605d',0,.02,.122,.79,1.51,.025);
  part('#667878',0,.38,.141,.74,.69,.016);
  part('#a7a79a',0,-.36,.14,.72,.67,.018);
  if(!lite)for(let i=0;i<9;i++)part('#95958a',0,-.64+i*.07,.153,.71,.014,.013);
  part('#dfd7c8',0,.02,.156,.83,.057,.042);
  part('#b5a48c',0,-.89,.1,1.08,.097,.18);
 }
 for(const u of [brickStart+1.46,brickStart+4.60,brickStart+7.77]){
  for(const h of [1.07,4.43])sash(u,h,brickFace);
 }
 for(const v of [brickFace-1.85,brickFace-4.9,brickFace-7.87]){
  for(const h of [1.07,4.43])sash(brickStart-.12,h,v,true);
 }
 // Smooth-faced piers, deep-set grilles over opaque spandrels, and paired
 // control joints distinguish the MRB side from the neighbouring brick wing.
 const start=-70.35,end=-30.65,n=10,bay=(end-start)/n;
 for(let i=0;i<n;i++){
  const a=start+i*bay,u=a+bay/2,v=stoneFace;
  panel('#96968f',u,2.48,v+.16,bay+.012,4.96,.38);
  panel('#bbb9af',a+.35,2.49,v-.13,.70,4.98,.56);
  panel('#cbc9be',a+.35,2.53,v-.425,.63,4.83,.045);
  for(const h of [.94,2.66,2.83,4.58])panel('#777974',a+.35,h,v-.45,.68,.023,.028);
  const center=u+.35,w=bay-.79;
  panel('#a1a199',center,.21,v-.09,w,.42,.51);
  panel('#cdcac0',center,.437,v-.13,w+.05,.065,.57);
  panel('#dcdbd1',center,1.15,v+.007,w-.10,1.38,.068);
  panel('#626f73',center,2.98,v-.04,w,2.22,.15);
  panel(grilleMaterial,center,2.98,v-.134,w-.15,2.04,.048);
  if(lite){
   for(let j=1;j<7;j++)panel('#718183',center-w/2+j*w/7,2.98,v-.164,.036,2,.035);
  }
  for(const h of [1.97,3.0,4.04])panel('#89969a',center,h,v-.177,w,.082,.07);
  panel('#889497',center,2.99,v-.174,.082,2.12,.07);
  panel('#c7c6bd',center,4.36,v-.09,w,.51,.32);
  panel('#a3a399',u,4.79,v-.20,bay,.12,.35);
  if(i%2===0){
   panel('#434849',a+.35,3.48,v-.49,.16,.60,.16);
   panel('#d6d5bf',a+.35,3.48,v-.58,.122,.42,.073);
  }
 }
}

// Seamless relief painted once per shared material. Dimensions use metres.
export function passageFinishes(T,canvas){
 function surface(w,h,paint){return new T.MeshLambertMaterial({map:canvas(w,h,paint)})}
 const brick=surface(1024,512,ctx=>{
  let seed=71;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#b3a18d';ctx.fillRect(0,0,1024,512);
  for(let r=0;r<16;r++)for(let col=-1;col<8;col++){
   const x=col*128+(r%2)*64,y=r*32,d=Math.floor(rnd()*27);
   const burnt=rnd()<.15?18:0,top=1+Math.floor(rnd()*2);
   ctx.fillStyle='rgb('+(124+d-burnt)+','+(68+d-burnt*.55)+','+(56+d-burnt*.24)+')';
   ctx.fillRect(x+2,y+top,125,30-top);
   for(let fleck=0;fleck<24;fleck++){
    ctx.fillStyle=fleck%3?'#492c2527':'#d49e792f';
    ctx.fillRect(x+4+rnd()*106,y+top+rnd()*23,2+rnd()*14,1+rnd()*2)
   }
   ctx.fillStyle='#593e3850';ctx.fillRect(x+2,y+28,124,2);
  }
  for(let i=0;i<49000;i++){ctx.fillStyle=i%2?'#45363228':'#e2ccae35';ctx.fillRect(rnd()*1024,rnd()*512,rnd()*4+.6,rnd()*1.8+.5)}
 });
 const grille=surface(128,128,ctx=>{
  ctx.fillStyle='#283639';ctx.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){
   ctx.fillStyle='#65747a';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+32,y);ctx.lineTo(x+16,y+16);ctx.fill();
   ctx.fillStyle='#788288';ctx.beginPath();ctx.moveTo(x+32,y);ctx.lineTo(x+32,y+32);ctx.lineTo(x+16,y+16);ctx.fill();
   ctx.fillStyle='#333d40';ctx.beginPath();ctx.moveTo(x,y+32);ctx.lineTo(x+32,y+32);ctx.lineTo(x+16,y+16);ctx.fill();
   ctx.fillStyle='#414f51';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+32);ctx.lineTo(x+16,y+16);ctx.fill();
  }
 });
 const limestone=surface(512,512,ctx=>{
  let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#c9c6b9';ctx.fillRect(0,0,512,512);
  for(let i=0;i<19000;i++){
   ctx.fillStyle=i%3?'#928c7c2c':'#f6f1dc51';
   ctx.fillRect(rand()*512,rand()*512,.7+rand()*2,.55+rand()*1.3)
  }
 });
 return new Map([['#cbc9be',{material:limestone,sx:1.4,sy:1.4}],[brickMaterial,{material:brick,sx:2.05,sy:1.14}],[grilleMaterial,{material:grille,sx:.59,sy:.60}]]);
}
