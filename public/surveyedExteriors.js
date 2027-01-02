// Street View, March 2026. These elements are on the photographed elevation.
// Anchors intersect the camera ray with the corresponding Campus Viewer ring.
export const exteriorVisits=[
 ['bellview-steps','Bellview · exterior stair','53A','qvlEH9ZyLQvQM9fM2AZxsA',190],
 ['stambaugh-courtyard','Stambaugh House · courtyard steps','281','C--uQPKmIqUtvm0-ZKJGcg',270],
 ['hank-courtyard','Hank Ingram House · courtyard entrance','280','C--uQPKmIqUtvm0-ZKJGcg',11],
 ['east-sunroom','East House · glazed porch','143','dmsqwcTS9r5nzbwiRbZrhg',325]
];
// The upper service landings stop at closed doors.
export const exteriorPieces=[
 ['rec-end',-349.4,554.1],['rec-bays',-329.3,528],['phi-portico',-290.2,-136.4],
 ['bell-side',-114.05,-371.85],['bell-front',-121.05,-373.25],
 ['porch',534.15,476.8,.994,.109,1],['door',647.74,455.52,.991,.132,1],
 ['door',570.5,430.04,.119,-.993,1]
];
export function facadePieces(row,box){
 const [type,x,z,dx,dz,side]=row;
 const frame=(u,y,v)=>[x+dx*u-dz*v*side,y,z+dz*u+dx*v*side];
 const part=(u,y,v,w,h,d,color)=>box(frame(u-w/2,y,v),frame(u+w/2,y,v),h,d,color);
 if(type==='porch'){
  const w=8.22,cream='#e5ddc9',glass='#758887';
  part(0,.49,.12,w,.98,.30,'#985c4c');
  part(0,.99,.18,w+.15,.12,.42,cream);
  part(0,2.1,.18,w,2.12,.19,glass);
  for(let i=0;i<=9;i++)part(-w/2+i*w/9,2.09,.30,i%3===0?.115:.054,2.16,.11,cream);
  part(0,2.69,.302,w,.067,.11,cream);part(0,3.28,.24,w+.28,.24,.48,cream);
  part(0,3.46,.31,w+.39,.125,.65,'#837d6d');
 }else{
  const stone='#c4bcae';
  part(0,1.24,.13,1.89,2.48,.27,'#595e58');
  for(const u of [-.49,.49]){
   part(u,1.18,.294,.90,2.29,.09,'#e4dfce');
   part(u,1.48,.35,.69,1.36,.037,'#657373');
   part(u,1.47,.382,.036,1.40,.022,stone);
   for(const h of [1.20,1.73])part(u,h,.381,.70,.034,.022,stone);
   part(u-Math.sign(u)*.31,1.03,.406,.036,.27,.043,'#625e52')
  }
  for(const u of [-1.07,1.07]){
   part(u,1.39,.18,.29,2.78,.39,stone);
   part(u*1.35,2.03,.24,.14,.29,.21,'#444945');
   part(u*1.35,2.06,.36,.11,.195,.045,'#f0e1b7')
  }
  part(0,2.68,.20,2.42,.30,.43,stone);part(0,2.88,.22,2.57,.10,.50,'#d4cbbc')
 }
}

// FIS step runs at the historic West Side houses. The March 2026 views show
// open iron stairs on posts. Keep their original survey edges and landing.
export const steelFlights=new Set([26035,27143,25183,25948]);
