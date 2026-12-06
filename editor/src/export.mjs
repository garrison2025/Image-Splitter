import {zip,strToU8} from 'fflate';
import {canvas,ctx,encode,release} from './raster.mjs';
import {mmToPt,safeName,printRasterSize} from './geometry.mjs';
export async function zipFiles(items,notes=''){
  const entries=Object.create(null);let bytes=0;
  for(const item of items){let name=item.name;if(name.split('/').some(x=>x==='..'||!x)||entries[name])throw Error('Unsafe or duplicate ZIP entry');const data=new Uint8Array(await item.blob.arrayBuffer());bytes+=data.length;if(bytes>64*1024*1024)throw Error('ZIP exceeds 64 MiB; export a smaller selection');entries[name]=data}
  if(notes)entries['README.txt']=strToU8(notes);
  const bytesOut=await new Promise((resolve,reject)=>zip(entries,{level:0},(error,data)=>error?reject(error):resolve(data)));return new Blob([bytesOut],{type:'application/zip'});
}
export async function posterPDF(img,plan,marks=true,onProgress=()=>{}){
  const {PDFDocument,rgb,StandardFonts}=await import('pdf-lib');
  const pdf=await PDFDocument.create();const font=await pdf.embedFont(StandardFonts.Helvetica);
  let embeddedBytes=0;for(const t of plan.pages){
    const page=pdf.addPage([mmToPt(plan.pw),mmToPt(plan.ph)]);
    const x=t.x/plan.w*img.width,y=t.y/plan.h*img.height,w=t.w/plan.w*img.width,h=t.h/plan.h*img.height;
    const size=printRasterSize(w,h,t.w,t.h,plan.targetDpi||0),c=canvas(size.width,size.height);ctx(c).imageSmoothingQuality='high';ctx(c).drawImage(img,x,y,w,h,0,0,c.width,c.height);
    let data;try{data=await encode(c,'jpeg',.94)}finally{release(c)}embeddedBytes+=data.size;if(embeddedBytes>60*1024*1024)throw Error('PDF image data exceeds 60 MiB; reduce poster size');const asset=await pdf.embedJpg(await data.arrayBuffer());
    const m=plan.margins||{left:plan.margin,right:plan.margin,top:plan.margin,bottom:plan.margin},left=mmToPt(m.left),top=mmToPt(plan.ph-m.top),bottom=top-mmToPt(t.h);
    page.drawImage(asset,{x:left,y:bottom,width:mmToPt(t.w),height:mmToPt(t.h)});
    if(marks&&Math.min(m.left,m.right,m.top,m.bottom)>=4){const length=mmToPt(2);for(const [xx,yy,dx,dy] of [[left,bottom,-1,-1],[left+mmToPt(t.w),bottom,1,-1],[left,top,-1,1],[left+mmToPt(t.w),top,1,1]]){page.drawLine({start:{x:xx+dx,y:yy},end:{x:xx+dx*length,y:yy},thickness:.4});page.drawLine({start:{x:xx,y:yy+dy},end:{x:xx,y:yy+dy*length},thickness:.4})}}
    if(plan.pageLabels!==false&&m.bottom>=4&&plan.pw-m.left-m.right>=35)page.drawText('R'+t.row+' C'+t.col+' / '+plan.rows+'x'+plan.cols,{x:left,y:mmToPt(1.5),size:7,font,color:rgb(.2,.2,.2)})
    if(marks&&m.bottom>=8&&plan.pw-m.left-m.right>=70){const x=mmToPt(m.left),y=mmToPt(5);page.drawLine({start:{x,y},end:{x:x+mmToPt(50),y},thickness:.5});for(const xx of [x,x+mmToPt(50)])page.drawLine({start:{x:xx,y:y-2},end:{x:xx,y:y+2},thickness:.5});page.drawText('50 mm calibration',{x:x+mmToPt(52),y:y-2,size:6,font});}
    onProgress(pdf.getPageCount(),plan.pages.length);
  }return new Blob([await pdf.save()],{type:'application/pdf'});
}
export function baseName(file,index=0){return safeName(file?.name?.replace(/\.[^.]+$/,'')||'sample')+'_'+String(index+1).padStart(2,'0')}

export function validNameTemplate(template){if(typeof template!=='string'||template.length>100||(template.match(/\{n\}/g)||[]).length!==1)return false;return /^[A-Za-z0-9_-]*$/.test(template.replace(/\{(?:source|n|row|col)\}/g,''))}
export function tileFilename(template,stem,n,tile,ext){if(!validNameTemplate(template))throw Error('Invalid filename template');const values={source:String(stem).replace(/[^a-zA-Z0-9._-]+/g,'_').replace(/^\.+/,'').slice(0,100)||'image',n:String(n).padStart(3,'0'),row:String(tile.row||1).padStart(2,'0'),col:String(tile.col||1).padStart(2,'0')};return template.replace(/\{(source|n|row|col)\}/g,(_,k)=>values[k])+'.'+ext}

// Divide already-generated outputs; package one part at a time, without re-encoding images.
export function isZipOutput(item){return item.blob?.type==='application/zip'&&/^images(?:-part-\d{3})?\.zip$/.test(item.name)}
export function partitionZip(items,{maxBytes=16*1024*1024,maxFiles=100}={}){if(!Number.isFinite(maxBytes)||maxBytes<1||!Number.isInteger(maxFiles)||maxFiles<1)throw Error('Invalid archive part limits');const groups=[];let current=[],bytes=0;const flush=()=>{if(current.length)groups.push({items:current,bytes});current=[];bytes=0};for(const item of items){if(isZipOutput(item))continue;const size=item.blob?.size;if(!Number.isFinite(size)||size<0||size>64*1024*1024)throw Error('Invalid ZIP source size');if(current.length&&(current.length>=maxFiles||bytes+size>maxBytes))flush();current.push(item);bytes+=size;if(bytes>=maxBytes)flush()}flush();return groups}
