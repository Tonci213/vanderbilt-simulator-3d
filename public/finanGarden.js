// The play area on the 21st Avenue side of One Magnolia Circle, in the
// bridge's metric frame. Equipment placement is an interpretation of the
// public aerial and Vanderbilt's published Finan Family Playground inventory.
// https://news.vanderbilt.edu/2009/06/11/susan-gray-school-cuts-ribbon-on-new-fully-accessible-playground/
import {bridgeXY,angle} from './peabodyFrame.js';
export const gardenFixtures=[
 [14.2,81,.18,44,2.18],[25.8,81,.18,44,1.65],[12.65,81,.43,44,.66],[20,82,3.1,3.5,3.75],
 [19.7,70,4.1,2.3,2.65],[36.04,46.24,6,1.58,3.14],...[-1,0,1].map(i=>[22.03,93.2+i*4.1,1.5,2.6,.7])
].map(([u,v,w,d,h])=>[...bridgeXY(u,v),w,d,-angle,h]);
export function finanGarden(frame){
 const {b}=frame(20,82,0,true);
 const teal='#357c81',cedar='#9a6947',iron='#424f52',gold='#eab15b',blue='#86bdcf';
 const post=(x,z,h,c,r=.085)=>b(c,x,h/2,z,2*r,h,2*r,true);
 const beam=(x,y,z,w,h,d,c)=>b(c,x,y,z,w,h,d);
 // Two adjoining rubber play surfaces with a continuous, level approach.
 beam(0,.045,-11,11,.09,24,'#8fc5cf');
 beam(0,.05,10,11,.1,18,'#bd8560');
 beam(4.95,.065,0,1.55,.08,43,'#d7c5a7');
 // A low stone retaining wall supports the planted verge along 21st Avenue.
 beam(-7.35,.33,-1,.47,.66,44,'#817e72');
 const stone=['#969186','#88867b','#a29c8e','#706f68'];
 for(let j=0;j<3;j++)for(let i=0;i<37;i++){
  const z=-23+(i+.5)*44/37;
  beam(-7.61,.12+j*.21,z+((j%2)*.22),.11,.193,1.13,stone[(i*5+j)%4]);
 }
 beam(-6.50,.31,-1,1.28,.64,44,'#746954');
 const boards=['#928978','#a19784','#807968','#a49a87'];
 for(const side of [-1,1]){
  const west=side<0,h=west?1.72:1.55,base=west?.6:.12;
  beam(side*5.8,base+h/2,-1,.11,h,44,'#625d52');
  for(let i=0;i<179;i++)beam(side*5.8,base+h/2,-23+(i+.5)*44/179,.144,h,.235,boards[(i*7+Math.floor(i/5))%4]);
  for(let i=0;i<=11;i++)beam(side*5.8,base+h/2,-23+i*4,.22,h+.07,.17,'#807665');
 }
 // Covered fort, ramp with handrails, slide and a textured learning panel.
 for(const x of [-1.38,1.38])for(const z of [-1.58,1.58])post(x,z,3.1,cedar,.095);
 beam(0,.94,0,3,.22,3.45,cedar);
 for(const side of [-1,1]){
  b('#6c6960',0,3.24,side*.92,3.85,.19,2.14,false,side*.44);
  beam(side*1.38,1.57,0,.10,.84,2.83,'#ad8969');
  for(let i=0;i<5;i++)beam(side*1.40,1.59,-1.1+i*.51,.13,.77,.19,cedar);
 }
 beam(0,3.68,0,3.92,.13,.16,'#726e63');
 b(cedar,0,.53,-4.9,1.62,.14,6.55,false,-.14);
 for(const x of [-.85,.85])b(cedar,x,1.36,-4.9,.085,.09,6.55,false,-.14);
 b(blue,.52,.59,3.45,.94,.15,3.85,false,.26);
 const swing=-12;
 for(const x of [-2.3,-.45,1.8])for(const side of [-1,1])
  b(teal,x,1.32,swing+side*.54,.12,2.85,.13,false,-side*.39);
 beam(-.25,2.64,swing,4.35,.14,.18,teal);
 for(const x of [-1.67,-1.07])beam(x,1.59,swing,.045,1.96,.045,iron);
 beam(-1.37,.60,swing,.83,.13,.82,gold);beam(-1.37,.97,swing+.37,.79,.71,.1,blue);
 // The second bay holds a level roll-on platform with side rails.
 beam(.68,.14,swing,1.32,.10,1.55,blue);
 b(gold,.68,.09,swing-.99,1.32,.05,.46,false,-.22);
 for(const dx of [-.62,.62]){
  for(const z of [-.61,.61])beam(.68+dx,1.38,swing+z,.05,2.47,.05,iron);
  beam(.68+dx,.86,swing,.07,.08,1.43,teal);
 }
 beam(.68,.86,swing+.67,1.28,.08,.08,teal);
 // Outdoor classroom, garden beds and low double-sided activity boards.
 for(const z of [8.1,11,13.9]){
  beam(-2.2,.35,z,2.8,.16,.51,cedar);
  for(const x of [-3.2,-1.2])beam(x,.17,z,.22,.34,.35,iron);
 }
 for(const z of [7.1,11.2,15.3]){
  beam(2.03,.32,z,1.5,.58,2.6,cedar);beam(2.03,.62,z,1.33,.05,2.4,'#553f30');
 }
 for(const z of [-4.8,4.3]){
  for(const x of [-3.8,-2.3])post(x,z,1.32,teal);
  beam(-3.05,.85,z,1.45,.73,.13,gold);
  for(let i=0;i<3;i++)beam(-3.52+i*.45,.88,z+.1,.21,.22,.09,i%2?blue:teal);
 }
 // Low rockers and outdoor activity panels overlook the level play strip.
 for(const x of [-2.8,.8]){
  beam(x,.16,-7,.62,.18,.72,'#526769');
  post(x,-7,.51,teal,.10);
  beam(x,.56,-7,.62,.18,1.15,blue);beam(x,.78,-7.44,.31,.44,.30,gold);
 }
}
