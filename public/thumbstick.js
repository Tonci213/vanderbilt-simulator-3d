// Continuous movement relative to the camera. The other hand can orbit independently.
export function vector(dx,dy,r){
 const d=Math.hypot(dx,dy);
 // Keep the thumb travel comfortable even when the touch target grows on tablets.
 const fullTravel=Math.min(22,r*.8),deadZone=Math.min(1.5,fullTravel*.07);
 if(!(fullTravel>0&&d>deadZone))return {x:0,y:0};
 const speed=Math.min(1,(d-deadZone)/(fullTravel-deadZone));
 return {x:dx/d*speed,y:-dy/d*speed};
}
export function makeStick(el,{admit,advance,turn}){
 let pointer=null,origin=null,x=0,y=0;
 const pad=el.firstElementChild;
 function reset(){
  const prev=pointer;
  pointer=null;origin=null;x=y=0;
  pad.style.transform='';el.classList.remove('engaged');
  try{if(prev!==null&&el.hasPointerCapture?.(prev))el.releasePointerCapture(prev)}catch{}
 }
 function move(e){
  if(pointer!==e.pointerId)return;
  if(!admit())return reset();
  advance();if(pointer!==e.pointerId||!admit())return reset();
  const b=origin||el.getBoundingClientRect(),r=b.width*.30;
  const v=vector(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2,r);
  x=v.x;y=v.y;
  pad.style.transform='translate3d('+x*r+'px,'+(-y*r)+'px,0)'
 }
 el.onpointerdown=e=>{
  if(pointer!==null||!admit()||e.button!==0)return;
  e.preventDefault();turn();advance();
  if(!admit())return;
  pointer=e.pointerId;origin=el.getBoundingClientRect();try{el.setPointerCapture?.(pointer)}catch{}el.classList.add('engaged');move(e)
 };
 el.onpointermove=move;
 function end(e,commit=false){if(pointer!==e.pointerId)return;if(commit&&admit())advance();if(pointer===e.pointerId)reset()}
 el.onpointerup=e=>end(e,true);el.onpointercancel=el.onlostpointercapture=e=>end(e);
 window.addEventListener('pointerup',e=>end(e,true),true);
 window.addEventListener('pointercancel',e=>end(e),true);
 window.addEventListener('pointermove',e=>{if(pointer===e.pointerId&&!el.hasPointerCapture?.(pointer)&&!el.contains?.(e.target))move(e)});
 el.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('blur',reset);
 window.addEventListener('orientationchange',reset);
 window.addEventListener('pagehide',reset);
 document.addEventListener('visibilitychange',reset);
 return {get x(){return x},get y(){return y},get held(){return pointer!==null},reset}
}

// A finger drifting through a small inter-button gap keeps its original direction.
export function heldDirection(target,previous,x,y,r,slop=12){
 if(target)return target;
 return x>=r.left-slop&&x<=r.right+slop&&y>=r.top-slop&&y<=r.bottom+slop?previous:''
}

export const dpadIds=['ArrowUp','ArrowUpRight','ArrowRight','ArrowDownRight','ArrowDown','ArrowDownLeft','ArrowLeft','ArrowUpLeft'];
export function dpadAt(target,x,y,r,slop=12){
 if(dpadIds.includes(target))return target;
 if(x<r.left-slop||x>r.right+slop||y<r.top-slop||y>r.bottom+slop)return '';
 const dx=(x-(r.left+r.right)/2)/Math.max(1,(r.right-r.left)/2),dy=(y-(r.top+r.bottom)/2)/Math.max(1,(r.bottom-r.top)/2);
 if(Math.abs(dx)<.29&&Math.abs(dy)<.29)return '';
 return dpadIds[(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8]
}
export function dpadVector(values){
 let x=0,y=0;for(const id of new Set(values)){const i=dpadIds.indexOf(id);if(i<0)continue;x+=Math.round(Math.sin(i*Math.PI/4));y+=Math.round(Math.cos(i*Math.PI/4))}
 const n=Math.max(1,Math.hypot(x,y));return {x:x/n,y:y/n}
}
