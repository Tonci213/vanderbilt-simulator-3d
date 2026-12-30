import {createWardrobe} from "./public/wardrobe.js";
import assert from 'node:assert/strict';
import * as T from './public/three.module.min.js';
import {shoes,packs} from './public/gear.js';
import {student} from './public/studentModel.js';
import {normalizeLook,gearFor,tops} from './public/looks.js';
import {illustration} from './public/avatarArt.js';
import {liveShoe,bagArt} from './public/gearArt.js';

assert.equal(shoes.length,12);
assert.equal(packs.length,8);
assert.deepEqual(gearFor(normalizeLook({shoe:55,pack:-1,bag:false}),'winter'),{shoe:0,pack:0,bag:false});
const bySeason=fn=>Object.fromEntries(tops.map((k,i)=>[k,fn(i)]));
const color=new T.Color();
let maxVertices=0;
function testProfile(profile,mode='walk'){
 const look=normalizeLook(profile),root=new T.Group();
 const rig=student(root,0,mode,look);
 const models=root.children.filter(m=>m.isSkinnedMesh);
 assert.equal(models.length,1);
 const body=models[0],g=body.geometry,n=g.attributes.position.count;
 maxVertices=Math.max(n,maxVertices);
 assert(n<65536,'The rig must fit the 16-bit index buffer');
 const saved=normalizeLook(JSON.parse(JSON.stringify(look)));
 for(const season of tops){
  const expected=profile.gear[season];
  const {shoe,pack,bag}=expected;
  assert.deepEqual(gearFor(saved,season),expected);
  rig.pose(.1,{season},null,0);
  assert.equal(root.userData.hasPack,bag);
  if(mode==='cart')assert.equal(rig.torso.position.z,bag?-.115:0);
  assert.equal(body.geometry,g);
  assert(g.drawRange.count<=g.index.count);
  const palette=new Set();
  for(const k of new Set(g.index.array.subarray(0,g.drawRange.count))){
   assert(k<n);
   palette.add(color.fromBufferAttribute(g.attributes.color,k).getHex());
  }
  assert(palette.has(color.set(shoes[shoe].color).getHex()),shoes[shoe].brand);
  assert.equal(palette.has(color.set(packs[pack].color).getHex()),bag,packs[pack].brand);
  const svg=illustration(look,season);
  assert(svg.includes(shoes[shoe].color));
  assert.equal(svg.includes(packs[pack].color),bag);
  const pigments=new Set(),record=(...args)=>args.forEach(x=>pigments.add(x));
  liveShoe(record,expected,6,0,'#fee',true,1);
  bagArt({line:record,solid:record,dot:record},expected,false);
  assert(pigments.has(shoes[shoe].color));
  assert.equal(pigments.has(packs[pack].color),bag);
  rig.pose(.2,{season,weather:'rain'},null,0);
  assert.equal(body.userData.shoe,shoe);
  assert.equal(body.userData.bag,bag);
  assert.equal(body.userData.pack,pack);
 }
 g.dispose();
}
// Cycle four independent combinations per avatar to exercise every pair
// without replacing the skeleton between seasonal changes.
for(let p=0;p<packs.length;p++)for(let offset=0;offset<shoes.length;offset+=4){
 testProfile({gear:bySeason(i=>({shoe:offset+i,pack:(p+i)%packs.length,bag:true})),
  wardrobe:bySeason(i=>({bottom:['boardshorts','skirt','skort','cargo'][i],top:['batik','trench','gown','winter'][i]})),
  hair:(p+offset)%30,beard:2,hoops:true,glasses:true,gender:p%2?'female':'male'});
}
testProfile({gear:bySeason(i=>({shoe:11-i,pack:1,bag:i%2===1}))},'cart');
console.log('Footwear and bags OK · 96 combinations · largest tested rig',maxVertices,'vertices');

// Selection, no-bag, apply-all and reset should never mutate other seasons.
for(let language=0;language<3;language++){
 const state={season:'summer',draft:normalizeLook({})},draft=state.draft;
 const editor=createWardrobe({state,tr:(...labels)=>labels[language],lang:()=>language,current:'summer'});
 assert(!editor.html.includes('undefined'));
 let click;
 editor.bind({addEventListener:(name,listener)=>click=listener},()=>{});
 const press=(key,dataset)=>click({target:{closest:query=>query==='[data-'+key+']'?{dataset}:null}});
 for(const [slot,list] of [['shoe',shoes],['pack',packs]]){
  press('rack',{rack:slot});
  assert.equal(state.rack,slot);
  for(const [i,item] of list.entries()){
   assert(editor.html.includes(item.brand));
   press('gear',{gear:slot,id:String(i)});
   assert.equal(draft.gear.summer[slot],i);
   assert.equal(draft.gear.winter,undefined);
  }
 }
 const selected={shoe:11,pack:7,bag:true};
 press('set',{set:'0'});
 assert.deepEqual(draft.gear.summer,selected);
 press('apply-all');
 assert.deepEqual(draft.gear.winter,selected);
 assert.notEqual(draft.gear.winter,draft.gear.summer);
 press('gear',{gear:'pack',id:'-1'});
 assert.deepEqual(draft.gear.summer,{...selected,bag:false});
 assert.equal(draft.gear.winter.bag,true);
 press('reset-one');
 assert.equal(draft.gear.summer,undefined);
 assert.deepEqual(draft.gear.winter,selected);
}
