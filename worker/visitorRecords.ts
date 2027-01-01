// Game clients can write only to their own random browser identity. Aggregates
// and stored profiles are read through the authenticated Site database tools.
type Obj=Record<string,unknown>;
const object=(v:unknown):v is Obj=>!!v&&typeof v==='object'&&!Array.isArray(v);
const short=(v:unknown,max:number)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f\u007f]/u.test(v);
function profile(input:unknown){
 if(!object(input)||!short(input.nickname,80)||!short(input.major,160)||!object(input.appearance)||!object(input.study))return null;
 const look=input.appearance,appearance:Obj={},study:Obj={};
 for(const k of ['hair','skin','hairColor','outfit','eyes','frame','iris','smile','faceShape','beard','capColor','shoe','pack']){
  const n=look[k];if(typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<256)appearance[k]=n
 }
 if(look.gender==='female'||look.gender==='male')appearance.gender=look.gender;
 for(const k of ['glasses','bag','shades','hoops'])if(typeof look[k]==='boolean')appearance[k]=look[k];
 for(const group of ['wardrobe','gear']){
  const source=look[group];if(!object(source))continue;
  const result:Obj={};
  for(const season of ['spring','summer','fall','winter']){
   const choice=source[season];if(!object(choice))continue;
   const selected:Obj={};
   for(const k of group==='wardrobe'?['top','bottom','color','bottomColor']:['shoe','pack','bag']){
    const v=choice[k];
    if((k==='top'||k==='bottom')?typeof v==='string'&&/^[\w-]{1,32}$/.test(v):k==='bag'?typeof v==='boolean':typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<256)selected[k]=v
   }
   result[season]=selected
  }
  appearance[group]=result
 }
 for(const k of ['role','entryStatus','level','studyKey','program','school']){
  const value=input.study[k];if(short(value,240))study[k]=value
 }
 const year=input.study.year;if(typeof year==='number'&&Number.isInteger(year)&&year>=1&&year<=20)study.year=year;
 return {nickname:input.nickname as string,major:input.major as string,appearance,study}
}
export async function visitorRecord(req:Request,db:D1Database){
 const invalid=()=>Response.json({error:'invalid'},{status:400});
 let d:Obj;try{d=await req.json()}catch{return invalid()}
 if(!object(d)||typeof d.key!=='string'||!(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(d.key)))return invalid();
 if(d.op!=='visit'&&d.op!=='profile')return invalid();
 const p=d.op==='profile'?profile(d.profile):null;
 if(d.op==='profile'&&(!p||!Number.isSafeInteger(d.version)||Number(d.version)<1))return invalid();
 // Earlier releases did not provide analytics opt-in, and sent avatar
 // information. Accept old requests as no-ops so cached games keep playing.
 // Existing historical aggregate records are retained but no longer grow.
 return new Response(null,{status:204})
}
