// The play area on the 21st Avenue side of One Magnolia Circle, in the
// bridge's metric frame. Equipment placement is an interpretation of the
// public aerial and Vanderbilt's published Finan Family Playground inventory.
// https://news.vanderbilt.edu/2009/06/11/susan-gray-school-cuts-ribbon-on-new-fully-accessible-playground/
import {bridgeXY,angle} from './peabodyFrame.js';
export const gardenFixtures=[
 [14.2,81,.18,44,1.32],[25.8,81,.18,44,1.32],[20,70,3.1,3.5,3.3],
 [19.7,82,4.1,2.3,2.65],...[-1,0,1].map(i=>[22.03,93.2+i*4.1,1.5,2.6,.7])
].map(([u,v,w,d,h])=>[...bridgeXY(u,v),w,d,-angle,h]);
export function finanGarden(frame){
 const {b,label}=frame(20,82,0,true);
 const teal='#357c81',cedar='#9a6947',iron='#424f52',gold='#eab15b',blue='#86bdcf';
 const post=(x,z,h,c,r=.085)=>b(c,x,h/2,z,2*r,h,2*r,true);
 const beam=(x,y,z,w,h,d,c)=>b(c,x,y,z,w,h,d);
 // Two adjoining rubber play surfaces with a continuous, level approach.
 beam(0,.045,-11,11,.09,24,'#8fc5cf');
 beam(0,.05,10,11,.1,18,'#bd8560');
 beam(4.95,.065,0,1.55,.08,43,'#d7c5a7');
 for(const sign of [-1,1]){
  for(let i=0;i<=10;i++)post(sign*5.8,-23+i*4.4,1.32,cedar);
  for(let i=0;i<61;i++)beam(sign*5.8,.7,-22.8+i*.72,.09,1.05,.09,cedar);
  for(const y of [.28,1.12])beam(sign*5.8,y,-1,.09,.095,44,cedar);
 }
 // Covered fort, ramp with handrails, slide and a textured learning panel.
 for(const x of [-1.38,1.38])for(const z of [-13.6,-10.5])post(x,z,3.27,teal);
 beam(0,.95,-12,3, .21,3.45,cedar);
 for(const i of [-1,1]){
  b(teal,0,3.13,-12+i*1.05,3.8,.18,2.29,false,i*.30);
  beam(i*1.38,1.58,-12,.09,.82,2.8,gold);
 }
 b(cedar,0,.54,-16.9,1.62,.14,6.55,false,-.14);
 for(const x of [-.85,.85])b(teal,x,1.36,-16.9,.085,.09,6.55,false,-.14);
 b(blue,.52,.59,-8.55,.94,.15,3.85,false,.26);
 for(const x of [-2.3,-.45,1.8])for(const side of [-1,1])
  b(teal,x,1.32,side*.54,.12,2.85,.13,false,-side*.39);
 beam(-.25,2.64,0,4.35,.14,.18,teal);
 for(const x of [-1.67,-1.07])beam(x,1.59,0,.045,1.96,.045,iron);
 beam(-1.37,.60,0,.83,.13,.82,gold);beam(-1.37,.97,.37,.79,.71,.1,blue);
 // The second bay holds a level roll-on platform with side rails.
 beam(.68,.14,0,1.32,.10,1.55,blue);
 b(gold,.68,.09,-.99,1.32,.05,.46,false,-.22);
 for(const dx of [-.62,.62]){
  for(const z of [-.61,.61])beam(.68+dx,1.38,z,.05,2.47,.05,iron);
  beam(.68+dx,.86,0,.07,.08,1.43,teal);
 }
 beam(.68,.86,.67,1.28,.08,.08,teal);
 // Outdoor classroom, garden beds and low double-sided activity boards.
 for(const z of [8.1,11,13.9]){
  beam(-2.2,.35,z,2.8,.16,.51,cedar);
  for(const x of [-3.2,-1.2])beam(x,.17,z,.22,.34,.35,iron);
 }
 for(const z of [7.1,11.2,15.3]){
  beam(2.03,.32,z,1.5,.58,2.6,cedar);beam(2.03,.62,z,1.33,.05,2.4,'#553f30');
  for(let i=0;i<4;i++)beam(2.03+(i%2-.5)*.5,.71,z+(i-1.5)*.47,.32,.19,.34,'#668a47');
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
 for(const x of [-1.22,1.22])post(x,20.7,1.35,cedar);
 beam(0,1.18,20.71,3.23,.62,.15,teal);
 label('Finan Family Playground',0,1.18,20.80,3.07,.43,'light');
}
