// Use the actual visible game surface, not the layout's stale pre-rotation
// width. iOS reports several intermediate sizes during a rotation.
export function visibleViewport(win=globalThis){
 const doc=win.document?.documentElement,v=win.visualViewport;
 const width=doc?.clientWidth||win.innerWidth||1,height=win.innerHeight||doc?.clientHeight||1;
 const unzoomed=v&&Math.abs((v.scale||1)-1)<.025;
 return {width:Math.max(1,Math.floor(unzoomed?Math.min(width,v.width||width):width)),
  height:Math.max(1,Math.floor(unzoomed?Math.min(height,v.height||height):height))};
}
export function gameViewport(canvas,win=globalThis){
 const v=visibleViewport(win),rect=canvas?.getBoundingClientRect?.();
 return {width:Math.max(1,Math.round(rect?.width>1?Math.min(v.width,rect.width):v.width)),
  height:Math.max(1,Math.round(rect?.height>1?Math.min(v.height,rect.height):v.height))};
}
export function applyViewport(win=globalThis){
 const {width,height}=visibleViewport(win),style=win.document.documentElement.style;
 style.setProperty('--screen-w',width+'px');style.setProperty('--screen-h',height+'px');
 win.document.documentElement.dataset.orientation=width>height?'landscape':'portrait';
 return {width,height};
}
