import supplemental from './supplementalElevations.json' with {type:'json'};
import {exteriorVisits} from './surveyedExteriors.js';
import {cityView} from './nashvilleElevations.js';
import {cityStops} from './nashville.js';
// Public buildings beyond the narrated tour. Pick a sidewalk viewpoint near
// the footprint, preserving courtyards and the separate Student Life targets.
import {sculptureStops} from './campusSculptures.js';
import {cameras2026,views2026} from './streetSurvey2026.js';
import {buildings,paths} from './campusData.js';
import {campusBounds as bounds,collides} from './geography.js';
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
// Keep the source camera for comparison but put the avatar on the adjoining sidewalk.
function sidewalkView(place,spawn,yaw){
 return {...place,x:spawn[0],z:spawn[1],spawn,door:spawn,yaw};
}
const gymSidewalk=sidewalkView(walkingView('old-gym-entrance','Old Gym · Admissions sign','7',
 36.1486881,-86.8044286,'TuSnZZ-IDGJXjJfD-DVx2A',224,0),[-45.13,-463.25],Math.atan2(-.97,-4.77));
const biologyWalk=walkingView('stevenson-biology-passage','Stevenson · Molecular Biology passage','SC2',
 36.14498139,-86.80091594,'pcgaan56Nab8YUHNn3VMyw',279,0);
const streetGallery=walkingView('mrb-gallery','MRB III · open gallery toward 21st Avenue','23C',
 36.14431016,-86.80011387,'SoMPYzyRqFPtSmwabSMjcw',0,0);
const galleryStairs=walkingView('mrb-gallery-stairs','MRB III · gallery stairs','23C',
 36.1444014885,-86.8000983895,'qV3UIghCQPDMCqm9Hnhd4w',24,-25);
const terraceCorner=walkingView('mrb-terrace-corner','MRB III · terrace corner','23C',
 36.14460723,-86.80006712,'nU6mZO6pze1JdSIJ8LvymA',7,-8);
const brickPassage=walkingView('godchaux-passage','Godchaux Hall · MRB III passage','22',
 36.14467921,-86.80038833,'0XjrIam4TR8tVjCm3EGJdg',97,0);
const gardenWalk=walkingView('godchaux-colonnade','Godchaux · planted courtyard walk','23C',
 36.14470535,-86.80061136,'w3qZKeC-q2UmsxGDif-BjA',276,0);
const playCourt=walkingView('magnolia-play-court','Susan Gray School · Magnolia Circle playground','',
 36.14394436,-86.79951375,'6fsQAaaqxohiSzXjwm4waQ',185,-3);
playCourt.zone=1;
const susanApproach=walkingView('susan-gray-approach','Susan Gray School · Magnolia sidewalk','161',
 36.14386371,-86.79918717,'va7Ka_dykf6U7kf3dlmVwQ',200,0);
susanApproach.zone=1;
const entranceSpawn=bridgeXY(59.5,52.8),entranceTarget=bridgeXY(44.22,52.8),entranceFrame=bridgeXY(44.22,50.35);
const susanEntrance={id:'susan-gray-entrance',name:'Susan Gray School · courtyard entrance',num:'161',
 x:entranceTarget[0],z:entranceTarget[1],door:entranceSpawn,spawn:entranceSpawn,
 yaw:Math.atan2(entranceFrame[0]-entranceSpawn[0],entranceSpawn[1]-entranceFrame[1]),
 pitch:.045,zone:1,survey:true,outside:true};
const magnoliaCurb=walkingView('magnolia-curb','Magnolia Circle · sidewalk and parking','161',
 36.14386371,-86.79918717,'va7Ka_dykf6U7kf3dlmVwQ',155,0);
