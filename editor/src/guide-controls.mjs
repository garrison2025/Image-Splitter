import {clamp} from './geometry.mjs';
export function guidePositions(length,count,raw=''){
 if(!Number.isInteger(length)||!Number.isInteger(count)||count<1||count>length||count>500)return [];
 const a=String(raw).trim()?String(raw).split(',').map(x=>Number(x.trim())).sort((a,b)=>a-b):Array.from({length:count-1},(_,i)=>Math.floor((i+1)*length/count));
 return a.length===count-1&&a.every((n,i)=>Number.isInteger(n)&&n>0&&n<length&&(!i||n>a[i-1]))?a:[];
}
export function isGuideLocked(locks,axis,index){return String(locks||'').split(',').includes(axis+index)}
export function moveGuide(values,index,target,length,snap=1){
 if(!Number.isFinite(target)||!Number.isInteger(index)||index<0||index>=values.length)return values.slice();
 const a=values.slice(),step=snap===10?10:1;a[index]=clamp(Math.round(target/step)*step,(a[index-1]||0)+1,(a[index+1]||length)-1);return a;
}
export function dividerAt(pointer,length,gap=0){if(!Number.isFinite(pointer)||length-gap<2)return null;return clamp(Math.round(100*(pointer-gap/2)/(length-gap)),1,99)}
