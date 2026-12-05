import {printPlan,fitPoster} from './geometry.mjs';
export function posterLayout(img,s){
 const sizes={A4:[210,297],'A4 landscape':[297,210],A3:[297,420],Letter:[215.9,279.4]};
 const [pw,ph]=sizes[s.paper]||[s.paperW,s.paperH],ratio=img.width/img.height;
 function candidate(w,h){
  let p=s.printMode==='pages'?fitPoster(s.pageCols,s.pageRows,ratio,w,h,s.paperMargin,s.overlap):{w:s.posterW,h:s.posterH};
  if(s.preservePosterRatio&&s.printMode!=='pages')p={w:Math.min(p.w,p.h*ratio),h:Math.min(p.h,p.w/ratio)};
  return printPlan(p.w,p.h,w,h,s.paperMargin,s.overlap);
 }
 const p=candidate(pw,ph);if(!s.autoPaperOrientation)return p;
 try{const other=candidate(ph,pw);if(s.printMode==='pages')return other.w*other.h>p.w*p.h?other:p;
 return other.pages.length<p.pages.length?other:p}catch{return p}
}
export function remapOverrides(overrides,indexes){const result={};indexes.forEach((old,i)=>{if(Object.hasOwn(overrides,old))result[i]=overrides[old]});return result}
