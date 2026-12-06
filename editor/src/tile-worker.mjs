import {checkPixels} from './geometry.mjs';
import {editColorPixels,perspectivePixels} from './raster.mjs';
let gifWriter=null;
self.onmessage=async({data:m})=>{let bitmap=m.bitmap;try{
 const {tile,format,quality,background,mobile}=m;
 if(m.operation==='poster'){checkPixels(bitmap.width,bitmap.height,mobile);const {posterPDF}=await import('./export.mjs');const blob=await posterPDF(bitmap,m.plan,m.marks,(done,total)=>self.postMessage({id:m.id,progress:[done,total]}));self.postMessage({id:m.id,blob});return}
 if(m.operation==='gif-start'){const {createGifWriter}=await import('./gif-writer.mjs');gifWriter=createGifWriter();self.postMessage({id:m.id});return}
 if(m.operation==='gif-frame'){if(!gifWriter)throw Error('GIF encoder not started');const w=bitmap.width,h=bitmap.height;checkPixels(w,h,mobile);const c=new OffscreenCanvas(w,h);try{const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bitmap,0,0);bitmap.close();bitmap=null;gifWriter.add(g.getImageData(0,0,w,h).data,w,h,m.delay,m.repeat);self.postMessage({id:m.id})}finally{c.width=c.height=1}return}
 if(m.operation==='gif-finish'){if(!gifWriter)throw Error('GIF encoder not started');const blob=gifWriter.finish();gifWriter=null;self.postMessage({id:m.id,blob});return}
 if(m.operation==='edit'){const sw=bitmap.width,sh=bitmap.height;checkPixels(sw,sh,mobile);const input=new OffscreenCanvas(sw,sh),g=input.getContext('2d',{willReadFrequently:true});let output=input;try{g.drawImage(bitmap,0,0);bitmap.close();bitmap=null;const src=g.getImageData(0,0,sw,sh);if(m.mode==='perspective-crop'){const w=m.s.outW,h=m.s.outH;checkPixels(w,h,mobile);output=new OffscreenCanvas(w,h);const out=output.getContext('2d'),dst=out.createImageData(w,h);perspectivePixels(src.data,sw,sh,dst.data,w,h,m.quad);out.putImageData(dst,0,0)}else{editColorPixels(src.data,m.s,m.mode);g.putImageData(src,0,0)}const result=output.transferToImageBitmap();try{self.postMessage({id:m.id,bitmap:result},[result])}catch(e){result.close();throw e}return}finally{input.width=input.height=1;if(output!==input)output.width=output.height=1}}
 const w=tile.ow||tile.w,h=tile.oh||tile.h;checkPixels(w,h,mobile);
 const c=new OffscreenCanvas(w,h),g=c.getContext('2d');
 if(format==='jpeg'){g.fillStyle=background;g.fillRect(0,0,w,h)}
 if(tile.poly){g.beginPath();tile.poly.forEach(([x,y],i)=>i?g.lineTo(x-tile.x,y-tile.y):g.moveTo(x-tile.x,y-tile.y));g.closePath();g.clip()}
 g.drawImage(bitmap,tile.x,tile.y,tile.w,tile.h,0,0,tile.w,tile.h);
 const blob=await c.convertToBlob({type:'image/'+format,quality});if(blob.type!=='image/'+format)throw Error('Requested encoding unavailable');
 self.postMessage({id:m.id,blob,w,h});c.width=1;c.height=1;
 }catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}finally{bitmap?.close()}
};
