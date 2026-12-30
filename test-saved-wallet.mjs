import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {savedWallet} from './public/savedWallet.js';
import {account} from './public/pocket.js';
import {updateValues} from './public/campusLife.js';
const start=()=>({values:[78,0,0,25],ledger:[],step:0,kit:{}});
const accountFor=(store)=>{
 const game=start();
 const wallet=savedWallet(k=>store[k],(k,v)=>store[k]=v);
 wallet.load(game);
 const pay=n=>{assert(account(game,n,'Purchase'));wallet.persist(game)};
 return {game,wallet,pay};
};
test('one starter credit, job pay, rented scooter and meal survive resume, restart and repeat visit',()=>{
 const store={},a=accountFor(store);
 assert.equal(a.game.values[3],25);
 a.pay(15);a.pay(-1.45);a.pay(-7);a.pay(-.45);
 assert.equal(a.game.values[3],31.1);
 const {game,wallet}=accountFor(store);
 assert.equal(game.values[3],31.1);
 assert.equal(game.ledger.length,4);
 game.kit.scooter=true;game.kit.registered=true;game.kit.loan=true;game.step=8;
 const fresh=wallet.restart(game,start());
 assert.equal(fresh.step,0);assert.equal(fresh.values[3],31.1);
 assert(fresh.kit.scooter&&fresh.kit.registered&&!fresh.kit.loan);
 assert(account(fresh,-31.1,'Lunch'));wallet.persist(fresh);
 assert.equal(accountFor(store).game.values[3],0);
 assert(!account(fresh,-.01,'Lunch'));
});
test('legacy and incomplete saves migrate their balance, including zero, independently of progress',()=>{
 for(const amount of [0,4.35,134.55,999]){
  const store={campusLife1:JSON.stringify({step:-1,values:[0,1,0,amount]})};
  const {game,wallet}=accountFor(store);
  assert.equal(game.values[3],amount);
  game.values=updateValues(game.values,[0,0,0,15]);wallet.persist(game);
  store.campusLife1='{}';
  assert.equal(accountFor(store).game.values[3],amount+15)
 }
});
test('stale tabs cannot overwrite income or spending on autosave',()=>{
 const store={},a=accountFor(store),b=accountFor(store);
 a.pay(12);b.wallet.persist(b.game);assert.equal(b.game.values[3],37);
 b.pay(-.45);a.wallet.persist(a.game);assert.equal(a.game.values[3],36.55);
 a.pay(-1.45);b.pay(-1.45);assert.equal(accountFor(store).game.values[3],33.65);
});
