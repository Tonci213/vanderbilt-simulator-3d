// One wallet per browser profile. The story can restart, the wallet cannot.
// A previous student save is the migration source, including a zero balance.
// Work in cents, so pricing a rental does not accumulate binary fractions.
const key='studentWallet2';
const ok=n=>Number.isSafeInteger(n)&&n>=0;
const toCents=amount=>Math.round(amount*100);
export const cash=n=>Math.max(0,Math.round(n*100)/100);
const read=(get,k)=>{
 try{return JSON.parse(get(k,'null'))}catch{return null}
};
export function savedWallet(get,save){
 let anchor;
 function load(game){
  const backup=read(get,key);
  const old=read(get,'campusLife1');
  const amount=old?.values?.[3];
  const cents=ok(backup?.cents)?backup.cents:
   Number.isFinite(amount)&&amount>=0?toCents(amount):toCents(game.values[3]);
  const entries=ok(backup?.cents)?backup.entries:old?.ledger;
  anchor=cents;
  game.values[3]=cents/100;
  if(Array.isArray(entries))game.ledger=entries.filter(r=>r&&Number.isFinite(r.amount)).slice(0,45);
 }
 function persist(game){
  const cents=toCents(game.values[3]);
  if(!ok(cents))throw new RangeError('Invalid wallet');
  const disk=read(get,key);
  // A second open tab may have paid rent or finished a shift first.
  // A stale autosave must not roll back that balance.
  if(ok(disk?.cents)&&disk.cents!==anchor){
   const delta=cents-anchor;
   game.values[3]=Math.max(0,disk.cents+delta)/100;
   if(Array.isArray(disk.entries)){
    game.ledger=(delta&&game.ledger?.length?[game.ledger[0],...disk.entries]:disk.entries).slice(0,45)
   }
  }
  anchor=toCents(game.values[3]);
  if(disk?.cents!==anchor)save(key,JSON.stringify({cents:anchor,entries:game.ledger||[]}))
 }
 function restart(old,next){
  next.values[3]=old.values[3];
  next.ledger=old.ledger?.slice()||[];
  // Purchased equipment and room upgrades must not need paying for twice.
  next.kit={...old.kit};delete next.kit.loan;
  next.upgrades=old.upgrades?.slice()||[];
  if(old.food!=null)next.food=old.food;
  return next
 }
 return {load,persist,restart}
}
