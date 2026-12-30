// Compact 3-by-5 woven letters. Stitches run horizontally in each row so
// they can follow the arch at chest height, on either a mesh or a canvas.
const glyphs={
 V:[5,5,5,5,2],A:[2,5,7,5,5],N:[5,7,7,5,5],D:[6,5,5,5,6],
 E:[7,4,6,4,7],R:[6,5,6,6,5],B:[6,5,6,5,6],I:[7,2,2,2,7],
 L:[4,4,4,4,7],T:[7,2,2,2,2],2:[7,1,7,4,7],3:[7,1,7,1,7]
};
export function campusPrint(text,arch=0){
 const stitches=[];
 for(let i=0;i<text.length;i++){
  const offset=arch*(2*i/Math.max(1,text.length-1)-1)**2;
  glyphs[text[i]].forEach((bits,row)=>{
   let first=-1;
   for(let col=0;col<=3;col++){
    if(col<3&&(bits&(4>>col))){
     if(first<0)first=col;
    }else if(first>=0){
     stitches.push([4*i+first-2*text.length+.5,row+offset,col-first,1.02]);
     first=-1;
    }
   }
  });
 }
 return stitches;
}
