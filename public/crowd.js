// Populate the visible neighbourhood from Vanderbilt's pedestrian network.
// The graph is shared between visitors. No route is drawn across an open quad
// simply because its endpoints happen to be near two academic buildings.
import {scheduledCrowd,extraNames,campusRole} from './crowdSchedule.js';
import {cityWalks,cityObstacles} from './nashville.js';
import {bridgeHeight} from './bridge.js';
import {trafficBlocked} from './traffic.js';
import {floorOf} from './bridge.js';
import {halfWidth,halfLength,gap} from './tourSafety.js';
import {walks,byId,gateStart,obstacles,inside,edges} from './geography.js';
const {sin,cos,hypot,atan2,round,abs,min,max,floor,PI}=Math;
export const names=['Maya','Eli','Amara','Ben','Leila','Theo','Iris','Ari','Jun','Imani','Zoe','Nico','Linh','Noah','Esther','Leo','Asha','Simón','Nia','Ren','Miles','Fatima','Clara','Luis','Anika','Dylan','June','Sofia','Kai','Nell','Ade','Amir','Yuna','Emi','Alex','Pia'];
const cell=v=>floor(v/24);
const key=(x,z)=>x*1000+z;
function store(grid,k,o){
 let items=grid.get(k);
 if(!items)grid.set(k,items=[]);
 items.push(o);
}
let walkway,cityBlocks;
// The survey tiles can contain hundreds of outlines. Build tighter bins once,
// shared by all crowds, instead of testing a whole tile for every footstep.
function indexCity(){
 if(cityBlocks)return;
 cityBlocks=new Map();
 for(const o of cityObstacles){
  for(let i=cell(o[0]-o[2]/2-1.2);i<=cell(o[0]+o[2]/2+1.2);i++)
  for(let j=cell(o[1]-o[3]/2-1.2);j<=cell(o[1]+o[3]/2+1.2);j++)store(cityBlocks,key(i,j),o);
 }
}
function network(){
 if(walkway)return walkway;
 indexCity();
 const nodes=new Map(),grid=new Map();
 const vertex=([x,z],ground)=>{
   const id=(round(x*10)*100000+round(z*10))*2+(ground&&bridgeHeight(x,z)>0?1:0);
   if(!nodes.has(id))nodes.set(id,{x,z,links:[]});
   return nodes.get(id);
 };
 const lower=new Set(cityWalks);
 for(const line of walks)if(line[0][0]===354.5||line[0][0]===383&&line[0][1]===62.7)lower.add(line);
 for(const line of [...walks,...cityWalks])for(let i=1;i<line.length;i++){
   const ground=lower.has(line),a=vertex(line[i-1],ground),b=vertex(line[i],ground);
   if(a.links.some(link=>link.to===b))continue;
   const len=hypot(b.x-a.x,b.z-a.z);
   if(len<.08)continue;
   const ux=(b.x-a.x)/len,uz=(b.z-a.z)/len;
   a.links.push({to:b,ux,uz,len,ground});
   b.links.push({to:a,ux:-ux,uz:-uz,len,ground});
   if(len<4)continue;
   // Divide long paths into evenly spaced potential arrival points.
   const n=max(1,round(len/8.5));
   for(let j=0;j<n;j++){
     const f=(j+.5)/n,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f;
     store(grid,key(cell(x),cell(z)),{a,b,x,z,f,len,ux,uz,ground});
   }
 }
 walkway=grid;
 return grid;
}

const busyAreas=['rand','slc','commons','rec','library','peabodylib','feather','wyatt','ingram','alumni','zeppos','stadium','memorial','kirkland'];
function population(s,c){
 const hour=c.hour??(c.period==='night'?21:c.period==='sunset'?18:c.period==='morning'?9:12);
 let nearest='gate',d=hypot(s.x-gateStart.spawn[0],s.z-gateStart.spawn[1]);
 for(const id of busyAreas){
   const [x,z]=byId[id].spawn,dd=hypot(s.x-x,s.z-z);
   if(dd<d){d=dd;nearest=id}
 }
 const near=d<93;
 let score=scheduledCrowd(hour,near);
 const season=c.season||'fall';
 if(near){
   if(['library','peabodylib'].includes(nearest)&&hour>=18&&hour<23)score+=6;
   if(['rec','stadium','memorial'].includes(nearest)){
     if(hour>=16&&hour<=21)score+=4;
     if(season==='fall'&&hour>11&&hour<=20&&nearest==='stadium')score+=5;
   }
   if(['commons','rand','slc'].includes(nearest)&&((hour>=11&&hour<14)||(hour>=17&&hour<20)))score+=4;
   if(hour>=8&&hour<=16&&hour%1<.16)score+=3;
 }
 const calendar={fall:1.05,spring:1,summer:.74,winter:.87};
 const sky={clear:1,cloudy:.95,rain:.8,snow:.66};
 return max(8,min(60,round(score*(calendar[season]||1)*(sky[c.weather]||1))));
}

