import {test,expect} from '@playwright/test';import {readFileSync} from 'node:fs';
// Original 3x2 GIF89a fixture: global palette + local palettes, restore previous,
// restore transparent background, and a final partial frame. Clear each LZW index
// so code size stays at 3 bits and no external encoder/asset is required.
function fixture(){
 const a=[...Buffer.from('GIF89a'),3,0,2,0,0x81,0,0,255,0,0,0,255,0,0,0,255,255,255,0];
 function frame(left,top,w,h,indices,dispose,local=null,transparent=false){
  a.push(0x21,0xf9,4,(dispose<<2)|(transparent?1:0),10,0,3,0,0x2c,left,0,top,0,w,0,h,0,local?0x81:0);if(local)a.push(...local);
  let bits=0,n=0,bytes=[];for(const code of [...indices.flatMap(i=>[4,i]),5]){bits|=code<<n;n+=3;if(n>=8){bytes.push(bits&255);bits>>=8;n-=8}}if(n)bytes.push(bits&255);a.push(2,bytes.length,...bytes,0);
 }
 frame(0,0,3,2,[0,0,0,0,0,0],1);
 const local=[0,255,0,0,0,255,255,255,0,0,0,0];
 frame(1,0,1,1,[0],3,local,true);
 frame(0,0,1,1,[1],2,local,true);
 frame(2,0,1,1,[2],1,local,true);
 a.push(0x3b);return Buffer.from(a);
}
test('GIF disposal 3 restores previous pixels and disposal 2 clears the transparent patch',async({page})=>{
 await page.goto('/gif-splitter/');const ed=page.frameLocator('iframe');await ed.locator('input[type=file][accept="image/gif"]').setInputFiles({name:'disposal.gif',mimeType:'image/gif',buffer:fixture()});await expect(ed.getByText(/4 frames/)).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.locator('.output-item')).toHaveCount(4);
 const actual=[];for(let i=1;i<=4;i++){const event=page.waitForEvent('download');await ed.getByRole('button',{name:'Download frame_'+String(i).padStart(3,'0')+'.png'}).click();const png=readFileSync(await(await event).path());actual.push(await page.evaluate(async b=>{const im=await createImageBitmap(new Blob([Uint8Array.from(atob(b),x=>x.charCodeAt(0))],{type:'image/png'}));const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);im.close();return Array.from(g.getImageData(0,0,3,1).data)},png.toString('base64')))}
 const R=[255,0,0,255],G=[0,255,0,255],B=[0,0,255,255],Y=[255,255,0,255],T=[0,0,0,0];expect(actual).toEqual([[...R,...R,...R],[...R,...G,...R],[...B,...R,...R],[...T,...R,...Y]]);
});

test('animated GIF encoding uses local worker and fallback produces the same bytes',async({browser})=>{const run=async fallback=>{const page=await browser.newPage();try{await page.addInitScript(fallback=>{window.__gifWorker=[];if(fallback){Object.defineProperty(window,'Worker',{value:undefined,configurable:true});return}const original=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){if(m.operation?.startsWith('gif-'))window.__gifWorker.push(m.operation);return original.call(this,m,...args)}},fallback);await page.goto('/gif-splitter/');const ed=page.frameLocator('iframe');await ed.locator('input[type=file][accept="image/gif"]').setInputFiles({name:'disposal.gif',mimeType:'image/gif',buffer:fixture()});await expect(ed.getByText(/4 frames/)).toBeVisible();await ed.getByLabel('Output',{exact:true}).selectOption('tiles');await ed.getByTestId('generate').click();const b=ed.getByRole('button',{name:'Download animation_01.gif'});await expect(b).toBeVisible();const event=page.waitForEvent('download');await b.click();const bytes=readFileSync(await(await event).path()),messages=await ed.locator('html').evaluate(()=>window.__gifWorker);if(!fallback)expect(messages).toEqual(['gif-start','gif-frame','gif-frame','gif-frame','gif-frame','gif-finish']);return bytes}finally{await page.close()}};const a=await run(false),b=await run(true);expect(a.equals(b)).toBe(true)});
