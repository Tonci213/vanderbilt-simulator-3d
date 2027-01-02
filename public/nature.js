import {leafTransmission} from './cinematic.js';
import {nursingGrade} from './nursingWalk.js';
import * as THREE from './three.module.min.js';

// Unit-size tree prototypes, shared across the arboretum. All variation is seeded
// so the planted areas stay in the same place when changing graphics settings.
const V = THREE.Vector3, TAU = Math.PI * 2;
function random(seed) {
  let s = (seed * 4294967296) >>> 0;
  return () => {
    s = (Math.imul(s,1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Paint small, pointed leaves into a tile for the canopy and a cutout for the
// outer twigs. Work in linear space so mipmaps keep the distant canopy bright.
function leafMap(spray = false) {
  const n = spray ? 128 : 256, pixels = new Uint8Array(n*n*4);
  const r = random(.285782);
  const ink = (x,y,k) => {
    const i = 4 * ((x & (n-1)) + (y & (n-1))*n);
    pixels[i] = k; pixels[i+1] = k; pixels[i+2] = k; pixels[i+3] = 255;
  };
  const leaf = (cx,cy,w,h,angle,k) => {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let y=Math.floor(cy-h); y<=cy+h; y++) {
      for (let x=Math.floor(cx-h); x<=cx+h; x++) {
        const u = (x-cx)*cos + (y-cy)*sin, v = (y-cy)*cos - (x-cx)*sin;
        if (Math.abs(u/w) + (v/h)**2 < 1) ink(x,y, u<0 ? k : k*.88);
      }
    }
  };
  if (spray) {
    for (let j=0;j<5;j++) {
      const a = (j-2)*.55, len = 88 - Math.abs(j-2)*12;
      for (let l=0;l<=len;l+=.45) {
        for (let t=0;t<2;t++) ink(Math.round(64+l*Math.sin(a))+t,Math.round(109-l*Math.cos(a)),100);
      }
      for (let i=0;i<10;i++) {
        const d = len*(.16+.09*i), b = a+(i%2 ? 1:-1)*(.5+r()*.9);
        const x = 64 + Math.sin(a)*d + Math.sin(b)*8;
        const y = 109 - Math.cos(a)*d - Math.cos(b)*8;
        if (x>14 && x<114 && y>14 && y<114) leaf(x,y,5+r()*4,9+r()*5,b,135+r()*120);
      }
    }
  } else {
    pixels.fill(0);
    for (let j=0;j<209;j++) {
      const cx = r()*n, cy = r()*n, base = 72+r()*125;
      for (let i=0; i<15; i++) {
        leaf(cx+(r()-.5)*35, cy+(r()-.5)*30, 2+r()*4, 5+r()*5, r()*TAU, base+r()*55);
      }
    }

  }
  const t = new THREE.DataTexture(pixels,n,n);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  if (!spray) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

// Repeating bark ridges wrap around each limb and run along its growth axis.
function barkMap(){
  const w=128,h=256,pixels=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w*TAU,v=y/h*TAU;
    const warp=.48*Math.sin(v+2*u)+.22*Math.sin(3*v-2*u);
    const grain=Math.cos(13*u+warp*2.6)+.42*Math.cos(23*u-warp);
    const furrow=Math.max(0,Math.min(1,(grain-.48)*1.6));
    const fleck=.5+.5*Math.sin(51*u+1.2*Math.cos(9*v+u));
    const tone=Math.round(242-67*furrow+9*fleck);
    const i=4*(x+y*w);
    pixels[i]=pixels[i+1]=pixels[i+2]=tone;pixels[i+3]=255;
  }
  const map=new THREE.DataTexture(pixels,w,h);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;map.anisotropy=2;map.needsUpdate=true;
  return map;
}

function shape() {
  const p=[], normals=[], rgb=[], uv=[];
  function triangle(a,b,c,brightness,mix=.5) {
    const face = new V().subVectors(b.p,a.p).cross(new V().subVectors(c.p,a.p)).normalize();
    const x = Math.abs(face.x), y = Math.abs(face.y), z = Math.abs(face.z);
    for (const v of [a,b,c]) {
      const n = face.clone().lerp(v.n,mix).normalize(), g = brightness*v.light;
      p.push(v.p.x,v.p.y,v.p.z);
      normals.push(n.x,n.y,n.z);
      rgb.push(g, g*(.95+.04*v.light),g*(.96+.028*v.light));
      if (v.uv) uv.push(...v.uv);
      else uv.push((x>z && x>y ? v.p.z : v.p.x)*4.3,(y>x && y>z ? v.p.z : v.p.y)*4.3);
    }
  }
  function build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    return g;
  }
  return {triangle,build};
}

// Continuous tapered limbs with irregular cross sections and darker grooves.
function branch(mesh, r, path, radii, sides) {
  let prev,length=0;
  const shades = Array.from({length:sides},() => .63+r()*.6);
  for (let i=0;i<path.length;i++) {
    if(i)length+=path[i].distanceTo(path[i-1]);
    const axis = new V().subVectors(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]).normalize();
    const u = new V().crossVectors(axis,new V(0,0,1)).normalize(), v = new V().crossVectors(axis,u);
    const ring = [];
    for(let j=0;j<sides;j++) {
      const a = j/sides*TAU, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      const p = path[i].clone().addScaledVector(n,radii[i]*(.89+.22*r()));
      ring.push({p,n,uv:[j/sides,length*3.6],light:shades[j]*(p.y<.015 ? .45 : p.y>.34 ? .67 : 1)});
    }
    ring.push({...ring[0],uv:[1,length*3.6]});
    if(prev) for(let j=0;j<sides;j++) {
      const k=j+1;
      mesh.triangle(prev[j],prev[k],ring[j],1,.35);
      mesh.triangle(ring[j],prev[k],ring[k],1,.35);
    }
    prev=ring;
  }
}

function prototype(id,q,shrub) {
  const r = random(.0417+id*.12395+(shrub ? .57 : 0));
  const wood=shape(), canopy=shape(), edges=shape();
  const slant = (r()-.5)*.092;
  // Radially jittered crowns with staggered rings. Downward surfaces and the
  // lower portions of the crown are darker, even without real-time shadows.
  function crown(center,rx,ry,rz,sides,rings,light,sprays=0) {
    const phase = r()*TAU;
    const vertex = (a,b,amount) => {
      const u = Math.cos(b)*Math.cos(a), v = Math.sin(b), w = Math.cos(b)*Math.sin(a);
      const p = center.clone().add(new V(u*rx,v*ry,w*rz).multiplyScalar(amount));
      const n = new V(u/rx,v/ry,w/rz).normalize();
      const occlusion = Math.min(1, (shrub ? .4+p.y : .3+p.y*.9));
      return {p,n,light:light*occlusion*(1+.24*v)*(.89+.22*r())};
    };
    const bottom=vertex(0,-Math.PI/2,.93), top=vertex(0,Math.PI/2,.99);
    let last;
    for (let i=0;i<rings;i++) {
      const ring = [];
      for (let j=0;j<sides;j++) {
        const a=phase+TAU*(j+.47*(i%2)+.22*r())/sides;
        const b=Math.PI*((i+1)/(rings+1)-.5)+.25*(r()-.5);
        ring.push(vertex(a,b,.8+.4*r()));
      }
      const tri=(a,b,c) => canopy.triangle(a,b,c,1.33+r()*.41,.57);
      for (let j=0;j<sides;j++) {
        const k=(j+1)%sides;
        if (!last) tri(bottom,ring[j],ring[k]);
        else {
          tri(last[j],ring[j],ring[k]);
          tri(last[j],ring[k],last[k]);
        }
        if (i===rings-1) tri(ring[j],top,ring[k]);
      }
      last=ring;
    }
    // A few irregular, outward-facing leaf sprays break the silhouette.
    for (let i=0;i<sprays;i++) {
      const a = phase + TAU*(i+r()*.6)/sprays, b = -.45+r()*1.45;
      const point = vertex(a,b,.87), w = (.28+.21*r()) * (rx+ry);
      const up = new V(Math.cos(a),Math.sin(b)+.42,Math.sin(a)).normalize();
      const right = new V().crossVectors(up,new V(r()-.5,1,r()-.5)).normalize();
      const n=new V().crossVectors(right,up).normalize();
      const corner = (x,y) => ({
        p:point.p.clone().addScaledVector(up,w*(y-.44)).addScaledVector(right,w*(x-.5)),
        n,light:point.light*(.8+y*.6),uv:[x,1-y]
      });
      const A=corner(0,0), B=corner(1,0), C=corner(1,1), D=corner(0,1);
      edges.triangle(A,B,C,1.5);
      edges.triangle(A,C,D,1.5);
    }
  }
  if (shrub) {
    const k=3+q;
    for (let j=0;j<k;j++) {
      const a=j*TAU/k, d = j===0 ? 0 : .38+.19*r(), h = j===0 ? 1 : .52+.36*r();
      crown(new V(Math.cos(a)*d,h*.42,Math.sin(a)*d*.74),.49,h*.57,.47,4+q,2,.86+r()*.23,q===2 ? 2 : 0);
    }
    return {canopy:canopy.build(),edges:q===2 ? edges.build() : null};
  }
  const foot = new V(0,-.007,0), mid = new V(slant*.22,.245,.009), tip = new V(slant,.729,.025);
  // Additional terminal branches are visible only on bare deciduous trees.
  // Keep their RNG independent of the summer crown and its geometry.
  const twig=shape(), rng=random(.682+id*.037);
  function forkFrom(base,angle) {
    const end=(a,b,length)=>a.clone().add(new V(Math.cos(b)*length,length*(.72+rng()),Math.sin(b)*length));
    const mid=end(base,angle,.067+rng()*.034);
    const last=end(mid,angle+.7*rng()-.35,.04+rng()*.04);
    branch(twig,rng,[base,mid,last],[.0045,.0025,.0008],3);
    for(const side of [-1,1]) {
      const bud=end(mid,angle+side,.032+rng()*.039);
      branch(twig,rng,[mid,bud],[.002,.00065],3);
      // Bounded recursive terminal fork only in near High detail. No extra
      // draw calls; distant foliage keeps its existing measured silhouettes.
      if(q===2){
        const end1=end(bud,angle+side*.65,.023+rng()*.017);
        const end2=end(bud,angle+side*1.35,.019+rng()*.014);
        branch(twig,rng,[bud,end1],[.0007,.00025],3);
        branch(twig,rng,[bud,end2],[.0007,.00025],3);
      }
    }
  }
  const radius = .018+.011*r();
  branch(wood,r,[foot,new V(0,.06,0),mid,new V(slant*.66,.452,-.01),tip],
    [radius*1.7,radius,radius*.88,radius*.56,.004],5+q*2);
  const lean = .015*(id%3), count = 5 + (q===2 ? 1 : 0), spin = r()*TAU;
  crown(new V(slant,.652,0),.272,.297,.254,6+q,2+(q===2),.79);
  for(let j=0;j<count;j++) {
    const a = spin+TAU*(j+r()*.3)/count, d = .193+.043*r();
    const cx = Math.cos(a), cz = Math.sin(a);
    const joint = mid.clone().lerp(tip,.02+.24*r());
    const elbow = new V(slant*.5+cx*d*.58, joint.y+.064+.076*r(),cz*d*.58);
    const cap = new V(slant+cx*d,.475+.14*r()+lean,cz*d);
    const thick = radius*(.36+.26*r());
    forkFrom(cap,a-.38);
    forkFrom(cap,a+.59);
    if (q===0) branch(wood,r,[joint,cap],[thick,.004],3);
    else branch(wood,r,[joint,elbow,cap],[thick,thick*.73,.004],3+q);
    const size = .135+.034*r();
    crown(cap,size,.13+.077*r(),size*(.8+.34*r()),5+Math.min(q,1),2+(q===2),.86+r()*.23,q===2 ? 8 : 4*q);
    if (q>0) {
      const fork = new V(cx*.27-cz*.087,cap.y-.07,cz*.27+cx*.087);
      branch(wood,r,[elbow,fork],[thick*.44,.0028],3);
      crown(fork,.089,.086,.096,4,2,.83+r()*.19,2*q);
      if(q===2) {
        crown(new V(cx*.255+cz*.109,cap.y+.086,cz*.255-cx*.109),.106,.118,.108,4,2,1.01,3);
      }
    }
  }
  for(let i=0;i<4;i++) {
    const a=spin+i*TAU/4+.66;
    const p=new V(slant+Math.cos(a)*.157,.724+r()*.076,Math.sin(a)*.165);
    forkFrom(p,a);
    if(q<2)branch(twig,rng,[mid.clone().lerp(tip,.43),p],[.009,.003],3);
    if(q===2) branch(wood,r,[mid.clone().lerp(tip,.43),p],[.01,.003],3);
    crown(p,.14+.034*r(),.16+r()*.034,.145+.029*r(),5+Math.min(q,1),2+(q===2),.97+r()*.14,q===2 ? 8 : 4*q);
  }
  crown(new V(slant,.855,.012),.162,.158,.16,5+Math.min(q,1),2+(q===2),1.05,4*q);
  forkFrom(tip,spin);
  forkFrom(tip,spin+Math.PI);
  return {twig:twig.build(),wood:wood.build(),canopy:canopy.build(),edges:q>0 ? edges.build() : null};
}

function shadows(scene,trees,bushes) {
  const n=64, pixels = new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++) {
    const d=Math.hypot((i%n+.5)/n-.5,(Math.floor(i/n)+.5)/n-.5)*2;
    pixels[4*i+3]=Math.round(255*Math.max(0,1-d*d)**2);
  }
  const map=new THREE.DataTexture(pixels,n,n);
  map.minFilter=map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  const mat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.32,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,trees.length+bushes.length);
  const matrix = new THREE.Matrix4();
  let i=0;
  for(const list of [trees,bushes]) {
    for (const {x,z,h,baseY} of list) {
      const d=list===trees ? h*.98 : h*2.1, off=list===trees ? h*.13 : 0;
      m.setMatrixAt(i++,matrix.makeScale(d,1,d*.92).setPosition(x-off,.021+(baseY??nursingGrade(x-off,z-off*.7)),z-off*.7));
    }
  }
  m.name = 'Canopy shade';
  scene.add(m);
}

