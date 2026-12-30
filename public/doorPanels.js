import {communityFacade} from './communityFacades.js';
import * as T from './three.module.min.js';
import {streetDoor,buildingPlaques} from './frontage.js';

// A single atlas, both for the bronze lintel signs and the smaller secondary
// doors. Pack each caption into one cell so all signs share a single draw.
export function doorPanels(g,records,lots,{box,node,group,canvas}){
 const signs=buildingPlaques(lots);
 const doors=records.map(streetDoor).filter(Boolean);
 const captions=[...new Set([...signs,...doors].map(v=>v.name).filter(Boolean))];
 const columns=4,rows=Math.ceil(captions.length/columns);
 const map=canvas(columns*512,rows*56,(c,w,h)=>{
   c.fillStyle='#1d302f';c.fillRect(0,0,w,h);
   captions.forEach((name,i)=>{
     const x=(i%columns)*512,y=Math.floor(i/columns)*56;
     c.font='bold 33px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
     c.fillStyle='#fff2cf';c.fillText(name,x+256,y+29,479);
     c.fillStyle='#dfa952';for(const v of [4,50])c.fillRect(x+9,y+v,494,2)
   })
 });
 const mat=new T.MeshLambertMaterial({map});
 function sign(b,name,width,y,z,height,curve){
   const geo=new T.PlaneGeometry(1,1,curve?16:1),uv=geo.attributes.uv,i=captions.indexOf(name);
   if(curve){
     // The lot scales the two horizontal axes separately. Conform both
     // the backing and the lettering to the same elliptical brick face.
     const bend=(shape,w)=>{
       const pos=shape.attributes.position;
       for(let j=0;j<pos.count;j++){
         const u=w*pos.getX(j)/curve.rx;
         pos.setZ(j,pos.getZ(j)+curve.rz*(Math.sqrt(1-u*u)-1));
       }
       shape.computeVertexNormals();
       return shape
     };
     node(b,bend(new T.BoxGeometry(1,1,.17,16),width+.08),0x3c3227,0,y,z-.074,width+.08,height+.055,1);
     bend(geo,width);
   }else box(b,0x3c3227,0,y,z-.074,width+.08,height+.055,.17);
   for(let j=0;j<uv.count;j++){
     uv.setXY(j,(i%columns+.008+.984*uv.getX(j))/columns,1-(Math.floor(i/columns)+.035+.93*(1-uv.getY(j)))/rows);
   }
   node(b,geo,mat,0,y,z+.017,width,height,1)
 }
 for(const p of signs){
   const b=group(g,p.x,p.z,p.a);
   sign(b,p.name,p.width,p.y,.06,p.height,p.curve)
 }
 // Door leaves, a light above the transom and limestone surrounds are
 // baked into a single tile. A shallow 3D frame anchors it against brick.
 const door=new T.MeshLambertMaterial({map:canvas(384,440,(c,w,h)=>{
   const fill=(paint,x,y,l,d)=>{c.fillStyle=paint;c.fillRect(x,y,l,d)};
   fill('#caba9e',0,0,w,h);fill('#453633',21,13,342,427);
   for(const x of [33,198]){
     const sky=c.createLinearGradient(0,0,0,412);
     sky.addColorStop(0,'#90a6ac');sky.addColorStop(.43,'#3a5361');sky.addColorStop(.67,'#13272e');sky.addColorStop(1,'#273e3c');
     fill(sky,x,24,153,59);fill('#7c593e',x,94,153,340);
     fill(sky,x+8,104,137,268);fill('#2d2826',x+8,159,137,8);
     fill('#d5b973',x===33?161:217,229,6,67);fill('#b3a397',x,409,153,22);
   }
 })});
 const tile=new T.PlaneGeometry();
 for(const p of doors){
   const b=group(g,p.x,p.z,Math.atan2(p.nx,p.nz)),h=p.height-.42;
   function framedDoor(){
     box(b,0x998770,0,h/2,.068,p.width+.02,h,.17);
     node(b,tile,door,0,h/2,.163,p.width,h,1);
     box(b,0xdfd0b6,0,h+.08,.105,p.width*1.1,.16,.38);
   }
   if(p.id){communityFacade(g,b,p,{box,group,sign,framedDoor});continue}
   framedDoor();
   if(p.name)sign(b,p.name,Math.min(3.86,p.len-.08),h+.225,.325,Math.min(.375,p.width*.159))
 }
}
