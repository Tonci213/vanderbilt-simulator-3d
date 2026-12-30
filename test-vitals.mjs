import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createVitals} from './public/vitals.js';

function setup(t,{animated=false}={}) {
  const items = [], frames = new Map();
  let locale = 1, walletOpens = 0, rests = 0, tick = 0;
  function node() {
    const el = {
      ownerDocument:{}, children:[], tags:{}, attrs:{}, style:{}, hidden:false,
      classList:{toggle(key,active){el[key] = active}},
      append(child){this.children.push(child);child.parentElement=this},
      remove(){this.parentElement.children = this.parentElement.children.filter(x=>x!==this)},
      querySelector(key){return this.tags[key] ??= node()},
      setAttribute(key,value){this.attrs[key]=value},
      getBoundingClientRect(){return {x:12,y:50,width:130}},
      animate(){items.push(this);return {}}
    };
    return el;
  }
  const hud = node(), modal = {open:false};
  const globals = {
    document:{getElementById:id=>({hud,modal})[id],createElement:node},
    matchMedia:()=>({matches:!animated}), innerWidth:390, innerHeight:820,
    requestAnimationFrame(fn){frames.set(++tick,fn);return tick},
    cancelAnimationFrame:id=>frames.delete(id)
  };
  for(const [key,value] of Object.entries(globals)) {
    const desc = Object.getOwnPropertyDescriptor(globalThis,key);
    globalThis[key]=value;
    t.after(()=>desc ? Object.defineProperty(globalThis,key,desc) : delete globalThis[key]);
  }
  const view = createVitals({tr:(...labels)=>labels[locale], lang:()=>locale,
    rest:()=>rests++,wallet:()=>walletOpens++});
  const game={values:[72,9,11,0],meal:80,comfort:67};
  t.after(()=>view.sync(game,false));
  const paint=()=>view.paint(game,true);
  paint();
  const [root] = hud.children, [cash,energy] = root.children;
  return {game,view,hud,root,modal,cash,energy,paint,items,frames,
    language:n=>{locale=n},clicks:()=>[walletOpens,rests]};
}

test('Wallet and energy are read-only, localised and link to the existing actions',t=>{
  const {cash,energy,paint,game,clicks,language} = setup(t);
  assert.equal(cash.tags.small.textContent,'Dompet');
  assert.equal(cash.tags.strong.textContent,'$0');
  assert.equal(cash.tags.i.style.transform,'scaleX(0)');
  assert.equal(energy.tags.strong.textContent,'72%');
  assert.equal(energy.tags.i.style.transform,'scaleX(0.72)');
  cash.onclick();energy.onclick();
  assert.deepEqual(clicks(),[1,1]);
  assert.deepEqual(game.values,[72,9,11,0]);
  game.meal=31;paint();
  assert.equal(energy.tags.small.textContent,'Lapar');
  assert.equal(energy.low,true);
  game.meal=60;game.comfort=25;paint();
  assert.equal(energy.tags.small.textContent,'Stres');
  language(2);game.comfort=88;paint();
  assert.equal(energy.tags.small.textContent,'Energía');
  assert.equal(cash.tags.small.textContent,'Cartera');
  assert.equal(energy.low,false);
});

test('Rewards, net spending and exhaustion stay queued behind menus, even in reduced motion',t=>{
  const {cash,energy,game,paint,view,modal,hud,items}=setup(t);
  modal.open=true;
  game.values[3]=14.25;game.values[0]-=12;
  view.sync(game,true);
  paint();
  assert.equal(cash.tags.strong.textContent,'$0');
  modal.open=false;hud.hidden=true;paint();
  assert.equal(cash.tags.strong.textContent,'$0');
  hud.hidden=false;paint();
  assert.equal(cash.tags.strong.textContent,'$14.25');
  assert.equal(cash.tags['.vitalDelta'].textContent,'+$14.25');
  assert.equal(energy.tags['.vitalDelta'].textContent,'−12%');
  game.values[3]=0;paint();
  assert.equal(cash.tags.strong.textContent,'$0');
  assert.equal(cash.tags['.vitalDelta'].textContent,'−$14.25');
  assert.equal(items.length,0);
});

test('An earned balance animates once, spending never emits coins and suspend clears outstanding effects',t=>{
  const {cash,root,paint,game,view,items,frames}=setup(t,{animated:true});
  assert.equal(items.length,0);
  game.values[3]=25;
  view.sync(game,true);paint();paint();
  assert.equal(items.length,5);
  assert.equal(frames.size,1);
  const [done] = frames.values();frames.clear();done(performance.now()+900);
  assert.equal(cash.tags.strong.textContent,'$25');
  game.values[3]=7;paint();
  assert.equal(items.length,5);
  assert.equal(root.children.length,2);
  assert.equal(frames.size,1);
  view.sync(game,false);
  assert.equal(root.hidden,true);
  assert.equal(frames.size,0);
  game.values[3]=55;paint();
  assert.equal(cash.tags.strong.textContent,'$55');
  assert.equal(cash.tags['.vitalDelta'].hidden,true);
  assert.equal(items.length,5);
});

test('Inactive, headless or practice sessions do not require a DOM',()=>{
  const view=createVitals({lang:()=>0});
  view.paint(null,false);
  view.paint({values:[53,0,0,80]},true);
  view.sync(null,false);
});
