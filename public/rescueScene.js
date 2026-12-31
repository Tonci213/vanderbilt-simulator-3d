import {skinColors,hairColors,outfitColors} from './looks.js';
import {helperFor,helperLook} from './rescueCast.js';

function person(look){
 const skin=skinColors[look?.skin]||'#ac785a',hair=hairColors[look?.hairColor]||'#48302a',coat=outfitColors[look?.outfit]||'#547386';
 const hairShape=look?.gender==='female'?(look?.age==='senior'?'M-7 -38Q-10 -45 -5 -47Q-7 -52 -2 -51Q2 -52 3 -47Q10 -45 7 -37L4 -38Q4 -42 1 -43Q-2 -40 -7 -38':'M-8 -33V-40Q-8 -48 0 -48Q8 -48 8 -40V-32L5 -36L5 -41Q1 -40 -1 -44Q-3 -40 -6 -39L-6 -33Z'):'M-7 -39Q-9 -48 0 -48Q8 -48 7 -41Q2 -41 -1 -44Q-4 -40 -7 -39';
 return '<g class="rescueFigure"><ellipse cy="1" rx="12" ry="3" fill="#263743" opacity=".25"/><path d="M-4 -17 -5 0 M4 -17 6 0" stroke="#273d50" stroke-width="5" stroke-linecap="round"/><path d="M-5 -28 -10 -16 M5 -28 10 -16" fill="none" stroke="'+skin+'" stroke-width="4" stroke-linecap="round"/><path d="M-6 -31Q0 -35 6 -31L7 -15H-7Z" fill="'+coat+'"/><circle cy="-40" r="7" fill="'+skin+'"/><path d="'+hairShape+'" fill="'+hair+'"/>'+(look?.glasses?'<path d="M-6 -40h5v3h-5zm7 0h5v3H1z" stroke="#243037" fill="none"/>':'')+'</g>'
}
function building(label){
 return '<path d="M8 77V22H107V77" fill="#ab7970"/><path d="M5 21h106v4H5" fill="#78584e"/><rect x="15" y="29" width="84" height="12" rx="2" fill="#25434d"/><text x="57" y="37.5" fill="white" text-anchor="middle" font-size="6.2" font-weight="bold">'+label+'</text><path d="M22 48h18v14H22zm55 0h18v14H77z" fill="#bfdfe0"/><path d="M47 77V48h24v29" fill="#304f5d"/><path d="M59 48v29" stroke="#a6c4cc"/>'
}
const vehicle='<g class="rescueVehicle"><ellipse cx="45" cy="0" rx="41" ry="4" fill="#24323b" opacity=".24"/><path d="M2 -5V-39q0-3 4-3h49v6h15l16 19v12z" fill="#f8f0da" stroke="#546979" stroke-width="1.3"/><path d="M58 -32h11l10 13H58z" fill="#496978"/><path d="M4 -15h80" stroke="#d89043" stroke-width="4"/><path d="M28 -35v15m-7.5-7.5h15" stroke="#397c87" stroke-width="4"/><path class="rescueDoor" d="M5 -37h12v30H5z" fill="#c9d6cc" stroke="#748c91"/><path d="M27 -44h8m4 0h8" stroke="#ef996b" stroke-width="3"/><g fill="#2e3541" stroke="#c1c4b9" stroke-width="2"><circle cx="18" cy="-5" r="6"/><circle cx="69" cy="-5" r="6"/></g></g>';

export function rescueScene(stage,event,avatar){
 const helper=helperLook(helperFor(event)),patient=person(avatar),medic=person(helperLook({role:helper.gender==='female'?'father':'mother',skin:2}));
 const clinic=['reception','exam','review','medicine','insurance','insured','estimate','bye'].includes(stage);
 let content;
 if(clinic){
  const desk=['insurance','insured','estimate','reception'].includes(stage);
  content='<rect width="320" height="110" fill="#c8dbd4"/><path d="M0 74h320v36H0" fill="#afaba1"/><rect x="18" y="12" width="106" height="43" fill="#748e91"/><path d="M22 16h98v35H22z" fill="#d8ebee"/><path d="M71 14v40" stroke="#728c8e" stroke-width="4"/><rect x="169" y="14" width="129" height="17" rx="3" fill="#34585c"/><text x="233" y="25" text-anchor="middle" font-size="8" fill="white">ZERFOSS · STUDENT HEALTH</text><g transform="translate(226 86)">'+medic+'</g><g class="clinicPatient" transform="translate(99 89)">'+patient+'</g>'+
   (desk?'<path d="M151 66h119v27H151" fill="#ac8365"/><path d="M146 63h130v5H146" fill="#e0c7a4"/><path d="M197 60h17v2h-17" stroke="white" stroke-width="2"/>':'<path d="M48 88v9m84-9v9" stroke="#526568" stroke-width="3"/><path d="M43 86h94v6H43" fill="#658c89"/><path d="M152 78h29v15h-29z" fill="#dae0d7"/>')+
   (stage==='medicine'?'<g class="carePacket"><rect x="156" y="55" width="12" height="17" fill="#e9b46f"/><rect x="155" y="52" width="14" height="5" fill="white"/></g>':'')
 }else{
  const inbound=stage==='approach',loading=stage==='board',road=stage==='ride';
  const place=event?.destination==='ed'?'VANDERBILT · ED':'ZERFOSS';
  content='<rect width="320" height="110" fill="#cee1e3"/><path d="M0 69V52h16V35h22v34h24V44h14v25h28V48h22v21h48V30h18v39h25V42h29v27h26V34h16v35h32v20H0" fill="#a3b8b9"/><path d="M0 71h320v39H0" fill="#67777d"/><path d="M0 73h320" stroke="#e0d4bc" stroke-width="7"/><path d="M0 98h320" stroke="#e8d5a6" stroke-width="1.5" stroke-dasharray="16 14"/>'+
   (road?'<g transform="translate(204 0)">'+building(place)+'</g>':building('ZERFOSS'))+
   '<g class="'+(inbound?'ambulanceIn':road?'ambulanceOut':'ambulanceAt')+'">'+vehicle+'</g>'+
   (road?'':'<g transform="translate(149 83)">'+person(helper)+'</g><g class="'+(loading?'patientLift':'curbPatient')+'">'+patient+'</g><g class="'+(loading?'medicLift':'medicCurb')+'">'+medic+'</g>')
 }
 return '<svg class="rescueFilm film-'+stage+'" viewBox="0 0 320 110" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
}
