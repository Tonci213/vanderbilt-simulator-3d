// Run with node scripts/test-friend-checkin.mjs from the project root.
import {strict as assert} from 'node:assert';
import {friendCheckIn} from '../public/friendCheckIn.js';
import {createFarewells} from '../public/farewells.js';
import {canMeet,approachTracker,findHost} from '../public/meeting.js';
import {byId,gateStart} from '../public/geography.js';

const player={x:0,z:0,y:0,yaw:0,speed:1.7,mode:'walk',avatar:{name:'Kai'},climate:{hour:9}};
const friend={name:'Ari',variant:8,x:0,z:-2,yaw:Math.PI};
const terminal=new Set(['route','support','leave','story']);
const room={level:0,clear:()=>true};
const reader={...friend,reader:true,yaw:0};
for(const lang of [0,1,2]){
 const tr=(...lines)=>lines[lang];
 const build=(s,details)=>friendCheckIn({s,person:friend,tr,canRoute:true,...details});
 const tree=build(player);
 assert.match(tree.start.player,[/How are you/,/Apa kabar/,/Cómo estás/][lang]);
 assert.equal(build(player,{alreadyWaved:true}).start.player,null);
 assert.ok(!build(player,{phase:0}).start.player.includes(friend.name));
 assert.ok(!build(player,{phase:2}).start.player.includes(friend.name));
 assert.equal(build({ ...player,injured:true }).start.options[0].id,'zerfoss');
 const visited=new Set(),routes=new Set();
 function explore(key){
  if(visited.has(key))return;
  visited.add(key);
  const node=tree[key];
  assert.ok(node?.answer?.length,key);
  assert.ok(node.options.length>1&&node.options.length<=5,key);
  assert.equal(new Set(node.options.map(o=>o.label)).size,node.options.length,key);
  assert.ok(node.options.some(o=>o.next==='story'),key);
  for(const o of node.options){
   assert.ok(o.label&&!o.label.includes('undefined'),key);
   if(o.next==='support')assert.ok(node.help,key);
   if(o.next==='route'){
    routes.add(o.id);
    assert.ok(o.id==='zerfoss'||byId[o.id],key)
   }
   if(!terminal.has(o.next))explore(o.next)
  }
 }
 explore('start');
 assert.equal(visited.size,Object.keys(tree).length);
 assert.deepEqual(routes,new Set(['rec','zerfoss','rand','library']));
 for(const indoor of [build({...player,room}),build(player,{canRoute:false})]){
  for(const node of Object.values(indoor))assert.ok(!node.options.some(o=>o.next==='route'))
 }
 for(const mode of ['reader','host','defer']){
  const s={...player,room},lines=[];
  const farewell=createFarewells({s,tr,notice:line=>lines.push(line)});
  const p=mode==='reader'?{...reader}:{...friend,host:true};
  farewell.leave(p,{later:mode==='defer'});
  for(let i=0;i<65;i++)assert.deepEqual(farewell.cast([p],.1),[p]);
  assert.equal(lines.length,2);
  assert.ok(lines[0].startsWith(s.avatar.name));
  assert.ok(lines[1].startsWith(friend.name));
  assert.equal(p.waving,false)
 }
}
const s={...player,room};
const tracker=approachTracker();
const host={...friend,host:true,x:4};
assert.equal(tracker.find(s,host,[reader],0,true),undefined);
assert.equal(tracker.find(s,host,[reader],.1,true),reader);
assert.equal(canMeet({...s,room:{clear:()=>false}},reader),false);
assert.equal(canMeet(s,{...reader,z:-3}),false);
assert.equal(tracker.find(s,{...host,x:0},[reader],.25,true)?.host,true);
const first=findHost(0,gateStart);
assert.ok(canMeet({...player,x:first.spot[0],z:first.spot[1]},first));
console.log('Friend check-ins, waypoints, indoor approach, host priority and farewells passed in EN/ID/ES.');
