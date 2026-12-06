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

// Editable social text is centered and unrotated, exactly as rendered by renderSocialRegion.
export function textCrossesTiles(box,tiles){if(!box||box.w<=0||box.h<=0)return false;const x=box.cx-box.w/2,y=box.cy-box.h/2;return tiles.filter(t=>x<t.x+t.w&&x+box.w>t.x&&y<t.y+t.h&&y+box.h>t.y).length>1}
