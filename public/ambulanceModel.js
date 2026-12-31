// A single set of vehicle parts for the WebGL and Canvas renderers. The cab
// faces local -Z. Door geometry swings from its outboard hinge at the rear.
const boxes=[],wheel='#252d34',ivory='#f1f1dd',teal='#187983',red='#ad433a',glass='#436e80';
function box(color,x,y,z,w,h,d,group='body'){boxes.push({color,x,y,z,w,h,d,group})}
box(wheel,0,.58,0,2.04,.42,5.48);
box(ivory,0,.93,-1.84,2.14,.67,2.10);
box(ivory,0,1.68,-1.47,2.11,1.05,1.38);
box(glass,0,1.79,-2.18,1.90,.67,.045);
box(ivory,0,2.28,-1.48,2.22,.14,1.56);
box('#45545a',0,.64,-2.92,2.16,.18,.10);
box('#33464b',0,1.05,-2.91,.94,.23,.04);
box('#ced4c8',0,.88,.97,2.32,.18,3.72);
box('#f5ebcd',0,2.77,.97,2.36,.17,3.76);
box(ivory,0,1.78,-.86,2.27,1.72,.12);
box('#81a4a9',-.58,1.24,1,.58,.26,2.6);
for(const s of [-1,1]){
 box(ivory,s*1.12,1.82,.98,.12,1.79,3.68);
 box(teal,s*1.188,1.32,.98,.03,.25,3.63);
 box('#e6af43',s*1.19,1.13,.98,.033,.07,3.63);
 box(teal,s*1.19,2.05,1.25,.04,.70,.20);
 box(teal,s*1.19,2.05,1.25,.04,.20,.70);
 box(glass,s*1.065,1.79,-1.49,.035,.64,.92);
 box('#f9d997',s*.8,1.06,-2.92,.38,.21,.048);
 box('#43545a',s*1.20,1.64,-1.98,.22,.28,.16);
 box(s>0?'#df583a':'#418eb3',s*.73,2.94,-.62,.64,.19,.31,s>0?'lampR':'lampL');
 for(const z of [-1.90,1.78]){
  box(wheel,s*1.02,.49,z,.34,.84,.82,'wheel');
  box('#a6b2b1',s*1.2,.49,z,.05,.43,.43,'wheel');
 }
 const g=s>0?'right':'left';
 box(ivory,-s*.54,1.81,0,1.075,1.72,.11,g);
 box(glass,-s*.54,2.13,.063,.63,.54,.03,g);
 box(red,-s*.54,1.33,.063,1.035,.16,.03,g);
 box('#465452',-s*.94,1.67,.093,.075,.24,.07,g);
}
box('#828f95',0,.58,2.97,2.12,.14,.52);
function parts(v,visit){
 const cs=Math.cos(v.yaw),sn=Math.sin(v.yaw);
 for(const b of boxes){
  let x=b.x,z=b.z,a=0;
  if(b.group==='left'||b.group==='right'){
   const side=b.group==='right'?1:-1;a=side*(v.door||0)*1.62;
   x=side*1.105+b.x*Math.cos(a)+b.z*Math.sin(a);
   z=2.83+b.z*Math.cos(a)-b.x*Math.sin(a);
  }
  let color=b.color;
  if(v.lights&&((b.group==='lampR'&&v.flash)||(b.group==='lampL'&&!v.flash)))color=b.group==='lampR'?'#ffaf77':'#b8f3ff';
  visit(b,v.x+x*cs-z*sn,v.z+x*sn+z*cs,a-v.yaw,color);
 }
}
export function ambulanceMesh(T,scene){
 const group=new T.Group(),cube=new T.BoxGeometry(),tire=new T.CylinderGeometry(.5,.5,1,16),meshes=[];
 tire.rotateZ(Math.PI/2);scene.add(group);
 return v=>{
  group.visible=!!v;if(!v)return;
  let i=0;
  parts(v,(b,x,z,a,c)=>{
   if(!meshes[i]){
    const m=new T.Mesh(b.group==='wheel'?tire:cube,new T.MeshLambertMaterial());
    group.add(m);meshes.push(m)
   }
   const m=meshes[i++];m.position.set(x,b.y,z);m.rotation.y=a;
   m.scale.set(b.w,b.h,b.d);m.material.color.set(c);
   if(b.group.startsWith('lamp'))m.material.emissive.set(v.lights?c:'#000000');
  });
 };
}
export function ambulanceFaces(v,enqueue){
 parts(v,(b,x,z,a,c)=>{
  const cs=Math.cos(a),sn=Math.sin(a);
  const point=(u,y,w)=>[x+u*cs+w*sn,b.y+y,z-u*sn+w*cs];
  const circular=b.group==='wheel';
  const ring=(side)=>Array.from({length:circular?12:4},(_,i)=>{
   if(circular)return point(side*b.w/2,b.h*.5*Math.sin(i*Math.PI/6),b.d*.5*Math.cos(i*Math.PI/6));
   return point(side*b.w/2,b.h*(i<2?-.5:.5),b.d*(i===0||i===3?-.5:.5))
  });
  const a1=ring(-1),a2=ring(1);
  const face=pts=>{const center=i=>pts.reduce((n,p)=>n+p[i],0)/pts.length;enqueue({bridge:c,pts,x:center(0),z:center(2),size:2.9,top:3})};
  face(a1);face(a2);
  for(let i=0;i<a1.length;i++){const j=(i+1)%a1.length;face([a1[i],a1[j],a2[j],a2[i]])}
 });
}
