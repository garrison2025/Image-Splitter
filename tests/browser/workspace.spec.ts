
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const routes=JSON.parse(readFileSync(new URL('../../src/data/routes.json',import.meta.url),'utf8'));
test('all 32 routes render real editor and unique title',async({page,request})=>{
 const titles=new Set<string>();for(const r of routes){const response=await request.get(r.route);expect(response.ok()).toBeTruthy();const html=await response.text();expect(html).toContain('noindex');expect(html).toContain(r.h1);expect(html).toContain('iframe');titles.add(r.title)}expect(titles.size).toBe(32);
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
 await expect(ed.getByText(/2 × 2 = 4 pages/)).toBeVisible();
 await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download poster.pdf'})).toBeVisible({timeout:20000});
 const event=page.waitForEvent('download');await ed.getByRole('button',{name:'Download poster.pdf'}).click();expect((await event).suggestedFilename()).toBe('poster.pdf');
});
test('merge, recolor and Spanish mobile workspace',async({page})=>{
 await page.goto('/merge-images/');let ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1800 × 900 px')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download composition.png'})).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.goto('/es/');ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Probar ejemplo original'}).click();await expect(ed.getByText('1200 × 900 px · 9 piezas')).toBeVisible();await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});
});
