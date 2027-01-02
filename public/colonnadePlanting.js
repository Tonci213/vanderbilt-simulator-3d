import {bridgeXY} from './peabodyFrame.js';
import {deckLevel} from './magnoliaBank.js';

// Two staggered rows sit inside the raised bed on the lawn side of the rail.
export const galleryShrubs=Array.from({length:28},(_,i)=>{
  const row=i%2,slot=Math.floor(i/2);
  const [x,z]=bridgeXY(-95.2+slot*1.94+.57*row,-77.62+row*1.87+.16*Math.sin(i*2.17));
  return {x,z,h:.66+.16*Math.cos(i*3.1),baseY:deckLevel-.06,seed:((i+1)*.61803398)%1};
});
