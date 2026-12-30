import assert from 'node:assert/strict';
import {attachReply,matchReply} from './public/replyInput.js';
import {scenes} from './public/dialogue.js';
import {everyday} from './public/everyday.js';
const options=['Belum kenal siapa-siapa, sih.','Sebentar, petanya kebalik, ya?','Kalau kamu, tadi mencatat apa soal gerbang ini?','Nanti saja, ya.'].map(label=>({label}));
for(const [q,index] of [['',-1],['1',0],['ketiga',2],['ke 3',2],['aku mau pilih nomer tiga',2],['I pick option two',1],['respuesta dos',1],['pilihan nomor dua',1],['yang keempat',3],['I choose the third',2],['segunda',1],['Opción número uno',0],['dos',1],['Nanti',3],['petanya',1],['bantu lihat peta',1],['no two',-1],['kebalik',1],['gerbang',2],['aku',-1],['bukan keempat',-1],['5',-1],['123',-1]]){
 assert.equal(matchReply(q,options),index,q)
}
assert.equal(matchReply('Mau makan',[{label:'Makan roti'},{label:'Makan nasi'}]),-1);
assert.equal(matchReply('2',[options[0],{...options[1],disabled:true}]),-1);
let utterances=0;
for(const {words} of [...scenes,...everyday.map(q=>q.dialogue)]){
 for(let lang=0;lang<3;lang++){
  const pairs=[{label:words[1][lang]},{label:words[3][lang]}];
  for(const [i,p] of pairs.entries()){assert.equal(matchReply(p.label,pairs),i,p.label);utterances++}
 }
}
const noop=()=>{};
const listeners={};
const actor=()=>({addEventListener:(name,cb)=>listeners[name]=cb,removeEventListener:name=>delete listeners[name],focus:noop,style:{},setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop}});
const modal={...actor(),open:true},sheet={...actor(),querySelectorAll:()=>options.map(actor)};
globalThis.window=actor();globalThis.document=actor();
globalThis.MutationObserver=class{observe(){}disconnect(){}};
const tr=(_,id)=>id;
const nodes={},el=k=>nodes[k]??=actor();
const root={isConnected:true,closest:s=>s==='dialog'?modal:sheet,querySelector:el};
const input=el('input'),mic=el('.answerMic'),send=el('[type=submit]'),hint=el('#answerHint');
const sent=[];
let interrupted=0,aborted=0,instance;
const connect=()=>attachReply({root,options,select:i=>sent.push(i),lang:()=>1,tr,hush:()=>interrupted++,live:()=>true});
const event={preventDefault:noop};
let cleanup=connect();
assert(root.innerHTML.includes('belum mendukung'));
assert(root.innerHTML.includes('dikte'));
input.value='gerbang';input.oninput();assert(!send.disabled);assert(hint.textContent.includes('gerbang'));assert(!sent.length);
root.onsubmit(event);assert.deepEqual(sent,[2]);
input.value='???';input.oninput();root.onsubmit(event);assert(send.disabled);assert.equal(sent.length,1);cleanup();assert.equal(input.value,'');
globalThis.webkitSpeechRecognition=class{
 start(){instance=this}
 abort(){aborted++}
};
globalThis.isSecureContext=false;
cleanup=connect();mic.onclick();assert(!instance);assert(root.innerHTML.includes('HTTPS'));cleanup();
globalThis.isSecureContext=true;
document.featurePolicy={allowsFeature:()=>false};
cleanup=connect();mic.onclick();assert(!instance);assert(root.innerHTML.includes('dibatasi'));cleanup();
delete document.featurePolicy;
cleanup=connect();assert(root.innerHTML.includes('online'));
assert(!instance);mic.onclick();assert.equal(instance.lang,'id-ID');assert.equal(interrupted,1);assert(input.readOnly);
assert(hint.textContent.includes('Menyiapkan'));instance.onaudiostart();assert(hint.textContent.includes('satu'));
assert.equal(instance.interimResults,true);assert.equal(instance.maxAlternatives,3);
const interim=transcript=>({results:[Object.assign([{transcript}],{isFinal:false})]});
instance.onresult(interim('pilihan'));assert.equal(input.value,'pilihan');assert(send.disabled);root.onsubmit(event);assert.equal(sent.length,1);
instance.onresult({results:[[{transcript:'pilihan dua'}]]});
assert.equal(input.value,'pilihan dua');assert(!input.readOnly);assert.equal(sent.length,1);assert(hint.textContent.includes('kebalik'));
input.value='satu';input.oninput();root.onsubmit(event);assert.deepEqual(sent,[2,0]);
mic.onclick();instance.onerror({error:'not-allowed'});assert(!input.readOnly);assert(hint.textContent.includes('Mikrofon'));assert.equal(input.value,'satu');
mic.onclick();mic.onclick();assert(!input.readOnly);assert.equal(aborted,3);
mic.onclick();const late=instance.onresult;modal.open=false;listeners.close();assert.equal(aborted,4);
late({results:[[{transcript:'dua'}]]});assert.equal(sent.length,2);assert.equal(input.value,'');
assert.deepEqual(listeners,{});
modal.open=true;
cleanup=connect();
const locale=el('select');
locale.value='en-US';mic.onclick();assert.equal(instance.lang,'en-US');assert(locale.disabled);instance.onstart();assert(hint.textContent.includes('one'));
instance.onresult({results:[[{transcript:'um'},{transcript:'one'},{transcript:'option one'}]]});
assert.equal(input.value,'one');assert(!send.disabled);assert(!locale.disabled);
locale.value='es-ES';mic.onclick();assert.equal(instance.lang,'es-ES');instance.onstart();assert(hint.textContent.includes('uno'));
instance.onresult({results:[[{transcript:'no dos'},{transcript:'dos'}]]});
assert.equal(input.value,'no dos');assert(send.disabled);
mic.onclick();instance.onresult({results:[[{transcript:'xxx'},{transcript:'dos'},{transcript:'uno'}]]});assert(send.disabled);
mic.onclick();instance.onresult(interim('dos'));instance.onaudioend();instance.onend();assert.equal(input.value,'dos');assert(!send.disabled);
mic.onclick();const previous=instance.onresult;
instance.onresult(interim('uno'));assert.equal(input.value,'uno');
let prevented=false,stopped=false;
root.onkeydown({key:'Escape',preventDefault(){prevented=true},stopPropagation(){stopped=true}});
assert(prevented&&stopped);assert.equal(input.value,'dos');assert(!input.readOnly);
mic.onclick();previous(interim('tres'));assert.equal(input.value,'');
document.hidden=true;listeners.visibilitychange();assert(!input.readOnly);assert.equal(input.value,'dos');document.hidden=false;
for(const [error,message] of [['network','internet'],['audio-capture','koneksi'],['no-speech','terdengar'],['service-not-allowed','dibatasi'],['language-not-supported','bahasa']]){
 mic.onclick();instance.onerror({error});assert(hint.textContent.includes(message));assert(!input.readOnly);assert.equal(input.value,'dos')
}
assert.deepEqual(sent,[2,0]);cleanup();assert.deepEqual(listeners,{});
console.log(utterances,'dialogue choices matched. Tested typed and spoken prompts, confirmation, correction, unsupported browser, refusal, cancellation, close and late results.');

