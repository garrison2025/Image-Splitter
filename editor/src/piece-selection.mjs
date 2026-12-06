import {clipPolygon,polygonArea} from './geometry.mjs';
export function selectionRect(a,b){return {x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0]),h:Math.abs(a[1]-b[1])}}
export function pieceHits(tiles,a,b,click=false){
 const r=selectionRect(a,b);if(click){const [x,y]=b;for(let i=tiles.length-1;i>=0;i--){const t=tiles[i];if(x<t.x||y<t.y||x>=t.x+t.w||y>=t.y+t.h)continue;if(!t.poly||pointInPolygon(x,y,t.poly))return [i]}return []}
 if(!r.w||!r.h)return [];
 return tiles.flatMap((t,i)=>{if(t.x>=r.x+r.w||t.y>=r.y+r.h||t.x+t.w<=r.x||t.y+t.h<=r.y)return [];if(!t.poly)return [i];
 const q=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];let p=t.poly;for(let k=0;k<4&&p.length;k++)p=clipPolygon(p,q[k],q[(k+1)%4],1);return p.length>=3&&polygonArea(p)>1e-8?[i]:[]})
}
function pointInPolygon(x,y,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
export function previewTileRect(t,w,h,pw,ph){const x=Math.round(t.x*pw/w),y=Math.round(t.y*ph/h);return {x,y,w:Math.round((t.x+t.w)*pw/w)-x,h:Math.round((t.y+t.h)*ph/h)-y}}
