import {chaptersMain} from './chaptersMain.js';
import {chaptersPeabody} from './chaptersPeabody.js';
import {chaptersWest} from './chaptersWest.js';
import {communityStops} from './communityStops.js';
import {gateStart} from './geography.js';
import {same,stops} from './tourRoute.js';

const chapters={...chaptersMain,...chaptersPeabody,...chaptersWest};
const languages=['en','id','es'];
const sourceNames={zerfoss:'Vanderbilt University Archives',bcm:'Baptist and Reflector',schulman:'Vanderbilt Student Affairs',clinic:'VUMC News'};
for(const p of communityStops){
 const chapter={sources:[[p.record.name,p.record.url],[sourceNames[p.id]||new URL(p.record.url2).hostname,p.record.url2]]};
 languages.forEach((key,l)=>{
  // Preserve the spoken words in the transcript and use numerals in the story.
  const text=p.record.short[l].replace('nineteen twenty-six','1926').replace('nineteen sixty-seven','1967')
   .replace('nineteen sixty-three','1963').replace('twenty twenty-two','2022').replace('two thousand two','2002').replace('nineteen eighty-eight','1988');
  const sentences=text.split(/(?<=[.!?])\s+/);
  chapter[key]=[sentences.slice(0,2).join(' '),sentences.slice(2).join(' '),p.record.more[l]]
 });
 chapters[p.id]=chapter
}
const aliases={...same,murray:12,admissions:2,lawn:3,benson:8,science:16,bookstore:21,studio:22,westrow:24,statue:1};
// A passport index and a YouVisit index can point to entirely different places.
// Keep narration, saved clips and chapter text on one stable subject ID.
export function guideId(key=''){
 if(key&&typeof key==='object'){
  if(key.arrival||key===gateStart)return 'gate';
  if(key.bridgeView)return 'bridge';
  key=key.id||key.feature||(key.summary&&Number.isInteger(key.i)?stops[key.i]?.id:'')
 }
 if(typeof key!=='string')return '';
 const [group,ref]=key.split(':');
 if(group==='tour')return /^\d+$/.test(ref)?stops[+ref]?.id||'':'';
 const id=group==='dorm'&&ref?ref.split('-')[0]:ref||group;
 if(id==='oldGymGate')return 'gate';
 if(id==='bridgeEast'||id==='bridgeWest')return 'bridge';
 return Object.hasOwn(aliases,id)?'vu'+aliases[id]:id
}
export function chapterFor(p,l=0){
 const id=guideId(p);
 if(!Object.hasOwn(chapters,id))return null;
 const chapter=chapters[id];
 return {id,paragraphs:chapter[languages[l]].slice(),sources:chapter.sources}
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function chapterLinks(p,l){
 const sources=chapterFor(p,l)?.sources;
 if(!sources?.length)return '';
 return '<details class="storySources"><summary>'+['Sources','Sumber cerita','Fuentes'][l]+'</summary>'+
  sources.map(([label,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>').join('')+'</details>'
}
// The recording leads the tour. Written history and translations are opt-in.
export function placeNotes(lines,l){
 return '<details class="placeNotes"><summary>'+['About this stop','Tentang lokasi ini','Sobre esta parada'][l]+'</summary>'+
  lines.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>'
}
export function chapterHtml(p,l){
 const chapter=chapterFor(p,l);
 return chapter?'<div class="campusChapter">'+placeNotes(chapter.paragraphs,l)+chapterLinks(p,l)+'</div>':''
}
