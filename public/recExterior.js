// The component is laid out in Campus Viewer metres (+X east, +Z south).
// Field house, entry and west fitness wing viewed from the soccer field:
// https://www.behance.net/gallery/22711899/-Vanderbilt-Student-Rec-Center-Expansion
// South gable, Outdoor Rec and kayak racks facing Children's Way:
// https://admissions.vanderbilt.edu/vandybloggers/2014/02/a-closer-look-at-the-rec-center-expansion/
// Photographic details and heights are estimates. Keep the working doorway
// centered on the existing portal and respect the surveyed south wings.
import * as T from './three.module.min.js';

export function recExterior(root,w,d,{box,wall,plane,put,sash,slope,hip,pediment,texture,local}){
 const {PI,abs}=Math;
 const stone=0xe0d0b9,white=0xedece7,steel=0x9daeb3,iron=0x344650,blue=0x375466,
       green=0x608b8e,dark=0x203138,silver=0xc5d0d5;
 const crest=texture('rec:star','sign',256,256,c=>{
  const star=(r,k)=>{
   c.beginPath();
   for(let j=0;j<10;j++){
    const a=j*PI/5-PI/2,s=j%2?k:r;
    c.lineTo(128+s*Math.cos(a),132+s*Math.sin(a));
   }
   c.closePath();c.fill();
  };
  c.fillStyle='#e4c280';star(127,64);
  c.fillStyle='#20252a';star(115,57);
  c.fillStyle='#f4f0e9';c.font='bold 101px Georgia,serif';
  c.textBaseline='middle';c.textAlign='center';c.fillText('V',128,135);
 });
 crest.alphaTest=.36;
 // World scales the original template separately. Invert that transform
 // once here so the raised roof can follow both adjoining polygon footprints.
 local(0,0,PI,()=>{
  const frame=root.children.at(-1);
  frame.scale.set(w/161,1,d/84);
  // West block. Low parapets, a wraparound fitness gallery and a second,
  // setback roof with plant rooms behind the clerestory.
  wall(-38.7,5.55,0,83.68,11.1,83.9);
  box(stone,-38.7,5.29,0,83.84,.47,84.04);
  box(silver,-38.7,11.11,0,83.92,.32,84.23);
  box(iron,-38.7,11.32,0,83,.15,83.53);
  box(0x8a999e,-39.8,12.27,13,76.5,2,58.34);
  box(silver,-39.8,13.27,13,76.96,.26,58.51);
  for(const x of [-66,-55,-34,-17]){
   box(iron,x,13.58,12,6.1,.35,4.2);
   box(0xb2b9b4,x,14.38,12,5.67,1.29,3.91);
   for(const i of [-1,1])box(iron,x+1.38*i,15.08,12,1.84,.13,1.84);
  }
  for(const x of [-60,-28,-11]){
   box(white,x,11.78,-27,8,.89,3.7);
   box(blue,x,12.25,-27,7.43,.12,3.18);
  }
  local(-80.54,0,-PI/2,()=>{
   for(let j=-3;j<=3;j++){
    sash(j*11.8,6.14,0,11.48,3.51,6,2,'silver',1);
    if(abs(j)>1)sash(j*11.8,1.29,0,11.48,3.03,6,2,'dark',1);
   }
  });
  local(0,-41.95,PI,()=>{
   for(let i=0;i<8;i++){
    const x=10.7+i*9.16;
    sash(x,6.02,.01,9.11,4.66,5,3,'silver',0);
    sash(x,i<4?3.43:.32,.01,9.1,i<4?1.47:4.65,5,i<4?1:3,'dark',0);
    box(steel,x+4.54,5.51,.12,.17,10.91,.33);
   }
   box(white,41.84,10.86,.79,72.86,.42,1.92);
   box(iron,41.84,10.56,.66,72.86,.16,1.71);
   // A silver projecting visor above the uninterrupted bank of windows.
   box(steel,60.77,5.52,1.36,37.5,.35,3.17);
   box(white,60.77,5.69,1.45,37.6,.15,3.17);
   box(dark,60.77,5.29,1.35,37.5,.09,3.02);
   for(let i=0;i<10;i++)box(iron,44.47+i*3.64,5.2,1.41,.075,.16,2.78);
   // Double-height glass lobby. Four leaves, deep blue-green frames,
   // pull bars, striped brick piers and the star on the right pier.
   box(iron,0,5.63,.053,7.54,11.26,.17);
   sash(0,.035,.104,7.44,11.1,4,6,'silver',0);
   for(const i of [-1,1]){
    wall(i*4.94,5.91,.09,2.42,11.82,.31);
    for(const y of [.64,2.94,8.69,11.19])box(stone,i*4.94,y,.18,2.45,y===.64?1.03:.58,.22);
    box(white,i*4.94,11.88,.14,2.58,.2,.55);
    box(steel,i*3.76,5.8,.24,.19,11.6,.3);
   }
   plane(crest,4.93,2.96,.31,1.62,1.62);
   box(green,0,3.49,1.18,7.42,.39,2.38);
   box(silver,0,3.72,1.18,7.53,.12,2.45);
   box(dark,0,3.28,1.21,7.2,.09,2.3);
   for(let j=-1.5;j<=1.5;j++){
    const x=j*1.69;
    box(green,x,1.59,.2,1.668,3.18,.12);
    sash(x,.22,.222,1.48,2.83,1,1,'dark',0);
    box(green,x,1.14,.299,1.62,.215,.07);
    box(silver,x,1.06,.358,1.27,.06,.087);
    box(iron,x+.64,2.9,.31,.15,.07,.09);
    box(white,x,3.253,1.59,.72,.04,.15);
   }
   const lintel=texture('rec:lintel','sign',1024,64,c=>{
    c.fillStyle='#467577';c.fillRect(0,0,1024,64);
    c.fillStyle='#fcf8e9';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 38px sans-serif';c.fillText('DAVID WILLIAMS II RECREATION AND WELLNESS CENTER',512,34,985);
   });
   plane(lintel,0,3.49,2.381,7.34,.39);
  });

  // A single field house straddles the core and the mapped rear wing,
  // behind Outdoor Recreation. The rear wing is already extruded to 13 m.
  const mid=41.65,half=38.55,span=2*half,front=-41.94,rear=102.03,
        length=rear-front,cz=(front+rear)/2,eave=15.35,rise=5.93;
  wall(mid,eave/2,0,span,eave,83.88);
  wall(mid,(eave+12.8)/2,71.9,span,eave-12.8,60.26);
  pediment(blue,mid,eave,rear,span,rise,length);
  for(const side of [-1,1]){
   const edge=mid+side*half;
   slope(silver,mid,eave+rise,edge+side*.46,eave-.07,cz,.43,length+1.08);
   for(let j=0;j<=13;j++){
    const z=front+j*length/13;
    slope(white,mid,eave+rise+.26,edge+side*.55,eave+.19,z,.18,.29);
    if(side>0)box(silver,edge+.36,11.74,z,.65,8.06,.47).rotation.z=-.072;
   }
  }
  for(let j=0;j<13;j++){
   const z=front+(j+.5)*length/13;
   local(80.2,z,PI/2,()=>{
    sash(0,4.72,.04,10.94,3.05,6,2,'silver',0);
    box(0xd0d3d0,0,11.49,.2,10.97,7.46,.47);
    for(const y of [8.95,10.21,11.47,12.73,13.99])plane(steel,0,y,.446,10.97,.079);
    box(iron,0,7.83,.24,11.07,.14,.64);
   });
  }
  for(const north of [true,false])local(mid,north?front:rear,north?PI:0,()=>{
   // Overclad the generic south wing's wall. Keep the existing service
   // alley at its west edge free.
   if(!north)wall(0,6.56,-.04,span,13.12,.31);
   for(const i of [-1,1]){
    box(stone,i*20.51,5.06,.126,36.1,.63,.13);
    box(stone,i*14.51,3.33,.126,23.14,.56,.13);
   }
   box(blue,0,11.86,.19,span,7.01,.18);
   box(white,0,8.35,.178,span,.31,.36);
   for(let k=-20;k<=20;k++){
    const x=k*half/20,h=eave+rise-8.36-abs(x)*rise/half;
    box(silver,x,8.36+h/2,.32,.091,h,.13);
   }
   for(let j=1;j<=8;j++){
    const y=8.36+j*1.49;
    box(steel,0,y,.335,span*(1-Math.max(0,(y-eave)/rise)),.087,.14);
   }
   for(const i of [-1,1]){
    slope(white,0,eave+rise+.08,i*(half+.43),eave,.52,.36,.44);
    box(silver,i*half,11.81,.42,.37,7.54,.54);
   }
   if(north)plane(crest,0,14.16,.46,5.56,5.56);
   else{
    box(0x93594d,-12.4,1.10,.17,1.20,2.12,.12);
    for(let j=0;j<8;j++)box(0xb7b8b0,-.7,.26+j*.26,.32,12.5,.12,.31);
    for(const x of [-6.6,-.7,5.2])box(0x73776f,x,1.17,.53,.095,2.12,.085)
   }
  });
  // #236 lies directly across Children's Way from Field 1. Keep its
  // south entry on the mapped wall, in the gap between the storefronts.
  local(58.48,116.53,0,()=>{
   hip(0,9.14,-4.57,31.76,9.76,2.08,0x677683,22.76);
   box(silver,0,9.07,-4.57,31.84,.32,9.82);
   wall(0,4.52,.012,31.21,9.04,.12);
   box(stone,0,4.48,.138,31.33,.27,.35);
   for(let i=-3;i<=3;i++){
    const x=i*4.39;
    sash(x,5.14,.096,3.62,2.94,4,3,'dark',1);
    box(stone,x,5.09,.19,3.77,.16,.31);
    if(!i)continue;
    sash(x,.51,.096,3.73,3.22,4,3,'dark',0);
    box(steel,x,3.86,.32,4.43,.17,.78);
   }
   box(green,0,3.91,.85,5.03,.28,1.81);
   for(const s of [-1,1])box(stone,s*2.1,1.93,.37,.37,3.86,.77);
  });
  // The low equipment store (#265) closes the south end of the track.
  local(-96.05,100.77,0,()=>{
   hip(0,5.16,0,12.96,10.24,1.52,0x697d86,4.9);
   box(stone,0,5,0,12.92,.3,10.09);
   box(iron,0,1.91,4.9,9.64,3.82,.21);
   for(const x of [-2.39,2.39]){
    box(steel,x,1.82,5.04,4.56,3.64,.12);
    for(let j=0;j<10;j++)box(dark,x,.26+j*.34,5.12,4.57,.04,.05);
    box(blue,x,2.88,5.13,4,.43,.06);
   }
  });
  // Outdoor Rec gear bay in the surveyed canoe shed on Children's Way.
  // Two bays of stacked, brightly coloured hulls seen through the grilles.
  local(11.3,116.56,0,()=>{
   hip(0,5.12,-3.82,11.74,8.59,1.73,0x7b7873,4.48);
   box(stone,0,4.82,-3.85,11.34,.62,8.26);
   box(dark,0,2.28,.058,10.76,4.5,.125);
   const hull=new T.SphereGeometry(1,12,6);
   for(const side of [-1,1]){
    for(let j=0;j<4;j++){
     const x=side*2.48,y=.58+j*.92;
     put(hull,[0xae3434,0xf39c24,0xca3a30,0x238383][(j+(side>0?2:0))%4],x,y,.16,2.22,.26,.16);
     box(steel,x,y-.29,.18,4.76,.053,.26);
    }
    wall(side*5.05,2.29,.032,.57,4.58,.61);
    box(stone,side*5.05,4.06,.041,.66,.67,.69);
   }
   for(let i=-4;i<=4;i++)box(iron,i*1.16,2.27,.36,.068,4.54,.078);
  });
 });
}
