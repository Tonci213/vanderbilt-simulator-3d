import {cores} from './campusData.js';
import {terrace3D} from './sarratt.js';
import {recExterior} from './recExterior.js';
import * as THREE from './three.module.min.js';

const cream = 0xe2d1b5, white = 0xf6e9d0, reveal = 0x9a8268, zinc = 0x53646a,
      slate = 0x52595f, bronze = 0x775132, steel = 0x475254, glass = 0x304459,
      cube = new THREE.BoxGeometry(), quad = new THREE.PlaneGeometry(),
      column = new THREE.CylinderGeometry(.91,1,1,12),
      cap = new THREE.CylinderGeometry(1,1,1,12),
      mats = new Map(), pi = Math.PI;
function material(m) {
  if(m.isMaterial) return m;
  if(!mats.has(m)) mats.set(m,new THREE.MeshLambertMaterial({color:m}));
  return mats.get(m);
}
function texture(key,name,w,h,draw) {
  if(!mats.has(key)) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    mats.set(key,new THREE.MeshLambertMaterial({map,name}));
  }
  return mats.get(key);
}
function masonry(color) {
  return texture(color,'masonry',512,512,c=>{
    let seed=47;
    const rnd=()=>(seed=seed*48271%2147483647)/2147483647;
    c.fillStyle=color;c.fillRect(0,0,512,512);
    c.fillStyle='#f5e8c258';c.fillRect(0,0,512,512);
    for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
      const x=i*32+(j%2)*16,y=j*16;
      c.fillStyle=color;c.fillRect(x,y,31,15);
      c.globalAlpha=rnd()*.14;
      c.fillStyle=rnd()<.37?'#fff3d8':'#290d06';c.fillRect(x,y,31,15);
      c.globalAlpha=1;c.fillStyle='#170b0529';c.fillRect(x,y,31,1.5);
    }
  });
}
// Frames and glazing bars baked together for distant banks of windows.
function windows(cols,rows,kind='stone') {
  const width=cols>4?512:256,height=rows>5?512:256;
  return texture([cols,rows,kind].join('/'),'glass',width,height,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#15232d');bg.addColorStop(.08,'#41586a');
    bg.addColorStop(.5,'#7d9cac');bg.addColorStop(.54,'#516974');
    bg.addColorStop(1,'#1e3239');c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let i=0;i<cols;i++){
      c.fillStyle=['#1930412b','#ffd19515','#365b6522','#1f3e562a','#bddcff16'][i%5];
      c.fillRect(i*w/cols,0,w/cols,h);
    }
    c.beginPath();c.moveTo(0,h*.24);c.lineTo(w,h*.48);c.lineTo(w,h*.59);c.lineTo(0,h*.4);
    c.closePath();c.fillStyle='#cfe3ec3a';c.fill();
    const frame=kind==='stone'?'#e7d4b7':kind==='silver'?'#bfd1cd':kind==='light'?'#f9eed9':'#292f31';
    function bar(x,y,a,b) {
      c.fillStyle='#1012159c';c.fillRect(x-1,y+2,a+3,b+2);
      c.fillStyle=frame;c.fillRect(x,y,a,b);
    }
    for(let i=0;i<=rows;i++)bar(0,h*i/rows-2,w,4);
    for(let i=0;i<=cols;i++)bar(w*i/cols-2,0,kind==='stone'?8:4,h);
    if(kind==='stone'||kind==='light'){
      for(let i=0;i<cols;i++)bar(w*(i+.5)/cols-1,0,2,h);
      bar(0,h*.5-3,w,6);
    }
    c.strokeStyle=frame;c.lineWidth=kind==='stone'?20:10;
    c.strokeRect(0,0,w,h);
    c.fillStyle='#1d17122c';c.fillRect(0,0,w,Math.max(6,h*.055));
  });
}
function sign(text,dark=false) {
  return texture(text,'sign',1024,96,(c,w,h)=>{
    c.fillStyle=dark?'#262b2d':'#e2d1b5';c.fillRect(0,0,w,h);
    c.font='bold 56px Georgia, serif';c.fillStyle=dark?'#e0bf7c':'#47382a';
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<text.length;i++)c.fillText(text[i],w*(i+1)/(text.length+1),h*.55);
  });
}

