import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {makeRider} from './public/riders.js';
import {normalizeLook,resolveWear,outfitColors,bottomColors,tops,bottoms} from './public/looks.js';

function wearer(mode,profile){
 const rider=makeRider(mode,0,profile),models=[];
 rider.group.traverse(m=>{if(m.isSkinnedMesh)models.push(m)});
 const body=models[0],g=body.geometry;
 assert.equal(models.length,1);
 assert(g.attributes.position.count<65536);
 const weights=g.attributes.skinWeight.array;
 const bones=g.attributes.skinIndex.array;
 for(let i=0;i<weights.length;i+=4){
  assert.equal(weights[i]+weights[i+1]+weights[i+2]+weights[i+3],255);
  for(let j=0;j<4;j++)if(weights[i+j])assert(bones[i+j]<body.skeleton.bones.length)
 }
 return {body,g,step(time,climate,speed=0){
  const wear=resolveWear(profile,climate);
  rider.update(time,speed,.1,climate,{familySize:0});
  rider.group.updateMatrixWorld(true);
  assert.equal(body.userData.outfit,wear.top);
  assert.equal(body.userData.bottom,wear.bottom);
  assert.equal(body.userData.color,wear.color);
  assert.equal(body.userData.bottomColor,wear.bottomColor);
  assert.equal(g.drawRange.count%3,0);
  assert(g.drawRange.count<=g.index.count);
  assert.equal(body.geometry,g);
  return g.index.array.subarray(0,g.drawRange.count)
 }}
}
const v=new T.Vector3(),c=new T.Color();
// All tops are independent of bottoms across the four seasons. Check the
// actual submitted triangles, including a second wear after a rain shower.
for(const [i,bottom] of bottoms.entries()){
 const wardrobe=Object.fromEntries(tops.map((season,j)=>[season,{
  top:tops[(j+i)%4],bottom,color:i%2*4+j,bottomColor:(i*3+j)%bottomColors.length
 }]));
 const profile=normalizeLook({gender:i%2?'male':'female',wardrobe});
 const {body,g,step}=wearer('walk',profile);
 for(const season of tops){
  const config=wardrobe[season],indices=step(1,{season}),visible=new Set(indices);
  const fabric=new T.Color(outfitColors[config.color]).lerp(new T.Color(0x414048),.135).getHex();
  const cloth=new T.Color(bottomColors[config.bottomColor]).getHex();
  let seenUpper=0,seenLower=0;
  for(const k of visible){
   assert(k<g.attributes.position.count);
   const color=c.fromBufferAttribute(g.attributes.color,k).getHex();
   if(color===fabric)seenUpper++;
   if(color===cloth)seenLower++;
  }
  assert(seenUpper>8&&seenLower>20);
  const current=g.index.version,paint=g.attributes.color.version;
  step(1.05,{season},4);
  assert.equal(g.index.version,current);
  assert.equal(g.attributes.color.version,paint);
  const before=indices.slice();
  step(1.1,{season,weather:'rain'});
  assert.equal(body.userData.outfit,'rain');
  assert.equal(body.userData.bottom,bottom);
  assert.deepEqual(step(1.2,{season,weather:'clear'}),before);
 }
}
const profile=normalizeLook({gender:'female',hair:3,bag:false,wardrobe:{
 summer:{top:'summer',bottom:'skirt',color:1,bottomColor:4},
 spring:{top:'summer',bottom:'shorts',color:1,bottomColor:4},
 winter:{top:'summer',bottom:'skirt',color:1,bottomColor:4}
}});
for(const mode of ['walk','bike','scooter','cart','vandy']){
 const {body,g,step}=wearer(mode,profile);
 const shorts=new Set(step(0,{season:'spring'}));
 const skirt=new Set(step(.1,{season:'summer'}));
 const pleats=Array.from(skirt).filter(k=>!shorts.has(k));
 assert(pleats.length>700);
 const before=g.attributes.color.array.slice();
 step(.2,{season:'winter'});
 assert.notDeepEqual(g.attributes.color.array,before,'Winter tights should cover legs');
 const relativeToHip=new T.Matrix4();
 for(let tick=0;tick<12;tick++){
  step(.3+.061*tick,{season:'summer',weather:tick%2?'rain':'clear'},tick*.58);
  const hips=body.skeleton.bones.find(b=>!b.parent?.isBone);
  relativeToHip.copy(hips.matrixWorld).invert().multiply(body.matrixWorld);
  for(const k of pleats){
   body.getVertexPosition(k,v).applyMatrix4(relativeToHip);
   assert(Number.isFinite(v.length())&&v.length()<.55,mode+' skirt remains on the avatar');
  }
 }
}
console.log('3D wardrobe verified for all 12 garment combinations, seasonal dyes, winter tights, rain, cycling, walking, seated car and cart.');
