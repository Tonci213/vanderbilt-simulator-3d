import assert from 'node:assert/strict';
import {normalizeLook,garments,tops,bottoms,hairCount,outfitFor,resolveWear,outfitColors,bottomColors} from './public/looks.js';
import {portrait,illustration} from './public/avatarArt.js';
import {collections,campusStyles,tryStyle} from './public/campusStyles.js';
import {createWardrobe,clothesIcon} from './public/wardrobe.js';

const original={name:'Sam',major:'ideate',publicName:'Sam',outfit:2,hair:4};
const legacy=normalizeLook(original);
assert.equal(legacy.capColor,2);
assert.deepEqual(outfitFor(legacy,'summer'),{top:'summer',bottom:'shorts',color:2,bottomColor:2});
assert.equal(normalizeLook({glasses:true,shades:true}).glasses,false);
assert.equal(normalizeLook({hair:hairCount}).hair,0);
assert.equal(normalizeLook({capColor:100}).capColor,12);
assert.equal(normalizeLook({beard:-1,faceShape:4}).faceShape,0);
assert.equal(campusStyles.length,24);
assert.equal(new Set(campusStyles.map(({appearance:p})=>portrait(p))).size,campusStyles.length);
assert.equal(new Set([...garments,...bottoms].map(clothesIcon)).size,garments.length+bottoms.length);
const draft=normalizeLook(legacy);
for(const [i,{appearance}] of campusStyles.entries()){
 const before=JSON.stringify(draft.wardrobe);
 tryStyle(draft,i,false);
 assert.equal(JSON.stringify(draft.wardrobe),before);
 tryStyle(draft,i,true);
 const {name,major,publicName,...rest}=draft;
 assert.deepEqual(rest,appearance);
 assert.equal(major,original.major);assert.equal(name,original.name);assert.equal(publicName,original.publicName);
 assert.notEqual(rest.wardrobe.summer,appearance.wardrobe.summer);
 for(const season of tops){
  const art=illustration(draft,season);
  assert(!/undefined|NaN|<image|<script|https?:/.test(art));
  assert.equal(resolveWear(draft,{season,weather:'rain'}).top,'rain');
  assert.deepEqual(normalizeLook(JSON.parse(JSON.stringify(draft))),draft);
 }
}
const styles=new Set();
for(const lang of [0,1,2]){
 const state={season:'summer',draft:normalizeLook(original)};
 const rack=createWardrobe({state,tr:(...values)=>values[lang],lang:()=>lang,current:'summer'});
 assert(!rack.html.includes('undefined'));
 let listener;
 rack.bind({addEventListener:(_,value)=>listener=value},()=>{});
 const press=(selector,dataset)=>listener({target:{closest:key=>key===selector?{dataset}:null}});
 for(const season of tops){
  state.season=season;
  assert.equal(collections[season].length,10);
  for(const [i,{name,pieces}] of collections[season].entries()){
   assert(name[lang]);
   press('[data-set]',{set:String(i)});
   styles.add(JSON.stringify(pieces));
   assert.deepEqual(outfitFor(normalizeLook(state.draft),season),pieces);
  }
 }
 state.season="summer";
 for(const top of garments)for(const bottom of bottoms){
  const season=state.season;
  const {wardrobe}=state.draft,previous=JSON.stringify(wardrobe.winter);
  const expected={top,bottom,color:outfitColors.length-1,bottomColor:bottomColors.length-1};
  for(const [fit,value] of Object.entries(expected))press('[data-fit]',{fit,style:String(value)});
  assert.deepEqual(outfitFor(normalizeLook(state.draft),season),expected);
  assert.equal(JSON.stringify(wardrobe.winter),previous);
 }
}
assert.equal(styles.size,40);
console.log('Verified all 24 looks, identity preservation, 40 seasonal sets and individual clothes in all three languages.');
