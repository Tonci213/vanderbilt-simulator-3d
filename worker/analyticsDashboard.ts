import {gameDay,shiftDay} from './analytics.ts';
type Row=Record<string,unknown>;
const num=(v:unknown)=>Math.max(0,Number(v)||0);
const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const fmt=(v:unknown)=>num(v).toLocaleString('en-US');
const duration=(v:unknown)=>{const n=num(v), h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=Math.floor(n%60);return h?h+'h '+m+'m':m?m+'m '+s+'s':s+'s'};
const stageNames:Record<string,string>={visit:'Prospective',move:'New Undergrad',gradMove:'New Graduate',phdMove:'New PhD',undergrad:'Undergraduate',master:'Master / professional',phd:'PhD',alumni:'Alumni'};
const headers=new Headers({
 'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Type':'text/html; charset=utf-8',
 'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow',
 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
 'Vary':'Cookie, oai-authenticated-user-id'
});
const css=`
:root{color-scheme:dark;font:16px system-ui,-apple-system,BlinkMacSystemFont,sans-serif;background:#0a171b;color:#e9f0ee;--gold:#e6c581;--muted:#a9bdbb;--line:#2b4146;--panel:#14282d}
*{box-sizing:border-box}body{max-width:1320px;margin:0 auto;padding:28px 22px 44px}a{color:var(--gold)}header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}h1{font-size:clamp(27px,4vw,42px);font-weight:650;margin:0;color:#faf5de}h2{font-size:21px;margin:0 0 12px}p{color:var(--muted);line-height:1.55}.eyebrow{color:var(--gold);font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;margin-bottom:6px}
nav{display:flex;gap:8px;flex-wrap:wrap;align-items:center}nav a,.button{display:inline-block;text-decoration:none;padding:9px 12px;border:1px solid #547075;border-radius:8px;font-size:14px;color:#e8efed}nav a[aria-current],.primary{background:var(--gold);border-color:var(--gold);color:#19252a;font-weight:650}.foot{color:var(--muted);font-size:13px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(163px,1fr));gap:12px;margin:26px 0}.card,.panel{background:var(--panel);border:1px solid var(--line);border-radius:13px;padding:17px}.card strong{display:block;font-variant-numeric:tabular-nums;font-size:30px;line-height:1.22;color:#fff4dc;margin:7px 0}.card span{font-size:14px;color:#c3d2ce}.card small{display:block;font-size:12px;color:var(--muted);line-height:1.25}
.grid{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(0,1fr);gap:14px;margin:14px 0}.panel{margin:14px 0}.grid .panel{margin:0}.table-scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;text-align:left;font-variant-numeric:tabular-nums}th{font-size:13px;color:#c6d5d5;text-transform:uppercase;letter-spacing:.04em}th,td{border-bottom:1px solid var(--line);padding:10px 8px;white-space:nowrap}td{font-size:14px}tbody tr:last-child td{border-bottom:0}.bar{display:flex;align-items:center;gap:9px}.bar-track{background:#283f47;border-radius:5px;min-width:72px;height:9px;flex:1}.bar-fill{background:#e6c581;height:9px;border-radius:5px}.row{display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:12px 0;gap:10px}.row:last-child{border:0}.note{background:#12232a;border:1px solid #52636b;border-radius:10px;padding:13px 16px;margin:14px 0;font-size:14px;color:var(--muted);line-height:1.55}.legacy{border-color:#786a45}.tag{background:#34534e;color:#d1f3d4;border-radius:6px;padding:4px 8px;font-size:12px}.muted{color:var(--muted)}
@media(max-width:760px){body{padding:18px 13px 33px}.grid{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.card{padding:13px}.card strong{font-size:26px}.panel{padding:12px}}
`;
function html(title:string,body:string,status=200){return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+css+'</style></head><body>'+body+'</body></html>',{status,headers})}
function info(title:string,body:string,status:number){return html(title,'<header><div><div class="eyebrow">Campus analytics · Owner only</div><h1>'+esc(title)+'</h1></div></header><section class="panel">'+body+'</section>',status)}
const allowedRanges=[1,7,30,90];
const read=async(db:D1Database,query:string,...args:unknown[])=>{
 const {results}=await db.prepare(query).bind(...args).all<Row>();
 return results||[]
};
function cards(stats:Row){
 const visits=num(stats.visitors),played=num(stats.players),sec=num(stats.seconds);
 const entries=[['Visitors',fmt(visits),'Unique participating anonymous browser IDs'],['Game sessions',fmt(stats.sessions),'Page sessions with gameplay'],['Players started',fmt(played),'Unique browser IDs that played'],['New avatar profiles',fmt(stats.new_profiles),'First saved avatar recorded while statistics enabled'],['Profile browsers',fmt(stats.profiles),'Browsers with a saved avatar'],['Clicks / taps',fmt(stats.clicks),'Trusted page interactions'],['Active play time',duration(sec),'Visible game + recent activity'],['Avg per player',duration(played?sec/played:0),'Active time / players'],['Missions finished',fmt(stats.missions),'Observed new completions']];
 return '<section class="stats">'+entries.map(([a,b,c])=>'<div class="card"><span>'+a+'</span><strong>'+b+'</strong><small>'+c+'</small></div>').join('')+'</section>'
}
const rangeQuery=`
 SELECT COUNT(DISTINCT browser_id) visitors,SUM(CASE WHEN played=1 THEN 1 ELSE 0 END) sessions,
 COUNT(DISTINCT CASE WHEN played=1 THEN browser_id END) players,
 COUNT(DISTINCT CASE WHEN profile_saved=1 THEN browser_id END) profiles,
 COUNT(DISTINCT CASE WHEN profile_new=1 THEN browser_id END) new_profiles,
 SUM(clicks) clicks,SUM(tour_seconds+student_seconds) seconds,SUM(mission_completions) missions,
 SUM(tour_starts) tour_starts,SUM(student_starts) student_starts,SUM(tour_seconds) tour_seconds,SUM(student_seconds) student_seconds
 FROM game_analytics_sessions WHERE day>=? AND day<=?`;
