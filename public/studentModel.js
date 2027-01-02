// Campus characters face local -Z. Clothing, accessories and face controls are
// bound to the same skeleton, so changing a season never restarts an animation.
import {shoeLayer,packLayer,shoeModel,bagModel} from './gearModel.js';
import * as T from './three.module.min.js';
import {campusPrint} from './campusPrint.js';
import {skinColors,hairColors,outfitColors,resolveWear,normalizeLook,classmateLook} from './looks.js';
const {sin,cos,PI,abs,pow,max}=Math;
const tau=2*PI, cream=0xffefce,white=0xfffaf0,navy=0x202636,charcoal=0x242131,gold=0xffbe46;
const V=(...p)=>new T.Vector3(...p), yAxis=V(0,1,0);
// Dye swatches are resolved once on a climate change. Constant colors,
// such as the student's hair and the zipper, never need recoloring.
const dye=paint=>({paint});
const mix=(a,b,r)=>a?.paint?dye(w=>mix(a.paint(w),b,r)):new T.Color(a).lerp(new T.Color(b),r).getHex();
const tint=(a,l)=>a?.paint?dye(w=>tint(a.paint(w),l)):new T.Color(a).multiplyScalar(l).getHex();
const cache=new Map();
function template(key,create){
 if(!cache.has(key))cache.set(key,create());
 return cache.get(key);
}
function bone(parent,x=0,y=0,z=0){
 const b=new T.Bone();
 b.position.set(x,y,z);parent.add(b);
 return b;
}
const fabric=new T.MeshLambertMaterial({vertexColors:true});

