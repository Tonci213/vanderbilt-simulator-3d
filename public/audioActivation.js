// Reuse the same HTML audio element after the first input. Web Audio and
// HTML media have separate autoplay permissions on some browsers.
const unlocked=new WeakSet(),priming=new WeakSet();
// A few milliseconds of silent PCM, available before the network responds.
const silence='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAgD4AAIA+AAABAAgAZGF0YQgAAACAgICAgICAgA==';
export function primeMedia(player){
 if(!player||unlocked.has(player)||priming.has(player)||globalThis.navigator?.userActivation?.isActive===false)return;
 priming.add(player);
 player.muted=false;player.src=silence;
 function finish(ok){
  priming.delete(player);
  if(ok)unlocked.add(player);
  if(player.src===silence)player.pause()
 }
 try{Promise.resolve(player.play()).then(()=>finish(true),()=>finish(false))}catch{finish(false)}
}
export function playbackSession(on){
 try{
  const session=globalThis.navigator?.audioSession;
  if(session&&session.type!==(on?'playback':'auto'))session.type=on?'playback':'auto'
 }catch{/* Browsers without a writable session still use the normal audio output. */}
}
