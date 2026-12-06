import {zipFiles} from './export.mjs';
import {imageHeader,resolveImageType,assertStaticPng} from './image-header.mjs';
import {checkPixels} from './geometry.mjs';
export const projectLimit=mobile=>(mobile?24:64)*1024*1024;
const types=['image/png','image/jpeg','image/webp','image/gif','image/bmp','image/x-ms-bmp'];
const manifestName='project.json',maxManifest=1024*1024;
const sourcePath=i=>'sources/'+String(i+1).padStart(2,'0')+'.bin';
const safeFilename=name=>typeof name==='string'&&name.length>0&&name.length<=255&&name!=='.'&&name!=='..'&&!/[\/\\\x00-\x1f\x7f]/.test(name);
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0});
export function crc32(data){let c=0xffffffff;for(const b of data)c=(c>>>8)^table[(c^b)&255];return(c^0xffffffff)>>>0}
export async function saveProject(files,state,mobile=false){
 if(!files.length||files.length>20)throw Error('Choose 1–20 original images');
 let bytes=0;const sources=[];for(const [i,f] of files.entries()){if(!safeFilename(f.name)||f.size<1||f.size>50*1024*1024)throw Error('Invalid original file');const head=new Uint8Array(await f.slice(0,1024*1024).arrayBuffer()),type=resolveImageType(head,f.type);const d=imageHeader(head,type);checkPixels(d.width,d.height,mobile);if(type==='image/png')await assertStaticPng(f,head);bytes+=f.size;sources.push({path:sourcePath(i),name:f.name,type,size:f.size})}
 const manifest={schemaVersion:1,kind:'slicestudio-project',...state,sources};
 const blob=new Blob([JSON.stringify(manifest)],{type:'application/json'});
 if(blob.size>maxManifest||bytes+blob.size+4096>projectLimit(mobile))throw Error('Project exceeds local archive budget');
 const zip=await zipFiles([{name:manifestName,blob},...files.map((f,i)=>({name:sourcePath(i),blob:f}))]);
 if(zip.size>projectLimit(mobile))throw Error('Project exceeds local archive budget');return zip;
}
// Only accept our bounded stored ZIP format. No decompression, symlinks, filesystem writes or arbitrary entries.
export function readStoredProjectZip(bytes,mobile=false){
 const fail=()=>{throw Error('Invalid or unsafe Image Splitter Lab project ZIP')};
 if(!(bytes instanceof Uint8Array)||bytes.length<22||bytes.length>projectLimit(mobile))fail();
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=p=>v.getUint16(p,true),u32=p=>v.getUint32(p,true),end=bytes.length-22;
 if(u32(end)!==0x06054b50||u16(end+4)||u16(end+6)||u16(end+20)||u16(end+8)!==u16(end+10))fail();
 const count=u16(end+10),size=u32(end+12),start=u32(end+16);if(count<2||count>21||start+size!==end)fail();
 const result=new Map(),ranges=[];let p=start;
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)fail();
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),packed=u32(p+20),raw=u32(p+24),n=u16(p+28),extra=u16(p+30),comment=u16(p+32),disk=u16(p+34),offset=u32(p+42);
  if((flags&~2048)||method!==0||packed!==raw||disk||!raw||n<1||n>32||p+46+n+extra+comment>end||offset+30>start)fail();
  const name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(p+46,p+46+n));if((name!==manifestName&&!/^sources\/(?:0[1-9]|1[0-9]|20)\.bin$/.test(name))||result.has(name)||(name===manifestName&&raw>maxManifest)||raw>50*1024*1024)fail();
  if(u32(offset)!==0x04034b50||u16(offset+6)!==flags||u16(offset+8)!==method||u32(offset+14)!==crc||u32(offset+18)!==packed||u32(offset+22)!==raw||u16(offset+26)!==n)fail();
  const dataStart=offset+30+n+u16(offset+28),dataEnd=dataStart+raw;if(dataEnd>start||dataStart>start)fail();
  if(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(offset+30,offset+30+n))!==name)fail();
  const data=bytes.subarray(dataStart,dataEnd);if(crc32(data)!==crc)fail();
  ranges.push([offset,dataEnd]);result.set(name,data);p+=46+n+extra+comment;
 }
 if(p!==end||!result.has(manifestName))fail();ranges.sort((a,b)=>a[0]-b[0]);if(ranges[0][0]!==0||ranges.at(-1)[1]!==start||ranges.some((r,i)=>i&&r[0]!==ranges[i-1][1]))fail();
 return result;
}
export async function openProject(file,mobile=false){
 if(!file||file.size>projectLimit(mobile))throw Error('Project exceeds local archive budget');
 const entries=readStoredProjectZip(new Uint8Array(await file.arrayBuffer()),mobile),o=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(entries.get(manifestName)));
 if(!o||o.schemaVersion!==1||o.kind!=='slicestudio-project'||!Array.isArray(o.sources)||o.sources.length<1||o.sources.length>20||entries.size!==o.sources.length+1)throw Error('Unknown project version or missing original images');
 const files=o.sources.map((s,i)=>{if(!s||s.path!==sourcePath(i)||!safeFilename(s.name)||!types.includes(s.type)||!Number.isInteger(s.size)||s.size<1||s.size>50*1024*1024)throw Error('Invalid original image record');
 const b=entries.get(s.path);if(!b||b.length!==s.size)throw Error('Missing or invalid original image');const d=imageHeader(b.subarray(0,1024*1024),s.type);checkPixels(d.width,d.height,mobile);return new File([b],s.name,{type:s.type})});
 return {manifest:o,files};
}