function atelier(root,close,tops,bottoms){
 const position=[],normal=[],color=[],joint=[],bones=[],blends=[];
 // Isolate soft deformation to just the chin. Crown, brows and bridge of
 // the nose remain rigid while the jaw hinges below the ears.
 function blendShape(driver,build,weight){
  const start=position.length,driverIndex=bones.push(driver)-1;
  const origin=V();
  for(let o=driver.parent;o&&o!==root;o=o.parent)origin.add(o.position);
  build();
  for(let i=start;i<position.length;i+=3){
   const w=weight(position[i]-origin.x,position[i+1]-origin.y,position[i+2]-origin.z);
   if(w>0)blends.push([i/3,driverIndex,Math.round(255*Math.min(1,w))]);
  }
 }
 const layers={base:[],bare:[],pants:[],shorts:[],skirt:[]};
 const dyes=new Map();
 function register(c,length=1){
  if(!c?.paint)return rgb.set(c);
  const first=color.length/3;
  let spans=dyes.get(c);
  if(!spans)dyes.set(c,spans=[]);
  if(spans.at(-1)===first)spans[spans.length-1]+=length;
  else spans.push(first,first+length);
  return rgb.set(0);
 }
 let layer=layers.base;
 const wear=key=>{layer=layers[key]??=[]};
 const mat=new T.Matrix4(),nmat=new T.Matrix3(),v=V(),q=new T.Quaternion(),rgb=new T.Color(),euler=new T.Euler();
 // Do not create a mesh for each eyelash, pocket or seam. Collect all
 // vertices in local student space with one rigid bone per vertex.
 function at(parent){
  const origin=V();
  for(let o=parent;o&&o!==root;o=o.parent)origin.add(o.position);
  const id=bones.push(parent)-1;
  function vertex(x,y,z,nx,ny,nz,c){
   register(c);
   position.push(x+origin.x,y+origin.y,z+origin.z);
   normal.push(nx,ny,nz);
   color.push(rgb.r,rgb.g,rgb.b);joint.push(id,0,0,0);
  }
  function stamp(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(rx?.isQuaternion)q.copy(rx);else q.setFromEuler(euler.set(rx,ry,rz));
   mat.compose(V(x,y,z),q,V(w,h,d));nmat.getNormalMatrix(mat);
   const a=g.attributes,start=position.length/3;
   register(c,a.position.count);
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i).applyMatrix4(mat).add(origin);
    position.push(v.x,v.y,v.z);
    v.fromBufferAttribute(a.normal,i).applyMatrix3(nmat).normalize();
    normal.push(v.x,v.y,v.z);color.push(rgb.r,rgb.g,rgb.b);joint.push(id,0,0,0);
   }
   for(const j of g.index.array)layer.push(start+j);
  }
  const ball=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=close?12:8)=>
    stamp(template('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.64))),c,x,y,z,w,h,d,rx,ry,rz);
  const box=(c,...arg)=>stamp(template('b',()=>new T.BoxGeometry()),c,...arg);
  const pipe=(c,a,b,r,n=close?7:5)=>{
   const A=V(...a),B=V(...b),m=A.clone().lerp(B,.5),d=B.sub(A);
   stamp(template('p'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,m.x,m.y,m.z,r,d.length(),r,new T.Quaternion().setFromUnitVectors(yAxis,d.normalize()));
  };
  // Parallel-transport frames give bag straps and expressive brows
  // continuous shading through bends, with no floating cylinder caps.
  function line(c,points,r,n=close?7:5){
   const path=points.map(p=>V(...p)),start=position.length/3;
   let U=null;
   for(let j=0;j<path.length;j++){
    const p=path[j],before=path[max(0,j-1)],next=path[Math.min(path.length-1,j+1)];
    const tangent=next.clone().sub(before).normalize();
    if(!U)U=abs(tangent.z)<.91?V(0,0,1):V(1,0,0);
    U.addScaledVector(tangent,-U.dot(tangent)).normalize();
    const W=V().crossVectors(tangent,U);
    for(let i=0;i<n;i++){
     const a=tau*i/n,N=U.clone().multiplyScalar(cos(a)).addScaledVector(W,sin(a));
     vertex(p.x+r*N.x,p.y+r*N.y,p.z+r*N.z,N.x,N.y,N.z,c);
     if(j){
      const a=start+n*(j-1)+i,b=start+n*(j-1)+(i+1)%n;
      layer.push(a,b,b+n,a,b+n,a+n);
     }
    }
   }
   const last=start+(path.length-1)*n;
   for(let j=1;j<n-1;j++)layer.push(start,start+j+1,start+j,last,last+j,last+j+1);
  }
  function arc(c,a,b,d,r,n=close?6:4){
   const points=[];
   for(let i=0;i<=n;i++){
    const t=i/n,s=1-t;
    points.push(a.map((x,j)=>s*s*x+2*s*t*b[j]+t*t*d[j]));
   }
   line(c,points,r);
  }
  const ring=(c,x,y,z,r,t,rx=0,ry=0,rz=0)=>
   stamp(template('r'+t/r+close,()=>new T.TorusGeometry(1,t/r,close?7:4,close?28:16)),c,x,y,z,r,r,r,rx,ry,rz);
  // Continuous super-elliptical contours. Normals are obtained from the
  // local tangents, with a hard break only at the bottom and top caps.
  function cut(c,rows,n=close?16:10,p=.82){
   const shape=u=>Math.sign(u)*pow(abs(u),p);
   const first=position.length/3;
   const loops=rows.map(([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
    const a=i*tau/n;return V(x+w*shape(cos(a)),y,z+d*shape(sin(a)));
   }));
   for(let j=0;j<loops.length;j++)for(let i=0;i<n;i++){
    const p=loops[j][i],prev=loops[max(j-1,0)][i],next=loops[Math.min(j+1,loops.length-1)][i];
    const nx=next.clone().sub(prev).cross(loops[j][(i+1)%n].clone().sub(loops[j][(i+n-1)%n])).normalize();
    vertex(p.x,p.y,p.z,nx.x,nx.y,nx.z,typeof c==='function'?c(p):c);
    if(j){
     const a=first+(j-1)*n+i,b=first+(j-1)*n+(i+1)%n;
     layer.push(a,a+n,b+n,a,b+n,b);
    }
   }
   for(let end of [0,1]){
    const start=position.length/3;
    for(const p of loops[end*(loops.length-1)])vertex(p.x,p.y,p.z,0,end?1:-1,0,typeof c==='function'?c(p):c);
    for(let i=1;i<n-1;i++)layer.push(start,start+i+end,start+i+1-end);
   }
  }
  function pleats(left,right,fabric,style='skirt'){
   // A single continuous bell with a narrow waistband, box pleats opening
   // downwards and two narrow woven stripes right above the hem.
   const outer=tint(fabric,1.12),inner=tint(fabric,.64);
   const border=mix(fabric,cream,.65),edge=tint(fabric,.83);
   const rows=[[-.397,.236,.167,.012,edge],[-.385,.238,.168,.012,fabric],
    [-.377,.236,.167,.012,border],[-.367,.235,.166,.012,border],
    [-.361,.234,.165,.012,fabric],[-.352,.232,.164,.012,border],
    [-.348,.231,.163,.012,border],[-.341,.23,.162,.012,fabric],
    [-.278,.222,.154,.011,fabric],[-.183,.208,.141,.009,fabric],
    [-.092,.196,.132,.006,fabric],[-.021,.186,.126,.003,fabric],
    [.003,.177,.121,0,edge],[.018,.177,.121,0,edge],[.042,.156,.114,0,edge]];
   if(style==='skort'){
    // A tennis skort has a smooth wrap panel over the fitted liner, a
    // curved slit and a narrow contrast band just above the hem.
    rows.splice(0,rows.length,
     [-.302,.218,.151,0,edge],[-.294,.219,.152,0,fabric],[-.282,.218,.151,0,border],
     [-.273,.217,.15,0,border],[-.267,.216,.15,0,fabric],[-.168,.212,.143,0,fabric],
     [-.08,.195,.137,0,fabric],[.006,.19,.129,0,fabric],[.032,.177,.122,0,edge]);
   }else if(style!=='skirt'){
    const gown=style==='gown';
    rows.splice(0,rows.length,
     [-.524,.262,.187,.012,edge],[-.511,.261,.186,.012,gown?border:edge],[-.503,.26,.185,.012,fabric],
     [-.373,.242,.181,.009,fabric],[-.185,.211,.159,.008,fabric],[-.08,.202,.142,.003,fabric],
     [-.014,.2,.151,.002,fabric],[.03,.179,.125,0,fabric]);
    if(!gown)for(const row of rows){row[0]*=.61;row[3]=0}
   }
   const n=64,first=position.length/3;
   const shape=v=>Math.sign(v)*pow(abs(v),.76);
   const ids=[bones.indexOf(left),bones.indexOf(right)];
   const smooth=x=>{const u=Math.min(1,max(0,x));return u*u*(3-2*u)};
   const rings=rows.map(([y,w,d,depth])=>Array.from({length:n},(_,i)=>{
    const a=i*tau/n,f=(i%4===0?-1:i%4===1?.45:i%4===2?1:.7)*depth;
    const slit=style==='skort'&&sin(a)<0?max(0,1-abs(i-42)*.34)*max(0,-y-.155)*.47:0;
    return V((w+f)*shape(cos(a)),y+slit,(d+f)*shape(sin(a)));
   }));
   for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
    const row=rings[j],p=row[i],prev=rings[max(j-1,0)][i],next=rings[Math.min(j+1,rows.length-1)][i];
    const normal=next.clone().sub(prev).cross(row[(i+1)%n].clone().sub(row[(i+n-1)%n])).normalize();
    const band=rows[j][4],v=position.length/3;
    vertex(p.x,p.y,p.z,normal.x,normal.y,normal.z,band===fabric&&(style==='skirt'||style==='gown')?(i%4===0?inner:i%4===2?outer:fabric):band);
    // Hips hold the waist. The hem follows each leg independently while
    // center pleats interpolate between legs during long strides or pedaling.
    const drive=Math.round(255*smooth((.014-p.y)/.205));
    const r=Math.round(drive*smooth(.5+p.x/.141));
    if(drive-r)blends.push([v,ids[0],drive-r,1]);
    if(r)blends.push([v,ids[1],r,2]);
    if(j){
     const a=first+(j-1)*n+i,b=first+(j-1)*n+(i+1)%n;
     layer.push(a,a+n,b+n,a,b+n,b);
    }
   }
  }
  // Curved appliqués printed directly onto the existing cloth surface.
  // Each tiny quad belongs to the same material, skeleton and seasonal layer.
  function applique(c,points,side){
   const start=position.length/3;
   const [a,b,d]=points,n=V(...b).sub(V(...a)).cross(V(...d).sub(V(...a))).normalize();
   const flip=typeof side==='number'?n.z*side<0:n.dot(side)<0;
   if(flip)n.negate();
   for(const p of points)vertex(...p,n.x,n.y,n.z,c);
   for(let i=2;i<points.length;i++)layer.push(start,start+i-(flip?0:1),start+i-(flip?1:0));
  }
  // Apply the shoe last in ankle-local space to every piece of footwear,
  // including the side details. Keep the flat contact plane used by ride IK.
  function onShoeLast(side,build){
   const first=position.length;
   build();
   for(let i=first;i<position.length;i+=3){
    if(joint[i/3*4]!==id)continue; // Boot shafts stay fitted to the calf.
    const x=position[i]-origin.x,z=position[i+2]-origin.z;
    const fore=T.MathUtils.clamp((.053-z)/.19,0,1);
    const width=.67+.17*fore,offset=-side*.012*fore*fore;
    const slope=(fore>0&&fore<1)?(-.17*x+.024*side*fore)/.19:0;
    position[i]=origin.x+x*width+offset;
    v.set(normal[i]/width,normal[i+1],normal[i+2]-slope*normal[i]/width).normalize();
    normal[i]=v.x;normal[i+1]=v.y;normal[i+2]=v.z;
   }
  }
  return {box,pipe,line,arc,ball,ring,cut,pleats,applique,onShoeLast};
 }
 function finish(look,torso,cart){
  const g=new T.BufferGeometry(),count=position.length/3;
  const weights=new Uint8Array(count*4);
  for(let i=0;i<count;i++)weights[i*4]=255;
  for(const [i,id,w,slot=1] of blends){weights[4*i]-=w;weights[4*i+slot]=w;joint[4*i+slot]=id}
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joint,4));
  g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true));
  // Only the current outfit enters the draw list. One draw per student,
  // including face expressions. Geometry and bone bindings stay intact.
  // The common face and hands occupy a single index range.
  // Keep the variable-length outfit tail off the GPU until it's worn.
  const shared=layers.base.length;
  const ranges={};
  const largest=keys=>Math.max(...Array.from(keys,key=>layers[key].length));
  const lower=Math.max(layers.shorts.length+Math.max(layers.skirt.length,layers.skort?.length||0,layers.boardshorts?.length||0),largest(bottoms),
   (layers.cargo?.length||0)+(layers.cargoPockets?.length||0));
  const maxGear=prefix=>Math.max(0,...Object.keys(layers).filter(k=>k.startsWith(prefix)).map(k=>layers[k].length));
  const limit=shared+layers.bare.length+lower+largest(tops)+maxGear('shoe-')+maxGear('pack-');
  const buf=new Uint16Array(limit);
  buf.set(layers.base);
  for(const k of Object.keys(layers).filter(k=>k!=='base'))ranges[k]=new Uint16Array(layers[k]);
  g.setIndex(new T.BufferAttribute(buf,1));
  const mesh=new T.SkinnedMesh(g,fabric);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.boundingSphere=new T.Sphere(V(0,.98,0),1.52);
  root.add(mesh);
  root.updateWorldMatrix(true,true);
  mesh.bind(new T.Skeleton(bones),mesh.matrixWorld);
  let season,rain,exposure;
  return (climate={})=>{
   const key=climate.season||'fall',wet=climate.weather==='rain';
   const exposed=climate.cprExposure===true&&tops.has('practiceChest');
   if(season===key&&rain===wet&&exposure===exposed)return;
   exposure=exposed;
   season=key;rain=wet;
   const outfit=resolveWear(look,climate);
   const {bottom}=outfit,top=exposed?'practiceChest':outfit.top;
   let offset=shared;
   function use(k){const slot=ranges[k];buf.set(slot,offset);offset+=slot.length}
   if(top!=='winter')use('bare');
   use(shoeLayer(outfit.shoe));
   if(outfit.bag)use(packLayer(outfit.pack));
   root.userData.hasPack=outfit.bag;
   if(cart)torso.position.z=outfit.bag?-.115:0;
   Object.assign(mesh.userData,{shoe:outfit.shoe,pack:outfit.pack,bag:outfit.bag});
   if(bottom==='skirt'||bottom==='skort'||bottom==='boardshorts')use('shorts');
   use(bottom);
   if(bottom==='cargo'&&top!=='trench'&&top!=='gown')use('cargoPockets');
   use(top);
   g.index.needsUpdate=true;
   g.setDrawRange(0,offset);
   const c=g.attributes.color;
   for(const [swatch,spans] of dyes){
    rgb.set(swatch.paint(outfit));
    for(let i=0;i<spans.length;i+=2)for(let k=spans[i];k<spans[i+1];k++)c.setXYZ(k,rgb.r,rgb.g,rgb.b);
   }
   c.needsUpdate=true;
   Object.assign(mesh.userData,{outfit:top,bottom,color:outfit.color,bottomColor:outfit.bottomColor});
  };
 }
 return {at,wear,finish,blendShape};
}
function face(head,at,palette,bike,close,blendShape){
 const {skin,hair,style,glasses,coat,woman,shades,hoops,beard,faceShape}=palette;
 const h=at(head);
 const jaw=bone(head,0,.139,.004);
 const seed=palette.variant*2.31+style*.69;
 const width=1+.036*sin(seed),cheek=.156+.004*cos(seed*.91)+(faceShape===1?.007:faceShape===2?-.006:0);
 const chin=faceShape===3?.019:faceShape===1?.011:faceShape===2?-.008:0;
 const light=mix(hair,0xffbb84,.056);
 const blush=mix(skin,0xcc513e,woman?.39:.3),lip=mix(skin,0x891f23,woman?.67:.51);
 const eyeDark=0x231924,lock=tint(hair,1.38),deep=tint(hair,.72);
 const shade=mix(skin,0x7d3f2d,.13);
 const whiskers=mix(hair,skin,beard===2?.07:.39);
 blendShape(jaw,()=>h.cut(p=>{
   // Fade into the cheeks and follow the talking jaw without a floating beard.
   if(beard&&p.z<.018){
    const edge=(beard===2?.05:.038)+.102*pow(abs(p.x)/.16,3)-max(0,p.z+.024);
    if(p.y<edge+.012)return mix(whiskers,skin,max(0,(p.y-edge+.008)/.02));
   }
   if(p.y<.029)return shade;
   if(p.z>-.04)return skin;
   const r=((abs(p.x)-.094)/.048)**2+((p.y-.103)/.033)**2;
   const eye=((abs(p.x)-.064)/.051)**2+((p.y-.169)/.025)**2;
   const lit=mix(skin,blush,.67*Math.exp(-r));
   return mix(lit,0x7c4237,.19*Math.exp(-eye));
 },[[.009,(woman?.028:.045)+chin,.044,-.057],[.016,(woman?.056:.077)+chin,.063,-.051],[.036,(woman?.085:.102)*width+chin,.093,-.039],[.067,(woman?.121:.131)*width+chin*.68,.115,-.026],[.081,.142+chin*.36,.122,-.024],[.103,cheek,.136,-.015],[.126,.161,.142,-.012],
     [.154,.166,.147,-.009],[.192,.165,.152,-.004],[.231,.158,.148,.002],[.268,.148,.143,.005],[.313,.114,.115,.006],[.345,.058,.056,.009]],
   close?36:22,.91),(x,y,z)=>Math.min(1,(.076-y)/.041)*Math.min(1,Math.max(0,(-z+.042)/.089)));
 h.ball(mix(skin,blush,.4),0,.111,-.156,.018,.015,.019,-.19,0,0,close?16:10);
 h.ball(skin,0,.122,-.151,.013,.021,.011,.18);
 // The eyes and the mouth have their own bones to blink and form syllables.
 const lids=bone(head,0,.152,0),pupils=bone(lids),brows=[];
 const mouth=bone(head,0,.067,-.147),inside=bone(mouth),lowerLip=bone(mouth);
 const e=at(lids),i=at(pupils),m=at(inside),rim=at(mouth),low=at(lowerLip);
 const eyeLine=mix(eyeDark,skin,.11);
 const iris=[0x68412e,0xaf702e,0x728147,0x436da1,0x707e91][palette.iris]??mix([0x784632,0x815437,0x524939,0x604732][palette.variant%4],hair,.18);
 const brow=mix(hair,eyeDark,.45),eyeHeight=palette.eyes===1?1.19:palette.eyes===2?.71:1;
 const broad=palette.smile===1,subtle=palette.smile===2;
 for(const s of [-1,1]){
  const browJoint=bone(head,0,.201,0),b=at(browJoint);
  brows.push(browJoint);
  h.ball(skin,s*.16,.129,.001,.026,.041,.023,.11,0,-.23*s);
  h.ball(blush,s*.172,.13,-.014,.013,.026,.011,.17,-.13*s,-.21*s);
  // A warm outer sclera, dark limbal ring and two catchlights stay
  // registered as the eyes glance from the other face to a hand and back.
  e.ball(mix(white,skin,.095),.064*s,0,-.145,.038,.027,.013,0,-.305*s,0,close?20:12);
  i.ball(eyeDark,.061*s,.0007,-.155,.022,.024,.008,0,-.255*s,0,close?18:10);
  i.ball(iris,.060*s,-.0007,-.158,.019,.021,.008,0,-.265*s,0,close?16:10);
  i.ball(0x170f17,.06*s,.002,-.163,.0125,.015,.005,0,-.245*s,0,close?16:10);
  i.ball(white,.059*s+.007,.011,-.168,.0056,.0057,.0024,0,0,0,close?11:7);
  i.ball(0xffeab9,.059*s-.008,-.008,-.167,.0021,.002,.0015,0,0,0,6);
  e.arc(eyeLine,[s*.029,.002,-.156],[s*.062,.049,-.166],[s*.101,.007,-.136],woman?.0039:.0031);
  e.arc(mix(blush,skin,.53),[s*.032,-.009,-.153],[s*.063,-.039,-.157],[s*.098,-.009,-.136],.0026);
  e.pipe(eyeLine,[s*.097,.01,-.138],[s*.108,.016,-.128],woman?.0038:.0028);
  if(woman){
   e.arc(eyeLine,[s*.085,.019,-.149],[s*.101,.014,-.137],[s*.111,.026,-.13],.0033);
   h.ball(gold,.174*s,.099,-.018,.009,.011,.009);
   if(close)h.ball(white,.176*s,.102,-.026,.004,.004,.003,0,0,0,7);
  }
  b.arc(brow,[s*.032,-.002,-.156],[s*.061,woman?.026:.016,-.149],[s*.094,.003,-.134],woman?.0057:.0086);
  b.pipe(brow,[s*.088,.007,-.138],[s*.109,-.006,-.122],.0045);
  if(hoops){
   const front=([5,6,8,9,12,16,20,21,25,26,28].includes(style)?-.093:-.028);
   h.pipe(gold,[s*.174,.099,-.018],[s*.178,.1,front],.005);
   h.ring(gold,s*.178,.073,front,.027,.0046,0,-.51*s);
  }
  if(beard){
   h.arc(whiskers,[s*.002,.087,-.149],[s*.031,.092,-.148],[s*.048,.076,-.139],beard===2?.008:.005);
  }
  if(glasses||shades){
   const frames=shades&&palette.frame===1?gold:0x171e29;
   const round=palette.frame===1;
   if(!round){
    const frame=[],n=close?32:16,rect=palette.frame===2;
    const rounded=x=>Math.sign(x)*pow(abs(x),rect?.34:.68);
    for(let j=0;j<=n;j++){
     const x=rounded(cos(tau*j/n)),y=rounded(sin(tau*j/n));
     frame.push([s*(.064+.05*x),.15+(rect?.036:.042)*y+.002*x,-.18+.009*x]);
    }
    h.line(frames,frame,shades?.009:.006);
    if(shades)h.applique(0x161b2b,frame.slice(0,-1),-1);
   }else{
    h.ring(frames,s*.064,.15,-.18,.048,shades?.004:.0058,0,-.17*s);
    if(shades)h.ball(0x161b2b,s*.064,.15,-.18,.049,.049,.006,0,-.17*s,0,close?20:12);
   }
   if(shades)h.pipe(0x536377,[s*.056,.175,-.19],[s*.072,.16,-.188],.0022);
   h.pipe(0xb88d47,[s*.111,.153,-.169],[s*.129,.151,-.157],.006);
   h.pipe(0x272337,[s*.128,.151,-.157],[s*.181,.151,.011],.006);
  }
 }
 if(glasses||shades)h.arc(shades&&palette.frame===1?gold:0x242130,[-.017,.153,-.185],[0,.16,-.19],[.017,.153,-.185],shades?.008:.004);
 // Separate controls for upper lip, jaw, teeth and tongue. In the closed
 // position the dental band disappears into the lip line.
 const lower=mix(lip,blush,.55),crease=mix(lip,0x220e17,.52);
 const corner=broad?.01:subtle?.001:.004;
 rim.arc(crease,[-.042,corner,.008],[0,-.009,-.006],[.042,corner,.008],.0035);
 for(const s of [-1,1]){
  rim.arc(lip,[0,-.001,-.003],[s*.013,.005,-.004],[s*.041,corner,.008],.0027);
  rim.ball(lip,s*.04,corner,.008,.0046,.004,.003,0,0,0,7);
  h.ball(mix(blush,lip,.3),s*.006,.106,-.171,.0035,.0018,.002,0,0,0,6);
  if((palette.variant+style)%4===2)for(let j=0;j<4;j++){
   const xx=.074+j*.009;
   h.ball(mix(skin,0x5b3120,.26),s*xx,.106+.004*sin(2*j+s),-.139+.007*j,.0024,.002,.0018,0,0,0,5);
  }
 }
 m.ball(0x42202a,0,-.011,-.001,.038,.014,.005,0,0,0,close?18:10);
 m.ball(0xf8e6d1,0,broad?-.008:-.004,-.0055,.031,broad?.006:.0038,.0026,0,0,0,close?16:10);
 m.ball(0xb95254,0,-.019,-.005,.022,.004,.0015,0,0,0,8);
 low.arc(lower,[-.04,corner,.008],[0,-.017,-.009],[.04,corner,.008],.0038);
 low.ball(mix(lower,skin,.29),0,-.007,-.003,.021,.004,.003,0,0,0,8);
 // A shaped hairline, tapered temples and nape are shared by all cuts.
 h.cut(hair,[[.066,.108,.071,.077],[.101,.151,.094,.066],[.177,.172,.123,.051],
  [.224,.172,.157,.013],[.28,.164,.159,.01],[.325,.14,.136,.013],[.361,.078,.087,.014],[.371,.018,.022,.012]],close?24:14,.9);
 for(const s of [-1,1])h.ball(hair,.152*s,.212,-.055,.022,.067,.043,0,-.19*s,-.09*s);
 // Keep the length and silhouette visible under riding helmets. Locks are
 // tapered ribbon sections rather than rigid rods through the shoulders.
 const waved=[5,6,16,21,25,26,28].includes(style);
 const loose=waved||style===8||style===9||style===12;
 if(loose){
  const end=style===9?.004:[16,21,25,28].includes(style)?-.199:style===26?-.071:waved?-.082:-.164;
  const curl=style===26?.035:waved?.021:0;
  h.cut(hair,[[end,.126,.041,.152],[end+.036,.173+curl,.074,.142],
   [.085,.185,.091,.118],[.174,.179,.121,.079],[.248,.17,.138,.049],[.295,.144,.12,.04]],close?22:14);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const side=j===0,z=.13-j*.088,x=side?.133:.169;
    const bottom=end+.012*cos(j*2+s),top=bike||[6,21,25].includes(style)?.238:.314;
    const rows=[];
    for(let k=0;k<=10;k++){
     const t=k/10,f=.17+.83*pow(sin(PI*t),.34),w=sin(10*t+.74*j+s*.3)*curl;
     rows.push([bottom+(top-bottom)*t,(side?.061:.044)*f,.072*f,z+w+.03*(1-t),s*(x+w-.047*t**5)]);
    }
    h.cut(j===1?lock:hair,rows,close?12:8);
   }
   if(!bike&&![6,21,25].includes(style)){
    h.ball(hair,s*.074,.294,-.054,.103,.078,.113,-.24,-.22*s,-.49*s);
    h.ball(lock,s*.132,.247,-.085,.042,.101,.066,-.12,-.25*s,.43*s);
    if(waved){
     h.arc(lock,[s*.143,.242,-.113],[s*.105,.134,-.152],[s*.171,.085,-.085],.015);
     h.arc(hair,[s*.171,.085,-.085],[s*.23,.028,-.072],[s*.169,end*.8,-.046],.019);
    }
   }
  }
 }
 // Braids fold around the ears and fan out over the shoulders. Bind them
 // below helmet height so switching rides keeps the player's silhouette.
 if(style===20){
  for(const s of [-1,1]){
   const braid=t=>[s*(.158+.023*sin(5*t)),.168-.348*t,.043-.23*t+.048*sin(5.1*t)];
   for(let j=0;j<3;j++){
    const path=[];
    for(let k=0;k<=32;k++){
     const [x,y,z]=braid(k/32),a=j*tau/3+k*.92;
     path.push([x+.02*sin(a),y,z+.017*sin(a*2)]);
    }
    h.line(j===1?lock:hair,path,.015,6);
   }
   const [x,y,z]=braid(1);
   h.ring(gold,x,y,z,.027,.006,PI/2);
   h.cut(hair,[[y-.067,.013,.012,z+.01,x+.009*s],[y-.028,.027,.027,z,x],[y,.02,.022,z,x]],10);
  }
 }
 if(style===22||style===23){
  h.cut(hair,[[.013,.14,.065,.143],[.042,.18,.078,.128],[.133,.175,.105,.075],[.193,.174,.132,.04]]);
  for(const s of [-1,1]){
   h.ball(hair,s*.155,.13,.062,.034,.118,.091,-.4);
   for(let j=0;j<3;j++){
    const z=.03+j*.055;
    h.arc(j===1?lock:hair,[s*.152,.092,z],[s*.138,-.005,z+.051],[s*(.187-.012*j),.042,z+.035],.024)
   }
  }
 }
 if(style===26)for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const strand=[];
   for(let i=0;i<=27;i++){
    const t=i/27,a=t*22+j*1.2;
    strand.push([s*(.178+.025*cos(a)+.015*sin(3*t)),.219-.277*t+.013*cos(2*j),.136-j*.073+.028*sin(a)]);
   }
   h.line(j%2?hair:lock,strand,.021,6);
  }
 }
 if(bike){
  h.cut(navy,[[.206,.178,.184],[.225,.19,.196],[.249,.188,.194]],16);
  h.cut(coat,[[.232,.192,.201],[.278,.189,.199],[.338,.158,.168],[.384,.091,.113],[.392,.05,.06]],16);
  for(const s of [-1,1]){
   h.ball(navy,.07*s,.385,0,.017,.012,.066);
   h.line(navy,[[s*.181,.224,-.053],[s*.167,.121,-.073],[s*.147,.067,-.058],[s*.108,.026,-.061],[s*.067,.01,-.07],[0,.009,-.078]],.0075);
  }
  h.ball(coat,0,.23,-.164,.168,.014,.092,-.02);
 }else if(style===0){
  h.ball(hair,.006,.298,-.125,.158,.069,.079,-.18,0,.22,close?22:14);
  h.ball(lock,.018,.337,-.079,.149,.059,.104,-.19,-.21,.31,close?22:14);
  h.ball(hair,.061,.356,-.009,.107,.041,.089,-.17,-.23,.4);
  h.ball(deep,-.118,.276,-.093,.05,.051,.059,.16,.32,-.44);
  h.ball(hair,.1,.318,.083,.073,.045,.091,.19,.24,.39);
 }else if(style===1){
  h.ball(hair,.004,.303,-.088,.171,.064,.095,-.41,0,.22,close?20:12);
  h.ball(lock,-.057,.304,-.057,.084,.045,.128,-.36,-.29,.21);
  h.ball(hair,0,.344,.022,.128,.055,.133,.14);
  h.ring(coat,0,.378,.079,.074,.012,.5*PI);
  h.ball(hair,0,.418,.09,.104,.086,.101,.32,.01,.31,close?22:14);
  h.ball(lock,-.037,.453,.087,.057,.05,.084,.22,.01,-.23);
  for(const s of [-1,1]){
   h.arc(hair,[s*.122,.266,-.098],[s*.16,.22,-.148],[s*.134,.176,-.101],.009);
   if(!woman)h.ball(gold,.171*s,.098,-.015,.01,.012,.009);
  }
 }else if(style===2){
  for(let j=0;j<14;j++){
   const a=tau*j/14;
   h.ball(j%3===1?lock:hair,.143*cos(a),.283+sin(5*a)*.014,.145*sin(a),.064,.059,.064,0,.45,0,close?12:7);
  }
  for(let j=0;j<8;j++)h.ball(j%2?hair:lock,.085*cos(tau*j/8),.352+sin(4.2*j)*.011,.089*sin(tau*j/8),.071,.063,.068,0,0,0,close?12:7);
  h.ball(hair,0,.389,0,.079,.061,.088);
 }else if(style===3){
  h.cut(hair,[[-.168,.132,.057,.147],[-.135,.178,.075,.141],[-.065,.173,.079,.135],[.023,.189,.092,.117],[.168,.179,.127,.073],[.247,.169,.139,.044]],18);
  for(const s of [-1,1]){
   h.ball(hair,s*.156,.116,.008,.045,.175,.092,-.22,.22*s,-.113*s);
   h.ball(hair,s*.158,-.028,.046,.059,.124,.077,.5,.04,-.186*s);
   h.ball(lock,s*.163,.254,-.045,.038,.11,.085,-.32,.26*s,.31*s);
   h.ball(lock,s*.154,.086,-.077,.033,.137,.046,-.36,-.28*s,.12*s);
   h.ball(hair,s*.155,-.067,-.077,.041,.102,.046,.41,-.32*s,-.28*s);
  }
  h.ball(hair,.045,.291,-.116,.146,.054,.061,.31,-.26,-.34,close?20:12);
  h.ball(lock,-.111,.282,-.109,.064,.038,.051,.1,.42,.63);
 }else if(style===4||style===25){
  const cap=palette.capColor??coat;
  h.cut(cap,[[.224,.186,.181],[.259,.192,.191],[.333,.165,.163],[.378,.106,.121],[.399,.023,.029]],close?24:16);
  h.ball(cap,0,.236,-.156,.175,.017,.124,-.08,0,0,close?20:12);
  h.ball(navy,0,.23,-.156,.17,.015,.122,-.08,0,0,close?20:12);
  h.ball(gold,0,.399,0,.02,.012,.02);
  for(const s of [-1,1])h.pipe(cream,[s*.024,.33,-.17],[0,.277,-.19],.0065);
 }else if(style===6){
  const cap=palette.capColor??0x797448,edge=tint(cap,.64);
  h.cut(cap,[[.224,.185,.184],[.246,.193,.19],[.312,.178,.177],[.371,.122,.128],[.399,.055,.059],[.402,.012,.013]],close?24:16,.92);
  h.ball(edge,0,.229,.18,.168,.014,.11,.09);
  h.ball(cap,0,.237,.18,.17,.015,.113,.09);
  h.ball(edge,0,.403,0,.018,.012,.018);
  h.ball(hair,0,.25,-.183,.068,.043,.01);
  h.box(edge,0,.236,-.195,.134,.025,.01);
  h.box(gold,.039,.236,-.202,.021,.03,.006);
  for(const s of [-1,1]){
   h.line(edge,[[0,.402,0],[s*.045,.398,-.045],[s*.096,.366,-.096],[s*.13,.312,-.13],[s*.14,.239,-.14]],.002);
   h.ball(edge,s*.147,.332,0,.009,.009,.009);
  }
 }else if(style===7){
  // Raised, brushed-back front above cropped temples.
  for(let j=-3;j<=3;j++){
   const u=j/3;
   h.ball(j%2?lock:hair,u*.117,.345-.043*u*u,-.054,.056,.066,.133,.43,.11,-.12,close?16:10);
  }
  h.arc(light,[-.11,.29,-.151],[-.095,.388,-.133],[-.062,.389,-.054],.003);
 }else if(style===9||style===12){
  for(let j=-3;j<=3;j++){
   const x=j*.035;
   h.ball(j%2?hair:lock,x,.272-.015*abs(j/3),-.138+2*x*x,.031,.07+.006*sin(j*3),.041,.29,-.09*j,.078*j);
  }
 }else if(style===10){
  for(let j=0;j<27;j++){
   const top=j>=16,a=tau*j/(top?11:16),r=top?.09:.143;
   h.ball(j%3?hair:lock,r*cos(a),.278+(top?.065:0)+.012*sin(5*a),r*sin(a),
    .04,.044,.041,0,.44,j*.41,close?10:7);
  }
  h.ball(lock,0,.369,0,.065,.032,.068);
 }else if(style===11){
  for(let j=-4;j<=4;j++){
   const x=j*.034,k=1-.37*(j/4)**2;
   const row=[[x,.249,-.144*k],[x,.312,-.116*k],[x,.355,-.065*k],[x,.37,0],[x,.36,.085*k],[x*.95,.31,.143*k],[x*.78,.243,.17],[x*.33,.186,.194]];
   for(const p of row)p[1]-=(p[1]-.207)*(1-k);
   h.line(j%2?hair:lock,row,.0175);
  }
 }else if(style===13){
  h.ball(hair,.002,.303,-.094,.163,.073,.095,.07,.08,.18,close?20:12);
  for(let j=-2;j<=2;j++){
   h.ball(j%2?lock:hair,.031*j,.269+.009*j,-.147+.006*j*j,.031,.073,.044,.27,-.14*j,-.64);
  }
 }else if(style===15){
  h.ball(hair,.038,.301,-.086,.128,.067,.083,-.19,.11,-.34);
  h.ball(lock,-.106,.282,-.082,.062,.05,.091,.21,-.23,.49);
  for(const s of [-1,1])h.arc(hair,[s*.139,.253,-.099],[s*.138,.196,-.138],[s*.156,.138,-.068],.009);
 }else if(style===17||style===23||style===29){
  // Contoured comb marks, raised just above the scalp.
  const sweep=style===23?.043:style===29?-.022:.022;
  h.ball(hair,sweep*.32,.303,-.06,.152,.075,.112,.16,sweep*3,-sweep*1.4,close?22:14);
  for(let j=-4;j<=4;j++){
   const x=j*.034,k=1-.34*(j/4)**2;
   const curve=[[x,.254,-.147*k],[x+sweep*k,.301,-.132*k],[x+sweep*k,.345,-.089*k],
    [x+sweep*.5,.374,-.005],[x,.356,.095*k],[x*.79,.295,.155*k],[x*.63,.217,.167]];
   for(const p of curve)p[1]-=(p[1]-.226)*(1-k);
   h.line(j%2?lock:hair,curve,style===23?.01:.006)
  }
  if(style===29)for(const s of [-1,1])h.arc(hair,[s*.134,.238,-.089],[s*.172,.203,-.117],[s*.128,.152,-.086],.008);
 }else if(style===18){
  h.ball(hair,0,.326,-.061,.169,.087,.135,.25,.14,-.053,close?20:12);
  for(let j=-3;j<=3;j++){
   const x=j*.036,k=j/3;
   h.ball(j%2?lock:hair,x,.361-.029*k*k,-.066,.051,.077,.136,.22,.21,-.07,close?15:9);
   h.arc(light,[x+.022,.286,-.178],[x-.019,.428-.034*k*k,-.228],[x-.023,.418-.034*k*k,-.068],.0037);
  }
 }else if(style===19){
  for(let j=0;j<36;j++){
   const row=j<20?0:j<32?1:2,n=[20,12,4][row],radius=[.133,.091,.035][row],angle=tau*j/n;
   const x=radius*cos(angle),z=radius*sin(angle),y=[.284,.343,.369][row]+.013*sin(4.77*j);
   h.ball(j%3?hair:lock,x,y,z,.043,.048,.044,0,.26,j*.32,close?10:7);
   h.arc(j%2?lock:deep,[x-.018,y+.029,z-.018],[x+.012,y+.063,z-.023],[x+.019,y+.026,z-.024],.006,6);
  }
 }else if(style===21){
  const cloth=palette.capColor,trim=tint(cloth,.7);
  h.cut(cloth,[[.206,.244,.251],[.221,.25,.255],[.275,.191,.204],[.378,.162,.169],[.39,.148,.16]],24,.94);
  h.cut(trim,[[.269,.204,.216],[.278,.2,.211],[.293,.195,.205]],24,.94);
  for(const [y,w,d] of [[.226,.248,.254],[.24,.234,.241]]){
   h.line(trim,Array.from({length:33},(_,i)=>[w*cos(tau*i/32),y,d*sin(tau*i/32)]),.0024,5);
  }
 }else if(style===22){
  const silk=palette.capColor;
  h.cut(silk,[[.223,.181,.191],[.265,.184,.191],[.304,.201,.198],[.34,.259,.25],[.389,.238,.228],[.409,.154,.141]],8,.92);
  h.cut(tint(silk,1.75),[[.225,.185,.194],[.238,.19,.196]],16);
  h.ball(gold,0,.412,0,.022,.01,.021);
  h.line(gold,[[0,.416,0],[-.159,.407,-.058],[-.241,.376,-.079],[-.255,.347,-.083],[-.254,.24,-.081]],.0048);
  h.ball(gold,-.254,.242,-.081,.014,.016,.014);
  h.cut(gold,[[.158,.021,.023,-.08,-.258],[.194,.015,.014,-.081,-.256],[.231,.007,.007,-.081,-.254]],12);
 }else if(style===24){
  for(let j=0;j<13;j++){
   const a=j*tau/13;
   h.ball(j%3===0?lock:hair,.134*cos(a),.273+.017*cos(a*3),.137*sin(a),.056,.075,.066,.27,.34,.41*cos(a),close?13:9)
  }
  h.ball(hair,0,.333,-.012,.169,.085,.156,.08,-.18,.13);
  for(let j=-3;j<=3;j++){
   const x=j*.034;
   h.arc(j%2?lock:hair,[x-.03,.33,-.09],[x-.051,.296,-.216+.004*j*j],[x+.01,.227+.019*sin(j*2),-.158+.004*j*j],.028);
  }
 }else if(style===27){
  h.ball(lock,0,.317,-.027,.144,.058,.125,.18);
  for(const s of [-1,1])h.arc(hair,[s*.014,.243,-.151],[s*.117,.324,-.124],[s*.153,.201,-.074],.012);
 }else if(style===28){
  h.ball(hair,.049,.3,-.113,.149,.067,.071,.33,.17,-.43);
  for(let j=0;j<3;j++){
   h.arc(j===1?light:lock,[-.063,.338+.01*j,-.134],[.103,.278+.018*j,-.24],[.16,.183+.021*j,-.108],.007)
  }
  for(const s of [-1,1]){
   const strand=[];
   for(let j=0;j<=20;j++){
    const t=j/20;
    strand.push([s*(.162+.02*sin(11*t)),.242-.465*t,-.11+.028*sin(9*t+.45)-.025*t]);
   }
   h.line(hair,strand,.026)
  }
 }else if([16,8,5,20,26].includes(style)){
  for(const s of [-1,1]){
   h.ball(s===1?lock:hair,.077*s,.301,-.113,.104,.049,.056,-.24,-.29*s,-.59*s);
   h.arc(lock,[s*.029,.327,-.149],[s*.134,.297,-.181],[s*.138,.195,-.126],.011);
  }
 }
 // Follow the contour of the fringe with a few fine ridges, avoiding
 // disconnected hairs and highlights that would poke through a helmet.
 if(!bike&&style===0){
  for(let j=0;j<4;j++)h.arc(j===1?light:deep,[.122,.343+j*.008,-.152],[.017,.274+j*.016,-.237],[-.101,.256+j*.012,-.164],.0026);
 }else if(!bike&&style===1){
  for(let j=0;j<3;j++)h.arc(j===1?light:deep,[.108,.274+j*.016,-.143],[.044,.32+j*.013,-.216],[-.126,.254+j*.009,-.149],.0024);
 }else if(!bike&&style===3){
  for(const s of [-1,1])h.arc(light,[s*.155,.246,-.106],[s*.206,.117,-.143],[s*.166,-.109,-.092],.0031);
 }
 // Bind a low ponytail below the cap or helmet, leaving space for the backpack.
 let tail;
 if(style===29){
  h.ball(hair,0,.092,.198,.092,.083,.095,.11,.37,-.23,close?20:12);
  for(let j=-2;j<=2;j++)h.arc(j%2?lock:hair,[-.074,.091+.015*j,.225],[-.057,.12+.043*j,.352],[.082,.075+.013*j,.221],.01);
 }else if(style===11||style===15||style===17||(woman&&style===4)||(bike&&(style===3||style===1))){
  tail=bone(head,0,.176,.13);
  const tuft=at(tail);
  tuft.ball(hair,0,-.012,.045,.066,.057,.075);
  tuft.ring(coat,0,-.048,.089,.048,.01,.5*PI);
  if(style===17){
   tuft.cut(hair,[[-.16,.021,.026,.135],[-.12,.049,.047,.146],[-.07,.042,.033,.105],[-.041,.036,.037,.086]],12);
   tuft.arc(light,[-.014,-.06,.123],[0,-.082,.181],[.019,-.143,.159],.004);
  }else if(style===11){
   for(let j=-2;j<=2;j++){
    const braid=[];
    for(let k=0;k<=10;k++)braid.push([.018*j+.009*sin(k*1.7+j),-.041-k*.022,.085+.1*sin(k*.195)+.014*cos(j)]);
    tuft.line(j%2?hair:lock,braid,.016);
    tuft.ball(gold,...braid.at(-1),.017,.01,.017);
   }
  }else{
   tuft.cut(hair,[[-.267,.016,.018,.209,.064],[-.224,.053,.055,.174,.057],[-.15,.069,.074,.157,.031],[-.094,.065,.072,.124,.018],[-.041,.045,.045,.082]],close?16:10);
   tuft.line(lock,[[.028,-.059,.124],[.05,-.107,.179],[.055,-.151,.22],[.075,-.217,.223],[.072,-.25,.214]],.008);
  }
 }
 const offset=palette.variant*1.89;
 let last=0,jawOpen=0,attend=0;
 const pulse=(x,half)=>abs(x)<half?.5+.5*cos(PI*x/half):0;
 return (t,person,speed=0)=>{
  const dt=Math.min(.11,max(0,t-last));last=t;
  const talking=!!person?.talking;
  const chat=!!person?.conversation||talking;
  const ph=t+offset;
  const measured=talking&&Number.isFinite(person?.viseme);
  // The measured speech envelope can be omitted, e.g. on a muted device.
  const syllable=.48+.31*sin(24.1*ph+.61*sin(9.6*ph))+.19*sin(37.3*ph);
  const target=talking?(measured?person.viseme:syllable*(1-pulse((ph%2.03)-.81,.16))):0;
  jawOpen+=(Math.min(1,max(0,target))-jawOpen)*(1-Math.exp(-dt*(target>jawOpen?31:20)));
  attend+=((chat?1:0)-attend)*(1-Math.exp(-dt*10));
  const open=jawOpen,rounding=open*(.5+.5*sin(ph*11.2+.31*cos(ph*6.9)));
  jaw.rotation.x=-.106*open;
  mouth.scale.x=(broad?1.25:subtle?.82:1)*(1-.31*rounding+.045*sin(ph*8)*open);
  inside.scale.y=(broad?.62:.016)*(1-open)+open;
  lowerLip.scale.y=(broad?1.6:subtle?.83:1)+1.94*open;
  lowerLip.position.y=-.004*open;
  mouth.rotation.z=.033*sin(ph*1.47)+.042*open*sin(ph*6.8);
  // Three unequal intervals and an occasional half blink. The pupil shift
  // is constrained inside the sclera even during fast double blinks.
  const phase=(ph+.23)%11.73;
  const blink=person?.eyesClosed?1:max(pulse(phase-2.87,.113),pulse(phase-6.11,.089),pulse(phase-10.63,.119),.63*pulse(phase-10.895,.072));
  const glance=pulse((ph%5.81)-3.21,talking?.69:.36);
  const gaze=person?.gaze||0,side=Math.sign(gaze)||1;
  lids.scale.y=eyeHeight*(1-.936*blink)*(1-.093*attend*glance);
  pupils.position.x=-.0043*side*attend+.0039*side*glance+.0008*Math.tanh(9*sin(ph*3.35));
  pupils.position.y=-.0047*glance+.001*cos(ph*1.09)-.0004*attend;
  for(let j=0;j<2;j++){
   const brow=brows[j],lift=attend*pulse(((ph-j*.075)%3.09)-.94,.45);
   brow.position.y=.201+.001*sin(2*t+offset)+.006*lift+.002*open;
   brow.rotation.z=(j?1:-1)*(.015+.036*lift-.022*glance);
  }
  if(tail){
   const moving=Math.min(1,Math.abs(speed)/3);
   tail.rotation.x=-.06-.045*sin(t*2.7+offset)-moving*(.17+.115*sin(t*8+offset));
   tail.rotation.z=.112*sin(t*2.3+offset)+.19*moving*sin(t*4.8+offset);
  }
 };
}