export async function analyticsDashboard(req:Request,db:D1Database|undefined,ownerEmail:string|undefined){
 // Sites provides these verified request-identity headers at its ingress.
 // An owner isn't a public game visitor or a local storage/browser token.
 if(req.method!=='GET'&&req.method!=='HEAD')return info('Method not allowed','<p>Use the dashboard page.</p>',405);
 if(!ownerEmail?.trim())return info('Dashboard unavailable','<p>Owner authentication must be configured before this dashboard can be opened.</p>',503);
 const user=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');
 if(!user||!email)return new Response(null,{status:302,headers:{...Object.fromEntries(headers),Location:'/signin-with-chatgpt?return_to=%2Fanalytics'}});
 if(email.trim().toLowerCase()!==ownerEmail.trim().toLowerCase())return info('Owner access only','<p>This dashboard is restricted to the simulator owner.</p><a class="button" href="/signout-with-chatgpt?return_to=%2Fanalytics" target="_top">Switch account</a>',403);
 if(!db)return info('Dashboard unavailable','<p>The analytics database is not connected.</p>',503);
 if(req.method==='HEAD')return new Response(null,{headers});
 try{
  const url=new URL(req.url),requested=Number(url.searchParams.get('days')||7),days=allowedRanges.includes(requested)?requested:7;
  const page=Math.max(1,Math.min(1000,Math.floor(Number(url.searchParams.get('page'))||1)));
  const now=Date.now(),today=gameDay(now),start=shiftDay(today,-(days-1));
  const [summary,dailyRaw,legacy,lang,players,first,playerCount]=await Promise.all([
   read(db,rangeQuery,start,today),
   read(db,`SELECT day,COUNT(DISTINCT browser_id) visitors,COUNT(DISTINCT CASE WHEN played=1 THEN browser_id END) players,
     SUM(played) sessions,COUNT(DISTINCT CASE WHEN profile_saved=1 THEN browser_id END) profiles,
 COUNT(DISTINCT CASE WHEN profile_new=1 THEN browser_id END) new_profiles,
     SUM(clicks) clicks,SUM(tour_seconds+student_seconds) seconds,SUM(mission_completions) missions
     FROM game_analytics_sessions WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day DESC`,start,today),
   read(db,'SELECT unique_browsers,saved_profiles FROM private_game_totals WHERE id=1'),
   read(db,'SELECT language,COUNT(*) sessions FROM game_analytics_sessions WHERE day BETWEEN ? AND ? AND played=1 GROUP BY language ORDER BY sessions DESC',start,today),
   // Range engagement is separate from lifetime highest level; latest nonzero
   // game progress is selected without ever reading legacy private profiles.
   read(db,`WITH totals AS (
     SELECT browser_id,SUM(played) sessions,SUM(clicks) clicks,SUM(tour_seconds+student_seconds) seconds,
     SUM(mission_completions) missions,MAX(last_seen) last_seen
     FROM game_analytics_sessions WHERE day BETWEEN ? AND ?
     GROUP BY browser_id HAVING SUM(played)>0 OR MAX(profile_saved)>0
   ), progress AS (
     SELECT browser_id,level,stage,year,mission,mission_limit,
     ROW_NUMBER() OVER (PARTITION BY browser_id ORDER BY last_seen DESC, session_day_id DESC) pos
     FROM game_analytics_sessions WHERE level>0
   ), reached AS (
     SELECT browser_id,MAX(reached_level) highest FROM game_analytics_sessions GROUP BY browser_id
   )
   SELECT substr(t.browser_id,1,10) player,t.sessions,t.clicks,t.seconds,t.missions,
     p.level,p.stage,p.year,p.mission,p.mission_limit,r.highest
   FROM totals t LEFT JOIN progress p ON p.browser_id=t.browser_id AND p.pos=1
   LEFT JOIN reached r ON r.browser_id=t.browser_id
   ORDER BY t.last_seen DESC,t.browser_id LIMIT 100 OFFSET ?`,start,today,(page-1)*100),
   read(db,'SELECT MIN(day) first_day FROM game_analytics_sessions'),
   read(db,`SELECT COUNT(DISTINCT browser_id) players FROM game_analytics_sessions WHERE day BETWEEN ? AND ? AND (played=1 OR profile_saved=1)`,start,today)
  ]);
  const stat=summary[0]||{},old=legacy[0],firstDay=String(first[0]?.first_day||''),maxVisitors=Math.max(1,...dailyRaw.map(x=>num(x.visitors)));
  const covered=new Map(dailyRaw.map(x=>[x.day,x]));
  const rows=Array.from({length:days},(_,i)=>shiftDay(today,-i)).map(day=>{
   const r=covered.get(day);if(!r)return '<tr><td>'+day+'</td><td colspan="7" class="muted">— No observations recorded</td></tr>';
   return '<tr><td>'+day+'</td><td><div class="bar"><b>'+fmt(r.visitors)+'</b><div class="bar-track"><div class="bar-fill" style="width:'+Math.round(num(r.visitors)/maxVisitors*100)+'%"></div></div></div></td>'+
   [r.players,r.sessions,r.new_profiles,r.clicks].map(n=>'<td>'+fmt(n)+'</td>').join('')+'<td>'+duration(r.seconds)+'</td><td>'+fmt(r.missions)+'</td></tr>'
  }).join('');
  const langName:Record<string,string>={en:'English',id:'Bahasa Indonesia',es:'Español'};
  const breakdown='<div class="row"><span>Campus Tour</span><b>'+fmt(stat.tour_starts)+' starts · '+duration(stat.tour_seconds)+'</b></div>'+
   '<div class="row"><span>Student Life</span><b>'+fmt(stat.student_starts)+' starts · '+duration(stat.student_seconds)+'</b></div><h2 style="margin-top:22px">Last session language</h2>'+
   (lang.length?lang.map(r=>'<div class="row"><span>'+esc(langName[String(r.language)]||r.language)+'</span><b>'+fmt(r.sessions)+' sessions</b></div>').join(''):'<p>No observations recorded.</p>');
  const playerRows=players.map(r=>'<tr><td><b>Player '+esc(r.player)+'</b></td><td>'+fmt(r.sessions)+'</td><td>'+duration(r.seconds)+'</td><td>'+fmt(r.clicks)+'</td><td>'+fmt(r.missions)+'</td><td>'+
   (num(r.level)?'<span class="tag">Level '+fmt(r.level)+'</span> '+esc(stageNames[String(r.stage)]||'')+(num(r.year)?' · Year '+fmt(r.year):'')+' · '+fmt(r.mission)+'/'+fmt(r.mission_limit):'—')+'</td><td>'+(num(r.highest)?'Level '+fmt(r.highest):'—')+'</td></tr>').join('');
  const pagination='<nav style="margin-top:12px">'+(page>1?'<a href="/analytics?days='+days+'&amp;page='+(page-1)+'">Previous</a>':'')+
   (num(playerCount[0]?.players)>page*100?'<a href="/analytics?days='+days+'&amp;page='+(page+1)+'">Next 100</a>':'')+'</nav>';
  return html('Vanderbilt Simulator · Owner analytics',
   '<header><div><div class="eyebrow">Vanderbilt simulator · Private owner analytics</div><h1>Game activity dashboard</h1><p>Recorded anonymous gameplay · '+start+' to '+today+' · America/Chicago</p></div><nav>'+
   allowedRanges.map(n=>'<a href="/analytics?days='+n+'" '+(n===days?'aria-current="page"':'')+'>'+ (n===1?'Today':n+' days')+'</a>').join('')+
   '<a href="/analytics?days='+days+'&amp;page='+page+'">Refresh</a><a href="/signout-with-chatgpt?return_to=%2Fanalytics" target="_top">Sign out</a></nav></header>'+
   cards(stat)+
   '<section class="note">Statistics count participating browsers automatically and can be turned off in the home screen or Pause menu. Prior opt-outs and browser privacy signals are respected. No names, email, IP, avatar appearance, locations, chat or identifiers from other services are collected. Anonymous browser IDs are estimates, not individual people or registered accounts. Clearing storage, using another browser or choosing not to share changes coverage. Active play time excludes hidden tabs and pauses after 60 seconds without interaction; multiple tabs may overlap. Current/reached level reflects the last report from this browser. Offline or closed tabs may miss a final sample. These are client-reported measurements, not a guaranteed census or fraud-proof audit.</section>'+
   (old?'<section class="note legacy"><b>Historical tracking (separate): '+fmt(old.unique_browsers)+' unique browser IDs · '+fmt(old.saved_profiles)+' saved avatar profiles.</b> Earlier visits did not record daily activity, clicks, play time or progress. They are not combined with the new anonymous metrics.</section>':'')+
   '<section class="grid"><article class="panel"><h2>Daily activity</h2><p class="foot">'+(firstDay?'New statistics began '+esc(firstDay)+'.':'No anonymous analytics have been received yet.')+'</p><div class="table-scroll"><table><thead><tr><th>Date</th><th>Visitors</th><th>Played</th><th>Sessions</th><th>New profiles</th><th>Clicks</th><th>Active</th><th>Missions</th></tr></thead><tbody>'+rows+'</tbody></table></div></article>'+
   '<article class="panel"><h2>Mode engagement</h2>'+breakdown+'</article></section>'+
   '<section class="panel"><h2>Anonymous player progress</h2><p class="foot">Range-based duration, sessions and clicks. Latest recorded current and highest lifetime level. IDs are shortened hashes and contain no nickname.</p><div class="table-scroll"><table><thead><tr><th>Browser player</th><th>Sessions</th><th>Active time</th><th>Clicks</th><th>Missions</th><th>Current game progress</th><th>Highest level</th></tr></thead><tbody>'+
   (playerRows||'<tr><td colspan="7" class="muted">No participating players have reported gameplay yet.</td></tr>')+'</tbody></table></div>'+pagination+'</section>'+
   '<footer class="foot">Owner access is checked on every request. This independent student project is not affiliated with Vanderbilt University.</footer>');
 }catch{return info('Dashboard unavailable','<p>Statistics cannot be read right now. Confirm database migration and retry.</p>',503)}
}
