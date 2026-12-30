import assert from 'node:assert/strict';
import {createGuideWindow} from './public/guideWindow.js';
import {createTourDrive} from './public/tourDrive.js';
import {storyFor} from './public/placeStory.js';

const links=createTourDrive({}).stops.map(stop=>storyFor(stop.p,1).entry.link);
const urls=[...new Set(links)];
assert.equal(urls.length,25);
const [a,b]=urls;
let blocked=false,throws=false,denied=false,opens=0,focuses=0,closes=0,unexpected=0;
const windows=[],navigations=[];
globalThis.window={
 screen:{availWidth:1440,availHeight:960},screenX:0,
 open(url,target,options){
  opens++;
  assert.equal(target,'_blank');
  assert.match(options,/popup=yes/);
  assert.match(options,/width=432,height=860,left=0,/);
  if(blocked)return null;
  if(throws)throw new Error('not available');
  navigations.push(url);
  const state={closed:false};windows.push(state);
  return new Proxy({},{
   get(_,key){
    if(key==='closed')return state.closed;
    if(key==='close')return ()=>{closes++;state.closed=true};
    if(key==='focus')return ()=>focuses++;
    unexpected++;
    throw new Error('No cross-origin reads: '+String(key))
   },
   set(_,key,value){
    assert.equal(key,'location');
    if(denied)throw new Error('navigation denied');
    assert.equal(state.closed,false);
    navigations.push(value);
    return true
   }
  })
 }
};
const guide=createGuideWindow();
assert.equal(guide.status,'closed');
assert(!guide.update(a));
for(const url of ['http://www.youvisit.com/tour/vanderbilt','https://www.youvisit.com.evil.invalid/tour/vanderbilt',
 'https://www.youvisit.com@evil.invalid/tour/vanderbilt','https://www.youvisit.com/tour/elsewhere',
 'javascript:alert(1)',undefined,null]){
 assert(!guide.start(url));assert(!guide.reopen(url));assert(!guide.update(url));assert.equal(opens,0)
}
assert(guide.start(a));
assert(guide.start(a));
assert.equal(guide.status,'open');
for(const u of links)assert(guide.update(u));
assert.deepEqual(navigations,links.filter((u,i)=>links[i-1]!==u));
assert.equal(opens,1);assert.equal(focuses,0);
assert(!guide.update('https://example.org'));assert.equal(guide.status,'open');
assert(guide.reopen(links.at(-1)));assert.equal(focuses,1);assert.equal(opens,1);
windows[0].closed=true;
assert.equal(guide.status,'closed');
assert(!guide.update(a));assert.equal(opens,1);
blocked=true;
assert(!guide.reopen(a));assert.equal(guide.status,'blocked');
assert(!guide.update(b));assert.equal(opens,2);
blocked=false;throws=true;
assert(!guide.reopen(a));assert.equal(guide.status,'blocked');
throws=false;
assert(guide.reopen(a));
denied=true;
assert(!guide.update(b));assert.equal(guide.status,'manual');
assert(!guide.update(a));assert.equal(opens,4);assert.equal(focuses,1);
denied=false;
assert(guide.reopen(b));assert.equal(guide.status,'open');assert.equal(opens,5);
assert.equal(closes,1);assert.equal(windows[1].closed,true);
guide.stop();guide.stop();
assert.equal(guide.status,'closed');assert.equal(closes,2);assert(!guide.update(a));
assert.equal(unexpected,0);
console.log('Official guide window passed: 58 stops, 25 links, no duplicate windows or focus changes, blocked/closed/manual recovery and disposal.');
