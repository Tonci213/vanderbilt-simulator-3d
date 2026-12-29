// Every target is a public Vanderbilt share link from the tour catalogue.
// The external player controls playback. Its contents are never inspected.
import {stops} from './tourRoute.js';
const official=new Set(stops.map(p=>p.link).filter(link=>{
 const url=new URL(link);
 return url.origin==='https://www.youvisit.com'&&!url.username&&!url.password&&
  /^\/tour\/vanderbilt(?:\/80275)?$/.test(url.pathname)
}));

function sideWindow(win){
 const screen=win.screen||{};
 const x=screen.availLeft||0,y=screen.availTop||0;
 const w=screen.availWidth||win.outerWidth||1280,h=screen.availHeight||win.outerHeight||800;
 const width=Math.min(w,Math.max(375,Math.min(495,Math.round(w*.30))));
 const height=Math.min(h,Math.max(450,Math.min(890,h-100)));
 // Leave the game's captions on the right visible. Prefer unoccupied space
 // to the left of the originating browser when that space is available.
 const left=Math.max(x,Math.min(x+w-width,(win.screenX??x)-width-8));
 const top=y+Math.max(0,Math.round((h-height)/2)-28);
 return 'popup=yes,resizable=yes,scrollbars=yes,width='+width+',height='+height+',left='+left+',top='+top
}

export function createGuideWindow(){
 let popup=null,current='',state='closed';
 function status(){
  if(popup){
   try{
    if(popup.closed){popup=null;current='';state='closed'}
   }catch{state='manual'}
  }
  return state
 }
 function stop(){
  const owned=popup;
  popup=null;current='';state='closed';
  if(owned)try{owned.close()}catch{}
 }
 function launch(url){
  if(!official.has(url)){state='manual';return false}
  // A fresh context avoids ever targeting someone else's named window.
  // The browser requires an opener relationship for later cross-origin
  // navigation. Allow only the fixed share links above, even on retry.
  try{
   popup=window.open(url,'_blank',sideWindow(window))
  }catch{popup=null}
  state=popup?'open':'blocked';
  current=popup?url:'';
  return status()==='open'
 }
 function update(url){
  // No window creation or focus changes on an automatic route step.
  if(status()!=='open')return false;
  if(!official.has(url))return false;
  if(current===url)return true;
  try{
   popup.location=url;current=url;
   return true
  }catch{
   state='manual';
   return false
  }
 }
 function start(url){
  if(status()==='open')return update(url);
  if(popup)return false;
  return launch(url)
 }
 function reopen(url){
  if(!official.has(url))return false;
  if(update(url)){
   try{popup.focus()}catch{}
   return true
  }
  stop();
  return launch(url)
 }
 // Reserve the side window on the original click. A local holding page
 // replaces the old player as soon as the vehicle leaves the stop.
 let transit='';
 function reserve(lang=0){
  stop();
  transit=new URL('tour-transit.html?lang='+([0,1,2].includes(lang)?lang:0),globalThis.document?.baseURI||'https://localhost/').href;
  try{popup=window.open(transit,'_blank',sideWindow(window))}catch{popup=null}
  state=popup?'open':'blocked';current=popup?transit:'';
  return status()==='open'
 }
 function depart(){
  if(status()!=='open'||!transit||current===transit)return;
  try{popup.location=transit;current=transit}catch{stop()}
 }
 return {start,reserve,depart,update,reopen,stop,get status(){return status()}}
}
