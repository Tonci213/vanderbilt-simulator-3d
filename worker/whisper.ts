// One short conversation per visitor. Only the presence handler may call
// chatState with a server-authenticated SID. Never take the reader SID from a client.
const near = `a.space=b.space AND a.beneath=b.beneath
  AND (a.px-b.px)*(a.px-b.px)+(a.pz-b.pz)*(a.pz-b.pz)<=289`;
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
type Room={peer:string,host:number,active:number,nearby:number,expires:number,messages:string};
type Line={id:number,host:number,text:string};
function readState(db:D1Database,sid:string,now:number){
  return db.prepare(`SELECT b.sid peer, w.host=a.ticket host, w.active, w.expires,
    (${near}) nearby, w.messages
    FROM visitors a JOIN whispers w ON a.ticket IN (w.host,w.guest)
    JOIN visitors b ON b.ticket=CASE WHEN w.host=a.ticket THEN w.guest ELSE w.host END
    WHERE a.sid=? AND a.seen>=? AND b.seen>=? LIMIT 1`).bind(sid,now-13000,now-13000);
}
function state(r:Room|undefined,now:number){
  if(!r||r.expires<=now)return null;
  return {status:r.active?'active':r.host?'outgoing':'incoming',peer:r.peer,
    near:!!r.nearby,expires:r.expires,
    messages:r.active?(JSON.parse(r.messages) as Line[]).map(m=>({
      id:m.id,mine:m.host===r.host,text:m.text
    })):[]};
}
export async function chatState(db:D1Database,sid:string){
  const now=Date.now();
  const row=(await readState(db,sid,now).all<Room>()).results[0];
  if(row&&row.expires<=now)await db.prepare('DELETE FROM whispers WHERE expires<=?').bind(now).run();
  return state(row,now);
}
async function input(request:Request){
  const reader=request.body?.getReader();
  if(!reader||Number(request.headers.get('content-length'))>2048)return null;
  let data='',size=0;
  const decoder=new TextDecoder('utf-8',{fatal:true});
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>2048){await reader.cancel();return null}
    data+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(data+decoder.decode());
}
export async function whisper(request:Request,db?:D1Database):Promise<Response>{
  // The Worker dispatcher validates same-origin and the configured hosted client.
  if(request.method!=='POST'||request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return reply({error:'denied'},403);
  if(!db)return reply({error:'unavailable'},503);
  const invalid=()=>reply({error:'invalid'},400);
  const d=await input(request).catch(()=>null);
  if(!d||typeof d!=='object'||Array.isArray(d))return invalid();
  const {op,ticket,peer}=d;
  if(!['invite','accept','decline','block','end','send'].includes(op)||
    typeof ticket!=='string'||!uuid.test(ticket)||typeof peer!=='string'||!uuid.test(peer)||
    Object.keys(d).some(k=>!['op','ticket','peer'].includes(k)&&!(op==='send'&&k==='text')))return invalid();
  let text='';
  if(op==='send'){
    if(typeof d.text!=='string'||/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(d.text))return invalid();
    text=d.text.normalize('NFC').trim();
    if(!text||!text.replace(/[\p{Cf}\s]/gu,'')||[...text].length>160)return invalid();
  }
  const now=Date.now(),cutoff=now-13000;
  // Commands re-check both live visitors and the relevant room relationship
  // in the same transaction as the write. Identity comes only from the ticket.
  const both=`WITH pair AS (SELECT a.ticket me,b.ticket them,(${near}) nearby
    FROM visitors a JOIN visitors b ON b.sid=? AND b.ticket<>a.ticket
    WHERE a.ticket=? AND a.seen>=? AND b.seen>=?) `;
  const pair=(sql:string,...args:(number|string)[])=>db.prepare(both+sql).bind(peer,ticket,cutoff,cutoff,...args);
  const match=`((host=me AND guest=them) OR (host=them AND guest=me))`;
  const sql=[
    db.prepare('DELETE FROM visitors WHERE seen<?').bind(cutoff),
    db.prepare('DELETE FROM whispers WHERE expires<=?').bind(now),
    db.prepare('SELECT sid FROM visitors WHERE ticket=? AND seen>=?').bind(ticket,cutoff),
  ];
  if(op==='invite'){
    const id=crypto.randomUUID();
    sql.push(pair(`INSERT INTO whispers(id,host,guest,expires)
      SELECT ?,me,them,? FROM pair WHERE nearby
      AND NOT EXISTS (SELECT 1 FROM whispers WHERE host IN (me,them) OR guest IN (me,them))
      AND NOT EXISTS (SELECT 1 FROM whisper_limits
        WHERE (actor=me AND (invited>? OR (other=them AND (blocked OR invited>?))))
           OR (actor=them AND other=me AND blocked))
      RETURNING id`,id,now+30000,now-10000,now-30000));
    sql.push(db.prepare(`INSERT INTO whisper_limits(id,actor,other,invited)
      SELECT host||guest,host,guest,? FROM whispers WHERE id=?
      ON CONFLICT(id) DO UPDATE SET invited=excluded.invited`).bind(now,id));
  }else if(op==='accept'){
    sql.push(pair(`UPDATE whispers SET active=1,expires=? WHERE active=0 AND
      EXISTS (SELECT 1 FROM pair WHERE nearby AND guest=me AND host=them) RETURNING id`,now+90000));
  }else if(op==='send'){
    // Bound retained text even in a continuously active conversation.
    sql.push(pair(`UPDATE whispers SET
      messages=json_insert(CASE WHEN json_array_length(messages)>=12
        THEN json_remove(messages,'$[0]') ELSE messages END,
        '$[#]',json_object('id',?*2+(host=?),'host',host=?,'text',?)),
      host_sent=CASE WHEN host=? THEN ? ELSE host_sent END,
      guest_sent=CASE WHEN guest=? THEN ? ELSE guest_sent END,expires=?
      WHERE active=1 AND EXISTS (SELECT 1 FROM pair WHERE nearby AND ${match}
        AND CASE WHEN host=me THEN host_sent ELSE guest_sent END<=?) RETURNING id`,
      now,ticket,ticket,text,ticket,now,ticket,now,now+90000,now-1000));
  }else{
    if(op==='block'){
      sql.push(pair(`INSERT INTO whisper_limits(id,actor,other,blocked)
        SELECT me||them,me,them,1 FROM pair WHERE EXISTS (SELECT 1 FROM whispers WHERE ${match})
        ON CONFLICT(id) DO UPDATE SET blocked=1 RETURNING blocked`));
    }
    const allowed=op==='decline'?'guest=me AND host=them AND active=0':
      op==='end'?`${match} AND (host=me OR active=1)`:match;
    sql.push(pair(`DELETE FROM whispers WHERE EXISTS (SELECT 1 FROM pair WHERE ${allowed}) RETURNING id`));
  }
  const result=await db.batch(sql);
  const me=result[2].results[0] as {sid:string}|undefined;
  if(!me)return reply({error:'expired'},409);
  if(!result[3].results.length){
    if(op==='send'){
      const current=await chatState(db,me.sid);
      if(current?.peer===peer&&current.near&&current.status==='active')return reply({error:'cooldown'},429);
    }
    return reply({error:'unavailable'},409);
  }
  return reply({ok:true,chat:await chatState(db,me.sid)});
}
