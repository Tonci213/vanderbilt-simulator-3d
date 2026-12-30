// The simulation runs a teaching week all year. Shifts are half-hour training
// units, not wage rates. Reserve time for required story assignments so the
// optional job board can never strand a student in the required storyline.
const weekKey=date=>{
 const day=new Date(date+'T12:00:00Z');
 day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
 return day.toISOString().slice(0,10)
};
export function workWeek(g,date){
 const week=weekKey(date);
 const count=g.workWeek?.week===week?g.workWeek.count:0;
 const reserved=(g.profile?[3]:[2,6,11]).filter(i=>i>=g.step).length;
 return {week,count,reserved,full:!!g.arrival?.track&&count+reserved>=38};
}
export function finishWork(g,date){
 const {week,count}=workWeek(g,date);g.workWeek={week,count:count+1}
}
