// Share the same world-space surfaces and perspective camera between WebGL
// and the lightweight canvas renderer used on devices without WebGL.
import * as T from './three.module.min.js';
const {sin,cos,hypot,min,max}=Math;
export function cityMesh(){
 const faces=[];
 function frame(x=0,z=0,yaw=0){
  const c=cos(yaw),s=sin(yaw);
  const point=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v];
  function face(local,material,light=1){
   const pts=local.map(p=>point(...p)),[a,b,k]=pts;
   const u=b.map((n,i)=>n-a[i]),v=k.map((n,i)=>n-a[i]);
   const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   const center=a.map((_,i)=>pts.reduce((sum,p)=>sum+p[i],0)/pts.length);
   const radius=max(...pts.map(p=>hypot(...p.map((n,i)=>n-center[i]))));
   faces.push({pts,n,center,radius,material,light})
  }
  function box(u,y,v,w,h,d,mat,wall=mat){
   const a=u-w/2,b=u+w/2,l=v-d/2,r=v+d/2,t=y+h;
   face([[a,t,r],[a,y,r],[b,y,r],[b,t,r]],wall,.96);
   face([[b,t,l],[b,y,l],[a,y,l],[a,t,l]],wall,.85);
   face([[a,t,l],[a,y,l],[a,y,r],[a,t,r]],wall,.77);
   face([[b,t,r],[b,y,r],[b,y,l],[b,t,l]],wall,.9);
   face([[a,t,l],[a,t,r],[b,t,r],[b,t,l]],mat,1);
   face([[a,y,r],[a,y,l],[b,y,l],[b,y,r]],mat,.68)
  }
  function sign(u,y,v,w,h,mat,reverse=false){
   const a=u+(reverse?w:-w)/2,b=2*u-a;
   face([[a,y+h/2,v],[a,y-h/2,v],[b,y-h/2,v],[b,y+h/2,v]],mat)
  }
  return {point,face,box,sign}
 }
 return {faces,frame}
}
const uv=[[0,1],[0,0],[1,0],[1,1]];
function gpuGroup(faces,materials){
 const group=new T.Group(),batches=new Map();
 for(const f of faces){
  const color=typeof f.material==='string'?f.material:'#ffffff',pic=typeof f.material==='string'?null:f.material;
  let b=batches.get(pic);
  if(!b){b={pos:[],rgb:[],uv:[]};batches.set(pic,b)}
  const tint=new T.Color(color).multiplyScalar(f.light);
  for(const i of [0,1,2,0,2,3]){
   b.pos.push(...f.pts[i]);b.rgb.push(tint.r,tint.g,tint.b);b.uv.push(...uv[i])
  }
 }
 for(const [pic,b] of batches){
  let mat=materials.get(pic);
  if(!mat){
   const map=pic?new T.CanvasTexture(pic):null;
   if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
   mat=new T.MeshBasicMaterial({vertexColors:true,map});materials.set(pic,mat)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));group.add(new T.Mesh(g,mat))
 }
 return group
}
const tones=new Map();
function tone(hex,light){
 const key=hex+light;if(tones.has(key))return tones.get(key);
 const n=parseInt(hex.slice(1),16),c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*light));
 const result='rgb('+c.join(',')+')';tones.set(key,result);return result
}
// Clip at the eye plane before projecting. Carry texture coordinates across
// the cut, so a player can stand beside a wall or look through the bus door.
function clip(vertices){
 const out=[];
 for(let i=0;i<vertices.length;i++){
  const a=vertices[(i+vertices.length-1)%vertices.length],b=vertices[i];
  if((a[2]>.12)!==(b[2]>.12)){
   const t=(.12-a[2])/(b[2]-a[2]);out.push(a.map((v,k)=>v+(b[k]-v)*t))
  }
  if(b[2]>.12)out.push(b)
 }
 return out
}
function textureTriangle(g,img,a,b,c){
 const u=(b[3]-a[3])*img.width,v=(b[4]-a[4])*img.height,i=(c[3]-a[3])*img.width,j=(c[4]-a[4])*img.height,det=u*j-v*i;
 if(Math.abs(det)<.0001)return;
 const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1];
 const m=(dx*j-ex*v)/det,n=(dy*j-ey*v)/det,p=(ex*u-dx*i)/det,q=(ey*u-dy*i)/det;
 g.save();g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.clip();
 g.transform(m,n,p,q,a[0]-m*a[3]*img.width-p*a[4]*img.height,a[1]-n*a[3]*img.width-q*a[4]*img.height);
 g.drawImage(img,0,0);g.restore()
}
function software(canvas){
 const g=canvas.getContext('2d',{alpha:false});
 return (layers,eye)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=min(1.35,globalThis.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  g.setTransform(ratio,0,0,ratio,0,0);
  const sky=g.createLinearGradient(0,0,0,h*.82);sky.addColorStop(0,'#79b4d2');sky.addColorStop(.72,'#d4e6dc');sky.addColorStop(1,'#d7d7bc');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  const focal=h/(2*Math.tan(eye.fov*Math.PI/360)),cp=cos(eye.pitch),sp=sin(eye.pitch);
  const projected=[];
  for(const {faces,pose,detail} of layers){
   const c=cos(pose.yaw),s=sin(pose.yaw),dx=eye.x-pose.x,dz=eye.z-pose.z;
   const ex=dx*c+dz*s,ez=dz*c-dx*s,sy=sin(eye.yaw-pose.yaw),cy=cos(eye.yaw-pose.yaw);
   for(const f of faces){
    const [x,y,z]=f.center,ax=x-ex,ay=y-eye.y,az=z-ez,r=f.radius;
    const depth=(ax*sy-az*cy)*cp+ay*sp;
    if(depth+r<.12||depth-r>340||Math.abs(ax*cy+az*sy)>depth*w/(2*focal)+r*2||f.n[0]*ax+f.n[1]*ay+f.n[2]*az>=0)continue;
    const vertices=f.pts.map(([x,y,z],i)=>{
     const a=x-ex,b=y-eye.y,d=z-ez,v=a*sy-d*cy;
     return [a*cy+d*sy,b*cp-v*sp,v*cp+b*sp,uv[i][0],1-uv[i][1]]
    });
    const pts=clip(vertices).map(([x,y,z,u,v])=>[w*.5+x*focal/z,h*.5-y*focal/z,z,u,v]);
    if(pts.length<3||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>h))continue;
    projected.push({pts,f,depth,detail})
   }
  }
  projected.sort((a,b)=>a.detail-b.detail||b.depth-a.depth);
  for(const {pts,f} of projected){
   if(typeof f.material!=='string'){
    for(let i=2;i<pts.length;i++)textureTriangle(g,f.material,pts[0],pts[i-1],pts[i]);
   }else{
    g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=tone(f.material,f.light);g.fill()
   }
  }
 }
}
export function cityRenderer(canvas,layers,drawGPU){
 const origin={x:0,z:0,yaw:0},materials=new Map(),scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.09,440);
 scene.background=new T.Color('#a9d3e4');scene.fog=new T.Fog('#bfd8da',145,405);
 const groups={};let cpu;
 if(drawGPU){for(const [k,m] of Object.entries(layers)){groups[k]=gpuGroup(m.faces,materials);scene.add(groups[k])}}
 else cpu=software(canvas);
 canvas.classList.toggle('onGPU',!!drawGPU);
 return {draw(eye,bus,interior){
  const active={terrain:origin,ground:origin,city:origin,[interior?'cabin':'bus']:bus};
  if(drawGPU){
   for(const [k,g] of Object.entries(groups)){
    const p=active[k];g.visible=!!p;if(p){g.position.set(p.x,0,p.z);g.rotation.y=-p.yaw}
   }
   camera.position.set(eye.x,eye.y,eye.z);camera.rotation.set(eye.pitch,-eye.yaw,0,'YXZ');
   camera.fov=eye.fov;camera.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);camera.updateProjectionMatrix();
   drawGPU(scene,camera)
  }else cpu(Object.entries(active).map(([k,pose])=>({faces:layers[k].faces,pose,detail:k==='terrain'?-1:k==='ground'?0:k==='cabin'?2:1})),eye)
 },dispose(){
  scene.traverse(o=>o.geometry?.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose()})
 }}
}
