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
// CSS-only depth and color; no external images, libraries or tracking.
// All metric text is server-rendered from the authorized database result.
const css=`
:root{color-scheme:dark;font:16px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;--gold:#f2cf79;--ink:#101924;--muted:#b5c4d7;--panel:#182739;--line:#41546c;background:#0b1524;color:#f3f6fa}
*{box-sizing:border-box}html{min-width:0;scroll-behavior:smooth}body{width:min(100%,1390px);min-width:0;margin:0 auto;padding:34px 28px 54px;background:radial-gradient(ellipse at 6% 6%,#253957 0,transparent 35%),radial-gradient(ellipse at 93% 25%,#142b3d 0,transparent 39%)}a{color:var(--gold)}a:focus-visible,summary:focus-visible{outline:3px solid #ffdc82;outline-offset:4px}
h1,h2,h3,p{margin-top:0}h1{font-size:clamp(2rem,4.7vw,3.55rem);line-height:1.05;letter-spacing:-.055em;font-weight:750;color:#fff7db;margin:15px 0 13px}h2{font-size:clamp(20px,2.1vw,25px);line-height:1.2;letter-spacing:-.025em;margin:0 0 8px}h3{font-size:16px;line-height:1.3;margin:0}p{color:var(--muted);line-height:1.5}
.eyebrow{font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;font-weight:750;color:var(--gold)}.muted,.foot{color:var(--muted);font-size:.88rem;line-height:1.5}.pill{display:inline-flex;gap:7px;align-items:center;padding:6px 10px;border:1px solid #88ae8a66;background:#18382b;color:#baf4c0;border-radius:999px;font-size:.81rem;font-weight:650;white-space:nowrap}.pill svg{width:14px;height:14px}
.hero{position:relative;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(230px,.8fr);align-items:center;gap:18px;isolation:isolate;background:linear-gradient(123deg,#2b4160 0%,#172c47 45%,#142037 80%);border:1px solid #607b9e;border-bottom:5px solid #0b192b;border-radius:24px;padding:27px 29px;box-shadow:0 17px 34px #040b135e,inset 0 1px 0 #ffffff30;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 78% 65%,#d8a94c25,transparent 56%);pointer-events:none}.hero-copy{min-width:0}.hero-copy p{max-width:58ch;font-size:1rem;margin:0 0 18px;color:#d7e2f0}.hero-meta{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}.period{color:#ccdaeb;font-size:.88rem;font-variant-numeric:tabular-nums}
.hero-art{min-width:0;display:grid;place-items:center;min-height:190px;position:relative;isolation:isolate}.campus-art{width:min(100%,290px);height:auto;filter:drop-shadow(0 14px 14px #02091480)}.art-caption{font-size:12px;line-height:1.3;letter-spacing:.11em;text-transform:uppercase;color:#cbd9e9;text-align:center;margin:6px 0 0}.hero-art .glow{position:absolute;width:78%;height:60%;border:1px solid #d9bd7e33;border-radius:50%;background:radial-gradient(ellipse,#e4b96522,transparent 70%);z-index:-1;transform:rotate(-14deg)}
.toolbar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin:25px 0 15px}.toolbar-title{font-weight:700;font-size:.9rem;color:#d7e2f0}.toolbar-controls{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
nav{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.range{display:inline-flex;align-items:center;gap:3px;background:#071321;border:1px solid #32455e;border-radius:12px;padding:4px;box-shadow:inset 0 2px 5px #0004}.range a,.button,nav.action a{display:inline-flex;align-items:center;justify-content:center;gap:7px;text-decoration:none;min-height:43px;padding:9px 14px;border-radius:9px;font-size:.89rem;font-weight:600;color:#d6e2f1;white-space:nowrap}.range a[aria-current]{background:linear-gradient(#ffe19a,#dba950);color:#20202a;box-shadow:0 3px 0 #8d6329,inset 0 1px 0 #fff8}.button,nav.action a{background:linear-gradient(#293e59,#1a2b41);border:1px solid #536984;border-bottom:3px solid #091626;box-shadow:0 4px 8px #0003}.button svg,nav.action svg{width:16px;height:16px}nav a:hover,.button:hover{filter:brightness(1.16)}.section-label{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px;margin:24px 0 14px}.section-label h2{margin:0}.section-label p{margin:0;font-size:.86rem}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin:0 0 25px}.card{position:relative;isolation:isolate;overflow:hidden;min-width:0;min-height:167px;border-radius:18px;padding:16px 17px 18px;background:linear-gradient(145deg,var(--tint),#182a40 75%);border:1px solid #536984;border-color:color-mix(in srgb,var(--accent) 48%,#1f3147);border-bottom:5px solid var(--base);box-shadow:0 9px 17px #030a1552,inset 0 1px 0 #ffffff22;transition:transform .18s ease,box-shadow .18s ease}.card:after{content:"";position:absolute;z-index:-1;right:-28px;bottom:-40px;width:150px;height:140px;border-radius:39%;transform:rotate(-22deg);border:1px solid var(--accent);opacity:.16;box-shadow:inset 0 0 0 15px color-mix(in srgb,var(--accent) 15%,transparent),inset 0 0 0 30px color-mix(in srgb,var(--accent) 8%,transparent)}
.card-head{display:flex;gap:10px;align-items:center;min-width:0}.card-label{font-size:.91rem;line-height:1.25;font-weight:650;color:#e1ebf8;overflow-wrap:break-word}.card-icon{width:43px;height:43px;border-radius:12px;flex:none;display:grid;place-items:center;background:var(--accent);background:linear-gradient(140deg,var(--accent),color-mix(in srgb,var(--accent) 40%,#1b2b44));border:1px solid #ffffff6a;border-bottom:4px solid var(--base);box-shadow:0 4px 10px #0004;color:#0e1a2b}.card-icon svg{width:23px;height:23px;stroke-width:1.8}.card strong{display:block;font-size:clamp(1.8rem,3.8vw,2.65rem);letter-spacing:-.04em;line-height:1.15;font-variant-numeric:tabular-nums;color:#f9fbff;margin:12px 0 5px;overflow-wrap:anywhere}.card small{display:block;font-size:.79rem;color:#c3d3e4;line-height:1.4}
.gold{--accent:#f2d17a;--base:#8b6030;--tint:#3f3c36}.aqua{--accent:#7be2e5;--base:#226473;--tint:#174854}.violet{--accent:#bdb0ff;--base:#534582;--tint:#38365e}.lime{--accent:#b5ef92;--base:#416f45;--tint:#2d4d3e}.blue{--accent:#82b8ff;--base:#30588d;--tint:#24466f}.orange{--accent:#ffb276;--base:#9f613b;--tint:#4f3a3b}.mint{--accent:#7ee6bb;--base:#2a795f;--tint:#205247}.rose{--accent:#f2a3c5;--base:#87496b;--tint:#49344c}.teal{--accent:#85cadf;--base:#366477;--tint:#294758}
.panel{min-width:0;position:relative;border-radius:19px;padding:20px;background:linear-gradient(155deg,#21354e,#142235);border:1px solid #4a617d;border-bottom:4px solid #081524;box-shadow:0 9px 20px #040b1552,inset 0 1px 0 #ffffff16;margin:17px 0}.panel h2{color:#f2f6ff}.panel p{font-size:.89rem}.panel-title{display:flex;align-items:center;gap:9px}.panel-title svg{width:21px;height:21px;color:#f2cf79}.panel .foot{margin-bottom:12px}.grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:16px;margin:17px 0}.grid .panel{margin:0}
.chart{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:7px;padding:10px 3px 0;min-height:152px}.chart-item{display:grid;grid-template-rows:1fr 18px;min-width:0;gap:5px;text-align:center}.chart-plot{height:122px;position:relative;display:flex;align-items:flex-end;justify-content:center;background:repeating-linear-gradient(to top,transparent 0,transparent 29px,#a3b9d219 30px,#a3b9d219 31px);border-bottom:1px solid #62799566;border-radius:7px 7px 0 0;min-width:0}.chart-num{position:absolute;bottom:calc(var(--pc) * 1% + 8px);left:50%;transform:translateX(-50%);font-variant-numeric:tabular-nums;color:#fff0c8;font-size:.72rem;font-weight:700;white-space:nowrap}.chart-column{height:calc(var(--pc)*1%);min-height:4px;width:min(65%,30px);display:block;position:relative;background:linear-gradient(90deg,#b78c42,#f9d57d 22%,#f0c66d 78%,#946d29);border:1px solid #fff0b67d;border-bottom:0;border-radius:4px 4px 1px 1px;box-shadow:3px 2px 0 #94652e,0 4px 8px #0004}.chart-column.missing{height:3px;background:#8b9db64d;border:0;box-shadow:none}.chart-day{font-size:.68rem;color:#c5d4e5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.chart-item.no-data .chart-num{bottom:10px;color:#a4b5c8}.chart-foot{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:12px 0 0;color:#c4d4e7;font-size:.75rem}
.mode-card{position:relative;display:grid;grid-template-columns:46px 1fr;gap:11px;align-items:center;padding:12px;margin:11px 0;border:1px solid #536984;border-color:color-mix(in srgb,var(--accent) 45%,#243b55);background:linear-gradient(140deg,var(--tint),#162940 90%);border-radius:12px;border-bottom:3px solid var(--base)}.mode-card .card-icon{width:40px;height:40px}.mode-card .card-icon svg{width:21px;height:21px}.mode-card b{font-size:1rem;color:#edf4ff}.mode-card small{color:#ceddeb;font-size:.79rem;display:block;margin-top:3px}.mode-meter,.mini-meter{height:8px;margin-top:8px;border:1px solid #5b729166;border-radius:6px;background:#091526;overflow:hidden;box-shadow:inset 0 2px 3px #0005}.mode-meter i,.mini-meter i{display:block;height:100%;border-radius:5px;background:var(--accent);background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 52%,white));box-shadow:0 1px 2px #0005}.language-list{margin:10px 0 0}.row{display:flex;justify-content:space-between;border-bottom:1px solid #51668066;padding:11px 0;gap:11px;align-items:center}.row:last-child{border:0}.row span{color:#dce7f5;font-size:.88rem}.row b{color:#f5e8cb;font-size:.86rem;font-variant-numeric:tabular-nums}
.table-scroll{width:100%;min-width:0;overflow-x:auto}table{border-collapse:separate;border-spacing:0;width:100%;font-variant-numeric:tabular-nums;text-align:left}th{font-size:.76rem;letter-spacing:.04em;text-transform:uppercase;color:#dbe8f5;background:#0e1d30;font-weight:700}th:first-child{border-radius:9px 0 0 9px}th:last-child{border-radius:0 9px 9px 0}th,td{padding:12px 10px;line-height:1.35;vertical-align:middle}td{font-size:.88rem;border-bottom:1px solid #455a7466;color:#e0ebfa}tbody tr:nth-child(even){background:#10203450}tr:last-child td{border-bottom:0}.empty td{font-size:.82rem;color:#b9c8d8}.empty .empty-message{color:#b9c8d8;font-style:normal}.bar{display:flex;align-items:center;gap:8px;min-width:65px}.bar-track{height:7px;min-width:24px;flex:1;border-radius:5px;background:#0b192b;border:1px solid #526a8577;box-shadow:inset 0 1px 3px #0007}.bar-fill{height:100%;border-radius:4px;background:linear-gradient(90deg,#d1a653,#ffdd86)}.player-id{display:flex;align-items:center;gap:8px;min-width:0;word-break:break-word}.player-id svg{width:22px;height:22px;flex:none;color:#a6caff}.player-id b{font-size:.82rem}.tag{display:inline-block;background:#1b5548;color:#b9f5d7;border:1px solid #7ce4ae55;border-radius:7px;padding:4px 8px;font-size:.76rem;font-weight:700;white-space:nowrap}.progress-label{display:flex;align-items:center;gap:5px 7px;flex-wrap:wrap;min-width:0;font-size:.81rem}.progress-label span:last-child{color:#c7dbef}.progress-cell{min-width:130px}.mini-meter{--accent:#8be5b9;height:6px;max-width:160px}
.note{line-height:1.55;font-size:.87rem;color:#bdcede}.note h2{font-size:1.1rem}.legacy{padding:18px 21px;background:linear-gradient(140deg,#3c3429,#243248);border-color:#8e7957;border-bottom-color:#34291a}.legacy strong{color:#f5d786}.legacy p{font-size:.89rem;margin:7px 0 0;color:#e0d9cc}.privacy{background:#142338;border:1px solid #475d78;box-shadow:none;border-bottom:1px solid #475d78}.privacy summary{cursor:pointer;font-weight:700;color:#e6edf6}.privacy summary svg{width:15px;height:15px;vertical-align:-2px;margin-right:4px;color:#f2cf79}.privacy p{margin:10px 0 0;color:#b9c8d9;font-size:.88rem}.footer{margin:22px 0 0;font-size:.79rem;color:#a8b9ca;line-height:1.5}.pag{margin-top:14px}
.session-status{display:inline-flex;max-width:100%;align-items:center;gap:6px;border-radius:8px;padding:6px 9px;border:1px solid #627995;color:#deebfc;background:#263a51;font-size:.82rem;font-weight:650;line-height:1.3}.session-status.playing{color:#d3ffcc;background:#24543d;border-color:#6bd490}.session-status.paused,.session-status.hidden{color:#ffe7ad;background:#53472c;border-color:#b29455}.session-status.timeout{color:#ffd1c7;background:#58372f;border-color:#b17d68}.session-status.ended{color:#cfdcf0;background:#293b53;border-color:#657e9c}.session-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:13px 0}.session-kpi{background:linear-gradient(145deg,#294763,#14283d);border:1px solid #637f99;border-bottom:3px solid #0b1a2b;border-radius:12px;padding:13px 14px;min-width:0;box-shadow:0 4px 10px #0003}.session-kpi strong{display:block;color:#caffcc;font-size:1.65rem;line-height:1.2}.session-kpi span{font-size:.83rem;color:#e0eafd}.player-table .player-time{min-width:125px}.player-time time{display:inline-block;line-height:1.45}.player-time .muted{font-size:.78rem}.timeline time{white-space:normal;font-variant-numeric:tabular-nums;display:inline-block;min-width:106px}.timeline table{min-width:895px}.timeline-head{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap}.timeline-head a{min-height:38px}.historic details summary{cursor:pointer;color:#e7edf7;font-weight:650}.historic details p{margin:8px 0}.timeline .empty td{min-width:0}.timeline .session-status{white-space:normal}.timeline .foot{margin:5px 0 10px}
@media(max-width:750px){.player-table .player-time{min-width:0}.timeline table{min-width:0}.timeline time{min-width:0}.session-kpis{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.session-kpi{padding:9px 7px}.session-kpi strong{font-size:1.3rem}.session-kpi span{font-size:.72rem}.timeline .session-status{font-size:.8rem}}
@media(hover:hover){.card:hover{transform:translateY(-3px);box-shadow:0 14px 22px #02081275,inset 0 1px 0 #ffffff25}}
@media(max-width:1000px){.grid{grid-template-columns:1fr}.grid .panel{min-width:0}.hero{grid-template-columns:minmax(0,1.15fr) minmax(150px,.85fr)}}
@media(max-width:750px){body{padding:16px 13px 32px}.hero{grid-template-columns:1fr;gap:9px;padding:19px;border-radius:18px}.hero-art{min-height:0;max-height:110px;overflow:hidden;place-items:center;display:none}.hero-copy p{font-size:.94rem;margin-bottom:12px}.hero h1{font-size:clamp(1.9rem,8.5vw,2.6rem);line-height:1.1}.toolbar{align-items:flex-start;flex-direction:column;gap:9px;margin-top:19px}.toolbar-controls{width:100%;justify-content:space-between;gap:9px}.range{max-width:100%;width:100%;flex:1 0 100%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.range a{padding:8px 5px;white-space:normal;text-align:center;font-size:.85rem;min-height:43px}.toolbar-controls nav.action{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-bottom:20px}.card{min-height:150px;padding:12px 11px 14px;border-radius:14px}.card-icon{width:36px;height:36px;border-radius:10px;border-bottom-width:3px}.card-icon svg{width:20px;height:20px}.card-head{gap:7px}.card-label{font-size:.84rem;line-height:1.2}.card strong{font-size:clamp(1.55rem,7vw,2rem);margin:10px 0 4px;line-height:1.1}.card small{font-size:.75rem;line-height:1.3}.card:last-child:nth-child(odd){grid-column:1/-1;min-height:121px}.panel{padding:14px 13px;border-radius:15px}.chart{gap:4px}.chart-num{font-size:.69rem}.chart-day{font-size:.65rem}.table-scroll{overflow:visible}table,tbody{display:block;width:100%}thead{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 10px;background:#11253b;border:1px solid #50647e88;border-radius:11px;margin:9px 0;padding:10px;box-shadow:0 3px 0 #081727}tbody tr:nth-child(even){background:#152a42}td{display:block;padding:8px 5px;border:0;min-width:0;overflow-wrap:anywhere;font-size:.9rem}td:first-child{grid-column:1/-1;border-bottom:1px solid #50647e66;color:#fff0cd;font-size:1rem;font-weight:700;padding-bottom:9px}td[data-label]::before{content:attr(data-label);display:block;font-size:.72rem;line-height:1.35;color:#b7c9df;margin:0 0 3px;font-weight:600;letter-spacing:.015em}td.progress-cell{grid-column:1/-1;min-width:0}.empty .empty-message{grid-column:1/-1;border:0;font-size:.82rem}.empty td:first-child{font-size:.87rem}.player-id b{font-size:.91rem}.mini-meter{max-width:100%}.bar{min-width:0}.panel-title{gap:7px}.period{font-size:.82rem}}
@media(max-width:750px){.chart-long{grid-template-columns:repeat(7,minmax(0,1fr))}.chart-long .chart-item:nth-child(-n+7){display:none}}
@media(max-width:360px){body{padding:12px 9px 26px}.hero{padding:15px}.card{padding:11px 9px}.card-head{gap:6px}.card-icon{width:31px;height:31px}.card-icon svg{width:18px;height:18px}.card-label{font-size:.78rem}.chart{gap:3px}.range a{font-size:.79rem}.table-scroll tbody tr{padding:8px}.panel{padding:12px 10px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}.card{transition:none}.card:hover{transform:none}}
`;
function html(title:string,body:string,status=200,refreshURL=""){return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+(refreshURL?'<meta http-equiv="refresh" content="30;url='+esc(refreshURL)+'">':'')+'<style>'+css+'</style></head><body>'+body+'</body></html>',{status,headers})}
function info(title:string,body:string,status:number){return html(title,'<header><div><div class="eyebrow">Campus analytics · Owner only</div><h1>'+esc(title)+'</h1></div></header><section class="panel">'+body+'</section>',status)}
const allowedRanges=[1,7,30,90];
const sessionTime=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true,timeZoneName:'short'});
const stamp=(v:unknown)=>num(v)?'<time datetime="'+new Date(num(v)).toISOString()+'">'+esc(sessionTime.format(num(v)))+'</time>':'—';
const sessionStatus=(r:Row,now:number)=>{
 if(num(r.ended_at))return ['Ended','ended'];
 if(now-num(r.last_seen)>90000)return ['Timed out · end unknown','timeout'];
 if(r.state==='hidden')return ['Background tab','hidden'];
 if(r.state==='paused')return ['Paused','paused'];
 return ['Playing','playing'];
};
const playerCell=(r:Row)=>'<div class="player-id">'+icon('player')+'<b>'+(r.nickname?esc(r.nickname)+' <small>Player '+esc(r.player)+'</small>':'Player '+esc(r.player))+'</b></div>';
function timelineRow(r:Row,now:number){
 const [label,tone]=sessionStatus(r,now);
 return '<tr><td>'+playerCell(r)+'</td><td data-label="Mode">'+(r.mode==='student'?'Student Life':'Campus Tour')+'</td>'+
 '<td data-label="Started">'+stamp(r.started_at)+'</td><td data-label="Last seen">'+stamp(r.last_seen)+'</td>'+
 '<td data-label="Ended explicitly">'+stamp(r.ended_at)+'</td><td data-label="Observed span">'+(num(r.started_at)?duration(Math.max(0,(num(r.ended_at||r.last_seen)-num(r.started_at))/1000)):'—')+'</td>'+
 '<td data-label="Active play">'+duration(r.active_seconds)+'</td><td data-label="Status"><span class="session-status '+tone+'">'+label+'</span></td></tr>';
}
const read=async(db:D1Database,query:string,...args:unknown[])=>{
 const {results}=await db.prepare(query).bind(...args).all<Row>();
 return results||[]
};
const iconPaths:Record<string,string>={
 users:'<path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M17 14a4 4 0 0 1 4 4v2"/><circle cx="9" cy="7" r="3"/><path d="M16 4a3 3 0 0 1 0 6"/>',
 game:'<path d="M7 7h10a4 4 0 0 1 4 3.5l1 5.5a3 3 0 0 1-4.9 2l-3-2h-4.2l-3 2A3 3 0 0 1 2 16l1-5.5A4 4 0 0 1 7 7Z"/><path d="M7 10v5m-2.5-2.5h5M16 11h.1M19 14h.1"/>',
 player:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21v-3a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v3Z"/>',
 plus:'<circle cx="8" cy="7" r="3"/><path d="M2 20v-3a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v3M18 8v8m-4-4h8"/>',
 profile:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M6 16a3 3 0 0 1 6 0m3-6h3m-3 4h3"/>',
 click:'<path d="m5 3 14 11-7 1-3 6-4-18Zm9 13 4 4"/><path d="M17 3v4m-2-2h4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
 average:'<path d="M4 20V4m0 16h16M7 16l4-5 3 3 5-8"/><path d="M16 6h3v3"/>',
 mission:'<path d="M12 2.8 15 9l6.8.8-5 4.8 1.2 6.6-6-3.2-6 3.2 1.2-6.6-5-4.8L9 9l3-6.2Z"/>',
 campus:'<path d="m2 9 10-6 10 6-10 5-10-5Zm3 4v6m5-4v4m4-4v4m5-6v6M3 21h18"/>',
 cap:'<path d="m2 10 10-5 10 5-10 5-10-5Zm5 3v4c3 3 7 3 10 0v-4M22 10v7"/>',
 chart:'<path d="M4 20V4m0 16h16M8 16v-4m4 4V8m4 8V5m4 11v-6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 13-4l2 3M19 15a8 8 0 0 1-13 4l-2-3"/>',
 exit:'<path d="M11 4H5v16h6m3-12 5 4-5 4m5-4H9"/>'
};
const icon=(name:string)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]||iconPaths.chart)+'</svg>';
// Decorative isometric campus building, not an additional metric.
const campusArt='<svg class="campus-art" viewBox="0 0 320 195" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stylized 3D campus illustration"><defs><linearGradient id="roof" x2="0.9" y2="1"><stop stop-color="#f6dc94"/><stop offset="1" stop-color="#a67a32"/></linearGradient><linearGradient id="wall" x2="0.9" y2="1"><stop stop-color="#e5d5ad"/><stop offset="1" stop-color="#aa9366"/></linearGradient></defs><path d="m22 137 144-57 139 51-144 59Z" fill="#294f64" stroke="#819fa6" stroke-width="1.4"/><path d="m22 137 139 53v-9L22 128Zm139 53 144-59v-8l-144 58Z" fill="#0d263a"/><path d="M39 125 166 74 288 121 161 174Z" fill="#395c53"/><path d="m112 144 101-39 30 13-101 39Z" fill="#b3ab91"/><g stroke="#172c43" stroke-width="1.4" stroke-linejoin="round"><path d="m79 82 53-24 61 25-53 24Z" fill="url(#roof)"/><path d="M79 82v45l61 25v-45Z" fill="url(#wall)"/><path d="m140 107 53-24v45l-53 24Z" fill="#8e7954"/><path d="m69 80 62-32 72 32-10 7-62-24-52 24Z" fill="#a37d3f"/><path d="M131 48v-6l72 38-10 7-62-24-52 24-10-7 62-32Z" fill="#cfab61"/><path d="m130 57 32-14 36 15-32 14Z" fill="#e2ca8b"/><path d="M130 57v28l36 15V72Z" fill="#e7d6ae"/><path d="m166 72 32-14v28l-32 14Z" fill="#907d5a"/><path d="m127 56 35-30 39 30-35-13Z" fill="#a67a32"/><path d="m162 26 4-7 35 37-35-13Z" fill="#f3d58a"/><path d="M160 19v-8l3-3 3 3v8Z" fill="#f6dc94"/><path d="M94 96v17l9 4v-17Zm23 9v17l9 4v-17ZM151 113v17l10-4v-17Zm23-10v17l10-4v-17Z" fill="#26465c"/><path d="M142 69v14l9 4V73Zm31 7v14l11-5V71Z" fill="#29435d"/><path d="m111 130 10 4 1-12-10-4Z" fill="#7b623d"/><path d="m93 128 12-5 12 5-12 5Z" fill="#859e9b"/></g><g fill="#50736d" stroke="#122c3b" stroke-width="1.2"><path d="m54 104 13-16 13 16-13 8Z"/><path d="m54 104 13 8v14l-13-8Z"/><path d="m80 104-13 8v14l13-8Z" fill="#274943"/><path d="m225 90 13-16 13 16-13 8Z"/><path d="m225 90 13 8v14l-13-8Z"/><path d="m251 90-13 8v14l13-8Z" fill="#274943"/><path d="m227 143 11-13 12 13-12 7Z"/><path d="m227 143 11 7v11l-11-6Z"/><path d="m250 143-12 7v11l12-6Z" fill="#274943"/></g></svg>';
function cards(stats:Row){
 const visits=num(stats.visitors),played=num(stats.players),sec=num(stats.seconds);
 const entries=[
  ['Visitors',fmt(visits),'Unique participating anonymous browser IDs','users','gold'],
  ['Game sessions',fmt(stats.sessions),'Page sessions with gameplay','game','blue'],
  ['Players started',fmt(played),'Unique browser IDs that played','player','aqua'],
  ['New avatar profiles',fmt(stats.new_profiles),'First saved avatar recorded while statistics enabled','plus','lime'],
  ['Profile browsers',fmt(stats.profiles),'Browsers with a saved avatar','profile','violet'],
  ['Clicks / taps',fmt(stats.clicks),'Trusted page interactions','click','orange'],
  ['Active play time',duration(sec),'Visible game + recent activity','clock','mint'],
  ['Avg per player',duration(played?sec/played:0),'Active time / players','average','rose'],
  ['Missions finished',fmt(stats.missions),'Observed new completions','mission','teal']
 ];
 return '<section class="stats" aria-label="Key engagement statistics">'+entries.map(([a,b,c,k,t])=>'<article class="card '+t+'"><div class="card-head"><div class="card-icon">'+icon(k)+'</div><span class="card-label">'+a+'</span></div><strong>'+b+'</strong><small>'+c+'</small></article>').join('')+'</section>'
}
function trendChart(covered:Map<unknown,Row>,today:string,days:number){
 const n=Math.min(14,days),recent=Array.from({length:n},(_,i)=>shiftDay(today,i-(n-1)));
 const max=Math.max(1,...recent.map(day=>num(covered.get(day)?.visitors)));
 return '<div class="chart'+(n===14?' chart-long':'')+'" style="--cols:'+n+'" aria-label="Daily visitor chart">'+recent.map(day=>{
  const r=covered.get(day),value=num(r?.visitors),pc=r?Math.round(value/max*77):0;
  const label=r?day+': '+fmt(value)+' visitors':day+': no observations recorded';
  return '<div class="chart-item'+(!r?' no-data':'')+'" aria-label="'+esc(label)+'"><div class="chart-plot" title="'+esc(label)+'" style="--pc:'+pc+'"><span class="chart-num">'+(r?fmt(value):'—')+'</span><i class="chart-column'+(!r?' missing':'')+'"></i></div><span class="chart-day">'+day.slice(5)+'</span></div>'
 }).join('')+'</div><div class="chart-foot"><span>Unique browsers per day · America/Chicago</span><span>'+(n===14?'Latest 14 days; 7 on phones':'Latest '+n+(n===1?' day':' days'))+' · — means no observation</span></div>'
}
function modeTile(label:string,starts:unknown,seconds:unknown,total:number,k:string,t:string){
 const pct=total?Math.round(num(seconds)/total*100):0;
 return '<div class="mode-card '+t+'"><div class="card-icon">'+icon(k)+'</div><div><b>'+label+'</b><small>'+fmt(starts)+' starts · '+duration(seconds)+'</small><div class="mode-meter" title="'+pct+'% of recorded active time"><i style="width:'+pct+'%"></i></div></div></div>'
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
  const sessionPage=Math.max(1,Math.min(1000,Math.floor(Number(url.searchParams.get('sessions'))||1)));
  const autoRefresh=url.searchParams.get('live')==='1';
  const playerFocus=url.searchParams.get('view')==='players';
  const liveURL='/analytics?days='+days+'&page='+page+'&sessions='+sessionPage+'&live=1'+(playerFocus?'&view=players#player-progress':'#session-timeline');
  const now=Date.now(),today=gameDay(now),start=shiftDay(today,-(days-1));
  // Both DST offsets are checked; pick the earliest instant on the requested Nashville calendar date.
  let rangeStart=Date.parse(start+'T00:00:00Z');
  while(gameDay(rangeStart)!==start)rangeStart+=3600000;
  const [summary,dailyRaw,legacy,lang,players,first,playerCount,timeline,live,sessionCount,previousVisits,countries]=await Promise.all([
   read(db,rangeQuery,start,today),
   read(db,`SELECT day,COUNT(DISTINCT browser_id) visitors,COUNT(DISTINCT CASE WHEN played=1 THEN browser_id END) players,
     SUM(played) sessions,COUNT(DISTINCT CASE WHEN profile_saved=1 THEN browser_id END) profiles,
 COUNT(DISTINCT CASE WHEN profile_new=1 THEN browser_id END) new_profiles,
     SUM(clicks) clicks,SUM(tour_seconds+student_seconds) seconds,SUM(mission_completions) missions
     FROM game_analytics_sessions WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day DESC`,start,today),
   read(db,'SELECT unique_browsers,saved_profiles FROM private_game_totals WHERE id=1'),
   read(db,'SELECT language,COUNT(*) sessions FROM game_analytics_sessions WHERE day BETWEEN ? AND ? AND played=1 GROUP BY language ORDER BY sessions DESC',start,today),
   // Range engagement is separate from lifetime highest level; latest nonzero
   // game progress and explicit new nicknames; legacy private profiles are never read.
   read(db,`WITH totals AS (
     SELECT browser_id,SUM(played) sessions,SUM(clicks) clicks,SUM(tour_seconds+student_seconds) seconds,
     SUM(mission_completions) missions,MIN(first_seen) first_seen,MAX(last_seen) last_seen
     FROM game_analytics_sessions WHERE day BETWEEN ? AND ?
     GROUP BY browser_id HAVING SUM(played)>0 OR MAX(profile_saved)>0
   ), progress AS (
     SELECT browser_id,level,stage,year,mission,mission_limit,
     ROW_NUMBER() OVER (PARTITION BY browser_id ORDER BY last_seen DESC, session_day_id DESC) pos
     FROM game_analytics_sessions WHERE level>0
   ), reached AS (
     SELECT browser_id,MAX(reached_level) highest FROM game_analytics_sessions GROUP BY browser_id
   )
   SELECT substr(t.browser_id,1,10) player,n.nickname,t.sessions,t.clicks,t.seconds,t.missions,
     p.level,p.stage,p.year,p.mission,p.mission_limit,r.highest,t.first_seen,t.last_seen AS browser_last_seen,
     ps.started_at,ps.last_seen,ps.ended_at,ps.state
   FROM totals t LEFT JOIN progress p ON p.browser_id=t.browser_id AND p.pos=1
   LEFT JOIN reached r ON r.browser_id=t.browser_id LEFT JOIN game_analytics_names n ON n.browser_id=t.browser_id AND n.revoked=0
   LEFT JOIN game_play_sessions ps ON ps.play_id=(SELECT play_id FROM game_play_sessions WHERE browser_id=t.browser_id AND last_seen>=? ORDER BY last_seen DESC,play_id DESC LIMIT 1)
   ORDER BY t.last_seen DESC,t.browser_id LIMIT 100 OFFSET ?`,start,today,rangeStart,(page-1)*100),
   read(db,'SELECT MIN(day) first_day FROM game_analytics_sessions'),
   read(db,`SELECT COUNT(DISTINCT browser_id) players FROM game_analytics_sessions WHERE day BETWEEN ? AND ? AND (played=1 OR profile_saved=1)`,start,today),
   read(db,`SELECT substr(p.browser_id,1,10) player,n.nickname,p.started_at,p.last_seen,p.ended_at,p.state,p.mode,p.active_seconds
     FROM game_play_sessions p LEFT JOIN game_analytics_names n ON n.browser_id=p.browser_id AND n.revoked=0
     WHERE p.last_seen>=? ORDER BY p.last_seen DESC,p.play_id LIMIT 100 OFFSET ?`,rangeStart,(sessionPage-1)*100),
   read(db,`SELECT COUNT(DISTINCT CASE WHEN state='playing' THEN browser_id END) playing,
     COUNT(DISTINCT CASE WHEN state IN ('paused','hidden') THEN browser_id END) paused,
     COUNT(DISTINCT browser_id) online FROM game_play_sessions WHERE ended_at IS NULL AND last_seen>=?`,now-90000),
   read(db,'SELECT COUNT(*) n FROM game_play_sessions WHERE last_seen>=?',rangeStart),
   read(db,`SELECT substr(s.browser_id,1,10) player,n.nickname,s.first_seen,s.last_seen,s.tour_seconds+s.student_seconds active_seconds
    FROM game_analytics_sessions s LEFT JOIN game_analytics_names n ON n.browser_id=s.browser_id AND n.revoked=0
    WHERE s.day BETWEEN ? AND ? AND s.played=1 ORDER BY s.last_seen DESC LIMIT 100`,start,today),
   read(db,`SELECT country,COUNT(DISTINCT geo_id) visitors,COUNT(DISTINCT CASE WHEN played=1 THEN geo_id END) players FROM game_geo_daily WHERE day BETWEEN ? AND ? GROUP BY country ORDER BY visitors DESC,country`,start,today)
  ]);
  const stat=summary[0]||{},old=legacy[0],firstDay=String(first[0]?.first_day||''),maxVisitors=Math.max(1,...dailyRaw.map(x=>num(x.visitors)));
  const covered=new Map(dailyRaw.map(x=>[x.day,x]));
  const rows=Array.from({length:days},(_,i)=>shiftDay(today,-i)).map(day=>{
   const r=covered.get(day);if(!r)return '<tr class="empty"><td>'+day+'</td><td colspan="7" class="empty-message">— No observations recorded</td></tr>';
   return '<tr><td>'+day+'</td><td data-label="Visitors"><div class="bar"><b>'+fmt(r.visitors)+'</b><div class="bar-track"><div class="bar-fill" style="width:'+Math.round(num(r.visitors)/maxVisitors*100)+'%"></div></div></div></td>'+
   [[r.players,'Played'],[r.sessions,'Sessions'],[r.new_profiles,'New profiles'],[r.clicks,'Clicks / taps']].map(([n,label])=>'<td data-label="'+label+'">'+fmt(n)+'</td>').join('')+'<td data-label="Active play time">'+duration(r.seconds)+'</td><td data-label="Missions">'+fmt(r.missions)+'</td></tr>'
  }).join('');
  const langName:Record<string,string>={en:'English',id:'Bahasa Indonesia',es:'Español'};
  const modeTotal=num(stat.tour_seconds)+num(stat.student_seconds);
  const breakdown=modeTile('Campus Tour',stat.tour_starts,stat.tour_seconds,modeTotal,'campus','blue')+
   modeTile('Student Life',stat.student_starts,stat.student_seconds,modeTotal,'cap','lime')+
   '<h3 style="margin-top:19px">Last session language</h3><div class="language-list">'+
   (lang.length?lang.map(r=>'<div class="row"><span>'+esc(langName[String(r.language)]||r.language)+'</span><b>'+fmt(r.sessions)+' sessions</b></div>').join(''):'<p class="foot">No observations recorded.</p>')+'</div>';
  const playerRows=players.map(r=>{
   const tracked=num(r.last_seen)>0;
   const [sessionLabel,sessionTone]=tracked?sessionStatus(r,now):['No session timestamps','timeout'];
   const timing=tracked?stamp(r.started_at):'<span class="muted">First browser observation</span><br>'+stamp(r.first_seen);
   const ending=tracked?(num(r.ended_at)?stamp(r.ended_at):'<span class="muted">Last seen (end unknown)</span><br>'+stamp(r.last_seen)):'<span class="muted">Last browser observation</span><br>'+stamp(r.browser_last_seen);
   const current=num(r.level)?'<div class="progress-label"><span class="tag">Level '+fmt(r.level)+'</span><span>'+esc(stageNames[String(r.stage)]||'')+(num(r.year)?' · Year '+fmt(r.year):'')+' · '+fmt(r.mission)+'/'+fmt(r.mission_limit)+'</span></div>'+
    '<div class="mini-meter" title="Current mission completion"><i style="width:'+Math.round(Math.min(1,num(r.mission)/Math.max(1,num(r.mission_limit)))*100)+'%"></i></div>':'—';
   return '<tr><td><div class="player-id">'+icon('player')+'<b>'+(r.nickname?esc(r.nickname)+' <small>Player '+esc(r.player)+'</small>':'Player '+esc(r.player))+'</b></div></td><td class="player-time" data-label="Latest start">'+timing+'</td><td class="player-time" data-label="End / last seen">'+ending+'</td><td data-label="Session status"><span class="session-status '+sessionTone+'">'+sessionLabel+'</span></td><td data-label="Sessions">'+fmt(r.sessions)+'</td><td data-label="Active time">'+duration(r.seconds)+'</td><td data-label="Clicks / taps">'+fmt(r.clicks)+'</td><td data-label="Missions">'+fmt(r.missions)+'</td><td class="progress-cell" data-label="Current game progress">'+current+'</td><td data-label="Highest level">'+(num(r.highest)?'Level '+fmt(r.highest):'—')+'</td></tr>'
  }).join('');
  const countryNames=new Intl.DisplayNames(['en'],{type:'region'});
  const countryTotal=countries.reduce((sum,r)=>sum+num(r.visitors),0);
  const countryRows=countries.map(r=>{
   const c=String(r.country), name=c==='ZZ'?'Unknown / unavailable':(countryNames.of(c)||c);
   const share=countryTotal?Math.round(num(r.visitors)/countryTotal*100):0;
   return '<tr><td>'+esc(name)+' <span class="muted">'+(c==='ZZ'?'':esc(c))+'</span></td><td data-label="Visitors">'+fmt(r.visitors)+'</td><td data-label="Played">'+fmt(r.players)+'</td><td data-label="Share"><div class="bar"><b>'+share+'%</b><div class="bar-track"><div class="bar-fill" style="width:'+share+'%"></div></div></div></td></tr>';
  }).join('');
  const countryPanel='<section class="panel" id="countries"><h2 class="panel-title">'+icon('users')+' Audience by country</h2><p class="foot">Approximate country of the internet connection, not nationality or GPS. New reporting only; older clients are not geolocated. Unique browser counts are per country and can overlap if a visitor changes country. No country is linked to a player name or profile.</p><div class="table-scroll"><table><thead><tr><th>Country</th><th>Visitors</th><th>Played</th><th>Share of country observations</th></tr></thead><tbody>'+(countryRows||'<tr class="empty"><td colspan="4" class="empty-message">Waiting for country observations from updated browsers.</td></tr>')+'</tbody></table></div></section>';
  const pagination='<nav class="action pag">'+(page>1?'<a href="/analytics?days='+days+'&amp;page='+(page-1)+'&amp;view=players'+(autoRefresh?'&amp;live=1':'')+'#player-progress">Previous</a>':'')+
   (num(playerCount[0]?.players)>page*100?'<a href="/analytics?days='+days+'&amp;page='+(page+1)+'&amp;view=players'+(autoRefresh?'&amp;live=1':'')+'#player-progress">Next 100</a>':'')+'</nav>';
  const liveStats=live[0]||{};
  const sessionNav='<nav class="action pag">'+(sessionPage>1?'<a href="/analytics?days='+days+'&amp;sessions='+(sessionPage-1)+'#session-timeline">Previous sessions</a>':'')+
   (num(sessionCount[0]?.n)>sessionPage*100?'<a href="/analytics?days='+days+'&amp;sessions='+(sessionPage+1)+'#session-timeline">Next 100 sessions</a>':'')+'</nav>';
  const timelineTable='<section class="panel timeline" id="session-timeline"><div class="timeline-head"><h2 class="panel-title">'+icon('clock')+' Player session timeline</h2><a class="button" href="/analytics?days='+days+'&amp;sessions='+sessionPage+'#session-timeline">'+icon('refresh')+' Refresh now</a><a class="button" href="'+esc(autoRefresh?'/analytics?days='+days+'&sessions='+sessionPage+'#session-timeline':liveURL)+'">'+(autoRefresh?'Pause live refresh':'Live refresh (30s)')+'</a></div>'+
   '<p class="foot">Server-observed timestamps · Nashville time (CST/CDT) · updated '+stamp(now)+'. Recent heartbeats indicate presence, not a signed-in account.</p>'+
   '<div class="session-kpis"><div class="session-kpi"><strong>'+fmt(liveStats.playing)+'</strong><span>Playing now</span></div><div class="session-kpi"><strong>'+fmt(liveStats.paused)+'</strong><span>Paused / background</span></div><div class="session-kpi"><strong>'+fmt(liveStats.online)+'</strong><span>Seen in 90s</span></div></div>'+
   '<p class="foot">Start and end are recorded when the game reports entry or an explicit return to the menu. If the browser closes or disconnects, the end is unknown; the last seen time remains visible. Active play excludes idle or hidden time. Refresh for the latest reports.</p><div class="table-scroll"><table><thead><tr><th>Player / nickname</th><th>Mode</th><th>Started</th><th>Last seen</th><th>Ended explicitly</th><th>Observed span</th><th>Active play</th><th>Status</th></tr></thead><tbody>'+
   (timeline.length?timeline.map(r=>timelineRow(r,now)).join(''):'<tr class="empty"><td colspan="8" class="empty-message">No new session events yet. Times will appear when updated clients enter the game.</td></tr>')+'</tbody></table></div>'+sessionNav+'</section>'+
   '<section class="panel historic"><details><summary>Earlier browser-session observations</summary><p class="foot">These existing browser/day records show actual first and last server observations, not exact gameplay starts or exits. They may overlap the newer timeline; do not add them together.</p><div class="table-scroll"><table><thead><tr><th>Player / nickname</th><th>First observed</th><th>Last observed</th><th>Active play</th></tr></thead><tbody>'+
   (previousVisits.map(r=>'<tr><td>'+playerCell(r)+'</td><td data-label="First observed">'+stamp(r.first_seen)+'</td><td data-label="Last observed">'+stamp(r.last_seen)+'</td><td data-label="Active play">'+duration(r.active_seconds)+'</td></tr>').join('')||'<tr class="empty"><td colspan="4" class="empty-message">No older observations.</td></tr>')+'</tbody></table></div></details></section>';
  return html('Vanderbilt Simulator · Owner analytics',
   '<header class="hero"><div class="hero-copy"><div class="eyebrow">Vanderbilt Simulator · Analytics Studio</div><h1>Game activity dashboard</h1><p>Explore real game activity and student journeys in one place.</p><div class="hero-meta"><span class="pill">'+icon('lock')+' Owner only</span><span class="period">'+start+' to '+today+' · Nashville time</span></div></div><div class="hero-art"><div class="glow"></div>'+campusArt+'<p class="art-caption">Campus in perspective</p></div></header>'+
   '<section class="toolbar" aria-label="Date range and dashboard controls"><span class="toolbar-title">Reporting period</span><div class="toolbar-controls"><nav class="range" aria-label="Reporting range">'+
   allowedRanges.map(n=>'<a href="/analytics?days='+n+'" '+(n===days?'aria-current="page"':'')+'>'+ (n===1?'Today':n+' days')+'</a>').join('')+
   '</nav><nav class="action" aria-label="Dashboard actions"><a href="/analytics?days='+days+'&amp;page='+page+'">'+icon('refresh')+' Refresh</a><a href="/signout-with-chatgpt?return_to=%2Fanalytics" target="_top">'+icon('exit')+' Sign out</a></nav></div></section>'+
   '<div class="section-label"><h2>Engagement overview</h2><p>Recorded participating browser activity</p></div>'+cards(stat)+timelineTable+
   '<div class="grid"><article class="panel"><h2 class="panel-title">'+icon('chart')+' Visitor trend</h2><p class="foot">'+(firstDay?'New statistics began '+esc(firstDay)+'.':'No anonymous analytics have been received yet.')+'</p>'+trendChart(covered,today,days)+'</article>'+
   '<article class="panel"><h2 class="panel-title">'+icon('game')+' Mode engagement</h2><p class="foot">Starts and share of observed active time.</p>'+breakdown+'</article></div>'+
   '<section class="panel"><h2 class="panel-title">'+icon('chart')+' Daily activity</h2><p class="foot">One record per reporting date. Daily unique-browser totals may overlap between days.</p><div class="table-scroll"><table><thead><tr><th>Date</th><th>Visitors</th><th>Played</th><th>Sessions</th><th>New profiles</th><th>Clicks</th><th>Active</th><th>Missions</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'+
   '<section class="panel" id="player-progress"><div class="timeline-head"><h2 class="panel-title">'+icon('player')+' Player progress</h2><a class="button" href="/analytics?days='+days+'&amp;page='+page+'&amp;view=players'+(autoRefresh?'':'&amp;live=1')+'#player-progress">'+(autoRefresh?'Pause live refresh':'Live refresh (30s)')+'</a></div><p class="foot">Latest gameplay session in the selected period: server-observed start, explicit end or last seen, and status (Nashville time). Older data shows browser observations only. Range-based engagement and latest level remain below; names are optional.</p><div class="table-scroll"><table class="player-table"><thead><tr><th>Player / nickname</th><th>Latest start</th><th>End / last seen</th><th>Session status</th><th>Sessions</th><th>Active time</th><th>Clicks</th><th>Missions</th><th>Current game progress</th><th>Highest level</th></tr></thead><tbody>'+
   (playerRows||'<tr class="empty"><td colspan="10" class="empty-message">No participating players have reported gameplay yet.</td></tr>')+'</tbody></table></div>'+pagination+'</section>'+countryPanel+
   (old?'<section class="panel legacy"><h2>Historical visits</h2><strong>Historical tracking (separate): '+fmt(old.unique_browsers)+' unique browser IDs · '+fmt(old.saved_profiles)+' saved avatar profiles.</strong><p>Earlier visits did not record daily activity, clicks, play time or progress. They are not combined with the new anonymous metrics.</p></section>':'')+
   '<section class="panel privacy"><details><summary>'+icon('lock')+' How statistics and privacy work</summary><p>Statistics count participating browsers automatically and can be turned off in the home screen or Pause menu. Prior opt-outs and browser privacy signals are respected. Only a voluntarily shared one-word nickname may accompany the statistics, starting with a new browser ID. Older anonymous records are not linked. No email, raw IP, GPS, avatar appearance, chat or identifiers from other services are collected. Country estimates from the network are counted separately using country-specific anonymous IDs and are shown only as aggregates. Players can remove their nickname and continue anonymously. Anonymous browser IDs are estimates, not individual people or registered accounts. Clearing storage, using another browser or choosing not to share changes coverage. Active play time excludes hidden tabs and pauses after 60 seconds without interaction; multiple tabs may overlap. Current/reached level reflects the last report from this browser. Timeline times are server-observed; hidden tabs and silent disconnects do not prove an exit. No exact historic end is inferred. Offline or closed tabs may miss a final sample. These are client-reported measurements, not a guaranteed census or fraud-proof audit.</p></details></section>'+
   '<footer class="footer">Owner access is checked on every request. This independent student project is not affiliated with Vanderbilt University.</footer>',200,autoRefresh?liveURL:'');
 }catch{return info('Dashboard unavailable','<p>Statistics cannot be read right now. Confirm database migration and retry.</p>',503)}
}
