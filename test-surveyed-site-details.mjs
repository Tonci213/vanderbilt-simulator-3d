import assert from 'node:assert/strict';
import {test} from 'node:test';
import survey from './public/campusSiteSurvey.json' with {type:'json'};
import {siteFloor,siteObstacles} from './public/siteGround.js';
import {steelFlights,exteriorVisits} from './public/surveyedExteriors.js';
import {directoryPlaces,imagery} from './public/campusExteriors.js';
import {bellviewGallery} from './public/bellview.js';
import {floorOf} from './public/bridge.js';
import {buildings} from './public/campusData.js';
import {measuredWings} from './public/surveyRoofs.js';

test('West Side open stair treads support a walking player at each successive height',()=>{
 for(const id of steelFlights){
  const run=survey.stairs.find(([source,,edges])=>source===id&&edges.length>10);
  assert(run,'missing metal stair '+id);
  const edges=run[2];
  for(let i=1;i<edges.length;i++){
   const quad=[...edges[i-1],...edges[i]],avg=axis=>quad.reduce((sum,p)=>sum+p[axis],0)/4/survey.scale;
   const x=avg(0),z=avg(1),h=i*3.18/(edges.length-1);
   assert(Math.abs(siteFloor(x,z)-h)<.015);
   assert(Math.abs(floorOf({x,z,mode:'walk'})-h)<.015);
  }
 }
});
test('upper Bellview gallery is supported independently of the passage underneath',()=>{
 const [a,b]=bellviewGallery,quad=[...a,...b];
 const x=quad.reduce((n,p)=>n+p[0],0)/4,z=quad.reduce((n,p)=>n+p[1],0)/4;
 assert.equal(floorOf({x,z,mode:'walk',siteElevation:3.18}),3.18);
 assert.equal(floorOf({x,z,mode:'walk',siteElevation:0}),0);
});
test('specific exterior stops preserve the photographed heading and two-storey roof',()=>{
 assert(siteObstacles.length>100);
 for(const [id,,num,pano,heading] of exteriorVisits){
  const place=directoryPlaces.find(p=>p.id===id),url=new URL(imagery(place).street);
  assert.equal(place.num,num);assert.equal(url.searchParams.get('pano'),pano);
  assert.equal(Number(url.searchParams.get('heading')),heading);
 }
 const house=buildings.find(b=>b.num==='53B'&&b.rings[0].length===4);
 const [wing]=measuredWings(house);
 assert(wing.h>6&&wing.h<9);assert(wing.hip[0].some(p=>p[2]>2));
});

test('supplementary cameras remain accessible with their date left open',()=>{
 for(const [id,pano] of [['rec-fieldhouse','WLxbrOmKkneAebvonVRXYw'],['phi-portico','NktQBpX_rqAHQktT2twFGg']]){
  const stop=directoryPlaces.find(s=>s.id===id);
  const refs=imagery(stop);
  assert.equal(new URL(refs.archive).searchParams.get('pano'),pano);
  assert.equal(refs.street,undefined);
 }
});
