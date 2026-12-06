import {printPlan,fitPoster} from './geometry.mjs';
export function posterLayout(img,s){
 const sizes={A4:[210,297],'A4 landscape':[297,210],A3:[297,420],Letter:[215.9,279.4]};
 const [pw,ph]=sizes[s.paper]||[s.paperW,s.paperH],ratio=img.width/img.height;
 const margins=s.customPaperMargins?{left:s.paperLeft,right:s.paperRight,top:s.paperTop,bottom:s.paperBottom}:s.paperMargin;
 const overlaps=s.customPaperOverlap?{x:s.paperOverlapX,y:s.paperOverlapY}:s.overlap;
 const targetDpi=s.targetDpi??0;if(!Number.isFinite(targetDpi)||targetDpi<0||targetDpi>600)throw Error('Invalid target DPI');
 function candidate(w,h){
  let p=s.printMode==='pages'?fitPoster(s.pageCols,s.pageRows,ratio,w,h,margins,overlaps):{w:s.posterW,h:s.posterH};
  if(s.preservePosterRatio&&s.printMode!=='pages')p={w:Math.min(p.w,p.h*ratio),h:Math.min(p.h,p.w/ratio)};
  const plan=printPlan(p.w,p.h,w,h,margins,overlaps),blank=plan.pages.length*plan.a*plan.b-plan.pages.reduce((n,t)=>n+t.w*t.h,0);
  return {...plan,targetDpi,blank:Math.max(0,blank),sourceDpi:Math.min(img.width*25.4/p.w,img.height*25.4/p.h)}
 }
 let first,other,firstError;try{first=candidate(pw,ph)}catch(e){firstError=e}try{other=candidate(ph,pw)}catch{}
 let p=first;if(s.autoPaperOrientation&&other&&(!first||(s.printMode==='pages'?other.w*other.h>first.w*first.h:other.pages.length<first.pages.length||other.pages.length===first.pages.length&&other.blank<first.blank)))p=other;
 if(!p)throw firstError||Error('Invalid paper layout');
 const summarize=v=>v?{pw:v.pw,ph:v.ph,pages:v.pages.length,blank:v.blank,w:v.w,h:v.h}:null;
 return {...p,orientationOptions:[summarize(first),summarize(other)]}
}
export function remapOverrides(overrides,indexes){const result={};indexes.forEach((old,i)=>{if(Object.hasOwn(overrides,old))result[i]=overrides[old]});return result}
