import {whisper,chatState} from './worker/whisper.ts';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');
for(const path of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+path,'utf8'));
const binding={prepare(sql){
 const stmt=db.prepare(sql);
 return {bind(...args){return {run(){return stmt.run(...args)},all(){return {results:stmt.all(...args)}}}}}
},batch(ss){
 db.exec('BEGIN');
 try{const results=ss.map(s=>s.all());db.exec('COMMIT');return results}
 catch(err){db.exec('ROLLBACK');throw err}
}};
let now=Date.now();
Date.now=()=>now;
function join(px){
 const p={ticket:crypto.randomUUID(),sid:crypto.randomUUID()};
 db.prepare("INSERT INTO visitors (ticket,sid,space,px,pz,heading,beneath,waved,seen) VALUES (?,?,'campus',?,0,0,0,0,?)")
   .run(p.ticket,p.sid,px,now);
 return p;
}
const a=join(1),b=join(18),c=join(3);
const advance=dt=>{now+=dt;db.prepare('UPDATE visitors SET seen=?').run(now)};
async function req(op,me,peer,status=200,extras={}){
 const request=new Request('https://game.test/api/whisper',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({op,ticket:me.ticket,peer:peer.sid,...extras})});
 const response=await whisper(request,binding),data=await response.json();
 assert.equal(response.status,status,op+' '+JSON.stringify(data));
 for(const p of [a,b,c])assert(!JSON.stringify(data).includes(p.ticket));
 return data;
}
const state=p=>chatState(binding,p.sid);
const count=()=>db.prepare('SELECT COUNT(*) n FROM whispers').get().n;
assert.equal(await state(a),null);
await req('invite',a,a,409);
await req('invite',{ticket:a.sid},b,409);
await req('invite',a,b,400,{text:'hidden'});
await req('invite',a,b,400,{from:c.sid});
const pos=(px,space='campus',below=0)=>db.prepare('UPDATE visitors SET px=?,space=?,beneath=? WHERE ticket=?').run(px,space,below,b.ticket);
pos(19);await req('invite',a,b,409);
pos(18,'rand');await req('invite',a,b,409);
pos(18,'campus',1);await req('invite',a,b,409);
pos(18);assert.equal((await req('invite',a,b)).chat.status,'outgoing');
assert.equal((await state(b)).status,'incoming');
await req('accept',a,b,409);
await req('invite',c,b,409);
await req('accept',c,a,409);
await req('send',a,b,409,{text:'no'});
await req('end',c,b,409);
await req('block',c,b,409);
await req('decline',a,b,409);
pos(19);await req('accept',b,a,409);
pos(18);assert.equal((await req('accept',b,a)).chat.status,'active');
await req('decline',b,a,409);
for(const text of ['',' ',1,{},'a'.repeat(161),'a\n','a\u202eb','x'.repeat(2500)])await req('send',a,b,400,{text});
const msg='🙂'.repeat(160);
assert.equal((await req('send',a,b,200,{text:msg})).chat.messages[0].mine,true);
assert.equal((await state(b)).messages[0].mine,false);
assert.equal((await state(b)).messages[0].text,msg);
await req('send',a,b,429,{text:'flood'});
await req('send',b,a,200,{text:'halo'});
assert.equal(await state(c),null);
await req('send',c,b,409,{text:'no'});
pos(19);advance(1000);await req('send',b,a,409,{text:'no'});assert.equal((await state(a)).near,false);
pos(18);
for(let i=0;i<15;i++){advance(1000);await req('send',a,b,200,{text:'Message '+i})}
assert.equal((await state(b)).messages.length,12);
assert.equal((await state(b)).messages.at(-1).text,'Message 14');
await req('end',a,b);assert.equal(count(),0);assert.equal(await state(b),null);
await req('invite',a,b,409);advance(30001);await req('invite',a,b);
await req('decline',b,a);assert.equal(count(),0);
await req('invite',a,c,409);
advance(31000);await req('invite',a,b);advance(30001);assert.equal(await state(b),null);assert.equal(count(),0);
await req('invite',a,b);await req('accept',b,a);
await req('send',a,b,200,{text:'test'});advance(90001);assert.equal(await state(a),null);assert.equal(count(),0);
await req('invite',a,b);pos(120);await req('block',b,a);pos(18);advance(40000);
await req('invite',a,b,409);await req('invite',b,a,409);
await req('invite',c,b);await req('end',c,b);assert.equal(count(),0);
advance(31000);await req('invite',c,b);await req('accept',b,c);
db.prepare('DELETE FROM visitors WHERE ticket=?').run(c.ticket);assert.equal(count(),0);
now+=13001;assert.equal((await req('invite',a,b,409)).error,'expired');
assert.equal(db.prepare('SELECT COUNT(*) n FROM whisper_limits').get().n,0);
console.log('Passed private chat tests including proximity, consent, out-of-band attempts, expiry, cooldown, blocking and deletion.');
