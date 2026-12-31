// Surveyed footprints FIS 531 (USN), 161 (One Magnolia Circle) and 293
// (N Walkway). Front elevations, stairs and planting are visual estimates.
// https://www.usn.org/about/directions-parking-weather
// https://mzarch.com/project/usn/
// https://vumc-reporter.s3.amazonaws.com/uploads/One_Magnolia_Circle_Kennedy_Center.jpg
import {bridgeXY,schoolFront,magnoliaFront,columnCenters,usnSteps,magnoliaSteps} from './peabodyFrame.js';
import {finanGarden} from './finanGarden.js';
const {cos,sin,PI}=Math,stone='#d7c8af',cream='#f9f0dd',sill='#b49d7c',brick='#8a4639',metal='#3d3936';
const panes=['#283c46','#3a545d','#304357','#355565'];
// Both renderers consume the same portico, stepped plinth, lights and labels.
// Local positive z points out of the entrance. Keep the central lane open.
function architecture(frame,lite){
 finanGarden(frame);
 function steps(b,t){
  const {height:h,width:w,landing:v,count:n,run:r}=t;
  if(lite)return; // Canvas generates the walkable treads from terrain.js.
  b(sill,0,h/2,v*.5,w,h,v);
  b(stone,0,h-.045,v*.5,w,.09,v);
  for(let i=0;i<n;i++){
   const y=h*(1-i/n),z=v+r*(i+.5)/n;
   b('#b4a38b',0,y/2,z,w,y,r/n);
   b(i%2?'#e2d3b9':'#e5d8c1',0,y-.028,z+.012,w+.018,.056,r/n+.024);
  }
 }
 // Classical Edgehill entrance. The west-end gym has a separate footprint
 // and glass curtain wall. No invented Vanderbilt card reader at this school.
 {
  const {b,label}=frame(...schoolFront);
  function elevation(at,w,z,cols){
   b(brick,at,8.16,z,w,16.32,.38);
   b(stone,at,.71,z+.13,w,1.42,.34);
   b(sill,at,12.52,z+.27,w,.36,.47);
   b(cream,at,12.79,z+.30,w,.17,.7);
   b(stone,at,14.22,z+.21,w,1.55,.17);
   b(cream,at,15.03,z+.29,w,.22,.57);
   b(sill,at,16.41,z+.22,w+.12,.22,.51);
   for(let i=0;i<cols;i++){
    const x=at+w*((i+.5)/cols-.5);
    for(let j=0;j<3;j++){
     if(Math.abs(x)<1.4&&j<1)continue;
     const y=3.09+j*3.65;
     b(cream,x,y,z+.257,1.67,2.73,.125);
     b(panes[(i+2*j)%4],x,y,z+.334,1.46,2.51,.065);
     b(stone,x,y-1.37,z+.31,1.88,.15,.37);
     b(cream,x,y+.31,z+.382,1.51,.088,.066);
     if(!lite){
      for(const dx of [-.36,0,.36])b(cream,x+dx,y,z+.381,.037,2.51,.035);
      for(const dy of [-.72,-.22,.79])b(cream,x,y+dy,z+.381,1.47,.035,.035);
      b(stone,x,y+1.37,z+.26,1.88,.22,.24);
     }
    }
   }
  }
  elevation(0,21.45,.04,7);
  for(const k of [-1,1])elevation(k*19.28,17.12,-2.56,6);
  steps(b,usnSteps);
  for(const k of [-1,1]){
   // The outer halves of the portico stay level beside the central stairs.
   b('#a48771',k*6.825,.775,1.76,6.35,1.55,3.52);
   b(cream,k*6.825,1.5,1.78,6.38,.11,3.61);
   b(sill,k*3.87,.905,5.12,.38,1.81,3.2);
   b(stone,k*3.87,1.866,5.12,.44,.112,3.23);
   b('#46342b',k*.53,3.09,.476,1.04,3.08,.32);
   b('#74533b',k*.53,2.3,.656,.78,1.23,.076);
   b('#402f25',k*.53,2.3,.698,.62,1.04,.029);
   b('#31414a',k*.53,3.82,.648,.78,1.24,.06);
   b('#d3a664',k*.19,2.95,.728,.074,.39,.075);
   b(stone,k*1.14,3.12,.385,.2,3.14,.49);
  }
  // Round-headed fanlight, radiating ribs and limestone trim.
  const parts=lite?8:20;
  for(let i=0;i<parts;i++){
   const x=(i+.5)*2.46/parts-1.23,y=Math.sqrt(1.52-x*x);
   b(cream,x,4.61+y/2,.474,2.46/parts,y,.32);
   b('#73919a',x,4.61+y*.424,.642,2.46/parts-.013,y*.848,.047);
  }
  b(stone,0,4.63,.58,2.54,.12,.33);
  for(const x of columnCenters){
   b(stone,x,1.68,2.79,1,.26,1);
   b(cream,x,1.9,2.79,.97,.21,.97,true);
   b(cream,x,7.02,2.79,.748,10.15,.748,true);
   b(stone,x,12.02,2.79,.896,.29,.896,true);
   b(cream,x,12.29,2.79,1.076,.26,1.076);
   if(!lite)for(const y of [2.04,11.7,11.82,12.15])b(stone,x,y,2.79,.842,.072,.842,true);
  }
  for(const [y,w,h,d,col] of [[12.55,20.26,.31,3.43,stone],[12.83,20.48,.24,3.72,cream],
    [13.23,20.08,.61,3.4,'#c7b294'],[13.63,20.69,.24,3.99,cream],[13.84,20.43,.19,3.71,stone]]){
   b(col,0,y,d*.5,w,h,d);
  }
  for(let i=0;i<=40;i++){
   const x=(i-20)*.478;
   b(cream,x,14.41,3.33,i%5===0?.47:.134,.97,.34);
   if(!lite)b(stone,x,14.35,3.33,.21,.31,.39,true);
  }
  b(cream,0,14.93,3.33,19.94,.19,.64);
  b('#956957',0,16.57,.015,5.31,.6,.79);
  b(stone,0,16.92,.015,5.5,.13,.97);
  label('1915',0,16.16,.56,1.29,1.29,'seal');
  label('UNIVERSITY SCHOOL OF NASHVILLE',0,13.24,3.429,11.17,.59,'frieze');
  // A compact roadside marker beside the path, never in the walking lane.
  b(metal,-4.68,.77,13.87,.109,1.54,.109);
  b(metal,-4.68,1.86,13.87,2.57,1.39,.127);
  label('University School of Nashville',-4.68,2.14,13.94,2.52,.63,'light');
  label('Edgehill Campus',-4.68,1.54,13.94,2.52,.58,'light');
 }
 {
  const {b,label}=frame(56.59,-23.78);
  if(lite){
   b(brick,0,8.22,.05,42.84,16.44,.41);
   b('#355565',0,8.74,.31,38.33,9.52,.13);
   for(let j=0;j<10;j++)b(cream,(j-4.5)*4.25,6.98,.51,.54,13.94,.94);
   for(const y of [3.68,13.78])b(stone,0,y,.66,39.13,.62,.85);
  }
  label('University School of Nashville  ·  Gym',0,14.35,.68,12.9,.688,'dark');
 }
 {
  const {b,label}=frame(...magnoliaFront);
  steps(b,magnoliaSteps);
  // One Magnolia's eight square piers are shared with medicalCorner.
  // Keep the glazing behind them, and the handrails outside the central bay.
  b('#3c302a',0,8.51,.12,24.57,14.77,.19);
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
   if(j===0&&Math.abs(i-6.5)<1)continue;
   const x=(i-6.5)*1.616,y=3.25+j*3.55;
   b(panes[(j+i)%4],x,y,.269,1.495,3.31,.111);
   b('#8a7e6b',x,y+.64,.347,1.51,.097,.118);
  }
  for(const k of [-1,1]){
   b('#40332e',k*.659,2.927,.505,1.304,3.154,.169);
   b('#243d49',k*.659,3.057,.599,1.101,2.63,.085);
   b('#c6a671',k*.134,2.46,.697,.068,.577,.074);
   b('#b48f61',k*.659,1.49,.608,1.22,.23,.052);
   b('#bda788',k*9.69,12.23,1.664,2.17,.089,.163);
   b('#8f3f39',k*9.69,9.767,1.674,1.725,4.83,.081);
   label('V',k*9.69,10.67,1.72,1.34,1.5,'banner');
   // Three posts anchor each of the sloping handrails.
   for(const i of [0,4,8])b(metal,k*4.85,1.814-i*.15,2.335+i*.31,.058,.936,.058);
   if(!lite)b(metal,k*4.85,1.666,3.575,.075,.078,3.09,false,Math.atan2(1.35,2.79));
  }
  b('#49352e',0,4.756,.397,3.34,.525,.36);
  label('One Magnolia Circle',0,4.757,.59,3.19,.423,'dark');
  if(lite){
   for(let j=0;j<8;j++)b(stone,(j-3.5)*3.2314,7.868,1.582,1.1,15.736,.32);
   for(const y of [12.98,15.72])b(stone,0,y,1.55,23.95,.49,.65);
   for(const k of [-1,1]){
    b(brick,k*18.64,7.99,.036,12.41,15.98,.21);
    for(const x of [14,21.81])b('#3a545d',k*x,8.09,.212,1.63,14.77,.15);
   }
   label('Susan Gray School',17.78,4.19,.26,5.2,.82,'dark');
   label('One Magnolia Circle',-17.78,4.66,.26,5.2,.82,'dark');
  }
 }
 // Facing the bridge from the north wing of FIS 161.
 if(lite){
  const {label}=frame(36.04,47.02,PI);
  label('Susan Gray School',0,5.11,.45,5.17,.87,'dark');
 }
}
export function buildSchools(root,T,{box,post,group,node,canvas}){
 const labels=[];
 architecture((u,v,yaw=0)=>{
  const g=group(root,u,v,yaw);
  return {b:(c,x,y,z,w,h,d,round=false,tilt=0)=>{
   if(round)post(g,c,x,y,z,w/2,h);
   else box(g,c,x,y,z,w,h,d).rotation.x=tilt;
  },label:(...a)=>labels.push([g,...a])}
 },false);
 const rows=labels.length;
 const tex=canvas(1024,rows*108,c=>{
  labels.forEach(([,text,,,,,,style],i)=>{
   const round=style==='seal',maroon=style==='banner',light=style==='light';
   c.save();c.translate(512,i*108+54);c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=round?'#d7c8af':light?'#eee4cd':maroon?'#8f3f39':style==='frieze'?'#c7b294':'#302827';
   if(round){
    c.beginPath();c.ellipse(0,0,487,51,0,0,2*PI);c.fill();c.fillStyle='#6e553f';
    c.beginPath();c.ellipse(0,0,431,45,0,0,2*PI);c.fill();
    c.scale(9,1);
   }else c.fillRect(-512,-54,1024,108);
   c.font='bold '+(round?34:maroon?96:light?69:78)+'px Georgia';
   c.fillStyle=light||style==='frieze'?'#49352e':'#f6dfa3';
   if(maroon)c.scale(9,1);
   c.fillText(text,0,4,round||maroon?94:982);c.restore();
  });
 });
 const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.35});
 labels.forEach(([g,,x,y,z,w,h],row)=>{
  const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
  for(let i=0;i<4;i++)uv.setY(i,1-(row+.99-.98*uv.getY(i))/rows);
  node(g,geo,mat,x,y,z,1,1,1);
 });
}
export function schoolFaces(){
 const faces=[];
 architecture((u,v,a=0,closed=false)=>{
  const P=(x,y,z)=>{const [X,Z]=bridgeXY(u+x*cos(a)+z*sin(a),v+z*cos(a)-x*sin(a));return [X,y,Z]};
  const add=(bridge,pts,text=null,detail=0)=>{
   const x=pts.reduce((n,p)=>n+p[0],0)/pts.length,z=pts.reduce((n,p)=>n+p[2],0)/pts.length;
   faces.push({bridge,pts,x,z,text,detail,size:6,top:17});
  };
  return {
   b:(c,x,y,z,w,h,d,round=false,tilt=0)=>{
    const Q=(a,b,v)=>P(a,y+(b-y)*cos(tilt)-(v-z)*sin(tilt),z+(v-z)*cos(tilt)+(b-y)*sin(tilt));
    const count=Math.ceil(w/4);
    for(let i=0;i<count;i++){
     const a=x+w*(i/count-.5),b=a+w/count,lo=y-h/2,hi=y+h/2,f=z+d/2;
     const l=Q(a,hi,f),r=Q(b,hi,f);
     add(c,[Q(a,lo,f),Q(b,lo,f),r,l],null,h<.3?1:0);
     if(closed)add(c,[Q(a,lo,z-d/2),Q(a,hi,z-d/2),Q(b,hi,z-d/2),Q(b,lo,z-d/2)]);
     if(closed||d>.32)add(c,[l,r,Q(b,hi,z-d/2),Q(a,hi,z-d/2)]);
     if(closed||d>.43)for(const x of [a,b])add(c,[Q(x,lo,f),Q(x,hi,f),Q(x,hi,z-d/2),Q(x,lo,z-d/2)]);
    }
   },
   label:(text,x,y,z,w,h,style)=>add(style==='light'?'#f2dfb8':'#302827',[P(x-w/2,y,z),P(x+w/2,y,z),P(x,y+h*.47,z)],text)
  }
 },true);
 return faces;
}
