// Simulation load depends on the player's neighbourhood, not on the total
// number of streets in the metropolitan survey. Transition between shift hours.
const hours=[[0,18],[4,13],[6,20],[8,46],[11,51],[13,56],[15,49],[17,54],[20,40],[22,26],[24,18]];
export function scheduledCrowd(hour,near){
 const h=((hour%24)+24)%24;
 const i=hours.findIndex(([end])=>end>h),[a,n]=hours[i-1],[b,m]=hours[i];
 return (n+(m-n)*(h-a)/(b-a))*(near?1:.78);
}
export const extraNames=['Dara','Evan','Priya','Omar','Val','Jess','Tariq','Lucía','Micah','Leena','Morgan','Diego','Rae','Malik','Sana','Caleb','Andrea','Drew','Camila','Jules','Mei','Sam','Luca','Ellis','Tess','Hana','Robin','Tomas'];
const roles=['student','student','faculty','commuter','student','campus staff'];
export function campusRole(slot){return roles[slot%roles.length]}
