// Physics owns each stroke so the WebGL and canvas riders stay in phase.
export function newStroke(){
 return {age:null,cooldown:0,held:false,blocked:false};
}
export function advanceStroke(state,dt,speed,forward,blocked=false){
 const elapsed=Math.max(0,Math.min(.25,dt));
 state.cooldown=Math.max(0,state.cooldown-elapsed);
 if(state.age!==null){
  state.age+=elapsed;
  if(state.age>=.84)state.age=null;
 }
 const explicit=forward&&!state.held;
 state.held=forward;
 if(blocked){state.blocked=true;state.age=null}
 if(!forward||speed>.25)state.blocked=false;
 if(forward&&!blocked&&!state.blocked&&state.age===null&&state.cooldown===0&&
    (explicit||speed>.25&&speed<1.6)){
  state.age=.001;state.cooldown=1.45;
 }
 return state.age===null?0:state.age/.84;
}

// One warning per excursion. Collision checks still stop a wheel immediately.
export function warnSurface(memory,unsafe,now){
 if(!unsafe){
  memory.clearSince??=now;
  if(now-memory.clearSince>=850){memory.warned=false;memory.badSince=null}
  return false;
 }
 if(memory.clearSince!=null&&!memory.warned)memory.badSince=null;
 memory.clearSince=null;
 memory.badSince??=now;
 if(memory.warned||now-memory.badSince<320)return false;
 memory.warned=true;
 return true;
}
