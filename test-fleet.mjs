import assert from 'node:assert/strict';
import {makeShuttle,shuttleFaces,setPassenger,paintShuttleTrim} from './public/shuttleModel.js';
import {liteWindow} from './public/transitScene.js';
import {defaultLook} from './public/looks.js';

// Canvas textures may be built before any GPU is allocated.
const prints=[],painted=[];
const context={
  createLinearGradient:()=>({addColorStop(){}}),
  fillText:t=>prints.push(t),drawImage:i=>painted.push(i),
  save(){},restore(){},fill(){},fillRect(){},moveTo(){},beginPath(){},lineTo(){},
  translate(){},scale(){},transform(){},clip(){},closePath(){},roundRect(){}
};
globalThis.document={createElement:()=>({getContext:()=>context})};
for(const kind of ['vandy','vumc']){
 prints.length=0;
 const bus=makeShuttle(kind);
 assert.equal(bus.name,kind==='vandy'?'VandyRide':'VUMC');
 assert(prints.includes(kind==='vandy'?'VandyRide':'M E D I C A L   C E N T E R'));
 const leaf=bus.getObjectByName('Boarding leaf fore');
 const trim=bus.getObjectByName('Rotating hubcaps').children[0];
 const brake=bus.getObjectByName('Stop lamps'),wiper=bus.getObjectByName('Wipers').children[0].children[0];
 bus.userData.openDoor(0);assert.equal(Math.abs(leaf.rotation.y),0);
 bus.userData.openDoor(1);assert(Math.abs(leaf.rotation.y)>1.4);
 const pose=(weather,m,speed)=>bus.userData.animate(.64,{season:'fall',weather},{m,speed});
 const initial=trim.instanceMatrix.array.slice();
 pose('rain',11,0);assert(brake.visible&&wiper.rotation.z<-.1);
 assert.notDeepEqual(initial,trim.instanceMatrix.array);
 const stopped=trim.instanceMatrix.array.slice();
 pose('clear',11,0);assert.deepEqual(stopped,trim.instanceMatrix.array);
 assert.equal(Math.abs(wiper.rotation.z),0);
 pose('clear',15,10);assert(!brake.visible);
 for(const f of [0,.5,1]){
  for(const q of shuttleFaces(kind,f))assert(q.pts.flat().every(Number.isFinite));
  painted.length=0;
  const projection=(x,y,z)=>({x:-z*50-x*3,y:191-y*50});
  paintShuttleTrim({kind,m:20,door:f},projection,context,[6,1.66,-7],p=>p);
  assert(painted.length>=24);
 }
 if(kind==='vandy'){
  for(let i=0;i<3;i++){
   setPassenger(bus,i,defaultLook,{season:'fall'});
   assert(bus.userData.passenger.position.toArray().every(Number.isFinite));
   liteWindow(context,640,360,{seat:i,progress:1});
  }
  setPassenger(bus,2,null);assert.equal(bus.userData.passenger,null)
 }
 bus.traverse(o=>{if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite))})
}
console.log('Both shuttle liveries, rotating wheels, weather wipers, lights, doors, seats and canvas trim verified.')