export function grove(scene, trees, bushes, quality, progressive=false) {
  const bark=new THREE.MeshLambertMaterial({vertexColors:true,map:barkMap()});
  const leaf=new THREE.MeshLambertMaterial({vertexColors:true,map:leafMap(),alphaTest:.51});
  const sprays=quality>0 ? new THREE.MeshLambertMaterial({
    vertexColors:true,map:leafMap(true),alphaTest:.5,side:THREE.DoubleSide
  }) : null;
  if(quality>0){leafTransmission(leaf);if(sprays)leafTransmission(sprays);}
  const palette = [0x6e913f,0x527633,0x819630,0x39612f,0x577d37,0x9caa40,0x658a38,0x53762e,
    0x79993b,0xe79620,0x889e3c,0x538338,0x9ca342,0xc45324,0x68833d,0x788938];
  const shrubs=[0x40692e,0x588237,0x709238,0x335c31,0x61783b,0x73863a,0x485f2d,0x627d32];
  const trunks=[0x72543c,0x604939,0x79614f,0x735f4c];
  function plant(list,small) {
    const buckets=Array.from({length:small ? 2 : 5},()=>[]);
    for (const {x,z,h,seed,habit,baseY} of list) {
      const r = random(seed);
      const bucket = buckets[Math.floor(r()*buckets.length)];
      const t = small ? shrubs : palette;
      const color=new THREE.Color(t[Math.floor(r()*t.length)]).multiplyScalar(.84+r()*.27);
      const wood=new THREE.Color(trunks[Math.floor(r()*trunks.length)]);
      const scale=h*(small ? .75+.52*r() : .94+.15*r());
      const transform=new THREE.Matrix4().makeRotationY(r()*TAU)
        .scale(new V(scale,h,scale*(.91+.16*r()))).setPosition(x,baseY??nursingGrade(x,z),z);
      bucket.push({transform,color,wood,habit:habit||0});
    }
    buckets.forEach((items,id)=>{
      if(!items.length) return;
      // Build a near and distant representation from the same transforms.
      // Only the matching tier is submitted each frame; no trees are moved.
      const levels=quality>0?[[quality,1],[0,0]]:[[0,-1]];
      const habits=Uint8Array.from(items,t=>t.habit);
      for(const [detail,tier] of levels){
        const model=prototype(id,detail,small);
        for (const [part,material] of [['canopy',leaf],['wood',bark],['twig',bark],['edges',sprays]]) {
          if (!model[part]||!material) continue;
          const mesh=new THREE.InstancedMesh(model[part],material,items.length);
          items.forEach((item,i)=>{
            mesh.setMatrixAt(i,item.transform);
            mesh.setColorAt(i,material===bark ? item.wood : item.color);
          });
          mesh.userData.botany={part,small,habits,tier};
          mesh.name = (small ? 'Shrub ' : 'Tree ')+part+' '+id+' '+tier;
          mesh.castShadow=tier!==0&&part!=='edges';
          mesh.receiveShadow=true;
          scene.add(mesh);
        }
      }
    });
  }
  plant(trees,false);
  plant(bushes,true);
  if ((quality===0||progressive) && (trees.length || bushes.length)) shadows(scene,trees,bushes);
}

