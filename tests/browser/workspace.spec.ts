
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
const routes=JSON.parse(readFileSync(new URL('../../src/data/routes.json',import.meta.url),'utf8'));
test('all 32 routes render real editor and unique title',async({page,request})=>{
 const titles=new Set<string>();for(const r of routes){const response=await request.get(r.route);expect(response.ok()).toBeTruthy();const html=await response.text();expect(html).toContain('noindex');await page.goto(r.route);await expect(page.locator('h1')).toHaveText(r.h1);await expect(page).toHaveTitle(r.title);await expect(page.locator('iframe')).toHaveCount(1);titles.add(r.title)}expect(titles.size).toBe(32);
});
test('sample grid generates nine original-pixel pieces and ZIP',async({page})=>{
 await page.goto('/');const editor=page.frameLocator('iframe');
 await editor.getByRole('button',{name:'Try an original sample'}).click();
 await expect(editor.getByText('1200 × 900 px · 9 pieces')).toBeVisible({timeout:20000});
 await editor.getByTestId('generate').click();
 await expect(editor.getByText('9 files ready to save')).toBeVisible({timeout:20000});
 const event=page.waitForEvent('download');await editor.getByRole('button',{name:/Download sample_01_001.png/}).click();const dl=await event;expect(dl.suggestedFilename()).toBe('sample_01_001.png');
 await editor.getByRole('button',{name:'Prepare ZIP'}).click();await expect(editor.getByRole('button',{name:'Download images.zip'})).toBeVisible();
 await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});
});
test('poster uses actual page count and produces PDF',async({page})=>{
 await page.goto('/split-image-for-printing/');const ed=page.frameLocator('iframe');
 await ed.getByRole('button',{name:'Try an original sample'}).click();
 await expect(ed.getByText(/2 × 2 = 4 pages/)).toBeVisible({timeout:20000});
 await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download poster.pdf'})).toBeVisible({timeout:20000});
 const event=page.waitForEvent('download');await ed.getByRole('button',{name:'Download poster.pdf'}).click();const dl=await event;expect(dl.suggestedFilename()).toBe('poster.pdf');const doc=await PDFDocument.load(readFileSync(await dl.path()));expect(doc.getPageCount()).toBe(4);expect(doc.getPage(0).getWidth()).toBeCloseTo(595.28,1);expect(doc.getPage(0).getHeight()).toBeCloseTo(841.89,1);
});
test('merge, recolor and Spanish mobile workspace',async({page})=>{
 await page.goto('/merge-images/');let ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1800 × 900 px')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download composition.png'})).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.goto('/es/');ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Probar ejemplo original'}).click();await expect(ed.getByText('1200 × 900 px · 9 piezas')).toBeVisible({timeout:20000});await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});
});

test('cross-origin editor prevents parent DOM access and renders all mapped anchors',async({page})=>{
 await page.goto('/');const ed=page.frameLocator('iframe');await expect(ed.getByRole('button',{name:'Try an original sample'})).toBeVisible();
 const isolated=await page.evaluate(()=>{const f=document.querySelector('iframe');try{return f.contentWindow.document.body===null}catch(e){return e.name==='SecurityError'}});expect(isolated).toBe(true);
 const mapping=JSON.parse(readFileSync(new URL('../../src/data/keyword-map.json',import.meta.url),'utf8'));
 for(const [route,ids] of Object.entries(mapping.reduce((a,k)=>{(a[k.route]??=[]).push(k.section);return a},{}))){await page.goto(route,{waitUntil:'domcontentloaded'});for(const id of new Set(ids))await expect(page.locator('[id="'+id+'"]')).toHaveCount(1)}
});

test('social profile and carousel previews show ordered panels',async({page})=>{
 await page.goto('/instagram-grid-maker/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();
 await expect(ed.getByText('3240 × 3240 px · 9 pieces')).toBeVisible({timeout:20000});
 await ed.getByRole('button',{name:'Profile mockup'}).click();await expect(ed.locator('.profile-grid img')).toHaveCount(9);await expect(ed.locator('.profile-grid figcaption').first()).toHaveText('9');
 await ed.getByRole('button',{name:'Carousel preview'}).click();await expect(ed.locator('.carousel-preview figcaption')).toHaveText('1/9');await ed.locator('.carousel-preview button').last().click();await expect(ed.locator('.carousel-preview figcaption')).toHaveText('2/9');
});

test('worker tile encoding preserves odd pixel dimensions',async({page})=>{
 await page.goto('/');const ed=page.frameLocator('iframe');
 await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();
 await ed.getByLabel('Columns',{exact:true}).fill('7');await expect(ed.getByText('1200 × 900 px · 21 pieces')).toBeVisible();
 await ed.getByTestId('generate').click();await expect(ed.getByText('21 files ready to save')).toBeVisible({timeout:30000});
 const ev=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sample_01_001.png'}).click();const png=readFileSync(await (await ev).path());expect(png.readUInt32BE(16)).toBe(171);expect(png.readUInt32BE(20)).toBe(300);
});

test('poster assembly preview shows sheets, and crop chain replays original',async({page})=>{
 await page.goto('/split-image-for-printing/');let ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.locator('.paper-map button')).toHaveCount(4);await ed.getByRole('button',{name:'R2 C2'}).click();await expect(ed.locator('.print-preview small')).toContainText('4/4');
 await page.goto('/crop-image/');ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px',{exact:true})).toBeVisible();await ed.getByLabel('Width (0 = all)',{exact:true}).fill('600');await ed.getByLabel('Height (0 = all)',{exact:true}).fill('300');await expect(ed.getByText('600 × 300 px',{exact:true})).toBeVisible();await ed.getByRole('button',{name:'Apply & continue to splitter'}).click();await expect(ed.getByText('600 × 300 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible();const ev=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sample_01_001.png'}).click();const png=readFileSync(await (await ev).path());expect(png.readUInt32BE(16)).toBe(200);expect(png.readUInt32BE(20)).toBe(100);
});
