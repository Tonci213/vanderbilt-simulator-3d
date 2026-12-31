// The game only submits records. It never receives other visitors' profiles or totals.
const service=globalThis.location?.origin==='https://tonci213.github.io'
 ? 'https://vandy-nashville-simulator.toncirafael.chatgpt.site' : '';
let database,working=false,changed=false,retry,delay=1500;

function openRegistry(){
 if(!database)database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('vu-private-visitor',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('device');
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();database=null};resolve(db)};
  request.onerror=()=>reject(request.error)
 }).catch(error=>{database=null;throw error});
 return database
}

// A read/write transaction supplies one identity and orders saves across tabs.
async function edit(update){
 const db=await openRegistry();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('device','readwrite'),store=tx.objectStore('device'),read=store.get('visitor');
  let value;
  read.onsuccess=()=>{
   value=read.result||{key:crypto.randomUUID(),counted:false,version:0,pending:null};
   if(update(value)||!read.result)store.put(value,'visitor')
  };
  tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(tx.error)
 })
}
async function flush(){
 if(working){changed=true;return}
 working=true;
 try{
  do{
   changed=false;
   const item=await edit(()=>false);
   if(item.counted&&!item.pending)continue;
   const body=item.pending?{op:'profile',key:item.key,version:item.version,profile:item.pending}:{op:'visit',key:item.key};
   const res=await fetch(service+'/api/visitor-record',{method:'POST',credentials:'omit',mode:'cors',redirect:'error',referrerPolicy:'no-referrer',
    headers:{'Content-Type':service?'text/plain;charset=UTF-8':'application/json'},cache:'no-store',body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
   if(res.status!==204)throw Error('Private save unavailable');
   await edit(current=>{if(current.key!==item.key){changed=true;return false}current.counted=true;if(current.version===item.version)current.pending=null;else changed=true;return true});
   clearTimeout(retry);delay=1500
  }while(changed)
 }catch{clearTimeout(retry);retry=setTimeout(flush,delay);delay=Math.min(60000,delay*2)}
 finally{working=false}
}
export function startVisits(){
 if(!globalThis.indexedDB||!globalThis.crypto?.randomUUID)return;
 window.addEventListener('online',flush);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
 flush()
}
export function savePrivateProfile(look,academic){
 if(!globalThis.indexedDB||!globalThis.crypto?.randomUUID)return;
 const {name,publicName,major,...appearance}=look;
 const study={};
 for(const key of ['role','entryStatus','level','year','studyKey','program','school']){
  if(academic?.[key]!=null)study[key]=academic[key]
 }
 edit(item=>{item.version++;item.pending={nickname:name||'',major:major||'',appearance,study};return true}).then(flush).catch(()=>{})
}
