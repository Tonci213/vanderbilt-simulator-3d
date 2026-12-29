// Virtual tour cameras only. Story mode always walks between destinations.
import {byId,localToWorld} from './geography.js';
export const extraViews={
 kirkland:[
  ['kFront',['Front','Depan','Frente'],[0,42],[0,10],.205],
  ['kLeft',['Left stairs','Tangga kiri','Escalera izq.'],[-18,21],[-15.5,11.5],.202],
  ['kRight',['Right stairs','Tangga kanan','Escalera dcha.'],[19,21],[15.5,11.5],.202]
 ],
 alumni:[
  ['aLeft',['Left stairs','Tangga kiri','Escalera izq.'],[-32,6],[-25.3,.36],.222],
  ['aRight',['Right stairs','Tangga kanan','Escalera dcha.'],[32,6],[25.3,.36],.222]
 ],
 rand:[
  ['rFront',['Entrance','Pintu masuk','Entrada'],[-.5,32],[0,17],.138],
  ['rAccess',['Ramp','Jalur landai','Rampa'],[-16,29.5],[-9.8,23],.036],
  ['rPorch',['Terrace','Teras','Terraza'],[-16,18.55],[10,18.9],-.061]
 ],
 rec:[
  ['cFront',['Entrance','Pintu masuk','Entrada'],[0,55],[0,42],.207],
  ['cGable',['Field House','Field House','Field House'],[-40,-137],[-43,-113],.222],
  ['cGear',['Outdoor Rec','Outdoor Rec','Outdoor Rec'],[-11,-127],[-11,-116.56],.095],
  ['cPitch',['Soccer','Sepak bola','Fútbol'],[0,55],[-9,116],-.041]
 ]
};
export const viewCoordinates=Object.fromEntries(Object.entries(extraViews).flatMap(([id,list])=>list.map(([key,,spot,look,pitch])=>{
 const p=byId[id];
 const [x,z]=localToWorld(p,...spot),[tx,tz]=localToWorld(p,...look);
 return [key,{id,x,z,yaw:Math.atan2(tx-x,z-tz),pitch}]
})));
export const album={
 rec:'https://admissions.vanderbilt.edu/vandybloggers/2014/02/a-closer-look-at-the-rec-center-expansion/',
 rand:'https://www.vanderbilt.edu/studentcenters/wp-content/uploads/sites/151/EAV-Event-Spaces.pdf#page=16',
 kirkland:'https://www.centricarchitecture.com/work/kirkland-hall'
};

