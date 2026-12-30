import {kirklandSteps} from './kirklandSteps.js';
import {libraryFrame,libraryEntries,libraryRails} from './libraryFrame.js';
import {wyattWalks} from './wyattWalks.js';
import {alumniHall} from './alumni.js';
import * as THREE from './three.module.min.js';
import {cores} from './campusData.js';

// Reusable architectural details. One world unit is approximately a metre.
const palette = new Map();
const limestone = 0xe3d3b7, highlight = 0xf2e4cd, trimShadow = 0x9c8b74,
      metal = 0x344044, slate = 0x595e61, bronze = 0x755033, pane = 0x28383e;
const unitCube = new THREE.BoxGeometry();
const cylinder = new THREE.CylinderGeometry(1,1,1,12);
const flat = new THREE.PlaneGeometry();
const ball = new THREE.SphereGeometry(1,12,8);

function material(key) {
  if (key && key.isMaterial) return key;
  if (!palette.has(key)) palette.set(key, new THREE.MeshLambertMaterial({color:key}));
  return palette.get(key);
}
function surface(name, w, h, paint) {
  if (palette.has(name)) return palette.get(name);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  paint(ctx,w,h);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshLambertMaterial({ map, name });
  palette.set(name, m);
  return m;
}
function masonry(base) {
  return surface('brick'+base, 512,512, ctx=>{
    // A staggered, weathered brick bond, baked into one tile per clay color.
    let seed = 782;
    const next = ()=> (seed = seed * 16807 % 2147483647)/2147483647;
    ctx.fillStyle = base; ctx.fillRect(0,0,512,512);
    ctx.fillStyle = 'rgba(236,215,185,.29)'; ctx.fillRect(0,0,512,512);
    for(let r=0;r<32;r++)for(let c=-1;c<16;c++){
      const u = c*32+(r%2)*16, v = r*16;
      ctx.fillStyle = base; ctx.fillRect(u,v,31,15);
      ctx.fillStyle = next()<.48 ? 'white' : '#351700';
      ctx.globalAlpha = next()*.13;
      ctx.fillRect(u,v,31,15);ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(40,14,8,.18)';ctx.fillRect(u,v,31,1.5);
    }
    for(let i=0;i<12500;i++) {
      ctx.fillStyle = next()<.5?'rgba(248,230,192,.14)':'rgba(0,0,0,.1)';
      ctx.fillRect(next()*512,next()*512,next()*4,1.2);
    }
  });
}
function glazing(n, rows=2, light=false) {
  const m = surface('window'+n+'/'+rows+'/'+light,256,256, (c,w,h)=>{
    const g=c.createLinearGradient(0,0,65,h);
    g.addColorStop(0,'#1d252c');g.addColorStop(.1,'#495d71');
    g.addColorStop(.47,'#678092');g.addColorStop(.49,'#41545b');
    g.addColorStop(1,'#202d38');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#b3c7ca35';c.beginPath();c.moveTo(0,76);c.lineTo(w,131);
    c.lineTo(w,200);c.lineTo(0,120);c.fill();
    const frame = light?'#e9e0ce':'#98725b';
    function mullion(x,y,a,b){
      c.fillStyle='#1f191780';c.fillRect(x-2,y+3,a+5,b+4);
      c.fillStyle=frame;c.fillRect(x,y,a,b);
    }
    for(let i=0;i<n;i++){
      const x=i*w/n;
      if(i%2===0){c.fillStyle='#11171d28';c.fillRect(x,0,w/n,h);}
      mullion(x-4,0,8,h);mullion(x+w/n/2-1,0,2,h);
    }
    for(let j=0;j<=rows;j++)mullion(0,j*h/rows-2,w,4);
    mullion(0,h*.49,w,7);
    c.strokeStyle=frame;c.lineWidth=12;c.strokeRect(0,0,w,h);
    c.fillStyle='rgba(16,11,3,.22)';c.fillRect(0,0,w,12);
  });
  m.name='glass';m.emissiveMap=m.map;
  return m;
}
function dial() {
  return surface('clock',512,512,(c)=>{
    c.translate(256,256);
    c.fillStyle='#16212b';c.fillRect(-256,-256,512,512);
    c.strokeStyle='#cfaf72';c.lineWidth=8;
    c.beginPath();c.arc(0,0,244,0,Math.PI*2);c.stroke();
    c.textBaseline='middle';c.textAlign='center';
    c.font='bold 46px Georgia,serif';
    for(let i=0;i<60;i++){
      c.fillStyle='#f5dca0';c.fillRect(-2,-229,4,i%5===0?17:8);
      if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-177);
      c.rotate(Math.PI/30);
    }
    for(const [angle,len] of [[-1.0,120],[1.047,170]]){
      c.save();c.rotate(angle);c.fillStyle='#fff2ca';c.beginPath();c.moveTo(-6,37);
      c.lineTo(-10,-len+24);c.lineTo(0,-len);c.lineTo(10,-len+24);c.lineTo(6,37);
      c.strokeStyle='#0c0d0e';c.lineWidth=6;c.stroke();c.fill();c.restore();
    }
    c.fillStyle='#dfba71';c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.fill();
  });
}
function inscription(text, bg='#dccdb2', fg='#594535') {
  return surface('type'+text,1024,64,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.fillStyle=fg;c.font='bold 44px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    let i=0;
    for(const s of text)c.fillText(s,w*(++i)/(text.length+1),h*.54);
  });
}