magnoliaCurb.zone=1;
const sculptures=sculptureStops.map(work=>{
 const [lat,lon]=cameras2026[work.pano];
 const p=walkingView(work.id,work.name,'',lat,lon,work.pano,work.heading,0);
 p.x=work.x;p.z=work.z;p.artist=work.artist;
 return p;
});
const detailedWalks=exteriorVisits.map(([id,name,num,pano,heading])=>{
 const [lat,lon]=cameras2026[pano];return walkingView(id,name,num,lat,lon,pano,heading,0)
});
const archiveWalks=[['rec-fieldhouse','Recreation Center · glazed field house','203'],['phi-portico','Phi Delta Theta · front porch','95']].map(([id,name,num])=>{
 const [[lat,lon,heading],,pano]=exteriorViews[num];
 return {...walkingView(id,name,num,lat,lon,pano,heading,0),archiveWalk:true}
});
const extra=[...archiveWalks,...detailedWalks,gymSidewalk,garden,walkway,court,stairs,eastWalk,scienceCourt,libraryLawn,sidewalkView(oldGymLot,[-54,-440],309*Math.PI/180),...others,biologyWalk,streetGallery,galleryStairs,brickPassage,gardenWalk,playCourt,...sculptures,terraceCorner,...cityStops,susanApproach,susanEntrance,magnoliaCurb];
extra.forEach((p,i)=>{p.i=mapPlaces.length+i});
export const directoryPlaces=[...mapPlaces,...extra];
const indexed=new Map(others.map(p=>[p.num,p]));
export const publicExterior=b=>indexed.get(b.num);
export const geoPoint=(x,z)=>[(36.1445-z/111320).toFixed(6),(-86.804+x/(111320*Math.cos(36.1445*Math.PI/180))).toFixed(6)];
export function imagery(p){
 if(p.city){
  const view=cityView(p.id);
  return {...view,exact:false,aerial:'https://www.google.com/maps/@?api=1&map_action=map&basemap=satellite&zoom=20&center='+geoPoint(p.x,p.z)}
 }
 const code=p.num||buildingNumbers(p)[0],ref=exteriorViews[code];
 const fieldStatus=supplemental[code]?.[1];
 const archive=fieldStatus&&ref?.[2]&&(!p.reference||p.archiveWalk)?'https://www.google.com/maps/@?api=1&map_action=pano&pano='+ref[2]+'&heading='+ref[0][2]+'&pitch=0':null;
 const target=geoPoint(p.x,p.z),spawn=p.spawn||[p.x,p.z];
 const nums=p.num?[p.num]:buildingNumbers(p);
 const wings=nums.flatMap(n=>views2026[n]||[]).sort((a,b)=>
  Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z));
 const picks=wings[0]?.[2]||[];
 const exact=p.panorama&&cameras2026[p.panorama];
 // A dated photo from elsewhere on a long building cannot stand in for
 // an old camera at a specific stair, garden or entrance.
 const distance=([lat,lon])=>Math.hypot((lat-36.1445)*111320+spawn[1],
  (lon+86.804)*111320*Math.cos(36.1445*Math.PI/180)-spawn[0]);
 const accepted=p.panorama&&!exact?picks.filter(([id])=>distance(cameras2026[id])<38):picks;
 const views=exact?[[p.panorama,p.heading],...accepted.filter(([id])=>id!==p.panorama)]:accepted;
 const links=views.map(([id,heading])=>{
  const [lat,lon,month]=cameras2026[id];
  const coordinates=id===p.panorama&&p.reference?p.reference.slice(0,2):
   id===stevensonCamera.pano?[stevensonCamera.lat,stevensonCamera.lon]:[lat,lon];
  const pitch=id===p.panorama?(p.referencePitch??(p===walkway?stevensonCamera.pitch:0)):0;
  return {url:'https://www.google.com/maps/@?api=1&map_action=pano&pano='+id+
   '&pitch='+pitch+'&viewpoint='+coordinates+'&heading='+Number(heading).toFixed(2),month};
 });
 return {archive,fieldStatus,street:links[0]?.url,month:links[0]?.month,alternate:links[1]?.url,alternateMonth:links[1]?.month,
  exact:!!exact,aerial:'https://www.google.com/maps/@?api=1&map_action=map&basemap=satellite&zoom=20&center='+target,
  photo:ref?.[1]&&!p.reference&&p!==garden&&p!==walkway?'https://vanderbilt.maps.arcgis.com/sharing/rest/content/items/'+ref[1]+'/data':null};
}
export function surveyDate(month,lang,year=2026){
 return new Intl.DateTimeFormat(['en-US','id-ID','es'][lang]||'en-US',{year:'numeric',month:'long',timeZone:'UTC'})
  .format(new Date(Date.UTC(year,month-1,1)));
}
