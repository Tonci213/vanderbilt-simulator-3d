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
export async function collectGameAnalytics(req:Request,db:D1Database){
 const now=Date.now();
 let d:Obj;try{d=await req.json()}catch{return invalid()}
 if(!object(d)||Object.keys(d).length!==keys.length||keys.some(k=>!Object.hasOwn(d,k))||d.version!==2||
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
 return new Response(null,{status:204})
}
