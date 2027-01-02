import {photographedFront,facingStyle} from './streetFronts.js';
import {facadeLevels} from './buildingLevels.js';
import {architecturalY,wingDatum} from './lawnRelief.js';
import {magnoliaWings,hasMagnoliaFacing} from './magnoliaExterior.js';
import {facade} from './exteriorMaterials.js';
import {roofAtlas,roofUV} from './campusOrtho.js';
import {safeWings} from './roofSafety.js';
import {measuredWings} from './surveyRoofs.js';
import {workSite} from './worksModel.js';
import {corridorWings} from './hyphens.js';
import * as T from './three.module.min.js';

// Vanderbilt's footprint layer gives the walls and courtyards of the buildings
// around the individual landmarks. Elevation details are illustrative.
const palettes = [
  ['#9f5240', '#e4d2b5', '#684130', 3.62, 3.92],
  ['#ad7751', '#eedfc4', '#734c35', 3.55, 3.86],
  ['#bdb7a9', '#eee6d4', '#797a76', 3.35, 4.03],
  ['#656970', '#c5c6c2', '#323c46', 3.14, 4.25],
  ['#989389', '#c5bfb3', '#616564', 5.65, 3.33]
];

// Three bays and two floors per tile. Use one shared material for each family,
// and a reserved strip of solid masonry on short wall returns.
function elevation(type,color) {
  const gothic=type===5;
  if(gothic)type=0;
  const [wall,trim,shadow]=palettes[type];
  const surface=document.createElement('canvas');
  surface.width=768;surface.height=512;
  const c=surface.getContext('2d');
  let seed=181+type;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function fill(color,x,y,w,h){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  fill(color||(gothic?'#954a37':wall),0,0,768,512);
  const bw=[16,16,64,64,128][type],bh=[6,6,32,32,64][type];
  for(let y=0;y<512;y+=bh){
    for(let x=-(y/bh%2)*bw/2;x<768;x+=bw){
      fill(rand()<.5?'#fff2d314':'#271d2319',x,y,bw-1,bh-1);
      fill(type<2?'#ffffef22':'#2f2b2417',x,y+bh-1,bw,1);
    }
  }
  for(let j=0;j<2;j++){
    const y=j*256;
    if(gothic){
      fill('#743927',0,y+232,768,8);fill('#cab79e',0,y+233,768,4);
      fill('#f3dfc7',0,y+232,768,1);
    }
    if(type>=2){
      fill(shadow,0,y+234,768,7);
      fill(trim,0,y+235,768,3);
    }
    for(let i=0;i<3;i++){
      const x=i*256;
      if(gothic){
        // Deep limestone reveals, paired lights and transoms.
        const mid=x+128,W=i===1?147:120,h=j===0?151:155;
        const u=mid-W/2,v=y+38;
        fill('#532d27',u-11,v-10,W+24,h+32);
        fill('#ddc9b0',u-9,v-11,W+18,h+26);
        fill('#eee2ce',u-15,v-16,W+30,9);
        fill('#7b675a',u-4,v-4,W+8,h+12);
        const grad=c.createLinearGradient(u,v,u+15,v+h);
        grad.addColorStop(0,'#2a3539');grad.addColorStop(.45,rand()<.5?'#475b65':'#5b707a');grad.addColorStop(1,'#202a30');
        fill(grad,u,v,W,h);
        for(let m=1;m<6;m++)fill(m===3?'#e2cfb7':'#868987',u+m*W/6-(m===3?4:.7),v,m===3?8:1.4,h);
        for(let m=1;m<7;m++)fill(m===2?'#dccab1':'#919292',u,v+h*m/7,W,m===2?5:1);
        fill('#552d20',u-13,v+h+10,W+26,12);
        fill('#dfcdb1',u-16,v+h+7,W+32,10);
        fill('#eedec5',u-16,v+h+7,W+32,2);
        for(const dx of [u-15,u+W+8])for(let q=0;q<3;q++)fill('#dfd0b9',dx,v+q*63,7,16);
        continue
      }
      if(type===4){
        // Open parking decks, with a shadowed soffit instead of glazing.
        fill('#383c3d',x+19,y+23,226,140);
        fill('#171e23',x+19,y+23,226,68);
        fill('#22292d',x+19,y+106,226,12);
        fill(trim,x+12,y+160,240,6);
        fill(shadow,x+13,y+12,6,211);
        continue;
      }
      const w=[108,124,186,226][type],h=[155,154,128,178][type];
      const u=x+(256-w)*.5,v=y+[41,47,58,29][type];
      const sash=type<2?'#c7b79c':'#343e45';
      fill('#38251b56',u-9,v-7,w+21,h+23);
      fill(trim,u-8,v-7,w+16,h+14);
      fill(shadow,u-4,v-3,w+8,h+7);
      const glass=c.createLinearGradient(u,v,u+12,v+h);
      const light=rand();
      glass.addColorStop(0,light<.5?'#7693a3':'#658397');
      glass.addColorStop(.38,light<.5?'#536f81':'#415f71');
      glass.addColorStop(.56,light<.5?'#334853':'#263846');
      glass.addColorStop(1,'#202c31');
      fill(glass,u,v,w,h);
      if(light<.31)fill('#e7d6b254',u,v,w,h*(.14+rand()*.42));
      fill('#1a21295c',u,v,w,9);
      fill('#17243240',u,v,5,h);
      const divisions=[2,2,3,3][type];
      for(let k=1;k<divisions;k++)fill(sash,u+w*k/divisions-2,v,4,h);
      fill(sash,u,v+(type===3 ? .72 : .49)*h,w,5);
      if(type<2){
        for(const dy of [.24,.75])fill('#e5deca6b',u,v+h*dy,w,1.5);
        fill('#43251570',u-16,v+h+10,w+34,9);
        fill(trim,u-15,v+h+4,w+30,9);
        fill(trim,u-13,v-13,w+26,9);
        if(type===1){
          fill('#ebe2d0',u-7,v-3,5,h);
          fill('#ebe2d0',u+w+2,v-3,5,h);
        }
      }
    }
  }
  const map=new T.CanvasTexture(surface);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return new T.MeshLambertMaterial({map,name:'campus-elevation'});
}

// Align the roof seams, glazing and plant equipment to the longest facade
// instead of projecting a north-up pattern across unrelated buildings.
function roofTexture(type) {
  const surface=document.createElement('canvas');
  surface.width=surface.height=512;
  const c=surface.getContext('2d');
  const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  if(type==='plant'){
    // Two atlas cells. Pairs of intake fans and the mullions of a skylight
    // are visible from above without requiring blades or glazing meshes.
    fill(0,0,512,512,'#515b60');
    fill(6,6,500,244,'#d1d3cc');
    fill(14,14,484,228,'#a6aba7');
    for(const x of [134,378]){
      for(const [r,color] of [[100,'#dee0d8'],[94,'#464d51'],[85,'#242d33']]){
        c.fillStyle=color;c.beginPath();c.arc(x,128,r,0,Math.PI*2);c.fill();
      }
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5;
        c.fillStyle='#5c676a';c.beginPath();c.moveTo(x,128);
        c.arc(x,128,77,a,a+.32);c.closePath();c.fill();
      }
      for(let y=-74;y<=74;y+=12){
        const span=Math.sqrt(84*84-y*y);
        fill(x-span,y+127,2*span,2,'#bbc2c4a0');
      }
      c.fillStyle='#858d90';c.beginPath();c.arc(x,128,16,0,Math.PI*2);c.fill();
    }
    fill(4,260,504,248,'#e6e6df');
    const glass=c.createLinearGradient(0,266,0,502);
    glass.addColorStop(0,'#7895a5');glass.addColorStop(.46,'#b0c7ce');
    glass.addColorStop(.5,'#6691a9');glass.addColorStop(1,'#3a586b');
    fill(10,266,492,236,glass);
    for(let i=1;i<5;i++)fill(i*100+1,266,8,236,'#d8d9d2');
    fill(9,380,494,8,'#d8d9d2');
  } else {
    const [ground,w,h]={
      slate:['#595e65',16,256],gray:['#acaea9',64,128],
      pale:['#d7d7cf',64,256],concrete:['#9a9993',128,128]
    }[type];
    fill(0,0,512,512,ground);
    let seed=127;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let x=0;x<512;x+=w)for(let y=0;y<512;y+=h){
      fill(x,y,w,h,rand()<.48?'#ffffff0a':'#24292e09');
      fill(x,y,w,1,'#252b331c');
      fill(x,y,1,h,type==='slate'?'#2227318c':'#46484232');
      fill(x+1,y,1,h,'#ffffff29');
    }
    for(let i=0;i<7000;i++){
      fill(512*rand(),512*rand(),2,1,rand()<.5?'#413a3516':'#ffffff17');
    }
  }
  const map=new T.CanvasTexture(surface);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return new T.MeshLambertMaterial({map,name:'campus-roof'});
}

