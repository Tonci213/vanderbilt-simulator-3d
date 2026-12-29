import {trafficAt} from './traffic.js';
// Beds are non-verbal; no microphone is used for environmental sound.
let ctx,quad,city,last=-Infinity,hornAt=-60;
function bed(url){
 const gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
 fetch('soundscape/'+url+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>ctx.decodeAudioData(buf)).then(buffer=>{
  const node=ctx.createBufferSource();node.buffer=buffer;node.loop=true;node.connect(gain);node.start(0,Math.random()*buffer.duration)
 }).catch(()=>{});
 return gain.gain
}
function horn(volume){
 const now=ctx.currentTime;
 for(const hz of [401,503]){
  const tone=ctx.createOscillator(),eq=ctx.createBiquadFilter(),level=ctx.createGain();
  tone.type='sawtooth';tone.frequency.setValueAtTime(hz,now);tone.frequency.linearRampToValueAtTime(hz*.987,now+.16);
  eq.frequency.value=1320;eq.Q.value=.35;
  tone.connect(eq).connect(level).connect(ctx.destination);
  level.gain.setValueAtTime(0,now);level.gain.linearRampToValueAtTime(volume,now+.014);
  level.gain.setValueAtTime(volume*.87,now+.109);level.gain.linearRampToValueAtTime(0,now+.17);
  tone.start(now);tone.stop(now+.19)
 }
}
let silent=true;
export const campusSound={
 init(ac){if(!ac||ctx===ac)return;ctx=ac;quad=bed('quad28');city=bed('city28')},
 silent(){if(!ctx||silent)return;silent=true;last=-Infinity;for(const p of [quad,city]){p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(0,ctx.currentTime,.024)}},
 update(s,npcs,on,speaking){
  if(!ctx)return;
  if(!on)return this.silent();
  const now=ctx.currentTime;if(now-last<.125)return;last=now;silent=false;
  const {distance,speed,horn:beep,road}=trafficAt(s.x,s.z);
  const density=(npcs||[]).reduce((v,p)=>v+Math.max(0,1-Math.hypot(p.x-s.x,p.z-s.z)/36),0);
  const day=s.climate?.period==='night'?.44:1,inside=s.room||s.entry||s.liftRide;
  const trim=(speaking?.25:1)*(s.drone?.36:s.onBus?.38:1);
  const crowd=inside?.027:Math.min(.53,.072+density*.047)*day;
  const pass=Math.max(0,1-distance/54);
  const cars=inside?.009:Math.min(.69,(road?.22:.046)+pass*(.24+.023*speed))*(.54+.46*day);
  quad.setTargetAtTime(crowd*trim,now,.29);city.setTargetAtTime(cars*trim,now,.23);
  if(beep&&!inside&&now-hornAt>15&&distance<52){hornAt=now;horn((.011+.045*pass)*trim)}
 }
};

