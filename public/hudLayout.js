// The destination marker is bottom-centred. Try positions next to each live HUD panel.
export function fitMarker(x,y,width,height,W,H,blocks){
 const margin=8;
 if(width+margin*2>W||height+margin*2>H)return null;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const rect=(u,v)=>({left:u-width/2,right:u+width/2,top:v-height,bottom:v});
 const clear=(a,b)=>a.right+margin<=b.left||a.left>=b.right+margin||a.top>=b.bottom+margin||a.bottom+margin<=b.top;
 const initial=[clamp(x,width/2+margin,W-width/2-margin),clamp(y,height+margin,H-margin)];
 if(blocks.every(r=>clear(rect(...initial),r)))return initial;
 const xx=[x],yy=[y];
 for(const r of blocks){xx.push(r.left-width/2-margin,r.right+width/2+margin);yy.push(r.top-margin,r.bottom+height+margin)}
 let best=null,score=Infinity;
 for(const a of xx)for(const b of yy){
  const u=clamp(a,width/2+margin,W-width/2-margin),v=clamp(b,height+margin,H-margin),s=(u-x)**2+(v-y)**2;
  if(s>=score||!blocks.every(r=>clear(rect(u,v),r)))continue;
  score=s;best=[u,v]
 }
 return best
}
export function markerLayout(){
 let bounds=[],last=-Infinity,previous='';
 return (node,x,y)=>{
  const now=performance.now(),size=innerWidth+'x'+innerHeight;
  if(now-last>150||previous!==size){
   last=now;previous=size;bounds=[];
   const utilities=document.querySelector('.utilities');
   if(utilities){const r=utilities.getBoundingClientRect();if(r.width&&r.height)bounds.push(r)}
   for(const id of ['lifeHud','modes','mobileTravel','minimap','turn','skyHud','priorities','loc','lifeVitals','indoorCue','roomTools','savedNotice','spokenLine','careField','rideMonitor','freeTour','insight']){
    const el=document.getElementById(id);if(!el||el.hidden)continue;
    const r=el.getBoundingClientRect();if(r.width&&r.height)bounds.push(r)
   }
  }
  // Controls share one top-right row. Its children have their own responsive widths.
  const result=fitMarker(x,y,node.offsetWidth,node.offsetHeight,innerWidth,innerHeight,bounds);
  node.style.visibility=result?'':'hidden';
  if(result){node.style.left=result[0]+'px';node.style.top=result[1]+'px'}
 }
}

export function positionNotice(node){
 const r=node.getBoundingClientRect();
 let top=12;
 for(const sel of ['#skyHud','#loc','#lifeVitals','.utilities','#lifeHud']){
  const item=document.querySelector(sel);
  if(!item||item.hidden)continue;
  const b=item.getBoundingClientRect();
  if(b.height&&b.width&&b.left<r.right+6&&r.left<b.right+6)top=Math.max(top,b.bottom+8);
 }
 node.style.setProperty('--notice-top',Math.ceil(top)+'px');
}
