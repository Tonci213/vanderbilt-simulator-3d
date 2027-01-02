import {bridgeXY,bridgeUV} from './peabodyFrame.js';
// FIS blocks 23C and 22 include upper floors over the public walks.
// These are the lower walls clipped to a 4.8 m arcade over paths 29837,
// 30087 and 28464. Retain the original survey rings above the openings.
// Clearance and floor heights are estimates, not architectural sections.
const ground={
  '23C':[[[[270.2,-27.1],[270.2,-27.6],[269.0,-27.7],[268.5,-22.7],[261.5,-23.4],[261.2,-20.4],[260.0,-20.5],[258.4,-7.4],[306.8,-1.8],[304.9,13.1],[347.624,18.101],[351.327,-13.13],[350.702,-14.565],[286.591,-22.166],[281.824,-22.731],[282.114,-25.177],[281.565,-25.296],[281.01,-27.46],[275.812,-28.076],[276.096,-30.472],[275.0,-30.6],[274.8,-28.9],[273.7,-29.0],[273.5,-26.8]]]],
  '22':[[[[315.3,-63.6],[314.4,-63.7],[312.7,-47.3],[318.6,-46.6],[315.973,-23.617],[328.696,-22.109],[330.8,-39.4],[334.8,-39.0],[335.5,-45.1],[331.5,-45.6],[333.5,-65.5],[315.7,-67.6]]]],
};
// Keep street-level walls below the open March 2026 colonnade.
const foundation=(u,v,x,z)=>[[[u,v],[x,v],[x,z],[u,z]].map(p=>bridgeXY(...p))];
const plinths=[[[[280.367,-29.971],[276.096,-30.472],[275.812,-28.076],[281.01,-27.46]]],foundation(-22.70,-63.35,-22.02,-36.25),[[[310.0,-26.5],[287.418,-29.145],[287.358,-28.642],[295.344,-26.906],[305.003,-25.114],[308.285,-24.529],[311.716,-24.122],[311.7,-24.4],[309.7,-24.6]]]];
export function terraceWings(b){
 // The FIS outline of the Nursing Annex is the basement beneath the lawn.
 if(b.num==='131')return [];
 const walls=ground[b.num];
 if(!walls)return [b];
 const soffit=b.num==='23C'?10.75:9.45;
 const lower=b.num==='23C'?plinths.map(rings=>({...b,rings,h:5.61,undercroft:true})):[];
 // Align the upper facade with the two walls flanking the open slot.
 const upper={...b,base:soffit,rings:b.rings?.map(ring=>ring.map(p=>{
  const [u,v]=bridgeUV(...p);
  if(b.num==='22'&&u>=-66.3&&u<=-53.1&&v>-73&&v<-72)return bridgeXY(u,-73.52);
  if(b.num==='23C'&&u>=-70&&u<=-32&&v>-71&&v<-70.5)return bridgeXY(u,-69.55);
  return p;
 }))};
 return [...lower,...walls.map(rings=>({...b,rings,h:soffit,undercroft:true})),upper];
}
