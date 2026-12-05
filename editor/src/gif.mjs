import {parseGIF,decompressFrames} from 'gifuct-js';
import {GIFEncoder,quantize,applyPalette} from 'gifenc';
import {canvas,ctx,encode,release,region} from './raster.mjs';
import {grid} from './geometry.mjs';
import {gifLoop,selectFrames} from './advanced.mjs';
export async function gifFrames(file){
  if(file.size>15*1024*1024)throw Error('GIF exceeds 15 MiB');
  const raw=await file.arrayBuffer(),loop=gifLoop(new Uint8Array(raw)),parsed=parseGIF(raw),w=parsed.lsd.width,h=parsed.lsd.height;
  const count=parsed.frames.filter(x=>x.image).length;
  if(w*h*count*4>48*1024*1024||!count)throw Error('GIF exceeds decoded frame budget');
  const frames=decompressFrames(parsed,true),c=canvas(w,h),g=ctx(c),result=[];
  let previous=null,restore=null;
  for(const f of frames){
    if(previous?.disposalType===2)g.clearRect(previous.dims.left,previous.dims.top,previous.dims.width,previous.dims.height);
    if(previous?.disposalType===3&&restore)g.putImageData(restore,0,0);
    restore=f.disposalType===3?g.getImageData(0,0,w,h):null;
    const patch=canvas(f.dims.width,f.dims.height);ctx(patch).putImageData(new ImageData(f.patch,f.dims.width,f.dims.height),0,0);g.drawImage(patch,f.dims.left,f.dims.top);release(patch);
    const frame=canvas(w,h);ctx(frame).drawImage(c,0,0);result.push({canvas:frame,delay:f.delay??100,loop});previous=f;
  }
  release(c);return result;
}
export async function gifExport(frames,s,check=()=>{}){
  const selected=selectFrames(frames,s);let bytes=0;const add=(items,item)=>{bytes+=item.blob.size;if(bytes>64*1024*1024)throw Error('GIF output exceeds 64 MiB');items.push(item)};const repeat=s.gifLoopMode==='custom'?s.gifRepeat:frames[0]?.loop??-1;
  if(!selected.length)throw Error('Select a valid frame range');
  const items=[];
  if(s.gifMode==='frames'){
    for(const f of selected){check();add(items,{name:'frame_'+String(f.index+1).padStart(3,'0')+'.png',blob:await encode(f.canvas)})}
    return items;
  }
  const tiles=grid(selected[0].canvas.width,selected[0].canvas.height,s.rows,s.cols);
  if(tiles.length>25)throw Error('Limit animated output to 25 tiles');
  for(const [index,t] of tiles.entries()){
    const enc=GIFEncoder();for(const f of selected){check();const c=region(f.canvas,t),rgba=ctx(c).getImageData(0,0,c.width,c.height).data;try{
      const palette=quantize(rgba,256,{format:'rgba4444',oneBitAlpha:true});const indices=applyPalette(rgba,palette,'rgba4444');const transparentIndex=palette.findIndex(p=>p[3]===0);
      enc.writeFrame(indices,c.width,c.height,{palette,delay:Math.max(10,Math.round(f.delay/(s.gifSpeed||100)*100/10)*10),repeat,transparent:transparentIndex>=0,transparentIndex:Math.max(0,transparentIndex),dispose:2});}finally{release(c)}await new Promise(r=>setTimeout(r,0))}
    enc.finish();add(items,{name:'animation_'+String(index+1).padStart(2,'0')+'.gif',blob:new Blob([enc.bytes()],{type:'image/gif'})});
  }
  return items;
}
