import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {student} from './public/studentModel.js';
import {tops as seasons,garments,bottoms,resolveWear,outfitColors,bottomColors} from './public/looks.js';
import {illustration} from './public/avatarArt.js';

// Exercise the real index buffer of a single skinned actor. All seasonal
// selections must be reusable without allocating or uploading a new model.
const start=performance.now();
let mostVertices=0,mostTriangles=0,combinations=0;
for(const mode of ['walk','bike','cart']){
 for(const [b,bottom] of bottoms.entries()){
  for(let index=0;index<garments.length;index+=seasons.length){
   const wardrobe=Object.fromEntries(seasons.map((season,i)=>[season,{
    top:garments[index+i]??season,bottom,color:(index+i)%outfitColors.length,bottomColor:(b+5)%bottomColors.length
   }]));
   const profile={gender:b%2?'female':'male',skin:2,hairColor:0,bag:b%3!==2,hair:[8,10,12,15,16,5,11,3][b%8],
    faceShape:b%4,shades:b===0,hoops:b%2===1,beard:b%2?0:2,wardrobe};
   const root=new T.Group();
   const rig=student(root,0,mode,profile);
   const models=[];root.traverse(item=>{if(item.isSkinnedMesh)models.push(item)});
   assert.equal(models.length,1);
   const [mesh]=models,g=mesh.geometry,indices=g.index,pos=g.attributes.position;
   mostVertices=Math.max(mostVertices,pos.count);
   assert(pos.count<65536);
   assert(pos.array.every(Number.isFinite));
   assert(g.attributes.normal.array.every(Number.isFinite));
   const pose=(season,weather='clear')=>{
    const climate={season,weather};
    rig.pose(1,climate,{},1);root.updateMatrixWorld(true);
    const fit=resolveWear(profile,climate);
    assert.equal(mesh.userData.outfit,weather==='rain'?'rain':wardrobe[season].top);
    assert.equal(mesh.userData.bottom,bottom);
    assert.equal(mesh.userData.color,fit.color);
    assert.equal(mesh.userData.bottomColor,fit.bottomColor);
    assert.equal(mesh.geometry,g);assert.equal(g.index,indices);
    const n=g.drawRange.count;
    assert(n>0&&n%3===0&&n<=indices.count);
    mostTriangles=Math.max(mostTriangles,n/3);
    return indices.array.subarray(0,n);
   };
   const layerEnds=new Set();
   for(const season of seasons){
    const before=pose(season).slice();
    assert(before.every(i=>i<pos.count));
    layerEnds.add(before.at(-1));
    assert(!/NaN|undefined|Infinity/.test(illustration(profile,season)));
    const version=indices.version,dyes=g.attributes.color.version;
    for(let i=0;i<30;i++)rig.pose(1+i/30,{season},{},2);
    assert.equal(indices.version,version);assert.equal(g.attributes.color.version,dyes);
    assert.notDeepEqual(before,pose(season,'rain'));
    assert.deepEqual(before,pose(season));combinations++;
   }
   assert.equal(layerEnds.size,new Set(Object.values(wardrobe).map(fit=>fit.top)).size);
   mesh.skeleton.dispose();g.dispose();
  }
 }
}
assert(combinations>=24*8*3);
console.log({combinations,mostVertices,mostTriangles,elapsedMs:Math.round(performance.now()-start)});
