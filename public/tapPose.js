// Short hand-to-reader interaction in the walking avatar's local frame (-Z forward).
// The card and its graphics share one small vertex-coloured mesh, including
// on devices using the software renderer.
import * as T from './three.module.min.js';
import {normalizeLook,skinColors,hairColors,outfitColors} from './looks.js';

const {cos,sin,PI,sqrt,acos,min,max}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Q=()=>new T.Quaternion();
const clamp=(x,l=0,h=1)=>max(l,min(h,x));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const cardMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});

function makePass(root,profile){
 const look=normalizeLook(profile),positions=[],colors=[],rgb=new T.Color();
 const front=0x1d2029,dark=0x11171f,gold=0xf5ca7d,cream=0xfff1cd;
 const skin=skinColors[look.skin],hair=hairColors[look.hairColor],shirt=outfitColors[look.outfit];
 // All the little graphics are illustrations only, with no number or machine-readable data.
 function tri(c,a,b,d){
  positions.push(...a,...b,...d);rgb.set(c);
  for(let i=0;i<3;i++)colors.push(rgb.r,rgb.g,rgb.b)
 }
 function ring(cx,cy,w,h,r,n=3){
  const out=[];
  for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
   const a=(j+i/n)*PI*.5;
   out.push([cx+(j===0||j===3?1:-1)*(w*.5-r)+r*cos(a),
             cy+(j<2?1:-1)*(h*.5-r)+r*sin(a)])
  }
  return out
 }
 function polygon(c,z,points){
  for(let i=2;i<points.length;i++)tri(c,[...points[0],z],[...points[i-1],z],[...points[i],z])
 }
 function rect(c,x,y,w,h,z){polygon(c,z,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]])}
 const rim=ring(0,0,.175,.106,.009);
 for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length];
  tri(gold,[...a,.002],[...b,.002],[...a,-.002]);tri(gold,[...b,.002],[...a,-.002],[...b,-.002])
 }
 polygon(gold,.002,rim);polygon(dark,-.002,rim);
 polygon(front,.0022,ring(0,.005,.17,.092,.007));
 rect(gold,-.079,-.045,.158,.009,.0024);
 rect(gold,-.079,.033,.107,.0032,.0025);
 rect(cream,-.079,.026,.057,.002,.0025);
 // Portrait in the avatar's colours and a high-contrast V.
 polygon(gold,.00255,ring(-.058,-.007,.039,.048,.004));
 polygon(shirt,.0027,ring(-.058,-.022,.033,.014,.007));
 polygon(skin,.0029,ring(-.058,-.004,.021,.026,.0105));
 polygon(hair,.0031,ring(-.058,.006,.024,.011,.0055));
 for(const s of [-1,1]){
  rect(dark,-.059+s*.005,-.005,.002,.003,.0031);
  polygon(gold,.0026,[[.003+s*.027,.017],[.003+s*.015,.017],[.003,-.013],[.003,-.032],[.003+s*.005,-.032]]);
  rect(gold,-.007+s*.021,.014,.020,.004,.0027)
 }
 for(let i=0;i<3;i++){
  const r=.009+i*.0055;
  for(let j=0;j<6;j++){
   const p=(k,d)=>[.055+(r+d)*cos((k-3)*.27),.028+(r+d)*sin((k-3)*.27)];
   polygon(cream,.0026,[p(j,0),p(j+1,0),p(j+1,.0025),p(j,.0025)])
  }
 }
 rect(gold,-.083,.019,.166,.016,-.0023);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,cardMaterial);
 mesh.name='Commodore Card';root.add(mesh);
 return mesh
}

// Wrist tracks a point near the bottom-right corner. The elbow bends
// outward, leaving space for the jacket and backpack strap. The smaller
// model has slightly narrower sleeves, so include its Z scale in the solve.
function reachCard(hips,torso,side,card,weight,winter,present){
 const {shoulder,arm,wrist}=side;
 // Palm depth is different for the insulated mitten. Correct for the
 // narrower hand in the shorter rig to keep fingertips on the plastic.
 const depth=(winter?.111:.105)*hips.scale.y*shoulder.scale.z;
 const grasp=V(.096,-.059,depth).applyQuaternion(card.quaternion).add(card.position);
 const local=torso.quaternion.clone().invert();
 const ray=grasp.sub(hips.position).divideScalar(hips.scale.y).applyQuaternion(local).sub(shoulder.position);
 const a=-arm.position.y,b=-wrist.position.y,k=shoulder.scale.z,d=clamp(ray.length(),.12,a+b-.0002);
 const delta=d*d-a*a-b*b*k*k;
 const c=clamp(delta/(a*b+sqrt(a*a*b*b+b*b*(1-k*k)*delta)),-1,1);
 const flex=acos(c),h=(a+b*c)/d,j=b*k*sin(flex)/d;
 ray.normalize();
 const pole=V(.42,-.35-.54*present,.89-.41*present).applyQuaternion(local);
 pole.addScaledVector(ray,-ray.dot(pole)).normalize();
 const up=ray.clone().multiplyScalar(-h).addScaledVector(pole,-j);
 const back=ray.clone().multiplyScalar(-j).addScaledVector(pole,h);
 const right=V().crossVectors(up,back);
 const aim=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,back));
 const bend=Q().setFromAxisAngle(V(1,0,0),flex);
 const hand=Q().setFromEuler(new T.Euler(1.96,.09,-.29)).premultiply(card.quaternion);
 hand.premultiply(local).premultiply(aim.clone().multiply(bend).invert());
 shoulder.quaternion.slerp(aim,weight);
 arm.quaternion.slerp(bend,weight);
 wrist.quaternion.slerp(hand,weight)
}

export function createTapPose(root,profile,rig){
 const {hips,torso,head,sides}=rig;
 const right=sides.find(side=>side.s===1);
 const card=makePass(root,profile);
 return (entry,climate)=>{
  const t=clamp(entry?.tap||0);
  card.visible=t>.126&&t<.928;
  if(!t||t===1)return;
  const draw=ramp(t,.115,.364)-ramp(t,.782,.937);
  const present=ramp(t,.276,.48)-ramp(t,.78,.921);
  const weight=ramp(t,0,.128)-ramp(t,.918,1);
  const attention=ramp(t,0,.255)-ramp(t,.83,1);
  // The chest advances over the planted feet. Keep the gaze low until
  // the scanner responds, then look up at the opening door.
  torso.rotation.x-=.047*attention+.059*present;
  torso.rotation.y+=.112*attention+.063*present;
  torso.rotation.z-=.044*attention;
  head.rotation.x-=.28*attention+.12*weight*(1-draw)-.17*ramp(t,.63,.82)*attention;
  head.rotation.y+=(-.48-head.rotation.y)*attention;
  head.rotation.z+=.024*attention;
  const target=entry.tapTarget||[.365,1.265,-.550];
  // Withdraw from the right pocket, rotate the face of the pass toward
  // the scanner, hold flush for acknowledgement, and stow it again.
  const pocket=V(.133,.977*hips.scale.y,-.057);
  const raised=V(.281,1.237*hips.scale.y,-.297);
  const lift=draw*(1-draw);
  card.position.copy(pocket).lerp(raised,draw);
  card.position.x+=.304*lift;
  card.position.y+=.106*lift;
  card.position.lerp(V(...target),present);
  card.rotation.set((-1.03+.62*draw)*(1-present),(.31-.05*draw)*(1-present),(-.22+.35*draw)*(1-present));
  reachCard(hips,torso,right,card,weight,climate?.season==='winter',present)
 }
}
