import {parseGIF,decompressFrame} from 'gifuct-js';
import {createGifWriter} from './gif-writer.mjs';
import {canvas,ctx,encode,release,region} from './raster.mjs';
import {grid,checkPixels} from './geometry.mjs';
import {imageHeader} from './image-header.mjs';
import {gifLoop,selectFrames} from './advanced.mjs';
import {validateGifFrames} from './gif-preflight.mjs';
export async function gifFrames(file){
  if(file.size>15*1024*1024)throw Error('GIF exceeds 15 MiB');
  const raw=await file.arrayBuffer(),bytes=new Uint8Array(raw),size=imageHeader(bytes,'image/gif');checkPixels(size.width,size.height,typeof matchMedia!=='undefined'&&matchMedia('(max-width: 700px)').matches);const loop=gifLoop(bytes),parsed=parseGIF(raw),w=parsed.lsd.width,h=parsed.lsd.height;
  if(w!==size.width||h!==size.height)throw Error('Inconsistent GIF dimensions');
  const frames=validateGifFrames(parsed,{mobile:typeof matchMedia!=='undefined'&&matchMedia('(max-width: 700px)').matches}),c=canvas(w,h),g=ctx(c),result=[];
  const background=parsed.gct?.[parsed.lsd.backgroundColorIndex];
  // A frame's transparent index belongs to that frame's palette, not the global palette.
  // Use transparent clearing for transparent frames; restore the logical background for opaque ones.
  function resetBackground(x,y,width,height,transparent){g.clearRect(x,y,width,height);if(background&&!transparent){g.fillStyle='rgb('+background.join(',')+')';g.fillRect(x,y,width,height)}}
  resetBackground(0,0,w,h,frames[0].gce?.extras?.transparentColorGiven===true);
  let previous=null,restore=null;
  try{for(const rawFrame of frames){
    const f=decompressFrame(rawFrame,parsed.gct,true),transparent=f.transparentIndex!==undefined&&f.transparentIndex!==null;
    if(previous?.disposalType===2)resetBackground(previous.dims.left,previous.dims.top,previous.dims.width,previous.dims.height,previous.transparent);
    if(previous?.disposalType===3&&restore)g.putImageData(restore,0,0);
    restore=f.disposalType===3?g.getImageData(0,0,w,h):null;
    const patch=canvas(f.dims.width,f.dims.height);try{ctx(patch).putImageData(new ImageData(f.patch,f.dims.width,f.dims.height),0,0);g.drawImage(patch,f.dims.left,f.dims.top)}finally{release(patch)}
    const frame=canvas(w,h);try{ctx(frame).drawImage(c,0,0);result.push({canvas:frame,delay:f.delay??100,loop})}catch(e){release(frame);throw e}
    previous={disposalType:f.disposalType,dims:f.dims,transparent};
  }return result}catch(e){result.forEach(f=>release(f.canvas));throw e}finally{release(c)}
}
export async function gifExport(frames,s,check=()=>{},worker=null,onProgress=()=>{}){
  const selected=selectFrames(frames,s);let bytes=0;const add=(items,item)=>{bytes+=item.blob.size;if(bytes>64*1024*1024)throw Error('GIF output exceeds 64 MiB');items.push(item)};const repeat=s.gifLoopMode==='custom'?s.gifRepeat:frames[0]?.loop??-1;
  if(!selected.length)throw Error('Select a valid frame range');
  const items=[];
  if(s.gifMode==='frames'){
    for(const [i,f] of selected.entries()){check();const blob=await encode(f.canvas);check();add(items,{name:'frame_'+String(f.index+1).padStart(3,'0')+'.png',blob});onProgress(i+1,selected.length)}
    return items;
  }
  const tiles=grid(selected[0].canvas.width,selected[0].canvas.height,s.rows,s.cols);
  if(tiles.length>25)throw Error('Limit animated output to 25 tiles');
  let completed=0;const total=tiles.length*selected.length;
  for(const [index,t] of tiles.entries()){
    check();const useWorker=!!worker?.active,writer=useWorker?null:createGifWriter();if(useWorker)await worker.gifStart();
    for(const f of selected){check();const delay=Math.max(10,Math.round(f.delay/(s.gifSpeed||100)*100/10)*10);
      if(useWorker)await worker.gifFrame(f.canvas,t,delay,repeat);
      else{const c=region(f.canvas,t);try{writer.add(ctx(c).getImageData(0,0,c.width,c.height).data,c.width,c.height,delay,repeat)}finally{release(c)}await new Promise(r=>setTimeout(r,0))}
      check();onProgress(++completed,total);
    }
    const blob=useWorker?await worker.gifFinish():writer.finish();check();add(items,{name:'animation_'+String(index+1).padStart(2,'0')+'.gif',blob});
  }
  return items;
}
