import {buildings,cores} from './campusData.js';

// Campus Viewer 280. The background data retains the two rear bays only.
// Extract each front projection, including its chamfers and both returns,
// from the same ring for the walls, player bounds and gabled trim.
const {x,z,a,d,num}=cores.hank;
const outline=buildings.find(b=>b.num===num).rings[0];
const c=Math.cos(a),s=Math.sin(a);
const across=([X,Z])=>(X-x)*c-(Z-z)*s;
const forward=([X,Z])=>(X-x)*s+(Z-z)*c;
export const hankBays=[-1,1].map(sign=>{
 const outer=outline.filter(p=>sign*across(p)>0&&forward(p)>d/2+1);
 const start=outline.indexOf(outer[0]),end=outline.indexOf(outer.at(-1));
 const ring=outline.slice(start-1,end+2);
 const left=Math.min(...ring.map(across)),right=Math.max(...ring.map(across));
 // The long front edge carries the windows. Match the 3.62 m brick bays
 // used by surroundings.js, leaving the angled corners clear.
 const edge=outer.slice(1).map((p,i)=>[outer[i],p])
   .find(([a,b])=>Math.abs(across(a)-across(b))>5);
 const [u,v]=edge.map(across),count=Math.round(Math.abs(v-u)/3.62);
 const trim=Array.from({length:count+1},(_,i)=>[
  u+(v-u)*i/count,forward(edge[0])+(forward(edge[1])-forward(edge[0]))*i/count
 ]);
 return {rings:[ring],center:(left+right)/2,width:right-left,front:Math.max(...outer.map(forward)),trim};
});

// Pair a rear wing with its own front in both full and partial scenes.
export function hankWings(b){
 if(b.num!==num||!b.rings[0].every(p=>forward(p)<0))return [b];
 const bay=hankBays.find(q=>q.center*across(b.rings[0][0])>0);
 return [b,{...b,rings:bay.rings}];
}
