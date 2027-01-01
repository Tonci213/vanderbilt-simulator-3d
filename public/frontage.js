import {distanceFrom,walks,streets,collides,localToWorld,paved} from './geography.js';
import {pickStreetDoor} from './facadeEntrance.js';
import {stairHeight} from './terrain.js';
import {building,buildings,portal,roomName} from './doors.js';

// Use the longest appropriate ground-storey bay near a mapped walkway.
// Positions are illustrative for buildings without modelled tours. Stay
// on the wall, not out on the pavement, and avoid party walls.
export function streetDoor(b){
 const key=b.num==='282'?'murray':b.num==='111'?'wellness':b.num==='152'?'curb':null;
 const entry=key?portal(building(key)):null;
 return pickStreetDoor(b,entry)
}
export function clearLamp(x,z,lamps){
 if(paved(x,z)||distanceFrom(x,z,walks)<2.3||distanceFrom(x,z,streets)<7.6||
    stairHeight(x,z)||collides(x,z,.9)||lamps.some(([a,b])=>Math.hypot(x-a,z-b)<12))return false;
 return !buildings.some(p=>Math.hypot(x-p.door[0],z-p.door[1])<8||Math.hypot(x-p.spawn[0],z-p.spawn[1])<6)
}

// Position in the model frame. Centre the plate on the building's existing
// entrance lintel or the fascia of its portico. Native engraved signs stay.
const markers={
 benton:[4.13,2.49,5],buttrick:[4.24,1.84,4.58],furman:[4.21,1.4,4.88],
 wilson:[5,2.36,6],neely:[4.24,2.73,5.5],law:[14.66,2.06,10],
 owen:[4.17,2.61,8.4],peabodyadmin:[12.24,3.09,13],mayborn:[7.34,2.36,6.24],
 cohen:[14.12,3.38,12],hank:[4.78,2.44,6.71],stevenson:[4.2,2.97,9.5],
 rothschild:[4.74,2.56,7.37],carmichael:[4.49,2.09,5.94],
 bcc:[5.22,3.03,7.49],divinity:[4.16,2.44,5.4],
 kissam:[4.37,-.59,5.24,2],ingram:[6.06,-.65,6.7],feather:[4.74,.165,10],
 // The Studio Arts lettering follows the round stair over the arcade.
 // See the existing campus reference photograph in visits/22.jpg.
 studio:[3.74,-.03,4.42,-4.12],benson:[8.59,-1.09,4.54],
 science:[4.64,-3.56,6.06,-3.71],bookstore:null,
 // The active porch is the left house, shifted 1.45 m toward the street.
 westrow:[3.43,-3.01,3.59,-7.49],
 hawkins:[4.31,42.51-46,5.68],admissions:[4.83,-.025,2.71],
 // secondary.js fits the entire Commons portico inside the lot.
 // The front edge of the fascia lies just 8.5 cm past the fitted shell.
 commons:[9.36,.09,11]
};
const titles={ingram:'E. Bronson Ingram College',owen:'Owen · Management Hall'};
export function buildingPlaques(lots){
 const result=[];
 for(const p of lots){
   const id=p.id||p.feature;
   if(!markers[id])continue;
   const [y,d,width,u=0]=markers[id];
   const sx=p.w/(id==='commons'?45.05:p.modelW),sz=p.d/(id==='commons'?26.55:p.modelD);
   const gym=id==='admissions';
   const [x,z]=gym?localToWorld(p,14+d,0):localToWorld(p,u*sx,p.d/2+d*sz);
   const span=gym?width:width*sx;
   const height=Math.min(gym?.224:id==='benson'?.34:.56,span*.122);
   const curve=id==='studio'?{rx:3.49*sx,rz:3.49*sz}:null;
   result.push({id,x,z,y,width:span,height,curve,a:p.a+(gym?Math.PI/2:0),name:titles[id]||roomName(p)})
 }
 return result
}
