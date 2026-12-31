// One wallet per browser profile. The story can restart, the wallet cannot.
// Work in cents so rental prices do not accumulate binary fractions.
const key='studentWallet2';
const ok=n=>Number.isSafeInteger(n)&&n>=0;
const toCents=amount=>Math.round(amount*100);
export const cash=n=>Math.max(0,Math.round(n*100)/100);
const read=(get,k)=>{
 try{return JSON.parse(get(k,'null'))}catch{return null}
};
const entries=list=>Array.isArray(list)?list.filter(r=>r&&Number.isFinite(r.amount)).slice(0,45):[];
const equipment=['skate','scooter','registered','license','car','calculator','pencil','solved'];
const furnishings=['lamp','plant','chair','laptop'];
// Ownership is permanent. Only the last selected deck finish can change.
// Loans belong to the story and must never be restored from a backup.
function inventory(...sources){
 const kit={},upgrades=[];
 for(const k of equipment)if(sources.some(s=>s?.kit?.[k]===true))kit[k]=true;
 if(kit.skate)for(const s of sources){
  const finish=s?.kit?.skateFinish;
  if(ok(finish)&&finish<3)kit.skateFinish=finish
 }
 for(const k of furnishings)if(sources.some(s=>Array.isArray(s?.upgrades)&&s.upgrades.includes(k)))upgrades.push(k);
 const receipts={};
 for(const source of sources)for(const k of ['skate','scooter','car']){
  const r=source?.receipts?.[k];
  if(r&&Number.isSafeInteger(r.time)&&r.time>0&&ok(r.paid)&&ok(r.balance)&&!receipts[k])receipts[k]=r
 }
 return {kit,upgrades,receipts}
}
function restore(game,items){
 const loan=game.kit?.loan;
 game.receipts={...items.receipts};game.kit={...items.kit};game.upgrades=[...items.upgrades];
 if(typeof loan==='boolean')game.kit.loan=loan
}
export function savedWallet(get,save){
 let anchor,owned,latest;
 function load(game){
  const backup=read(get,key);
  const old=read(get,'campusLife1');
  const amount=old?.values?.[3];
  anchor=ok(backup?.cents)?backup.cents:
   Number.isFinite(amount)&&ok(toCents(amount))?toCents(amount):toCents(game.values[3]);
  game.values[3]=anchor/100;
  game.ledger=entries(backup?.entries??old?.ledger??game.ledger);
  latest=game.ledger[0];
  owned=inventory(old,game,backup);
  restore(game,owned)
 }
 function persist(game){
  const cents=toCents(game.values[3]);
  if(!ok(cents))throw new RangeError('Invalid wallet');
  const disk=read(get,key);
  const fromDisk=inventory(owned,disk);
  // A stale autosave must import new equipment and must not undo a finish
  // selected elsewhere. A local change wins only if the player actually edited it.
  const changed=game.kit?.skateFinish!==owned.kit.skateFinish;
  let items=changed?inventory(fromDisk,game):inventory(game,fromDisk);
  // When two tabs pay at nearly the same time, rebase only this tab's
  // transactions. Never charge twice for the same permanent item.
  if(ok(disk?.cents)&&(disk.cents!==anchor||JSON.stringify(disk.entries?.[0])!==JSON.stringify(latest))){
   const delta=cents-anchor;
   const repeated=delta<0&&(
    equipment.some(k=>game.kit?.[k]&&!owned.kit[k]&&fromDisk.kit[k])||
    game.upgrades?.some(k=>!owned.upgrades.includes(k)&&fromDisk.upgrades.includes(k)));
   const rejected=repeated||disk.cents+delta<0;
   const marker=game.ledger.indexOf(latest);
   const recent=delta&&!rejected?game.ledger.slice(0,marker<0?game.ledger.length:marker):[];
   game.ledger=[...recent,...entries(disk.entries)].slice(0,45);
   game.values[3]=(disk.cents+(rejected?0:delta))/100;
   if(rejected)items=fromDisk
  }
  owned=items;restore(game,owned);
  anchor=toCents(game.values[3]);latest=game.ledger[0];
  const snapshot=JSON.stringify({cents:anchor,entries:game.ledger,...owned});
  if(JSON.stringify(disk)!==snapshot)save(key,snapshot)
 }
 function restart(old,next){
  next.values[3]=old.values[3];
  if(old.workWeek)next.workWeek={...old.workWeek};
  next.ledger=old.ledger?.slice()||[];
  next.receipts={...old.receipts};next.kit={...old.kit};delete next.kit.loan;
  next.upgrades=old.upgrades?.slice()||[];
  if(old.food!=null)next.food=old.food;
  return next
 }
 return {load,persist,restart}
}
