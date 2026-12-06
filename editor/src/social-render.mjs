import {canvas,ctx,release,textLayer} from './raster.mjs';import {socialPlacement} from './social-plan.mjs';
// All regions use one global transform, including text, so adjacent tiles have the same geometry.
export function renderSocialRegion(img,plan,s,t,w=t.w,h=t.h){
 const c=canvas(w,h),g=ctx(c);try{g.scale(w/t.w,h/t.h);g.translate(-t.x,-t.y);if(s.background!=='transparent'){g.fillStyle=s.background;g.fillRect(0,0,plan.width,plan.height)}const a=socialPlacement(img,plan,s);g.drawImage(img,a.x,a.y,a.w,a.h);if(s.text)textLayer(g,plan,s.text,s);return c}catch(e){release(c);throw e}
}
