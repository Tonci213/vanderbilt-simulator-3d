// Public buildings beyond the narrated tour. Pick a sidewalk viewpoint near
// the footprint, preserving courtyards and the separate Student Life targets.
import {buildings,paths} from './campusData.js';
import {bounds,collides} from './geography.js';
import {exteriorViews} from './exteriorViews.js';
import {mapPlaces,buildingNumbers,footprintPlace} from './campusIndex.js';
import {stevensonCamera,stevensonSpawn} from './bridge.js';
import {bridgeXY} from './peabodyFrame.js';
const [west,east,north,south]=bounds;
const inside=([x,z])=>x>=west+1&&x<=east-1&&z>=north+1&&z<=south-1;
const area=r=>Math.abs(r.reduce((a,[x,z],i)=>{const [p,q]=r.at(i-1);return a+p*z-x*q},0));
const byNumber=new Map();
for(const b of buildings){
 if(!b.name||!b.num||footprintPlace(b))continue;
 const ring=b.rings[0];
 if(ring.length<3||!ring.some(inside))continue;
 const old=byNumber.get(b.num);
 if(!old||area(old.rings[0])<area(ring))byNumber.set(b.num,b);
}
const walkNodes=paths.flat().filter(inside);
const exterior=(id,name,num,ring)=>{
 const center=ring.reduce((p,q)=>[p[0]+q[0]/ring.length,p[1]+q[1]/ring.length],[0,0]);
 let spot;
 return {id,name,num,x:center[0],z:center[1],outside:true,survey:true,zone:0,ring,
  get spawn(){
   if(!spot){
    const candidates=walkNodes.map(p=>({p,d:(p[0]-center[0])**2+(p[1]-center[1])**2})).sort((a,b)=>a.d-b.d);
    spot=candidates.find(({p})=>!collides(...p,.62))?.p||center;
   }return spot
  },get door(){return this.spawn},get yaw(){return Math.atan2(this.x-this.spawn[0],this.spawn[1]-this.z)},pitch:.14
 }
};
const others=[...byNumber].map(([num,b])=>exterior('fis-'+num,b.name,num,b.rings[0])).sort((a,b)=>a.name.localeCompare(b.name));
const [px,pz]=bridgeXY(20,82),view=bridgeXY(8.5,86.8);
const garden={id:'finan-playground',name:'Finan Family Playground · Susan Gray School',num:'161',x:px,z:pz,spawn:view,door:view,
 yaw:Math.atan2(px-view[0],view[1]-pz),pitch:.17,panorama:'rn3w1NxpQGnek8SY26dP2g',heading:85,zone:1,survey:true,outside:true};
const walkway={id:'stevenson-walkway',name:'Stevenson walkway · Peabody Bridge',num:'293',
 x:stevensonSpawn[0],z:stevensonSpawn[1],spawn:stevensonSpawn,door:stevensonSpawn,
 yaw:stevensonCamera.heading*Math.PI/180,pitch:stevensonCamera.pitch*Math.PI/180,
 panorama:stevensonCamera.pano,heading:stevensonCamera.heading,zone:0,survey:true,outside:true};
function walkingView(id,name,num,lat,lon,panorama,heading,pitch){
 const spawn=[(lon+86.804)*111320*Math.cos(36.1445*Math.PI/180),(36.1445-lat)*111320];
 return {id,name,num,x:spawn[0],z:spawn[1],spawn,door:spawn,yaw:heading*Math.PI/180,
  pitch:pitch*Math.PI/180,panorama,heading,reference:[lat,lon,heading],referencePitch:pitch,zone:0,survey:true,outside:true};
}
const court=walkingView('nursing-courtyard','Godchaux courtyard · MRB III', '131',36.1451246,-86.8007922,'agxv3hOg5aiMG4Xq5Am5pQ',173,1);
const stairs=walkingView('library-nursing-steps','Central Library · Nursing steps','239',36.1453965,-86.8007552,'bPtFQcWsxiIFlxtZ35eiVg',97,-5);
const eastWalk=walkingView('magnolia-bridge','Magnolia Circle · Peabody Bridge','293',36.1439274,-86.7992779,'ApG6oFz01e268gQ0PTrCaQ',276,0);
eastWalk.zone=1;
const scienceCourt=walkingView('stevenson-science-court','Stevenson Center · Math arcade','SC1',36.1455397444,-86.8015496904,'3qfvcsn42gJEUFrWGjQ88g',195,3);
const libraryLawn=walkingView('library-lawn-approach','Library Lawn · approach to Nursing steps','239',36.1454263097,-86.8008994614,'EeM7r-QqEbz9dZAUB6b7qw',97,0);
const oldGymLot=walkingView('old-gym-parking','Old Gym · parking court','7',36.1484398303,-86.8047570224,'3hsBIMS-EcshbRDHWS0zlw',309,0);
const extra=[garden,walkway,court,stairs,eastWalk,scienceCourt,libraryLawn,oldGymLot,...others];
extra.forEach((p,i)=>{p.i=mapPlaces.length+i});
export const directoryPlaces=[...mapPlaces,...extra];
const indexed=new Map(others.map(p=>[p.num,p]));
export const publicExterior=b=>indexed.get(b.num);
export const geoPoint=(x,z)=>[(36.1445-z/111320).toFixed(6),(-86.804+x/(111320*Math.cos(36.1445*Math.PI/180))).toFixed(6)];
export function imagery(p){
 const ref=exteriorViews[p.num]||exteriorViews[buildingNumbers(p)[0]];
 const target=geoPoint(p.x,p.z),spawn=p.spawn||[p.x,p.z];
 const yaw=Math.atan2(p.x-spawn[0],spawn[1]-p.z)*180/Math.PI;
 const view=p.reference||(p===walkway?[stevensonCamera.lat,stevensonCamera.lon,stevensonCamera.heading]:
  p===garden?[36.1431682,-86.79995,85]:ref?.[0]||[...geoPoint(...spawn),yaw]);
 const pano=p.panorama||ref?.[2];
 const street='https://www.google.com/maps/@?api=1&map_action=pano'+(pano?'&pano='+pano:'')+
  (p===walkway||p.reference?'&pitch='+(p.referencePitch??stevensonCamera.pitch):'')+'&viewpoint='+view[0]+','+view[1]+'&heading='+Number(view[2]).toFixed(2);
 const other=ref?.[3];
 const alternate=other&&other[3]!==pano?'https://www.google.com/maps/@?api=1&map_action=pano&pano='+other[3]+
  '&viewpoint='+other[0]+','+other[1]+'&heading='+other[2]:null;
 return {street,alternate,aerial:'https://www.google.com/maps/@?api=1&map_action=map&basemap=satellite&zoom=20&center='+target,
  photo:ref?.[1]&&!p.reference&&p!==garden&&p!==walkway?'https://vanderbilt.maps.arcgis.com/sharing/rest/content/items/'+ref[1]+'/data':null};
}
