// Free-tour pickup only. Stage the empty cart at the side of the entrance,
// leaving the centre line clear for a walking group and the uphill drive.
import {gateStart,oldGymGate,localToWorld,obstacles,inside} from './geography.js';
import {cartFits} from './party.js';
import {icon} from './icons.js';

const [x,z]=localToWorld(oldGymGate,-3.05,6.15);
const face=gateStart.yaw+.37;
export const pickupCart=Object.freeze({x,z,y:0,face,yaw:face,mode:'vandy',parked:true,size:2.1,top:2.08});
const body=Object.assign([x,z,1.64,4.04,-face],{
 id:'gateCart',c:Math.cos(face),s:-Math.sin(face),radius:2.22,h:2.08
});
const distance=s=>Math.hypot(s.x-x,s.z-z);
function parkBody(enabled){
 const i=obstacles.indexOf(body);
 if(enabled&&i<0)obstacles.push(body);
 else if(!enabled&&i>=0)obstacles.splice(i,1)
}
// Do not collide with the very same cart while checking if the player's
// pickup position is clear. Always restore the obstacle during confirmation.
export function requestFits(s,people){
 const i=obstacles.indexOf(body);
 if(i<0)return cartFits(s,people);
 obstacles.splice(i,1);
 try{return cartFits(s,people)}finally{obstacles.splice(i,0,body)}
}
export function createCartStop(s,tr,request){
 const pin=document.createElement('button');
 pin.id='gateCart24';pin.type='button';pin.hidden=true;
 pin.innerHTML=icon('cart')+'<span>Vandy Cart</span>';
 document.getElementById('hud').append(pin);
 let used=false,description='';
 pin.onclick=()=>{if(s.gateCart&&s.mode==='walk')request()};
 function update(free){
  if(!free)used=false;
  else if(s.mode==='vandy')used=true;
  const show=free&&!used&&!s.room&&!s.entry&&!s.onBus&&distance(s)<90;
  if(show&&!s.gateCart&&inside(body,s.x,s.z,.5))return;
  if(!show)pin.hidden=true;
  if(!!s.gateCart===show&&(!show||obstacles.includes(body)))return;
  s.gateCart=show?pickupCart:null;
  parkBody(show)
 }
 function label(engine){
  const pt=s.gateCart&&s.mode==='walk'&&!s.drone&&distance(s)<18&&engine.project(x,2.17,z);
  if(!pt||pt.x<0||pt.x>innerWidth||pt.y<60||pt.y>innerHeight-90){pin.hidden=true;return}
  const text=tr('Request Vandy Cart','Panggil Vandy Cart','Pedir Vandy Cart');
  if(text!==description){
   description=pin.title=text;pin.setAttribute('aria-label',text)
  }
  const margin=innerWidth<620?50:64;
  const left=Math.max(margin,Math.min(innerWidth-margin,pt.x));
  pin.style.left=Math.round(left)+'px';pin.style.top=Math.round(pt.y)+'px';
  pin.style.setProperty('--tip-offset',Math.round(Math.min(margin-17,Math.max(17-margin,pt.x-left)))+'px');
  pin.hidden=false
 }
 return {label,update}
}
