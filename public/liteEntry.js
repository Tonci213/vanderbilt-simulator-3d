// The non-WebGL route shares the actual doorway, card and skeletal animation.
// Supply baked world-space triangles to software.js. Static pieces only need
// baking once and swinging leaves only change during the opening itself.
import {Matrix4,Vector3,Mesh,MeshBasicMaterial,PlaneGeometry,CanvasTexture,DoubleSide} from './three.module.min.js';
import {makeRider} from './riders.js';
import {createThreshold} from './threshold.js';
import {colors,reader3D} from './transitScene.js';
const {min,max,hypot}=Math;
const srgb=Uint8ClampedArray.from({length:4097},(_,i)=>{
 const v=i/4096;
 return 255*(v<.00313?12.92*v:1.055*v**(1/2.4)-.055)
});
const rgb=x=>srgb[min(4096,max(0,x*4096|0))];

function compile(mesh,maps){
 const geometry=mesh.geometry,mat=mesh.material,img=mat.map?.image;
 const {position:p,uv,color}=geometry.attributes;
 let indices=geometry.index?.array||Uint32Array.from({length:p.count},(_,k)=>k);
 if(mat.side===DoubleSide){
  // The card rotates on withdrawal. Submit reverse faces for its back.
  const two=new Uint32Array(indices.length*2);
  two.set(indices);two.set(indices.slice().reverse(),indices.length);indices=two;
 }
 const count=mesh.isInstancedMesh?mesh.count:1;
 if(img&&!maps.has(img)){
  const {width,height}=img;
  const data=img.getContext('2d').getImageData(0,0,width,height).data;
  maps.set(img,{width,height,pixels:new Uint32Array(data.buffer)});
 }
 const tex=maps.get(img);
 const coords=new Float32Array(count*p.count*3),bounds=new Float32Array(count*4);
 const faces=new Uint32Array(count*indices.length/3);
 const batch={avatar:mesh.isSkinnedMesh,coords,bounds,colors:faces,count:p.count,index:indices,uv,tex,transparent:mat.transparent,active:true};
 const prev=new Matrix4(),instance=new Matrix4(),temp=new Vector3();
 let first=true,prevTint,version=-1;
 function update(){
  let visible=true;
  for(let n=mesh;n&&visible;n=n.parent)visible=n.visible;
  batch.active=visible;
  if(!visible)return;
  const tint=mat.color.getHex();
  if(!mesh.isSkinnedMesh&&!first&&prev.equals(mesh.matrixWorld)&&prevTint===tint&&version===mesh.instanceMatrix?.version)return;
  const n=min(indices.length,geometry.drawRange.count);
  batch.index=indices.subarray(0,n);
  first=false;prev.copy(mesh.matrixWorld);prevTint=tint;version=mesh.instanceMatrix?.version;
  const c=mesh.instanceColor?.array;
  for(let i=0;i<count;i++){
   if(mesh.isInstancedMesh){mesh.getMatrixAt(i,instance);instance.premultiply(mesh.matrixWorld)}
   else instance.copy(mesh.matrixWorld);
   const base=i*p.count*3;
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
   for(let j=0;j<p.count;j++){
    if(mesh.isSkinnedMesh)mesh.getVertexPosition(j,temp);
    else temp.fromBufferAttribute(p,j);
    const {x,y,z}=temp.applyMatrix4(instance),a=base+j*3;
    coords[a]=x;coords[a+1]=y;coords[a+2]=z;
    x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);z0=min(z0,z);z1=max(z1,z)
   }
   const off=i*4;
   bounds[off]=(x0+x1)/2;bounds[off+1]=(y0+y1)/2;bounds[off+2]=(z0+z1)/2;
   bounds[off+3]=hypot(x1-x0,y1-y0,z1-z0)*.5;
   if(tex)continue;
   const red=mat.color.r*(c?c[i*3]:1),green=mat.color.g*(c?c[i*3+1]:1),blue=mat.color.b*(c?c[i*3+2]:1);
   for(let j=0;j<n;j+=3){
    const u=batch.index[j],v=batch.index[j+1],w=batch.index[j+2];
    const a=base+u*3,b=base+v*3,d=base+w*3;
    const ax=coords[b]-coords[a],ay=coords[b+1]-coords[a+1],az=coords[b+2]-coords[a+2];
    const bx=coords[d]-coords[a],by=coords[d+1]-coords[a+1],bz=coords[d+2]-coords[a+2];
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
    const length=hypot(nx,ny,nz)||1;
    const light=mat.isMeshBasicMaterial?1:.76+.26*max(0,(-.61*nx+.78*ny-.08*nz)/length)+.17*max(0,(.55*nx+.32*ny+.76*nz)/length);
    const r=rgb(red*(color?color.getX(u):1)),g=rgb(green*(color?color.getY(u):1)),b8=rgb(blue*(color?color.getZ(u):1));
    faces[(i*n+j)/3]=(mat.opacity*255<<24)|(min(255,b8*light)<<16)|(min(255,g*light)<<8)|min(255,r*light)
   }
  }
 }
 return {batch,update}
}

export function liteEntry(e,profile,climate){
 const door=createThreshold(e.id,e.name,climate,e.exit,e),reader=reader3D(),avatar=makeRider('walk',0,profile);
 const disk=document.createElement('canvas');disk.width=disk.height=64;
 const brush=disk.getContext('2d'),fade=brush.createRadialGradient(32,32,0,32,32,32);
 fade.addColorStop(0,'#2a181797');fade.addColorStop(1,'#2a181700');brush.fillStyle=fade;brush.fillRect(0,0,64,64);
 const shadow=new Mesh(new PlaneGeometry(1.12,.74),new MeshBasicMaterial({map:new CanvasTexture(disk),transparent:true}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.032;
 avatar.group.add(shadow);
 door.group.position.z=11.70;
 reader.group.position.set(e.reader.x,0,e.reader.z-.125);
 // Egress uses the same walking sprite as the ordinary Canvas views.
 // The skinned model is only needed for an inbound card tap.
 const roots=e.exit?[door.group,reader.group]:[door.group,reader.group,avatar.group];
 const maps=new Map(),compiled=[];
 function sync(){
  for(const root of roots){
   root.updateMatrixWorld(true);
   root.traverse(obj=>{
    if(!obj.isMesh||maps.has(obj))return;
    const entry=compile(obj,maps);maps.set(obj,entry);compiled.push(entry)
   })
  }
 }
 function update(time){
  const actor=e.actor;
  door.update(e.open);
  reader.lit.color.set(colors[e.light]||colors.yellow);
  if(!e.exit){
   avatar.group.position.set(actor.x,actor.y,actor.z);
   avatar.group.rotation.y=-actor.yaw;
   avatar.update(time,actor.speed,0,climate,{},e);
  }
  sync();
  for(const piece of compiled)piece.update();
  return compiled.map(p=>p.batch).filter(b=>b.active)
 }
 function dispose(){
  door.dispose();reader.dispose?.();
  shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();
  avatar.group.traverse(o=>{
   if(o.isSkinnedMesh)o.skeleton.dispose();
   if(o.isSkinnedMesh||o.name==='Commodore Card')o.geometry.dispose()
  });
  maps.clear();compiled.length=0
 }
 return {update,dispose}
}

export function bakeCabin(scene){
 const maps=new Map(),parts=[];
 scene.traverse(m=>{if(m.isMesh)parts.push(compile(m,maps))});
 return ()=>{
  scene.updateMatrixWorld(true);
  for(const p of parts)p.update();
  return parts.map(p=>p.batch).filter(b=>b.active)
 }
}
