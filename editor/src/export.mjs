import {zip,strToU8} from 'fflate';
import {PDFDocument,rgb,StandardFonts} from 'pdf-lib';
import {canvas,ctx,encode,release} from './raster.mjs';
import {mmToPt,safeName} from './geometry.mjs';
export async function zipFiles(items,notes=''){
  const entries=Object.create(null);let bytes=0;
  for(const item of items){let name=item.name;if(name.split('/').some(x=>x==='..'||!x)||entries[name])throw Error('Unsafe or duplicate ZIP entry');const data=new Uint8Array(await item.blob.arrayBuffer());bytes+=data.length;if(bytes>64*1024*1024)throw Error('ZIP exceeds 64 MiB; export a smaller selection');entries[name]=data}
  if(notes)entries['README.txt']=strToU8(notes);
  const bytesOut=await new Promise((resolve,reject)=>zip(entries,{level:0},(error,data)=>error?reject(error):resolve(data)));return new Blob([bytesOut],{type:'application/zip'});
}
export async function posterPDF(img,plan,marks=true,onProgress=()=>{}){
  const pdf=await PDFDocument.create();const font=await pdf.embedFont(StandardFonts.Helvetica);
  for(const t of plan.pages){
    const page=pdf.addPage([mmToPt(plan.pw),mmToPt(plan.ph)]);
    const x=t.x/plan.w*img.width,y=t.y/plan.h*img.height,w=t.w/plan.w*img.width,h=t.h/plan.h*img.height;
    const c=canvas(Math.max(1,Math.ceil(w)),Math.max(1,Math.ceil(h)));ctx(c).drawImage(img,x,y,w,h,0,0,c.width,c.height);
    let data;try{data=await encode(c,'jpeg',.94)}finally{release(c)}const asset=await pdf.embedJpg(await data.arrayBuffer());
    const left=mmToPt(plan.margin),top=mmToPt(plan.ph-plan.margin),bottom=top-mmToPt(t.h);
    page.drawImage(asset,{x:left,y:bottom,width:mmToPt(t.w),height:mmToPt(t.h)});
    if(marks&&plan.margin>=4){const length=mmToPt(2);for(const [xx,yy,dx,dy] of [[left,bottom,-1,-1],[left+mmToPt(t.w),bottom,1,-1],[left,top,-1,1],[left+mmToPt(t.w),top,1,1]]){page.drawLine({start:{x:xx+dx,y:yy},end:{x:xx+dx*length,y:yy},thickness:.4});page.drawLine({start:{x:xx,y:yy+dy},end:{x:xx,y:yy+dy*length},thickness:.4})}page.drawText('R'+t.row+' C'+t.col+' / '+plan.rows+'x'+plan.cols,{x:left,y:mmToPt(1.5),size:7,font,color:rgb(.2,.2,.2)})}
    onProgress(pdf.getPageCount(),plan.pages.length);
  }return new Blob([await pdf.save()],{type:'application/pdf'});
}
export function baseName(file,index=0){return safeName(file?.name?.replace(/\.[^.]+$/,'')||'sample')+'_'+String(index+1).padStart(2,'0')}
