// Geometry shared by the badge, wardrobe fallback and low-power campus renderer.
// Only fixed catalogue colours and internally authored paths are drawn here.
import {skinColors,hairColors,outfitColors,resolveWear} from './looks.js';
import {shoeArt,bagArt} from './gearArt.js';
import {campusPrint} from './campusPrint.js';

const ink='#1a2132',milk='#fff4df',gold='#ffd17b',glint='#ffffff',shadow='#231532';
const pathCache=new Map();
function paint(g){
 const alpha=g?g.globalAlpha:1;
 let svg='';
 function draw(d,fill,stroke,width,opacity){
  if(!g){
   svg+='<path d="'+d+'" fill="'+(fill||'none')+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'"':'')+(opacity<1?' opacity="'+opacity+'"':'')+'/>';
   return
  }
  let path=pathCache.get(d);
  if(!path){
   path=new Path2D(d);
   if(pathCache.size>=350)pathCache.clear();
   pathCache.set(d,path)
  }
  g.globalAlpha=alpha*opacity;
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(path)}
 }
 return {
  solid:(d,c,a=1)=>draw(d,c,null,0,a),
  line:(d,c,w=1,a=1)=>draw(d,null,c,w,a),
  dot:(x,y,rx,ry,c,a=1)=>draw('M'+(x-rx)+' '+y+'a'+rx+' '+ry+' 0 1 0 '+rx*2+' 0a'+rx+' '+ry+' 0 1 0 '+(-rx*2)+' 0Z',c,null,0,a),
  svg:()=>'<g stroke-linejoin="round" stroke-linecap="round">'+svg+'</g>'
 }
}

const waves='M9 39Q1 40 5 32C9 26 1 24 7 15Q12 6 24 7Q38 6 42 19C46 26 39 29 44 35Q46 40 39 40L36 44L10 43Z';
const loose='M9 31C3 21 5 5 24 7Q45 7 39 31L35 23Q27 21 23 13Q21 20 12 23L12 30Z';
const part='M9 31Q3 8 24 8Q45 7 38 31L35 19Q28 17 24 12Q23 16 13 20L12 30Z';
const bangs='M9 31Q3 7 24 7Q45 7 39 31L35 22L30 21L28 16L29 22L20 22L18 19L18 22L12 22L12 30Z';
const bob='M5 32Q3 6 24 7Q45 6 42 32L45 33Q41 38 36 36H12Q6 38 3 32Z';
const side='M10 30Q3 15 13 10Q21 5 28 8Q42 8 38 29L35 20L30 19L32 15Q26 22 17 21Q20 20 20 17L12 24Z';
const buzz='M10 25Q6 9 24 9Q42 9 38 25L35 19Q32 15 24 16Q16 15 13 19Z';
const swept='M10 28Q6 17 10 11Q15 6 26 7Q30 8 36 4C43 9 40 20 37 28L35 19Q29 23 21 20Q25 20 27 17Q16 19 12 24Z';
const up='M10 27L8 18Q7 12 10 12Q9 9 13 8Q11 5 15 6L14 3Q18 6 21 5Q25 3 27 5Q31 1 34 6Q38 5 39 9Q44 13 37 27L35 17Q24 14 13 18Z';
const low='M8 27Q4 8 23 8Q40 6 39 28L35 21Q29 19 27 15Q19 21 13 22Z';
const slick='M10 27Q4 9 23 8Q42 7 38 27L35 20Q25 13 14 18L12 23Z';
const pomp='M10 26Q6 15 10 12Q6 8 14 5Q26-1 37 6Q43 11 37 26L35 18Q28 14 14 16Z';
const tousled='M8 32Q3 25 7 20L4 22Q4 12 12 9L9 8Q15 4 23 6L22 3Q32 2 37 9L40 7Q45 15 41 21Q45 27 41 32L37 27L34 17Q31 20 25 21L27 17Q22 22 13 22L11 30Z';
const high='M10 28Q6 8 24 9Q42 8 38 28L35 19Q34 13 28 15Q24 17 19 15Q13 14 13 20Z';
const sideWaves='M7 34C2 23 6 4 27 6Q40 6 41 26L38 32Q35 19 29 14Q20 22 12 22L11 32Z';
const hairline=[swept,low,null,loose,buzz,loose,buzz,up,part,bangs,buzz,buzz,bangs,side,buzz,low,loose,
 slick,pomp,buzz,part,loose,part,slick,tousled,buzz,part,high,sideWaves,slick];
