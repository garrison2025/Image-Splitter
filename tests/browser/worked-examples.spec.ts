import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {workedExamples,exampleMode,aspectRatio} from '../../editor/src/worked-examples.mjs';
const routes=JSON.parse(readFileSync(new URL('../../src/data/routes.json',import.meta.url),'utf8'));
for(const r of routes)test('worked example actual export '+r.route,async({page})=>{
 const recipe=workedExamples[exampleMode(r.route)];expect(recipe).toBeTruthy();const unexpected:string[]=[];page.on('request',req=>{const u=new URL(req.url());if(['http:','https:'].includes(u.protocol)&&(u.origin!=='http://localhost:4173'||!['GET','HEAD'].includes(req.method())||req.postData()!==null))unexpected.push(req.method()+' '+u.origin+u.pathname)});await page.goto(r.route);const ed=page.frameLocator('iframe');await ed.getByTestId('worked-example').click();const generate=ed.getByTestId('generate');await expect(generate).toBeEnabled({timeout:20000});
 // Wait for the computed preview rather than racing the settings effect.
 const info=ed.locator('.canvas-toolbar');await expect(info).not.toBeEmpty();if(recipe.pdf)await expect(ed.getByText(/3 × 2 = 6 (pages|hojas)/)).toBeVisible();if(recipe.gif)await expect(ed.getByText(/3 (frames|fotogramas) · 600 ms/)).toBeVisible();
 await generate.click();const expected=recipe.output?.length||1;const rows=ed.locator('.output-item');await expect(rows).toHaveCount(expected,{timeout:25000});const actual=[];
 for(let i=0;i<expected;i++){
  const event=page.waitForEvent('download');await rows.nth(i).getByRole('button',{name:/^(Download|Descargar) /}).click();const d=await event;const bytes=readFileSync(await d.path());
  if(recipe.pdf){const pdf=await PDFDocument.load(bytes);expect(pdf.getPageCount()).toBe(recipe.pdf);expect(pdf.getPage(0).getWidth()).toBeCloseTo(595.28,1)}
  else if(recipe.json){const v=JSON.parse(bytes.toString('utf8'));expect([v.width,v.height]).toEqual(recipe.input);expect(v.aspectRatio).toBe(aspectRatio(...recipe.input));expect(v.bytes).toBeGreaterThan(0)}
  else{expect(bytes.readUInt32BE(0)).toBe(0x89504e47);actual.push([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]);if(recipe.pixel&&i===0){const pixel=await page.evaluate(async b=>{const im=await createImageBitmap(new Blob([Uint8Array.from(atob(b),v=>v.charCodeAt(0))],{type:'image/png'}),0,0,1,1);const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(im,0,0);im.close();return [...g.getImageData(0,0,1,1).data]},bytes.toString('base64'));expect(pixel).toEqual(recipe.pixel)}}
 }
 if(recipe.output)expect(actual).toEqual(recipe.output);expect(unexpected,'Unexpected network or upload during example').toEqual([]);
});
