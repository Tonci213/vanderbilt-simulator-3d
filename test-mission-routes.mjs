import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {missionsFor} from './public/studentLevels.js';
import {degreeLevels} from './public/academicPath.js';
import {createLife} from './public/campusLife.js';
import {doorNear} from './public/doors.js';
import {canAdvance,gateStart} from './public/geography.js';
import {routeTo} from './public/walking.js';
import {canMeet} from './public/meeting.js';

const programs={
 undergrad:['Human and Organizational Development','English','Economics','Music'],
 master:['IDEATE','Economics','Computer Science','Business Administration'],
 phd:['Education Policy and Leadership','Computer Science'],
 edd:['K-12 Educational Leadership and Policy','Higher Education Leadership and Policy'],
 jd:['Law'],md:['Medicine']
};
const noop=()=>{};
globalThis.window={addEventListener:noop};
globalThis.document={querySelector:()=>({}),querySelectorAll:()=>[]};
const seen=new Set(),covers=new Set();
let profiles=0;
for(const level of degreeLevels)for(const program of programs[level]){
 const profile={level,program,status:'new',track:'local',visa:'local',funding:'self'};
 const stage=level==='undergrad'?'undergrad':level==='phd'?'phd':'master';
 const story=missionsFor({profile,stage,editionFrom:0});
 let origin=gateStart.spawn,previous='gate';
 for(const [step,a] of story.entries()){
  // Load the real mission. Old Gym and Alumni Lawn have outdoor targets.
  const s={x:origin[0],z:origin[1],mode:'walk',y:0,yaw:0};
  const game={profile,stage,missionEdition:'10x20',graduateMissionEdition:1,editionFrom:0,difficultyFrom:0,step,log:Array(step).fill(0),values:[80,50,50,25],arrival:{track:'local',steps:[],card:[]}};
  const life=createLife({clockNow:()=>Date.UTC(2027,0,2,18),s,get:(k,f)=>k==='campusLife1'?JSON.stringify(game):f,
   save:noop,show:noop,close:noop,start:async()=>true,tr:t=>t,lang:()=>0,
   fx:noop,refresh:noop,clearWay:noop,notice:noop,conversation:{}});
  await life.play();
  assert(existsSync(new URL('./public/'+a.cover,import.meta.url)),a.cover);
  covers.add(a.cover);
  const dest=(life.checkpoint()||life.partner()).spot;
  const site=a.place||a.p.id||a.p.feature;
  const label=previous+' → '+site;
  if(!seen.has(label)){
   const path=routeTo(s,dest);
   assert(path.length>=2,label+' is disconnected');
   for(const [x,z] of path.slice(1)){
    assert(canAdvance(s,x,z,.42),label+' blocked on '+[s.x,s.z,x,z]);
    Object.assign(s,{x,z});
   }
   assert.deepEqual([s.x,s.z],dest);
   if(step===0||step===story.length-1||site==='lawn'||site==='alumni'){
    assert.equal(life.targetRoom(),null);
    assert(canMeet(s,life.partner()),label);
    if(step===story.length-1)assert.equal(life.current().name,'Alumni Lawn');
   }else{
    assert.equal(life.targetRoom(),site,label);
    assert.equal(doorNear(s)?.id,site,label);
   }
   seen.add(label);
  }
  origin=dest;previous=site;
 }
 profiles++;
}
console.log(profiles,'programs,',seen.size,'distinct walking routes and',covers.size,'location covers verified.');
