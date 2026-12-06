export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pos=(n)=>Number.isFinite(n)&&Number.isInteger(n)&&n>0;
export function grid(w,h,rows,cols,xs=[],ys=[]){
  if(![w,h,rows,cols].every(pos)||rows>h||cols>w||rows*cols>500)throw Error('Invalid grid dimensions');
  function boundaries(n,k,a){
    if(!a.length)return Array.from({length:k+1},(_,i)=>Math.floor(i*n/k));
    const b=[...a].sort((x,y)=>x-y);
    if(b.length!==k-1||b.some(x=>!pos(x)||x>=n)||new Set(b).size!==b.length)throw Error('Invalid cut guides');
    return [0,...b,n];
  }
  const x=boundaries(w,cols,xs),y=boundaries(h,rows,ys),out=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)out.push({x:x[c],y:y[r],w:x[c+1]-x[c],h:y[r+1]-y[r],row:r+1,col:c+1});
  return out;
}
export function fixedTiles(w,h,tw,th,edge='keep',margin=0,gap=0){
  if(![w,h,tw,th].every(pos)||![margin,gap].every(x=>Number.isInteger(x)&&x>=0)||margin*2>=Math.min(w,h))throw Error('Invalid tile geometry');
  if(!['keep','discard','pad'].includes(edge))throw Error('Invalid remainder strategy');
  const out=[];
  for(let y=margin,r=1;y<h-margin;y+=th+gap,r++)for(let x=margin,c=1;x<w-margin;x+=tw+gap,c++){
    const cw=Math.min(tw,w-margin-x),ch=Math.min(th,h-margin-y);
    if(edge==='discard'&&(cw!==tw||ch!==th))continue;
    if(out.length>=500)throw Error('Too many tiles; reduce the selection');
    out.push({x,y,w:cw,h:ch,row:r,col:c,ow:edge==='pad'?tw:cw,oh:edge==='pad'?th:ch});
  }return out;
}
export function polygonArea(p){return Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0))/2}
export function clipPolygon(poly,a,b,sign){
  const side=p=>sign*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
  const result=[];
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q);
    if(u>=-1e-9)result.push(p);
    if((u>1e-9&&v< -1e-9)||(u< -1e-9&&v>1e-9)){const t=u/(u-v);result.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}
  }return result;
}
export function polygonTiles(w,h,lines){
  let polys=[[[0,0],[w,0],[w,h],[0,h]]];
  for(const [a,b] of lines){
    if(!a.every(Number.isFinite)||!b.every(Number.isFinite)||Math.hypot(b[0]-a[0],b[1]-a[1])<1e-6)throw Error('Invalid cut line');
    polys=polys.flatMap(p=>[clipPolygon(p,a,b,1),clipPolygon(p,a,b,-1)].filter(q=>q.length>=3&&polygonArea(q)>0.5));
    if(polys.length>200)throw Error('Too many polygon pieces');
  }
  return polys.map((poly,i)=>{const x=Math.max(0,Math.floor(Math.min(...poly.map(p=>p[0])))),y=Math.max(0,Math.floor(Math.min(...poly.map(p=>p[1]))));return{x,y,w:Math.min(w,Math.ceil(Math.max(...poly.map(p=>p[0]))))-x,h:Math.min(h,Math.ceil(Math.max(...poly.map(p=>p[1]))))-y,poly,row:1,col:i+1}});
}
function paperGeometry(pw,ph,margin,overlap){
 const m=typeof margin==='number'?{left:margin,right:margin,top:margin,bottom:margin}:margin;
 const o=typeof overlap==='number'?{x:overlap,y:overlap}:overlap;
 if(!m||!o||![pw,ph,m.left,m.right,m.top,m.bottom,o.x,o.y].every(Number.isFinite)||Math.min(pw,ph)<=0||[m.left,m.right,m.top,m.bottom,o.x,o.y].some(n=>n<0))throw Error('Invalid paper dimensions, margins or overlap');
 const a=pw-m.left-m.right,b=ph-m.top-m.bottom,dx=a-o.x,dy=b-o.y;
 if(dx<=0||dy<=0)throw Error('Invalid poster dimensions, margins or overlap');return {m,o,a,b,dx,dy}
}
export function printPlan(w,h,pw,ph,margin,overlap){
 if(![w,h].every(Number.isFinite)||Math.min(w,h)<=0)throw Error('Invalid poster dimensions');
 const {m,o,a,b,dx,dy}=paperGeometry(pw,ph,margin,overlap);
 const cols=Math.max(1,Math.ceil((w-o.x)/dx-1e-9)),rows=Math.max(1,Math.ceil((h-o.y)/dy-1e-9));
 if(rows*cols>100)throw Error('Poster exceeds 100 pages');
 const pages=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*dx,y=r*dy,ww=Math.min(a,w-x),hh=Math.min(b,h-y);if(ww>0&&hh>0)pages.push({x,y,w:ww,h:hh,row:r+1,col:c+1})}
 return {cols,rows,pages,pw,ph,w,h,margin:m.left,overlap:o.x,margins:m,overlaps:o,a,b};
}
export function fitPoster(cols,rows,ratio,pw,ph,margin,overlap){
 if(![cols,rows].every(pos)||cols*rows>100||ratio<=0||!Number.isFinite(ratio))throw Error('Invalid page count');
 const {a,b,o}=paperGeometry(pw,ph,margin,overlap),w=cols*a-(cols-1)*o.x,h=rows*b-(rows-1)*o.y;
 return {w:Math.min(w,h*ratio),h:Math.min(h,w/ratio)};
}
export function printRasterSize(sourceW,sourceH,mmW,mmH,dpi=0){
 if(![sourceW,sourceH,mmW,mmH].every(n=>Number.isFinite(n)&&n>0)||!Number.isFinite(dpi)||dpi<0||dpi>600)throw Error('Invalid print sampling');
 const w=Math.max(1,Math.ceil(sourceW)),h=Math.max(1,Math.ceil(sourceH));
 return {width:dpi?Math.max(1,Math.min(w,Math.round(mmW*dpi/25.4))):w,height:dpi?Math.max(1,Math.min(h,Math.round(mmH*dpi/25.4))):h}
}
export const mmToPt=mm=>mm*72/25.4;
export function homography(quad){
  if(quad.length!==4||quad.some(p=>p.length!==2||!p.every(Number.isFinite)))throw Error('Four corners required');
  const cross=quad.map((p,i)=>{const q=quad[(i+1)%4],r=quad[(i+2)%4];return(q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])});
  if(cross.some(x=>Math.abs(x)<1e-8)||!cross.every(x=>Math.sign(x)===Math.sign(cross[0])))throw Error('Corners must form a convex quadrilateral');
  const a=[];[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],i)=>{const[x,y]=quad[i];a.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y])});
  for(let i=0;i<8;i++){
    let p=i;for(let j=i+1;j<8;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;
    [a[p],a[i]]=[a[i],a[p]];
    const d=a[i][i];if(Math.abs(d)<1e-10)throw Error('Degenerate perspective');
    for(let j=i;j<=8;j++)a[i][j]/=d;
    for(let k=0;k<8;k++)if(k!==i){const n=a[k][i];for(let j=i;j<=8;j++)a[k][j]-=n*a[i][j]}
  }
  const z=a.map(r=>r[8]);
  return(u,v)=>{const d=z[6]*u+z[7]*v+1;return[(z[0]*u+z[1]*v+z[2])/d,(z[3]*u+z[4]*v+z[5])/d]};
}
export function safeName(s){return String(s).replace(/[^a-zA-Z0-9._-]+/g,'_').replace(/^\.+/,'').slice(0,80)||'image'}
export function rgbaBytes(w,h){if(![w,h].every(pos))throw Error('Invalid dimensions');return w*h*4}
export function checkPixels(w,h,mobile=false){if(![w,h].every(pos)||w*h>(mobile?8e6:20e6)||Math.max(w,h)>32767)throw Error('Image exceeds the current device pixel budget');}
