import {checkPixels} from './geometry.mjs';
import {pointsFromQuad} from './selection.mjs';
import {region,encode,release,canvas,ctx,editColor,perspective} from './raster.mjs';
export function createTileEncoder(mobile){
 let worker=null,pending=null,closed=false,seq=0;
 if(typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap!=='undefined'){
  try{worker=new Worker(new URL('./tile-worker.mjs',import.meta.url),{type:'module'});worker.onmessage=({data})=>{if(pending?.id!==data.id){data.bitmap?.close();return}if(data.progress){try{pending.progress?.(...data.progress)}catch(error){const p=pending;pending=null;worker?.terminate();worker=null;p.reject(error)}return}const p=pending;pending=null;data.error?p.reject(Error(data.error)):p.resolve(data)};worker.onerror=()=>{const p=pending;pending=null;worker?.terminate();worker=null;p?.reject(Error('Image worker stopped; retry export'))}}catch{worker=null}
 }
 function request(data,bitmap=null,progress=null){return new Promise((resolve,reject)=>{if(closed||!worker||pending){bitmap?.close();reject(Error('Image worker unavailable'));return}const id=++seq;pending={id,resolve,reject,progress};try{worker.postMessage({id,bitmap,mobile,...data},bitmap?[bitmap]:[])}catch(e){pending=null;bitmap?.close();reject(e)}})}
 return {get active(){return !!worker},async poster(source,plan,marks,progress){checkPixels(source.width,source.height,mobile);if(closed||!worker)throw Error('Cancelled or image worker stopped');const bitmap=await createImageBitmap(source);return (await request({operation:'poster',plan,marks},bitmap,progress)).blob},async gifStart(){await request({operation:'gif-start'})},async gifFrame(source,t,delay,repeat){if(closed||!worker)throw Error('Cancelled or image worker stopped');checkPixels(t.w,t.h,mobile);const bitmap=await createImageBitmap(source,t.x,t.y,t.w,t.h);await request({operation:'gif-frame',delay,repeat},bitmap)},async gifFinish(){return (await request({operation:'gif-finish'})).blob},async edit(source,s,mode){if(closed)throw Error('Cancelled');checkPixels(source.width,source.height,mobile);const perspectiveMode=mode==='perspective-crop',quad=perspectiveMode?pointsFromQuad(s.quad,source.width,source.height):null;if(perspectiveMode)checkPixels(s.outW,s.outH,mobile);if(!worker)return perspectiveMode?perspective(source,quad,s.outW,s.outH):editColor(source,s,mode).canvas;const bitmap=await createImageBitmap(source);if(closed||!worker){bitmap.close();throw Error('Cancelled or image worker stopped')}const result=await request({operation:'edit',s,mode,quad},bitmap);try{if(closed)throw Error('Cancelled');const c=canvas(result.bitmap.width,result.bitmap.height);try{ctx(c).drawImage(result.bitmap,0,0);return c}catch(e){release(c);throw e}}finally{result.bitmap.close()}},async encode(source,tile,format,quality,background){
  if(closed)throw Error('Cancelled');const w=tile.ow||tile.w,h=tile.oh||tile.h;checkPixels(w,h,mobile);
  if(!worker){const c=region(source,tile);try{return {blob:await encode(c,format,quality,background),w,h}}finally{release(c)}}
  // Transfer one cropped bitmap at a time, not a copy of the entire source.
  const bitmap=await createImageBitmap(source,tile.x,tile.y,tile.w,tile.h);
  if(closed||!worker){bitmap.close();throw Error('Cancelled or image worker stopped')}
  const local={...tile,x:0,y:0,poly:tile.poly?.map(([x,y])=>[x-tile.x,y-tile.y])};
  return request({tile:local,format,quality,background},bitmap);
 },close(){closed=true;worker?.terminate();worker=null;const p=pending;pending=null;p?.reject(Error('Cancelled'))}};
}
