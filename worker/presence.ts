import {chatState} from './whisper.ts';
// Short-lived game presence. The roster contains only temporary session
// IDs and optional display names. Positions are reserved for nearby peers.
import {floors} from '../public/floorCatalog.js';
const spaces=new Set('campus kirkland library wyatt alumni rand zeppos stadium rec peabodylib commons benton buttrick furman wilson neely law owen ingram slc memorial hawkins blair magnolia peabodyadmin mayborn cohen hank feather stevenson rothschild carmichael kissam bcc divinity admissions studio benson westrow bookstore science curb'.split(' '));
// The floor catalog contains public rooms only. Do not admit a new
// building implicitly, or accept arbitrary room keys (including dorms).
for(const [id,rooms] of Object.entries(floors as Record<string,{key:string}[]>)){
 if(spaces.has(id))for(const {key} of rooms)spaces.add(id+'/'+key);
}
const fields=new Set(['op','ticket','x','z','yaw','space','below','wave','nickname']);
const namePattern=/^\p{L}[\p{L}\p{M}]*(?:-\p{L}[\p{L}\p{M}]*)*$/u;
const json=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const invalid=()=>json({error:'invalid'},400);
export async function presence(req:Request,db?:D1Database){
 const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
 if(req.method!=='POST'||(origin&&origin!==new URL(req.url).origin)||(site&&site!=='same-origin')||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'denied'},403);
 if(!db)return json({error:'unavailable'},503);
 if(Number(req.headers.get('content-length'))>550)return invalid();
 const reader=req.body?.getReader();if(!reader)return invalid();
 let data='',bytes=0;const decoder=new TextDecoder();
 for(;;){
  const chunk=await reader.read();if(chunk.done)break;
  if((bytes+=chunk.value.byteLength)>550){await reader.cancel();return invalid()}
  data+=decoder.decode(chunk.value,{stream:true})
 }
 data+=decoder.decode();
 let d;try{d=JSON.parse(data)}catch{return invalid()}
 if(!d||typeof d!=='object'||Object.keys(d).some(k=>!fields.has(k)))return invalid();
 if(d.nickname!==undefined&&(d.op==='leave'||typeof d.nickname!=='string'))return invalid();
 const nickname=(d.nickname??'').normalize('NFC');
 if(nickname&&([...nickname].length>20||!namePattern.test(nickname)))return invalid();
 const now=Date.now(), cutoff=now-13000;
 const join=d.op==='join';
 if(!join&&(!['move','leave'].includes(d.op)||typeof d.ticket!=='string'||!/^[a-f0-9-]{36}$/.test(d.ticket)))return invalid();
 const ticket=join?crypto.randomUUID():d.ticket;
 if(d.op==='leave'){
  await db.prepare('DELETE FROM visitors WHERE ticket=? OR seen<?').bind(ticket,cutoff).run();
  return json({ok:true})
 }
 if(!spaces.has(d.space)||![d.x,d.z,d.yaw].every(Number.isFinite)||Math.abs(d.yaw)>10000||
   Math.abs(d.x)>(d.space==='campus'?980:9)||Math.abs(d.z)>(d.space==='campus'?850:12)||
   typeof d.below!=='boolean'||typeof d.wave!=='boolean')return invalid();
 const x=Math.round(d.x*2),z=Math.round(d.z*2),heading=Math.round(d.yaw*8),beneath=Number(d.below);
 const args=[nickname,d.space,x,z,heading,beneath];
 // Atomic admission bound and wave cooldown. The ticket is never visible to peers.
 const write=join?db.prepare('INSERT INTO visitors(ticket,sid,nickname,space,px,pz,heading,beneath,waved,seen) SELECT ?,?,?,?,?,?,?,?,0,? WHERE (SELECT COUNT(*) FROM visitors)<180 RETURNING sid,waved')
  .bind(ticket,crypto.randomUUID(),...args,now):
  db.prepare('UPDATE visitors SET nickname=?,space=?,px=?,pz=?,heading=?,beneath=?,waved=CASE WHEN ? AND waved<? THEN ? WHEN space<>? THEN 0 ELSE waved END,seen=? WHERE ticket=? AND seen>=? AND seen<? RETURNING sid,waved')
   .bind(...args,Number(d.wave),now-5500,now,d.space,now,ticket,cutoff,now-600);
 const radius=d.space==='campus'?60:34;
 const read=db.prepare('SELECT sid,nickname,px,pz,heading,beneath,waved FROM visitors WHERE space=? AND seen>=? AND ticket<>? AND (px-?)*(px-?)+(pz-?)*(pz-?)<=? ORDER BY seen DESC LIMIT 10')
  .bind(d.space,cutoff,ticket,x,x,z,z,radius*radius);
 // Use the same transaction as join/move so the roster includes self.
 // Sorting by sid avoids reordering the panel on every heartbeat.
 const list=db.prepare('SELECT sid,nickname FROM visitors WHERE seen>=? ORDER BY sid LIMIT 180').bind(cutoff);
 const [,result,near,all]=await db.batch([db.prepare('DELETE FROM visitors WHERE seen<?').bind(cutoff),write,read,list]);
 const me=result.results[0] as {sid:string,waved:number}|undefined;if(!me)return json({error:join?'full':'retry'},join?429:409);
 type Peer={sid:string,nickname:string,px:number,pz:number,heading:number,beneath:number,waved:number};
 const peers=(near.results as Peer[]).map(p=>({sid:p.sid,nickname:p.nickname,x:p.px/2,z:p.pz/2,yaw:p.heading/8,below:!!p.beneath,wave:now-p.waved<3500&&Math.hypot(x-p.px,z-p.pz)<=17&&!!p.beneath===d.below}));
 const chat=await chatState(db,me.sid);
 return json({ticket,sid:me.sid,chat,peers,roster:all.results,wave:now-Number(me.waved)<3500})
}
