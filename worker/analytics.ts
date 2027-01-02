// Write-only, first-party anonymous analytics. With browser storage cleared a
// new random browser ID is counted. No user identity is used here.
type Obj=Record<string,unknown>;
const object=(v:unknown):v is Obj=>!!v&&typeof v==='object'&&!Array.isArray(v);
const uuid=(v:unknown)=>typeof v==='string'&&/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(v);
const int=(v:unknown,max:number)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=max;
const stages=['','visit','move','undergrad','gradMove','master','phdMove','phd','alumni'];
export const gameDay=(n:number)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(n);
export function shiftDay(day:string,offset:number){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)}
const keys=['version','browser','sid','day','clicks','starts','tourStarts','studentStarts','tourSeconds','studentSeconds','missionCompletions','profileSaved','profileNew','sample','played','mode','language','level','stage','year','mission','limit'];
async function hash(value:string){
 const raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')
}
const invalid=()=>Response.json({error:'invalid'},{status:400});
function validPlay(v:unknown):v is Obj {
 return object(v)&&Object.keys(v).length===5&&uuid(v.id)&&int(v.seq,1000000)&&Number(v.seq)>0&&
  ['playing','paused','hidden','ended'].includes(String(v.state))&&['tour','student'].includes(String(v.mode))&&int(v.active,172800);
}
async function collectPlay(db:D1Database,browser:string,play:Obj,now:number){
 const id=await hash('vandy-analytics-play-v3:'+browser+':'+String(play.id).toLowerCase());
 const ended=play.state==='ended';
 // Server receipt times, never a client clock. An end-only packet cannot prove a start.
 await db.prepare(`INSERT INTO game_play_sessions (play_id,browser_id,started_at,last_seen,ended_at,sample_no,state,mode,active_seconds)
 VALUES (?,?,?,?,?,?,?,?,?)
 ON CONFLICT(play_id) DO UPDATE SET
 started_at=COALESCE(game_play_sessions.started_at,excluded.started_at),
 last_seen=MAX(game_play_sessions.last_seen,excluded.last_seen),
 ended_at=excluded.ended_at,sample_no=excluded.sample_no,state=excluded.state,mode=excluded.mode,
 active_seconds=MAX(game_play_sessions.active_seconds,excluded.active_seconds)
 WHERE game_play_sessions.ended_at IS NULL AND excluded.sample_no>game_play_sessions.sample_no`)
 .bind(id,browser,ended?null:now,now,ended?now:null,play.seq,play.state,play.mode,play.active).run();
}
export async function collectGameAnalytics(req:Request,db:D1Database,edgeCountry?:unknown){
 const now=Date.now();
 let d:Obj;try{d=await req.json()}catch{return invalid()}
 if(!object(d)||![2,3,4].includes(d.version as number)||Object.keys(d).length!==keys.length+(d.version!==2?1:0)||keys.some(k=>!Object.hasOwn(d,k))||
    (d.version!==2&&d.play!==null&&!validPlay(d.play))||(d.version!==2&&!Object.hasOwn(d,'play'))||
    !uuid(d.browser)||!uuid(d.sid)||typeof d.day!=='string'||![gameDay(now),shiftDay(gameDay(now),-1)].includes(d.day)||
    !int(d.clicks,100000)||!int(d.starts,1000)||!int(d.tourStarts,1000)||!int(d.studentStarts,1000)||
    Number(d.tourStarts)+Number(d.studentStarts)!==d.starts||!int(d.tourSeconds,86400)||!int(d.studentSeconds,86400)||
    Number(d.tourSeconds)+Number(d.studentSeconds)>90000||!int(d.missionCompletions,2000)||
    !int(d.profileSaved,1)||!int(d.profileNew,1)||Number(d.profileNew)>Number(d.profileSaved)||!int(d.sample,1000000)||!int(d.played,1)||!['home','tour','student'].includes(String(d.mode))||
    !['en','id','es'].includes(String(d.language))||!int(d.level,20)||!stages.includes(String(d.stage))||
    !int(d.year,20)||!int(d.mission,20)||!int(d.limit,20)||Number(d.mission)>Number(d.limit)||
    (Number(d.level)===0&&(d.stage!==''||d.year!==0||d.mission!==0||d.limit!==0))||
    (Number(d.level)>0&&(d.stage===''||Number(d.limit)===0)))return invalid();
 const browser=await hash('vandy-analytics-browser-v2:'+String(d.browser).toLowerCase());
 const key=await hash('vandy-analytics-session-v2:'+browser+':'+String(d.sid).toLowerCase()+':'+d.day);
 // Absolute session counters merge idempotently; retries and reordered
 // deliveries never inflate counts. A late home snapshot does not erase the
 // most recent game-level information from this browser.
 await db.prepare(`INSERT INTO game_analytics_sessions(
 session_day_id,browser_id,day,first_seen,last_seen,clicks,starts,tour_starts,student_starts,tour_seconds,student_seconds,
 mission_completions,profile_saved,profile_new,sample_no,played,mode,language,level,reached_level,stage,year,mission,mission_limit
 ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
 ON CONFLICT(session_day_id) DO UPDATE SET
 last_seen=excluded.last_seen,clicks=MAX(clicks,excluded.clicks),starts=MAX(starts,excluded.starts),
 tour_starts=MAX(tour_starts,excluded.tour_starts),student_starts=MAX(student_starts,excluded.student_starts),
 tour_seconds=MAX(tour_seconds,excluded.tour_seconds),student_seconds=MAX(student_seconds,excluded.student_seconds),
 mission_completions=MAX(mission_completions,excluded.mission_completions),profile_saved=MAX(profile_saved,excluded.profile_saved),profile_new=MAX(profile_new,excluded.profile_new),
 played=MAX(played,excluded.played),
 mode=CASE WHEN excluded.sample_no>=sample_no THEN excluded.mode ELSE mode END,
 language=CASE WHEN excluded.sample_no>=sample_no THEN excluded.language ELSE language END,
 sample_no=MAX(sample_no,excluded.sample_no),
 level=CASE WHEN excluded.level>0 AND excluded.sample_no>=sample_no THEN excluded.level ELSE level END,
 reached_level=MAX(reached_level,excluded.reached_level),
 stage=CASE WHEN excluded.level>0 AND excluded.sample_no>=sample_no THEN excluded.stage ELSE stage END,
 year=CASE WHEN excluded.level>0 AND excluded.sample_no>=sample_no THEN excluded.year ELSE year END,
 mission=CASE WHEN excluded.level>0 AND excluded.sample_no>=sample_no THEN excluded.mission ELSE mission END,
 mission_limit=CASE WHEN excluded.level>0 AND excluded.sample_no>=sample_no THEN excluded.mission_limit ELSE mission_limit END`)
 .bind(key,browser,d.day,now,now,d.clicks,d.starts,d.tourStarts,d.studentStarts,d.tourSeconds,d.studentSeconds,
  d.missionCompletions,d.profileSaved,d.profileNew,d.sample,d.played,d.mode,d.language,d.level,d.level,d.stage,d.year,d.mission,d.limit).run();
 if(d.version!==2&&validPlay(d.play))await collectPlay(db,browser,d.play,now);
 // Version 4 clients display the country-statistics disclosure; older clients
 // retain their original collection scope. Never derive country from IP or user headers.
 if(d.version===4){
  const country=typeof edgeCountry==='string'&&/^[A-Z]{2}$/.test(edgeCountry)&&edgeCountry!=='XX'?edgeCountry:'ZZ';
  const geoId=await hash('vandy-country-only-v4:'+country+':'+String(d.browser).toLowerCase());
  const geoDay=await hash('vandy-country-day-v4:'+geoId+':'+d.day);
  await db.prepare(`INSERT INTO game_geo_daily (geo_day_id,geo_id,day,country,played) VALUES (?,?,?,?,?)
   ON CONFLICT(geo_day_id) DO UPDATE SET played=MAX(played,excluded.played)`).bind(geoDay,geoId,d.day,country,d.played).run();
 }
 return new Response(null,{status:204})
}

