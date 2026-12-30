// Shallow architectural details for the surveyed walls, interpreted from
// the four exterior references in communityPhotos. +Z faces the visitor.
// All structural trim stays against the wall or overhead, off the path.
export function communityFacade(g,b,p,{box,group,sign,framedDoor}){
 const stone=0xd7c9ac,metal=0x364544,cream=0xf1e7d1;
 const bay=i=>{
  const {x,z,nx,nz,len}=p.edge(i);
  return [group(g,x,z,Math.atan2(nx,nz)),len]
 };
 function glass(frame,w,base,height,panes){
  const y=base+height/2;
  box(frame,0x354d56,0,y,.027,w,height,.07);
  box(frame,0x5a7780,0,y+height*.28,.069,w,height*.44,.025);
  for(let j=0;j<=panes;j++)box(frame,metal,w*(j/panes-.5),y,.084,.075,height,.061);
  for(const f of [.02,.56,.99])box(frame,metal,0,base+f*height,.086,w,.07,.061)
 }
 function glassDoors(frame){
  for(const side of [-1,1]){
   box(frame,metal,.64*side,1.36,.117,1.28,2.72,.072);
   box(frame,0x243a40,.64*side,1.38,.162,1.15,2.54,.028);
   box(frame,0xd2bc8e,.14*side,1.24,.22,.057,.69,.085);
   box(frame,0xb6b8b0,.64*side,.1,.171,1.21,.17,.06)
  }
 }
 if(p.id==='bcm'){
  // A wave over the glass frontage. Fold the ends onto the two angled
  // returns of the south entrance rather than bridging the footprint.
  for(const i of [7,8,9,1]){
   const [frame,w]=i===8?[b,p.len]:bay(i);
   glass(frame,w,0,4.23,Math.round(w/1.45));
   const offset=i===7?-(p.len+w)/2:i===9?(p.len+w)/2:0;
   const rise=x=>4.04+.86*Math.exp(-(((x+offset)/3.1)**2));
   const n=8,step=w/n;
   for(let j=0;j<n;j++){
    const x=step*j-w/2,y=rise(x),dy=rise(x+step)-y;
    const beam=box(frame,cream,x+step/2,y+dy/2,.44,Math.hypot(step,dy)+.025,.36,1.1);
    beam.rotation.z=Math.atan2(dy,step)
   }
   if(i===8||i===1)glassDoors(frame)
  }
  sign(b,p.name,4.24,3.33,.237,.46)
 }else if(p.id==='schulman'){
  glass(b,p.len,0,7.35,4);
  glassDoors(b);
  box(b,metal,0,3.45,.18,p.len,.82,.38);
  sign(b,p.name,5.35,3.45,.53,.58);
  // Follow the faceted stair tower in the original outline.
  for(const i of [14,15,16,17]){
   const [frame,w]=bay(i);
   box(frame,stone,0,p.h/2,.03,w+.04,p.h,.095);
   for(let y=.6;y<p.h;y+=.6)box(frame,0xab9f8a,0,y,.08,w,.023,.01)
  }
 }else if(p.id==='zerfoss'){
  framedDoor();
  for(const i of [1,16,18]){
   const [frame,w]=i===18?[b,p.len]:bay(i);
   glass(frame,w,3.86,2.72,Math.round(w/1.5));
   for(const y of [3.72,6.76])box(frame,stone,0,y,.12,w,.34,.36)
  }
  box(b,metal,0,3.71,.65,4.56,.19,1.52);
  sign(b,p.name,3.94,3.39,.34,.42)
 }else if(p.id==='clinic'){
  // Covered drop-off on Medical Center Drive. Keep the name visible at
  // eye level under the canopy, including when arriving on the sidewalk.
  box(b,0x955e4c,0,4.95,.016,19,9.9,.053);
  glass(b,16.6,0,3.85,12);
  glassDoors(b);
  glass(b,16.6,5.08,2.37,12);
  for(const side of [-1,1])box(b,0xa46a56,side*8.55,4.95,.15,.67,9.9,.48);
  box(b,stone,0,4.25,2.15,17.5,.72,4.56);
  box(b,metal,0,4.66,2.17,17.64,.14,4.6);
  box(b,cream,0,3.84,2.15,17.34,.11,4.4);
  for(const x of [-6,-3,0,3,6])box(b,0xffedbc,x,3.76,2.2,.72,.06,.29);
  sign(b,p.name,3.64,3.22,.24,.4)
 }
}