// Use the largest roof triangles as safe planting sites. A disc inscribed
// in a triangle of the roof mesh cannot extend across a courtyard or cutout.
function roofSites(points,triangles,limit){
  const best=[];
  for(const [i,j,k] of triangles){
    const a=points[i],b=points[j],c=points[k];
    const u=b.distanceTo(c),v=c.distanceTo(a),w=a.distanceTo(b),sum=u+v+w;
    if(sum<.01)continue;
    const area2=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
    const r=area2/sum-.49;
    if(r<1.35||best.length===limit&&r<=best[limit-1].r)continue;
    best.push({x:(u*a.x+v*b.x+w*c.x)/sum,z:(u*a.y+v*b.y+w*c.y)/sum,r});
    best.sort((a,b)=>b.r-a.r);
    if(best.length>limit)best.length=limit;
  }
  return best;
}

function orient(ring,outer){
  const points=[];
  for(const xy of ring){
    if(!Number.isFinite(xy[0])||!Number.isFinite(xy[1]))continue;
    const p=new T.Vector2(xy[0],xy[1]);
    if(!points.length||p.distanceToSquared(points.at(-1))>.0001)points.push(p);
  }
  if(points.length>1&&points[0].distanceToSquared(points.at(-1))<.0001)points.pop();
  if(points.length<3)return null;
  const area=T.ShapeUtils.area(points);
  if(Math.abs(area)<.035)return null;
  if((area>0)!==outer)points.reverse();
  return points;
}

