export function alphaBounds(data,w,h){
 if(data.length!==w*h*4)throw Error('Invalid pixel buffer');
 let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
export function gifLoop(bytes){
 // NETSCAPE2.0 and ANIMEXTS1.0 application extension with three-byte loop payload.
 let i=13;if(bytes.length<13)return -1;if(bytes[10]&128)i+=3*(2**((bytes[10]&7)+1));
 const skip=()=>{while(i<bytes.length){const n=bytes[i++];if(!n)return;i+=n}};
 while(i<bytes.length){const b=bytes[i++];if(b===0x3b)break;
  if(b===0x21){const label=bytes[i++];if(label===255){const n=bytes[i++],name=String.fromCharCode(...bytes.slice(i,i+n));i+=n;if(['NETSCAPE2.0','ANIMEXTS1.0'].includes(name)&&bytes[i]===3&&bytes[i+1]===1&&i+3<bytes.length)return bytes[i+2]+256*bytes[i+3];skip()}else skip()}
  else if(b===0x2c){if(i+9>bytes.length)break;const packed=bytes[i+8];i+=9;if(packed&128)i+=3*(2**((packed&7)+1));i++;skip()}else break;
 }return -1;
}
export function selectFrames(frames,s){
 const start=Math.max(0,Math.floor(s.frameStart||1)-1),end=Math.min(frames.length,Math.floor(s.frameEnd||frames.length));
 if(s.gifRange!=='time')return frames.map((f,index)=>({...f,index})).slice(start,end);
 const from=Math.max(0,Number(s.timeStart)||0)*1000,to=Number(s.timeEnd)>0?Number(s.timeEnd)*1000:Infinity;
 if(to<=from)throw Error('End time must be after start time');
 let t=0;return frames.flatMap((f,index)=>{const a=t;t+=f.delay;const overlap=Math.min(t,to)-Math.max(a,from);return overlap>0?[{...f,index,delay:overlap}]:[]});
}
export function outputNumber(i,count,reverse){return reverse?count-i:i+1}
