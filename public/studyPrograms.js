// Names, schools and degree links from Vanderbilt's Program Finder, December 30, 2026.
// The two school-listed programs outside the finder link directly to their departments.
import programs from './studyPrograms.json' with {type:'json'};

export const finderUrl='https://www.vanderbilt.edu/academics/program-finder/';
const levels={
 bachelors:["Bachelor’s","Sarjana","Grado"],
 masters:["Master’s","Magister","Maestría"],
 doctoral:["Doctoral","Doktoral","Doctorado"],
 nondegree:["Non-degree","Non-gelar","Sin titulación"]
};
const entries=programs.flatMap(program=>Object.entries(program.degrees).map(([level,url])=>{
 const key='vu-'+program.id+'-'+level;
 const name=program.name+(program.alias==='IDeaTE'&&!program.name.includes('Online')?' (IDeaTE, M.Ed.)':'');
 const labels=levels[level].map(label=>name+' · '+label);
 const keywords=[name,program.alias,...program.schools,...levels[level],program.online?'online':'',program.start].filter(Boolean).join(' ').toLowerCase();
 return {key,name,labels,level,url,keywords,program};
}));
export const programLabels=Object.fromEntries(entries.map(e=>[e.key,e.labels]));

const byKey=new Map(entries.map(e=>[e.key,e]));
export const studyProgram=key=>byKey.get(key);
const professionalDegrees={1045:'Au.D.',1009:'Ed.D.',1013:'Ed.D.',1068:'J.D.',1056:'D.M.P.',1057:'M.D.',1211:'D.Min.',1061:'D.N.P.',144:'Ed.D.'};
export function admissionFor(key){
 const e=studyProgram(key);
 if(!e||e.level==='nondegree')return null;
 const professional=e.level==='doctoral'&&professionalDegrees[e.program.id];
 const stage=professional?'gradMove':{bachelors:'move',masters:'gradMove',doctoral:'phdMove'}[e.level];
 return {stage,degree:professional||({move:'Undergrad',gradMove:"Master",phdMove:'PhD'})[stage],field:e,professional:!!professional}
}
function eligible(entry,role){
 if(role==='phd')return entry.level==='doctoral'&&!professionalDegrees[entry.program.id];
 if(role==='graduate')return entry.level==='masters';
 if(role==='undergrad')return entry.level==='bachelors';
 return true
}
export function fieldForRole(key,role,legacy){
 const entry=studyProgram(key);
 if(entry&&eligible(entry,role))return key;
 const name=entry?.program.name||legacy?.[key]?.[0];
 if(name){
  const match=entries.find(e=>eligible(e,role)&&e.program.name.toLowerCase()===name.toLowerCase());
  if(match)return match.key
 }
 return !entry&&legacy?.[key]&&(!role||role==='prospective')?key:'undecided'
}

export function bindStudyPicker(root,initial,legacy,tr,initialRole){
 const search=root.querySelector('#studySearch'),select=root.querySelector('#studySelection');
 const detail=root.querySelector('#studyDetail'),link=root.querySelector('#studySource');
 let role=initialRole;
 const carryProfessional=role==='graduate'&&admissionFor(initial)?.professional;
 let chosen=carryProfessional?initial:fieldForRole(initial,role,legacy);
 function render(){
  const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=entries.filter(e=>(eligible(e,role)||(carryProfessional&&e.key===chosen&&e.key===initial&&role==='graduate'))&&words.every(w=>e.keywords.includes(w)));
  select.replaceChildren();
  if(!words.length){
   select.add(new Option(tr(...legacy.undecided),'undecided'));
   if(chosen!=='undecided'&&!Object.hasOwn(programLabels,chosen)&&Object.hasOwn(legacy,chosen))
    select.add(new Option(tr(...legacy[chosen]),chosen));
  }
  for(const [level,labels] of Object.entries(levels)){
   const group=document.createElement('optgroup');group.label=tr(...labels);
   for(const e of matches)if(e.level===level)group.append(new Option(e.name+(e.program.start?' · '+e.program.start:''),e.key));
   if(group.children.length)select.append(group);
  }
  if(!Array.from(select.options).some(o=>o.value===chosen)){
   const msg=matches.length?tr('Choose a matching program','Pilih program yang cocok','Elige un programa'):tr('No programs found','Program tidak ditemukan','No hay resultados');
   const prompt=new Option(msg,'');prompt.disabled=true;select.prepend(prompt);select.value='';
  }else select.value=chosen;
  select.disabled=!select.options.length||(!!words.length&&!matches.length);
  const e=entries.find(row=>row.key===chosen);
  detail.textContent=e?[tr(...e.labels),e.program.schools.join(' / '),e.program.online?'Online':'',e.program.start].filter(Boolean).join(' · '):'';
  detail.hidden=!e;
  link.href=e?.url||finderUrl;
  link.textContent=e?tr('Official program page','Halaman resmi program','Página oficial del programa'):tr('Vanderbilt Program Finder','Direktori program Vanderbilt','Directorio de Vanderbilt');
 }
 search.oninput=render;
 search.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();select.focus()}};
 select.onchange=()=>{if(select.value){chosen=select.value;search.value='';render()}};
 render();
 return {value:()=>chosen,setRole(next){
  if(next===role)return;
  role=next;chosen=fieldForRole(chosen,role,legacy);search.value='';render()
 }};
}
