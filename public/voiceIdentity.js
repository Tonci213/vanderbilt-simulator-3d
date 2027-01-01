// One stable identity per character, independent of the line or visit.
// The tiny pitch/rate separation is only to distinguish two recorded
// speakers of the same gender; never select a random device voice.
export function characterVoice(id,gender){
 const key=String(id??gender??'student');
 let hash=2166136261;
 for(const char of key)hash=Math.imul(hash^char.charCodeAt(0),16777619);
 const variation=((hash>>>0)%7-3)*.012;
 return {id:key,gender,rate:1.04+variation};
}
// Trim the fixed slots' extra leading and trailing silence using a windowed
// envelope. Keep a natural breathing margin; do not clip a quiet syllable.
export function speechWindow(samples,sampleRate,start,duration){
 const first=Math.max(0,Math.floor(start*sampleRate)),end=Math.min(samples.length,Math.ceil((start+duration)*sampleRate));
 const hop=Math.max(1,Math.floor(sampleRate*.015));let lo=-1,hi=-1,peak=0;
 const values=[];
 for(let p=first;p<end;p+=hop){
  let square=0,n=0;for(let i=p;i<Math.min(p+hop,end);i+=3){square+=samples[i]*samples[i];n++}
  const rms=Math.sqrt(square/Math.max(1,n));values.push(rms);peak=Math.max(peak,rms);
 }
 const threshold=Math.max(.0025,peak*.038);
 for(let i=0;i<values.length;i++)if(values[i]>threshold){if(lo===-1)lo=i;hi=i}
 if(lo<0)return {offset:start,duration};
 const begin=Math.max(first,first+lo*hop-Math.round(sampleRate*.055));
 const finish=Math.min(end,first+(hi+1)*hop+Math.round(sampleRate*.095));
 return {offset:begin/sampleRate,duration:(finish-begin)/sampleRate};
}