// A separately requested, one-word player alias. A revoked ID is permanently
// tombstoned against late/retried share requests; statistics remain anonymous.
export async function collectAnalyticsNickname(req:Request,db:D1Database){
 let d:Obj;try{d=await req.json()}catch{return invalid()}
 if(!object(d)||Object.keys(d).length!==3||!uuid(d.browser)||!['share','remove'].includes(String(d.op))||typeof d.nickname!=='string')return invalid();
 const name=d.nickname.normalize('NFC').trim();
 if(d.op==='share'&&(!name||[...name].length>20||!/^\p{L}[\p{L}\p{M}]*(?:-\p{L}[\p{L}\p{M}]*)*$/u.test(name)))return invalid();
 if(d.op==='remove'&&name)return invalid();
 const browser=await hash('vandy-analytics-browser-v2:'+String(d.browser).toLowerCase());
 if(d.op==='remove')await db.prepare(`INSERT INTO game_analytics_names (browser_id,nickname,revoked) VALUES (?,'',1)
 ON CONFLICT(browser_id) DO UPDATE SET nickname='',revoked=1`).bind(browser).run();
 else await db.prepare(`INSERT INTO game_analytics_names (browser_id,nickname,revoked) VALUES (?,?,0)
 ON CONFLICT(browser_id) DO UPDATE SET nickname=excluded.nickname WHERE revoked=0`).bind(browser,name).run();
 return new Response(null,{status:204})
}
