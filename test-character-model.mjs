import {student} from './public/studentModel.js';
import {hairCount} from './public/looks.js';
import {Group,Vector3} from './public/three.module.min.js';
import assert from 'node:assert/strict';
let peak=0,n=0;
const v=new Vector3();
for(let hair=0;hair<hairCount;hair++){
 for(const mode of ['walk','bike','scooter','cart','vandy']){
  const group=new Group();
  const rig=student(group,0,mode,{gender:'female',hair,hairColor:1,faceShape:hair%4,glasses:true,shades:hair%2===0,hoops:true,beard:1+hair%2,
   eyes:hair%3,smile:hair%3,frame:hair%3,iris:hair%5,
   wardrobe:{spring:{top:'gown',bottom:'cargo'},summer:{top:'trench',bottom:'skirt'},fall:{top:'cardigan',bottom:'joggers'},winter:{top:'winter',bottom:'wide'}}});
  let body; group.traverse(o=>{if(o.isSkinnedMesh)body=o});
  const g=body.geometry;
  peak=Math.max(peak,g.attributes.position.count); assert(peak<65536);
  for(const attr of ['position','normal','color'])assert(g.attributes[attr].array.every(Number.isFinite),attr);
  for(let i=0;i<4;i++){
   rig.pose(.14*i,{season:['spring','summer','fall','winter'][i],weather:i===2?'rain':'sun'},{talking:true,viseme:i/3,gaze:-.1},1);
   group.updateMatrixWorld(true);
   assert(g.index.array.subarray(0,g.drawRange.count).every(x=>x<g.attributes.position.count));
   for(let j=0;j<g.attributes.position.count;j+=19)assert(Number.isFinite(body.getVertexPosition(j,v).length()));
  }
  n++;
 }
}
console.log('Model tests OK',n,'avatar x mode combinations. Peak vertices',peak);