// Explicit local frames let the same elevation be reused on all four sides.
export function landmark(type, w, d) {
  const building = new THREE.Group();
  building.name=type;
  let frame=building;
  const hw=w/2, hd=d/2;
  // The outer group is fitted independently to each surveyed footprint in
  // world.js. Preserve the real aspect of round and square roof features.
  function metricFrame(x,z) {
    const detail=new THREE.Group();
    detail.position.set(x,0,z);
    detail.scale.set(w/cores[type].w,1,d/cores[type].d);
    building.add(detail);
    return detail;
  }
  const brick=masonry(({kirkland:'#ac5140',alumni:'#934f3d',library:'#81503e',wyatt:'#914d38'})[type]);
  function side(x,z,yaw,fn){
    const parent=frame;
    frame=new THREE.Group();frame.position.set(x,0,z);frame.rotation.y=yaw;
    parent.add(frame);fn();frame=parent;
  }
  function put(g,m,x,y,z,a=1,b=1,c=1){
    const mesh=new THREE.Mesh(g,material(m));mesh.position.set(x,y,z);
    mesh.scale.set(a,b,c);frame.add(mesh);return mesh;
  }
  function box(m,x,y,z,a,b,c){return put(unitCube,m,x,y,z,a,b,c);}
  function plate(m,x,y,z,a,b){return put(flat,m,x,y,z,a,b);}
  function col(m,x,y,z,r,h){return put(cylinder,m,x,y,z,r,h,r);}
  function globe(m,x,y,z,r){return put(ball,m,x,y,z,r,r,r);}
  function wall(x,y,z,a,b,c,m=brick) {
    const g = unitCube.clone();
    const p = g.attributes.position, normal=g.attributes.normal,uv=g.attributes.uv;
    for(let j=0;j<p.count;j++){
      const nx=normal.getX(j),ny=normal.getY(j),nz=normal.getZ(j);
      uv.setXY(j, (ny ? p.getX(j)*a+x : nz*(p.getX(j)*a+x)-nx*(p.getZ(j)*c+z))/4,
        (ny ? p.getZ(j)*c+z : p.getY(j)*b+y)/4);
    }
    put(g,m,x,y,z,a,b,c);
  }
  function rod(m,x1,y1,z1,x2,y2,z2,r){
    const dir = new THREE.Vector3(x2-x1,y2-y1,z2-z1);
    col(m,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,dir.length())
      .quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  }
  function tier(x,y,z,a,b,c,m=limestone) {
    box(trimShadow,x,y-b*.48,z,a-.06,.075,c-.06);
    box(m,x,y,z,a,b,c);
    box(highlight,x,y+b*.47,z,a+.09,.06,c+.09);
  }
  function faceShape(shape,m,x,y,z,depth){
    const geom=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:6});
    return put(geom,m,x,y,z);
  }
  // The outer and inner curves share a spring line.
  function arch(x,y,z,r,h,t,m,depth=.10,pointed=true){
    const s=new THREE.Shape();
    function half(rad, height, sign) {
      if(pointed) s.quadraticCurveTo(sign*rad*.89,height*.42,0,height);
      else s.quadraticCurveTo(sign*rad,height,0,height);
    }
    s.moveTo(-r,0);half(r,h,-1);
    s.quadraticCurveTo(pointed?r*.89:r,pointed?h*.42:h,r,0);
    if(t>0) {
      r-=t;h-=t*1.17;
      s.lineTo(r,0);half(r,h,1);
      s.quadraticCurveTo(pointed?-r*.89:-r,pointed?h*.42:h,-r,0);
    }
    s.closePath();
    return faceShape(s,m,x,y,z,depth);
  }
  function windowBay(x,y,z,a,b,n=2,isGothic=false,light=true,rows=2) {
    box(trimShadow,x,y+b*.5,z+.027,a+.18,b+.17,.07);
    box(limestone,x,y+b*.5,z+.074,a+.13,b+.10,.065);
    plate(glazing(n,rows,light),x,y+b*.5,z+.112,a-.06,b-.05);
    box(highlight,x,y-.012,z+.103,a+.29,.115,.23);
    if (!isGothic) {
      box(limestone,x,y+b+.04,z+.084,a+.22,.13,.16);
      if(n>1&&a>1.45)for(let j=1;j<n;j++)box(limestone,x-a*.5+j*a/n,y+b*.5,z+.134,.085,b,.12);
    } else {
      arch(x,y+b,z+.043,a*.5+.02,.33,0,0x4e6373,.06);
      arch(x,y+b,z+.10,a*.5+.19,.55,.15,limestone,.14);
      box(trimShadow,x,y+b,z+.135,a,.055,.06);
    }
  }
  function door(x,y,z,a,b,light=false){
    const accent=light?highlight:bronze;
    box(limestone,x,y+b/2,z+.036,a+.38,b+.15,.12);
    box(pane,x,y+b/2,z+.126,a+.13,b,.074);
    for(const i of [-1,1]){
      const xx=x+i*a*.247;
      box(accent,xx,y+b/2,z+.175,a*.48,b-.07,.065);
      plate(glazing(1,3,light),xx,y+b*.62,z+.212,a*.35,b*.62);
      box(light?limestone:0x513323,xx,y+b*.155,z+.213,a*.338,b*.19,.028);
      box(0xd4ac65,x+i*.11,y+b*.44,z+.26,.038,.34,.08);
    }
    box(highlight,x,y+b+.06,z+.11,a+.47,.17,.24);
  }
  function stairs(width,height,z,len,count,rails=false){
    const rise=height/count,run=len/count;
    for(let j=0;j<count;j++){
      const h=height-j*rise, zz=z+run*(.5+j);
      box(0xb9a990,0,h*.5,zz,width,h,run+.004);
      box(limestone,0,h-.02,zz+.024,width+.04,.07,run+.055);
    }
    if(rails)for(const sign of [-1,1]){
      const x=sign*(width*.5-.17);
      rod(metal,x,height+.83,z,x,.83,z+len,.042);
      for(let k=0;k<=4;k++)col(metal,x,height*(1-k/4)+.38,z+len*k/4,.035,.9);
    }
  }
  function parapet(x,y,z,a,c,step=1.65,tall=.62) {
    tier(x,y,z,a,.26,c);
    for(const s of [-1,1]) {
      const count=Math.max(2,Math.round((a-.72)/step)), gaps=Math.max(2,Math.round((c-.72)/step));
      for(let i=0;i<=count;i++){
        const xx=x+(i/count-.5)*(a-.73),zz=z+s*(c/2-.28);
        const h=i===0||i===count?tall*1.25:tall;
        box(limestone,xx,y+h/2+.08,zz,.78,h,.49);
        box(highlight,xx,y+h+.1,zz,.9,.12,.57);
      }
      for(let i=1;i<gaps;i++)box(limestone,x+s*(a/2-.29),y+tall/2+.1,z+(i/gaps-.5)*(c-.72),.51,tall,.79);
      box(limestone,x+s*(a/2-.26),y-.25,z,.48,.66,c);
      box(limestone,x,y-.25,z+s*(c/2-.26),a,.66,.48);
    }
    box(slate,x,y+.14,z,a-1,.045,c-1);
  }
  function otherFaces(start,spacing,floors,winWidth,winHeight,step,gothic=false,light=true) {
    // West, east and rear elevations with regular recessed bays.
    function row(length){
      const count=Math.floor((length-.5)/step);
      for(let j=0;j<count;j++){
        const x=(j-(count-1)/2)*step;
        for(let k=0;k<floors;k++)
          windowBay(x,start+spacing*k,0,winWidth,winHeight,gothic?1:2,gothic,light,3);
      }
    }
    side(0,-hd,Math.PI,()=>row(w));
    for(const sign of [-1,1])side(sign*hw,0,sign*Math.PI/2,()=>row(d));
  }
  if(type==='kirkland') {
    // The front steps end about 14.8 m from the footprint centre. Keep
    // the projecting stone entrance between the two recessed landings.
    const mid=13.5, z=hd+3.08, centre=z-2.79;
    const scaled=new THREE.Group();building.add(scaled);frame=scaled;scaled.scale.y=1.16;
    wall(0,6.83,0,w,13.66,d);
    box(0x998e81,0,1,0,w+.06,2,d+.065);
    for(let course=1;course<6;course++)box(0x766e67,0,course*.328,hd+.04,w,.021,.026);
    parapet(0,13.74,0,w+.14,d+.14);
    box(0x998e81,0,.967,centre,mid+.08,1.934,5.65);
    for(let course=1;course<6;course++)box(0x766e67,0,course*.328,z+.04,mid,.021,.026);
    wall(0,8.07,centre,mid,14.06,5.58);
    parapet(0,15.14,centre,mid+.2,5.78,1.72,.7);
    for(const y of [1.92,6.01,10.08,12.96]){
      tier(0,y,0,w+.32,y===10.08?.43:y===12.96?.56:.19,d+.32);
      tier(0,y+(y>4?1.08:0),centre,mid+.38,y===10.08?.55:.20,5.96);
    }
    otherFaces(2.48,3.85,3,1.12,2.16,3.25,true,false);
    for(const s of [-1,1]){
      for(const x of [11.6,14.26,15.66,18.76]){
        for(let i=0;i<3;i++)windowBay(x*s,2.47+i*3.88,hd,1.02,2.23,1,true,true,3);
        windowBay(x*s,.43,hd+.04,.87,.83,1,false,false);
      }
      for(const j of [0,1,2]){
        for(const x of [4.08,5.6])windowBay(s*x,[2.74,7.66,11.7][j],z,1.17,[2.74,2.58,1.92][j],1,true,true,3);
        if(j>0)windowBay(s*.77,[0,7.66,11.7][j],z,1.17,j===1?2.58:1.92,1,true,true,3);
      }
      wall(s*(hw-.3),6.77,hd-.06,.65,13.25,.51);
      for(const y of [2,6,10,13.43])box(limestone,s*(hw-.3),y,hd+.01,.77,.34,.72);
    }
    // Renovated limestone name band, stepped reveals and ogee caps.
    // https://www.centricarchitecture.com/assets/images/work/prj-89/00740_004.jpg
    // https://news.vanderbilt.edu/files/21.jpg
    tier(0,11.164,z+.122,13.61,.645,.343);
    plate(inscription('KIRKLAND HALL','#e3d3b7','#715f4e'),0,11.164,z+.299,8.76,.494);
    const floral=new THREE.CylinderGeometry(.091,.115,.236,8);
    for(const sign of [-1,1]){
      for(const x of [.77,4.08,5.6]){
        for(const y of [7.66,11.7]){
          const high=y+(y>10?1.92:2.58);
          for(const t of [-1,1]){
            const u=sign*x+t*.596;
            box(trimShadow,u,y+(high-y)*.5,z+.124,.077,high-y,.141);
            box(highlight,u,y+(high-y)*.5,z+.188,.049,high-y,.066);
            put(floral,limestone,u,high,z+.214);
            globe(highlight,u,high+.078,z+.277,.071);
            rod(highlight,sign*x,high+.592,z+.18,sign*x+t*.704,high+.105,z+.18,.061);
          }
        }
      }
      // Rusticated basement courses and rainwater heads at the returns.
      for(let row=0;row<6;row++)for(let j=0;j<6;j++){
        const x=sign*(10.33+1.755*j+(row%2)*.88);
        box(0x776658,x,.16+row*.328,hd+.047,.017,.307,.02);
      }
      for(const x of [10.61,20.14]){
        col(0x5a433a,sign*x,7.11,hd+.231,.073,11.24);
        put(new THREE.CylinderGeometry(.232,.085,.31,6),0x8f7961,sign*x,12.64,hd+.236);
        for(const y of [2.03,5.96,9.95,12.87])col(0x986c49,sign*x,y,hd+.231,.105,.091);
      }
    }
    // Stepped stone crest, a shield, and corbels under the parapet.
    for(const [a,y] of [[3.28,15.48],[2.18,15.86],[1.06,16.24]])
      tier(0,y,z-.13,a,.48,.57,highlight);
    box(0x9a958e,0,15.30,z+.203,.56,.66,.11).rotation.z=Math.PI/4;
    box(0x9a958e,0,15.57,z+.21,.8,.41,.13);
    for(let j=-8;j<=8;j++)box(trimShadow,j*.79,14.36,z+.12,.24,.28,.34);
    for(const s of [-1,1]){
      for(let i=0;i<12;i++)box(trimShadow,s*(10.9+i*.86),12.59,hd+.11,.24,.23,.28);
      // Raised lateral stairs and the two separate basement doorways.
      door(s*8.84,.02,hd+.245,1.51,1.77);
      box(0xc7b699,s*10.06,.97,hd+1.21,.26,1.93,2.16);
      side(s*mid/2,hd+2.98,s*Math.PI/2,()=>{
        door(0,2.08,0,1.42,2.21);
        arch(0,4.28,.19,.76,.956,0,pane,.092);
        arch(0,4.28,.218,.935,1.131,.159,limestone,.173);
        arch(0,4.28,.176,1.037,1.27,.086,highlight,.17);
      });
    }
    frame=metricFrame(0,0);
    kirklandSteps(THREE,{put,box,rod,globe,col});
    frame=scaled;
    // Tall stepped Gothic portal and clustered columns.
    const landing=1.92;
    stairs(5.38,landing,z+1.02,3.18,13,true);
    for(const s of [-1,1]){
      const edge=box(limestone,s*2.81,1.46,z+2.61,.29,.28,3.91);
      edge.rotation.x=Math.atan2(landing,3.18);
      for(let k=0;k<13;k++){
        const h=landing*(1-(k+.5)/13)+.48;
        box(0xbba98f,s*2.81,h/2,z+1.02+3.18*(k+.5)/13,.27,h,.249);
      }
    }
    box(limestone,0,landing/2,z+.49,5,landing,1.17);
    box(trimShadow,0,3.12,z+.10,4.03,2.48,.2);
    arch(0,4.34,z+.17,2.23,2.96,0,trimShadow,.23);
    arch(0,4.34,z+.416,1.26,1.35,0,pane,.09);
    // Oak double door and leaded transom within the stone archivolts.
    door(0,landing,z+.22,2.03,2.42);
    arch(0,4.34,z+.539,1.135,1.325,0,0x455464,.059);
    for(const sign of [-1,1]){
      for(const t of [.33,.67,1]){
        rod(0xb89d78,sign*1.097*t,4.36,z+.628,0,4.345+1.27*t,z+.628,.023);
        rod(0xb89d78,0,4.34+.44*t,z+.629,sign*.525*t,4.35+.82*t,z+.629,.016);
      }
      const x=sign*.492;
      box(0xa27850,x,3.142,z+.449,.94,2.39,.065);
      plate(glazing(1,3,false),x,3.401,z+.491,.706,1.478);
      for(const side of [-1,1]){
        box(0x523724,x+side*.183,2.277,z+.49,.295,.462,.061);
        box(0x926646,x+side*.183,2.277,z+.529,.247,.395,.032);
      }
      col(0xe0b36c,sign*.133,2.951,z+.57,.029,.476);
      box(0x9d7449,sign*.133,2.951,z+.535,.067,.497,.049);
    }
    box(0xa37c53,0,4.333,z+.632,2.3,.102,.099);
    for(let j=0;j<4;j++){
      const r=1.34+j*.235;
      arch(0,4.34,z+.5+j*.085,r,1.53+j*.46,.208,j%2?limestone:highlight,.17);
      for(const sign of [-1,1]){
        const x=sign*(r-.1),zz=z+.59+j*.082;
        col(j%2?limestone:highlight,x,3.13,zz,.119,2.44);
        col(trimShadow,x,2.05,zz,.147,.25);
        col(limestone,x,4.34,zz,.161,.18);
        for(const y of [2.19,4.17,4.398])col(trimShadow,x,y,zz,.147,.044);
        for(const t of [-1,1])globe(highlight,x+t*.074,4.314,zz+.109,.072);
      }
    }
    for(const sign of [-1,1]){
      const x=sign*2.44;
      box(limestone,x,3.37,z+.38,.51,3.66,.78);
      box(trimShadow,x,4.55,z+.38,.59,.13,.88);
      put(new THREE.ConeGeometry(.38,1.42,4),highlight,x,5.91,z+.42).rotation.y=Math.PI/4;
      globe(limestone,x,6.64,z+.42,.094);
      rod(limestone,x,4.89,z+.62,0,7.82,z+.62,.146);
      box(metal,x,3.5,z+.98,.08,.1,.57);
      box(metal,x,3.86,z+1.19,.28,.47,.28);
      box(0xffd996,x,3.86,z+1.19,.29,.32,.29);
      put(new THREE.ConeGeometry(.26,.29,4),metal,x,4.22,z+1.19).rotation.y=Math.PI/4;
    }
    for(const s of [-1,1]){
      const x=s*3.57;
      col(metal,x,1.395,z+3.72,.065,2.79);
      col(metal,x,.27,z+3.72,.13,.54);
      for(const h of [.55,2.48,2.71])col(metal,x,h,z+3.72,.099,.065);
      box(0xffe4ac,x,2.95,z+3.72,.36,.475,.35);
      for(const u of [-1,1])for(const v of [-1,1])col(metal,x+.176*u,2.95,z+3.72+.175*v,.022,.52);
      put(new THREE.ConeGeometry(.37,.275,4),metal,x,3.305,z+3.72).rotation.y=Math.PI/4;
      globe(metal,x,3.49,z+3.72,.062);
    }
    rod(metal,0,7.48,z+.66,0,7.48,z+1.18,.036);
    col(metal,0,7.29,z+1.17,.026,.39);
    col(0x91a98c,0,6.84,z+1.17,.161,.56);
    for(const y of [6.55,7.12])col(metal,0,y,z+1.17,.186,.06);
    globe(highlight,0,7.95,z+.62,.17);
    // Stone spandrel behind the peak, with a quatrefoil below its finial.
    const tympanum=new THREE.Shape([[-1.28,6.21],[0,7.805],[1.28,6.21]].map(v=>new THREE.Vector2(...v)));
    faceShape(tympanum,limestone,0,0,z+.33,.28);
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2;
      put(new THREE.CircleGeometry(.116,12),0x594539,.116*Math.cos(a),7.25+.116*Math.sin(a),z+.633);
    }
    // The tower sits asymmetrically on the left shoulder of the front block.
    const tx=0, tz=0, tw=5.52;
    frame=metricFrame(-8.84,hd-(tw/2-.065)*d/cores[type].d);
    wall(tx,19.26,tz,tw,38.52,tw);
    for(const k of [-1,1])for(const u of [-1,1])
      wall(tx+(tw/2-.24)*k,21.94,tz+(tw/2-.24)*u,.7,31.68,.7);
    for(const y of [13.14,14.2,30.37,31.0,36.52,37.7])tier(tx,y,tz,tw+.5,y===36.52?.88:.26,tw+.5);
    box(limestone,tx,37.33,tz,tw+.3,1.28,tw+.3);
    parapet(tx,38.24,tz,tw+.76,tw+.76,1.58,.67);
    for(let k=0;k<4;k++)side(tx,tz,k*Math.PI/2,()=>{
      const q=tw/2;
      // Recessed clock shaft between the two projecting brick piers.
      for(const s of [-1,1]){
        wall(s*1.64,23.07,q,2.15,14.33,.42);
        box(0x753b2f,s*.53,23.07,q+.106,.061,14.33,.17);
        box(limestone,s*2.08,36.69,q+.21,.274,.46,.32);
      }
      for(let j=-4;j<=4;j++)box(trimShadow,j*.63,37.47,q+.24,.19,.22,.34);
      box(highlight,0,38.55,q-.04,1.18,.75,.61);
      box(highlight,0,39.03,q-.04,.68,.22,.61);
      box(pane,0,33.17,q+.031,1.39,4.09,.12);
      for(const sign of [-1,1])box(limestone,sign*.77,33.17,q+.114,.127,4.07,.26);
      arch(0,35.18,q+.02,.71,1.1,0,pane,.096);
      arch(0,35.18,q+.12,.85,1.29,.15,limestone,.19);
      for(let i=0;i<16;i++)box(0x928779,0,31.29+i*.302,q+.164,1.31-(i>12?(i-12)*.255:0),.102,.216).rotation.x=.282;
      // Chamfered clock drum with a real shadow line and stone corbel arcade.
      for(let j=-4;j<=4;j++){
        box(limestone,j*.588,30.217,q+.213,.235,.24,.32);
        box(trimShadow,j*.588,30.095,q+.2,.151,.109,.264);
      }
      for(const side of [-1,1]){
        rod(highlight,side*.83,35.293,q+.28,0,36.52,q+.28,.079);
        box(0xb8a487,side*.852,33.125,q+.204,.072,4.24,.182);
        for(const y of [31.188,35.252])box(highlight,side*.802,y,q+.175,.318,.21,.36);
      }
      put(new THREE.CylinderGeometry(1.285,1.285,.28,40),0x493d36,0,28.67,q+.105).rotation.x=Math.PI/2;
      put(new THREE.CylinderGeometry(1.18,1.18,.315,40),metal,0,28.67,q+.18).rotation.x=Math.PI/2;
      put(new THREE.TorusGeometry(1.103,.037,6,40),0xc89e56,0,28.67,q+.343);
      put(new THREE.CircleGeometry(1.09,40),dial(),0,28.67,q+.349);
      windowBay(0,14.67,q,.54,1.18,1,true,false,1);
    });
    frame=scaled;
    box(slate,0,14.11,-3,16,.55,5);
    for(const i of [-1,0,1])box(0x7f827f,i*5.9,14.59,-3,2.55,.61,1.98);
  }
  if(type==='library') {
    // Main reading-room elevation of Central Library. The two stair towers sit forward
    // of the reading-room wall. Narrow paired clerestory lights run above it.
    const scaled=new THREE.Group();building.add(scaled);frame=scaled;scaled.scale.y=1.22;
    const {hall,bays,towers}=libraryFrame(w,d),front=hall.front;
    for(const b of [hall,...bays]){
      wall(b.x,6,b.z,b.w,12,b.d);
      box(0x8a7e6e,b.x,.38,b.z,b.w+.05,.76,b.d+.1);
      for(const y of [1.42,10.05,11.56])tier(b.x,y,b.z,b.w+.2,.19,b.d+.18);
    }
    const stone=0xd9d1bf;
    wall(0,7.57,-2.5,32,15.14,d-7.6);
    const back=hd-6.3;
    for(let i=0;i<3;i++){
      const a=[29,21,10.5][i];
      wall(0,15.42+i*.62,-2.5,a,.64,d-7.6-i*.018);
      box(stone,0,15.74+i*.62,-2.5,a+.12,.091,d-7.45);
    }
    tier(0,13.95,-2.5,32.26,.24,d-7.48);
    for(const s of [-1,1])for(let i=-4;i<=4;i++){
      const x=i*3.16+s*.65;
      box(pane,x,11.87,back+.08,.64,1.37,.15);
      plate(glazing(1,2,false),x,11.87,back+.165,.51,1.19);
    }
    side(0,-hd,Math.PI,()=>{
      for(let i=-7;i<=7;i++)for(let j=0;j<3;j++)windowBay(i*3.12,1.62+j*3.28,0,1.4,2.1,2,false,true,2);
    });
    for(const s of [-1,1]){
      const bay=bays[s<0?0:1],tower=towers[s<0?0:1];
      side(s*hall.w/2,-3.6,s*Math.PI/2,()=>{
        for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)windowBay(i*3.53,1.5+j*3.35,0,2,2.2,2,false,true);
      });
      const {x,z,front:face}=tower;
      // Overlap the base by a few centimetres to avoid coplanar brickwork.
      wall(x,8.98,z,tower.w+.04,17.96,tower.d);
      for(const y of [.82,1.94,11.51,14.42,16.52,17.87])tier(x,y,z,tower.w+.15,.2,tower.d+.15);
      // Staggered stair lights beside the tall Gothic lancet on each tower.
      for(const v of [-1,1])for(const y of [2.16,6.92])windowBay(x+s*v*2.24,y+(v===1?2.12:0),face,.99,1.83,1,false,true);
      windowBay(x,14.58,face,1.07,1.76,1,false,true);
      windowBay(x,4.16,face,1.13,1.82,1,false,true);
      box(stone,x,7.42,face+.085,1.39,2.73,.19);
      box(0x9f9383,x,7.42,face+.20,1.07,2.43,.08);
      windowBay(x,8.82,face,1.22,2.42,1,false,true);
      arch(x,11.21,face+.06,.63,1.17,0,pane,.11);
      arch(x,11.21,face+.17,.77,1.34,.14,stone,.17);
      for(const v of [-1,1])arch(x+v*.293,11.21,face+.215,.29,.53,.06,stone,.093);
      const entry=libraryEntries[s<0?0:1];
      door(entry.x*w/cores.library.w,entry.top/1.22,face,1.71,2.91,false);
      for(const i of [1,2,3]){
        const xx=s*(i===2&&s>0?10.6:i===3?14.12:i*4.41);
        const level=Math.abs(xx-bay.x)<bay.w/2?bay.front:front;
        for(const y of [1.84,6.5])windowBay(xx,y,level,i===2?3.08:2.14,3.15,i===2?3:2,false,true);
        if(i===2){
          box(stone,xx,5.75,level+.088,3.22,1.44,.16);
          for(let k=-1;k<=1;k++){
            box(trimShadow,xx+k,5.75,level+.18,.85,1.08,.04);
            box(0xc9b697,xx+k,5.75,level+.206,.7,.92,.035);
          }
        }
      }
      for(const xx of [2.45,6.53,16.51]){
        const level=xx>16?bay.front:front;
        col(metal,xx*s,6.03,level+.255,.049,11.9);
        box(metal,xx*s,11.92,level+.236,.26,.35,.24);
      }
    }
    box(stone,0,5.02,front+.15,4.1,9.96,.32);
    box(0x716557,0,2.04,front+.33,2.93,3.04,.08);
    arch(0,3.48,front+.345,1.47,1.55,0,pane,.094);
    arch(0,3.48,front+.407,1.77,1.9,.29,highlight,.25);
    for(const s of [-1,1]){
      box(highlight,s*1.63,1.97,front+.49,.31,3.18,.34);
      box(stone,s*2.08,4.55,front+.48,.33,8.98,.44);
      put(new THREE.ConeGeometry(.27,1.02,4),stone,s*2.08,9.55,front+.48).rotation.y=Math.PI/4;
    }
    door(0,.53,front+.38,2.39,2.91);
    windowBay(0,6.5,front+.34,3.11,3.15,3,false,true);
    plate(inscription('CENTRAL LIBRARY'),0,5.79,front+.35,3.72,.42);
    stairs(4,.53,front+.66,1.21,4);
    box(slate,0,17.044,-2.5,10.34,.056,d-8.17);
    // Keep the side flights in metres, outside the vertical scale of
    // the clerestory and the non-uniform horizontal fit of the hall.
    frame=metricFrame(0,0);
    for(const e of libraryEntries){
      const {x,z,width,top,landing,run,count}=e;
      box(trimShadow,x,top/2-.045,z+landing/2,width,top-.09,landing);
      box(limestone,x,top-.045,z+landing/2,width+.04,.09,landing);
      side(x,z+landing,0,()=>{
        stairs(width,top-.015,0,run,count);
        for(let j=1;j<=count;j++)box(trimShadow,0,top*(1-(j-1)/count)+.001,j*run/count-.018,width,.004,.044)
      });
      libraryRails(e,(a,b,r)=>rod(metal,...a,...b,r));
      // Reader at the right jamb, with a small lit status window.
      box(metal,x+1.06,top+1.2,z+.205,.16,.29,.12);
      box(0xd5ad5b,x+1.06,top+1.25,z+.269,.104,.062,.013)
    }
    frame=building;
  }
  if(type==='alumni') {
    frame=metricFrame(0,0);
    alumniHall({brick,side,put,box,wall,col,plate,globe,arch,stairs,faceShape,surface,inscription});
    frame=building;
  }
  if(type==='wyatt') {
    // North portico from the Esplanade. The central nine bays have five
    // fanlight doors flanked by two sash windows at each end.
    const stone=0xefece4, shade=0xc2beb5, drum=0xe9ebea;
    const front=hd-2.08,pitch=3.09;
    frame=building;
    wall(0,6.12,-1.04,w,12.24,d-2.08);
    box(limestone,0,.67,-1.04,w+.17,1.34,d-1.89);
    box(stone,0,13.38,0,w,4.96,d);
    tier(0,11.04,0,w+.62,.34,d+.62,stone);
    tier(0,12.45,0,w+.84,.24,d+.84,stone);
    tier(0,15.93,0,w+.98,.36,d+.98,stone);
    box(0x975a49,0,16.24,0,w+.65,.41,d+.62);
    box(0x948780,0,16.43,0,w-.59,.115,d-.59);
    // Continuous limestone attic and modillions above the capitals.
    for(const y of [11.3,12.03,12.71,13.13,13.88,14.63,15.38])
      box(y>12.7?shade:stone,0,y,hd+.014,w,y>12.7?.018:.09,y>12.7?.031:.28);
    for(let i=-45;i<=45;i++)box(stone,i*.48,12.24,hd+.21,.23,.23,.34);
    for(const s of [-1,1]){
      for(const i of [2,3,4])windowBay(s*i*pitch,13.06,hd,1.22,2.05,2,false,true,4);
      for(const i of [16.85,18.35,19.85])windowBay(s*i,13.06,hd,1.08,2.05,2,false,true,4);
      for(const x of [14.93,hw-.64])box(stone,s*x,6.05,hd-.98,1.24,9.76,2.22);
    }
    const shaft=new THREE.CylinderGeometry(.398,.447,8.19,20);
    for(let j=0;j<10;j++){
      const x=(j-4.5)*pitch,zz=hd-.34;
      box(stone,x,1.34,zz,1.14,.33,1.16);
      col(shade,x,1.56,zz,.516,.16);
      col(stone,x,1.75,zz,.475,.21);
      put(shaft,stone,x,5.93,zz,1,1,cores[type].w*d/(cores[type].d*w));
      col(shade,x,10.04,zz,.421,.088);
      put(new THREE.CylinderGeometry(.555,.398,.53,16),stone,x,10.35,zz);
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4;
        put(ball,stone,x+.47*Math.cos(a),10.44,zz+.47*Math.sin(a),.13,.22,.13);
      }
      box(limestone,x,10.66,zz,1.11,.17,1.11);
      box(stone,x,10.84,zz,1.22,.19,1.22);
      if(j===9)continue;
      const xx=x+pitch*.5;
      windowBay(xx,7.91,front,1.78,2.68,2,false,true,3);
      box(shade,xx,10.64,front+.035,2.16,.24,.35);
      if(Math.abs(xx)<pitch*2.1){
        door(xx,1.22,front,2.04,3.51,true);
        arch(xx,4.8,front+.09,1.05,1.01,0,pane,.064,false);
        arch(xx,4.8,front+.16,1.16,1.14,.12,highlight,.129,false);
        for(let k=1;k<6;k++){
          const a=k*Math.PI/6;
          rod(limestone,xx,4.8,front+.19,xx+1.05*Math.cos(a),4.8+1.01*Math.sin(a),front+.19,.022);
        }
        for(const sign of [-1,1])box(stone,xx+sign*1.11,2.98,front+.19,.12,3.52,.15);
      } else {
        windowBay(xx,1.86,front,1.29,2.41,2,false,true,4);
        box(highlight,xx,4.49,front+.1,1.6,.16,.23);
        box(limestone,xx,5.31,front+.12,.71,.71,.13).rotation.z=Math.PI/4;
        box(trimShadow,xx,5.31,front+.2,.46,.46,.13).rotation.z=Math.PI/4;
        globe(limestone,xx,5.93,front+.12,.106);
      }
    }
    box(limestone,0,7.64,front+.08,w,.21,.24);
    plate(inscription('WYATT CENTER','#754232','#f4db9b'),0,6.99,front+.106,12.7,.48);
    box(stone,0,.613,front+1.35,w,1.226,2.81);
    stairs(w,1.22,hd+.641,3.25,10);
    for(const s of [-1,1]){
      // Deep flanking entrances are framed by pediments and twin pilasters.
      const xx=s*18.15;
      for(const i of [-1,1]){
        box(stone,xx+i*2.32,6.05,hd-.97,1.94,9.82,2.1);
        col(stone,xx+i*1.74,4.49,hd+.16,.247,6.48);
        box(limestone,xx+i*1.74,7.76,hd+.16,.7,.23,.75);
        col(shade,xx+i*1.74,1.43,hd+.16,.315,.29);
      }
      box(0x544a41,xx,5.93,front+.1,3.94,9.3,.18);
      door(xx,1.24,front+.33,1.95,3.68,true);
      arch(xx,4.97,front+.45,.989,1,0,pane,.12,false);
      arch(xx,4.97,front+.55,1.18,1.19,.18,stone,.16,false);
      box(limestone,xx,8.12,hd-.59,4.68,.58,2.31);
      box(stone,xx,8.44,hd-.59,4.91,.16,2.48);
      const pediment=new THREE.Shape();
      pediment.moveTo(-2.43,0);pediment.lineTo(0,1.08);pediment.lineTo(2.43,0);pediment.closePath();
      faceShape(pediment,stone,xx,8.51,hd-.06,.57);
      for(const q of [-1,1])rod(limestone,xx+q*2.47,8.53,hd+.56,xx,9.67,hd+.56,.105);
      side(s*hw,-1.04,s*Math.PI/2,()=>{
        for(let j=-3;j<=3;j++){
          for(const y of [2.31,7.57])windowBay(2.73*j,y,0,1.4,2.76,2,false,true,3);
          windowBay(2.73*j,13.06,0,1.06,2.05,2,false,true,4);
        }
      });
    }
    side(0,-hd,Math.PI,()=>{
      for(let j=-7;j<=7;j++){
        for(const y of [2.31,7.57])windowBay(2.69*j,y,0,1.4,2.76,2,false,true,3);
        windowBay(2.69*j,13.06,0,1.06,2.05,2,false,true,4);
      }
    });
    // Raised rotunda, stepped springing and shallow glazed skylight.
    const dz=0;
    frame=metricFrame(0,0);
    const ring=(color,y,r,h)=>put(new THREE.CylinderGeometry(r,r,h,48),color,0,y,dz);
    ring(drum,17.44,8.52,2.1);
    ring(shade,18.24,8.65,.16);
    ring(stone,18.42,8.86,.25);
    put(new THREE.SphereGeometry(1,48,16,0,Math.PI*2,0,Math.PI/2),0xdce5e9,0,18.47,dz,8.58,5.14,8.58);
    for(let j=0;j<20;j++)side(0,dz,j*Math.PI*.1,()=>{
      const nodes=[];
      for(let k=0;k<=9;k++){
        const a=k*Math.PI/18;
        nodes.push(new THREE.Vector3(0,18.48+5.14*Math.sin(a),8.59*Math.cos(a)));
      }
      put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nodes),10,.027,4,false),0xb9c5c6,0,0,0);
    });
    ring(metal,22.89,4.54,.16);
    put(new THREE.SphereGeometry(1,36,8,0,Math.PI*2,0,Math.PI/2),0x89a4ac,0,22.95,dz,4.49,.96,4.49);
    for(const [h,r] of [[23.46,3.85],[23.82,1.92]])ring(metal,h,r,.09);
    ring(metal,23.89,.99,.12);
    // Raise the front podium above the walks beneath the two curved links.
    const podium=1.49;
    for(const component of building.children)component.position.y+=podium;
    frame=building;
    wall(0,podium/2,0,w,podium,d);
    box(stone,0,podium-.07,0,w+.17,.165,d+.095);
    box(shade,0,podium/2,hd+1.901,w,podium,3.982);
    stairs(w,podium,hd+3.89,2.97,9);
    for(const s of [-1,1]){
      for(let j=0;j<9;j++){
        const h=podium*(1-j/9)+.16;
        box(stone,s*(hw-.16),h/2,hd+4.058+j*.33,.419,h,.338);
      }
      box(stone,s*(hw-.16),podium/2+.193,hd+5.38,.495,.151,3.416).rotation.x=.464;
      box(stone,s*(hw-.16),podium+.773,hd+2.305,.47,.16,3.692).rotation.x=.36;
    }
    frame=metricFrame(0,0);
    wyattWalks({side,box,put,col,wall,brick,faceShape});
    frame=building;
  }
  return building;
}
