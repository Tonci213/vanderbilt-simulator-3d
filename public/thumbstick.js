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
 let pointer=null,x=0,y=0;
 const pad=el.firstElementChild;
 function reset(){
  const prev=pointer;
  pointer=null;x=y=0;
  pad.style.transform='';el.classList.remove('engaged');
  if(prev!==null&&el.hasPointerCapture(prev))el.releasePointerCapture(prev)
 }
 function move(e){
  if(pointer!==e.pointerId)return;
  if(!admit())return reset();
  const b=el.getBoundingClientRect(),r=b.width*.30;
  const v=vector(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2,r);
  x=v.x;y=v.y;
  pad.style.transform='translate3d('+x*r+'px,'+(-y*r)+'px,0)'
 }
 el.onpointerdown=e=>{
  if(pointer!==null||!admit()||e.button!==0)return;
  e.preventDefault();turn();advance();
  if(!admit())return;
  pointer=e.pointerId;el.setPointerCapture(pointer);el.classList.add('engaged');move(e)
 };
 el.onpointermove=move;
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(pointer===e.pointerId)reset()
 };
 el.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('blur',reset);
 window.addEventListener('resize',reset);
 window.addEventListener('pagehide',reset);
 document.addEventListener('visibilitychange',reset);
 return {get x(){return x},get y(){return y},get held(){return pointer!==null},reset}
}
