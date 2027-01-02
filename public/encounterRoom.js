import * as T from './three.module.min.js';
import {makeRider} from './riders.js';
import {classmateLook} from './looks.js';
import {mouth} from './speaker.js';

// The pre-departure chapter happens before the player reaches Nashville.
// Hold the same actor, lens and room between lines at a rehearsal station.
let current;
export function meetAtStation(host,variant,set){
 if(!host?.isConnected)return;
 if(current?.variant===variant&&current.set===set){
  host.append(current.canvas);current.host=host;return
 }
 current?.dispose();
 const canvas=document.createElement('canvas');
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power'})}
 catch{return}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.06,25);
 const furnishings=new T.Group();scene.add(furnishings);
 const palette=new Map();
 function block(x,y,z,w,h,d,color){
  if(!palette.has(color))palette.set(color,new T.MeshLambertMaterial({color}));
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),palette.get(color));mesh.position.set(x,y,z);furnishings.add(mesh);return mesh
 }
 const airport=set==='airport',office=set==='consulate';
 scene.background=new T.Color(0xc7d3cf);
 block(0,-.09,0,12,.18,12,0xa69888);block(0,1.9,2,11,3.8,.16,office?0xbacbca:0xe6dcc9);
 block(-3.2,1.8,0,.14,3.6,6,0xb9c9c8);
 for(const x of [-2.2,-1.45,-.70]){
  block(x,1.78,1.87,.72,1.7,.12,0x687b78);
  block(x,1.78,1.80,.66,1.56,.026,0xafcbd0);
  block(x,1.61,1.77,.69,.032,.036,0xe4e4d7)
 }
 block(1.85,1.38,1.81,1.8,2.7,.2,0x785e47);
 for(let i=0;i<4;i++){
  block(1.84,.47+i*.53,1.59,1.83,.047,.44,0xb59774);
  for(let j=0;j<7;j++){const height=.23+.08*((j+i)%3);block(1.10+j*.13,.49+i*.53+height/2,1.54,.09,height,.18,[0x855f50,0x596e72,0xafa177,0x667855][(i+j)%4])}
 }
 const wood=airport?0x78878a:0xa0714c;
 block(0,.87,-.48,2.52,.075,.74,wood);block(0,.417,-.23,2.34,.82,.17,0x596562);
 block(.76,1.11,-.30,.43,.3,.055,0x37454a);block(.76,.96,-.30,.13,.13,.11,0x465459);
 for(let j=0;j<3;j++)block(-.30+j*.009,.919+j*.006,-.55,.32,.008,.23,0xe9e2ca);
 const look=classmateLook(variant);look.bag=false;
 const actor=makeRider('walk',variant,look);scene.add(actor.group);actor.group.position.set(-.14,0,.05);actor.group.rotation.y=.04;
 const ambient=new T.HemisphereLight(0xfff3da,0xb5b2a6,1.68);scene.add(ambient);
 const light=new T.DirectionalLight(0xffefd6,2.0);light.position.set(-3,5,-3);scene.add(light);
 const fill=new T.DirectionalLight(0xcfebff,.7);fill.position.set(2,3,1);scene.add(fill);
 host.append(canvas);canvas.setAttribute('aria-hidden','true');
 const sceneState={variant,set,host,canvas,dispose};current=sceneState;
 let handle,w=0,h=0,last=-Infinity,start=performance.now();
 function dispose(){
  cancelAnimationFrame(handle);actor.group.traverse(o=>{o.geometry?.dispose();o.skeleton?.dispose()});
  furnishings.traverse(o=>o.geometry?.dispose());for(const m of palette.values())m.dispose();
  renderer.dispose();renderer.forceContextLoss();canvas.remove();if(current===sceneState)current=null
 }
 function frame(time){
  if(!canvas.isConnected||!canvas.closest('dialog')?.open)return dispose();
  handle=requestAnimationFrame(frame);if(document.hidden||time-last<40)return;last=time;
  const host=sceneState.host,r=host.getBoundingClientRect();if(!r.width||!r.height)return;
  if(w!==r.width||h!==r.height){w=r.width;h=r.height;renderer.setPixelRatio(Math.min(1.4,devicePixelRatio,Math.sqrt(900000/(w*h))));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const t=(time-start)/1000,settle=1-Math.exp(-t*2),actorHeight=1.45;
  cam.position.set(-.2+.14*settle,1.58,-1.58-.22*(1-settle));cam.lookAt(-.13,actorHeight-.10,0);
  const viseme=mouth();actor.update(t,0,0,{season:'spring',weather:'clear'},{conversation:true,talking:!host.dataset.player&&viseme!=null,viseme,gaze:.04});
  renderer.render(scene,cam)
 }
 frame(start)
}
