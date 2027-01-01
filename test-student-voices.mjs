import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {clipFor,warmVoices,speak,stopSpeech,mouth} from './public/speaker.js';
import {roles,voiceLines} from './public/voiceLines.js';
import {opening} from './public/exchanges.js';
import {friendCheckIn} from './public/friendCheckIn.js';
const args={lang:1,gender:'male',text:'Hai, Ari! Apa kabar?'};
test('recorded voice slots across 3 languages never borrow another speaker or device voice',()=>{
 const [,[,text,recording]]=opening(0,1);
 assert.equal(clipFor({...args,text,recording})[0],recording);
 assert.match(clipFor({...args,gender:'female',text,recording})[0],/^scene-103/);
 assert.equal(clipFor({...args,text,recording,lang:0}),null);
 assert.equal(clipFor({...args,text:'No matching recording',gender:'female'}),null);
 assert.equal(clipFor({...args,gender:'female'}),null);
 assert.equal(clipFor({...args,lang:2,text:'¡Hola, Ari! ¿Cómo estás?'}),null);
 assert.equal(clipFor({...args,lang:2,gender:'female',text:'¡Hola, Ari! ¿Cómo estás?'})[0],'scene-200');
 for(const code of ['speaker','conversation','passing'])assert.doesNotMatch(readFileSync('public/'+code+'.js','utf8'),/speechSynthesis|SpeechSynthesisUtterance/);
});
test('all voice banks exist and no two segments in a single bank overlap',()=>{
 const list={};
 for(const [lang,group] of voiceLines.entries())for(const [i,cast] of group.entries()){
  for(const [text,[k,t,d]] of Object.entries(cast)){
   assert.deepEqual(clipFor({lang,gender:i?'male':'female',text}),[k,t,d]);
   assert.ok(d>0&&t>=0);(list[k]??=[]).push([t,t+d]);
  }
 }
 for(const k of [...Object.keys(roles),...Object.keys(list)])assert.ok(existsSync('public/voices/'+k+'.mp3'),k);
 for(const arr of Object.values(list)){
  arr.sort(([a],[b])=>a-b);
  for(let i=1;i<arr.length;i++)assert.ok(arr[i][0]>=arr[i-1][1]+.1)
 }
});
test('Indonesian first check-in has matching audio for both player choices and Maya',()=>{
 for(const gender of ['female','male']){
  const {start}=friendCheckIn({s:{avatar:{gender},climate:{hour:12}},person:{name:'Maya'},phase:0,tr:(...l)=>l[1]});
  assert.ok(clipFor({text:start.player,gender,lang:1}));
  assert.ok(clipFor({text:start.answer,gender:'female',lang:1}));
 }
});
test('Web Audio resumes and replays the exact same segment on touch, cancels old turns and does not synthesize failed loads',async()=>{
 const calls=[],done=[],started=[];
 let src;
 const old=globalThis.fetch;
 globalThis.fetch=async url=>({ok:url.endsWith('scene-110.mp3'),arrayBuffer:async()=>new ArrayBuffer(1)});
 const ac={state:'suspended',currentTime:0,async resume(){this.state='running'},decodeAudioData:async()=>({duration:120,sampleRate:24000,getChannelData:()=>new Float32Array(1024)}),createBufferSource(){return src={start(...a){calls.push(a)},connect(){},disconnect(){},stop(){}}}};
 warmVoices(ac);
 const say=async extra=>{speak({...args,...extra,enabled:true,start:()=>started.push(1),done:x=>done.push(x)});await new Promise(r=>setImmediate(r))};
 try{
  await say();assert.equal(mouth(),0);const finish=src.onended;stopSpeech();finish();
  await say();src.onended();assert.deepEqual(calls[0],calls[1]);assert.deepEqual(done,['ok']);
  await say({lang:0,gender:'female',text:'Hello! How are you?'});
  assert.deepEqual(done,['ok','unavailable']);assert.equal(started.length,2);
 }finally{globalThis.fetch=old;stopSpeech()}
});

