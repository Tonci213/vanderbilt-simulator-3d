// Canvas counterpart of recExterior. The same three sight lines face the
// soccer pitch, the east service drive and Children's Way. +Z faces north
// in the entrance's frame. Distances are in metres, including the rear wing.
import {localToWorld} from './geography.js';

const {cos,sin,abs,hypot,PI}=Math;
const clay='#a85b42',trim='#d9e1e3',stone='#ead4b5',glass='#345369',steel='#96b1bd',iron='#243b45';
export function recLite(p,objects,flat){
 function section(cx,cz,w,d,h,draw,gable=false){
  const [x,z]=localToWorld(p,cx,cz),footprint={x,z,w,d,a:p.a},faces=[];
  const W=(u,y,v)=>{const [x,z]=localToWorld(footprint,u,v);return [x,y,z]};
  const roof=(pts,color,top=h)=>faces.push({roof:pts.map(pt=>W(...pt)),color,top});
  const l=w/2,b=d/2;
  if(gable)for(const s of [-1,1]){
   const edge=s*l;
   roof([[edge,h,b],[edge,h,-b],[0,h+5.93,-b],[0,h+5.93,b]],s>0?'#bbc8cf':'#a8b8c3');
   for(let i=0;i<14;i++){
    const v=d*(i/13-.5);
    roof([[edge,h,v],[edge,h,v+.21],[0,h+5.93,v+.21],[0,h+5.93,v]],'#ecf0e9');
   }
  }
  else roof([[-l,h,b],[l,h,b],[l,h,-b],[-l,h,-b]],'#77858c');
  flat([[-l,b],[l,b],[l,-b],[-l,-b]].map(([u,v])=>W(u-1.45,0,v+1.06)),'#29373d3c',145);
  for(let k=0;k<4;k++){
   const a=k*PI/2,dx=sin(a),dz=cos(a),r=k%2?b:l,deep=k%2?l:b,list=[];
   const P=(u,y,v=0)=>W(u*dz+(deep+v)*dx,y,(deep+v)*dz-u*dx);
   faces.push({center:P(0,0),dirx:sin(p.a+a),dirz:cos(p.a+a),list});
   const poly=(c,pts,range=400)=>list.push([c,pts.map(pt=>P(...pt)),range]);
   const box=(u,y,width,height,c,range=400,v=0)=>poly(c,[[u-width/2,y,v],[u+width/2,y,v],[u+width/2,y+height,v],[u-width/2,y+height,v]],range);
   function star(u,y,size){
    for(const [color,scale] of [['#edc178',1],['#1e242e',.87]]){
     poly(color,Array.from({length:10},(_,i)=>{
      const t=i*PI/5,rad=size*scale*(i%2?.5:1);
      return [u+sin(t)*rad,y+cos(t)*rad];
     }),205);
    }
    poly('#fff9eb',[[-.4,.32],[-.09,.32],[-.16,.25],[.03,-.16],[.23,.25],[.14,.32],[.42,.32],[.31,.23],[.04,-.38],[-.05,-.38],[-.3,.23]].map(([i,j])=>[u+size*i,y+size*j]),176);
   }
   box(0,0,r*2,h,clay);
   if(k===0||gable&&k===2)for(let i=1;i<35;i++)box(0,i*.23,r*2,.018,'#ffd9ad3b',40);
   draw({k,r,box,poly,star,P,list});
  }
  objects.push({x,z,H:h,top:gable?h+5.93:h,faces,low:faces,footprint,size:hypot(l,b,h)});
 }
 section(38.5,0,84,84,11.36,({k,r,box,poly,star,P,list})=>{
  box(0,5.04,r*2,.45,stone);
  box(0,10.85,r*2,.51,trim);
  if(k===3)return;
  box(0,6.03,83.7,4.58,'light',300);
  box(0,8.56,83.7,.12,trim,135);
  box(0,3.48,83.7,1.49,glass,200);
  if(!k)box(22,.37,38.36,4.64,glass,230);
  for(let i=-18;i<=18;i++){
   box(i*2.25,6.03,.094,4.58,trim,124);
   const y=!k&&i>1?.37:3.48;
   box(i*2.25,y,.094,4.97-y,iron,124);
  }
  // Paint the lobby with the front wall so the west gallery never
  // overdraws the entrance at the oblique angle of the tour camera.
  if(k)return;
  const center=-38.5;
  const pane=(x,...args)=>box(center+x,...args);
  const shape=(c,points,r)=>poly(c,points.map(([x,...args])=>[x+center,...args]),r);
  pane(0,0,12.32,11.88,clay);
  for(const y of [.32,2.65,8.47,11.21])pane(0,y,12.32,.58,stone);
  pane(0,0,7.54,11.34,'light');
  shape('#b7e6f34d',[[-3.77,7.1],[3.77,4.74],[3.77,6.04],[-3.77,8.78]]);
  for(const y of [5.67,7.56,9.45])pane(0,y,7.54,.092,trim,133);
  for(let j=-2;j<=2;j++)pane(j*1.87,0,.102,11.34,trim,160);
  pane(0,0,7.54,3.43,'#67949c');
  for(let j=-1.5;j<=1.5;j++){
   pane(j*1.74,.2,1.56,2.84,glass);
   pane(j*1.74,1.12,1.58,.18,'#67949c',98);
   pane(j*1.74,1.08,1.31,.06,trim,56);
  }
  star(center+4.89,2.97,.92);
  shape(iron,[[-3.78,3.27],[3.78,3.27],[3.78,3.27,2.1],[-3.78,3.27,2.1]],155);
  pane(0,3.27,7.56,.5,'#47787d',218,2.1);
  pane(0,3.77,7.57,.11,trim,218,2.1);
  list.push(['label',[P(center-3.52,3.52,2.1),P(center+3.52,3.52,2.1),P(center,3.637,2.1)],76,'DAVID WILLIAMS II RECREATION AND WELLNESS CENTER']);
 });
 section(-41.75,-30.17,77.5,144.34,15.35,({k,r,box,poly,star})=>{
  if(k%2){
   box(0,4.76,r*2,2.97,'light');
   box(0,7.73,r*2,7.62,'#ccced1');
   for(let i=0;i<=13;i++)box(r*(i*2/13-1),7.7,.44,7.65,'#83909b',210);
   for(let i=0;i<6;i++)box(0,7.78+i*1.3,r*2,.09,steel,120);
   return;
  }
  for(const s of [-1,1]){
   box(s*20.45,5.06,36.3,.61,stone);
   box(s*14.5,3.33,23,.53,stone);
  }
  poly(glass,[[-r,8.39],[r,8.39],[r,15.35],[0,21.28],[-r,15.35]]);
  box(0,8.15,2*r,.27,trim);
  for(let i=-20;i<=20;i++)box(i*r/20,8.39,.11,12.89-abs(i)*5.93/20,steel,248);
  for(let i=1;i<=8;i++)box(0,8.36+1.49*i,2*r*(1-Math.max(0,1.49*i-6.99)/5.93),.106,steel,224);
  poly(trim,[[-r,15.35],[0,21.28],[r,15.35],[r,15.01],[0,20.94],[-r,15.01]]);
  if(k===0)star(0,14.27,3.05);
  else{
   box(-12.4,.08,1.2,2.1,'#93594d');
   for(let j=0;j<8;j++)box(-.7,.26+j*.26,12.5,.12,'#b7b8b0',150,.24);
   for(const u of [-6.6,-.7,5.2])box(u,.12,.095,2.18,'#73776f',118,.27)
  }
 },true);
 // Rear gear center and track store, facing the two southern fields.
 section(-58.48,-116.56,31.21,.23,9.13,({k,r,box,poly})=>{
  if(k!==2)return;
  poly('#697d86',[[-15.84,9.12],[15.84,9.12],[11.38,11.22],[-11.38,11.22]]);
  box(0,4.34,r*2,.27,stone);
  for(let i=-3;i<=3;i++){
   const x=i*4.39;
   for(const y of (i?[.51,5.14]:[5.14])){
    box(x,y,3.66,3,glass);
    for(const j of [-.9,0,.9])box(x+j,y,.08,3,steel,100);
    box(x,y+1.95,3.66,.085,steel,100);
   }
  }
  box(0,3.77,5.03,.28,'#608b8e');
 });
 section(96.05,-105.64,12.58,.22,5.16,({k,r,box,poly})=>{
  if(k!==2)return;
  poly('#697d86',[[-6.48,5.12],[6.48,5.12],[2.45,6.68],[-2.45,6.68]]);
  box(0,0,9.64,3.82,iron);
  for(const x of [-2.39,2.39]){
   box(x,0,4.56,3.64,steel);box(x,2.67,4,.43,glass);
   for(let j=0;j<7;j++)box(x,.26+j*.34,4.56,.04,iron,100);
  }
 });
 section(-11.3,-116.54,10.86,.64,5.06,({k,box,poly})=>{
  if(k!==2)return;
  poly('#747779',[[-5.81,5.06],[5.81,5.06],[2.23,6.8],[-2.23,6.8]]);
  box(0,4.47,11.4,.59,stone);
  box(0,.09,9.62,4.36,iron);
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const u=s*2.42,y=.59+j*.92;
   poly(['#ce402c','#ee982e','#cc4934','#23a995'][(j+(s>0?2:0))%4],[[u-2.16,y],[u-1.3,y-.26],[u+1.3,y-.26],[u+2.16,y],[u+.6,y+.21],[u-.6,y+.21]],104);
  }
  for(let j=-4;j<=4;j++)box(j*1.18,0,.12,4.45,'#192626',94);
 });
}
