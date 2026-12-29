import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {catalogue,copyFor} from './public/audioStudio.js';
import {byId} from './public/geography.js';
import {photoAt,compareCard} from './public/photoAtlas.js';
const list=catalogue();assert.equal(list.length,54);
for(const {p,id} of list){
 for(const lang of [0,1,2]){
  const lines=copyFor(list.find(a=>a.id===id),lang);
  assert(lines.length&&lines.every(l=>l.trim().length>5));
  const card=compareCard(p,lang);
  assert(card.includes('<img')&&!card.includes('undefined'),id);
 }
 const ref=photoAt(id);assert(ref.path.startsWith('https://')||existsSync('public/'+ref.path));
 assert.equal(photoAt(p).path,ref.path,id);
 assert(ref.source.startsWith('https://'))
}
for(const [id,p] of Object.entries(byId))assert(photoAt(p)?.path,id);
console.log(list.length+' photo references, '+Object.keys(byId).length+' building links, 162 descriptions');