export function createCrowd(){
 const people=[],groups=[];
 let grid,blocks,numBlocks=-1,seed=76397,tick=0,last=-1;
 let lastX=1e5,lastZ=1e5,theme='';
 const rng=()=>(seed=seed*16807%2147483647)/2147483647;
 // Prepare only after trees have been installed by the selected renderer.
 function indexObstacles(){
   blocks=new Map();
   numBlocks=obstacles.length;
   for(const o of obstacles){
     const r=(o.radius||1)+2;
     for(let x=cell(o[0]-r);x<=cell(o[0]+r);x++)
      for(let z=cell(o[1]-r);z<=cell(o[1]+r);z++)store(blocks,key(x,z),o);
   }
 }
 function blocked(x,z,r=.35,ground=false){
   if(edges(x,z)||trafficBlocked(x,z,r)&&(ground||floorOf({x,z})<1))return true;
   const k=key(cell(x),cell(z)),houses=cityBlocks.get(k);
   if(houses)for(const o of houses)if(inside(o,x,z,r))return true;
   const nearby=blocks.get(k);
   if(nearby)for(const o of nearby)if(inside(o,x,z,r))return true;
   return false;
 }
 function sight(s,a,d){
   // Prefer classmates in sight when entering the campus or changing stops.
   if(s.y>15)return true;
   const samples=Math.ceil(d/2.6);
   for(let j=1;j<samples;j++){
     const f=j/samples;
     if(blocked(s.x+(a.x-s.x)*f,s.z+(a.z-s.z)*f,.04))return false;
   }
   return true;
 }
 function pose(g,p,x,z,ux,uz){
   const side=g.chat?g.verge:p.lane;
   const along=g.chat?p.lane*1.65:p.lag;
   yielding.delete(p);
   p.belowBridge=!!g.ground&&bridgeHeight(x,z)>0;p.roadClearance=p.belowBridge?0:bridgeHeight(x,z);p.x=x-uz*side+ux*along;
   p.z=z+ux*side+uz*along;
   p.yaw=atan2(ux,-uz)+(g.chat&&along>0?PI:0);
   p.speed=g.chat?0:g.speed;
   p.talking=g.chat;
 }
 function place(g,s,coldStart,wet){
   const x0=cell(s.x),z0=cell(s.z),vx=sin(s.yaw),vz=-cos(s.yaw);
   const options=[];
   for(let i=x0-3;i<=x0+3;i++)for(let j=z0-3;j<=z0+3;j++){
     const bag=grid.get(key(i,j));if(!bag)continue;
     for(const a of bag){
       const dx=a.x-s.x,dz=a.z-s.z,d2=dx*dx+dz*dz;
       if(d2<53||d2>76*76)continue;
       const d=Math.sqrt(d2),view=(dx*vx+dz*vz)/d;
       // During a walk, stream in at the edges rather than popping up ahead.
       if(!coldStart&&d<36&&view>.15)continue;
       if(groups.some(h=>h!==g&&h.active&&(h.x-a.x)**2+(h.z-a.z)**2<28))continue;
       let rank=d*(.7+rng()*.6);
       if(!s.belowBridge&&bridgeHeight(s.x,s.z)>2&&!a.ground&&bridgeHeight(a.x,a.z)>2){
        // A family of cyclists occupies the full width. Spawn more walkers
        // on the approaches so the deck has room for both directions.
        const cycling=s.familySize||(s.mode==='vandy'&&s.tourVehicle);
        if(cycling&&g.id>2&&d<32)continue;
        rank*=cycling?.85:.13;
       }
       if(coldStart&&view>.68)rank*=g.id<5?.23:.73;
       if(!coldStart&&view>.61)rank*=.79;
       options.push({a,rank,d});
     }
   }
   options.sort((a,b)=>a.rank-b.rank);
   let fallback;
   for(const {a,d} of options){
     if(blocked(a.x,a.z,1.01,a.ground))continue;
     if(!fallback)fallback=a;
     if(!coldStart||sight(s,a,d)){fallback=a;break}
   }
   if(!fallback)return false;
   const {a,b,ux,uz,x,z}=fallback,sign=rng()>.5?1:-1;
   const chat=g.members.length>1&&g.id%4===2&&!wet&&fallback.len>6;
   Object.assign(g,{ground:fallback.ground,x,z,speed:1.08+rng()*.53,verge:rng()>.5?.82:-.82,
    from:sign>0?a:b,to:sign>0?b:a,ux:ux*sign,uz:uz*sign,chat,active:true,rest:18+rng()*33});
   for(const p of g.members)pose(g,p,x,z,g.ux,g.uz);
   if(g.members.some(p=>blocked(p.x,p.z))){
     g.chat=false;
     for(const p of g.members)pose(g,p,x,z,g.ux,g.uz);
   }
   return true;
 }
 function choose(g){
   let best=null,score=-Infinity;
   for(const l of g.to.links){
     if(l.to===g.from||blocked(l.to.x,l.to.z,.4))continue;
     const v=l.ux*g.ux+l.uz*g.uz+1.3*rng();
     if(v>score){score=v;best=l.to}
   }
   const prev=g.from;g.from=g.to;g.to=best||prev;g.ground=g.from.links.find(l=>l.to===g.to)?.ground;
 }
 function walk(g,s,dt,weather){
  if(g.members.some(p=>p.waving&&!p.passingWave)){for(const p of g.members)p.speed=0;return}
   if(g.chat){
     g.rest-=dt;
     if(g.rest>0&&weather!=='rain'&&weather!=='snow'){
       for(const p of g.members)p.speed=0;
       return;
     }
     g.chat=false;
     for(const p of g.members)p.talking=false;
   }
   const pace=g.speed*(weather==='rain'?1.24:weather==='snow'?.78:1);
   const dx=g.to.x-g.x,dz=g.to.z-g.z,dist=hypot(dx,dz);
   if(dist<.15){choose(g);return}
   const step=min(pace*dt,dist),ux=dx/dist,uz=dz/dist;
   const x=g.x+ux*step,z=g.z+uz*step;
   if(blocked(x,z,.33,g.ground)){
     const tmp=g.to;g.to=g.from;g.from=tmp;return
   }
   g.x=x;g.z=z;g.ux=ux;g.uz=uz;
   for(const p of g.members){
     if(s.mode==='vandy'&&yielding.get(p)?.step)continue;
     p.belowBridge=!!g.ground&&bridgeHeight(x,z)>0;p.roadClearance=p.belowBridge?0:bridgeHeight(p.x,p.z);let shift=p.lane;
     const px=s.x-x,pz=s.z-z;
     if(s.y<3&&px*px+pz*pz<6){
       // A small step aside keeps the first-person view clear.
       const lateral=px*(-uz)+pz*ux;
       shift+=((lateral<p.lane)?1:-1)*.71*max(0,1-hypot(px,pz)/2.5);
     }
     let tx=x-uz*shift+ux*p.lag,tz=z+ux*shift+uz*p.lag;
     if(blocked(tx,tz,.35,g.ground)){tx=x;tz=z}
     const rx=tx-p.x,rz=tz-p.z,r=hypot(rx,rz);
     const f=r>1e-6?min(1,(pace+.54)*dt/r):0;
     const nx=p.x+rx*f,nz=p.z+rz*f;
     if(!blocked(nx,nz,.24,g.ground)){p.x=nx;p.z=nz}
     const turn=atan2(ux,-uz)-p.yaw;
     p.yaw+=atan2(sin(turn),cos(turn))*min(1,dt*7.8);
     p.speed=r*f/max(.0001,dt);
   }
 }
 // Project away any remaining shoulder overlaps at junctions. Only the
 // displayed actors move aside; the navigation graph stays unchanged.
 function moveAside(p,dx,dz){
   const x=p.x+dx,z=p.z+dz;
   if(!blocked(x,z,.245,p.belowBridge)){p.x=x;p.z=z}
 }
 // A walker crossing the path keeps right of way. Only a group standing
 // or walking *along* the route needs to make room for the stopped vehicle.
 const yielding=new WeakMap();
 function giveWay(s,p,dt){
   const pass=s.tourPass?.p===p?s.tourPass:(s.speed>.05||s.tourYield)&&s.tourWatch?.get(p);
   let state=yielding.get(p);
   if(pass&&hypot(s.x-p.x,s.z-p.z)<14){
     if(!state)yielding.set(p,state={wait:0,step:false});
     state.wait+=dt;state.hold=1.65;
     const {x,z,ux,uz,corner}=pass;
     const lateral=p.speed*(-sin(p.yaw)*uz-cos(p.yaw)*ux);
     const crossing=abs(lateral)>.43;
     // Give an actual crossing a short head start, then clear the path
     // in that same direction. Groups waiting in the lane move promptly.
     if(state.wait>(corner?0:crossing?.36:.08)||state.step){
       const side=(p.x-x)*(-uz)+(p.z-z)*ux;
       // Once the vehicle has stopped alongside a walker, crossing to the
       // far side would run through the bumper. Clear the *near* shoulder
       // instead of alternating steps along the edge of the vehicle.
       if(state.wait>1.2&&s.speed<.06&&abs(side)>.24)state.sign=Math.sign(side);
       const sign=state.sign??=(crossing?Math.sign(lateral):side<0?-1:1);
       let vx=-uz*sign,vz=ux*sign;
       if(corner){
         const length=hypot(p.x-x,p.z-z)||1;
         vx=(p.x-x)/length;vz=(p.z-z)/length
       }
       // Very tight footpaths can have planters on one side. Try an
       // oblique step before backing away parallel to the vehicle.
       const step=min(2.14*dt,.22);
       for(const angle of [0,.68,-.68,1.18,-1.18,1.56,-1.56,Math.PI]){
         const dx=step*(vx*cos(angle)-vz*sin(angle)),dz=step*(vz*cos(angle)+vx*sin(angle));
         const next={x:p.x+dx,z:p.z+dz};
         if(blocked(next.x,next.z,.26)||floorOf(next)>1||gap(next,s.x,s.z,s.face)<0)continue;
         p.x=next.x;p.z=next.z;p.yaw=atan2(dx,-dz);p.speed=step/max(.001,dt);
         state.step=true;return
       }
     }
   }else if(state){
     // Let both members of a pair clear the lane before either resumes.
     if(!s.tourYield||hypot(p.x-s.x,p.z-s.z)>5)state.hold-=dt;
     if(state.step)p.speed=0;
     if(state.hold<=0||s.mode!=='vandy')yielding.delete(p)
   }
 }
 function avoidHull(v,p){
   const dx=p.x-v.x,dz=p.z-v.z;
   if(dx*dx+dz*dz>8||floorOf(p)>1)return;
   const c=cos(v.face),b=sin(v.face),side=dx*c+dz*b,along=dx*b-dz*c;
   const lateral=halfWidth+.035-abs(side),longitudinal=halfLength+.035-abs(along);
   if(lateral<=0||longitudinal<=0)return;
   const out=lateral*(side<0?-1:1),end=longitudinal*(along<0?-1:1);
   if(lateral<longitudinal)moveAside(p,c*out,b*out);
   else moveAside(p,b*end,-c*end);
   if(gap(p,v.x,v.z,v.face)<0){
     if(lateral<longitudinal)moveAside(p,b*end,-c*end);
     else moveAside(p,c*out,b*out)
   }
 }
 // Make space along the edge of a shared path for a family following
 // the lead bicycle. Do not move between the bridge and road below it.
 function passRider(p,bike,dt){
   const x=p.x-bike.x,z=p.z-bike.z;
   if(abs(x)>3.7||abs(z)>3.7||abs(floorOf(p)-floorOf(bike))>.72)return;
   const c=cos(bike.yaw),b=sin(bike.yaw),side=x*c+z*b,along=x*b-z*c;
   if(along<-.93||along>3.6||abs(side)>1.04)return;
   const edge=side>=0?1:-1;
   const d=min(1.04-abs(side),dt*1.93);
   const px=p.x, pz=p.z,level=floorOf(p);
   const next={x:px+c*d*edge,z:pz+b*d*edge};
   if(abs(floorOf(next)-level)<.12)moveAside(p,next.x-p.x,next.z-p.z);
   // At a railing or when two cyclists are passing, prefer one small
   // step along the path to an impossible sidestep onto the street.
   const r=hypot(p.x-bike.x,p.z-bike.z);
   if(r>=.68||r<.001)return;
   const dist=min(max(dt*2.5,.04),.68-r);
   const x1=(p.x-bike.x)*dist/r,z1=(p.z-bike.z)*dist/r;
   const probe={x:p.x+x1,z:p.z+z1};
   if(abs(floorOf(probe)-level)<.12)moveAside(p,x1,z1)
 }
 function personalSpace(s,wet,dt){

   const width=wet?.79:.61;
   for(let i=0;i<people.length;i++){
     const a=people[i];
     for(let j=i+1;j<people.length;j++){
       const b=people[j],dx=a.x-b.x,dz=a.z-b.z;
       if(abs(dx)>=width||abs(dz)>=width||a.belowBridge!==b.belowBridge&&Math.abs(floorOf(a)-floorOf(b))>1)continue;
       const d=hypot(dx,dz);
       if(d>=width)continue;
       const push=(width-d)*.505;
       const x=d>.0001?push*dx/d:push,z=d>.0001?push*dz/d:0;
       moveAside(a,x,z);moveAside(b,-x,-z);
     }
     // Let the visitor walk past a standing group without putting a face
     // inside the camera. A stationary visitor can still speak with anyone.
     const dx=a.x-s.x,dz=a.z-s.z;
     if(s.mode==='vandy')giveWay(s,a,dt);
     else yielding.delete(a);
     if(s.mode==='bike'&&s.familyBikes)for(const b of s.familyBikes)passRider(a,b,dt);
     if(s.mode!=='vandy'&&s.y<2&&dx*dx+dz*dz<.77*.77){
       const d=hypot(dx,dz);
       if(d>.0001)moveAside(a,dx*(.77/d-1),dz*(.77/d-1));
     }
   }
   // Another member of a passing group can push a walker back into the
   // wheel track after the initial sidestep. Preserve each stopped bike's
   // footprint before the riders plan their next step on narrow decks.
   if(s.mode==='bike'&&s.familyBikes)for(const p of people){
     for(const bike of s.familyBikes){
       const dx=p.x-bike.x,dz=p.z-bike.z;
       if(dx*dx+dz*dz>=.66*.66||abs(floorOf(p)-floorOf(bike))>.72)continue;
       const angle=atan2(dz,dx),level=floorOf(p);
       for(const turn of [0,.44,-.44,.89,-.89,1.37,-1.37]){
         const x=bike.x+.675*cos(angle+turn),z=bike.z+.675*sin(angle+turn);
         if(blocked(x,z,.25)||abs(floorOf({x,z})-level)>.12)continue;
         if(s.familyBikes.some(b=>(b.x-x)**2+(b.z-z)**2<.66*.66))continue;
         p.x=x;p.z=z;break
       }
     }
   }
   const vehicle=s.mode==='vandy'?s:s.tourParked||s.gateCart;
   if(vehicle)for(const p of people){
     if(vehicle.passengers&&abs(p.x-vehicle.x)<4&&abs(p.z-vehicle.z)<4){
       for(const g of vehicle.passengers){
         const dx=p.x-g.x,dz=p.z-g.z,d=hypot(dx,dz);
         if(d<.7&&d>.0001)moveAside(p,dx*(.7/d-1),dz*(.7/d-1))
       }
     }
     avoidHull(vehicle,p)
   }
 }
 function update(s,t,dt){
   dt=min(.12,max(0,dt??(last<0?0:t-last)));
   const c=s.climate||{},signature=[c.season,c.period,c.weather].join('.');
   // Renting or parking changes the collision index. Preserve each
   // conversation and pedestrian position across that local change.
   const reload=t<last||hypot(s.x-lastX,s.z-lastZ)>53;
   last=t;lastX=s.x;lastZ=s.z;
   if(reload){groups.length=people.length=0;grid=network()}
   if(reload||numBlocks!==obstacles.length)indexObstacles();
   if(reload||t>=tick||theme!==signature){
     const wet=c.weather==='rain'||c.weather==='snow';
     const count=population(s,c);
     // Keep existing rendering slots so clothes and names stay with each person.
     while(groups.length&&people.length>count){
       const g=groups.pop();people.length-=g.members.length;
     }
     for(const g of groups){
       if(hypot(g.x-s.x,g.z-s.z)>85)place(g,s,false,wet);
     }
     while(people.length<count){
       const id=groups.length,paired=(id%4===0||id%4===2)&&people.length+2<=count;
       const g={id,members:[]};
       for(let i=0;i<(paired?2:1);i++){
         const n=people.length+i;
         g.members.push({name:names[n]||extraNames[n-names.length],role:campusRole(n),crowdId:n,lane:paired?(i?.46:-.46):.24,lag:i?-.20:0,
           companion:paired?(i?-1:1):0,variant:n<names.length?n+1:80+n});
       }
       if(!place(g,s,reload||!groups.length,wet))break;
       groups.push(g);people.push(...g.members);
     }
     tick=t+.8;theme=signature;
   }
   for(const g of groups)walk(g,s,dt,c.weather);
   personalSpace(s,c.weather==='rain',dt);
 }
 return {people,update};
}
