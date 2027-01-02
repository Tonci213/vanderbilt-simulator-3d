// Indicator direction follows the tangent ahead on the same lane. Sample only
// nearby cars, at 4 Hz. The existing light batch handles the blink on both ends.
export function upcomingTurn(car){
 const route=car.route;
 if(!route||!Number.isFinite(car.d))return 0;
 const lead=Math.min(19,Math.max(8,car.speed*1.8));
 const end=route.regional?car.d+lead:Math.min(route.total,car.d+lead);
 const a=route.point(end),b=route.point(route.regional?end+2:Math.min(route.total,end+2));
 const x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z);
 const bend=(car.vx*z-car.vz*x)/(length||1);
 return Math.abs(bend)>.38?Math.sign(bend):0;
}
// Indexed bodies for pedestrian movement substeps. Querying a curb or
// a sidewalk should not scan hundreds of cars in distant neighbourhoods.
export function movingIndex(cars){
 const buckets=new Map(),key=(x,z)=>x*10000+z,size=20;
 function reset(){
  buckets.clear();
  for(const c of cars){
   const k=key(Math.floor(c.x/size),Math.floor(c.z/size));
   let list=buckets.get(k);if(!list)buckets.set(k,list=[]);list.push(c)
  }
 }
 function hits(x,z,margin,test){
  for(let i=Math.floor((x-margin)/size);i<=Math.floor((x+margin)/size);i++)
  for(let j=Math.floor((z-margin)/size);j<=Math.floor((z+margin)/size);j++){
   const row=buckets.get(key(i,j));if(row&&row.some(test))return true;
  }
  return false;
 }
 reset();return {reset,hits}
}
export function followingBuffer(speed,leaderSpeed,wet){
 const relative=Math.max(0,speed-leaderSpeed);
 return 1.5+Math.min(7.5,speed*(wet?.46:.31)+relative*.35)
}
