export const ratios=['free','1:1','4:3','3:4','3:2','2:3','16:9','9:16','4:5','5:4','21:9'];
export function ratioParts(value){if(!ratios.includes(value)||value==='free')return null;return value.split(':').map(Number)}
// Exact integer multiples of the selected ratio, bounded by available source pixels.
export function ratioSize(w,h,value,maxW,maxH,driver='width'){const r=ratioParts(value);if(!r)return [Math.max(1,Math.min(maxW,Math.round(w))),Math.max(1,Math.min(maxH,Math.round(h)))];const [a,b]=r,limit=Math.floor(Math.min(maxW/a,maxH/b));if(limit<1)return null;const k=Math.max(1,Math.min(limit,Math.round(driver==='height'?h/b:w/a)));return [a*k,b*k]}
export function mergeSizes(images,mode,target){return images.map(im=>mode==='height'?[Math.max(1,Math.round(im.width*target/im.height)),target]:mode==='width'?[target,Math.max(1,Math.round(im.height*target/im.width))]:[im.width,im.height])}
