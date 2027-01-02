// The only external site that hosts this client. The API has no cookies,
// account tokens or implicit user identity. A game ticket lives in tab memory.
import {collectGameAnalytics,collectAnalyticsNickname} from './analytics.ts';
import {visitorRecord} from './visitorRecords.ts';
import {presence} from './presence.ts';
import {whisper} from './whisper.ts';
export const pagesOrigin = 'https://tonci213.github.io';
export async function multiplayer(req:Request, db?:D1Database) {
 const url = new URL(req.url);
 const origin = req.headers.get('Origin');
 const pages = origin === pagesOrigin;
 const headers = new Headers({
   'Cache-Control':'private, no-store',
   'X-Content-Type-Options':'nosniff',
   'Vary':'Origin'
 });
 function error(status:number, code:string) {
   return Response.json({error:code},{status,headers});
 }
 if (!pages && (origin !== url.origin || !['same-origin',null].includes(req.headers.get('Sec-Fetch-Site')))) return error(403,'denied');
 if (pages) {
   headers.set('Access-Control-Allow-Origin',pagesOrigin);
   if (req.method === 'OPTIONS' && req.headers.get('Access-Control-Request-Method') === 'POST') {
     headers.set('Access-Control-Allow-Methods','POST');
     headers.set('Access-Control-Allow-Headers','Content-Type');
     headers.set('Access-Control-Max-Age','3600');
     return new Response(null,{headers,status:204});
   }
 }
 if (req.method !== 'POST' || url.search || !['/api/presence','/api/whisper','/api/visitor-record','/api/game-analytics','/api/game-analytics-name'].includes(url.pathname)) return error(403,'denied');
 const mime = (req.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
 if (mime!=='application/json' && !(pages && mime==='text/plain'))return error(415,'invalid');
 if (!db)return error(503,'unavailable');
 // Bound the body even when the client has not sent a Content-Length header.
 const limit=url.pathname==='/api/game-analytics-name'?450:url.pathname==='/api/game-analytics'?1400:url.pathname==='/api/visitor-record'?4096:url.pathname==='/api/presence'?550:1300;
 if(Number(req.headers.get('content-length'))>limit)return error(413,'invalid');
 const stream=req.body?.getReader();
 if(!stream)return error(400,'invalid');
 try {
   const bytes=new Uint8Array(limit);
   let used=0;
   while(true) {
     const {done,value}=await stream.read();
     if(done)break;
     if(used+value.length>limit){await stream.cancel();return error(413,'invalid')}
     bytes.set(value,used);used+=value.length;
   }
   const body = new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,used));
   // Both handlers accept only the bounded payload validated above.
   const input = new Request(url,{method:'POST',headers:{'Content-Type':'application/json'},body});
   const res=await (url.pathname==='/api/game-analytics-name'?collectAnalyticsNickname(input,db):url.pathname==='/api/game-analytics'?collectGameAnalytics(input,db,(req as Request & {cf?:{country?:unknown}}).cf?.country):url.pathname==='/api/visitor-record'?visitorRecord(input,db):url.pathname==='/api/presence'?presence(input,db):whisper(input,db));
   headers.set('Content-Type','application/json; charset=utf-8');
   return new Response(res.body,{status:res.status,headers});
 } catch {
   return error(503,'unavailable');
 }
}
