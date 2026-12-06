import {parseGIF,decompressFrame} from 'gifuct-js';
import {GIFEncoder,quantize,applyPalette} from 'gifenc';
import {canvas,ctx,encode,release,region} from './raster.mjs';
import {grid,checkPixels} from './geometry.mjs';
import {imageHeader} from './image-header.mjs';
import {gifLoop,selectFrames} from './advanced.mjs';
// Validate raw image descriptors before LZW decoding, then decode one patch at a time.
export function validateGifFrames(parsed){const w=parsed.lsd.width,h=parsed.lsd.height,frames=parsed.frames.filter(x=>x.image);if(!frames.length||frames.length>400||w*h*frames.length*4>32*1024*1024)throw Error('GIF exceeds decoded frame budget');for(const f of frames){const {left,top,width,height}=f.image.descriptor;if(![left,top,width,height].every(Number.isInteger)||left<0||top<0||width<1||height<1||left+width>w||top+height>h)throw Error('GIF frame exceeds logical canvas');if(![...((f.image.descriptor.lct?.exists?f.image.lct:parsed.gct)||[])].length)throw Error('GIF frame lacks a color table')}return frames}
export async function gifFrames(file){
  if(file.size>15*1024*1024)throw Error('GIF exceeds 15 MiB');
  const raw=await file.arrayBuffer(),bytes=new Uint8Array(raw),size=imageHeader(bytes,'image/gif');checkPixels(size.width,size.height,typeof matchMedia!=='undefined'&&matchMedia('(max-width: 700px)').matches);const loop=gifLoop(bytes),parsed=parseGIF(raw),w=parsed.lsd.width,h=parsed.lsd.height;
  if(w!==size.width||h!==size.height)throw Error('Inconsistent GIF dimensions');
  const frames=validateGifFrames(parsed),c=canvas(w,h),g=ctx(c),result=[];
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
      const hasAlpha=rgba.some((v,i)=>i%4===3&&v<128);const palette=quantize(rgba,hasAlpha?255:256,{format:'rgba4444',oneBitAlpha:true});if(hasAlpha&&!palette.some(p=>p[3]===0))palette.push([0,0,0,0]);const indices=applyPalette(rgba,palette,'rgba4444');const transparentIndex=palette.findIndex(p=>p[3]===0);if(transparentIndex>=0)for(let i=0;i<indices.length;i++)if(rgba[i*4+3]<128)indices[i]=transparentIndex;
      enc.writeFrame(indices,c.width,c.height,{palette,delay:Math.max(10,Math.round(f.delay/(s.gifSpeed||100)*100/10)*10),repeat,transparent:transparentIndex>=0,transparentIndex:Math.max(0,transparentIndex),dispose:2});}finally{release(c)}await new Promise(r=>setTimeout(r,0))}
    enc.finish();add(items,{name:'animation_'+String(index+1).padStart(2,'0')+'.gif',blob:new Blob([enc.bytes()],{type:'image/gif'})});
  }
  return items;
}
