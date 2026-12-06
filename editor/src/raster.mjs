import {bmpHeader,bmpPixels} from './bmp.mjs';
import {mergeSizes} from './editing-options.mjs';
import {clamp,checkPixels,homography} from './geometry.mjs';
import {imageHeader,resolveImageType,assertStaticPng} from './image-header.mjs';
export const canvas=(w,h)=>{checkPixels(w,h,typeof matchMedia!=='undefined'&&matchMedia('(max-width: 700px)').matches);const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;return c};
export const ctx=c=>c.getContext('2d',{willReadFrequently:true});
export function release(c){if(!c)return;if((typeof HTMLCanvasElement!=='undefined'&&c instanceof HTMLCanvasElement)||(typeof OffscreenCanvas!=='undefined'&&c instanceof OffscreenCanvas)){c.width=1;c.height=1}else c.close?.()}
export async function decode(file,mobile){
  if(!file||file.size>50*1024*1024)throw Error('File is missing or exceeds 50 MiB');
  const head=new Uint8Array(await file.slice(0,1024*1024).arrayBuffer()),type=resolveImageType(head,file.type);
  if(type==='image/gif')throw Error('GIF input requires GIF Splitter');
  const {width,height}=imageHeader(head,type);checkPixels(width,height,mobile);
  if(type==='image/png')await assertStaticPng(file,head);
  const source=file.type===type?file:file.slice(0,file.size,type);
  if(type==='image/bmp'){const bytes=new Uint8Array(await file.arrayBuffer()),p=bmpHeader(bytes);checkPixels(p.width,p.height,mobile);const pixels=bmpPixels(bytes,p),c=canvas(p.width,p.height);try{ctx(c).putImageData(new ImageData(pixels,p.width,p.height),0,0);return c}catch(e){release(c);throw e}}
  let b=null;if(typeof createImageBitmap==='function'){try{b=await createImageBitmap(source,{imageOrientation:'from-image'})}catch{/* use native image decoder fallback */}}
  if(b){try{checkPixels(b.width,b.height,mobile);return b}catch(e){b.close();throw e}}
  const url=URL.createObjectURL(source);try{const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Image could not be decoded'));image.src=url});checkPixels(image.naturalWidth,image.naturalHeight,mobile);const c=canvas(image.naturalWidth,image.naturalHeight);try{ctx(c).drawImage(image,0,0);return c}catch(e){release(c);throw e}}finally{URL.revokeObjectURL(url)}
}
export function region(img,t){
  const c=canvas(t.ow||t.w,t.oh||t.h),g=ctx(c);
  if(t.poly){g.beginPath();t.poly.forEach(([x,y],i)=>i?g.lineTo(x-t.x,y-t.y):g.moveTo(x-t.x,y-t.y));g.closePath();g.clip()}
  g.drawImage(img,t.x,t.y,t.w,t.h,0,0,t.w,t.h);return c;
}
export function fit(img,w,h,mode='fit',bg='transparent',fx=.5,fy=.5,padStyle='solid'){
  const c=canvas(w,h),g=ctx(c);if(bg!=='transparent'&&(mode!=='fit'||padStyle!=='transparent')){g.fillStyle=bg;g.fillRect(0,0,w,h)}if(mode==='fit'&&padStyle==='blur'){const scale=Math.max(w/img.width,h/img.height),bw=img.width*scale,bh=img.height*scale;g.save();g.filter='blur('+Math.max(8,Math.round(Math.min(w,h)/35))+'px)';g.drawImage(img,(w-bw)/2,(h-bh)/2,bw,bh);g.restore()}
  const scale=mode==='fill'?Math.max(w/img.width,h/img.height):Math.min(w/img.width,h/img.height);
  g.drawImage(img,(w-img.width*scale)*fx,(h-img.height*scale)*fy,img.width*scale,img.height*scale);return c;
}
export function scaled(img,w,h){const c=canvas(w,h);const g=ctx(c);g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);return c}
export function parseHex(h){return /^#[a-f0-9]{6}$/i.test(h)?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):[0,255,0]}
export function editColorPixels(p,s,mode){
  const target=parseHex(s.key),replacement=parseHex(s.replacement);
  let clipping=0,alpha=false;
  const exposure=Math.pow(2,s.exposure),contrast=1+s.contrast/100,saturation=1+s.saturation/100,theta=s.hue*Math.PI/180,co=Math.cos(theta),si=Math.sin(theta),feather=Math.max(1,s.feather);
  for(let i=0;i<p.length;i+=4){
    let r=p[i],g0=p[i+1],b=p[i+2],a=p[i+3];if(a<255)alpha=true;
    if(mode==='invert-image-colors'){r=255-r;g0=255-g0;b=255-b}
    if(mode==='green-screen-remover'||mode==='recolor-image'){
      const d=Math.hypot(r-target[0],g0-target[1],b-target[2]);
      const k=1-clamp((d-s.tolerance)/feather,0,1);
      if(mode==='green-screen-remover'){a*=1-k;alpha||=a<255;if(target[1]>target[0]&&target[1]>target[2]&&s.despill>0){g0-=Math.max(0,g0-Math.max(r,b))*(s.despill/100)*(1-k)}}
      else {r=r*(1-k)+replacement[0]*k;g0=g0*(1-k)+replacement[1]*k;b=b*(1-k)+replacement[2]*k}
    }
    if(mode==='brighten-image'||mode==='recolor-image'){
      const lum=(r*.2126+g0*.7152+b*.0722)/255;
      const off=s.shadows*(1-lum)**2+s.highlights*lum**2;
      r=((r*exposure+s.brightness+off)-128)*contrast+128;g0=((g0*exposure+s.brightness+off)-128)*contrast+128;b=((b*exposure+s.brightness+off)-128)*contrast+128;
      const l=.2126*r+.7152*g0+.0722*b;
      r=l+(r-l)*saturation;g0=l+(g0-l)*saturation;b=l+(b-l)*saturation;
      if(s.hue){const nr=(.213+.787*co-.213*si)*r+(.715-.715*co-.715*si)*g0+(.072-.072*co+.928*si)*b;const ng=(.213-.213*co+.143*si)*r+(.715+.285*co+.14*si)*g0+(.072-.072*co-.283*si)*b;const nb=(.213-.213*co-.787*si)*r+(.715-.715*co+.715*si)*g0+(.072+.928*co+.072*si)*b;r=nr;g0=ng;b=nb}
      if(r>255||g0>255||b>255)clipping++;
    }
    p[i]=r;p[i+1]=g0;p[i+2]=b;p[i+3]=a;
  }
  return {clipping:clipping/(p.length/4),alpha};
}
export function editColor(img,s,mode){const c=canvas(img.width,img.height),g=ctx(c);try{g.drawImage(img,0,0);const data=g.getImageData(0,0,c.width,c.height),stats=editColorPixels(data.data,s,mode);g.putImageData(data,0,0);return {canvas:c,...stats}}catch(e){release(c);throw e}
}
// Sample in pixel-center coordinates and interpolate premultiplied alpha to avoid dark transparent fringes.
export function sampleBilinear(src,w,h,x,y,out,i=0){
  x=clamp(x,0,w-1);y=clamp(y,0,h-1);
  const x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(w-1,x0+1),y1=Math.min(h-1,y0+1),fx=x-x0,fy=y-y0;
  const a=(y0*w+x0)*4,b=(y0*w+x1)*4,c=(y1*w+x0)*4,d=(y1*w+x1)*4;
  const wa=(1-fx)*(1-fy)*src[a+3],wb=fx*(1-fy)*src[b+3],wc=(1-fx)*fy*src[c+3],wd=fx*fy*src[d+3],alpha=wa+wb+wc+wd;
  for(let k=0;k<3;k++)out[i+k]=alpha?(src[a+k]*wa+src[b+k]*wb+src[c+k]*wc+src[d+k]*wd)/alpha:0;
  out[i+3]=alpha;
}
export function perspectivePixels(src,sw,sh,d,w,h,quad){const map=homography(quad);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const [u,v]=map((x+.5)/w,(y+.5)/h);sampleBilinear(src,sw,sh,u-.5,v-.5,d,(y*w+x)*4)}}
export function perspective(img,quad,w,h){
  const input=canvas(img.width,img.height);let c;
  try{ctx(input).drawImage(img,0,0);const src=ctx(input).getImageData(0,0,input.width,input.height);c=canvas(w,h);const g=ctx(c),d=g.createImageData(w,h);perspectivePixels(src.data,src.width,src.height,d.data,w,h,quad);
    g.putImageData(d,0,0);return c;
  }catch(e){if(c)release(c);throw e}finally{release(input)}
}
import {layerRule,overlaySize,textRule,stackOrder} from './layers.mjs';
export function compose(images,s,mode){
  if(!images.length)throw Error('Add images first');
  const first=images[0],gap=s.gap;
  if(mode==='overlay-images'){
    const size=overlaySize(first,s),c=canvas(size.width,size.height),g=ctx(c);if(s.overlayCanvas==='custom'){const scale=s.overlayFit==='fill'?Math.max(c.width/first.width,c.height/first.height):Math.min(c.width/first.width,c.height/first.height);if(!s.overlayTransparent){g.fillStyle=s.background;g.fillRect(0,0,c.width,c.height)}g.imageSmoothingQuality='high';g.drawImage(first,(c.width-first.width*scale)/2,(c.height-first.height*scale)/2,first.width*scale,first.height*scale)}else g.drawImage(first,0,0);
    for(const key of stackOrder(s,images.length)){
      const index=Number(key.slice(1));if(key[0]==='t'){if(index===0){if(s.textVisible!==false)textLayer(g,c,s.text,s)}else{const t=textRule(s.textLayers[index-1]);if(t.visible)textLayer(g,c,t.text,t)}continue}
      const im=images[index],layer=layerRule(s,index);if(!im||!layer.visible)continue;g.save();try{g.globalAlpha=layer.opacity/100;g.globalCompositeOperation=layer.blend;g.translate(c.width*layer.x/100,c.height*layer.y/100);g.rotate(layer.rotation*Math.PI/180);const w=im.width*layer.scale/100,h=im.height*layer.scale/100;g.drawImage(im,-w/2,-h/2,w,h)}finally{g.restore()}
    }return c;
  }
  if(mode==='split-screen-photo'){
    if(images.length<2)throw Error('Add two photos');
    const w=s.outW,h=s.outH,c=canvas(w,h),g=ctx(c),horizontal=s.layout!=='vertical';
    const n=horizontal?w:h,k=Math.round((n-gap)*s.divider/100);
    if(k<1||n-gap-k<1)throw Error('Divider leaves no space');
    const a=fit(images[0],horizontal?k:w,horizontal?h:k,'fill',s.background,s.focusX/100,(s.focusY??50)/100);
    const b=fit(images[1],horizontal?n-gap-k:w,horizontal?h:n-gap-k,'fill',s.background,s.secondFocus/100,(s.secondFocusY??50)/100);
    g.fillStyle=s.background;g.fillRect(0,0,w,h);g.drawImage(a,0,0);g.drawImage(b,horizontal?k+gap:0,horizontal?0:k+gap);
    if(s.labels){g.font='bold '+Math.max(14,Math.round(w/35))+'px system-ui';g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=3;const [aLabel,bLabel]=s.labels.split('|');g.strokeText(aLabel||'Before',12,30);g.fillText(aLabel||'Before',12,30);g.strokeText(bLabel||'After',horizontal?k+gap+12:12,horizontal?30:k+gap+30);g.fillText(bLabel||'After',horizontal?k+gap+12:12,horizontal?30:k+gap+30)}
    release(a);release(b);return c;
  }
  const cols=s.layout==='vertical'?1:s.layout==='grid'?Math.min(s.cols,images.length):images.length,rows=Math.ceil(images.length/cols);
  const sizes=mergeSizes(images,s.mergeNormalize,s.mergeTarget);const widths=Array.from({length:cols},(_,c)=>Math.max(...sizes.filter((_,i)=>i%cols===c).map(im=>im[0])));
  const heights=Array.from({length:rows},(_,r)=>Math.max(...sizes.slice(r*cols,(r+1)*cols).map(im=>im[1])));
  const c=canvas(widths.reduce((a,b)=>a+b,0)+gap*(cols-1),heights.reduce((a,b)=>a+b,0)+gap*(rows-1)),g=ctx(c);
  g.fillStyle=s.background;g.fillRect(0,0,c.width,c.height);
  images.forEach((im,i)=>{const col=i%cols,row=Math.floor(i/cols),x=widths.slice(0,col).reduce((a,b)=>a+b,0)+gap*col,y=heights.slice(0,row).reduce((a,b)=>a+b,0)+gap*row;const [w,h]=sizes[i];g.drawImage(im,x+(widths[col]-w)*s.align/100,y+(heights[row]-h)*s.align/100,w,h)});return c;
}
export function textLayer(g,c,text,s={}){if(!text)return;g.save();try{g.translate(c.width*(s.textX??50)/100,c.height*(s.textY??50)/100);g.rotate((s.textRotation??0)*Math.PI/180);g.globalAlpha=(s.textOpacity??100)/100;g.font='bold '+(s.textSize||Math.max(14,Math.round(c.width/18)))+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#141b31';g.fillStyle=s.textColor||'#fff';if(s.textOutline!==false)g.strokeText(text.slice(0,100),0,0,c.width*.9);g.fillText(text.slice(0,100),0,0,c.width*.9)}finally{g.restore()}}
export function sample(){
  const c=canvas(1200,900),g=ctx(c),grad=g.createLinearGradient(0,0,1200,900);grad.addColorStop(0,'#283754');grad.addColorStop(.5,'#8787d1');grad.addColorStop(1,'#f2b78b');g.fillStyle=grad;g.fillRect(0,0,1200,900);g.fillStyle='#f5d9ac';g.beginPath();g.arc(850,240,112,0,Math.PI*2);g.fill();
  const shape=(color,pts)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  shape('#526d86',[[0,680],[310,285],[545,640],[765,390],[1200,700],[1200,900],[0,900]]);shape('#183e47',[[0,760],[270,520],[600,790],[1000,470],[1200,680],[1200,900],[0,900]]);shape('#71a89a',[[0,810],[400,710],[740,870],[1200,725],[1200,900],[0,900]]);
  return c;
}
export async function encode(c,format='png',quality=.92,bg='#ffffff'){
  let image=c;if(format==='jpeg'){image=canvas(c.width,c.height);const g=ctx(image);g.fillStyle=bg;g.fillRect(0,0,image.width,image.height);g.drawImage(c,0,0)}
  try{const type='image/'+format,b=typeof image.convertToBlob==='function'?await image.convertToBlob({type,quality}):await new Promise(resolve=>image.toBlob(resolve,type,quality));if(!b||b.type!==type)throw Error('Requested encoding is unavailable');return b}finally{if(image!==c)release(image)}
}

// Same font, anchor, rotation and max width as the exported text layer.
export function textBounds(g,c,t){const size=t.textSize||Math.max(14,Math.round(c.width/18));g.save();try{g.font='bold '+size+'px system-ui';const width=Math.min(c.width*.9,g.measureText(t.text||'').width);return {cx:c.width*t.textX/100,cy:c.height*t.textY/100,w:Math.max(8,width+4),h:Math.max(8,size*1.2+4),theta:t.textRotation*Math.PI/180}}finally{g.restore()}}

// Crop the source first; rotate and mirror only the cropped result, never the selection coordinates.
export function cropOutputSize(rect,s){const circle=s.cropShape==='circle',w=circle?Math.min(rect.w,rect.h):rect.w,h=circle?w:rect.h;return s.cropTurn===90||s.cropTurn===270?{w:h,h:w}:{w,h}}
export function cropAndOrient(img,rect,s){const circle=s.cropShape==='circle',turn=s.cropTurn||0;let {x,y,w,h}=rect;if(circle){const side=Math.min(w,h);x+=Math.floor((w-side)/2);y+=Math.floor((h-side)/2);w=h=side}if(!circle&&!turn&&!s.cropFlipX&&!s.cropFlipY)return region(img,rect);const size=cropOutputSize(rect,s),c=canvas(size.w,size.h),g=ctx(c);try{g.translate(c.width/2,c.height/2);if(circle){g.beginPath();g.arc(0,0,c.width/2,0,Math.PI*2);g.clip()}g.scale(s.cropFlipX?-1:1,s.cropFlipY?-1:1);g.rotate(turn*Math.PI/180);g.imageSmoothingEnabled=false;g.drawImage(img,x,y,w,h,-w/2,-h/2,w,h);return c}catch(e){release(c);throw e}}
