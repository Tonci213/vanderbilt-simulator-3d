// Regenerate the rows when the FIS pavement or tour route changes.
import fs from 'node:fs';
import {parking} from '../public/trafficData.js';
import {tourLane} from '../public/tourDrive.js';
import {distanceFrom} from '../public/geography.js';
import {vandyLine,vumcLine} from '../public/rideRoute.js';
const spaces=parking(tourLane),stops=[vandyLine,vumcLine],selected=[];
const {sin,cos,hypot,PI}=Math;
for(const p of spaces){
 if(distanceFrom(p.x,p.z,stops)<5.2||selected.some(q=>hypot(p.x-q.x,p.z-q.z)<2.91))continue;
 selected.push(p)
}
const rows=[];
for(const [i,p] of selected.entries()){
 const {lot,x,z,yaw,kind,color,occupied}=p;
 let row=rows.at(-1);
 if(!row||row[0]!==lot||hypot(row[1]+(row.length-4)*cos(row[3])*2.95-x,row[2]-(row.length-4)*sin(row[3])*2.95-z)>.08){
   const q=selected[i+1];
   const flipped=q&&cos(yaw)*(q.x-x)-sin(yaw)*(q.z-z)<0;
   row=[lot,+x.toFixed(3),+z.toFixed(3),+(yaw+(flipped?PI:0)).toFixed(5)];
   rows.push(row)
 }
 row.push(occupied?1+kind*13+color:0)
}
const data=JSON.stringify(rows).replaceAll('],[','],\n[');
fs.writeFileSync(new URL('../public/trafficBays.js',import.meta.url),'// Measured parking rows, precomputed by build-traffic-bays.mjs. Each stores lot, x, z, yaw and bay codes.\nexport const rows='+data+';\n');
