import {campusLines} from './campusVoice.js';
import {clipFor} from './speaker.js';
import {missionOpening} from './studentDialogue.js';
import {opening} from './exchanges.js';

function setting(m,stage){
 const title=m?.title?.[0]||'';
 if(m?.conversationKey==='visa')return 'visa';
 if(m?.kind==='dormTour')return 'dorm';
 if(m?.kind==='housing')return 'dormChoice';
 if(m?.kind==='tidy')return 'tidy';
 if(m?.kind==='register')return 'class';
 if(m?.conversationKey==='program'||stage==='visit')return 'tour';
 if(/campus account/i.test(title))return 'account';
 if(m?.graduateDomain==='finance'||m?.graduateDomain==='career')return 'work';
 if(m?.graduateDomain==='wellbeing'||m?.graduateDomain==='community')return 'default';
 if(m?.kind==='shift'||/shift|work-study/i.test(title))return 'work';
 if(m?.kind==='lunch'||/meal|lunch/i.test(title))return 'food';
 if(m?.graduateDomain==='research'||m?.kind==='academicReview'||m?.kind==='yearGoal'||/project|draft|research|proposal|dissertation|capstone|thesis|poster|defense|qualifying|seminar|manuscript|fieldwork|portfolio/i.test(title))return 'project';
 return 'default'
}

const proposals={
 'Meet current students':'meetAsk','Try the quiet desks':'quietAsk',
 'Hank Ingram House':'hankAsk','Shared apartment':'shareAsk',
 'Look at the desk':'deskAsk','Start with my desk':'tidyAsk','Choose a morning section':'enrollAsk',
 'Set up my VUnetID':'accountAsk','Compare the passport details':'passportAsk',
 'Review my sample I-94':'checkinAsk','Test my card':'cardAsk','Map required courses':'advisorAsk',
 'Ask the instructor a question':'instructorAsk','Pack lunch and meet Ari':'lunchAsk',
 'Plan a pilot study':'pilotAsk'
};

// A handwritten exchange stays together. If the actual cast lacks a take,
// use a complete recorded exchange for that activity, in the selected language.
export function chatScene({phase,mission,activity,custom,stage,lang,avatar,friend,injured,route,canRoute,variant=0,visitNumber=0}){
 const row=(me,key)=>[me,campusLines[key][lang]];
 const pair=(a,b,first=false)=>[row(first,a),row(!first,b)];
 const covered=rows=>rows.length>=2&&rows.some(r=>r[0])&&rows.some(r=>!r[0])&&rows.every(([me,text,recording])=>clipFor({lang,gender:me?avatar:friend,text,recording}));
 if(activity?.id==='night-arrival'){
  const line=['The offices are closed. I’ve marked your arrival. Would you like to rest until the morning desk opens at eight?','Kantor sudah tutup. Kedatanganmu sudah kucatat. Mau istirahat sampai meja layanan buka pukul delapan?','Las oficinas están cerradas. Ya registré tu llegada. ¿Quieres descansar hasta que abra la oficina a las ocho?'];
  return {intro:[row(false,'here'),[false,line[lang]]],answers:[pair('yesPlan','yesTogether',true),pair('later','bye',true)],indices:[0,1]};
 }
 if(phase!=null){
  const context=setting(mission||activity,stage);
  const played=mission&&mission.kind!=='housing'?missionOpening(mission,lang):[];
  const scripted=custom?.intro?.map((line,i)=>[i%2===1,line[lang]])||[];
  const original=mission?[]:opening(phase,lang);
  const first=['account','tidy','work','food','project','class','visa'].includes(context);
  // Use different existing recorded exchanges for the kind of academic
  // activity, while keeping the same recorded cast per character.
  const study=mission&&(mission.graduateDomain==='research'||['yearGoal','academicReview','final','test','practice'].includes(mission.kind));
  const academic=study&&stage==='undergrad'?(phase===2?pair('overwhelmed','studyAsk',true):phase===6?pair('free','here',true):pair('project1','project2',true)):
   study&&stage==='master'?(phase===2?pair('project1','project2',true):phase===6?pair('default1','default2',true):pair('studyYes','studyAnswer',true)):
   study&&stage==='phd'?(phase===2?pair('project1','project2',true):phase===6?pair('overwhelmed','studyAsk',true):pair('default1','default2',true)):null;
  const intro=[academic,played,scripted,original].filter(Boolean).find(covered)||pair(context+'1',context+'2',first);
  const contextual=study?(stage==='phd'?(phase===2?'pilotAsk':phase===6?'quietAsk':'compare'):stage==='master'?(phase===2?'pilotAsk':'compare'):stage==='undergrad'?(phase===2?'advisorAsk':'instructorAsk'):null):null;
  const proposal=proposals[mission?.choices?.[0]?.[0]?.[0]]||contextual;
  const answers=proposal?[pair('yesPlan','yesTogether',true),pair('noPlan','noTogether',true)]:[pair('first','yesTogether',true),pair('second','noTogether',true)];
  return {intro:[...intro,row(false,proposal||'compare')],answers,indices:[0,1]}
 }
 const key=injured&&canRoute?'clinic':route&&canRoute&&(variant+visitNumber)%3===0?'route':(variant+visitNumber)%2?'study':'break';
 const q=key==='clinic'?'clinicAsk':key==='route'?'routeAsk':key+'Ask';
 const yes=key==='clinic'||key==='route'?['routeYes','routeAnswer']:[key+'Yes',key+'Answer'];
 return {intro:key==='clinic'?[row(false,q)]:[row(true,key==='study'?'overwhelmed':'free'),row(false,q)],answers:[pair(...yes,true),pair('later','bye',true)],indices:[key==='study'?0:key==='break'?2:-1,null],clinic:key==='clinic'}
}