const irises=['#68412e','#af702e','#728147','#436da1','#707e91'];
const heads=[
 'M10 25Q10 10 24 10Q38 10 38 25Q38 36 31 40Q24 44 17 40Q10 36 10 25Z',
 'M9 26Q9 10 24 10Q39 10 39 26Q39 42 24 42Q9 42 9 26Z',
 'M11 25Q11 10 24 10Q37 10 37 25Q37 35 27 41Q24 43 21 41Q11 35 11 25Z',
 'M10 31V22Q10 10 24 10Q38 10 38 22V31Q38 42 30 42H18Q10 42 10 31Z'
];
// Follow the jaw contour of each head, even with the narrow chin selected.
const beards=[
 'M10 25Q14 34 20 34Q24 33 28 34Q34 34 38 25Q38 36 31 40Q24 44 17 40Q10 36 10 25Z',
 'M9 26Q14 34 20 34Q24 33 28 34Q34 34 39 26Q39 42 24 42Q9 42 9 26Z',
 'M11 25Q14 34 20 34Q24 33 28 34Q34 34 37 25Q37 35 27 41Q24 43 21 41Q11 35 11 25Z',
 'M10 26Q14 34 20 34Q24 33 28 34Q34 34 38 26V31Q38 42 30 42H18Q10 42 10 31Z'
];
function faceArt(p,hair,visible,helmet,talking,g,fullLength=false){
 const art=paint(g),{solid,line,dot}=art;
 const h=hairColors[p.hairColor]||hairColors[0],s=skinColors[p.skin]||skinColors[2],female=p.gender==='female';
 const style=Number.isInteger(hair)&&hair>=0&&hair<hairline.length?hair:0;
 const cap=outfitColors[p.capColor]||(style===6?'#777548':outfitColors[p.outfit]||'#6a8e98');
 const shape=heads[p.faceShape||0]||heads[0];
 if([5,6,16,21,25,26,28].includes(style))solid(waves,h);
 if(style===17||style===29){
  const x=visible?(style===17?34:13):24;
  dot(x,35,style===17?6.4:8,6.5,h);
  line('M'+(x-4)+' 34q4-4 8-2',glint,1.2,.2)
 }
 if(style===23||style===22){
  solid('M8 24Q12 35 4 34Q7 40 16 38H33Q41 39 44 33Q37 35 39 25Z',h);
  line('M9 36q1 1 4-1M35 35q3 2 5 0',glint,1,.22)
 }
 if(style===26)for(const x of [8,40])for(let i=0;i<5;i++){
  const y=18+i*5;
  dot(x+(i%2?1:-1),y,4.6,5,h);
  line('M'+(x-2)+' '+y+'q0-4 3-2q2 2 0 3',glint,1,.16);
 }
 if(style===3)solid('M5 42C12 32 0 9 23 9Q40 6 41 31Q40 36 43 43Q36 49 26 43Q12 48 5 42Z',h);
 if(style===9)solid(bob,h);
 if(style===8||style===12)solid('M7 46Q4 20 10 13Q22 2 36 10Q41 13 42 46Q32 44 7 46Z',h);
 if([16,21,25,28].includes(style))solid('M8 24C2 33 9 36 3 43Q4 47 11 45L16 46L36 46Q44 47 46 42C39 44 45 35 40 26Z',h);
 if(style===1&&!helmet){dot(25,9,8.3,8,h);line('M20 6Q24 2 28 5',glint,1.8,.15);line('M18 13Q24 11 31 13',gold,2)}
 if(style===11||style===15||(style===4&&female)){
  solid('M31 23Q41 19 42 34Q42 40 45 43Q29 45 30 32Z',h);
  if(style===11)for(let i=0;i<7;i++)dot(37+(i%2)*1.7,25+2.8*i,4.2,3.1,h);
  line('M35 29Q34 36 40 40',glint,1.6,.17)
 }
 for(const x of [11,37]){
  dot(x,28,3.8,4.2,s);dot(x,28.5,2.25,2.55,'#9d403b',.35)
 }
 solid(shape,visible?s:h);
 if(visible){
  solid('M12 24Q14 37 25 40Q13 39 12 24Z',shadow,.12);
  for(const x of [15,33])dot(x,32,2.7,1.25,'#cd624f',.35);
  if(p.beard){
   solid(beards[p.faceShape]||beards[0],h,p.beard===2?.82:.35);
   line('M19 34Q21 32 23 33M25 33Q27 32 29 34',h,p.beard===2?1.6:1.05,.86)
  }
  if(!p.shades){
   for(const x of [17.6,30.4]){
    const sign=x>24?1:-1;
    line('M'+(x-3)+' 22q3-1.6 6 0',h,female?1.3:1.8);
    const ry=p.eyes===1?1.19:p.eyes===2?.7:1;
    dot(x,27.1,3.17,3.35*ry,'#fff8ee');dot(x,27,2.45,2.96*ry,irises[p.iris]||irises[0]);dot(x,27,1.46,2.11*ry,'#1c151b');
    dot(x+.66,27-1.1*ry,.84,.84,glint);dot(x-.75,27+1.2*ry,.35,.35,milk);
    if(female)line('M'+(x-2.8*sign)+' '+(27-1.3*ry)+'q'+(sign*2.4)+' '+(-4.2*ry)+' '+(sign*5.8)+' -.2l'+(sign*1.4)+' -1.45',h,1.05)
   }
  }
  line('M24 28L23 31L25 31',shadow,.85,.27);
  const lip=p.beard?'#351921':'#70302f';
  if(p.smile===2&&!talking)line('M20.6 35Q24 36.7 27.4 35',lip,1.15);
  else{
   solid(talking?'M19 35Q24 36 29 35Q28 40 24 40Q20 40 19 35':p.smile===1?'M17.5 33.7Q24 35.4 30.5 33.7Q24 44 17.5 33.7':'M19 34Q24 36 29 34Q24 41 19 34',lip);
   solid(p.smile===1&&!talking?'M18.8 34.2Q24 35.5 29.2 34.2Q24 40 18.8 34.2':'M20 34.6Q24 35.8 28 34.6Q24 38.4 20 34.6',glint)
  }
 }
 if(style===2){
  for(const [x,y,r] of [[11,18,6],[15,13,6],[22,12,7],[30,12,6],[36,16,6],[37,21,5],[11,23,5],[19,17,5],[27,16,6]])dot(x,y,r,r,h)
 }else solid(hairline[style],h);
 if(style===20){
  for(const x of [10,38]){
   for(let i=0;i<7;i++){
    const y=28+i*2.3,a=x+(i%2?.6:-.6);
    dot(a,y,3.7-.23*i,2.8,h);
    line('M'+(a-1.8)+' '+y+'l3 -1.4',glint,.96,.23)
   }
   dot(x,44,1.75,2.5,h);
   line('M'+(x-1.5)+' 43h3',gold,1.55)
  }
 }else if(style===19){
  for(let i=0;i<9;i++){
   const x=10+i*3.5,y=10+(i-4)**2*.24;
   dot(x,y,3.2,3.8,h);dot(x,y+3,2.9,3.1,h);
   line('M'+(x-2)+' '+y+'q1-3 3-1q1 2-1 2',glint,.9,.2)
  }
 }else if(style===18){
  line('M10 13Q14 4 27 5M12 14Q22 4 34 8M20 13Q28 9 36 11',glint,1.5,.17)
 }else if([17,23,29].includes(style)){
  line('M11 19Q14 11 28 10M14 16Q24 10 32 13M26 15Q35 15 37 21',glint,1.25,.17);
  if(style===29)line('M12 21Q9 26 12 28M36 21Q39 28 35 29',h,1.5)
 }else if(style===10){
  for(let i=0;i<8;i++)dot(10+i*4,10+Math.pow(i-3.5,2)*.25,3.2+(i%2)*.7,4.6,h);
  line('M14 11q2-4 4 0m4-2q2-3 4 0m4 0q2-3 4 0',glint,1.6,.14)
 }else if(style===11){
  for(let i=0;i<7;i++){
   const x=11+i*4.3;
   line('M'+x+' '+(17+Math.abs(i-3)*.92)+' Q'+(24+(i-3)*4)+' 8 24 9',glint,1.2,.28)
  }
 }else if(style===7){line('M14 15L11 10M18 13L17 9M24 12L23 8M28 13L31 8M33 14L36 9',glint,1.5,.18)}
 else if([8,9,12,16,5,3].includes(style)){
  line('M9 32C7 24 7 11 19 10M30 10Q41 15 39 30',glint,1.4,.17)
 }else if(style!==14)line('M13 14Q17 9 24 10',glint,1.55,.16);
 if([4,6,25].includes(style)&&!helmet){
  const back=style===6?visible:!visible;
  if(!back)solid('M5 20Q26 16 43 20Q37 26 8 23Z','#393a40');
  solid('M8 20Q6 5 23 5Q39 5 40 20Z',cap);
  solid('M8 20Q7 8 23 5Q14 8 15 20Z',shadow,.21);
  dot(24,5,2.3,1.25,cap);
  line('M24 6Q20 10 20 19M25 6Q30 10 31 19M9 19H39',ink,.8,.34);
  if(back){
   solid('M17 20Q18 10 24 11Q31 11 31 20Z',h);
   line('M17 19H31',cap,2.4);line('M27 17H30V20H27Z',milk,.88)
  }else line('M6 21Q24 19 42 21',cap,2.8)
 }
 if(style===21&&!helmet){
  solid('M8 17L12 8Q24 4 36 8L40 17L47 23Q44 26 37 25L34 21Q22 18 11 24Q6 26 1 23Z',cap);
  line('M8 17Q23 13 40 17M5 22Q24 14 43 22',ink,1.2,.4);
  line('M14 10Q21 8 32 10',glint,1.25,.48)
 }
 if(style===22&&!helmet){
  solid('M6 14L2 9L14 5L27 3L43 7L46 12L40 16L37 20Q24 16 11 20Z',cap);
  line('M6 14Q25 10 40 16',glint,1.2,.2);
  line('M25 7L42 11L43 21',gold,.85);
  dot(25,7,1.6,1.15,gold);solid('M43 18L46 26H41Z',gold)
 }
 if([16,21,25,28].includes(style)&&visible&&fullLength){
  solid('M8 21Q7 33 12 38T10 51Q18 49 17 44C16 38 10 36 11 20ZM38 19Q41 32 36 39Q33 45 40 50Q29 49 32 42Q37 29 36 23Z',h);
  line('M9 31Q15 40 14 45M39 33Q33 43 36 46',glint,1.2,.18)
 }
 if(visible){
  if(p.hoops)line('M10 30C3 33 13 42 12 32M38 30C45 33 35 42 36 32',gold,1.25);
  if(p.glasses||p.shades){
   for(const x of [17.4,30.6]){
    const path='M'+(x-5.7)+(p.frame===1?' 27a5.7 5.7 0 1 0 11.4 0a5.7 5.7 0 1 0 -11.4 0Z':
      p.frame===2?' 23h11.4v6q0 2-2 2h-7.4q-2 0-2-2Z':' 23.2q5.6-1.45 11.4 0v3.1q0 5.85-5.6 5.85t-5.8-5.85Z');
    if(p.shades)solid(path,ink);
    line(path,p.shades&&p.frame===1?gold:ink,p.shades?1.65:1.18);
    line('M'+(x+1.5)+' 24l2.2 1.1',glint,1.1,.72)
   }
   line('M10 24H12M23.2 25q.8-1.1 1.6 0M36 24h2',ink,1.5)
  }
 }
 return g?'':art.svg()
}
export function portrait(p,hair=p.hair,small=false){
 return faceArt(small?{...p,glasses:false,shades:false}:p,hair,true,false,false,null)
}

