// VUMC directions identify a second-floor skybridge between Central Garage
// and The Vanderbilt Clinic (https://www.vumc.org/careers/map-tvc). The
// Campus Viewer includes each half in its host's roof polygon. Separate the
// span so Medical Center Drive stays open below it. Heights are estimates.
export function clinicBridge(b){
 const [r,...courts]=b.rings;
 const clinic=b.num==='130'&&r.length===37,garage=b.num==='129'&&r.length===25;
 if(!clinic&&!garage)return [b];
 const [a,i]=clinic?[30,33]:[4,7];
 const span=r.slice(a,i+1);
 const ground=[...r.slice(0,a+1),...r.slice(i)];
 return [{...b,rings:[ground,...courts]},
  {name:'Medical Center Drive skybridge',rings:[span],base:5.6,h:9.6,t:3}];
}
