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
export function layerMove(rule,dx,dy,w,h){return {...rule,x:Math.max(-100,Math.min(200,rule.x+100*dx/w)),y:Math.max(-100,Math.min(200,rule.y+100*dy/h))}}

export function overlaySize(base,s){return s.overlayCanvas==='custom'?{width:s.outW,height:s.outH}:{width:base.width,height:base.height}}
export function textRule(o={}){o=o&&typeof o==='object'?o:{};return {text:typeof o.text==='string'?o.text.slice(0,100):'',visible:o.visible!==false,textX:bounded(o.textX,50,0,100),textY:bounded(o.textY,50,0,100),textSize:bounded(o.textSize,0,0,1000),textRotation:bounded(o.textRotation,0,-180,180),textOpacity:bounded(o.textOpacity,100,0,100),textColor:typeof o.textColor==='string'&&/^#[a-f0-9]{6}$/i.test(o.textColor)?o.textColor:'#ffffff',textOutline:o.textOutline!==false}}
export function validateTextLayers(a){if(a===undefined)return [];if(!Array.isArray(a)||a.length>7)throw Error('Invalid text layer count');return a.map(textRule)}

// Stack is stored bottom-to-top above the fixed base. Missing order means legacy order.
export function stackOrder(s,count){const valid=[...Array.from({length:Math.max(0,Math.min(8,count)-1)},(_,i)=>'i'+(i+1)),...(s.text?['t0']:[]),...Array.from({length:Math.min(7,Array.isArray(s.textLayers)?s.textLayers.length:0)},(_,i)=>'t'+(i+1))];const allowed=new Set(valid),seen=new Set(),out=[];for(const key of [...(Array.isArray(s.layerOrder)?s.layerOrder:[]),...valid])if(allowed.has(key)&&!seen.has(key)){seen.add(key);out.push(key)}return out}
export function validateStackOrder(a){if(a===undefined)return [];if(!Array.isArray(a)||a.length>15||a.some(k=>typeof k!=='string'||!(/^(?:i[1-7]|t[0-7])$/).test(k))||new Set(a).size!==a.length)throw Error('Invalid layer stack');return [...a]}
export function moveStack(s,count,key,delta){const a=stackOrder(s,count),i=a.indexOf(key),j=i+delta;if(i<0||j<0||j>=a.length)return a;[a[i],a[j]]=[a[j],a[i]];return a}
export function remapStackImages(s,order,oldCount){return stackOrder(s,oldCount).flatMap(key=>{if(key[0]==='t')return [key];const i=order.indexOf(Number(key.slice(1)));return i>0&&i<8?['i'+i]:[]})}
export function removeStackText(s,count,index){return stackOrder(s,count).flatMap(key=>{if(key[0]!=='t')return [key];const n=Number(key.slice(1));return n===index?[]:['t'+(n>index?n-1:n)]})}

export function textMove(t,dx,dy,w,h){return {...t,textX:bounded(t.textX+100*dx/w,50,0,100),textY:bounded(t.textY+100*dy/h,50,0,100)}}
export function boxContains(b,x,y,padding=0){const dx=x-b.cx,dy=y-b.cy,c=Math.cos(b.theta),s=Math.sin(b.theta);return Math.abs(dx*c+dy*s)<=b.w/2+padding&&Math.abs(-dx*s+dy*c)<=b.h/2+padding}
