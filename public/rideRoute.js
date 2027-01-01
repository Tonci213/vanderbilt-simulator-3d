// Metres in campusData's frame, +x east, +z south. Close polylines modulo length.
// A condensed game circuit using stops from Vanderbilt's Black (K) route.
// The Broadview, Blakemore and Natchez extensions are outside this circuit.
// https://www.vanderbilt.edu/transportation-parking/transportation-and-mobility/coummutecampus/
// https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/33/2026/05/2026-04-28-All-VandyVan-Routes.png
export const passioURL = 'https://vandy.passiogo.com/';

// Coordinates below are lane positions, including paired lanes on Vanderbilt Pl.
// Each stop supplies a separate curb position for the sign and pedestrian target.
const stops = {
  ingram: ['E. Bronson Ingram', -13.54, -487.57, 'ingram'],
  law: ['Law School / OGSM', 402.37, -264, 'owen'],
  library: ['School of Nursing / Central Library', 382.56, -101.06, 'library'],
  hank: ['Hank Ingram', 688.65, 435.03, 'hank'],
  village: ['Village at Vanderbilt', 599.97, 627.23, 'wyatt'],
  blair: ['Blair School / West Place Garage', -161.5, 597.7, 'blair'],
  highland: ['Highland Quad / Morgan Circle', -252.45, 478.69, 'rec'],
  rand: ['Sarratt / Rand Circle', -68.7, -145.4, 'rand'],
  zeppos: ['Zeppos College', -358.96, -234.21, 'zeppos']
};
export const vandyStops = [];

// Round street junctions while leaving the stopping points exactly on the line.
function circuit(nodes) {
  const line = [];
  nodes.forEach(([x,z,id],i) => {
    if (id) {
      const [name,px,pz,landmark] = stops[id];
      vandyStops.push({id,name,x:px,z:pz,at:line.length,landmark});
      line.push([x,z]);
      return;
    }
    const [a,b] = nodes.at(i-1), [c,d] = nodes[(i+1)%nodes.length];
    const first = Math.hypot(a-x,b-z), second = Math.hypot(c-x,d-z);
    const cut = Math.min(11, .4*first, .4*second);
    for (let j=0;j<=8;j++) {
      const u = cut*(1-j/8)**2/first, v = cut*(j/8)**2/second;
      line.push([x+(a-x)*u+(c-x)*v,z+(b-z)*u+(d-z)*v]);
    }
  });
  return line;
}

export const vandyLine = circuit([
  // West End Avenue by Old Gym, then south on 21st.
  [-15.85,-491.4,'ingram'], [31,-522.4], [64,-542.9], [253.8,-655.1], [268.4,-632.7], [396,-417], [424,-412],
  [406.15,-263.55,'law'], [386.85,-100.54,'library'], [368.1,45.5], [399,50.4],
  // Edgehill, 18th Avenue by the Commons, then Capers to 21st.
  [449,56.5], [691,86.5], [745.4,94], [703,370],
  [692.5,435.63,'hank'], [667.5,599], [609,590.8], [603.5,627.76,'village'],
  [598.5,662], [305.5,626.5], [289.5,764], [-91,716],
  // Blakemore, 24th Avenue, Children's Way and north on 25th.
  [-87.6,679], [-87.7,651], [-92,601], [-132,604], [-145,603.6],
  [-162,601.4,'blair'], [-268.5,588], [-256.1,478.28,'highland'],
  [-207,30], [-209,21], [-247,-42],
  // Turn back at Rand Circle, then north to Zeppos and West End.
  [-70.5,-148.95,'rand'], [-46,-164], [-44,-168], [-46,-171], [-50,-170],
  [-53,-166], [-247.15,-46.8], [-259.45,-62.7],
  [-362.5,-232,'zeppos'], [-390,-270], [-320,-308],
]);

// VUMC scenery only. 24th, Children's Way, 21st and Blakemore.
// This vehicle never joins the student stop list.
export const vumcLine = circuit([
  [-96,604.8], [-91.5,652], [-92,680], [-96.5,720],
  [293.5,769], [306,647.8], [-71,602.2]
]);
