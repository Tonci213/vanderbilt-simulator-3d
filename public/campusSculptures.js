import {nursingGrade} from './nursingWalk.js';
// Public exterior works in Vanderbilt's Incunabula collection. Coordinates
// are from the collection map. The viewing directions are from March 2026.
// https://www.vanderbilt.edu/incunabula/sculptures/
export const sculptureStops=[
 {id:'condition-of-man',name:'Condition of Man',artist:'Larisa Fuchs',x:197.7,z:-272.2,angle:.23,radius:.49,pano:'JGoY-QoRDpwp6xDPLwX_lA',heading:289},
 {id:'antirocker',name:'Antirocker',artist:'Steve Benneyworth',x:141.8,z:-201.7,angle:-.32,radius:1.14,pano:'Lys5M0Jycd81vAcmZiCofQ',heading:172},
 {id:'balanced-beam',name:'Balanced and Unbalanced Beam',artist:'Fletcher Benton',x:173.8,z:167.1,angle:1.20,radius:1.77,pano:'8_dI3EbHhaCGyRKhJn6caQ',heading:247},
 {id:'broken-victory',name:'Broken Victory',artist:'William Tarr',x:272.8,z:-48.5,angle:.27,radius:.88,pano:'pcgaan56Nab8YUHNn3VMyw',heading:221}
];
export function sculptureDetails(draw){
 for(const work of sculptureStops){
  const c=Math.cos(work.angle),s=Math.sin(work.angle);
  const ground=nursingGrade(work.x,work.z);
  const point=([u,y,v])=>[work.x+u*c-v*s,y+ground,work.z+u*s+v*c];
  const beam=(color,start,end,h,d)=>draw(color,point(start),point(end),h,d);
  const block=(color,u,y,v,w,h,d)=>beam(color,[u-w/2,y,v],[u+w/2,y,v],h,d);
  if(work.id==='balanced-beam'){
   block('#a29e94',0,.17,0,3.92,.34,2.72);
   block('#9c2432',0,2.67,0,3.81,.62,.48);
   for(const k of [-1,1])beam('#792232',[1.51,.37,k*.59],[1.51,2.46,0],.16,.15);
   for(const [a,b] of [[[ -.99,.36,.35],[-.49,1.04,.18]],[[-.49,1.04,.18],[-.87,1.96,-.09]],[[-.87,1.96,-.09],[-.45,2.77,.1]],[[-.45,2.77,.1],[-.10,3.64,-.08]],[[-.10,3.64,-.08],[-.28,4.27,.02]]])
    beam('#af303a',a,b,.37,.38);
  }else if(work.id==='broken-victory'){
   block('#9b9a92',0,.17,0,1.61,.34,1.51);
   for(const [u,v,w,h] of [[-.34,.12,.34,1.63],[-.09,-.19,.40,2.16],[.23,.15,.43,1.93],[.45,-.15,.21,1.84]])
    block('#405349',u,.34+h/2,v,w,h,.50);
   for(const [u,h] of [[-.26,1.91],[.12,2.28],[.38,2.06]])beam('#4c6158',[u-.28,h,-.14],[u+.25,h+.19,.13],.12,.32);
  }else{
   const wheel=work.id==='antirocker',r=wheel?1.03:.43,cy=wheel?1.04:1.18;
   if(!wheel){
    block('#a29b89',0,.31,0,.35,.62,.35);
    block('#b6aea0',0,.65,0,.69,.12,.54);
   }
   const n=32;
   for(let i=0;i<n;i++){
    const angles=[i,i+1].map(j=>Math.PI*2*j/n);
    const rim=angles.map(a=>[Math.cos(a)*r,cy+Math.sin(a)*r,(wheel?.07:.085)*Math.sin(2*a)]);
    beam(wheel?'#625b49':'#595747',rim[0],rim[1],wheel?.22:.105,wheel?.43:.16);
    if(wheel&&i%2===0){
     const a=angles[0]-.8;
     beam(i%4===0?'#726b58':'#4a463c',[.14*Math.cos(a),cy+.14*Math.sin(a),.15],rim[1],.22,.31);
    }
   }
   if(!wheel)for(const [u,y] of [[-.22,1.02],[.05,.91],[.22,1.08],[.16,1.36]]){
    beam('#474637',[u-.07,y-.08,.03],[u+.04,y+.10,.02],.066,.075);
    block('#66614d',u+.04,y+.15,.027,.078,.09,.075);
   }
  }
 }
}