export function secondary(type,w,d) {
  const root=new THREE.Group(), a=w*.5,b=d*.5;
  root.name=type;
  let frame=root;
  const brick=masonry(({zeppos:'#934937',rand:'#a7593a',commons:'#a25a40',rec:'#94513b',peabodylib:'#8f4838'})[type]);
  function local(x,z,angle,fn) {
    const before=frame;frame=new THREE.Group();
    frame.position.set(x,0,z);frame.rotation.y=angle;
    before.add(frame);fn();frame=before;
  }
  function sides(x,z,l,t,fn) {
    local(x,z+t/2,0,()=>fn(l,0));
    local(x+l/2,z,pi/2,()=>fn(t,1));
    local(x,z-t/2,pi,()=>fn(l,2));
    local(x-l/2,z,-pi/2,()=>fn(t,3));
  }
  function put(g,m,x,y,z,l=1,h=1,t=1) {
    const mesh=new THREE.Mesh(g,material(m));
    mesh.position.set(x,y,z);mesh.scale.set(l,h,t);
    frame.add(mesh);return mesh;
  }
  function box(m,x,y,z,l,h,t) {return put(cube,m,x,y,z,l,h,t)}
  function plane(m,x,y,z,l,h) {return put(quad,m,x,y,z,l,h,1)}
  function wall(x,y,z,l,h,t) {
    const g=cube.clone(),{normal:n,position:p,uv:u}=g.attributes;
    for(let i=0;i<p.count;i++){
      const dx=p.getX(i)*l+x,dz=p.getZ(i)*t+z;
      u.setXY(i,(n.getY(i)?dx:n.getZ(i)*dx-n.getX(i)*dz)/4,
        (n.getY(i)?dz:p.getY(i)*h+y)/4);
    }
    put(g,brick,x,y,z,l,h,t);
  }
  function slope(m,x1,y1,x2,y2,z,h,t) {
    const q=box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),h,t);
    q.rotation.z=Math.atan2(y2-y1,x2-x1);
  }
  function pediment(m,x,y,z,l,h,t){
    const s=new THREE.Shape();
    s.moveTo(-l*.5,0);s.lineTo(l*.5,0);s.lineTo(0,h);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});
    if(m===brick){
      const u=g.attributes.uv;
      for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/4,u.getY(i)/4);
    }
    put(g,m,x,y,z-t);
  }
  function hip(x,y,z,l,t,h,m=slate,ridge=Math.max(l-t*.68,0)){
    const p=[-l/2,0,t/2],q=[l/2,0,t/2],r=[l/2,0,-t/2],s=[-l/2,0,-t/2],
          v=[-ridge*.5,h,0],u=[ridge*.5,h,0];
    const faces=ridge?[p,q,u,p,u,v,q,r,u,r,s,v,r,v,u,s,p,v]:[p,q,u,q,r,u,r,s,u,s,p,u];
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(faces.flat(),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(faces.length*2),2));
    g.computeVertexNormals();
    put(g,m,x,y,z);
    if(ridge>0)box(steel,x,y+h,z,ridge+.12,.14,.17);
  }
  function sash(x,y,z,l,h,n=2,rows=4,style='stone',detail=1) {
    plane(windows(n,rows,style),x,y+h/2,z+.045,l,h);
    if(detail>=1)box(cream,x,y-.02,z+.054,l+.24,.14,.18);
    if(detail>=2)box(cream,x,y+h+.05,z+.047,l+.2,.18,.15);
    if(detail>=3)for(let s of [-1,1])box(cream,x+s*(l+.14)/2,y+h/2,z+.04,.17,h,.18);
  }
  function door(x,y,z,l=3,h=3,paint=bronze) {
    box(steel,x,y+h/2+.0575,z+.04,l+.25,h+.115,.15);
    for(let s of [-1,1]) {
      const px=x+s*l*.25;
      box(paint,px,y+h/2,z+.135,l*.48,h,.08);
      plane(windows(1,2,paint===bronze?'stone':'silver'),px,y+h*.57,z+.185,l*.405,h*.74);
      box(0xd4b372,x+s*.11,y+h*.43,z+.235,.047,.48,.075);
    }
  }
  function stair(z,l,n) {
    for(let j=0;j<n;j++) {
      const height=(j+1)*.16,depth=(n-j)*.36+.62,tread=j===n-1?depth:.36;
      box(cream,0,height/2,z+depth-tread/2,l-j*.06,height,tread);
      box(reveal,0,height-.105,z+depth,l-j*.06,.024,.018);
    }
  }
  function header(text,y,z,l,h,dark=false) {
    box(dark?steel:cream,0,y,z+.08,l+.28,h+.15,.18);
    plane(sign(text,dark),0,y,z+.18,l,h);
  }
  function cornice(x,y,z,l,t) {
    box(reveal,x,y-.22,z,l+.32,.18,t+.32);
    box(cream,x,y,z,l+.55,.34,t+.55);
    box(white,x,y+.17,z,l+.73,.09,t+.73);
  }
  function modernSides(top,floors,span,style='dark') {
    sides(0,0,w,d,(len,id)=>{
      if(!id)return;
      const count=Math.round(len/span);
      for(let row=0;row<floors;row++)for(let i=0;i<count;i++){
        const h=top/floors;
        sash(len*((i+.5)/count-.5),row*h+h*.21,0,len/count-.95,h*.59,3,2,style,1);
      }
    });
  }
  if(type==='zeppos') {
    // Residential wings and the two unequal towers along the West End elevation.
    wall(0,8.2,0,w,16.4,d);
    box(cream,0,.65,0,w+.29,1.3,d+.29);
    for(const y of [4.35,12.14,15.92])box(cream,0,y,0,w+.35,.21,d+.35);
    cornice(0,16.4,0,w,d);
    hip(0,16.58,0,w+.7,d+.56,5.8,slate,w-12);
    sides(0,0,w,d,(len,k)=>{
      const n=k%2?7:15;
      for(let i=0;i<n;i++){
        const x=len*((i+.5)/n-.5);
        if(k===0&&(x>16.7||Math.abs(x)<4.5))continue;
        if(k===1&&x<-4.5)continue;
        for(let f=0;f<4;f++)sash(x,1.49+f*3.74,0,2.08,2.3,2,4,'stone',f===0?2:1);
      }
      if(k%2===0) for(const x of [-21,-9,0,9,21]){
        if(k===0&&(x===0||x===21||x===-9))continue;
        wall(x,17.72,-2.18,4.26,2.54,4.9);
        pediment(brick,x,18.96,.28,4.3,2.82,6);
        for(let s of [-1,1])slope(cream,x+s*2.28,18.82,x,21.84,.36,.19,.31);
        sash(x,17.21,.29,2.45,1.86,2,2,'stone',2);
        box(cream,x,19.86,.33,.38,.38,.16).rotation.z=pi*.25;
      }
    });
    // Entrance arch, carved piers and mullioned oriel.
    wall(0,9.12,b-.91,9.36,18.24,3.62);
    box(cream,0,3.13,b+1,8.65,6.26,.39);
    box(glass,0,2,b+1.21,4.8,4,.13);
    for(let s of [-1,1]){
      box(cream,s*4.39,9.12,b+1.04,.53,18.24,.51);
      box(cream,s*2.53,2.12,b+1.26,.32,4.24,.44);
      box(white,s*2.53,4.15,b+1.31,.59,.24,.58);
    }
    for(let i=0;i<14;i++){
      const v=i*pi/14,u=(i+1)*pi/14;
      const x=2.4*Math.cos(v),y=2.4*Math.sin(v),xx=2.4*Math.cos(u),yy=2.4*Math.sin(u);
      const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(x,y);s.lineTo(xx,yy);s.closePath();
      put(new THREE.ShapeGeometry(s),glass,0,4,b+1.277);
      slope(i%2?cream:white,x,4+y,xx,4+yy,b+1.34,.32,.3);
    }
    box(cream,0,6.71,b+1,7.7,.97,.6);
    box(cream,0,.4,b+1.51,6.02,.8,.66);stair(b+1.83,6.26,5);door(0,.8,b+1.28,3.77,3.07);
    header('ZEPPOS COLLEGE',6.87,b+1.32,6.37,.51);
    for(let f=0;f<3;f++)sash(0,7.76+f*3.37,.94+b,6.07,2.58,5,4,'stone',3);
    // Gatehouse gable with a pair of attic lights, stone coping and finial.
    pediment(brick,0,18.2,b+.9,9.36,6.05,8);
    for(let s of [-1,1]){
      slope(cream,s*4.77,18.12,0,24.3,b+1,.25,.39);
      slope(slate,s*4.73,18.1,0,24.28,b-3,.2,7.6);
    }
    box(cream,0,18.2,b+.95,9.86,.23,.39);
    box(cream,0,21.25,b+.95,4.83,.16,.28);
    sash(0,18.77,b+.91,2.31,1.94,2,3,'stone',3);
    box(cream,0,22.13,b+.94,.68,.7,.15).rotation.z=pi/4;
    hip(0,24.26,b+.97,.41,.41,1.11,white,0);
    for(let x of [-18,13]) {
      wall(x,20.08,3,1.75,7.17,1.52);
      box(cream,x,23.68,3,2.03,.3,1.81);
    }
    function shortTower(x,z,size,base,levels){
      const spacing=3.65,top=base+levels*spacing;
      wall(x,top/2,z,size,top,size);
      box(cream,x,.63,z,size+.25,1.26,size+.25);
      for(let f=0;f<=levels;f++)if(!(f%2)||f>=levels-2)
        box(cream,x,base+spacing*f,z,size+.39,.19,size+.39);
      sides(x,z,size,size,()=>{
        for(let f=0;f<levels;f++)sash(0,base+f*spacing+.48,0,5.6,2.71,4,4,'stone',1);
      });
      cornice(x,top,z,size,size);
      const crown=size-1.16, h=3.13;
      box(cream,x,top+h*.5,z,crown,h,crown);
      sides(x,z,crown,crown,()=>{
        for(let j=-1;j<=1;j++) {
          const u=j*crown*.26;
          plane(glass,u,top+h*.44,.04,crown*.14,h*.63);
          const s=new THREE.Shape();
          s.moveTo(-crown*.07,0);s.quadraticCurveTo(-crown*.07,h*.08,0,h*.14);
          s.quadraticCurveTo(crown*.07,h*.08,crown*.07,0);s.closePath();
          put(new THREE.ShapeGeometry(s),glass,u,top+h*.754,.04);
          box(white,u,top+h*.43,.105,.088,h*.66,.17);
        }
        for(let k=-2;k<=2;k++)box(white,k*crown*.19,top+h+.37,0,crown*.11,.66,.42);
      });
      box(white,x,top+h,z,crown+.41,.25,crown+.41);
      for(let i of [-1,1])for(let j of [-1,1]) {
        const xx=x+i*(size-.66)/2,zz=z+j*(size-.66)/2;
        box(cream,xx,top-1.44,zz,.84,8.33,.84);
        box(white,xx,top+2.81,zz,.99,.28,.99);
        hip(xx,top+2.95,zz,.9,.9,1.52,cream,0);
        const cx=x+i*(crown-.33)/2,cz=z+j*(crown-.33)/2;
        box(white,cx,top+h*.6,cz,.57,h+.72,.57);
        hip(cx,top+h*1.1+.36,cz,.57,.57,1,white,0);
      }
      wall(x,top+h+.89,z,2.82,2.41,2.82);
      sides(x,z,2.82,2.82,()=>sash(0,top+h+.73,0,1.13,1.17,1,2,'stone',0));
      hip(x,top+h+2.03,z,3.28,3.28,2.11,zinc,0);
    }
    // The main wings were fitted to the survey in X and Z independently.
    // Keep the tower shaft, belfry, bays and lantern isotropic, even in
    // views along the narrow ends. Preserve the door and ground clearance.
    // https://www.vanderbilt.edu/conferences/west-end-tower/
    function towerFrame(x,z,render){
      local(x,z,0,()=>{
        frame.scale.set(w/cores.zeppos.w,1,d/cores.zeppos.d);
        render()
      })
    }
    towerFrame(22.51,b-9.7,()=>shortTower(0,0,8.5,.86,6));
    // The four wide bays of West End Tower alternate with narrower angled bays.
    // Keep the crown stepped, with open-looking lancets around the belfry.
    const diaper=texture('zeppos:diaper','masonry',128,128,c=>{
      c.fillStyle='#f1dcc2';c.fillRect(0,0,128,128);
      c.fillStyle='#985840';
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        c.save();c.translate((i+.5)*128/6,(j+.5)*32);c.rotate(pi/4);
        c.fillRect(-7,-7,14,14);c.restore();
      }
    });
    function octagon(radius,cut,lo,hi,m,decorate){
      const shape=new THREE.Shape(),r=radius,q=r-cut;
      shape.moveTo(-q,r);
      for(let [x,z] of [[q,r],[r,q],[r,-q],[q,-r],[-q,-r],[-r,-q],[-r,q]])shape.lineTo(x,z);
      shape.closePath();
      const g=new THREE.ExtrudeGeometry(shape,{depth:hi-lo,bevelEnabled:false});
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);
      put(g,m,0,lo,0).rotation.x=-pi/2;
      if(decorate)for(let i=0;i<8;i++){
        const angle=i*pi/4,dist=i%2?(r+q)/Math.SQRT2:r;
        local(Math.sin(angle)*dist,Math.cos(angle)*dist,angle,()=>decorate(i%2,i%2?cut*Math.SQRT2:2*q));
      }
    }
    const arch=new THREE.Shape();
    arch.moveTo(-.5,0);arch.lineTo(-.5,.74);arch.quadraticCurveTo(-.5,.89,0,1);
    arch.quadraticCurveTo(.5,.89,.5,.74);arch.lineTo(.5,0);arch.closePath();
    const lancet=new THREE.ShapeGeometry(arch,4);
    function light(x,y,w,h){
      put(lancet,white,x,y,.061,w+.21,h+.21);
      put(lancet,0x1b2732,x,y+.1,.078,w,h);
      plane(cream,x,y+h*.5,.093,.069,h*.83);
    }
    towerFrame(-9.9,-4.52,()=>{
      octagon(5.23,2,17,50.8,brick,(corner,width)=>{
        for(let i=0;i<10;i++){
          const y=18.21+i*2.82;
          for(let x of corner?[0]:[-2.05,-.51,.51,2.05]){
            if(i===8)light(x,y,.7,1.77);
            else{
              plane(0x213443,x,y+.89,.038,.72,1.78);
              plane(cream,x,y+1.81,.055,.91,.1);
              plane(cream,x,y,.055,.89,.09);
            }
          }
          if(!corner)plane(diaper,0,y+2.31,.052,1.87,.88);
        }
        if(corner){
          for(let j=0;j<3;j++)plane(cream,0,46.56+j*1.46,.06,width,.2);
        }else{
          for(let i=-1;i<=1;i++){
            const x=i*2.08;
            box(cream,x,48.5,.09,1.84,4.51,.23);
            local(x,.21,0,()=>{light(-.4,46.5,.62,2.66);light(.4,46.5,.62,2.66)});
            plane(diaper,x,50,.23,1.74,1.05);
          }
          for(let i of [-1,1]) {
            box(cream,i*3.07,45.38,.13,.35,11.62,.38);
            hip(i*3.07,51.19,.13,.37,.39,1.43,white,0);
          }
        }
      });
      for(let y of [39.96,45.97,50.87])octagon(5.36,2.08,y,y+.21,cream);
      octagon(4.64,2.67,51,56.8,cream,(corner,width)=>{
        light(0,51.37,width*.55,4.03);
        for(let x of [-1.21,-.4,.4,1.21])plane(0x343030,x,56.27,.04,.33,.77);
        box(white,0,55.84,.03,width,.18,.21);
        box(white,-width/2,54.1,.08,.34,6.27,.35);
        hip(-width/2,57.23,.08,.35,.35,1.29,white,0);
      });
      octagon(4.76,2.75,56.8,57.02,white);
    });
  }
  if(type==='rand') {
    // Sarratt's broad horizontal ribbons contrast with the inset Rand wing.
    wall(0,6.42,0,w,12.84,d);
    box(reveal,0,.54,0,w+.27,1.08,d+.27);
    modernSides(12.65,3,5.4);
    box(cream,0,12.8,0,w+.44,.31,d+.44);
    box(zinc,0,12.98,0,w-.51,.19,d-.51);
    wall(-14.5,12.95,-2.74,23.8,3.29,18.75);
    box(cream,-14.5,14.66,-2.74,24.02,.25,19);
    for(let i=0;i<5;i++){
      const x=-23.9+4.38*i;
      for(let j=i>2?2:0;j<3;j++)sash(x,1.51+4.04*j,0+b,3.41,2.45,3,2,'dark',1);
      wall(x+1.96,6.44,b+.14,.62,12.88,.48);
    }
    for(let j=0;j<3;j++){
      const y=1.68+3.87*j;
      box(steel,14.5,y+1.32,b+.18,23.98,2.83,.45);
      for(let k=0;k<4;k++)sash(5.65+k*5.9,y,b+.38,5.83,2.62,5,2,'dark',0);
      box(cream,14.5,y+3.28,b+.34,24.13,1.15,.88);
      box(reveal,14.5,y+2.77,b+.78,24.14,.14,.09);
      for(let i=0;i<6;i++)box(white,4.42+i*4.08,y+3.27,b+.793,.055,1.03,.033);
    }
    // Silver-framed glass link and the three flush doors under Sarratt's canopy.
    const metal=0xa9b2b7, landing=1.08;
    wall(0,6.58,b+.12,8.85,13.16,1.37);
    box(steel,0,6.5,b+.85,7.29,13,.21);
    sash(0,.03,b+.94,7.12,12.77,6,8,'silver',0);
    for(let j=-3;j<=3;j++)box(metal,j*1.18,6.42,b+1,.067,12.84,.13);
    for(let y of [5.38,9.16,12.82])box(metal,0,y,b+1.04,7.27,.21,.24);
    box(metal,0,landing+1.77,b+1.07,5.51,3.54,.26);
    sash(0,landing+2.54,b+1.18,5.22,.83,5,1,'dark',0);
    for(let j of [-1,1])sash(j*2.21,landing+.08,b+1.18,.77,2.38,1,1,'dark',0);
    for(let j of [-1,0,1]){
      const x=j*1.18;
      box(steel,x,landing+1.24,b+1.23,1.17,2.48,.11);
      sash(x,landing+.17,b+1.27,.99,2.19,1,1,'dark',0);
      box(metal,x,landing+.99,b+1.33,1.04,.053,.07);
      box(metal,x+.39,landing+.97,b+1.4,.043,.32,.11);
    }
    const letters=texture('sarratt:rand','sign',1024,236,(c,w,h)=>{
      c.fillStyle='#392c26';c.font='bold 112px Georgia,serif';
      c.textAlign='center';c.textBaseline='middle';
      c.fillText('SARRATT | RAND',w/2,87,w-24);
      c.font='54px Georgia,serif';c.fillText('STUDENT CENTER          HALL',w/2,174,w-24);
    });
    letters.alphaTest=.34;
    plane(letters,-8.34,6.1,b+.13,6.54,1.5);
    for(const x of [-10.86,-5.83]){
      box(steel,x,3.64,b+.21,.15,.32,.44);
      box(0xffdea0,x,3.47,b+.29,.143,.065,.23);
    }
    box(cream,0,13.14,b+.23,9.03,.29,1.41);
    for(let j of [-1,1]){
      wall(j*4.07,6.5,b+.88,.82,13,.53);
      box(metal,j*4.07,9.16,b+1.14,.88,7.52,.17);
    }
    for(let x of [5.2,15.2,20.55]) {
      box(zinc,x,13.48,-4.38,4.53,1.01,3.71);
      box(steel,x,14,-4.38,4.12,.23,3.28);
    }
  }
  if(type==='commons') {
    // The lawn-facing glass pavilion is bookended by two hipped towers.
    wall(0,6.54,0,w,13.08,d);modernSides(13.06,3,4.1,'silver');
    cornice(0,13.05,0,w,d);
    box(zinc,0,13.31,0,w-.8,.19,d-.82);
    for(let s of [-1,1]){
      const x=s*(a-3.41);
      wall(x,6.94,b-4.23,7.34,13.88,9.25);
      cornice(x,13.86,b-4.23,7.34,9.25);
      hip(x,14.06,b-4.23,7.95,9.87,2.17,zinc,0);
      for(let j=0;j<3;j++)sash(x,1.09+4.14*j,b+.4,4.26,3.12,3,3,'silver',2);
      for(let i of [-1,1])box(cream,x+i*2.23,6.74,b+.48,.22,11.67,.19);
      // High side windows and projected lintels.
      local(s*(a+.26),b-4.23,s*pi/2,()=>{
        for(let j=0;j<3;j++)sash(0,1.09+4.14*j,0,4.26,3.12,3,3,'silver',2);
      });
      sash(13.16*s,1.01,b,2.26,7.95,2,7,'dark',3);
      box(cream,s*13.14,9.23,b+.39,4.36,.62,.94);
      box(white,s*13.14,9.63,b+.39,4.51,.2,1.06);
    }
    for(let i=-2;i<=2;i++)sash(i*5.12,10.52,b,2.68,1.91,2,2,'dark',2);
    // The five glazed dining-room bays project from the two lower wings.
    const front=b+2.91;
    box(cream,0,.33,b+1.48,23.35,.66,3.16);
    box(steel,0,4.81,b+1.42,22.21,8.46,2.91);
    for(let i=-2;i<=2;i++){
      const x=i*4.36;
      sash(x,.69,front,3.87,8.23,4,8,'silver',0);
      for(let k of [-1,1])box(0xb7bbb2,x+1.05*k,4.85,front+.09,.095,8.19,.16);
      box(0xb7bbb2,x,4.72,front+.09,3.83,.16,.17);
    }
    for(let i=-2.5;i<=2.5;i++){
      const x=i*4.36;
      box(cream,x,4.87,front+.12,.83,9.35,.86);
      box(white,x,4.87,front+.54,.65,9.34,.1);
      box(cream,x,1.16,front+.18,1.09,1.12,1.08);
      box(white,x,1.77,front+.18,1.17,.14,1.17);
      for(let y of [3.25,5.16,7.12])plane(reveal,x,y,front+.596,.64,.021);
    }
    for(let sign of [-1,1])local(sign*11.11,b+1.45,sign*pi/2,()=>{
      sash(0,.71,0,2.46,8.27,3,8,'silver',0);
      box(cream,1.21*sign,4.86,0,.58,9.28,.74);
    });
    box(cream,0,9.37,b+1.79,23.22,.92,3.69);
    box(white,0,9.92,b+1.79,23.48,.23,3.82);
    box(zinc,0,10.11,b+1.79,23.51,.18,3.91);
    door(0,.64,front+.13,2.13,2.73,0xb6bcb4);
    // Shallow curved dining terrace and a stepped edge on the lawn.
    for(let j=0;j<3;j++){
      const t=.62-j*.2,shape=new THREE.Shape(),z=2.68+j*.32;
      shape.moveTo(-11.72,0);shape.lineTo(11.72,0);
      shape.quadraticCurveTo(0,-2*z,-11.72,0);
      put(new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:15}),j%2?0xd4bf9e:cream,0,0,front+.06).rotation.x=-pi/2;
    }
    box(cream,0,13.75,-3.25,18,.88,7.35);
    box(zinc,0,14.26,-3.25,18.31,.19,7.66);
  }
  if(type==='rec')recExterior(root,w,d,{box,wall,plane,put,sash,slope,hip,pediment,texture,local});
  if(type==='peabodylib') {
    // Tilton's Carnegie Library on the north end of the green. The Ionic
    // portico has a shield and garland, not the Administration fanlight.
    // https://sah-archipedia.org/buildings/TN-01-037-0060
    const pale=0xe7e0cf,lip=0xf1eada,buff=0xb6a48e,baseZ=b-.86;
    const spacing=2.515,portico=14.21;
    wall(0,5.68,-.43,w,11.36,d-.86);
    box(buff,0,.69,-.43,w+.22,1.38,d-.64);
    for(const y of [1.41,6.332])box(pale,0,y,-.43,w+.34,.181,d-.52);
    cornice(0,11.37,-.43,w,d-.86);
    hip(0,11.56,-.43,w+.64,d-.36,2.64,slate);
    const shell=new THREE.CircleGeometry(.781,20,0,pi),arch=new THREE.RingGeometry(.78,1.014,24,1,0,pi);
    const spiral=new THREE.TorusGeometry(.159,.04,5,15);
    function arched(x,y,z){
      sash(x,y,z,1.56,2.628,2,5,'light',1);
      const top=y+2.625;
      put(shell,glass,x,top,z+.08);
      put(arch,pale,x,top,z+.094);
      for(let j=1;j<6;j++)slope(lip,x,top,x+.789*Math.cos(j*pi/6),top+.789*Math.sin(j*pi/6),z+.108,.043,.066);
      box(lip,x,top,z+.119,1.63,.098,.114);
      box(pale,x,top+.873,z+.151,.297,.344,.207);
      box(pale,x,top+1.08,z+.057,2.26,.147,.259);
      for(const s of [-1,1]){
        box(pale,x+s*.902,y+1.28,z+.084,.227,2.67,.18);
        box(lip,x+s*1.008,y+1.965,z+.06,.089,3.616,.149);
        put(spiral,pale,x+s*.852,top+.697,z+.152);
      }
    }
    sides(0,-.43,w,d-.86,(len,k)=>{
      const n=k%2?5:13;
      for(let j=0;j<n;j++){
        const i=j-(n-1)*.5,x=k===0?spacing*i+(Math.abs(i)>2?Math.sign(i)*1.5:0):len*i/n;
        if(k===0&&i===0)continue;
        arched(x,1.998,0);
        sash(x,7.355,0,1.343,2.02,2,4,'light',1);
        plane(windows(2,1,'dark'),x,.72,.134,1.538,.636);
      }
      if(k===3){
        for(let i=0;i<4;i++){
          const x=(i-1.5)*2.347;
          box(pale,x,11.796,.041,1.656,.91,.316);
          plane(texture('peabody'+i,'letter',128,128,c=>{
            c.fillStyle='#e7e0cf';c.fillRect(0,0,128,128);c.font='bold 94px Georgia';
            c.textAlign='center';c.fillStyle='#847867';c.fillText('GPCT'[i],64,96);
          }),x,11.805,.206,.876,.808);
        }
      }
    });
    local(0,baseZ,0,()=>{
      box(buff,0,.773,1.43,portico,1.546,2.897);
      box(pale,0,1.569,1.43,portico+.149,.163,3.043);
      // Full-width flight, flanked by globe standards on cut-stone blocks.
      for(let j=0;j<10;j++){
        const h=(10-j)*.165,z=2.889+j*.26;
        box(pale,0,h/2,z+.127,portico-.36,h,.273);
        box(buff,0,h-.11,z+.268,portico-.36,.039,.026);
      }
      for(const s of [-1,1]){
        const x=s*7.192;
        for(let j=0;j<10;j++)box(cream,x,(10-j)*.0825+.15,3.034+j*.26,.49,(10-j)*.165+.3,.279);
        box(pale,x,1.15,4.21,.622,.146,3.103).rotation.x=.562;
        box(pale,x,.95,2.734,.811,1.896,.751);
        put(cap,steel,x,2.616,2.74,.083,1.421,.083);
        put(cap,steel,x,3.27,2.74,.177,.144,.177);
        put(new THREE.SphereGeometry(.222,10,7),0xffefcd,x,3.546,2.74);
      }
      for(let j=0;j<6;j++){
        const x=(j-2.5)*spacing,z=2.362;
        box(pale,x,1.762,z,1.127,.206,1.126);
        put(cap,buff,x,1.939,z,.523,.183,.523);
        put(cap,lip,x,2.071,z,.511,.105,.511);
        put(column,pale,x,6.196,z,.452,8.167,.452);
        put(cap,cream,x,10.245,z,.473,.192,.473);
        box(pale,x,10.54,z,1.283,.315,1.302);
        for(let s of [-1,1]){
         put(cap,cream,x+s*.448,10.36,z,.195,1.071,.195).rotation.x=pi/2;
         put(spiral,lip,x+s*.448,10.364,z+.539);
         put(cap,buff,x+s*.448,10.364,z+.546,.089,.056,.089).rotation.x=pi/2;
        }
      }
      box(pale,0,11.112,1.431,portico+.221,.938,3.232);
      box(lip,0,11.743,1.431,portico+.69,.207,3.521);
      for(let j=-16;j<=16;j++)box(lip,j*.443,11.605,3.057,.182,.186,.312);
      pediment(brick,0,11.817,2.98,portico+.61,2.825,9.69);
      for(let s of [-1,1]){
        slope(slate,0,14.785,s*7.693,11.846,-1.928,.246,10.143);
        slope(pale,0,14.615,s*7.533,11.775,3.145,.242,.441);
        slope(lip,0,14.754,s*7.687,11.869,3.257,.083,.425);
        for(let i=0;i<=9;i++){
          const x=.6+.175*i,y=12.274+(i-4.5)**2*.0235;
          box(i%2?pale:cream,x*s,y,3.116,.24,.351,.257).rotation.z=s*(i-4.5)*.184;
        }
      }
      const emblem=new THREE.Shape();
      emblem.moveTo(-.648,.512);emblem.lineTo(.648,.512);emblem.lineTo(.528,-.197);
      emblem.quadraticCurveTo(.437,-.489,0,-.72);emblem.quadraticCurveTo(-.437,-.489,-.528,-.197);emblem.closePath();
      const crest=new THREE.ExtrudeGeometry(emblem,{depth:.122,bevelEnabled:true,bevelThickness:.046,bevelSize:.045,bevelSegments:2});
      put(crest,lip,0,12.829,3.019);
      put(crest,buff,0,12.829,3.142,.826,.821,1);
      put(crest,pale,0,12.829,3.202,.733,.734,1);
      door(0,1.66,.059,2.38,3.311,0xae7338);
      box(cream,0,5.111,.161,2.907,.269,.377);
      header('PEABODY LIBRARY',5.596,.103,2.615,.296);
      sash(0,7.355,0,1.343,2.02,2,4,'light',1);
    });
  }
  // Keep the front of the projecting entrances within the walking boundary.
  // Scale the nested group only, since the world separately scales the plot.
  const extra={zeppos:1.56,rand:1.42,commons:3.55}[type];
  if(extra){
    const shell=new THREE.Group();
    shell.add(...root.children);
    shell.scale.z=d/(d+extra);
    shell.position.z=b*(shell.scale.z-1);
    shell.scale.x=w/(w+({zeppos:1.23,commons:1.05,rand:.48})[type]);
    root.add(shell);
  }
  if(type==='rand'){
    frame=new THREE.Group();
    frame.name='Sarratt terrace';
    frame.scale.set(w/52,1,d/34);
    root.add(frame);
    terrace3D({put,box,wall,T:THREE});
  }
  return root;
}
