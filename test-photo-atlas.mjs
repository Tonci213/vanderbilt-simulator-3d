import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {catalogue,copyFor} from './public/audioStudio.js';
import {byId} from './public/geography.js';
import {photoAt,compareCard} from './public/photoAtlas.js';
const list=catalogue();assert.equal(list.length,58);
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
console.log(list.length+' photo references, '+Object.keys(byId).length+' building links, 174 descriptions');
import {buildings,roomKey} from './public/doors.js';
import {satellite} from './public/photoAtlas.js';
for(const p of buildings)assert(photoAt(p)?.path,roomKey(p));
for(const {p} of list){
 const url=new URL(satellite(p));
 const [lat,lng]=url.searchParams.get('center').split(',').map(Number);
 assert(lat>36.13&&lat<36.16&&lng>-86.82&&lng< -86.78);
 assert.equal(url.searchParams.get('basemap'),'satellite');
}
console.log('Satellite map links verified for all 58 stops and photo references for 42 playable buildings.')

import {openAlbum} from './public/campusAlbum.js';
import {recording} from './public/stopVoice.js';
for(const l of [0,1,2]){
 const elements={},calls=[];
 globalThis.document={getElementById(key){return elements[key]??={querySelector(){return null}}}};
 let html;
 openAlbum({show(content,kind){html=content;assert.equal(kind,'campusAlbum')},lang:()=>l,tr:(...a)=>a[l],
  narrator:{bindFull(id,host,note,lines){assert(lines.every(line=>line.length));assert.equal(host,elements.albumAudio)},
   play(id,description,opts){assert(description.trim());assert(opts.auto);calls.push(id)}}});
 for(let i=0;i<list.length;i++){
  assert(html.includes('id="albumImage"')&&!html.includes('undefined'),list[i].id);
  assert.equal(calls.at(-1),list[i].id);
  assert.match(html,/<details class="placeNotes"><summary>/);
  assert.doesNotMatch(html,/transcript|transkrip|transcripción/i);
  assert.equal(html.includes('class="residenceGuide"'),html.includes(' · '+['Housing','Asrama','Residencia'][l]+'</option>')&&/selected[^>]*>[^<]* · (Housing|Asrama|Residencia)<\/option>/.test(html),list[i].id);
  assert(html.includes('basemap=satellite'));
  assert.equal((html.match(/<option /g)||[]).length,58);
  elements.albumNext.onclick()
 }
 assert.equal(calls.at(-1),list[0].id);
 elements.albumPrev.onclick();assert.equal(calls.at(-1),list.at(-1).id);
 elements.albumIndex.onchange({target:{value:'3'}});assert.equal(calls.at(-1),'alumni');
}
assert.equal(list.filter(q=>recording(q.id)).length,58);
console.log('Photo navigation, direct selection, language and audio binding verified in 174 views.');
