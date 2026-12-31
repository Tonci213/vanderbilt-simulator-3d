// Interaction points use the open aisle alongside the modelled furniture.
const labels={
 lift:['Take the elevator to your room','Naik lift ke lantai kamar','Sube en ascensor a tu habitación'],
 door:['Walk into the bedroom','Masuk lewat pintu kamar','Entra por la puerta de la habitación'],
 bed:['Make the bed','Rapikan kasur','Haz la cama'],
 desk:['Stack the books on the desk','Susun buku di meja','Ordena los libros en el escritorio'],
 storage:['Put the suitcase away','Simpan koper','Guarda la maleta']
};
const chores=['bed','desk','storage'];
const saveKey=(g)=>[g.stage,g.profile?.year||0,g.step,g.home||'hank'].join('/');
const itemsFor=g=>g.roomActivity?.key===saveKey(g)?g.roomActivity.items||[]:[];
export function dormLayout(key){
 const corner=key.endsWith('-corner'),single=key.endsWith('-single');
 const bed=corner?[-2.453,-1.439]:single?[-1.448,.126]:[-2.103,-.3];
 const desk=corner?[-.004,-4.548]:single?[0,-3.465]:[-1.091,-3.446];
 return {bed,desk,stands:{bed:[bed[0]+1.12,bed[1]],desk:[desk[0]+(single?-.26:.32),desk[1]+1.56],storage:[.12,1.55]}}
}
export function dormWaypoint(s,g,m,lang){
 const r=s.room;
 if(!r||r.id!==m.place)return null;
 let id,spot;
 if(r.dormKey!==m.roomKey){id='lift';spot=r.lift||r.exit}
 else {
  const items=itemsFor(g);
  if(m.kind==='tidy')r.paintDorm?.(items);
  if(s.z>=2.79){id='door';spot=[0,1.95]}
  else if(m.kind==='tidy'){
   id=chores.find(k=>!items.includes(k))||'storage';spot=dormLayout(m.roomKey).stands[id]
  }else return null
 }
 const name=labels[id][lang];
 return {name,clue:name,spot,x:spot[0],z:spot[1],via:true,door:true,dormTarget:true,dormObject:chores.includes(id)?id:null}
}
export function tidyItem(s,g,m,id){
 if(m.kind!=='tidy'||s.room?.dormKey!==m.roomKey||s.room.id!==m.place||s.z>=2.79)return false;
 const point=dormWaypoint(s,g,m,0);
 if(point?.dormObject!==id||Math.hypot(s.x-point.x,s.z-point.z)>=1.22)return false;
 const items=[...new Set([...itemsFor(g),id])];
 g.roomActivity={key:saveKey(g),items};s.room.paintDorm?.(items);
 return items.length===chores.length
}
// Both poses are real scene meshes; the same saved chore list repaints them on re-entry.
export function furnishDorm(T,scene,key,keep){
 const {bed:[bx,bz],desk:[dx,dz]}=dormLayout(key),group=new T.Group(),geom=keep(new T.BoxGeometry());
 group.visible=false;scene.add(group);
 const poses={};
 function box(parent,color,x,y,z,w,h,d,tilt=0){
  const mesh=new T.Mesh(geom,keep(new T.MeshStandardMaterial({color,roughness:.84})));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=tilt;parent.add(mesh);return mesh
 }
 for(const id of chores){
  const loose=new T.Group(),neat=new T.Group();group.add(loose,neat);poses[id]=[loose,neat]
 }
 const [rumpled,folded]=poses.bed;
 for(let i=0;i<5;i++){
  const fold=box(rumpled,0xe0a247,bx-.25+i*.127,1.7+i%2*.065,bz+.39,.23,.15,.83,(i-2)*.13);fold.rotation.z=(i%2?1:-1)*.24
 }
 box(folded,0xe0a247,bx,1.685,bz+.66,.94,.105,.38);
 for(let i=0;i<3;i++){
  const c=[0x396f88,0xc45b42,0x527449][i];
  box(poses.desk[0],c,dx+.63+i*.18,.12+i*.047,dz+1.32-i*.14,.34,.08,.49,(i-1)*.57);
  box(poses.desk[1],c,dx+.26,.843+i*.082,dz+.15,.34,.08,.49,.06*i)
 }
 for(let i=0;i<2;i++){
  const pack=poses.storage[i];pack.position.set(i?bx:.69,i?.22:.46,i?bz+.99:1.71);pack.rotation.z=i?Math.PI/2:0;
  box(pack,0x267c78,0,0,0,.51,.72,.33);
  for(const x of [-.18,.18]){
   box(pack,0x154e55,x,0,.171,.037,.64,.025);
   box(pack,0x31373d,x,-.388,.07,.065,.09,.09)
  }
  box(pack,0x354551,0,.407,0,.21,.084,.08)
 }
 let last=null;
 return items=>{
  const token=items.join('/');if(token===last)return;last=token;group.visible=true;
  for(const id of chores){const done=items.includes(id);poses[id][0].visible=!done;poses[id][1].visible=done}
 }
}
