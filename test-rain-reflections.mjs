import assert from 'node:assert/strict';
import {mirrorPoint,puddlesNear} from './public/rainReflections.js';
import {climateMenu} from './public/climate.js';
import {inCityCrossing} from './public/roadControls.js';

const eye={x:10,z:-10,height:2};
assert.deepEqual(mirrorPoint(eye,18,0,14),[18,14]);
assert.deepEqual(mirrorPoint(eye,18,6,14),[12,-4]);
assert.deepEqual(puddlesNear(-36,-450,()=>false),[]);
const receives=(x,z)=>x>-42&&x< -30&&z< -448;
const pools=puddlesNear(-36,-450,receives);
assert.ok(pools.length);
for(const p of pools)for(const [x,z] of p.ring){
 assert.ok(receives(x,z));
 assert.ok(!inCityCrossing(x,z));
}
// A tile transition must not reseed a visible pool.
const shifted=puddlesNear(-30,-450,receives);
assert.deepEqual(pools,shifted);
const saved={season:'summer',day:'morning',weather:'cloudy',nashville:'0'};
const menu={get:(k,d)=>saved[k]??d,save:()=>assert.fail('Viewing a link must not change saved settings')};
assert.equal(climateMenu({...menu,previewWeather:'rain'}).read().weather,'rain');
assert.equal(climateMenu({...menu,previewWeather:'invalid'}).read().weather,'cloudy');
assert.equal(climateMenu(menu).read().period,'morning');
console.log('Rain reflection geometry, pavement limits, tile continuity and shared weather preferences passed.');
