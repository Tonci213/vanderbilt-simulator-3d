// The greeter is always a mission partner. A walk-in uses a temporary actor
// during the door animation, then the story creates an indoor instance.
// Carry its pose across the change without moving the outdoor waypoint.
import {canMeet} from './meeting.js';
import {landing} from './entryMotion.js';
const {sin,cos,hypot,atan2,min,max}=Math;
const pending=new WeakMap(),walks=new WeakMap();
const distance=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const facing=(a,b)=>atan2(b.x-a.x,a.z-b.z);
const inFront=(a,b)=>cos(facing(a,b)-a.yaw)>.69;
const radius=.4,margin=.82,personal=1.92;

function open(room,p,player){
 return p.z<9.02&&room.clear(p.x,p.z,radius)
   &&(!player||distance(p,player)>margin)
   &&!room.readers?.some(other=>distance(p,other)<margin)
}
function path(room,a,b,player){
 const steps=Math.ceil(distance(a,b)/.12);
 for(let i=1;i<=steps;i++){
  const f=i/steps;
  if(!open(room,{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f},player))return false
 }
 return true
}
// Prefer a straight walk, or the center aisle if the player has moved to a
// table. Only use a destination with a clear final sightline for dialogue.
function plan(room,host,player,entry){
 const angle=facing(player,host),goals=[];
 const forward=entry?0:player.yaw;
 for(const a of [angle,forward,forward+.48,forward-.48,forward+.89,forward-.89,angle+.42,angle-.42]){
  const goal={x:player.x+personal*sin(a),z:player.z-personal*cos(a)};
  if(!open(room,goal,player)||!path(room,goal,player))continue;
  if(path(room,host,goal,player))return [goal];
  goals.push(goal)
 }
 for(const goal of goals){
  for(const z of [host.z,goal.z,0]){
   const bend={x:0,z};
   if(path(room,host,bend,player)&&path(room,bend,goal,player))return [bend,goal]
  }
 }
 return []
}
function walk(room,p,state,player,dt,entry){
 const close=distance(p,player)<=personal+.08;
 const direct=close&&canMeet(player,p);
 if(!state.arrived){
  state.age+=dt;state.retry-=dt;
  // Greet once. If the player walks on or defers, the friend waits here.
  if(direct||state.age>8){state.arrived=true;p.speed=0}
  else{
   if(!state.target||distance(state.target,player)>.52||(!state.route.length&&state.retry<=0)){
    state.target={x:player.x,z:player.z};
    state.route=plan(room,p,player,entry);state.retry=.38
   }
   const goal=state.route[0];
   if(goal){
    const d=distance(p,goal),a=facing(p,goal);
    if(d<.039)state.route.shift();
    else{
     const speed=min(2.62,(p.speed||0)+dt*7.5,Math.sqrt(10*d));
     const move=min(d,dt*speed),to={x:p.x+sin(a)*move,z:p.z-cos(a)*move};
     if(path(room,p,to,player)){p.x=to.x;p.z=to.z;p.speed=speed}
     else{p.speed=0;state.route=[]}
    }
   }else p.speed=0
  }
 }
 const angle=state.arrived||!state.route.length?facing(p,player):facing(p,state.route[0]);
 const diff=angle-p.yaw;
 p.yaw+=atan2(sin(diff),cos(diff))*min(1,dt*10);
 if(state.arrived)state.waiting=(state.waiting||0)+dt;
 p.waving=!p.indoorMet&&(!state.arrived?state.age>.15&&state.age<1.5:state.waiting<.36&&direct&&inFront(player,p));
 const stopped=!entry&&!p.indoorMet&&state.arrived&&!player.steer&&!player.viewPreset&&player.speed<.42&&player.y<.22;
 if(stopped&&inFront(player,p)&&inFront(p,player)&&canMeet(player,p))state.pause+=dt;
 else state.pause=0;
 p.indoorReady=state.pause>=.32;
 p.spot=[p.x+sin(p.yaw)*personal,p.z-cos(p.yaw)*personal]
}
export function settleGreeting(host){
 if(!host?.host)return;
 host.indoorMet=true;host.indoorReady=false;host.waving=false;host.speed=0;
 const state=walks.get(host);
 if(state)state.arrived=true
}
export function greetIndoors(s,friend,seconds){
 const e=s.entry,room=e?.room||s.room;
 if(!friend?.host||!room||room.level||s.liftRide||s.meeting||s.mode!=='walk'||s.onBus||s.drone)return;
 let person=friend,player=s;
 if(e){
  if(e.block)return;
  person=e.npcs?.find(p=>p.host&&p.variant===friend.variant);
  if(!person)return;
  if(e.exit){
   if(friend.inside===room.id)Object.assign(person,{x:friend.x,z:friend.z,yaw:friend.yaw,waving:false,speed:0});
   return
  }
  if(e.light!=='green')return;
  player={...landing,y:0,room};
  pending.set(room,person)
 }else if(friend.inside!==room.id)return;
 let state=walks.get(person);
 if(!state||state.room!==room){
  const prior=!e&&pending.get(room);
  if(prior){
   pending.delete(room);
   if(prior.variant===person.variant&&prior.seq===person.seq){
    const {x,z,yaw,speed,waving,spot}=prior;
    Object.assign(person,{x,z,yaw,speed,waving,spot});
    state=walks.get(prior)
   }
  }
  if(!state||state.room!==room)state={room,age:0,pause:0,arrived:!!person.indoorMet};
  walks.set(person,state)
 }
 const dt=max(0,min(.24,seconds)),steps=Math.ceil(dt/.03);
 for(let i=0;i<steps;i++)walk(room,person,state,player,dt/steps,!!e)
}
