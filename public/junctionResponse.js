import {bridgeXY} from './peabodyFrame.js';
import {track} from './rescueRoute.js';

// Edgehill westbound makes a left turn into the southbound lane of 21st.
// Carry the lane centre through the bend and ease to the right curb.
export function junctionPickupTrack(){
 const points=[[38,-18.6],[23,-18.6],[12,-18.6]];
 for(let i=1;i<=18;i++){
  const t=i/18,q=1-t;
  points.push([q*q*12+2*q*t*(-4.8)+t*t*(-4.8),q*q*(-18.6)+2*q*t*(-18.6)+t*t*(-4)])
 }
 points.push([-4.8,5],[-4.9,12],[-5.4,17],[-6.1,23],[-6.1,29]);
 return track(points.map(([u,v])=>bridgeXY(u,v)))
}