// Match crown and edge colours by geographic position, independent of culling.
// The same trees stay evergreen throughout a school year.
const palettes={
  spring:[0x488038,0x9cbf4b,0xe8afbc,0x75aa3d,0x5e9936,0x8eb944,0xefced6,0x6da638,0x548938,0x8db143],
  summer:[0x366238,0x5c8338,0x729735,0x477b2c,0x548039,0x6c8a39,0x45632e,0x638a36],
  fall:[0x527734,0x779032,0xc86d25,0x97a13e,0xe8a52a,0xbb4924,0xcf9025,0x82a03c,0xd06320,0x9e3426,0xefaf2d,0x618237],
  winter:[0x42674d,0x476650,0x5a774e,0x395843]
};
export function dressGrove(foliage,{season,snow}) {
  const palette=palettes[season]||palettes.fall;
  const tint=new THREE.Color(),frost=new THREE.Color(0xb8cad5);
  for(const batch of foliage) {
    const {o,mat,rgb}=batch;
    const {part,small,habits}=o.userData.botany;
    const bare=season==='winter';
    o.visible=part!=='twig'||bare;
    if(part==='wood')continue;
    batch.skip=bare&&!small?new Uint8Array(mat.length/16):null;
    for(let i=0;i<mat.length/16;i++) {
      const n=Math.sin(mat[16*i+12]*17+mat[16*i+14]*31)*2117.3;
      const seed=n-Math.floor(n),habit=habits?.[i]||0,evergreen=habit?habit===3:seed<.18;
      if(batch.skip)batch.skip[i]=part==='twig'?evergreen:!evergreen;
      if(part==='twig')continue;
      if(small) tint.fromArray(batch.original,i*3);
      else {
        const index=Math.floor((seed*11%1)*palette.length);
        const shade=habit===3?palettes.winter[index%4]:season==='spring'&&habit===2?palette[seed>.5?2:6]:season==='spring'&&habit===1?palettes.summer[index%8]:palette[index];
        tint.set(shade).multiplyScalar(.84+.28*(seed*17%1));
      }
      if(snow)tint.lerp(frost,small?.45:.25);
      tint.toArray(rgb,3*i);
    }
  }
}
