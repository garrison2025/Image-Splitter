import {checkPixels} from './geometry.mjs';
import {region,encode,release} from './raster.mjs';
export function createTileEncoder(mobile){
 let worker=null,pending=null,closed=false,seq=0;
 if(typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap!=='undefined'){
  try{worker=new Worker(new URL('./tile-worker.mjs',import.meta.url),{type:'module'});worker.onmessage=({data})=>{if(pending?.id!==data.id)return;const p=pending;pending=null;data.error?p.reject(Error(data.error)):p.resolve(data)};worker.onerror=()=>{const p=pending;pending=null;worker?.terminate();worker=null;p?.reject(Error('Image worker stopped; retry export'))}}catch{worker=null}
 }
 return {get active(){return !!worker},async encode(source,tile,format,quality,background){
  if(closed)throw Error('Cancelled');const w=tile.ow||tile.w,h=tile.oh||tile.h;checkPixels(w,h,mobile);
  if(!worker){const c=region(source,tile);try{return {blob:await encode(c,format,quality,background),w,h}}finally{release(c)}}
  // Transfer one cropped bitmap at a time, not a copy of the entire source.
  const bitmap=await createImageBitmap(source,tile.x,tile.y,tile.w,tile.h);
  if(closed){bitmap.close();throw Error('Cancelled')}
  const local={...tile,x:0,y:0,poly:tile.poly?.map(([x,y])=>[x-tile.x,y-tile.y])};
  return new Promise((resolve,reject)=>{const id=++seq;pending={id,resolve,reject};try{worker.postMessage({id,bitmap,tile:local,format,quality,background,mobile},[bitmap])}catch(e){pending=null;bitmap.close();reject(e)}});
 },close(){closed=true;worker?.terminate();worker=null;const p=pending;pending=null;p?.reject(Error('Cancelled'))}};
}
