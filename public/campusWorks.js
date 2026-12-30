import {hankWings} from './hankFrame.js';
// Late 2026 simulation. The perimeters indicate projects, not official
// detour boundaries. Keep them inside the sites and off existing paths.
// https://www.vanderbilt.edu/facilities/active-projects/peabodyrescollege/
// https://publicsafety.vanderbilt.edu/wp-content/uploads/sites/288/2024/06/Evacuation_VillageatVandy2020.pdf
// https://www.vanderbilt.edu/facilities/active-projects/centralneighborhood/
// https://www.vanderbilt.edu/facilities/active-projects/sc6/
// https://as.vanderbilt.edu/physics-astronomy/stevenson-map-pdf/
// https://news.vanderbilt.edu/2026/08/27/what-you-may-have-missed-summer-construction-updates/
function site(id,name,x,z,w,d,a,h,stage) {
 const c=Math.cos(a),s=Math.sin(a);
 const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*c*w/2+j*s*d/2,z-i*s*w/2+j*c*d/2]);
 return {id,name,x,z,w,d,a,h,stage,rings:[ring],key:id,t:3,works:true}
}
export const workZones=[
 site('commonsWorks','Ingram Commons',511.8,506.5,46,39,-.109,16,'enclosure'),
 site('centralWorks','Central Neighborhood',-74,-56,50,51,.545,12,'frame'),
 site('sc6Works','Stevenson Center 6',157.8,9.8,23,32,-.101,6,'foundation')
];

// These facade and floor proportions are visual estimates from campus
// photographs, not surveyed heights. The Commons group has a flat roof and
// a projected classical entablature rather than a full-height pitched roof.
// https://admissions.vanderbilt.edu/vandybloggers/2019/08/community-on-the-commons/
// https://www.vanderbilt.edu/campusplanning/vanderbilt-buildings-with-leed-certifications/hank-ingram-house/
const eastQuad={'280':21,'281':19.2,'275':19.1,'282':19.1,'274':19.1};
export function campusPhase(records){
 return [...records.flatMap(hankWings).map(b=>Object.hasOwn(eastQuad,b.num)
   ? {...b,commonsHouse:true,h:eastQuad[b.num],hip:undefined}:b),...workZones]
}
