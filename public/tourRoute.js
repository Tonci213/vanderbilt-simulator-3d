import {features,byId,distanceFrom,gateStart,oldGymGate,localToWorld} from './geography.js';
import {visitPoints} from './visitPoints.js';
import {tourNotes} from './tourNotes.js';

// Published via the "Share" control at each official Vanderbilt tour stop.
// These identifiers are not consecutive because the walking transitions
// have their own IDs. All links open in the external player.
const route=[0,3,6,7,9,11,16,20,25,31,34,37,42,45,49,52,55,56,60,61,63,64,66,70,74];
const base='https://www.youvisit.com/tour/vanderbilt';
const videos={1:'a00iyguyZPs',4:'YL6FoMbvQz4',5:'X0MHxdxB5zU',10:'2lAAFaHrg9o',12:'BMUh2YgT4SU',13:'BMUh2YgT4SU',18:'9MSs0fziQwI',20:'AgoRpMscJq8',25:'9MSs0fziQwI'};
// Separate each mapped destination from its camera on the approach.
const targets=['statue','admissions','alumni','ingram','kirkland','kissam','furman','benson','library','magnolia','wyatt','hank','commons','blair','rec','science','feather','stadium','memorial','zeppos','bookstore','studio','slc','westrow','rand'];
const lawns={3:[9,-332],7:[225,-339],10:[499,148],12:[573,418],24:[-210,-177]};
const stands={3:[19,-280],4:[26,-370],6:[196,-485],7:[202,-326],10:[486,170],12:[597,416],13:[607,370],15:[-413,387],16:[-157,106],18:[-447,73],19:[-356,51],20:[-303,-202],24:[-166,-153],25:[3,-291]};
const aims={3:[4,-370],6:[201,-530],7:[238,-381],10:[413,145],12:[652,422],18:[-440,-12],24:[-186,-186]};
export const stops=tourNotes.map((note,i)=>{
 const p=features[targets[i]]||byId[targets[i]],point=stands[i+1]||p.spawn,aim=aims[i+1]||p.front;
 const [x,z]=lawns[i+1]||[p.x,p.z];
 const [cx,cz]=point;
 return {...note,anchor:byId[note.id],id:'vu'+(i+1),i,x,z,point,aim,
  yaw:Math.atan2(aim[0]-cx,cz-aim[1]),pitch:[.118,.285,.09,.18,.347,.22,.105,.27,.18,.075,.17,.16,.197,.173,.121,.246,.201,.104,.235,.418,.268,.172,.168,.156,.158][i],
  zoom:[1.31,1,1.15,1.2,1,1,1,1.13,1,1.36,1.2,1,1.06,1,1,1,1,1,1,.82,1,1.05,1,1.19,1][i],
  link:i?base+'/80275?loc=tour1tour1tour1trail1Z02_03_21_73583:'+route[i]+':1:1':base,
  video:videos[i+1]?'https://www.youtube.com/watch?v='+videos[i+1]:null}
});
for(const p of stops)p.spacing=Math.min(...stops.filter(q=>q!==p).map(q=>Math.hypot(p.x-q.x,p.z-q.z)));
const lines=stops.map(v=>[v.point,v.aim]);
lines.push([gateStart.spawn,localToWorld(oldGymGate,0,-42)],[gateStart.spawn,features.admissions.front]);
for(const p of [...visitPoints,...Object.values(features)]){
 lines.push([p.spawn,p.front]);
}
for(const s of stops){
 for(const side of [-1,1])lines.push([s.point,[s.aim[0]+side*Math.cos(s.yaw)*12,s.aim[1]+side*Math.sin(s.yaw)*12]]);
}
export const clearView=(x,z)=>distanceFrom(x,z,lines)<9.2;
export const same={kissam:6,kirkland:5,library:9,wyatt:11,zeppos:20,rand:25,stadium:18,rec:15,commons:13,ingram:4,slc:23,memorial:19,blair:14,feather:17};
export function viewFor(p){
 if(p.outside)return {entry:stops[p.nearIndex-1],exact:p.id==='lawn'};
 let number=same[p.id];
 if(number)return {entry:stops[number-1],exact:true};
 const area={hawkins:18,alumni:3,peabodylib:10,benton:7,buttrick:7,furman:8,wilson:6,neely:3,law:8,owen:7,magnolia:10,peabodyadmin:10,mayborn:10,cohen:10,hank:12,stevenson:16,rothschild:20,carmichael:20,kissam:6,bcc:25,divinity:7};
 return {entry:stops[(area[p.id]||1)-1],exact:false}
}
