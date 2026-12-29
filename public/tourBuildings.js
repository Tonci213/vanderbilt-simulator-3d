import * as T from './three.module.min.js';

// The four inscriptions share one atlas, so the neighborhood can batch their faces.
const titles = {
  bookstore: 'Vanderbilt Bookstore',
  benson: 'Benson Hall',
  science: 'Engineering and Science Building',
  studio: 'E. Bronson Ingram Studio Arts Center'
};
const labels = Object.keys(titles);
let lettering;

function inscription(key) {
  if (!lettering) {
    const c = document.createElement('canvas');
    c.width = 1536;
    c.height = labels.length * 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1b2930';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 84px Georgia, serif';
    labels.forEach((id, i) => {
      const y = 128 * i;
      ctx.fillStyle = '#c9a563';
      for (const h of [10, 114]) ctx.fillRect(15, y + h, c.width - 30, 4);
      ctx.fillStyle = '#fff2d2';
      ctx.fillText(titles[id], c.width / 2, y + 67, c.width - 80);
    });
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    lettering = new T.MeshLambertMaterial({map});
  }
  const plane = new T.PlaneGeometry();
  const uv = plane.attributes.uv;
  const row = labels.indexOf(key);
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, 1 - (row + .04 + .92 * (1 - uv.getY(i))) / labels.length);
  }
  return plane;
}

const brick = 0x974f3b, darkBrick = 0x723c31, cream = 0xefe2c5, sand = 0xd3bfa4;
const glass = 0x385969, reflection = 0x7897ab, iron = 0x293941, slate = 0x464d57;
const arch = new T.CircleGeometry(.5, 16, 0, Math.PI);
const roof = new T.CylinderGeometry(.49, Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4);
const spire = new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1, false, Math.PI / 4);

