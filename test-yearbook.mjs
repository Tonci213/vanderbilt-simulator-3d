import assert from 'node:assert/strict';
import { stories } from './public/stories.js';
import { guideTip } from './public/yearbook.js';

assert.equal(stories.length, 16);
const seen = new Set();
for (const [step, scene] of stories.entries()) {
  assert.equal(scene.choices.length, 2);
  for (const choice of [0, 1]) {
    for (const lang of [0, 1, 2]) {
      const tip = guideTip(step, choice, lang);
      assert.equal(typeof tip, 'string');
      assert(tip.trim().length > 0 && tip.length < 125);
      assert(!tip.includes('|') && !seen.has(tip));
      seen.add(tip);
    }
  }
}
for (const args of [[-1,0,1], [16,0,0], [1,2,1], [0,0,3], [1], []]) {
  assert.equal(guideTip(...args), '');
}
for (const bad of [NaN, null, undefined, '0', true, 1.5, -1, Infinity]) {
  for (const args of [[bad,0,0], [0,bad,0], [0,0,bad]]) assert.equal(guideTip(...args), '');
}
assert.equal(seen.size, 96);
console.log('Yearbook verified for 16 scenes, 32 choices and 96 localized tips.');