export const sleeveless=top=>top==='tank'||top==='vandyjersey';
export const shortSleeve=top=>sleeveless(top)||['summer','polo','striped','shirt','jersey','batik','cabana','blouse','vandytee','vest'].includes(top);
const lettering=(text,y,w,h,arch=0)=>campusPrint(text,arch).map(([x,j,a,b])=>
 'M'+(24+x*w)+' '+(y+j*h)+'h'+a*w+'v'+b*h+'h-'+a*w+'Z').join('');
const nameprint=lettering('VANDERBILT',52,.6,.71,2);
const college23=lettering('23',59,1.8,2.25);
const collegeV='M18 59H22M26 59H30M20 59L24 69 28 59';
function upper({solid,line,dot},p,{top,color:c},front){
 const skin=skinColors[p.skin]||skinColors[2];
 const long=top==='gown'||top==='trench';
 const contrast=['#fff','#fff4df','#f2ebd9','#ffffff','#fffdf6','#9bcdf0','#cdd1d6'].includes(c)?ink:milk;
 const shape=long?'M15 43H33Q41 44 41 52L38 65L45 94Q24 98 3 94L10 65L7 52Q7 44 15 43Z':
  p.gender==='female'&&top!=='winter'?'M16 43H32Q40 44 40 53L38 66L41 77H7L10 66L8 53Q8 44 16 43Z':
  'M16 43H32Q41 44 41 54L40 77H8L7 54Q7 44 16 43Z';
 solid(shape,c);
 solid('M10 49Q13 74 39 71L40 77H8Z',shadow,.14);
 solid('M19 38H29V44Q24 51 19 44Z',skin);
 // The most visible features from the rear remain the shoulder seam, hood, knit or quilting.
 if(sleeveless(top)){
  const trim=top==='tank'?contrast:gold;
  line('M10 45Q9 55 8 59M38 45Q39 55 40 59M10 73H38',trim,1.5);
  if(front){
   solid('M17 43Q24 58 31 43Z',skin);
   line('M17 43Q24 58 31 43',trim,1.6)
  }
  if(top==='vandyjersey'){
   solid(nameprint,contrast);solid(college23,gold);
   line('M10 76H38',contrast,1.2)
  }else line('M10 65H38M10 67H38M10 69H38',contrast,1,.42)
 }
 if(top==='vandytee'||top==='vandyhood'){
  if(top==='vandyhood'){
   if(front){
    line('M14 45Q24 52 34 45',ink,4,.36);
    line('M17 47L15 51M31 47L33 51',milk,1);
    solid('M17 66H31L36 73H12Z',ink,.28);
    line('M13 71L17 66M31 66L35 71',milk,1,.8)
   }else{
    solid('M9 45Q24 50 39 45Q37 59 24 60Q11 59 9 45Z',ink,.35);
    line('M13 46Q24 51 35 46',milk,1,.6)
   }
  }
  if(front||top==='vandytee')solid(nameprint,contrast);
  if(front||top==='vandyhood'){
   const v=front?'M18 59H22M26 59H30M20 59L24 64 28 59':'M18 63H22M26 63H30M20 63L24 70 28 63';
   const mark=front&&top==='vandytee'?collegeV:v;
   line(mark,contrast,3.5);line(mark,gold,1.9)
  }
  line('M9 75H39',gold,1.3)
 }
 if(top==='cabana'){
  const stripes=['#fffdf6','#f2ebd9','#cdd1d6'].includes(c)?'#dc9e25':milk;
  line('M12 48L11 76M17 46V76M22 49V76M27 49V76M32 46V76M36 48L37 76',stripes,2.4);
  if(front)line('M12 54H20V60L16 62L12 60Z',ink,.65,.57)
 }
 if(top==='batik'){
  for(let x=12;x<38;x+=3)line('M'+x+' 48q3 3 0 8t0 8t0 10',milk,.7,.75);
  line('M12 46Q31 60 16 67Q13 72 36 75',ink,4,.8);
  for(const [x,y] of [[17,52],[28,55],[20,60],[29,64],[15,70],[26,71]]){
   solid('M'+x+' '+y+'q-3-6 5-5q2 4-5 5Z',ink,.6);
   line('M'+x+' '+y+'q-3-6 5-5q2 4-5 5',gold,1.1);
   dot(x+2,y-2,.8,.8,milk)
  }
 }
 if(top==='vest'){
  solid('M15 44L24 58L33 44Z',milk);
  line('M15 45L24 59 33 45M10 74H38',ink,2,.58);
  for(const i of [15,24,33])line('M'+i+' 61l3 4-3 4-3-4Z',contrast,1.2,.75)
 }
 if(top==='blouse'){
  for(const x of [14,21,28,35])for(const y of [55,61,67,73])line('M'+x+' '+y+'l2 2-2 2-2-2Z',milk,1,.7);
  line('M15 45Q24 53 33 45',milk,3,.7);
  if(front){line('M17 46L24 55 31 46',gold,.8);dot(24,55,1.5,1.5,gold)}
 }
 if(top==='winter'){
  for(let y=53;y<=75;y+=7){line('M10 '+y+'q14 3 28 0',shadow,1.6,.25);line('M10 '+(y+1)+'q14 3 28 0',glint,1,.4)}
  if(front)line('M24 47V76',ink,1.8);
  line('M12 44Q24 51 36 44',c,8);
  line('M12 47Q24 54 36 47',ink,1.1,.48)
 }
 if(top==='striped')for(let y=51;y<=74;y+=4)line('M10 '+y+'q14 1 28 0',contrast,1.6);
 if(top==='gown'){
  for(let i=-2;i<=2;i++)line('M'+(24+i*5)+' 58l'+(i*2.6)+' 35',shadow,2,.2);
  line(front?'M10 45L24 57L38 45':'M10 45Q24 54 38 45',milk,6.5)
 }
 if(top==='rain'||top==='spring'){
  if(front){
   solid('M18 63H30L35 72H13Z',ink,.23);
   line('M14 44Q24 54 34 44',ink,4,.3);
   line('M20 48L19 58M28 48L29 58',milk,1.1)
  }else{
   solid('M10 44Q24 51 38 44Q39 60 24 61Q9 60 10 44',ink,.28);
   line('M12 46Q24 51 36 46',glint,1.5,.5)
  }
  if(top==='rain')line('M9 70H39M9 75H39',milk,2)
 }
 if(top==='fall'||top==='bomber'||top==='sweater'){
  line('M9 75H39',ink,4,.35);line('M9 75H39',milk,1);
  if(top!=='sweater')line('M16 44Q24 52 32 44',milk,2)
 }
 if(top==='sweater')line('M17 50L20 53L17 56L20 59L17 62L20 65L17 68M28 50L31 53L28 56L31 59L28 62L31 65L28 68',contrast,1.8,.56);
 if(top==='jersey'){
  line('M10 47L17 44L24 50L31 44L38 47',contrast,2.2);
  line('M17 56H23V67H17ZM27 56H32L27 67',contrast,2.5)
 }
 if(top==='trench'){line('M10 66H38',ink,4,.56);line('M20 64H28V68H20Z',gold,1)}
 if(top==='denim')line('M9 53H39M9 75H39',milk,1,.78);
 if(top==='fleece')line('M10 48H38',milk,6);
 if(!front)return;
 if(top==='summer')line('M19 56L24 63 29 56',contrast,2.3);
 if(top==='polo'||top==='shirt'||top==='denim'||top==='cabana'||top==='batik'){
  solid('M13 45L17 51L24 47L31 51L35 45L30 43L24 47L18 43Z',ink,.4);
  line('M24 48V'+(top==='polo'?56:76),ink,1.3,.48);
  for(let y=51;y<(top==='polo'?56:76);y+=5)dot(24,y,.85,.85,milk);
  if(top==='denim')line('M11 55H20V61L16 63L11 61ZM28 55H37V61L32 63L28 61Z',milk,.9);
  if(top==='shirt')for(let i=0;i<4;i++){
   const x=13+i%2*19,y=53+i*6;
   line('M'+(x-3)+' '+y+'h6m-3-3v6m-2-5l4 4m-4 0l4-4',contrast,1.5);
   dot(x,y,1.4,1.4,gold)
  }
 }
 if(top==='cardigan'||top==='blazer'||top==='trench'){
  solid('M15 44L24 62L33 44Q24 51 15 44Z',milk);
  line('M14 46L24 62L34 46',ink,2,.35);
  if(top!=='cardigan')solid('M16 43L11 49L15 50L12 53L24 63L36 53L33 50L37 49L32 43L24 62Z',shadow,.27);
  line('M24 62V76',ink,1,.47);
  for(let y=62;y<=74;y+=6)dot(24,y,1.4,1.4,gold);
  line('M12 66H18M30 66H36',contrast,1.2,.8)
 }
 if(top==='bomber'||top==='fall'||top==='fleece'){
  line('M24 48V'+(top==='fleece'?58:76),ink,top==='fleece'?3:2.3);
  line('M24 48V'+(top==='fleece'?58:76),milk,.7);
  if(top!=='fleece')line('M16 63L12 69M32 63L36 69',ink,1.5,.6);
  dot(32,55,3,3,top==='bomber'?gold:milk);
  line('M30 54L32 57L34 54',ink,1)
 }
}
function lower({solid,line},p,{winter,bottom,bottomColor:b}){
 const skin=skinColors[p.skin]||skinColors[2];
 if(['skirt','shorts','skort','boardshorts'].includes(bottom)){
  line('M16 74L15 109M32 74L34 109',(bottom==='skirt'||bottom==='skort')&&winter?ink:skin,11);
  if(bottom==='skort'){
   solid('M8 74H40L41 91H27L24 83L21 91H7Z',ink);
   solid('M8 74H40L44 88L37 89L34 84L31 89H4Z',b);
   line('M6 87H30L34 82L38 87H42',milk,1.4)
  }else if(bottom==='boardshorts'){
   solid('M7 72H41L42 96H26L24 84L22 96H6Z',b);
   line('M7 94H22M26 94H41',ink,3,.55);
   line('M7 91L21 89M27 89L41 91M21 78L19 82M27 78L29 82',milk,1.4)
  }else if(bottom==='skirt'){
   solid('M9 73H39L46 94Q24 100 2 94Z',b);
   solid('M13 75L8 95H13L16 75M23 76L20 97H24V76M31 75L34 96H39L34 75Z',ink,.3);
   line('M3 92Q24 98 45 92',milk,1.5)
  }else{
   solid('M9 72H39L40 91H26L24 81L22 91H8Z',b);
   line('M9 88H22M26 88H40',milk,1.1)
  }
 }else{
  solid(bottom==='wide'?'M9 73H39L44 107H26L24 81L22 107H4Z':
   bottom==='joggers'?'M8 73H40L38 106H30L24 81L18 106H10Z':'M9 73H39L40 107H28L24 81L21 107H8Z',b);
  line('M23 81L19 105M27 81L30 105',shadow,1.8,.24);
  if(bottom==='cargo'){solid('M6 85H17V96H6ZM31 85H42V96H31Z',b);line('M6 85H17V96H6ZM31 85H42V96H31ZM6 89H17M31 89H42',ink,1.2,.55)}
  if(bottom==='joggers')line('M11 79L13 101M37 79L35 101',milk,1.65)
 }
}
export function illustration(p,season){
 const art=paint(),wear=resolveWear(p,{season}),{dot,line}=art;
 const end=shortSleeve(wear.top)?58:70;
 dot(24,114,32,6,shadow,.24);
 lower(art,p,wear);
 shoeArt(art,wear,skinColors[p.skin]||skinColors[2]);
 line('M5 54L1 77M43 54L47 77',skinColors[p.skin]||skinColors[2],8);
 const exposed=sleeveless(wear.top);
 line('M16 49Q4 46 2 '+end+'M32 49Q44 46 46 '+end,exposed?skinColors[p.skin]:wear.top==='fall'||wear.top==='vest'?milk:wear.color,10);
 if(!exposed)line('M-2 '+end+'h8M42 '+end+'h8',ink,1.6,.3);
 if(wear.top==='vandyhood'||wear.top==='vandytee')line('M-2 56H7M41 56H50',gold,1.8);
 if(wear.top==='cabana')line('M3 52L0 58M7 49L4 58M41 49L44 58M45 52L48 58',milk,1.4);
 upper(art,p,wear,true);
 bagArt(art,wear,true);
 const head=faceArt(p,p.hair,true,false,false,null,true);
 return '<svg viewBox="-16 -1 80 125" fill="none" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+art.svg()+head+'</svg>'
}
export function paintLite(g,p,wear,front,helmet,talking){
 g.save();
 g.lineJoin='round';g.lineCap='round';
 g.translate(0,-77);g.scale(.82,1);g.translate(-24,-43);
 const alpha=g.globalAlpha;
 const art=paint(g);
 upper(art,p,wear,front);
 bagArt(art,wear,front);
 g.globalAlpha=alpha;
 g.translate(0,30);g.scale(1,.82);g.translate(0,-26);
 faceArt(p,p.hair,front,helmet,talking,g,true);
 g.restore()
}
