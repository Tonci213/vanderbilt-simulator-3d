// Ground detail in metres, oriented to the 293 N Walkway and the hall.
// Vanderbilt FIS paved polygons supply curb radii, islands, plazas and paths.
// Painted lane widths are visual estimates within the measured road surface.
import {paintCampusGrounds} from './grounds21.js';
import {bridgeXY} from './bridge.js';
import {byId,localToWorld} from './geography.js';
import {crosswalks,pave} from './campusData.js';
export const axis=-Math.atan2(2.3,19.4);
const {sin,cos,hypot}=Math;
export function intersection(x,z){
 const [cx,cz]=bridgeXY(0);
 const u=(x-cx)*cos(axis)-(z-cz)*sin(axis),v=(x-cx)*sin(axis)+(z-cz)*cos(axis);
 return (u>-18&&u<12&&v>-66&&v<73)||(u>=12&&u<88&&v>-20&&v<-5);
}
// The linked segment on the refuge island is a sidewalk, not a crosswalk.
export const stripes=crosswalks.map(l=>l[0][0]===364.1&&l[0][1]===52.3?l.slice(1):l);
export const curbs=[
 [[-8.2,-27.1],[-8,-46.6],[-10.2,-46.6],[-10.4,-46.4],[-10.5,-18],[-9.6,-15.8],[-8.9,-15.4],[-8.2,-15.9],[-8.2,-23.4]],
 [[-16.6,-49],[-16.4,-11],[-14.5,-8.7],[-10.5,-6.5],[-9.3,-5.2],[-8.2,-2.8],[-7.9,1.2],[-8.4,69]],
 [[11,-27],[10.9,-49.5],[7.7,-56.9],[7.7,-68]],
 [[11,-23.7],[11,-22.6],[11.6,-20.7],[13.8,-19.3],[16.8,-18.3],[46.5,-17.7],[92,-17.5]],
 [[7.1,69],[7.4,4],[7.7,1.8],[8.7,-1.2],[10.5,-3.7],[11.4,-4.3]],
 [[15,-6.12],[15.7,-6.4],[17.5,-6.6],[66.5,-6.5],[69.5,-5.6],[71.4,-3.9],[72.3,-1.7],[72.3,5],[71.9,6],[72.1,53]],
 [[79.4,52],[78.6,2.8],[78.9,-.9],[80.8,-4.1],[82.7,-5.9],[84.4,-6.4],[92,-6.4]]
];
export function lanePaint(polygon){
 const white='#edeae2',yellow='#eab54e';
 function band(x,z,u,v,width,paint=white){
  const k=width/2/hypot(u-x,v-z),a=(v-z)*k,b=(x-u)*k;
  polygon([[x+a,z+b],[x-a,z-b],[u-a,v-b],[u+a,v+b]].map(p=>bridgeXY(...p)),paint)
 }
 for(const i of [-.155,.155]){
  band(-.31+i,72,-.31+i,-2,.117,yellow);
  band(-.31+i,-25.5,-.19+i,-66,.117,yellow);
  band(16,-12.61+i,88,-12.02+i,.115,yellow);
 }
 for(const u of [-4.17,3.52]){
  for(let v=-64;v<-30;v+=10)band(u,v,u,v+3,.13);
  for(let v=18;v<70;v+=10)band(u,v,u,v+3,.13);
  band(u,15,u,0,.13);
  band(u,-32,u,-26.8,.13)
 }
 band(7.18,-50,7.18,-27,.14);
 band(15.55,-15.45,32,-15.3,.126);
 for(let u=35;u<67;u+=9)band(u,-15.3,u+3,-15.27,.13);
 band(-7.8,-27.55,-.44,-27.55,.47);
 band(-.17,-1.2,8.29,-1.2,.46);
 band(16,-18,16,-12.9,.46);
 // Pavement at the southbound stem and the northbound right-turn pocket.
 for(const u of [-6.12,-2.29,1.63,5.38]){
  const d=u<0?1:-1,v=d>0?-37:9;
  band(u,v-d*1.48,u,v+d*.84,.21);
  polygon([[-.68,.57],[0,1.93],[.68,.57]].map(([x,z])=>bridgeXY(u+x,v+z*d)),white)
 }
 band(9,-34,9,-31.8,.23);band(9,-31.8,9.5,-31.2,.23);band(9.5,-31.2,10,-31.2,.23);
 polygon([[9.4,-31.9],[10.57,-31.2],[9.4,-30.5]].map(p=>bridgeXY(...p)),white);
 for(const [u,v,r] of [[-9.27,-25.17,.59],[11.65,-25.17,.59],[13.15,-19.79,1.22],[13.08,-4.42,1.22]]){
  band(u,v-r*.5,u,v+r*.5,r>.8?2.05:.95,'#c79160');
 }
}
export function gardenBeds(draw){
 const p=byId.alumni;
 for(const s of [-1,1]){
  const shape=[[8.35,16.04],[15.43,16.04],[15.75,16.62],[15.34,17.77],[9.71,17.77],[8.35,17.21]];
  draw(shape.map(([u,v])=>localToWorld(p,u*s,v)),'#594033');
 }
}
export const tiles=[[305,-16,160],[11,-416,82]];
export function districtSurface(canvas,quality){
 return tiles.map(([left,north,span],idx)=>{
  const res=(idx===0?2048:1536)*(quality===0?.75:1);
  return canvas(res,res,(c,w)=>{
   c.scale(w/span,w/span);c.translate(-left,-north);
   c.fillStyle='#829d50';c.fillRect(left,north,span,span);
   if(idx===1)paintCampusGrounds(c,true);
   function path(r){c.moveTo(...r[0]);for(let i=1;i<r.length;i++)c.lineTo(...r[i]);c.closePath()}
   function polygon(r,col){c.fillStyle=col;c.beginPath();path(r);c.fill()}
   const colors={athletic:'#65905a',parking:'#838381',street:'#62646a',drive:'#898783',sidewalk:'#d4cab9',brick:'#ad6b50'};
   for(const [kind,tone] of Object.entries(colors)){
    const hard=kind==='street'||kind==='drive';
    for(const rings of pave[kind]){
     const b=rings[0];
     if(b.every(([x])=>x<left)||b.every(([x])=>x>left+span)||b.every(([,z])=>z<north)||b.every(([,z])=>z>north+span))continue;
     c.beginPath();rings.forEach(path);
     c.lineJoin='round';c.lineWidth=hard?.35:.159;c.strokeStyle=hard?'#ada9a2':'#958871';c.stroke();c.fillStyle=tone;c.fill('evenodd');
     if(kind!=='sidewalk'&&kind!=='brick')continue;
     c.save();c.clip('evenodd');
     const origin=idx?byId.alumni:{x:bridgeXY(0)[0],z:bridgeXY(0)[1],a:axis};
     c.translate(origin.x,origin.z);c.rotate(-origin.a);
     c.lineWidth=.047;c.strokeStyle='#64594c70';c.beginPath();
     for(let j=-50;j<50;j++){
      const d=j*2.35;
      c.moveTo(d,-100);c.lineTo(d,100);
      c.moveTo(-100,d+.92);c.lineTo(100,d+.92);
     }
     c.stroke();c.restore();
    }
   }
   if(idx){
    gardenBeds(polygon);
    // Dark edge under the raised terrace. The path fork remains visible beyond it.
    c.translate(byId.alumni.x,byId.alumni.z);c.rotate(-byId.alumni.a);
    for(let j=0;j<8;j++){c.fillStyle='#372c2409';c.fillRect(-15.24-j*.1,4.6,30.48+j*.2,4.85+j*.29)}
   }else{
    c.save();c.translate(...bridgeXY(0));c.rotate(-axis);
    // Indicate worn asphalt and the drain strips, without obscuring crosswalks.
    for(let u of [-6.1,-2.35,1.55,5.34]){
     for(let k of [-.85,.85]){
      const x=u+k,grad=c.createLinearGradient(x-.48,0,x+.48,0);
      grad.addColorStop(0,'#312b2200');grad.addColorStop(.5,'#312b221b');grad.addColorStop(1,'#312b2200');
      c.fillStyle=grad;c.fillRect(x-.48,-72,.96,156);
     }
    }
    for(let l of curbs){
     c.beginPath();c.moveTo(...l[0]);for(let a of l.slice(1))c.lineTo(...a);
     c.lineWidth=.45;c.strokeStyle='#aea99c';c.stroke();c.lineWidth=.24;c.strokeStyle='#7f7972';c.stroke();
    }
    for(let j=0;j<14;j++){
     c.fillStyle='#25171206';c.fillRect(-26.7,-1.88-j*.175,69.5,3.76+j*.35);
    }
    c.restore();
    c.lineCap='butt';c.setLineDash([.59,.67]);c.strokeStyle='#eeebe2';c.lineWidth=2.6;
    for(const line of stripes){
     c.beginPath();c.moveTo(...line[0]);for(let a of line.slice(1))c.lineTo(...a);c.stroke()
    }
    c.setLineDash([]);lanePaint(polygon)
   }
  });
 });
}
