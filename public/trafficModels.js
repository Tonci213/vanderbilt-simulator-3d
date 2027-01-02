import {bankHeight} from './terrain.js';
import {cityStops} from './cityBus.js';
import {signalClock,signalPixels,crossingPoles,headPoint,westEndHeads} from './pedestrianLights.js';
import {bridgeXY,angle} from './peabodyFrame.js';
const {abs,cos,sin,PI,max}=Math;
const paints=[0xe7e5df,0x9b2233,0x365985,0x474c58,0x81909b,0x1d5864,0xe7aa33,0x344135,0x25262a,0xc7cdd5,0x3d748c,0xc06a39,0x7a2e27];
// Models face local -Z. Each body, trim and glass set uses a single
// merged geometry across all cars of that shape, with instanced paint.
function shell(T,kind){
 const prim=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,12)];
 const body=[],trim=[];
 function part(color,x,y,z,w,h,d,pitch=0,tire=false){
  const g=prim[+tire].clone();g.scale(w,h,d);
  if(tire)g.rotateZ(PI/2);else g.rotateX(pitch);
  g.translate(x,y,z);
  (color===null?body:trim).push({g,color:new T.Color(color??0xffffff)})
 }
 const dark=0x172027,glass=0x263e4d,chrome=0xb1bec4,sedan=kind===0,suv=kind===1;
 const len=sedan?4.48:suv?4.57:4.09,front=-len/2,back=-front,high=suv?1.73:sedan?1.46:1.55;
 const sill=suv?1.07:.934,roof=sedan?1.61:suv?2.77:2.04,pivot=sedan?.19:suv?.39:.325;
 const start=pivot-roof*.5,end=pivot+roof*.5,rise=high-sill;
 part(0x262927,0,.19,0,1.68,.17,len-.38);
 part(null,0,sill*.5+.166,0,1.862,sill-.315,len);
 part(dark,0,.345,0,1.886,.143,len+.014);
 part(null,0,sill-.028,0,1.806,.102,len-.15);
 part(glass,0,sill+rise*.5,pivot,1.7,rise,roof);
 part(null,0,high,pivot,1.748,.095,roof+.055);
 function windowSlope(z,run,dir){
  const pitch=Math.atan2(-dir*rise,run);
  for(const x of [-.834,0,.834]){
   const rail=x!==0;
   part(rail?null:glass,x,sill+rise*.5,z-dir*run*.5,rail?.084:1.634,rail?.085:.045,Math.hypot(rise,run),pitch);
  }
  // Triangular quarter glass, matching the slope of the windscreen.
  const shell=new T.BufferGeometry(),pts=[];
  for(const sign of [-1,1]){
   const x=sign*.845,a=[x,sill,z],b=[x,sill,z-dir*run],c=[x,high,z];
   pts.push(...(sign*dir>0?[a,b,c]:[a,c,b]).flat())
  }
  shell.setAttribute('position',new T.Float32BufferAttribute(pts,3));shell.computeVertexNormals();
  shell.setIndex([0,1,2,3,4,5]);trim.push({g:shell,color:new T.Color(glass)})
 }
 windowSlope(start,sedan?.76:.615,1);windowSlope(end,sedan?.623:.205,-1);
 for(let s of [-1,1]){
  part(dark,s*.864,sill+rise*.5,0,.058,rise,.106);
  if(suv){part(dark,s*.864,sill+rise*.5,1.038,.058,rise,.114);part(0x3e4144,s*.71,high+.077,.44,.078,.075,2.49)}
  part(chrome,s*.866,sill+.014,pivot,.044,.035,roof+.31);
  part(dark,s*.935,sill*.72,0,.02,.31,.014);
  for(let z of [-.18,1.04])part(chrome,s*.944,sill-.126,z,.029,.045,.181);
  part(null,s*.961,sill+.118,-.97,.245,.133,.157);
  part(chrome,s*.994,sill+.12,-.887,.17,.091,.024);
  part(0xfff1ca,s*.65,sill-.144,front-.012,.413,.172,.046);
  part(0xc32922,s*.67,sill-.162,back+.021,.423,.171,.048);
  part(0xdfedef,s*.69,sill-.208,back+.049,.224,.032,.014);
  for(let z of [front+.758,back-.748]){
    part(0x14171a,s*.881,.337,z,.332,.224,.332,0,true);
    part(0xaab2b4,s*.998,.337,z,.213,.02,.213,0,true);
    part(0x343d48,s*1.012,.337,z,.134,.019,.134,0,true);
    part(0x8f979e,s*1.024,.337,z,.06,.02,.06,0,true);
  }
 }
 part(0x191f23,0,sill-.226,front-.007,.821,.271,.042);
 part(chrome,0,sill-.129,front-.032,.773,.036,.015);
 part(0xece7db,0,.54,front-.042,.329,.135,.016);
 part(0xdee5ec,0,.649,back+.019,.374,.164,.048);
 part(0x356598,0,.694,back+.048,.342,.044,.016);
 function merge(pieces){
  const pos=[],color=[],index=[],normal=[];
  for(const {g,color:c} of pieces){
   let n=pos.length/3;
   pos.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array);
   for(const j of g.index.array)index.push(n+j);
   for(let i=n;i<pos.length/3;i++)color.push(c.r,c.g,c.b);
   g.dispose();
  }
  const geo=new T.BufferGeometry();
  for(const [k,v] of [['position',pos],['normal',normal],['color',color]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3));
  geo.setIndex(index);return geo
 }
 prim.forEach(g=>g.dispose());
 return [merge(body),merge(trim)]
}
export function vehicleMeshes(scene,T,quality,bays){
 const dummy=new T.Object3D(),brush=new T.Color();
 const boxes=new T.BoxGeometry(),solid=new T.MeshLambertMaterial({vertexColors:true});
 function batch(geo,mat,n,label){
   const mesh=new T.InstancedMesh(geo,mat,n);mesh.name=label;mesh.frustumCulled=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.receiveShadow=true;scene.add(mesh);return mesh
 }
 function put(obj,col){
   if(obj.count>=obj.instanceMatrix.count)return;
   dummy.updateMatrix();obj.setMatrixAt(obj.count,dummy.matrix);
   if(col!==undefined)obj.setColorAt(obj.count,brush.set(col));obj.count++
 }
 const sets=[0,1,2].map(i=>shell(T,i).map((geo,j)=>batch(geo,solid,510,j?'Car windows and wheels':'Car paint')));
 // Soft contact AO beneath each car, dark in the centre and transparent at
 // the edge. One shared texture and the existing instanced draw call.
 const shadowPixels=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5);
  const i=(y*64+x)*4;shadowPixels.set([255,255,255,Math.round(255*Math.max(0,1-r*r)**1.65)],i);
 }
 const shadowMap=new T.DataTexture(shadowPixels,64,64);shadowMap.minFilter=shadowMap.magFilter=T.LinearFilter;shadowMap.needsUpdate=true;
 const shadow=batch(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({map:shadowMap,color:0x101822,transparent:true,opacity:.76,depthWrite:false}),1450,'Contact shadow');
 const stripes=batch(boxes,new T.MeshLambertMaterial({color:0xdeddd3}),3500,'Parking lines');
 const lamps=batch(boxes,new T.MeshBasicMaterial(),480,'Brake and driving lights');
 const lenses=batch(new T.CircleGeometry(.142,12),new T.MeshBasicMaterial(),24,'Intersection signals');
 const leds=batch(boxes,new T.MeshBasicMaterial(),1280,'Pedestrian signals');
 for(const p of crossingPoles){
  for(const [w,h,d,y] of [[.13,2.8,.13,1.4],[p.side?1.02:.18,.62,p.side?.18:1.02,2.75]]){
   const mesh=new T.Mesh(boxes,new T.MeshLambertMaterial({color:0x232c30}));mesh.position.set(p.x,y,p.z);mesh.scale.set(w,h,d);scene.add(mesh)
  }
 }
 const all=[...sets.flat(),shadow,stripes,lamps,lenses,leds];
 const signals=[...westEndHeads];
 function fixture(x,y,z,w,h,d,color,a=0){
  const mesh=new T.Mesh(boxes,new T.MeshLambertMaterial({color}));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=a;scene.add(mesh)
 }
 for(const p of westEndHeads){
  fixture(p.x,2.6,p.z,.15,5.2,.15,0x454e54);
  fixture(p.x-.14*sin(p.a),5.82,p.z-.14*cos(p.a),.53,1.58,.22,0x22272a,p.a)
 }
 for(const p of cityStops){
  fixture(p.x,1.38,p.z,.09,2.76,.09,0x646c73);
  if(!globalThis.document?.createElement)continue;
  const c=document.createElement('canvas');c.width=256;c.height=160;
  const g=c.getContext('2d');g.fillStyle='#63368b';g.fillRect(0,0,256,160);g.fillStyle='white';g.textAlign='center';g.font='bold 54px sans-serif';g.fillText('WeGo',128,63);g.font='bold 29px sans-serif';g.fillText('3  WEST END',128,125);
  const face=new T.Mesh(new T.PlaneGeometry(1.05,.67),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide}));face.position.set(p.x,2.66,p.z);face.rotation.y=-.54;scene.add(face)
 }
 for(const [us,vs,yaw] of [[[1.59,5.45],[-22.18],0],[[-5.97,-2.3],[-5],PI],[[-9.27],[-16.44,-12.95],PI/2]]){
  for(let u of us)for(let v of vs){
   let [x,z]=bridgeXY(u+.231*sin(yaw),v+.231*cos(yaw));
   signals.push({x,z,a:yaw-angle,side:yaw===PI/2})
  }
 }
 const paintColors=[0xff3822,0xffbf19,0x2cf48a],stages=['red','yellow','green'];
 const near=quality?274:167;
 // One hinged door is needed only while the driver steps outside.
 const exit=new T.Group(),hinge=new T.Group();
 scene.add(exit);exit.visible=false;exit.add(hinge);
 function doorPanel(parent,paint,w,h,d,y,z){
  const mesh=new T.Mesh(boxes,new T.MeshLambertMaterial({color:paint}));
  mesh.scale.set(w,h,d);mesh.position.set(0,y,z);parent.add(mesh);return mesh
 }
 const door=doorPanel(hinge,0xffffff,.081,.61,1.06,.65,.53);
 doorPanel(hinge,0x243846,.049,.51,1.02,1.21,.53);
 doorPanel(hinge,0xc3cdd1,.086,.055,1.04,.946,.54);
 doorPanel(hinge,0xb5c2c8,.101,.05,.18,.81,.87);
 doorPanel(exit,0x111822,.04,1.03,1,.89,.51);
 return function draw(s,cars,main,edge,climate,time=0){
  const c=s.incident?.car;
  exit.visible=!!c?.openDoor&&c.openDoor.angle>.01;
  if(exit.visible){
   const {side,angle}=c.openDoor;
   exit.position.set(c.x-c.vz*side*.95+c.vx*.9,bankHeight(c.x,c.z),c.z+c.vx*side*.95+c.vz*.9);
   exit.rotation.y=-c.yaw;
   hinge.rotation.y=side*angle;
   door.material.color.setHex(paints[c.color]);
   exit.scale.y=c.kind===1?1.14:c.kind===2?1.04:1
  }
  const night=['night','sunset'].includes(climate?.period)||climate?.weather==='rain';
  const radius=Math.max(near,Math.min(459,(s.y||0)*2.8));
  for(const mesh of all)mesh.count=0;
  function add(p,park){
    if(abs(p.x-s.x)>radius||abs(p.z-s.z)>radius)return;
    const {x,z,kind}=p,yaw=p.yaw+(p.avoidAngle||0),ground=bankHeight(x,z);
    if(park){
      for(const sign of [-1,1]){
       dummy.position.set(x+sign*1.475*cos(yaw),ground+.015,z+sign*1.475*sin(yaw));
       dummy.scale.set(.103,.016,5.26);dummy.rotation.set(0,-yaw,0);
       put(stripes)
      }
      if(!p.occupied)return
    }
    dummy.position.set(x,ground,z);dummy.rotation.set(0,-yaw,0);dummy.scale.set(1,1,1);
    put(sets[kind][0],paints[p.color]);put(sets[kind][1]);
    dummy.rotation.set(-PI/2,-yaw,0,'YXZ');dummy.scale.set(1.29,2.63,1);dummy.position.y=ground+.035;
    put(shadow);
    if(!park&&(night||p.brake||p.blinkOn)){
      dummy.rotation.set(0,-yaw,0);dummy.scale.set(.39,.148,.063);
      for(const dir of [-1,1]){
       
       const d=dir*(kind===0?2.29:kind===1?2.335:2.095);
       for(const sign of [-1,1]){
        dummy.position.set(x+sin(yaw)*d+cos(yaw)*sign*.668,ground+(kind===1?.91:.781),z-cos(yaw)*d+sin(yaw)*sign*.668);
        const amber=p.blinkOn&&p.blinkSide===sign;
        if(amber||night||dir<0&&p.brake)put(lamps,amber?0xffa217:dir>0?0xfff8c3:p.brake?0xff3219:0xed3028)
       }
      }
    }
  }
  for(const p of cars)add(p,false);
  for(const p of bays)add(p,true);
  for(const p of signals){
    if(abs(s.x-p.x)>radius||abs(s.z-p.z)>radius)continue;
    dummy.rotation.set(0,p.a,0);dummy.scale.set(1,1,1);
    for(let j=0;j<3;j++){
      dummy.position.set(p.x,6.24-j*.42,p.z);put(lenses,stages[j]===(p.side?edge:main)?paintColors[j]:0x202824)
    }
  }
  for(const p of crossingPoles){
   if(abs(s.x-p.x)>radius||abs(s.z-p.z)>radius)continue;
   const {walk,seconds}=signalClock(time,p.side&&!p.west);
   for(const face of [-1,1])signalPixels(walk,seconds,(i,j)=>{
    const u=(i-7)*.059*(p.side?1:-1)*face;
    dummy.position.set(...headPoint(p,u,2.93-j*.059,face*.101));
    dummy.scale.set(.054,.054,.054);dummy.rotation.set(0,0,0);put(leds,walk?0xffffff:0xff413b)
   })
  }
  for(const m of all){
    m.visible=!!m.count;if(!m.visible)continue;
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
}