// The scene's flatten() pass accepts indexed meshes, then bakes them in world
// coordinates. Build batches directly, not a scene node for each wall segment.
export function addSurroundings(g,records,box,post,node) {
  records=safeWings(corridorWings(magnoliaWings(records)).flatMap(record=>record.magnoliaShell?[record]:measuredWings(record)));
   const surface=document.createElement('canvas');surface.width=surface.height=2;
  const context=surface.getContext('2d');context.fillStyle='#99958a';context.fillRect(0,0,2,2);
  const atlas=new T.CanvasTexture(surface);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  if(typeof Image!=='undefined'){
    const image=new Image();image.onload=()=>{atlas.image=image;atlas.needsUpdate=true};image.src=roofAtlas
  }
  const photographed=new T.MeshLambertMaterial({map:atlas,name:'NAIP campus roofs'});
  photographed.onBeforeCompile=shader=>{
   shader.uniforms.winterRoof=g.userData.roofWinter||{value:0};
   shader.vertexShader='varying vec3 roofPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroofPoint=position;');
   shader.fragmentShader='uniform float winterRoof;varying vec3 roofPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 st=roofPoint.xz*vec2(3.2,5.4);
    st.x+=.5*mod(floor(st.y),2.);
    float edge=min(fract(st.y),1.-fract(st.y)),aa=fwidth(st.y);
    float row=(1.-smoothstep(.015,.058+aa,edge))*(1.-smoothstep(.15,.8,aa));
    float fleck=fract(sin(dot(floor(st),vec2(17.23,39.37)))*4315.);
    diffuseColor.rgb*=1.+(.07*(fleck-.5)-.12*row)*(1.-smoothstep(.2,1.,aa));
    float level=abs(normalize(cross(dFdx(roofPoint),dFdy(roofPoint))).y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.76,.77),winterRoof*smoothstep(.75,.97,level)*(.54+.16*sin(roofPoint.x*.7+roofPoint.z*.18)));
   `);
  };

 const groups=new Map();
  function batch(key){
    if(!groups.has(key))groups.set(key,{pos:[],norm:[],uv:[],ids:[]});
    return groups.get(key);
  }
  const base=batch(0xb2a18c),inner=batch(0x8c8171);
  function side(b,a,d,n,lo,hi,u0=0,u1=0,v0=0,v1=0){
    const k=b.pos.length/3;
    b.pos.push(a.x,lo,a.y,a.x,hi,a.y,d.x,lo,d.y,d.x,hi,d.y);
    for(let j=0;j<4;j++)b.norm.push(n.x,0,n.y);
    if(u1)b.uv.push(u0,v0,u0,v1,u1,v0,u1,v1);
    b.ids.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  function rooftopUnit(site,axis,deck,glazed,withDuct){
    // The maximum distance from this assembly's center to an outside
    // corner is hypot(2.44,1.1) < 2.7 metres, multiplied by the scale.
    const scale=Math.min(1,site.r/2.7);
    const point=(u,v)=>new T.Vector2(site.x+scale*(axis.x*u-axis.y*v),
                                   site.z+scale*(axis.y*u+axis.x*v));
    function unit(u,v,w,d,lo,hi,wallColor,topColor,texture=false){
      const corners=[point(u,v),point(u+w,v),point(u+w,v+d),point(u,v+d)];
      const roof=batch(topColor),base=roof.pos.length/3,sides=batch(wallColor);
      for(let j=0;j<4;j++){
        const a=corners[j],b=corners[(j+1)%4];
        const n=new T.Vector2(b.y-a.y,a.x-b.x).normalize();
        side(sides,a,b,n,lo,hi);
        roof.pos.push(a.x,hi,a.y);roof.norm.push(0,1,0);
      }
      if(texture){
        const v=glazed ? .016 : .516;
        roof.uv.push(.01,v,.99,v,.99,v+.468,.01,v+.468);
      }
      roof.ids.push(base,base+2,base+1,base,base+3,base+2);
    }
    const x=withDuct ? -2.2 : -1.64;
    unit(x-.14,-.96,3.55,1.92,deck,deck+.15,0x535b60,0x747d81);
    unit(x,-.82,3.28,1.64,deck+.15,deck+.15+scale*(glazed ? .34 : 1.07),
         glazed?0x869dab:0x959c9c,'plant',true);
    if(withDuct)unit(1.08,-.42,1.36,.84,deck,deck+.52*scale,0x848d8e,0xc7cccb);
  }
  for(const record of records){
    if(record.works){workSite(g,record,box,node);continue}
    if(!record.rings?.length)continue;
    const outline=orient(record.rings[0],true);
    if(!outline)continue;
    const relief=wingDatum(record.rings[0]);
    const beginnings=new Map([...groups.values()].map(batch=>[batch,batch.pos.length]));
    const firstChild=g.children.length;
    const holes=record.rings.slice(1).map(r=>orient(r,false)).filter(Boolean);
    const {type,wall,upper}=facade(record),observation=photographedFront(record);
    const gothic=['296','295A','295B','295C','304','305','306'].includes(record.num);
    const upperWalls=upper?batch('wall'+type+upper):null;
    const walls=batch(record.magnoliaShell?0x934e42:'wall'+(gothic?5:type)+(wall&&!gothic?wall:''));
    let hash=0;
    for(const ch of String(record.num||record.name||Math.round(outline[0].x)))hash=(hash*31+ch.charCodeAt(0))>>>0;
    const area=Math.abs(T.ShapeUtils.area(outline));
    const modern=type===2||type===3;
    const material=record.commonsHouse?'pale':type===4?'concrete':modern?(hash%3?'pale':'gray'):
        area<670||hash%4===0?'slate':hash%2?'gray':'pale';
    const roof=batch('orthophoto');
    const coping=batch(modern?0xc3c8c8:type===4?0xb2ada5:0xe0d2bb);
    let axis=new T.Vector2(1,0),length=0;
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length],edge=a.distanceTo(b);
      if(edge>length){length=edge;axis.subVectors(b,a).normalize()}
    }
    const [, , ,bay,story]=palettes[type];
    const height=Number.isFinite(record.h)&&record.h>0?record.h:12;
    const low=record.base||0;
    const cap=Math.min(.245,height*.09),sill=low+Math.min(.79,(height-low)*.057);
    const floors=facadeLevels(record,story);
    const deck=height-cap*.82;
    // Triangulate the original rings before adding the edging. An offset
    // polygon can self-intersect on the narrow alcoves of historic buildings.
    const triangles=T.ShapeUtils.triangulateShape(outline,holes);
    const start=roof.pos.length/3;
    let seed=Math.round(Math.abs(outline[0].x+outline[0].y));
    for(const ring of [outline,...holes]){
      const normals=[],lengths=[],insets=[];
      const N=ring.length;
      for(let i=0;i<N;i++){
        const a=ring[i],p=ring[(i+1)%N];
        roof.pos.push(a.x,deck,a.y);roof.norm.push(0,1,0);
        roof.uv.push(...roofUV(a.x,a.y));
        const length=a.distanceTo(p);
        lengths.push(length);
        normals.push(new T.Vector2((p.y-a.y)/length,(a.x-p.x)/length));
      }
      // Short, bounded mitres keep the stone coping inside the surveyed line.
      for(let i=0;i<N;i++){
        const prev=(i+N-1)%N;
        const n=normals[i].clone().add(normals[prev]);
        const depth=Math.min(.24,.29*lengths[i],.29*lengths[prev]);
        const scale=depth/Math.max(.45,n.dot(normals[i]));
        insets.push(ring[i].clone().addScaledVector(n,-scale));
      }
      for(let i=0;i<N;i++){
        const next=(i+1)%N,n=normals[i],a=ring[i],p=ring[next];
        const left=insets[i],right=insets[next];
        const edge=lengths[i];
        const style=facingStyle(observation,(a.x+p.x)/2,(a.y+p.y)/2,n.x,n.y);
        const spacing=style?.bay||bay;
        const finish=style&&(!gothic||style.gothic)?batch('wall'+(gothic?5:style.type)+style.wall):walls;
        const blank=style?.blank||record.passageBase||edge<spacing*.60||height<2.6;
        const u=(seed++%3)/3,v=(seed%2)/2;
        side(style?batch(parseInt(style.base.slice(1),16)):base,a,p,n,low-.07,sill);
        if(record.undercroft&&record.num==='23C'){
          // These clipped solids are retaining walls and recessed backing.
          // The adjoining bridge model owns the actual windows and columns.
          side(batch(0xb7afa1),a,p,n,sill,height-cap);
        }else if(!record.magnoliaShell||!hasMagnoliaFacing(a.x,a.y,p.x,p.y)){
          const leftU=blank?.001:u,rightU=blank?.007:u+Math.max(1,Math.round(edge/spacing))/3;
          if(upperWalls&&floors>1){
            const split=sill+(height-cap-sill)/floors;
            side(finish,a,p,n,sill,split,leftU,rightU,v,v+.5);
            side(upperWalls,a,p,n,split,height-cap,leftU,rightU,v+.5,v+floors/2);
          }else side(finish,a,p,n,sill,height-cap,leftU,rightU,v,v+floors/2);
        }
        const shadowLine=Math.min(.085,cap*.38);
        side(inner,a,p,n,height-cap,height-cap+shadowLine);
        side(coping,a,p,n,height-cap+shadowLine,height);
        if(gothic&&edge>4){
          const angle=Math.atan2(a.y-p.y,p.x-a.x),mx=(a.x+p.x)/2,mz=(a.y+p.y)/2;
          for(const [level,depth,dy] of [[height-.34,.32,.17],[height-.09,.44,.18],[1.01,.27,.15],[4.3,.19,.13]]){
            box(g,0xd5c2a9,mx,level,mz,edge+.09,dy,depth).rotation.y=angle;
          }
          if(edge>9){
            for(const end of [a,p]){
              const x=end.x-.05*n.x,z=end.y-.05*n.y;
              box(g,0x8e493b,x,height*.5,z,.65,height+.38,.64).rotation.y=angle;
              for(const y of [1.14,4.26,height+.23])box(g,0xe5d2b6,x,y,z,.82,.25,.84).rotation.y=angle;
            }
          }
        }
        // Use the actual Campus Viewer edges, including recessed elevations.
        // Project only the cap/sill, keeping walkable space at street level.
        if(record.num&&!record.magnoliaShell&&!gothic&&!low&&height>=6&&edge>(record.commonsHouse?3:11)){
          const yaw=Math.atan2(a.y-p.y,p.x-a.x),x=(a.x+p.x)/2,z=(a.y+p.y)/2;
          const cream=modern?0xced1cb:0xf0dfc5;
          const band=(y,dy,depth,color=cream)=>{
            box(g,color,x,y,z,edge+.03,dy,depth).rotation.y=yaw;
          };
          band(height-.14,.29,record.commonsHouse?.82:.47);
          if(record.commonsHouse||edge>21)band(height-.49,.19,.38,modern?0x606f73:0x784c41);
          if(record.commonsHouse)band(sill+(height-cap-sill)/floors,.29,.54);
          if(modern&&height>24&&edge>20)band(height*.54,.67,.64,0x78898b);
          // Stambaugh's classical portico faces the Commons lawn.
          if(record.num==='281'&&edge>20&&n.y<-.9){
            for(const u of [-.425,-.255,-.085,.085,.255,.425]){
              const px=x+(p.x-a.x)*u,pz=z+(p.y-a.y)*u;
              for(const [y,w,h] of [[height/2,.69,height],[.56,1.03,1.12],[height-1,1.02,.53]]){
                box(g,cream,px,y,pz,w,h,w).rotation.y=yaw;
              }
            }
            band(height-.42,.92,1.27);
            const front=batch(cream),k=front.pos.length/3;
            for(const [q,h] of [[a,0],[{x,y:z},3.3],[p,0]]){
              front.pos.push(q.x+.2*n.x,height+h,q.y+.2*n.y);
              front.norm.push(n.x,0,n.y);
            }
            front.ids.push(k,k+1,k+2,k+2,k+1,k);
          }
        }
        side(inner,right,left,n.clone().negate(),deck,height);
        const k=coping.pos.length/3;
        coping.pos.push(a.x,height,a.y,left.x,height,left.y,p.x,height,p.y,right.x,height,right.y);
        for(let j=0;j<4;j++)coping.norm.push(0,1,0);
        coping.ids.push(k,k+1,k+2,k+2,k+1,k+3);
      }
    }
    // Earcut's positive winding in the x/z plane has its normal down in 3D.
    if(!record.hip)for(const [a,b,c] of triangles)roof.ids.push(start+a,start+c,start+b);
    if(low){
      const ceil=batch(0xcec7b7),first=ceil.pos.length/3;
      for(const p of outline.concat(...holes)){
        ceil.pos.push(p.x,low,p.y);ceil.norm.push(0,-1,0);
      }
      for(const [a,b,c] of triangles)ceil.ids.push(first+a,first+b,first+c);
    }
    if(record.hip){
      // Pitched planes meet along ridges computed independently for each footprint.
      const [verts,faces]=record.hip,b=batch('orthophoto');
      const points=verts.map(([x,z,rise])=>new T.Vector3(x,height+rise,z));
      if(record.eaveEdges){
        const ends=batch(wall?Number.parseInt(wall.slice(1),16):0x958c81);
        for(const [i,j] of record.eaveEdges){
          const a=points[i],b=points[j];if(Math.max(a.y,b.y)<height+.08)continue;
          const offset=ends.pos.length/3;
          ends.pos.push(a.x,height,a.z,b.x,height,b.z,b.x,b.y,b.z,a.x,a.y,a.z);
          const norm=new T.Vector2(b.z-a.z,a.x-b.x).normalize();
          for(let n=0;n<4;n++)ends.norm.push(norm.x,0,norm.y);
          ends.ids.push(offset,offset+2,offset+1,offset,offset+3,offset+2);
        }
      }
      for(const [i,j,k] of faces){
        let a=points[i],d=points[j],e=points[k];
        const n=new T.Vector3().crossVectors(d.clone().sub(a),e.clone().sub(a)).normalize();
        if(n.y<0){n.negate();[e,d]=[d,e]}
        const start=b.pos.length/3;
        for(const p of [a,d,e]){
          b.pos.push(p.x,p.y,p.z);b.norm.push(n.x,n.y,n.z);
          b.uv.push(...roofUV(p.x,p.z))
        }
        b.ids.push(start,start+1,start+2);
      }
    }else if(!record.flatParapet&&!record.magnoliaShell&&!record.measured&&!record.undercroft&&material!=='slate'&&type!==4&&height>4&&area>170){
      const positions=roofSites(outline.concat(...holes),triangles,Math.min(4,1+Math.floor(area/900)));
      positions.forEach((site,i)=>{
        const glazed=i>0&&(i+hash)%3===0;
        let roofLevel=deck;
        if(i===0&&modern&&site.r>5&&area>930&&height>12){
          const w=Math.min(site.r*1.55,15),d=w*.59,yaw=Math.atan2(-axis.y,axis.x);
          const rise=Math.min(3.4,height*.115);
          box(g,0x889292,site.x,deck+rise*.5,site.z,w,rise,d).rotation.y=yaw;
          box(g,0xcbd0cc,site.x,deck+rise,site.z,w+.25,.29,d+.25).rotation.y=yaw;
          roofLevel+=rise+.14;
        }
        rooftopUnit(site,axis,roofLevel,glazed,!glazed&&site.r>2.4);
      });
    }
    for(const batch of groups.values()){
      for(let i=beginnings.get(batch)||0;i<batch.pos.length;i+=3){
        const a=batch.pos;a[i+1]=architecturalY(a[i],a[i+1],a[i+2],relief);
      }
    }
    for(let i=firstChild;i<g.children.length;i++)g.children[i].userData.lawnBase=relief;
  }
  for(const [key,b] of groups){
    if(!b.ids.length)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));
    if(b.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    geo.setIndex(b.ids);
    const paint=key==='orthophoto'?photographed:typeof key==='number'?key:key.startsWith('wall')?elevation(Number(key[4]),key.slice(5)):roofTexture(key);
    node(g,geo,paint,0,0,0,1,1,1);
  }
}