function upper(torso,at,wear,palette,cart,close){
 const {coat,skin,pants,woman}=palette;
 const t=at(torso);
 const rib=tint(coat,.42),trim=contrast(coat),soft=mix(coat,cream,.28);
 t.cut(pants,[[-.075,.147,.097],[.009,.166,.114],[.092,.149,.107]],close?16:10,.66);
 if(palette.practice)t.cut(skin,[[.452,.068,.063],[.507,.054,.052],[.547,.049,.048],[.57,.048,.047,-.003]],14,1);
 else t.cut(skin,[[.452,.078,.073],[.519,woman?.052:.066,.061],[.56,woman?.05:.063,.059,-.006],[.596,.064,.069,-.012],[.635,.071,.066,-.01]],14,1);
 for(const id of palette.bags){
  wear(packLayer(id));bagModel(t,id,close,tint);
 }
 wear('base');
 const collar=(c,r=.086)=>t.cut(c,[[.481,r*1.07,r],[.5,r*1.13,r*1.04],[.518,r*.88,r*.8]]);
 // Each pattern uses its own shoulder seams and waist taper, with the same
 // center line so garment fasteners still meet correctly in every season.
 const widths=woman?[.16,.173,.139,.15,.172,.162,.117]:[.154,.17,.163,.18,.204,.196,.138];
 const shell=(c,hem,bulk=0)=>t.cut(c,[[hem,widths[0]+bulk,.114+bulk],[hem+.036,widths[1]+bulk,.124+bulk],[.219,widths[2]+bulk,.117+bulk],[.319,widths[3]+bulk,.121+bulk],[.414,widths[4]+bulk,.13+bulk],[.462,widths[5]+bulk,.112+bulk],[.485,widths[6],.093],[.511,.064,.063]],close?18:12);
 const zip=(c,low,offset=0)=>{
  t.line(c,[[0,low,-.127-offset],[0,.216,-.12-offset],[0,.321,-.125-offset],[0,.414,-.135-offset],[0,.464,-.117-offset],[0,.494,-.089-offset]],.005);
  t.box(gold,0,.44,-.134-offset,.013,.034,.011,.33);
 };
 const cuffs=(c,low)=>t.cut(c,[[low,.16,.116],[low+.033,.173,.125]],12);
 const patch=(c,y,r,z)=>{for(const s of [-1,1])t.pipe(c,[s*r,y+1.01*r,z+.005],[0,y-1.08*r,z-.002],r*.235)};
 if(palette.tops.has('fall')){
 wear('fall');
 shell(coat,.037);
 cuffs(rib,.028);collar(rib);
 t.cut(cream,[[.042,.167,.122],[.049,.17,.123]]);
 zip(rib,.052);
 if(close)for(let i=0;i<5;i++)t.ball(gold,0,.108+i*.061,-.132,.008,.008,.005,0,0,0,7);
 for(const s of [-1,1])t.pipe(rib,[s*.071,.13,-.116],[s*.129,.195,-.081],.009);
 t.ball(rib,-.068,.387,-.122,.037,.042,.01,0,.224);
 for(const s of [-1,1])t.pipe(cream,[-.068+s*.019,.405,-.132-s*.004],[-.068,.366,-.133],.005);
 }
 if(palette.tops.has('spring')){
 wear('spring');
 shell(coat,.035);cuffs(rib,.024);
 t.cut(soft,[[.38,.105,.049,.118],[.447,.157,.068,.104],[.506,.128,.073,.094],[.536,.084,.043,.088]]);
 collar(soft,.102);
 t.cut(tint(coat,.84),[[.078,.101,.029,-.098],[.153,.111,.033,-.097],[.226,.068,.031,-.097]],12,.6);
 for(const s of [-1,1]){
  t.pipe(cream,[s*.034,.499,-.101],[s*.039,.42,-.137],.0054);
  t.pipe(cream,[s*.039,.42,-.137],[s*.045,.337-s*.017,-.137],.0054);
  t.ball(gold,s*.045,.337-s*.017,-.137,.007,.012,.007,0,0,0,6);
 }
 }
 if(palette.tops.has('summer')){
 wear('summer');
 shell(coat,.023,-.004);collar(cream,.078);
 t.cut(soft,[[.044,.172,.123],[.063,.172,.125]],close?18:12,.76);
 patch(cream,.335,.046,-.119);
 }
 wear('rain');
 shell(coat,.001,.008);zip(cream,.054,.008);collar(cream,.105);
 t.cut(coat,[[.29,.091,.048,.121],[.395,.139,.054,.113],[.473,.178,.068,.101],[.544,.121,.05,.081],[.571,.103,.042,.071]]);
 for(const s of [-1,1]){
  t.box(rib,s*.082,.14,-.116,.095,.081,.012,0,-s*.35);
  t.box(cream,s*.082,.182,-.117,.101,.012,.014,0,-s*.35);
 }
 if(palette.cyclist){
  // Waterproof shell draped over the backpack. The folded hood below the
  // bicycle helmet leaves the field of view and helmet straps unobstructed.
  const shell=0xffbf32,trim=0xb56a16;
  const depth=palette.bags.size?.288:.153;
  t.cut(shell,[[-.025,.173,.15,.012],[.025,.212,depth*.81,depth*.38],[.12,.218,depth*.86,depth*.35],
   [.295,.241,depth*.83,depth*.37],[.418,.24,depth*.78,depth*.32],[.471,.205,.15,.034],[.51,.141,.104,.009]],18,.82);
  t.cut(trim,[[.356,.092,.055,depth*.88],[.458,.186,.104,depth*.69],[.534,.158,.082,.086]]);
  t.cut(shell,[[.32,.051,.05,depth*1.045],[.385,.135,.077,depth*.95],[.472,.169,.09,depth*.79],[.541,.141,.107,.083],[.58,.122,.086,.07]]);
  for(const y of [.076,.243]){
   t.cut(cream,[[y,.24,depth*.89,depth*.37],[y+.028,.24,depth*.89,depth*.37]],18,.82)
  }
  t.pipe(navy,[0,.024,-.154],[0,.46,-.142],.006);
  for(const s of [-1,1])t.pipe(cream,[.057*s,.41,depth*1.216],[0,.304,depth*1.258],.011)
 }
 if(palette.tops.has('winter')){
 wear('winter');
 const parka=tint(coat,.75);
 shell(parka,.01,.01);
 for(const [y,w,d] of [[.063,.18,.137],[.158,.174,.132],[.25,.17,.13],[.342,.183,.14]]){
  const width=w+(woman?-.012:.007)*sin(7*y);
  t.cut(parka,[[y-.034,width-.014,d-.004],[y-.005,width+.007,d+.006],[y+.025,width+.005,d+.005],[y+.043,width-.01,d-.005]],close?16:10);
 }
 zip(navy,.055,.027);
 t.cut(trim,[[.452,.112,.109,-.013],[.47,.147,.136,-.013],[.521,.156,.129,-.013],[.562,.117,.096]]);
 t.cut(tint(trim,.76),[[.469,.127,.123,-.018],[.489,.143,.139,-.018],[.502,.151,.136,-.018]]);
 t.box(trim,-.075,.374,-.151,.085,.221,.028,.08,0,-.18);
 for(const y of [.291,.312])t.box(cream,-.088,y,-.171,.087,.009,.005,0,0,-.18);
 }
 // Tailored layers use the same armature as the campus uniform. Build just
 // the patterns selected in this profile, even for a four-season preview.
 for(const kind of palette.tops){
  const basic=['fall','winter','summer','spring','rain'].includes(kind);
  if(basic)continue;
  wear(kind);
  if(kind==='practiceChest'){
   shell(skin,.041,-.004);
   t.cut(coat,[[.026,.171,.121],[.051,.174,.127],[.073,.168,.122],[.086,.165,.119]]);
   continue;
  }
  const bulk={tank:-.006,vandyhood:.006,cabana:.004,batik:.004,vest:.003,polo:-.003,striped:-.003,bomber:.012,jersey:.002,trench:.011,blazer:.006,
   denim:.004,fleece:.013,gown:.01,shirt:.004,sweater:.008,cardigan:.005}[kind]??0;
  const hem={vandyhood:.03,cabana:.01,batik:.01,blouse:.045,bomber:.084,shirt:.008,denim:.068,blazer:-.046,trench:-.02,gown:-.021}[kind]??.02;
  const dark=tint(coat,.64),stitch=mix(coat,white,.52),base=kind==='bomber'?dark:coat;
  shell(base,hem,bulk);
  // Keep the hem above trouser seams, including wide cuts and cargo pockets.
  if(hem<.03){
   const longCoat=kind==='gown'||kind==='trench';
   const y=longCoat ? .025 : hem;
   t.cut(kind==='cardigan'?rib:base,[[y,.19,.125],[y+.026,.183,.128],[y+.05,.166+bulk,.117+bulk]],close?18:12,.66)
  }
  // Front seams follow chest curvature up to the neckline.
  const front=(height,x=0)=>{
   const sizes=[[hem,.114],[hem+.036,.124],[.219,.117],[.319,.121],[.414,.13],[.462,.112],[.485,.093],[.511,.063]];
   const i=Math.min(6,sizes.filter(([y])=>y<=height).length-1),k=max(0,i);
   const [a,r]=sizes[k],[b,taper]=sizes[k+1],t=Math.min(1,max(0,(height-a)/(b-a)));
   const depth=r+(taper-r)*t+bulk;
   const width=widths[k]+bulk+((widths[k+1]??.064)-widths[k])*t;
   return -depth*pow(max(0,1-pow(abs(x)/width,2/.82)),.41)-.004;
  };
  const seam=(color,pts,r=.004)=>t.line(color,pts.map(([x,y])=>[x,y,front(y,x)]),r,5);
  const stud=(x,y,c=gold,r=.009)=>t.ball(c,x,y,front(y,x)-.005,r,r,.004,0,0,0,8);
  const band=(y,h,c)=>{
   const r0=widths[2]+bulk,r1=widths[3]+bulk;
   const edge=v=>[v,(v<.219?r0+(.173+bulk-r0)*(.219-v)/(.183-hem):
    v<.319?r0+(r1-r0)*(v-.219)/.1:r1+(widths[4]+bulk-r1)*(v-.319)/.095)+.003,-front(v)-.001];
   t.cut(c,[edge(y),edge(y+h)],close?18:12)
  };
  const facing=(c,start,w=.084)=>{
   t.cut(c,[[start,.002,.004,front(start)-.002],[.414,w*.75,.007,front(.414)+.001],
    [.463,w,.009,front(.463)+.001],[.49,.061,.009,front(.49)+.001]],12,.72);
  };
  const lapels=(col,long=false)=>{
   for(const s of [-1,1]){
    const pts=long?[[.238,.004,.005,.005],[.399,.031,.078,.016],[.423,.043,.063,.014],[.444,.044,.078,.016],[.49,.019,.073,.003]]:
     [[.392,.003,.071,.01],[.453,.044,.066,.007],[.487,.034,.059,.003],[.504,.018,.048,.002]];
    t.cut(col,pts.map(([y,w,x,d])=>[y,w,.009,front(y,x)-d,s*x]),10,.74);
   }
  };
  const pocket=(s,y,c)=>{
   const x=.078*s;
   t.box(c,x,y,front(y,x),.087,.071,.01,0,-s*.35);
   t.box(stitch,x,y+.034,front(y+.034,x)-.006,.09,.009,.014,0,-s*.35);
  };
  const collegiate=dye(w=>['#e8a328','#f2ebd9','#cdd1d6','#fffdf6','#9bcdf0','#ef87a8'].includes(w.color)?navy:cream);
  // Print in viewer coordinates. The back of a jersey must still read 23.
  const print=(text,y,sx,sy,c,side=-1,arch=0)=>{
   for(const [x,row,w,h] of campusPrint(text,arch)){
    const map=(i,j)=>[i*sx*side,y-j*sy,-side*(front(y-j*sy,i*sx)-.002)];
    t.applique(c,[map(x,row),map(x+w,row),map(x+w,row+h),map(x,row+h)],side);
   }
  };
  const letterV=(y,r,side=-1)=>{
   for(const s of [-1,1]){
    // Double stitched outline and small flared terminals, in school colors.
    const points=[[s*r,y+r],[s*r*.58,y+.13*r],[0,y-r]];
    for(const [c,thick,offset] of [[collegiate,.307,.002],[gold,.206,.009]]){
     const map=([x,y])=>[x,y,-side*(front(y,x)-offset)];
     t.line(c,points.map(map),r*thick,6);
     t.line(c,[[s*r*.68,y+r],[s*r*1.3,y+r]].map(map),r*thick*.64,6);
    }
   }
  };
  switch(kind){
   case 'tank':
   case 'vandyjersey':{
    const jersey=kind==='vandyjersey',edge=jersey?gold:stitch;
    facing(skin,jersey?.401:.364,.076);
    for(const s of [-1,1]){
     seam(edge,[[s*.069,.493],[s*.074,.463],[s*.059,.417],[s*(jersey?.021:.039),jersey?.398:.376],[0,jersey?.39:.365]],.008);
     // Narrow ribbed armholes and contrasting side insets.
     const seamX=widths[5]+bulk-.032;
     const path=[[s*(widths[6]-.023),.485],[s*seamX,.453],[s*(widths[4]+bulk-.023),.414],[s*(widths[3]+bulk-.018),.319],[s*(widths[2]+bulk-.013),.219]];
     for(const side of [-1,1])t.line(edge,path.map(([x,y])=>[x,y,-side*front(y,x)]),.006,5);
     if(jersey)t.line(gold,[[s*(widths[3]-.008),.319,0],[s*(widths[2]-.004),.219,0],[s*.174,.069,0]],.013);
    }
    band(.065,.01,edge);
    if(jersey){
     band(.085,.017,collegiate);
     print('VANDERBILT',.37,.005,.0058,collegiate,-1,2);
     for(const side of [-1,1])print('23',.297,.019,.028,gold,side);
     print('VANDERBILT',.389,.005,.006,collegiate,1);
    }else{
     const edge=mix(coat,white,.23);
     for(const y of [.112,.138,.164])band(y,.012,edge);
    }
    break;
   }
   case 'vandytee':
    collar(rib,.079);
    letterV(.325,.062);
    print('VANDERBILT',.219,.0059,.007,collegiate);
    print('VANDERBILT',.421,.0051,.0065,collegiate,1,2.2);
    band(.069,.008,gold);
    break;
   case 'vandyhood':{
    cuffs(rib,.023);collar(soft,.098);
    t.cut(dark,[[.329,.071,.043,.128],[.381,.128,.069,.115],[.469,.156,.082,.094],[.53,.103,.06,.081]],16);
    t.cut(coat,[[.336,.067,.043,.132],[.397,.134,.074,.116],[.462,.159,.088,.094],[.525,.112,.068,.082]],16);
    t.cut(dark,[[.084,.114,.034,-.105],[.129,.108,.034,-.105],[.189,.074,.028,-.108]],12,.66);
    for(const s of [-1,1]){
     t.line(stitch,[[s*.108,.113,-.122],[s*.09,.151,-.13],[s*.072,.184,-.125]],.0045,5);
     t.line(cream,[[s*.049,.493,-.096],[s*.067,.455,-.129],[s*.076,.42,-.14]],.0038,5);
     t.ball(gold,s*.076,.42,-.14,.006,.012,.006,0,0,0,6);
    }
    print('VANDERBILT',.402,.0056,.008,collegiate,-1,3.6);
    letterV(.274,.04);
    letterV(.227,.052,1);
    band(.069,.009,gold);break;
   }
   case 'cabana':
   case 'batik':{
    const woven=kind==='batik',trim=woven?0x4c2824:stitch;
    const pale=dye(w=>['#fffdf6','#f2ebd9','#cdd1d6'].includes(w.color)?0xe9a42a:white);
    // Wrap the full shirt, including the back. Surface strips follow the
    // same super-ellipse as the fabric and avoid a separate texture load.
    const rows=[[.036,.188,.132],[.065,.174,.13],[.219,widths[2]+bulk,.117+bulk],[.319,widths[3]+bulk,.121+bulk],[.414,widths[4]+bulk,.13+bulk],[.462,widths[5]+bulk,.112+bulk],[.484,widths[6],.093]];
    const coord=(k,a)=>{
     const [y,w,d]=rows[k],u=cos(a),v=sin(a);
     return [(w+.004)*Math.sign(u)*pow(abs(u),.82),y,(d+.004)*Math.sign(v)*pow(abs(v),.82)];
    };
    const count=woven?30:18;
    for(let i=0;i<count;i++)for(let k=1;k<rows.length;k++){
     const a=i*tau/count,b=woven?.022:.151;
     const l=a+(woven?.095*sin(k*1.4+i*.3):0),u=a+(woven?.095*sin((k+1)*1.4+i*.3):0);
     const quad=[coord(k-1,l-b/2),coord(k-1,l+b/2),coord(k,u+b/2),coord(k,u-b/2)];
     t.applique(woven?cream:pale,quad,V(cos(a),0,sin(a)));
    }
    if(woven){
     // Border of stylized batik leaves, dotted eyes and a diagonal vine.
     const stem=[[.105,.446],[.052,.4],[.062,.344],[.026,.28],[-.048,.244],[-.073,.164],[-.11,.088]];
     for(const side of [-1,1]){
      const trace=(c,pts,r,offset)=>t.line(c,pts.map(([x,y])=>[x,y,-side*(front(y,x)-offset)]),r,5);
      trace(trim,stem,.012,.002);trace(0xd18a4c,stem,.005,.013);
      for(let j=1;j<stem.length-1;j++){
       const [x,y]=stem[j],dir=j%2?-1:1;
       const leaf=[[x,y],[x+.032*dir,y+.031],[x+.075*dir,y+.035],[x+.048*dir,y-.001],[x+.028*dir,y-.01],[x,y]];
       trace(trim,leaf,.007,.006);trace(0xf1b66e,leaf,.0027,.012);
       trace(cream,[[x,y],[x+.031*dir,y+.009],[x+.049*dir,y+.02]],.003,.014);
      }
     }
     band(.081,.014,trim);
    }else{
     seam(pale,[[-.108,.366],[-.043,.366],[-.043,.294],[-.074,.28],[-.108,.294],[-.108,.366]],.003);
     stud(-.071,.352,navy,.006);
    }
    facing(woven?trim:skin,.402,.044);
    lapels(woven?dark:stitch);
    collar(trim,.076);
    for(let i=0;i<5;i++)stud(0,.092+.072*i,woven?trim:cream,.006);
    break;
   }
   case 'blouse':{
    const lace=mix(coat,white,.55);
    facing(skin,.382,.074);
    seam(lace,[[-.068,.497],[-.085,.448],[-.076,.413],[-.054,.39],[0,.379],[.054,.39],[.076,.413],[.085,.448],[.068,.497]],.011);
    for(const s of [-1,1])seam(gold,[[s*.064,.486],[s*.034,.4],[0,.342]],.0026);
    stud(0,.338,gold,.012);
    for(const x of [-.091,-.045,0,.045,.091])for(const y of [.129,.194,.26]){
     const h=y+(abs(x)===.045?.017:0);
     seam(lace,[[x,h+.023],[x+.014,h],[x,h-.023],[x-.014,h],[x,h+.023]],.0023);
    }
    band(.061,.02,lace);break;
   }
   case 'vest':
    if(palette.responder){
     collar(navy,.078);zip(charcoal,.09,.013);
     band(.20,.027,0xd0d4bf);band(.23,.009,0xd3af55);
     for(const s of [-1,1])seam(0xcbd2bc,[[s*.11,.455],[s*.11,.342]],.023);
     pocket(-1,.29,navy);break;
    }
    facing(white,.306);
    lapels(white);
    for(const s of [-1,1]){
     seam(dark,[[s*.074,.477],[s*.06,.412],[0,.296]],.012);
     seam(cream,[[s*.081,.475],[s*.071,.409],[0,.279]],.004);
    }
    for(const x of [-.082,0,.082])for(const y of [.142,.217])seam(stitch,[[x,y+.038],[x+.034,y],[x,y-.038],[x-.034,y],[x,y+.038]],.003);
    band(.063,.027,rib);band(.095,.006,cream);break;
   case 'polo':
    collar(dark,.078);facing(dark,.365,.047);lapels(coat);
    for(let i=0;i<3;i++)stud(0,.372+i*.036,cream,.0058);
    band(.073,.012,dark);break;
   case 'cardigan':
    facing(white,.312);cuffs(rib,.01);
    for(const s of [-1,1]){
     seam(soft,[[s*.069,.495],[s*.075,.448],[0,.312]],.012);
     pocket(s,.122,coat);
    }
    seam(dark,[[0,.311],[0,.218],[0,.048]],.013);
    for(let i=0;i<4;i++)stud(0,.069+i*.078,cream,.012);
    break;
   case 'bomber':
    t.cut(soft,[[.015,.19,.126],[.028,.181,.126],[.092,.165,.121]],14,.66);
    t.cut(rib,[[.069,.164,.127],[.123,.184,.139]]);
    collar(rib,.095);zip(charcoal,.092,.015);
    for(const s of [-1,1])seam(rib,[[s*.074,.149],[s*.132,.235]],.01);
    break;
   case 'striped':
    collar(rib,.074);
    for(let i=0;i<9;i++)band(.077+i*.038,.0095,navy);
    break;
   case 'shirt':
    // An open overshirt with a contrasting insert and a small leaf print.
    t.cut(0x83243e,[[hem,.054,.01,-.126],[.06,.056,.014,-.123],[.219,.058,.014,-.118],[.414,.068,.012,-.131],[.48,.072,.011,-.097]],12,.65);
    lapels(stitch);
    for(const s of [-1,1]){
     seam(base,[[s*.066,.454],[s*.058,.415],[s*.05,.225],[s*.051,.04]],.008);
     const leaf=0x90293d;
     for(const y of [.103,.174,.31,.381]){
      const x=s*(y<.2?.112:.099);
      t.ball(leaf,x,y,front(y,x)-.004,.012,.032,.006,0,-s*.3,-s*.62,8);
      t.ball(leaf,x-s*.019,y-.017,front(y-.017,x-s*.019)-.004,.01,.021,.006,0,-s*.25,s*.71,8);
     }
    }
    break;
   case 'trench':
    facing(mix(coat,navy,.49),.255);lapels(soft,true);band(.156,.043,dark);
    t.box(gold,0,.177,-.145,.062,.043,.01);
    t.box(rib,0,.177,-.151,.045,.026,.009);
    for(const s of [-1,1]){
     for(const y of [.078,.258,.329])stud(s*.048,y,charcoal);
     seam(soft,[[s*.068,.048],[s*.131,.128]],.007);
    }
    break;
   case 'sweater':
    t.cut(dark,[[.467,.111,.103],[.503,.105,.1],[.542,.094,.081]]);
    cuffs(dark,.011);
    for(const x of [-.065,0,.065])for(const y of [.14,.24,.34]){
     const shade=mix(coat,cream,.13);
     seam(shade,[[x,y+.048],[x+.027,y],[x,y-.048],[x-.027,y],[x,y+.048]],.004);
    }
    break;
   case 'denim':
    lapels(dark);band(.096,.018,dark);band(.41,.005,stitch);
    for(const s of [-1,1]){
     seam(stitch,[[s*.034,.08],[s*.034,.215],[s*.032,.415]],.0028);
     pocket(s,.344,dark);stud(s*.077,.36);
    }
    for(let i=0;i<5;i++)stud(0,.12+i*.075);
    break;
   case 'jersey':
    collar(white,.085);band(.098,.024,cream);band(.071,.011,cream);
    for(const s of [-1,1])seam(cream,[[s*.075,.474],[s*.046,.429],[0,.395]],.011);
    for(const side of [-1,1])for(const pts of [
     [[-.078,.341],[-.019,.341],[-.019,.265],[-.078,.265],[-.078,.192],[-.019,.192]],
     [[.019,.341],[.078,.341],[.078,.192],[.019,.192]],[[.019,.265],[.078,.265]]
    ]){
     // Reverse the back print so both views read 23.
     const xy=pts.map(([x,y])=>[x*side,y,-side*(front(y,x)-.008)]);
     t.line(cream,xy,.012,5)
    }
    break;
   case 'blazer':
    t.cut(base,[[-.046,.192,.127],[-.01,.187,.13],[.026,.181,.128],[.064,.172,.121]],close?18:12,.66);
    facing(white,.229);
    t.cut(0x8c2742,[[.255,.003,.004,-.146],[.314,.022,.005,-.148],[.414,.011,.006,-.156],[.47,.013,.006,-.131],[.483,.022,.006,-.119]],10);
    lapels(dark,true);stud(0,.2);stud(0,.115);
    for(const s of [-1,1])seam(dark,[[s*.044,.067],[s*.128,.079]],.008);
    t.box(white,.099,.37,front(.37,.099),.059,.018,.012,0,-.3,.07);
    break;
   case 'fleece':
    t.cut(soft,[[.45,.112,.098],[.479,.134,.127],[.544,.112,.105],[.549,.104,.099]]);
    zip(rib,.267,.018);band(.261,.023,rib);
    pocket(-1,.331,dark);stud(-.076,.346);
    for(const s of [-1,1])seam(rib,[[s*.066,.087],[s*.129,.182]],.011);
    break;
   case 'gown':
    facing(navy,.195);
    for(const s of [-1,1]){
     for(const j of [1,2,3])seam(dark,[[s*j*.037,.039],[s*j*.031,.219],[s*j*.032,.388]],.005);
     t.cut(white,[[.275,.015,.013,-.151,s*.012],[.415,.046,.015,-.146,s*.066],[.49,.047,.015,-.104,s*.088],[.52,.026,.02,-.079,s*.075]],12);
     t.line(gold,[[0,.265,-.167],[s*.114,.417,-.149],[s*.133,.481,-.112]],.006);
    }
    break;
  }
 }
 wear('base');
}
function contrast(c){return dye(w=>c.paint(w)===mix(0xe8a328,0x414048,.135)?0x324858:0xca914a)}
function limbs(hips,torso,at,wear,palette,close){
 const {pants,coat,skin,woman}=palette;
 return [-1,1].map(s=>{
  const thigh=bone(hips,s*.097,0,0),calf=bone(thigh,0,-.425,0),shoe=bone(calf,0,-.412,0);
  const shoulder=bone(torso,s*(woman?.182:.21),.437,0),arm=bone(shoulder,0,-.291,0);
  const wrist=bone(arm,0,-.238,0),palm=at(wrist);
  const upper=at(shoulder),lower=at(arm),top=at(thigh),bottom=at(calf),foot=at(shoe);
  const n=close?14:8;
  for(const id of palette.shoes){
   wear(shoeLayer(id));foot.onShoeLast(s,()=>shoeModel(foot,bottom,s,id,skin,close));
  }
  wear('bare');
  const handColor=palette.responder?dye(w=>w.top==='vest'?0x689eaf:skin):skin;
  palm.ball(handColor,0,-.041,-.006,.036,.056,.044,0,0,0,n);
  palm.ball(handColor,-.024*s,-.043,-.039,.017,.033,.019,.47,0,-s*.27,close?10:6);
  const grip=palette.responder?bone(wrist,0,-.065,-.006):null;
  const fingertips=grip?bone(grip,0,-.027,0):null;
  if(grip){
   const knuckle=at(grip),tips=at(fingertips);
   for(let k=0;k<4;k++){
    const z=(k-1.5)*.019;
    knuckle.ball(handColor,0,-.014,z,.012,.022,.0105,0,0,0,close?8:5);
    tips.ball(handColor,0,-.013+.002*(k-1)**2,z,.010,.019,.009,0,0,0,close?8:5);
   }
  }else{
   for(let k=0;k<4;k++)palm.ball(skin,-.006*s,-.085+.005*(k-1)**2,(k-1.88)*.019,.019,.037,.011,.03,0,-s*.21,close?8:5);
  }
  if(palette.bottoms.has('pants')){
  wear('pants');
  bottom.ball(pants,0,0,0,.062,.059,.07,0,0,0,n);
  top.cut(pants,[[-.44,.061,.071],[-.332,.069,.073],[-.14,.079,.095],[.021,.078,.092]],n);
  bottom.cut(pants,[[-.369,.049,.056],[-.327,.052,.062],[-.184,.064,.073,.012],[-.037,.061,.072],[.019,.056,.066]],n);
  bottom.cut(tint(pants,1.25),[[-.366,.055,.061],[-.339,.056,.064]],n);
  }
  for(const kind of palette.bottoms){
   if(!['wide','cargo','joggers'].includes(kind))continue;
   wear(kind);
   const jog=kind==='joggers',wide=kind==='wide',ankle=wide?.087:jog?.052:.072;
   const width=wide?.089:jog?.07:.079,dark=tint(pants,.67),light=mix(pants,cream,.42);
   top.cut(pants,[[-.443,width,width+.009],[-.295,width+.003,.091],[-.146,.088,.104],[.016,.084,.098]],n,.73);
   bottom.ball(pants,0,0,0,width,.062,width+.008,0,0,0,n);
   bottom.cut(pants,[[-.37,ankle,ankle+.012],[-.321,ankle+.004,ankle+.014],[-.155,width+.001,width+.006,.008],[.016,width,width+.008]],n,.76);
   if(jog){
    bottom.cut(dark,[[-.39,.047,.054],[-.326,.056,.065]],n);
    for(const z of [-.009,.009]){
     top.line(light,[[s*.084,-.031,z],[s*.089,-.146,z],[s*.074,-.295,z],[s*.071,-.436,z]],.004,5);
     bottom.line(light,[[s*.071,.009,z],[s*.072,-.155,z],[s*.057,-.326,z]],.004,5);
    }
   }else if(wide){
    bottom.cut(dark,[[-.385,.088,.099],[-.365,.09,.104]],n,.76);
    top.line(light,[[s*.086,-.005,0],[s*.093,-.25,0],[s*.089,-.435,0]],.003,5);
   }else{
    bottom.cut(dark,[[-.373,.073,.083],[-.35,.076,.089]],n);
    // Pocket flaps are completely covered by the longer coats.
    wear('cargoPockets');
    top.box(dark,s*.087,-.237,0,.035,.13,.142);
    top.box(pants,s*.106,-.257,0,.014,.106,.129);
    top.box(pants,s*.106,-.19,0,.023,.047,.148,.025);
    top.box(cream,s*.12,-.195,0,.006,.016,.025);
   }
  }
  if(['shorts','skirt','skort','boardshorts'].some(k=>palette.bottoms.has(k))){
  wear('shorts');
  const legs=dye(w=>(w.bottom==='skirt'||w.bottom==='skort')&&w.winter?0x303148:skin);
  top.cut(legs,[[-.44,.058,.061],[-.327,.066,.072],[-.216,.071,.086]],n);
  const shorts=pants;
  top.cut(shorts,[[-.317,.088,.096],[-.298,.089,.097],[-.092,.088,.102],[.028,.08,.094]],n);
  top.cut(tint(shorts,1.18),[[-.315,.09,.098],[-.285,.091,.1]],n);
  bottom.ball(legs,0,0,0,.058,.057,.063,0,0,0,n);
  bottom.cut(legs,[[-.364,.041,.042],[-.287,.044,.05],[-.155,.059,.06,.011],[-.06,.056,.06],[.025,.056,.058]],n,1);
  }
  if(palette.bottoms.has('boardshorts')){
   wear('boardshorts');
   const light=mix(pants,cream,.56),dark=tint(pants,.53);
   top.cut(pants,[[-.39,.091,.104],[-.345,.093,.106],[-.19,.095,.112],[-.008,.092,.108]],n,.74);
   top.cut(dark,[[-.39,.092,.106],[-.358,.096,.108]],n,.74);
   top.cut(light,[[-.353,.096,.11],[-.34,.096,.111]],n,.74);
   top.line(light,[[s*.092,-.009,0],[s*.095,-.19,0],[s*.096,-.38,0]],.007);
   for(const y of [-.285,-.255])top.line(light,[[-.073,y-.005,-.087],[-.038,y+.004,-.111],[0,y+.015,-.115],[.038,y+.022,-.111],[.072,y+.028,-.087]],.005,5);
   top.line(cream,[[-s*.054,-.026,-.109],[-s*.066,-.066,-.104],[-s*.043,-.104,-.117]],.004,5);
  }
  const short=['practiceChest','summer','polo','striped','shirt','jersey','tank','vandytee','vandyjersey','blouse','batik','cabana','vest'];
  for(const kind of palette.tops)if(short.includes(kind)){
  wear(kind);
  if(kind==='practiceChest'||kind==='tank'||kind==='vandyjersey'){
   upper.cut(skin,[[-.303,.048,.054],[-.231,.052,.059],[-.171,.057,.064],[-.083,.066,.071],[-.039,.066,.076],[.01,.063,.071],[.034,.051,.062],[.051,.031,.037]],n,1);
   upper.ball(skin,-s*.018,.002,0,.068,.052,.07,0,0,0,n);
  }else{
   upper.cut(skin,[[-.303,.048,.054],[-.157,.054,.066],[-.102,.059,.071]],n,1);
   const sleeve=kind==='vest'?white:coat,puff=kind==='blouse';
   upper.cut(sleeve,[[-.18,.071,.075],[-.121,puff?.087:.074,puff?.094:.083],[-.034,puff?.084:.072,puff?.097:.085],[.027,.067,.074],[.049,.043,.048]],n);
   if(kind==='striped')for(const y of [-.155,-.115,-.075,-.035])upper.cut(navy,[[y,.076,.086],[y+.01,.076,.086]],n);
   else upper.cut(kind==='shirt'?tint(coat,.84):kind==='vandytee'?gold:puff?navy:cream,[[-.174,.074,.077],[-.155,.078,.081]],n);
   if(kind==='jersey'||kind==='vandytee')upper.cut(cream,[[-.142,.077,.084],[-.127,.077,.085]],n);
   if(kind==='cabana'||kind==='batik'){
    const stripe=kind==='batik'?cream:dye(w=>['#fffdf6','#f2ebd9','#cdd1d6'].includes(w.color)?0xe9a42a:white);
    for(let i=0;i<10;i++){
     const a=i*tau/10,x=Math.sign(cos(a))*pow(abs(cos(a)),.82),z=Math.sign(sin(a))*pow(abs(sin(a)),.82);
     upper.line(stripe,[[x*.072,-.154,z*.08],[x*.075,-.121,z*.083],[x*.073,-.034,z*.085],[x*.067,.027,z*.074]],kind==='batik'?.002:.009,5);
    }
   }
  }
  lower.cut(skin,[[-.26,.032,.035],[-.22,.037,.04],[-.073,.054,.061],[.018,.048,.053]],n,1);
  lower.cut(navy,[[-.236,.04,.044],[-.215,.041,.045]],n);
  }
  for(const key of palette.tops){
   if(short.includes(key))continue;
   wear(key);
   const winter=key==='winter',fall=key==='fall',outer=fall?cream:winter?tint(coat,.75):key==='rain'&&palette.cyclist?0xffbf32:coat;
   const b=(winter||key==='bomber'||key==='fleece')?.009:0;
   upper.ball(outer,0,-.284,0,.055+b,.06,.065+b,0,0,0,n);
   upper.cut(outer,[[-.305,.054+b,.063+b],[-.118,.064+b,.078+b],[-.012,.07+b,.084+b],[.037,.058+b,.068+b],[.056,.035,.035]],n);
   lower.cut(outer,[[-.241,.046+b,.047+b],[-.21,.05+b,.051+b],[-.074,.061+b,.066+b],[.024,.054+b,.061+b]],n);
   lower.cut(tint(coat,.5),[[-.243,.044+b,.046+b],[-.216,.052+b,.054+b]],n);
   if(key==='gown'){
    // Wide graduation sleeves open out at the wrist.
    lower.cut(coat,[[-.226,.107,.112],[-.177,.098,.102],[-.052,.067,.079],[.017,.062,.07]],n);
    lower.cut(tint(coat,.57),[[-.226,.108,.114],[-.212,.106,.112]],n);
    for(const h of [-.193,-.164,-.135])upper.cut(navy,[[h,.072,.081],[h+.015,.073,.083]],n);
   }
   if(key==='denim'||key==='blazer'||key==='trench'){
    lower.cut(key==='blazer'?cream:tint(coat,.62),[[-.244,.052,.054],[-.208,.056,.06]],n);
    lower.ball(gold,s*.055,-.222,-.008,.007,.008,.008,0,0,0,6)
   }
   if(key==='bomber'){
    upper.box(tint(coat,.56),s*.075,-.105,0,.027,.112,.116);
    upper.box(navy,s*.09,-.107,0,.006,.094,.018);
    upper.box(cream,s*.093,-.084,0,.007,.022,.012);
   }
   if(key==='vandyhood'){
    upper.cut(gold,[[-.147,.068,.08],[-.119,.069,.083]],n);
    upper.cut(cream,[[-.107,.069,.083],[-.095,.071,.085]],n);
    lower.cut(gold,[[-.212,.053,.055],[-.202,.054,.056]],n);
   }
   if(fall||key==='rain'){
    upper.cut(fall?coat:cream,[[-.118,.069,.081],[-.092,.071,.085]],n);
    upper.cut(fall?coat:cream,[[-.14,.067,.081],[-.132,.068,.081]],n);
   }
   if(winter){
    lower.cut(coat,[[-.237,.044,.049],[-.219,.047,.05]],n);
    palm.ball(navy,0,-.048,-.006,.052,.072,.057,0,0,0,n);
    palm.ball(navy,-.02*s,-.037,-.043,.029,.039,.026,.47,0,0,close?10:6);
   }
  }
  wear('base');
  return {s,thigh,calf,shoe,shoulder,arm,wrist,grip,fingertips};
 });
}
export function student(root,variant,mode,profile,detail=true){
 const look=(profile||!variant)?normalizeLook(profile):classmateLook(variant);
 const close=detail&&(!variant||!!profile);
 const palette={cyclist:mode==='bike',woman:look.gender==='female',skin:new T.Color(skinColors[look.skin]).getHex(),hair:new T.Color(hairColors[look.hairColor]).getHex(),style:look.hair,glasses:look.glasses,
  beard:look.beard,shades:look.shades,hoops:look.hoops,faceShape:look.faceShape,
  eyes:look.eyes,iris:look.iris,frame:look.frame,smile:look.smile,
  capColor:new T.Color(outfitColors[look.capColor]||0x797448).getHex(),
  coat:dye(w=>mix(w.color,0x414048,.135)),pants:dye(w=>w.bottomColor),
  variant};
 if(mode.startsWith('practice-')){
  palette.responder=mode==='practice-staff';palette.practice=true;palette.skin=[0xc99877,0x623625,0xd09b78][variant-1]??palette.skin;
 }
 const hips=bone(root),torso=bone(hips),head=bone(torso,0,.552,-.012);
 const outfits=['winter','spring','summer','fall'].map(season=>resolveWear(look,{season}));
 palette.shoes=new Set(outfits.map(f=>f.shoe));
 palette.bags=new Set(outfits.filter(f=>f.bag).map(f=>f.pack));
 palette.tops=new Set(['rain',...outfits.map(fit=>fit.top)]);
 if(mode==='practice-patient')palette.tops.add('practiceChest');
 palette.bottoms=new Set(outfits.map(fit=>fit.bottom));
 const {at,wear,finish,blendShape}=atelier(root,close,palette.tops,palette.bottoms);
 const expressions=mode.startsWith('practice-')?()=>{}:face(head,at,palette,mode==='bike',close,blendShape);
 upper(torso,at,wear,palette,mode==='cart',close);
 const sides=limbs(hips,torso,at,wear,palette,close);
 // The skirt and long coat panels follow both thighs while seated or cycling.
 for(const style of palette.tops)if(style==='gown'||style==='trench'){
  wear(style);
  at(hips).pleats(sides[0].thigh,sides[1].thigh,palette.coat,style);
 }
 for(const style of palette.bottoms)if(style==='skirt'||style==='skort'){
  wear(style);
  at(hips).pleats(sides[0].thigh,sides[1].thigh,palette.pants,style);
 }
 // Leave space for the same loaded pack between the passenger and seatback.
 root.userData.hasPack=outfits.at(-1).bag;
 if(mode==='cart'&&root.userData.hasPack)torso.position.z-=.115;
 const dress=finish(look,torso,mode==='cart');
 if(palette.woman){
  for(const {shoulder,thigh} of sides){
   shoulder.scale.set(.919,1,.946);
   thigh.scale.set(.963,1,.978);
  }
 }
 // Leave headroom under the cart roof with the tallest hairstyles.
 head.scale.setScalar(mode==='cart'?.89:.945);
 return {hips,torso,head,sides,gender:look.gender,pose(t,climate,person,speed){dress(climate);expressions(t,person,speed)}};
}
