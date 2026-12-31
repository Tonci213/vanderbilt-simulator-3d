// The simulated junction alternates priority between the avenue and Edgehill.
export function signalClock(time,side=false){
 const phase=((time+(side?20:0))%40+40)%40;
 return {walk:phase>=20,seconds:20-Math.floor(phase%20),vehicle:phase>=20||phase<1||phase>=19?'red':phase<16?'green':'yellow'}
}
// The two marked arms of West End Avenue beside the Old Gym gate.
export const westEndCrossings=[
 [[-64.1,-485.3],[-51,-464.9]], [[-36.3,-473.8],[-49.5,-494.1]]
].map(([[x,z],[a,b]])=>{const length=Math.hypot(a-x,b-z);return {x,z,ux:(a-x)/length,uz:(b-z)/length,length}});
export const westEndHeads=westEndCrossings.map((q,i)=>({
 x:q.x+q.ux*(-1.6),z:q.z+q.uz*(-1.6),
 a:i?2.12:2.12-Math.PI,side:false,west:true
}));
export const crossingPoles=[
 ...westEndCrossings.flatMap(q=>[-1,q.length+1].map(d=>({x:q.x+d*q.ux,z:q.z+d*q.uz,side:true,west:true}))),
 {x:366.5,z:30.1,side:false},{x:388.2,z:32.4,side:false},
 {x:389.1,z:39.8,side:true},{x:387.4,z:55.5,side:true}
];
const hand=['0010100','0111110','0111110','0111110','1111110','0111110','0011100'];
const person=['0001100','0001100','0011000','0111100','1001010','0010100','0100010'];
const numbers=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001010010','111101111101111','111101111001111'];
export function signalPixels(walk,seconds,put){
 const rows=walk?person:hand;
 for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(rows[j][i]==='1')put(i,j);
 const digits=String(seconds).padStart(2,'0');
 for(let k=0;k<2;k++)for(let j=0;j<15;j++)if(numbers[Number(digits[k])][j]==='1')put(8+k*4+j%3,1+Math.floor(j/3))
}
export function headPoint(p,u,y,v){
 // Both faces can be read from opposite curbs.
 return p.side?[p.x+u,y,p.z+v]:[p.x+v,y,p.z+u]
}
