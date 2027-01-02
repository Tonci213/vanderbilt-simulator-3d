// The illustration and moving low-power rider share the colours of the
// full-size rig. Torso art uses the badge coordinate system, feet use
// individual offsets so that they stay attached through a stride.
import {shoes,packs} from './gear.js';
const ink='#1c2533',milk='#fff5db',brass='#ebbb76';
const open=k=>['flip','clog','sandal','slide'].includes(k);
export function bagArt({line,solid,dot},wear,front){
 if(!wear.bag)return;
 const {color:c,accent:a,kind}=packs[wear.pack];
 const mirror=front?0:1;
 if(kind==='backpack'){
  if(front){
   line('M9 47Q13 54 11 65M39 47Q35 54 37 65',c,4.3);
   line('M10 59H13M35 59H38',a,1.8);
   return;
  }
  const square=wear.pack===2||wear.pack===6;
  line('M19 48Q24 39 29 48',c,2.7);
  const outline=square?'M11 51Q11 47 16 47H32Q37 47 37 51V72Q37 76 33 76H15Q11 76 11 72Z':'M10 60Q10 46 24 46Q38 46 38 60V72Q37 76 31 76H17Q11 76 10 72Z';
  solid(outline,c);line(outline,ink,1.3,.7);
  solid('M14 64Q24 62 34 64V73H14Z',milk,.2);line('M15 66H33',ink);
  if(wear.pack===2){dot(24,54,4,4,milk);dot(24,54,3,3,a)}
  else if(wear.pack===6){line('M17 48V70M31 48V70',a,2.4);line('M17 60V63M31 60V63',brass,3)}
  else if(wear.pack===1){line('M17 56L31 64L17 68M31 56L17 64L31 68',a,1.3);line('M21 52H27',milk,2)}
  else{solid('M19 53H29V59H19Z',a);line('M21 55H27',c,1.5);line('M21 57H27',ink,1)}
  return;
 }
 if(kind==='tote'){
  line(front?'M6 67Q9 58 12 45L15 65':'M42 67Q39 58 36 45L33 65',a,2.6);
  const outline=front?'M-2 63H19L17 80H0Z':'M29 63H50L48 80H31Z';
  solid(outline,c);line(outline,ink,1.1);
  line(front?'M0 64H17':'M31 64H48',a,2.3);
  dot(front?8:40,66,2,2,brass);
  return;
 }
 line(front?'M36 45L8 72':'M12 45L40 72',c,kind==='satchel'?2.5:3.8);
 line(front?'M28 50L31 53':'M20 50L17 53',a,1.8);
 if(kind==='sling'){
  if(!front)return;
  const shape='M10 61L24 50Q30 47 32 56L18 69Q9 72 10 61Z';
  solid(shape,c);line(shape,ink,1.1);line('M14 62L25 54',ink,1.4);line('M14 60L16 62',a,1.5);
  return;
 }
 const x=mirror?38:10;
 if(kind==='duffel'){
  const outline=front?'M-3 68Q9 64 21 68V81H-3Z':'M27 68Q39 64 51 68V81H27Z';
  solid(outline,c);line(outline,ink,1);
  line(front?'M3 68V80M15 68V80':'M33 68V80M45 68V80',a,1.8);
  line('M'+(x-3)+' 74h5',a,1.5);
 }else{
  const outline=front?'M0 66H20V79H0Z':'M28 66H48V79H28Z';
  solid(outline,c);line(outline,ink,1);line(front?'M0 70Q10 77 20 70':'M28 70Q38 77 48 70',a,1.2);
  dot(x,73,1.6,1.6,brass);
 }
}
export function shoeArt({solid,line},wear,skin){
 const {color:c,accent:a,sole,kind}=shoes[wear.shoe];
 const sandal=open(kind),boot=kind==='boot'||kind==='high';
 if(boot){line('M15 101V107M34 101V107',c,12);line('M10 99H20M29 99H39',a,1.6)}
 else if(!sandal&&(wear.bottom==='skirt'||wear.bottom==='shorts'||wear.bottom==='skort'||wear.bottom==='boardshorts'))line('M15 102V108M34 102V108',milk,11);
 const shape=sandal?'M21 114H2Q1 109 14 106H21ZM28 114H47Q47 109 34 106H28Z':'M21 114H2Q1 105 14 104H21ZM28 114H47Q47 105 34 104H28Z';
 solid(shape,sandal&&kind!=='clog'?skin:c);line(shape,ink,1.2);
 line('M3 113H20M29 113H46',sole,2);
 if(kind==='flip')line('M5 112L10 109L14 111M44 112L39 109L35 111',c,1.8);
 else if(kind==='clog')line('M9 110h.2m3-1h.2m3 1h.2M34 110h.2m3-1h.2m3 1h.2',a,1.8);
 else if(sandal){line('M8 109V112M14 107V112M41 109V112M35 107V112',c,3.2);line('M14 108h.3M35 108h.3',a,2)}
 else{
  line('M10 106L13 109M14 105L17 108M38 106L35 109M34 105L31 108',kind==='boot'?a:milk,1.35);
  line('M16 110L19 108M33 110L30 108',a,1.6);
  if(wear.shoe===2)line('M5 110h2m1-2h2M44 110h-2m-1-2h-2',a,2)
 }
}
export function liveShoe(block,wear,dx,dy,skin,bare,side,oval=(x,y,w,h,color)=>block(x-w,y-h,2*w,2*h,color)){
 const {color:c,accent:a,sole,kind}=shoes[wear.shoe];
 const sandal=open(kind),heel=kind==='boot'||kind==='high';
 if(bare&&!sandal)block(dx-4,-13+dy,8,7,milk);
 if(heel)block(dx-5,-13+dy,10,8,c);
 const toe=dx-side*.65;
 oval(toe,-2.55+dy,5.05,1.58,sole);
 oval(toe,-4.35+dy,4.85,2.34,sandal&&kind!=='clog'?skin:c);
 oval(dx,-6.15+dy,3.65,2.15,sandal&&kind!=='clog'?skin:c);
 if(sandal&&kind!=='clog'){
  block(dx-5,-6+dy,10,1.6,c);
  if(kind!=='flip')block(dx-3,-8+dy,6,1.5,c);
 }else{
  block(dx-3,-6+dy,6,1.3,a);
  block(dx+side*3,-5+dy,2,2,a);
 }
}
