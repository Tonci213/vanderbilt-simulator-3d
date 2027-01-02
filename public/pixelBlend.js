// Straight-alpha RGBA bytes over an existing pixel (little-endian ImageData).
// The open doorway can be transparent even when the scene behind it is opaque.
export function overPixel(source,destination){
 const a=source>>>24;
 if(!a)return destination;
 if(a===255||!(destination>>>24))return source;
 const b=(destination>>>24)*(1-a/255),sum=a+b;
 const mix=shift=>Math.round(((source>>>shift&255)*a+(destination>>>shift&255)*b)/sum);
 return (Math.round(sum)<<24|mix(16)<<16|mix(8)<<8|mix(0))>>>0;
}
