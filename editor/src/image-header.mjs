import {bmpHeader} from './bmp.mjs';
export function imageHeader(b,type){
 const fail=()=>{throw Error('Unsupported, damaged or oversized image header')};
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength),tag=(i,n)=>String.fromCharCode(...b.slice(i,i+n));
 const result=(width,height)=>{if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0)fail();return{width,height}};
 if(['image/bmp','image/x-ms-bmp'].includes(type)){const p=bmpHeader(b);return result(p.width,p.height)}
 if(type==='image/png'){if(b.length<24||tag(1,3)!=='PNG'||b[0]!==137||tag(12,4)!=='IHDR')fail();return result(v.getUint32(16),v.getUint32(20))}
 if(type==='image/gif'){if(b.length<10||!['GIF87a','GIF89a'].includes(tag(0,6)))fail();return result(v.getUint16(6,true),v.getUint16(8,true))}
 if(type==='image/jpeg'){
  if(b.length<4||b[0]!==255||b[1]!==216)fail();
  let i=2;while(i+3<b.length){if(b[i++]!==255)fail();while(i<b.length&&b[i]===255)i++;const m=b[i++];if(m===217||m===218)break;if(m===1||(m>=208&&m<=215))continue;if(i+2>b.length)fail();const len=v.getUint16(i);if(len<2||i+len>b.length)fail();
   if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(m)){if(len<7)fail();return result(v.getUint16(i+5),v.getUint16(i+3))}i+=len;
  }fail();
 }
 if(type==='image/webp'){
  if(b.length<30||tag(0,4)!=='RIFF'||tag(8,4)!=='WEBP')fail();const kind=tag(12,4);
  if(kind==='VP8X'){if(b[20]&2)throw Error('Animated WebP is not supported');return result(1+b[24]+(b[25]<<8)+(b[26]<<16),1+b[27]+(b[28]<<8)+(b[29]<<16))}
  if(kind==='VP8L'){if(b[20]!==47)fail();const bits=v.getUint32(21,true);return result(1+(bits&16383),1+((bits>>>14)&16383))}
  if(kind==='VP8 '){if(tag(23,3)!=='\x9d\x01\x2a')fail();return result(v.getUint16(26,true)&16383,v.getUint16(28,true)&16383)}
 }fail();
}
