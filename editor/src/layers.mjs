const bounded=(v,f,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
export function layerRule(s,i){const o=Array.isArray(s.layers)?s.layers[i]||{}:{};return {visible:o.visible!==false,locked:o.locked===true,opacity:bounded(o.opacity,s.opacity??50,0,100),rotation:bounded(o.rotation,s.rotation??0,-180,180),scale:bounded(o.scale,s.scale??60,1,200),x:bounded(o.x,s.focusX??50,-100,200),y:bounded(o.y,s.focusY??50,-100,200),blend:['source-over','multiply','screen','overlay','darken','lighten','difference'].includes(o.blend)?o.blend:'source-over'}}
export function remapLayers(layers,order){return order.slice(0,8).map(i=>Array.isArray(layers)?layers[i]||{}:{})}
export function validateLayers(v,s){if(!Array.isArray(v))return [];return v.slice(0,8).map((_,i)=>layerRule({...s,layers:v},i))}

export function layerBounds(base,im,rule){
 const cx=base.width*rule.x/100,cy=base.height*rule.y/100,w=im.width*rule.scale/100,h=im.height*rule.scale/100,theta=rule.rotation*Math.PI/180;
 return {cx,cy,w,h,theta};
}
export function layerContains(base,im,rule,x,y){
 const b=layerBounds(base,im,rule),dx=x-b.cx,dy=y-b.cy,c=Math.cos(b.theta),s=Math.sin(b.theta);
 return Math.abs(dx*c+dy*s)<=b.w/2&&Math.abs(-dx*s+dy*c)<=b.h/2;
}
export function layerMove(rule,dx,dy,w,h){return {...rule,x:Math.round(Math.max(-100,Math.min(200,rule.x+100*dx/w))*10)/10,y:Math.round(Math.max(-100,Math.min(200,rule.y+100*dy/h))*10)/10}}
