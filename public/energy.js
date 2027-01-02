// Simulation points only. Counters are part of the story save, never wall time.
const clamp = n => Math.max(0,Math.min(100,n));
const streak = g => Number.isSafeInteger(g.workStreak) ? Math.max(0,Math.min(3,g.workStreak)) : 0;
const hungry = g => g.meal<32;
const stressed = g => g.comfort<44;

export function drainTime(g,dt,moving,cold=false) {
  if(!g?.profile || !Number.isFinite(dt) || dt<=0 || globalThis.document?.hidden) return;
  let seconds = Number.isFinite(g.activeSeconds) ? Math.max(0,Math.min(60,g.activeSeconds)) : 0;
  let walking = Number.isFinite(g.movingSeconds) ? Math.max(0,Math.min(seconds,g.movingSeconds)) : 0;
  // Track the share of each active minute spent moving, independent of FPS.
  // The game clock caps dt below one second. Never replay hours of absence.
  let exposure=Number.isFinite(g.coldSeconds)?g.coldSeconds:0;
  let remaining = Math.min(dt,60);
  while(remaining>0) {
    const part = Math.min(60-seconds,remaining);
    if(cold)exposure+=part;
    if(exposure>=60){g.values[0]=clamp(g.values[0]-1);exposure-=60}
    seconds+=part;
    if(moving) walking+=part;
    remaining-=part;
    if(seconds<60-1e-8) break;
    g.meal=clamp((g.meal??100)-3-Math.round(walking/30));
    g.values[0]=clamp(g.values[0]-(hungry(g)?2:0)-(stressed(g)?2:0));
    seconds=walking=0;
  }
  g.coldSeconds=exposure;
  g.activeSeconds=seconds;
  g.movingSeconds=walking;
}

// Quote once before accepting the shift. The caller charges exactly this
// amount only when the shift has succeeded and pay is posted.
export function workCost(g) {
  return g.profile ? 10+3*streak(g)+(hungry(g)?4:0)+(stressed(g)?3:0) : 10;
}
export function afterWork(g) {
  if(!g.profile) return;
  g.meal=clamp((g.meal??100)-14);
  g.comfort=clamp((g.comfort??66)-6);
  g.workStreak=Math.min(3,streak(g)+1);
}
export function recover(g) {
  if(g.profile) g.workStreak=0;
}
