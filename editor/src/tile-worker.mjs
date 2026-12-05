import {checkPixels} from './geometry.mjs';
self.onmessage=async({data:m})=>{let bitmap=m.bitmap;try{
 const {tile,format,quality,background,mobile}=m;
 const w=tile.ow||tile.w,h=tile.oh||tile.h;checkPixels(w,h,mobile);
 const c=new OffscreenCanvas(w,h),g=c.getContext('2d');
 if(format==='jpeg'){g.fillStyle=background;g.fillRect(0,0,w,h)}
 if(tile.poly){g.beginPath();tile.poly.forEach(([x,y],i)=>i?g.lineTo(x-tile.x,y-tile.y):g.moveTo(x-tile.x,y-tile.y));g.closePath();g.clip()}
 g.drawImage(bitmap,tile.x,tile.y,tile.w,tile.h,0,0,tile.w,tile.h);
 const blob=await c.convertToBlob({type:'image/'+format,quality});if(blob.type!=='image/'+format)throw Error('Requested encoding unavailable');
 self.postMessage({id:m.id,blob,w,h});c.width=1;c.height=1;
 }catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}finally{bitmap?.close()}
};
