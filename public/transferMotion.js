// Progress is sampled from the saved transport clock so both renderers and a
// resumed trip agree on the patient, equipment and four hand positions.
const clamp=x=>Math.min(1,Math.max(0,x));
export const blend=(a,b,t)=>a+(b-a)*t;
export const ramp=(f,a,b)=>{const t=clamp((f-a)/(b-a));return t*t*(3-2*t)};
const window=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
// Short acceleration ramps leave a steady walking speed through the bend.
function rollProgress(f){
 const n=clamp((f-.799)/.148);
 if(n<.08)return n*n/(.16*.92);
 if(n>.92)return 1-(1-n)*(1-n)/(.16*.92);
 return (n-.04)/.92;
}
export function transferMotion(f){
 return {
  take:ramp(f,.01,.11),open:1-ramp(f,.20,.295),

  buckle:window(f,.295,.34,.393,.45),scoopBelt:ramp(f,.343,.386),
  lift:ramp(f,.453,.522),cross:ramp(f,.527,.61),settle:ramp(f,.613,.662),
  cotBuckle:window(f,.662,.69,.731,.769),cotBelt:ramp(f,.687,.730),
  raise:ramp(f,.749,.799),roll:rollProgress(f),load:ramp(f,.947,.998)
 };
}
export const scoopEnd=.976, cotEnd=1.005, gripWidth=.19;
export function supportHeight(m,lift){
 // The patient stays on the ground until the joined, restrained scoop lifts.
 return .12+.395*m.lift-.105*m.settle+(lift-.23);
}
export function supportPose(p,deck){
 const m=p.motion;
 // The two halves are staged on either side of the patient. They slide
 // together at ground level, and remain attached through the handoff.
 if(p.stage===1)return {x:0,z:0,y:.02,open:.235};
 if(!m)return {x:deck.x,z:deck.z,y:p.lift+.08,open:0};
 return {x:0,z:0,y:p.hPatient-.10,open:.235*m.open};
}
export function transferCaption(f){
 if(f<.11)return ['Preparing the transfer stretcher','Petugas menyiapkan tandu angkat','Preparando la camilla de cuchara'];
 if(f<.295)return ['Positioning and joining the two halves','Kedua belahan tandu ditempatkan lalu dikunci','Colocando y uniendo las dos mitades'];
 if(f<.45)return ['Securing the patient and checking the grips','Petugas memasang sabuk dan memeriksa pegangan','Asegurando al paciente y comprobando los agarres'];
 if(f<.665)return ['Lifting together and lowering onto the cot','Kedua petugas mengangkat bersama lalu menurunkan pasien ke tandu beroda','Elevando juntos y bajando al paciente a la camilla'];
 if(f<.8)return ['Fastening the cot restraints before rolling','Sabuk tandu beroda dipasang sebelum tandu didorong','Abrochando las correas antes de mover la camilla'];
 return ['Guiding the cot into the ambulance','Petugas mengarahkan tandu masuk ke ambulans','Guiando la camilla hasta la ambulancia'];
}
