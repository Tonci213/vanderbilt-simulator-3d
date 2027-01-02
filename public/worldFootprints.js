import repairs from './worldOutlineRepairs.json' with {type:'json'};

// Keep the tile/record index intact for the surveyed roof packs and door arrays.
// Only repaired polygons need replacement geometry. Both renderers, collision,
// reflections and the map use the same physical parts.
export function worldParts(tile,fromRings) {
 const parts=[];
 tile.houses.forEach((o,index)=>{
  const id=[tile.i,tile.j,index].join('/');
  o.surveyId=id;
  const repair=repairs[id];
  if(!repair){parts.push(o);return}
  const [reason,polygons]=repair;
  o.outlineRepair=reason;
  for(const rings of polygons){
   const part=fromRings(rings);
   Object.assign(part,{h:o.h,style:o.style,roofType:0,surveyId:id,flatParapet:true,repairReason:reason});
   parts.push(part);
  }
 });
 return parts;
}
// Earcut takes one outer clockwise ring and counterclockwise holes. Preserve
// the surveyed edge sequence elsewhere because facade/door observations index it.
export function trimSide(ring,outer){
 let area=0;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++)area+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1];
 return (area<0)===outer?1:-1;
}
export function triangulationRings(rings){
 return rings.map((ring,k)=>trimSide(ring,k===0)>0?ring:ring.slice().reverse());
}
export function canopyHeight(x,z,height,footprints){
 for(const o of footprints){
  const dx=Math.max(0,Math.abs(x-o[0])-o[2]/2),dz=Math.max(0,Math.abs(z-o[1])-o[3]/2);
  height=Math.min(height,(Math.hypot(dx,dz)-.48)/.51);
 }
 return Math.max(0,height);
}
// Coplanar paint bands flicker. Lift the cap and offset the outside face
// along the wall normal; both triangles stay in the existing tile draw call.
export function eaveStrip(x,z,a,b,height,parapet,side=1){
 const length=Math.hypot(a-x,b-z);
 if(length<.035||height<1)return [];
 const nx=side*(z-b)*.045/length,nz=side*(a-x)*.045/length;
 const pt=(end,y)=>[(end?a:x)+nx,y,(end?b:z)+nz];
 return [{color:'#605b57',pts:[pt(false,height-.22),pt(true,height-.22),pt(true,height-.13),pt(false,height-.13)]},
  {color:'#9a9288',pts:[pt(false,height-.13),pt(true,height-.13),pt(true,height+(parapet?.22:.035)),pt(false,height+(parapet?.22:.035))]}];
}

const buildingCells=new Map(),cell=32;
export function indexCampusBounds(blocks){
 buildingCells.clear();
 for(const o of blocks){
  const c=Math.abs(o.c??Math.cos(o[4]||0)),s=Math.abs(o.s??Math.sin(o[4]||0));
  const w=o[2]*c+o[3]*s,d=o[2]*s+o[3]*c;
  const box=[o[0],o[1],w,d];
  for(let i=Math.floor((o[0]-w/2)/cell);i<=Math.floor((o[0]+w/2)/cell);i++)
  for(let j=Math.floor((o[1]-d/2)/cell);j<=Math.floor((o[1]+d/2)/cell);j++){
   const key=i*10000+j;let entries=buildingCells.get(key);
   if(!entries)buildingCells.set(key,entries=[]);entries.push(box);
  }
 }
}
export function campusTreeHeight(x,z,h){
 const reach=h*.51+.48;
 for(let i=Math.floor((x-reach)/cell);i<=Math.floor((x+reach)/cell);i++)
 for(let j=Math.floor((z-reach)/cell);j<=Math.floor((z+reach)/cell);j++){
  const entries=buildingCells.get(i*10000+j);if(entries)h=canopyHeight(x,z,h,entries);
 }
 return h;
}