test('every academic mission and casual Yes/No path has a recording for each cast and language',async()=>{
 const {chatScene}=await import('./public/chatScene.js');
 const {missionsFor,stageNames}=await import('./public/studentLevels.js');
 const checkedFiles=new Set();
 for(const stage of Object.keys(stageNames))for(const track of ['local','f','j']){
  const profile={year:1,track,level:stage.includes('phd')?'phd':stage.includes('gradMove')?'master':'undergrad',role:stage==='visit'?'prospective':'new'};
  const missions=missionsFor({stage,profile,home:'hank',log:[],completedLevels:[],step:0});
  for(const lang of [0,1,2])for(const avatar of ['female','male'])for(const friend of ['female','male']){
   for(const [i,mission] of [...missions,null].entries()){
    const scene=chatScene({mission,phase:mission?i:null,stage,custom:mission?.dialogue,lang,avatar,friend,route:true,canRoute:true,variant:i});
    assert.equal(scene.answers.length,2);assert.match(scene.intro.at(-1)[1],/[?？]/);
    for(const [me,text,recording] of [...scene.intro,...scene.answers.flat()]){
     const clip=clipFor({text,recording,gender:me?avatar:friend,lang});assert.ok(clip,stage+' '+text);checkedFiles.add(clip[0])
    }
   }
  }
 }
 for(const id of checkedFiles)assert.ok(existsSync('public/voices/'+id+'.mp3'),id);
});
test('nearby classmates take turns and release the audio channel on approach or dismissal',async()=>{
 const {nearbyChat}=await import('./public/nearbyChat.js');
 const heard=[],captions=[],s={x:0,z:0},a={variant:1,name:'Maya',companion:1,x:1,z:1},b={variant:2,name:'Eli',companion:-1,x:1,z:1.5};let stopped=0;
 const chat=nearbyChat({s,language:()=>1,enabled:()=>true,caption:(...args)=>captions.push(args),play:args=>{heard.push(args);args.start();return ()=>stopped++}});
 chat.tick([a],0,true);assert.equal(heard.length,0);
 chat.tick([a,b],2,true);assert.equal(captions.at(-1)[0],'Maya');heard[0].done('ok');assert.equal(captions.at(-1)[0],'Eli');
 assert.ok(heard.every(x=>x.volume<1&&clipFor(x)));
 chat.tick([a,b],3,false);assert.equal(stopped,1);heard.at(-1).done('ok');assert.equal(heard.length,2);assert.equal(captions.at(-1)[0],null);
});

test('a resident and the avatar talk once while the move-in chores remain playable',async()=>{
 const {nearbyChat}=await import('./public/nearbyChat.js');
 const room={dormKey:'hank-double'},s={x:1,z:1,room,avatar:{name:'Ari',gender:'male'}};
 const resident={variant:1,name:'Maya',x:0,z:0};const playing=[],heard=[];
 const chat=nearbyChat({s,language:()=>1,enabled:()=>true,caption:(who,line)=>heard.push([who,line]),play:line=>{playing.push(line);line.start();return ()=>{}}});
 chat.tick([resident],1,true,resident);assert.equal(heard[0][0],'Ari');assert.match(heard[0][1],/koper/);
 playing[0].done('ok');assert.equal(heard[1][0],'Maya');assert.match(heard[1][1],/kasur/);assert.ok(playing.every(line=>clipFor(line)));
 playing[1].done('ok');chat.tick([resident],2,true,resident);assert.equal(playing.length,2)
});


test('a pending voice cannot play after its scene or greeting has ended',async()=>{
 const old=globalThis.fetch;let resolve,live=true,played=0,done=[];
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
 const ac={state:'running',currentTime:0,decodeAudioData:()=>new Promise(r=>{resolve=r}),createBufferSource(){return {connect(){},disconnect(){},stop(){},start(){played++}}}};
 warmVoices(ac);
 try{
  speak({...args,enabled:true,live:()=>live,start:()=>{},done:r=>done.push(r)});
  await new Promise(r=>setImmediate(r));assert.ok(resolve);live=false;
  resolve({duration:120,length:2880000,numberOfChannels:1,sampleRate:24000,getChannelData:()=>new Float32Array(1024)});
  await new Promise(r=>setImmediate(r));assert.equal(played,0);assert.deepEqual(done,['cancelled']);
 }finally{globalThis.fetch=old;stopSpeech()}
});
