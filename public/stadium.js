import * as THREE from './three.module.min.js';

// A compressed bowl with a walk-through east portal. +X points toward campus.
export function stadium(){
  const root=new THREE.Group(), PI=Math.PI;
  root.name='FirstBank Stadium';
  const ink=0x202733, gold=0xd7b060, silver=0xbfc9cd, cream=0xe6dcca,
    cement=0xb3aa9b, brick=0x95513e, glass=0x425d70, steel=0x515963,
    dark=0x121922, yellow=0xffdf32, orange=0xff6d25;
  const materials=new Map(), unit=new THREE.BoxGeometry(), quad=new THREE.PlaneGeometry();
  function attach(parent,x,y,z,yaw=0){
    const o=new THREE.Group(); parent.add(o); o.position.set(x,y,z);o.rotation.y=yaw;return o;
  }
  function mesh(parent,geometry,c,x,y,z,width,height,depth){
    if(!c.isMaterial&&!materials.has(c))materials.set(c,new THREE.MeshLambertMaterial({color:c}));
    const m=new THREE.Mesh(geometry,c.isMaterial?c:materials.get(c));
    m.scale.set(width,height,depth);m.position.set(x,y,z);
    m.castShadow=geometry!==quad;m.receiveShadow=true;parent.add(m);return m;
  }
  const box=(parent,c,x,y,z,w,h,d)=>mesh(parent,unit,c,x,y,z,w,h,d);
  function panel(parent,c,x,y,z,w,h,yaw=0,tilt=0,repeat=1){
    const g=repeat===1?quad:quad.clone();
    if(repeat!==1){
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*repeat);
    }
    const plane=mesh(parent,g,c,x,y,z,w,h,1);
    plane.rotation.set(tilt,yaw,0,'YXZ');
    plane.castShadow=false;
    return plane;
  }
  function paint(name,w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    draw(ctx,w,h);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;map.wrapS=THREE.RepeatWrapping;
    return new THREE.MeshLambertMaterial({map,name});
  }
  const label=(ctx,text,x,y,size,maxWidth,color,font='Arial')=>{
    ctx.fillStyle=color;ctx.font='900 '+size+'px '+font;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y,maxWidth);
  };
  const turf=paint('Dudley Field',1344,1968,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(24,24);
    c.fillStyle='#477849';c.fillRect(-28,-41,56,82);
    for(let n=0;n<10;n++){
      c.fillStyle=n%2?'#428552':'#478c56';
      c.fillRect(-18,-32.5+6.5*n,36,6.5);
    }
    c.fillStyle='#152024';
    c.fillRect(-18,-39,36,6.5);c.fillRect(-18,32.5,36,6.5);
    let seed=6;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647;}
    for(let n=0;n<47000;n++){
      c.fillStyle=n%2?'#ebffd716':'#18342718';
      c.fillRect(-28+rand()*56,-41+rand()*82,.06,.12);
    }
    c.strokeStyle='#f7f6df';c.lineWidth=.28;c.strokeRect(-18,-39,36,78);
    c.lineWidth=.09;
    for(let i=-50;i<=50;i++){
      const z=.65*i;
      if(i%5===0){
        c.fillStyle='#fffde9';c.fillRect(-18,z-.05,36,.1);
      }else for(const s of [-1,1])for(const x of [3.7,17.24]){
        c.fillStyle='#ffffe8';c.fillRect(s*x-.22,z-.054,.44,.108);
      }
      if(i%10===0&&Math.abs(i)!==50)for(const s of [-1,1]){
        c.save();c.translate(s*12.68,z);c.rotate(-s*PI/2);
        label(c,String(50-Math.abs(i)).split('').join(' '),0,.04,1.96,3.68,'#ffffea');
        if(i!==0){
          const x=s*Math.sign(i);
          c.beginPath();c.moveTo(1.85*x,0);c.lineTo(1.4*x,-.19);c.lineTo(1.4*x,.19);c.fill();
        }
        c.restore();
      }
    }
    for(let i=0;i<2;i++){
      label(c,'V A N D E R B I L T',0,-35.52,4.72,32.3,'#dfc080');
      c.fillStyle='#dfbb69';c.fillRect(-16,-38.36,32,.105);
      c.fillRect(-16,-33.05,32,.105);
      c.strokeStyle='#f9f6d9';c.lineWidth=.11;c.strokeRect(-23.8,-21,4.3,42);
      for(let j=-38;j<39;j+=1.6)c.fillRect(-19.1,j,.08,1.07);
      c.rotate(PI);
    }
    // Custom serif letter at midfield, legible on approach from the east.
    c.rotate(-PI/2);
    c.font='900 12px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=1.14;c.strokeStyle='#f3e6c1';c.strokeText('V',0,.28);
    c.lineWidth=.77;c.strokeStyle='#121a27';c.strokeText('V',0,.28);
    c.fillStyle='#d9b571';c.fillText('V',0,.28);
  });
  panel(root,turf,0,.06,0,56,82,0,-PI/2);

  const signs=(name,words,face,letters)=>paint(name,1024,128,(c,w,h)=>{
    c.fillStyle=face;c.fillRect(0,0,w,h);
    c.fillStyle='#d6ad60';c.fillRect(0,0,w,6);c.fillRect(0,h-6,w,6);
    label(c,words,w/2,h/2+4,88,w-58,letters);
  });
  const arena=signs('Stadium name','FirstBank Stadium','#18212b','#fff4da');
  const cheer=signs('Stadium cheer','A N C H O R   D O W N','#181f28','#e6c57e');
  const team=signs('Team','V A N D E R B I L T','#d7b776','#161e28');
  const seats=paint('Seat bays',512,64,(c,w,h)=>{
    c.fillStyle='#212836';c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++){
      const x=3+j*28;
      c.fillStyle=j%3===1?'#3d4750':'#353e4b';c.fillRect(x,4,25,48);
      c.fillStyle='#68737b';c.fillRect(x,4,25,5);
      c.fillStyle='#242b32';c.fillRect(x+4,13,17,27);
      c.fillStyle='#a8abad';c.fillRect(x+9,12,7,4);
    }
    c.fillStyle='#c5b697';c.fillRect(453,0,59,h);
    c.fillStyle='#e4ddd1';c.fillRect(453,0,59,6);c.fillRect(453,32,59,6);
    c.fillStyle='#edca73';c.fillRect(451,0,5,h);c.fillRect(507,0,5,h);
  });
  const scoreboard=paint('Stadium video screen',1024,448,(c,w,h)=>{
    c.fillStyle='#111b27';c.fillRect(0,0,w,h);
    c.fillStyle='#dab874';c.fillRect(0,0,w,81);c.fillRect(0,h-7,w,7);
    label(c,'V A N D E R B I L T',512,45,64,884,'#171e2b');
    for(const s of [-1,1]){
      const x=512+s*342;
      label(c,s<0?'HOME':'GUEST',x,155,45,254,'#dcb876');
      label(c,'00',x,295,165,270,'#fffcf4');
      c.fillStyle='#665b48';c.fillRect(512+s*173,120,3,270);
    }
    label(c,'15:00',512,222,95,293,'#ffcf6c');
    label(c,'QTR   1',512,328,45,227,'#edeee2');
  });
  const lamps=paint('Stadium floodlights',512,192,(c,w,h)=>{
    c.fillStyle='#33434e';c.fillRect(0,0,w,h);
    for(let r=0;r<3;r++)for(let j=0;j<8;j++){
      c.fillStyle='#afbac3';c.beginPath();c.arc(32+j*64,32+r*64,29,0,2*PI);c.fill();
      c.fillStyle='#ffffeb';c.beginPath();c.arc(32+j*64,32+r*64,24,0,2*PI);c.fill();
    }
  });

  function stands(x,z,yaw,span,depth,bays,fullSpan){
    const part=attach(root,x,0,z,yaw),run=(depth-1.35)/15;
    box(part,ink,0,.79,-depth/2,span,1.58,depth);
    box(part,gold,0,1.48,-.015,span,.114,.1);
    const ribbonCount=span>60?5:span>35?3:2;
    for(let i=0;i<ribbonCount;i++){
      panel(part,i%2?team:cheer,span*((i+.5)/ribbonCount-.5),.776,.018,span/ribbonCount-.94,.916);
    }
    for(let i=0;i<15;i++){
      const height=1.754+i*.56,front=-.35-i*run;
      if(x<0)box(part,cement,0,height-.17,front-run/2,span,.34,run);
      else box(part,cement,0,height*.5,front-run/2,span,height,run);
      box(part,steel,0,height+.092,front-run*.28,span,.167,run*.52);
      panel(part,seats,0,height+.256,front-run*.51,span,.48,0,0,bays);
    }
    if(x<0){
      // Viewed from Natchez Trace the rear of the west stand exposes its
      // steel cross-bracing above a low brick sill.
      const rear=-depth,units=18,width=fullSpan/units,h=8.6;
      box(part,brick,0,.69,rear+.10,fullSpan,1.38,.36);
      box(part,cement,0,1.42,rear+.10,fullSpan,.10,.43);
      for(let i=0;i<=units;i++){
        const x=fullSpan*(i/units-.5);
        box(part,silver,x,h/2+1.45,rear,.16,h,.19);
        if(i===units)break;
        for(const sign of [-1,1]){
          const member=box(part,silver,x+width/2,h/2+1.45,rear+.39,.10,Math.hypot(h,width),.12);
          member.rotation.z=sign*Math.atan2(width,h)
        }
        for(let k=1;k<8;k++)box(part,steel,x+width*k/8,2.12,rear-.09,.037,1.22,.038)
      }
      for(const y of [2.73,5.45,9.96])box(part,silver,0,y,rear,fullSpan,.13,.22);
      return part
    }
    box(part,brick,0,5.243,-depth+.514,fullSpan,10.486,1.025);
    box(part,cream,0,10.458,-depth+.456,fullSpan,.368,1.409);
    box(part,cream,0,4.125,-depth+.382,fullSpan,.35,1.197);
    const arches=Math.round(fullSpan/8.3);
    for(let i=0;i<arches;i++){
      const a=fullSpan*((i+.5)/arches-.5),size=fullSpan/arches;
      box(part,cream,a-size*.466,4.952,-depth+.225,.521,9.9,.741);
      box(part,glass,a,6.974,-depth-.032,size*.733,2.25,.14);
      box(part,cream,a,8.245,-depth-.061,size*.758,.34,.208);
      box(part,cream,a,6.964,-depth-.127,.131,2.371,.088);
      box(part,ink,a,1.75,-depth-.019,size*.732,3.5,.108);
      box(part,glass,a,1.428,-depth-.091,size*.636,2.761,.125);
      box(part,silver,a,1.392,-depth-.181,.103,2.781,.071);
    }
    return part;
  }
  const home=stands(-28,0,PI/2,82,16,8,82);
  for(const s of [-1,1])stands(28,s*25,-PI/2,32,16,3,32);
  const north=stands(0,-41,0,56,14,6,88);
  const south=stands(0,41,PI,56,14,6,88);
  // West press box and the south hospitality level.
  function pavilion(parent,z,span){
    box(parent,cream,0,12.747,z,span,4.93,6.792);
    box(parent,ink,0,10.891,z,span+.419,.562,7.064);
    box(parent,glass,0,13.098,z+3.425,span-.385,2.703,.108);
    box(parent,glass,0,13.098,z-3.425,span-.385,2.703,.108);
    box(parent,ink,0,15.312,z,span+1.183,.42,7.798);
    box(parent,gold,0,15.581,z,span+1.192,.167,7.825);
    const n=Math.floor(span/3.3);
    for(let i=0;i<=n;i++){
      const x=(i/n-.5)*(span-.32);
      box(parent,cream,x,13.1,z,.172,2.883,7.077);
    }
    if(parent!==home)panel(parent,arena,0,12.908,z-3.598,21,2.585,PI);
  }
  pavilion(home,-12.54,43);
  pavilion(south,-10.59,51);
  for(const end of [north,south]){
    const isNorth=end===north;
    const y=isNorth?15.262:12.643,z=isNorth?-11.51:-6.665;
    if(isNorth)for(const s of [-1,1])box(end,ink,8*s,12.2,z,.638,6.18,.766);
    box(end,ink,0,y,z,22.81,9.98,.723);
    panel(end,scoreboard,0,y,z+.383,22.1,9.67);
    if(isNorth)panel(end,team,0,y,z-.379,21.52,3.12,PI);
    panel(end,cheer,0,y+5.702,z,19.922,1.453);
    box(end,ink,0,y+5.693,z-.203,20.072,1.602,.353);
  }

  // Four corner concourses close the gaps between the long stands and end sections.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=36*sx,z=48*sz;
    box(root,brick,x,5.122,z,15.96,10.244,12.34);
    box(root,cream,x,10.301,z,16.106,.527,12.634);
    box(root,ink,x,10.656,z,15.097,.22,11.604);
    for(const off of [-4.175,0,4.175]){
      box(root,glass,sx*43.992,6.879,z+off,.108,2.244,3.492);
      box(root,ink,sx*43.992,1.637,z+off,.111,3.274,3.5);
      box(root,cream,sx*44.03,4.095,z+off,.221,.396,4.124);
    }
    const tower=attach(root,x,0,z,Math.atan2(-x,-z));
    box(tower,steel,0,17.353,0,.495,13.451,.495);
    box(tower,steel,0,22.456,0,5.177,.358,.434);
    for(const side of [-1,1])box(tower,steel,1.178*side,21.362,0,.197,3.272,.207).rotation.z=-side*.758;
    const fixture=attach(tower,0,24.11,0);
    fixture.rotation.x=.49;
    box(fixture,steel,0,0,0,8.479,3.295,.442);
    panel(fixture,lamps,0,0,.235,8.257,3.096);
  }

  // East entry remains open across the full 18 m gap below the sign.
  const entry=attach(root,44,0,0,PI/2);
  for(const s of [-1,1]){
    box(entry,brick,s*10.376,6.587,-1.74,2.742,13.174,3.483);
    box(entry,cream,s*10.376,13.226,-1.74,3.272,.527,3.893);
    box(entry,cream,s*10.376,.649,-1.74,3.013,1.296,3.751);
    box(entry,gold,s*10.376,8.829,.096,.147,6.917,.225);
    box(entry,cream,s*10.376,4.8,-1.74,3.022,.326,3.717);
  }
  box(entry,ink,0,9.478,-1.738,18.032,3.388,2.137);
  box(entry,gold,0,11.216,-1.738,18.067,.124,2.347);
  panel(entry,arena,0,9.469,-.64,17.87,2.867);
  panel(entry,cheer,0,9.469,-2.836,17.87,2.867,PI);
  box(entry,cement,0,.028,-8,17.911,.056,16);
  for(const s of [-1,1])box(entry,gold,s*8.29,.032,-8,.153,.066,16);
  // Gold handrails follow the stepped inner ends of the visitor stands.
  for(const s of [-1,1]){
    for(let i=0;i<=14;i+=2){
      const x=28.35+i*14.65/15;
      box(root,ink,x+.15,2.228+i*.56,s*9.133,.082,.982,.082);
    }
    box(root,gold,35.337,6.644,s*9.133,16.002,.101,.101).rotation.z=Math.atan(.56*15/14.65);
    box(root,ink,36,1.16,s*9.025,14.183,2.312,.113);
    box(root,gold,36,2.309,s*9.025,14.183,.097,.126);
    panel(root,team,36,1.176,s*8.941,12.885,1.561,s===1?PI:0);
    for(let i=0;i<8;i++){
      const x=32.4+1.31*i;
      box(root,steel,x,2.46+.374*i,9.066*s,.226,.701+.718*i,.151);
    }
  }
  // Goal standards, foam covers, orange pylons.
  for(const s of [-1,1]){
    box(root,ink,0,.926,39.967*s,.534,1.747,.534);
    box(root,yellow,0,2.146,39.967*s,.204,1.047,.204);
    box(root,yellow,0,2.669,39.485*s,.173,.17,1.148);
    box(root,yellow,0,2.693,39*s,4.477,.146,.147);
    for(const side of [-1,1]){
      box(root,yellow,side*2.177,5.393,39*s,.127,5.527,.127);
      for(const zz of [39,32.5])box(root,orange,side*18.174,.283,zz*s,.14,.446,.14);
    }
  }
  return root;
}
