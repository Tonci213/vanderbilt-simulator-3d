// A single, small alpha mask projects the player's live rig onto level ground.
// Walking, turning, jumping and waving use the same bones as the visible model.
export function walkingShadow(T,scene){
 const pixels=112,metres=6;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=pixels;
 const ctx=canvas.getContext('2d');
 const map=new T.CanvasTexture(canvas);
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(metres,metres,8,8),material);
 mesh.rotation.x=-Math.PI/2;mesh.frustumCulled=false;mesh.visible=false;
 mesh.name='Walking sun shadow';scene.add(mesh);
 const point=new T.Vector3();
 let previous=-Infinity,lastRig=null;
 function update(actor,visible,light,climate,now,floor){
  const {group,walkBones}=actor;
  mesh.visible=!!(visible&&walkBones&&climate&&!climate.night&&climate.cover<.85&&group.position.y-floor<1.5);
  if(!mesh.visible){previous=-Infinity;return}
  const dx=-light.x/Math.max(.43,light.y),dz=-light.z/Math.max(.43,light.y);
  const cx=group.position.x+dx*.85,cz=group.position.z+dz*.85;
  mesh.position.set(cx,floor+.066,cz);
  material.opacity=.33*(1.-climate.cover*.91);
  ctx.shadowColor='rgba(37,35,40,.30)';
  ctx.shadowBlur=.7+climate.cover*2.2;
  if(now-previous<54&&lastRig===walkBones)return;
  previous=now;lastRig=walkBones;
  group.updateWorldMatrix(true,false);
  const scale=pixels/metres;
  ctx.clearRect(0,0,pixels,pixels);
  ctx.strokeStyle=ctx.fillStyle='#24242a';ctx.lineCap='round';ctx.lineJoin='round';
  function project(bone,up=0,forward=0){
   point.set(0,up,forward);bone.localToWorld(point);
   const y=Math.max(0,point.y-floor);
   return [pixels*.5+(point.x-cx+dx*y)*scale,pixels*.5+(point.z-cz+dz*y)*scale];
  }
  function limb(width,...points){
   ctx.lineWidth=width*scale;ctx.beginPath();ctx.moveTo(...points[0]);
   for(const p of points.slice(1))ctx.lineTo(...p);
   ctx.stroke();
  }
  const {hips,head,sides}=walkBones;
  limb(.31,project(hips,.035),project(head,-.10));
  limb(.235,project(head,.055),project(head,.17));
  for(const side of sides){
   const knee=project(side.calf),foot=project(side.shoe),elbow=project(side.arm);
   limb(.16,project(side.thigh),knee);limb(.112,knee,foot);
   limb(.11,foot,project(side.shoe,-.03,-.135));
   limb(.106,project(side.shoulder),elbow);limb(.082,elbow,project(side.wrist,-.055));
  }
  map.needsUpdate=true;
 }
 return {update};
}
