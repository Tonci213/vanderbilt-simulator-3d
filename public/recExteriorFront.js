// Facing elevations from the public Street View cameras at the Recreation
// Center and Phi Delta Theta. The footprint offsets are in campus metres.
function frame(a,b){
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
 return (u,y,v)=>[a[0]+u*dx-v*dz,y,a[1]+u*dz+v*dx]
}
const porchFrame=frame([-292.6,-142],[-286.7,-132]);
export const phiPorch=[[0,0],[11.61,0],[11.61,2.04],[0,2.04]].map(([u,v])=>{
 const [x,,z]=porchFrame(u,0,v);return [x,z]
});
export function stopElevation(type,beam,face){
 if(type==='rec-end'){
  const P=frame([-413.9,546.5],[-332.1,556.1]),start=50,end=82;
  const glass='#536e7d',metal='#b9c0be';
  face([P(start,4.95,.11),P(end,4.95,.11),P(end,12.84,.11),P(start+3.25,12.84,.11)],glass);
  // The lower-left frame follows the sloping edge of the end glazing.
  for(let i=0;i<=18;i++){
   const u=start+(end-start)*i/18,top=4.95+(12.84-4.95)*Math.min(1,(u-start)/3.25);
   beam(P(u,4.95,.17),P(u,top,.17),.056,.056,metal)
  }
  for(let i=0;i<=7;i++){
   const frac=i/7,y=4.95+7.89*frac;
   beam(P(start+3.25*frac,y,.17),P(end,y,.17),i===7?.21:.054,.067,metal)
  }
  beam(P(start,4.95,.18),P(start+3.25,12.84,.18),.22,.095,metal);
 }else if(type==='rec-bays'){
  const P=frame([-332,555.2],[-325.4,498.9]),metal='#b8bab2';
  // The little returns in the campus outline mark the existing structural bays.
  for(const u of [0,11.6,23.08,34.55,46.02]){
   const left=u+.65,right=u+10.66;
   face([P(left,4.1,.29),P(right,4.1,.29),P(right,7.93,.29),P(left,7.93,.29)],'#899a9e');
   for(let k=1;k<6;k++){
    const x=left+(right-left)*k/6;
    beam(P(x,4.1,.35),P(x,7.93,.35),.059,.072,metal)
   }
   face([P(left,7.98,.29),P(right,7.98,.29),P(right,12.82,.29),P(left,12.82,.29)],'#c5c7bd');
   for(const y of [8.9,10.15,11.4])beam(P(left,y,.32),P(right,y,.32),.041,.033,'#abaea8');
   const outline=[P(u,0,.55),P(u,4.1,.55),P(u,12.95,1.01),P(u+.62,12.95,1.01),P(u+.44,4.1,.55),P(u+.44,0,.55)];
   face(outline.slice(1,5),metal);
   face([outline[0],outline[1],outline[4],outline[5]],'#9f6853');
   beam(P(left,4.03,.34),P(right,4.03,.34),.12,.13,metal)
  }
 }else{
  const P=porchFrame,w=11.61,center=w/2,cream='#d7d4c7',door='#504e46';
  const panel=(u,y,v,width,height,depth,color)=>beam(P(u-width/2,y,v),P(u+width/2,y,v),height,depth,color);
  const patch=(u0,u1,y0,y1,v,color,finish=0)=>face([P(u0,y0,v),P(u1,y0,v),P(u1,y1,v),P(u0,y1,v)],color,finish);
  patch(0,w,.02,6.45,.12,'#995e4d',2);
  for(const end of [0,w])face([P(end,3.58,.12),P(end,3.58,-6.36),P(end,6.45,-6.36),P(end,6.45,.12)],'#955c4b',2);
  for(const u of [3.4,6.97,9.73]){
   for(const h of [1.74,4.99]){
    const hgt=h<3?1.87:1.61;
    panel(u,h,.16,1.22,hgt+.14,.11,cream);panel(u,h,.231,.99,hgt-.10,.041,u===3.4&&h<3?door:'#768389');
    panel(u,h,.262,1.03,.045,.038,cream);panel(u,h,.262,.034,hgt-.07,.033,cream);
    for(const dir of [-1,1])panel(u+dir*.82,h,.18,.34,hgt,.072,'#494e46')
   }
  }
  const v=2.04;
  for(const u of [.30,3.96,7.65,w-.31])panel(u,3.42,v,.36,6.26,.36,cream);
  panel(center,6.51,v,w+.25,.38,.50,cream);
  face([P(-.18,6.68,v+.24),P(w+.18,6.68,v+.24),P(center,8.30,v+.24)],'#d5d2c4');
  for(const u of [-.19,w+.19])face([P(u,6.73,v+.32),P(u,6.73,-6.42),P(center,8.35,-6.42),P(center,8.35,v+.32)],'#6b6b65');
  panel(center,.26,v*.5,w,.47,v,'#ab7764');
 }
}
