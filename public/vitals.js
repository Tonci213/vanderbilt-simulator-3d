import {icon} from './icons.js';

const bounded = n => Math.max(0,Math.min(100,Math.round(n ?? 100)));
const amount = cents => '$' + (cents / 100).toFixed(cents % 100 ? 2 : 0);
const signed = n => n < 0 ? '−' : '+';

// Only a view of the existing ledger. Keep the last visible snapshot across menus
// so a shift or purchase made while the world is paused is visible on return.
export function createVitals({tr,lang,wallet,rest}) {
  let root, cash, power, previous, frame, displayed;
  const coins = new Set();

  function makeMeter(key, action) {
    const el = document.createElement('button');
    el.className = 'vitalMeter ' + key;
    el.type = 'button';
    el.innerHTML = '<span class="vitalIcon">'+icon(key)+'</span>'+
      '<span class="vitalText"><small></small><strong></strong><span class="vitalTrack"><i></i></span>'+
      '<span class="vitalDelta" hidden></span></span>';
    el.onclick = action || (()=>document.getElementById('lifeOpen')?.click());
    root.append(el);
    return {el, label:el.querySelector('small'), number:el.querySelector('strong'),
      bar:el.querySelector('i'), badge:el.querySelector('.vitalDelta')};
  }
  function mount(host) {
    root = document.createElement('section');
    root.id = 'lifeVitals';
    root.hidden = true;
    cash = makeMeter('wallet',wallet);
    cash.badge.setAttribute('aria-live','polite');
    power = makeMeter('energy',rest);
    host.append(root);
  }
  function read(game) {
    return {money:Math.round(100*(game.values[3]??0)), energy:bounded(game.values[0]),
      hungry:game.meal < 32, tense:game.comfort < 44, locale:lang()};
  }
  function clearCoins() {
    for(const el of coins) el.remove();
    coins.clear();
  }
  function reset() {
    previous = null;
    if(!root || root.hidden) return;
    root.hidden = true;
    if(frame) cancelAnimationFrame(frame);
    frame = null;
    clearCoins();
    for(const meter of [cash,power]) {
      clearTimeout(meter.timer);
      meter.badge.hidden = true;
    }
  }
  function sync(game,active) {
    if(!active || !game?.values) return reset();
    if(!previous) previous = read(game);
  }
  function badge(meter,n,value) {
    const el = meter.badge;
    el.textContent = signed(n)+value;
    el.classList.toggle('debit',n<0);
    el.hidden = false;
    clearTimeout(meter.timer);
    meter.timer = setTimeout(()=>{el.hidden = true},1750);
  }
  function flyCoins() {
    if(!root.animate) return;
    const {x,y,width} = cash.el.getBoundingClientRect();
    clearCoins();
    for(let i=0; i<5; i++) {
      const el = document.createElement('b');
      el.className = 'vitalCoin';
      el.textContent = '$';
      el.setAttribute('aria-hidden','true');
      root.append(el);
      coins.add(el);
      const dx = (innerWidth*.48-x-width*.18) + 24*(i-2);
      const dy = (innerHeight*.5-y) + 20*(i%2);
      const run = el.animate([
        {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.7)'},
        {opacity:1,offset:.15},
        {opacity:1,transform:'translate('+dx*.6+'px,'+dy*.22+'px) scale(1.15) rotate(30deg)',offset:.5},
        {opacity:1,offset:.86},
        {opacity:0,transform:'translate(0,0) scale(.65)'}
      ],{duration:680,delay:64*i,easing:'ease-in-out',fill:'both'});
      run.onfinish = ()=>{el.remove();coins.delete(el)};
    }
  }
  function countTo(money,animate) {
    if(frame) cancelAnimationFrame(frame);
    const from = displayed;
    const start = performance.now();
    function draw(t) {
      const progress = !animate ? 1 : Math.min(1,Math.max(0,(t-start)/850));
      const step = from%100===0 && money%100===0 ? 100 : 1;
      displayed = progress===1 ? money : Math.round((money+(from-money)*(1-progress)**3)/step)*step;
      cash.number.textContent = amount(displayed);
      cash.number.classList.toggle('wide',cash.number.textContent.length>7);
      frame = progress<1 ? requestAnimationFrame(draw) : null;
    }
    draw(start);
  }
  function paint(game,active) {
    sync(game,active);
    if(!previous || typeof document==='undefined' || document.hidden) return;
    if(!root) {
      const host = document.getElementById?.('hud');
      if(!host?.ownerDocument || !document.createElement || !host.append) return;
      mount(host);
    }
    if(root.parentElement?.hidden || document.getElementById('modal')?.open) return;
    const now = read(game), before = previous;
    const change = now.money - before.money, boost = now.energy - before.energy;
    const first = root.hidden || displayed===undefined;
    if(!first && !change && !boost && now.locale===before.locale &&
       now.hungry===before.hungry && now.tense===before.tense) return;
    previous = now;
    root.hidden = false;
    root.setAttribute('aria-label',tr('Student life','Kehidupan mahasiswa','Vida estudiantil'));
    cash.label.textContent = tr('Wallet','Dompet','Cartera');
    cash.el.title = cash.label.textContent+' · '+amount(now.money);
    cash.el.setAttribute('aria-label',cash.el.title);
    // A rising indicator without a fixed maximum or an artificial balance cap.
    cash.bar.style.transform = 'scaleX('+(now.money/(Math.max(0,now.money)+5000))+')';
    const energy = tr('Energy','Energi','Energía');
    const cue = now.hungry ? tr('Hungry','Lapar','Hambre') : now.tense ? tr('Stressed','Stres','Estrés') : '';
    power.label.textContent = cue || energy;
    power.el.classList.toggle('low',now.energy<=25 || !!cue);
    power.el.title = [energy+' '+now.energy+'%',cue,tr('Rest','Istirahat','Descansar')].filter(Boolean).join(' · ');
    power.el.setAttribute('aria-label',power.el.title);
    power.number.textContent = now.energy+'%';
    power.bar.style.transform = 'scaleX('+now.energy/100+')';
    if(first) displayed = before.money;
    if(first || change) {
      const animate = change && typeof requestAnimationFrame==='function' && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      countTo(now.money,animate);
      if(change) badge(cash,change,amount(Math.abs(change)));
      if(animate && change>0) flyCoins();
      if(change<0) clearCoins();
    }
    if(Math.abs(boost)>=3) badge(power,boost,Math.abs(boost)+'%');
  }
  return {paint,sync};
}
