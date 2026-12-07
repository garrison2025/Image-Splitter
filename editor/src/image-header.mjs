import {bmpHeader} from './bmp.mjs';
const pngSignature=[137,80,78,71,13,10,26,10];
export function detectImageType(b){
 if(!(b instanceof Uint8Array))return null;
 const tag=(i,n)=>String.fromCharCode(...b.subarray(i,i+n));
 if(b.length>=8&&pngSignature.every((x,i)=>b[i]===x))return 'image/png';
 if(b.length>=6&&['GIF87a','GIF89a'].includes(tag(0,6)))return 'image/gif';
 if(b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255)return 'image/jpeg';
 if(b.length>=12&&tag(0,4)==='RIFF'&&tag(8,4)==='WEBP')return 'image/webp';
 if(b.length>=2&&b[0]===66&&b[1]===77)return 'image/bmp';
 return null;
}
export function resolveImageType(b,declared=''){
 const actual=detectImageType(b),type=declared==='image/x-ms-bmp'?'image/bmp':declared;
 if(!actual)throw Error('Choose PNG, JPEG, WebP, uncompressed BMP or GIF');
 if(type&&type!=='application/octet-stream'&&type!==actual)throw Error('Image content does not match the declared file type');
 return actual;
}
// APNG requires acTL before IDAT. Read bounded chunk headers, not compressed image data.
export async function assertStaticPng(file,head){
 const fail=()=>{throw Error('Unsupported, damaged or oversized PNG chunk structure')};
 let p=8;
 for(let count=0;count<4096;count++){
  if(p+12>file.size)fail();
  const b=p+8<=head.length?head.subarray(p,p+8):new Uint8Array(await file.slice(p,p+8).arrayBuffer());
  if(b.length!==8)fail();
  const n=new DataView(b.buffer,b.byteOffset,8).getUint32(0),kind=String.fromCharCode(...b.subarray(4,8));
  if(n>file.size-p-12)fail();
  if(count===0&&(kind!=='IHDR'||n!==13))fail();
  if(kind==='acTL')throw Error('Animated PNG (APNG) is not supported; export static frames first');
  if(kind==='IDAT')return;
  if(kind==='IEND')fail();
  p+=12+n;
 }
 fail();
}
export function imageHeader(b,type){
 const fail=()=>{throw Error('Unsupported, damaged or oversized image header')};
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength),tag=(i,n)=>String.fromCharCode(...b.slice(i,i+n));
 const result=(width,height)=>{if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0)fail();return{width,height}};
 if(['image/bmp','image/x-ms-bmp'].includes(type)){const p=bmpHeader(b);return result(p.width,p.height)}
 if(type==='image/png'){if(b.length<24||!pngSignature.every((x,i)=>b[i]===x)||tag(12,4)!=='IHDR')fail();return result(v.getUint32(16),v.getUint32(20))}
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
