import {grid,checkPixels} from './geometry.mjs';
// Limit aggregate output as before on desktop; each tile must still fit the device allocation budget.
export function socialPlan(s,mobile=false){
 const {outW,outH,rows,cols}=s;if(![outW,outH,rows,cols].every(n=>Number.isInteger(n)&&n>0)||rows*cols>(mobile?200:500))throw Error('Invalid social grid dimensions');
 const width=outW*cols,height=outH*rows;checkPixels(width,height,false);checkPixels(outW,outH,mobile);
 if(s.cutMode&&s.cutMode!=='grid')throw Error('Social layouts require a rectangular grid');
 if(s.xs||s.ys)throw Error('Social layouts use equally sized tiles');
 return {width,height,tiles:grid(width,height,rows,cols)};
}
export function socialPlacement(img,plan,s){const scale=s.fitMode==='fill'?Math.max(plan.width/img.width,plan.height/img.height):Math.min(plan.width/img.width,plan.height/img.height);const w=img.width*scale,h=img.height*scale;return {x:(plan.width-w)*s.focusX/100,y:(plan.height-h)*s.focusY/100,w,h}}

// Conservative rotated text bounding rectangle; warns about possible seams without OCR.
export function textCrossesTiles(box,tiles){if(!box||box.w<=0||box.h<=0)return false;const c=Math.abs(Math.cos(box.theta||0)),s=Math.abs(Math.sin(box.theta||0)),w=box.w*c+box.h*s,h=box.w*s+box.h*c,x=box.cx-w/2,y=box.cy-h/2;return tiles.filter(t=>x<t.x+t.w&&x+w>t.x&&y<t.y+t.h&&y+h>t.y).length>1}

// Use equal integer slices of the source, capped by existing per-tile and aggregate budgets.
export function sourceTileSize(img,s,mobile=false){const w=Math.floor(img.width/s.cols),h=Math.floor(img.height/s.rows);if(w<1||h<1)throw Error('Source too small for this grid');const scale=Math.min(1,3000/Math.max(w,h),Math.sqrt((mobile?8e6:20e6)/(w*h)),Math.sqrt(20e6/(w*h*s.rows*s.cols)));const outW=Math.max(1,Math.floor(w*scale)),outH=Math.max(1,Math.floor(h*scale));socialPlan({...s,outW,outH},mobile);return {outW,outH}}