// Run the conversation state machine against a minimal bottom-bar view.
const {createConversation}=await import('./public/conversation.js');
const {normalizeLook}=await import('./public/looks.js');
const s={avatar:normalizeLook({}),climate:{weather:'clear'},x:0,y:0,z:0,room:{clear:()=>true},mode:'walk'};
const friend={name:'Maya',variant:1,x:0,z:-1.5};
let view,btns,later=false,chosen;
const element=k=>nodes[k]??={...actor(),closest:sel=>sel==='.subtitles'?sheet:null};
document.getElementById=id=>id==='replyInput'?root:element('#'+id);
document.querySelector=element;
document.querySelectorAll=()=>btns;
function show(html){
 modal.open=true;view=html;
 btns=[...html.matchAll(/data-say="(\d+)"/g)].map(m=>({dataset:{say:m[1]}}))
}
function close(){modal.open=false;s.meeting=null;listeners.close?.()}
const chat=createConversation({s,tr,lang:()=>1,show,close,support:{}});
const open=()=>chat.open({person:friend,phase:0,place:'Old Gym',
 followup:{question:'Kenapa gerbang ini?',answer:'Tandanya tampak dari jalan.'},
 later:{label:'Nanti saja, ya.',act:()=>{later=true;close()}},
 buttons:i=>{chosen=i;return [{label:'Siap!',act:close}]}
});
const reply=q=>{input.value=q;input.oninput();root.onsubmit(event)};
assert(open());assert.equal(btns.length,4);btns[0].onclick();
element('#skipStory').onclick();assert(view.includes('Kenapa gerbang ini?'));assert.equal(btns.length,4);
reply('3');assert(element('#spokenLine').innerHTML.includes('Kenapa gerbang ini?'));assert(!view.includes('Kenapa gerbang ini?'));
element('#skipLine').onclick();assert(element('#spokenLine').innerHTML.includes('Tandanya tampak dari jalan.'));assert.equal(btns.length,3);
assert.equal(chosen,undefined);
reply('2');assert.equal(chosen,1);
element('#skipLine').onclick();assert.equal(btns.length,1);
element('#chatReplay').onclick();assert.equal(btns.length,3);
reply('1');assert.equal(chosen,0);
element('#skipLine').onclick();reply('1');assert(!modal.open);
assert(open());assert.equal(btns.length,4);btns[0].onclick();element('#skipStory').onclick();reply('empat');assert(later);assert(!modal.open);
console.log('Clarification, both story branches, changed reply and defer-to-later confirmed.');