// Each building supplies its own complete shell.
export function tourBuilding(b, p, box, post, node) {
  const {feature, w, d, h} = p;
  if (!Object.hasOwn(titles, feature) && feature !== 'westrow') return;
  const f = d / 2, sides = [-1, 1];
  const block = (...args) => box(b, ...args);
  const face = (color, x, y, z, width, height) => block(color, x, y, f + z, width, height, .09);
  function plaque(y, z, width, height) {
    face(iron, 0, y, z, width + .12, height + .1);
    const plate = inscription(feature);
    node(b, plate, lettering, 0, y, f + z + .06, width, height, 1);
  }
  function windows(x, y, z, width, height, columns, rows, trim = iron) {
    face(glass, x, y + height / 2, z, width, height);
    const dy = height / rows;
    for (let j = 0; j < rows; j++) {
      face(reflection, x, y + (j + .78) * dy, z + .07, width, dy * .41);
      face(trim, x, Math.max(.06, y + j * dy), z + .14, width, .12);
    }
    for (let i = 0; i <= columns; i++) {
      face(trim, x + width * (i / columns - .5), y + height / 2, z + .16, .11, height);
    }
    face(trim, x, y + height, z + .14, width, .13);
  }

  if (feature === 'bookstore') {
    // Two glazed storefront levels beneath the taller block along West End.
    const towerW=w*.548, towerH=33, tx=-w*.094;
    block(sand,0,5,0,w,10,d);
    block(cream,0,9.97,0,w+.31,.29,d+.52);
    block(slate,0,10.11,0,w-.13,.19,d-.3);
    // Office tower is set back from the lower retail frontage.
    block(0x75483a,tx,10+towerH*.5,-2.45,towerW,towerH,14.4);
    for(const s of sides){
      const front=wing(tx,-2.45+s*7.23,s>0?0:Math.PI);
      const flank=wing(tx+s*towerW/2,-2.45,s*Math.PI/2);
      for(const [wall,width,n] of [[front,towerW,20],[flank,14.4,6]]){
        for(let k=0;k<10;k++){
          const y=10.25+k*3.19;
          box(wall,k%2?0x587783:0x5a788a,0,y+1.26,.075,width-.17,2.52,.17);
          box(wall,0x7e919b,0,y+2.08,.174,width-.28,.61,.06);
          box(wall,0xbd9a7e,0,y+.01,.17,width+.17,.18,.37);
          box(wall,0xa47458,0,y+2.62,.16,width+.17,.2,.28);
        }
        for(let k=0;k<=n;k++)box(wall,k%5===0?0xa5755b:iron,width*(k/n-.5),26,.225,k%5===0?.35:.082,31.8,.22);
        box(wall,0xd6b493,0,42.64,.11,width+.57,.31,.48);
      }
    }
    block(0x575b5e,tx,43.05,-2.45,towerW+.25,.3,14.64);
    block(sand, 0, 5.09, f + .11, w, 10.18, .38);
    const bay = w / 9;
    for (let i = -4; i <= 4; i++) {
      const x = i * bay;
      windows(x, .38, .4, bay - .88, 3.51, 5, 1);
      windows(x, 5.68, .84, bay - .16, 3.69, 5, 2);
      if (!i) continue;
      for (const j of [-1, 0, 1]) {
        face(0xb5895d, x, 1.05 + j * .43, .49, bay - 1.65, .115);
      }
      const awning = block(i % 2 ? iron : 0xba9257, x, 3.5, f + 1.02, bay * .73, .18, 1.68);
      awning.rotation.x = .19;
      block(iron, x, 3.28, f + 1.8, bay * .73, .25, .14);
    }
    for (const y of [5.47, 9.6]) block(cream, 0, y, f + .59, w + .2, .33, 1.19);
    for (const s of sides) {
      face(iron, s * 1.54, 1.83, .65, .13, 3.58);
      face(cream, s * .25, 1.47, .68, .07, .9);
    }
    plaque(4.66, .52, 12.2, 1.11);
    for(let k=-5;k<=5;k++){
      const x=k*7.06;
      block(0x5d6564,x,5.79,f+2.12,.068,9.16,.068);
      block(cream,x,10.17,f+1.16,.19,.21,2.28);
      if(!k)continue;
      block(0xa28263,x,.37,f+2.54,5.11,.71,.97);
      for(let j=-2;j<=2;j++)node(b,new T.IcosahedronGeometry(.74,1),0x4d7437,x+j,1.02,f+2.54,.9,1.13,.82);
    }
    block(0x505657,0,5.2,f+1.56,w,.13,1.54);
  }

  function wing(x,z,a=0) {
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;b.add(g);return g;
  }
  function gable(g,x,y,z,width,rise,depth,wall=brick) {
    const section=new T.Shape();
    section.moveTo(-width/2,0);section.lineTo(width/2,0);section.lineTo(0,rise);section.closePath();
    const geo=new T.ExtrudeGeometry(section,{depth,bevelEnabled:false});
    node(g,geo,wall,x,y,z-depth/2,1,1,1);
    for(const s of sides){
      box(g,slate,x+s*width/4,y+rise/2+.07,z,Math.hypot(width/2,rise)+.43,.16,depth+.55).rotation.z=-s*Math.atan2(rise,width/2);
      box(g,cream,x+s*width/4,y+rise/2,z+depth/2+.23,Math.hypot(width/2,rise)+.4,.16,.15).rotation.z=-s*Math.atan2(rise,width/2);
    }
  }
  function sash(g,x,y,z,width,height,trim=cream,panes=2) {
    box(g,trim,x,y,z,width+.2,height+.18,.16);
    box(g,0x202c30,x,y,z+.09,width,height,.08);
    box(g,0x465157,x,y+height*.24,z+.14,width-.12,height*.47,.04);
    box(g,iron,x,y,z+.175,width,.082,.07);
    for(let i=1;i<panes;i++)box(g,iron,x-width/2+i*width/panes,y,z+.18,.05,height,.06);
    box(g,trim,x,y-height/2-.08,z+.06,width+.36,.15,.39);
  }

  if (feature === 'benson') {
    // Three tall openings per wing on the piano nobile, then four paired
    // beneath each continuous cornice. The stair reaches the raised entry.
    const red=0x995238, limestone=0xd8cdb8, stone=0xb9b1a3;
    const top=14.4, base=3.25;
    block(red,0,top/2,0,w-1.8,top,d-2.4);
    for(const s of sides) {
      block(red,9.7*s,top/2,-.25,14.3,top,d-.5);
      block(stone,9.7*s,base/2,-.22,14.45,base,d-.23);
      for(let j=0;j<6;j++) {
        const y=.27+j*.52;
        for(let k=0;k<8;k++){
          const x=2.62+(k+.5)*1.77;
          block([0xc3bdb1,0xada69a,0xcfc9bc,0xb9b1a0][(k+3*j)%4],s*x,y,f-.07,1.74,.49,.15);
        }
      }
      for(const [y,x,width,depth,tint] of [[3.19,9.7,14.62,.38,limestone],[13.82,9.7,14.8,.19,limestone],[14.22,9.7,15,.46,cream]]) {
        block(tint,s*x,y,-.19,width,depth,d+.22);
      }
      for(let j=0;j<14;j++) block(limestone,s*(3.13+j*1.02),14.01,f+.03,.21,.36,.65);
      for(let j=0;j<3;j++){
        const x=s*(5.62+j*4.07);
        sash(b,x,1.54,f+.05,1.16,2.2,stone);
        sash(b,x,6.12,f-.18,1.68,4.43,limestone);
        node(b,arch,limestone,x,8.36,f+.005,2.01,.6,1);
        block(iron,x,5.32,f+.015,1.65,.054,.07);
        block(iron,x,7.18,f+.015,1.65,.054,.07);
      }
      for(let j=0;j<4;j++) sash(b,s*(5.41+j*2.86),11.04,f-.18,1.53,3.6,limestone);
      for(const y of [9.06,13.04])block(cream,s*9.7,y,f-.056,11.45,.29,.53);
      const side=wing(s*16.85,-.25,s*Math.PI/2);
      for(const x of [-6,-2,2,6]){
        sash(side,x,6.12,0,1.69,4.43,limestone);
        sash(side,x,11.04,0,1.53,3.6,limestone);
      }
      block(red,s*15,15.09,-3.5,1.4,5.1,1.9);
      block(sand,s*15,17.7,-3.5,1.61,.25,2.12);
    }
    node(b,roof,slate,0,15.94,-.2,34.9,3.05,d+.25);
    for(const s of sides){
      for(let j=0;j<8;j++)block(stone,s*(3+j*1.92),15.91,f-.83,.12,4.13,.12).rotation.x=-.747;
      const x=9.7*s;
      block(limestone,x,15.23,f-1.23,3.6,1.79,2.42);
      for(const k of sides)sash(b,x+k*.7,15.28,f,.94,1.4,limestone,1);
      gable(b,x,16.08,f-1.23,3.7,1.27,2.4,limestone);
    }
    // Recess the tower between the two projecting wings.
    const z=f-1.11;
    block(red,0,10.31,z-2.96,5.27,20.62,5.95);
    for(const [y,width,ht] of [[3.25,2.47,3.18],[9.01,1.64,3.91]]) {
      const door=y<5,trim=door?limestone:cream;
      block(trim,0,y+ht/2,z+.085,width+.81,ht,.19);
      node(b,arch,trim,0,y+ht,z+.19,width+.81,width+.81,1);
      block(door?0x49261b:iron,0,y+ht/2,z+.193,width,ht,.11);
      node(b,arch,0x1b2224,0,y+ht,z+.26,width,width,1);
      for(const s of sides)block(door?0x241917:glass,s*width*.238,y+ht*.62,z+.27,width*.37,ht*.58,.07);
      block(cream,0,y-.085,z+.12,width+.93,.22,.52);
      block(limestone,0,y+ht+width/2+.34,z+.24,.51,.65,.19);
    }
    for(const s of sides){
      block(0xccab6c,s*.13,4.72,z+.34,.057,.44,.08);
      sash(b,1.07*s,15.97,z+.04,1.45,2.04,cream,1);
      node(b,arch,cream,s*1.07,16.99,z+.2,1.66,1.63,1);
      node(b,arch,iron,s*1.07,16.99,z+.23,1.42,1.37,1);
    }
    for(const x of [-1.4,0,1.4])sash(b,x,19.06,z+.04,.97,1.78,cream,1);
    for(const y of [17.87,20.39,20.73])block(cream,0,y,z-2.97,5.84,.27,6.59);
    node(b,spire,0x595e62,0,23.98,z-2.97,5.59,6.48,6.25);
    for(const s of sides)for(const k of sides){
      post(b,cream,2.5*s,21.03,z-2.97+2.73*k,.115,1.37);
      post(b,sand,2.5*s,21.77,z-2.97+2.73*k,.19,.21);
    }
    gable(b,0,20.79,z-1.18,2.33,1.86,2.61,limestone);
    sash(b,0,21.33,z+.16,.71,.97,cream,1);
    post(b,iron,0,27.72,z-2.97,.055,1.24);
    post(b,sand,0,27.37,z-2.97,.26,.32);
    block(stone,0,1.64,z+1.33,4.38,3.28,2.66);
    for(let i=0;i<17;i++){
      let ht=3.25*(17-i)/17;
      block(stone,0,ht/2,z+2.82+i*.39,4.18,ht,.4);
      block(limestone,0,ht,z+2.84+i*.39,4.23,.07,.42);
    }
    for(const s of sides){
      for(let j=0;j<=5;j++){
        const zz=z+2.59+j*1.33,yy=3.49-j*.61;
        post(b,iron,s*1.99,yy+.49,zz,.046,1.14);
        block(stone,s*2.12,yy/2,zz,.39,yy,.33);
      }
      for(const [y,t,c] of [[1.86,.38,stone],[2.03,.46,limestone],[2.31,.05,iron],[2.98,.09,iron]])block(c,s*2.08,y,z+5.9,t,t*.62,7.42).rotation.x=.434;
      block(stone,2.12*s,.49,z+9.04,.71,.98,.76);
      block(limestone,2.12*s,1,z+9.04,.83,.16,.85);
    }
  }

  if (feature === 'science') {
    // The brick wall sweeps out over a glazed ground floor. Build each vertical
    // bay tangent to the arc so the glazing turns into the side elevation.
    const concrete=0xcec8bb, metal=0x8c9899, spandrel=0x32607a;
    const panels=[0x385b68,0x43687d,0x446a81,0x58879b,0x729db4,0x79a5b9];
    block(0x924c39,2,12.05,-4.9,45.4,24.1,20.6);
    block(0x877d74,1,24.42,-4.6,42.1,.81,17);
    function curtain(g,x,y,z,width,height,n,m){
      for(let j=0;j<m;j++) {
        box(g,panels[Math.floor(5*j/Math.max(1,m-1))],x,y+height*(j+.5)/m,z,width,height/m,.2);
        box(g,metal,x,y+height*j/m,z+.13,width,.07,.11);
      }
      for(let j=0;j<=n;j++) box(g,metal,x+width*(j/n-.5),y+height/2,z+.14,.083,height,.12);
    }
    function arc(a,r){
      return wing(Math.sin(a)*r,-22+Math.cos(a)*r,a);
    }
    const R=34,step=.094;
    for(let i=-6;i<=8;i++) {
      const a=i*step,bay=arc(a,R),width=2*R*Math.tan(step*.5);
      box(bay,concrete,0,5.26,-3.54,width+.14,.43,7.25);
      const ground=arc(a,R-2.78);
      curtain(ground,0,0,0,width*.93,5.08,2,2);
      if(i%2===0)post(bay,concrete,0,2.54,-.93,.39,5.08);
      if(i<=4) {
        box(bay,0x99573f,0,14.68,-3.58,width+.06,18.56,7.16);
        box(bay,concrete,0,24.12,-3.46,width+.09,.57,7.12);
        const count=(i===-2||i===2||i===4)?2:1;
        for(let k=0;k<count;k++){
          const x=(k-(count-1)/2)*1.33,ww=count===2?.91:1.42;
          for(const [y,ht,j] of [[6.17,2.76,0],[9.65,2.77,1],[13.2,2.67,2],[16.51,6.58,3]]){
            box(bay,0x532f28,x,y+ht*.5,.013,ww+.2,ht+.17,.064);
            box(bay,panels[j+1],x,y+ht*.5,.053,ww,ht,.069);
            box(bay,metal,x,y+ht*.65,.111,ww,.063,.06);
            box(bay,concrete,x,y-.025,.102,ww+.1,.08,.19);
          }
        }
      } else {
        box(bay,spandrel,0,14.8,-3.66,width,18.78,7.18);
        curtain(bay,0,5.42,0,width,18.92,3,9);
        box(bay,concrete,0,24.38,-3.47,width+.17,.19,7.28);
      }
    }
    // The Wond'ry pavilion projects past the arc. Rotate its corner to expose
    // the two different glazed elevations above the recessed door.
    const pod=wing(-15.65,8.43,-.15);
    box(pod,concrete,0,8.82,-.87,17.16,10.37,15.96);
    box(pod,0xa3aaa8,0,14.11,-.87,17.37,.25,16.18);
    box(pod,glass,0,1.9,-1.43,16.13,3.8,13.47);
    curtain(pod,0,.28,5.34,15.88,3.31,11,1);
    curtain(pod,1.65,3.89,7.16,11.41,9.85,9,5);
    for(const x of [-7.26,-4.6,7.64])post(pod,concrete,x,1.92,6.07,.25,3.84);
    for(const x of [-4.14,-1.31,1.52,4.35,7.18])box(pod,0xe2ded3,x,8.85,7.42,.2,10.28,.48);
    const flank=new T.Group();pod.add(flank);flank.rotation.y=Math.PI/2;flank.position.x=8.63;
    curtain(flank,-1.01,3.79,0,10.6,9.91,8,5);
    for(let j=0;j<6;j++)block(concrete,-7.27,.082*(6-j),f+.52+j*.39,12.24,.164*(6-j),.415);
    block(iron,-3.71,4.64,10.75,6.09,.17,2.36);
    for(const x of [-5.51,-4.3,-3.09,-1.88]){
      block(0x263d49,x,2.16,9.45,1.14,2.52,.26);
      block(cream,x,2.08,9.62,.81,.067,.093);
    }
    // Door bank framed by the west pavilion's curtain wall.
    box(pod,iron,0,1.66,5.55,3.21,3.32,.26);
    for(const side of sides){
      box(pod,glass,side*.774,1.82,5.701,1.37,2.63,.079);
      box(pod,cream,side*.163,1.31,5.783,.063,.67,.059);
    }
  }

  if (feature === 'studio') {
    // Low courtyard, glazed bridge, freestanding circular stair, then a
    // separate studio wing with parallel banks of north-facing skylights.
    const red=0x804639, dark=0x542e26, concrete=0xd6c2b0;
    block(red,-1.8,4.4,-8.8,28.6,8.8,10.4);
    block(cream,-11.58,4.42,-5.66,9.8,8.84,12.83);
    block(slate,-1.86,8.89,-8.82,29,.21,10.65);
    for(let j=0;j<4;j++){
      const x=-15.1+j*2.28;
      for(let y of [2.01,5.61])sash(b,x,y,.84,1.79,2.73,cream,2);
    }
    block(0xaca59c,-9.86,3.52,4.3,13.3,.28,2.92);
    for(const x of [-15.84,-11.6,-7.36,-3.13])post(b,0x766a60,x,1.7,5.31,.096,3.4);
    block(red,8.72,4.74,-.99,15.42,9.48,25.91);
    block(concrete,1.47,4.52,7.84,3.91,9.04,9.33);
    block(iron,-.87,4.56,10.65,.91,8.9,.22);
    for(let j=0;j<3;j++){
      const x=5.67+4.26*j;
      block(dark,x,8.21,12,3.91,1.41,.16);
      block(0x27333a,x,8.16,12.1,3.47,.93,.12);
      block(slate,x,8.74,12.42,3.88,.081,.87);
      block(dark,x-2.1,3.68,12.08,.11,7.46,.26);
      for (const k of sides) {
        sash(b,x+k*.94,5.41,12,1.46,1.8,red,2);
        block(iron,x+k*.94,2.74,12.08,1.57,.65,.18);
        block(0x25313a,x+k*.94,.55,12.08,1.57,.81,.18);
      }
    }
    for(let j=0;j<4;j++){
      const z=9.04-6.53*j;
      block(glass,9.81,10.15,z+2.8,13.08,1.61,.2);
      for(let k=0;k<=8;k++)block(iron,3.37+k*1.61,10.11,z+3,.09,1.47,.11);
      block(slate,9.8,10.08,z,13.54,.19,6.95).rotation.x=-.232;
      for(let k=0;k<=15;k++)block(0x747374,3.31+k*.864,10.19,z,.04,.08,6.88).rotation.x=-.232;
    }
    const x=-4.12,z=10.48,r=3.49;
    const cylinder=new T.CylinderGeometry(1,1,1,40);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+.24;
      block(red,x+Math.sin(a)*2.71,1.58,z+Math.cos(a)*2.71,.64,3.16,.65).rotation.y=a;
    }
    node(b,cylinder,red,x,7.29,z,r,8.44,r);
    for(const y of [3.1,11.55])node(b,cylinder,y>10?slate:dark,x,y,z,r+.26,.25,r+.26);
    for(let j=0;j<8;j++){
      for(let k=-1;k<=1;k++){
        const a=(j+k*.218)*Math.PI/4,g=wing(x+r*Math.sin(a),z+r*Math.cos(a),a);
        for(const [y,height] of [[5.17,1.77],[9.02,3.37]]){
          box(g,0x242a29,0,y,0,.585,height,.08);
          box(g,0x364244,0,y+height*.22,.047,.57,height*.37,.032);
          box(g,darkBrick,0,y-height/2-.09,.045,.61,.13,.13);
        }
      }
    }
    block(concrete,-3.61,.27,14.66,8.24,.54,1.63);
    // Glass double door at the end of the round studio stair's arcade.
    block(iron,1.47,1.75,12.536,2.16,3.45,.102);
    for(const s of sides){
      block(glass,1.47+s*.53,1.92,12.602,.926,2.49,.069);
      block(cream,1.47+s*.117,1.36,12.649,.045,.59,.061);
      block(iron,1.47+s*.53,2.71,12.651,.946,.081,.061);
    }
    for(let j=0;j<5;j++)block(concrete,-3.61,.054*(5-j),15.65+.36*j,8.24,.108*(5-j),.37);
  }
  if(feature==='westrow') {
    for(const s of sides){
      const house=wing(s*7.49,-s*1.45,0);
      const wall=s<0?0x99563c:0x9b6044;
      box(house,wall,0,3.53,0,11.42,7.06,17);
      box(house,sand,0,.34,0,11.63,.68,17.21);
      gable(house,0,7.06,0,11.5,3.13,17.14,wall);
      const bay=new T.Group();house.add(bay);bay.rotation.y=s*Math.PI/2;
      box(bay,wall,-4.23,3.61,4.53,5.36,7.22,4);
      gable(bay,-4.23,7.22,4.52,5.41,2.22,4.17,wall);
      box(house,wall,-1.41,9.96,1.49,1.18,3.74,1.2);
      box(house,slate,-1.41,11.82,1.49,1.41,.21,1.38);
      for(let k of [-1,0,1]){
        sash(house,k*3.61,5.19,8.52,1.28,2.12,sand);
        if(k)sash(house,k*3.61,2.21,8.52,1.31,2.16,sand);
      }
      for(let k=0;k<4;k++)for(let y of [2.21,5.19])sash(bay,-6+k*3.71,y,k<2?6.56:5.73,1.11,2.04,sand);
      box(house,iron,0,1.93,8.57,1.53,2.76,.18);
      box(house,slate,0,3.42,9.23,3.65,.24,1.62);
      for(let k of sides)post(house,iron,k*1.53,1.99,9.79,.067,2.91);
      for(let j=0;j<4;j++)box(house,sand,0,.08*(4-j),9.25+.37*j,3.62,.16*(4-j),1.53);
    }
  }
}
