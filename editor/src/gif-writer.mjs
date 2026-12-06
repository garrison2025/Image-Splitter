import {GIFEncoder,quantize,applyPalette} from 'gifenc';
// Shared writer for the local worker and the compatibility fallback.
export function createGifWriter(){
 const enc=GIFEncoder();let done=false;
 return {add(rgba,w,h,delay,repeat){if(done)throw Error('GIF encoder finished');if(rgba.length!==w*h*4)throw Error('Invalid GIF pixel buffer');
   const hasAlpha=rgba.some((v,i)=>i%4===3&&v<128);const palette=quantize(rgba,hasAlpha?255:256,{format:'rgba4444',oneBitAlpha:true});
   if(hasAlpha&&!palette.some(p=>p[3]===0))palette.push([0,0,0,0]);const indices=applyPalette(rgba,palette,'rgba4444');const transparentIndex=palette.findIndex(p=>p[3]===0);if(transparentIndex>=0)for(let i=0;i<indices.length;i++)if(rgba[i*4+3]<128)indices[i]=transparentIndex;
   enc.writeFrame(indices,w,h,{palette,delay,repeat,transparent:transparentIndex>=0,transparentIndex:Math.max(0,transparentIndex),dispose:2});
 },finish(){if(done)throw Error('GIF encoder finished');done=true;enc.finish();return new Blob([enc.bytes()],{type:'image/gif'})}};
}
