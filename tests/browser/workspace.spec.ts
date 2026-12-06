
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {createRequire} from 'node:module';
import {gifLoop} from '../../editor/src/advanced.mjs';
const require=createRequire(import.meta.url);const {parseGIF,decompressFrames}=require('gifuct-js');const {GIFEncoder}=require('gifenc');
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

test('single-project editor resolves same-origin path and renders all mapped anchors',async({page})=>{
 await page.goto('/');const ed=page.frameLocator('iframe');await expect(ed.getByRole('button',{name:'Try an original sample'})).toBeVisible();
 const url=new URL(await page.locator('iframe').getAttribute('src'),'http://localhost:4173');expect(url.origin).toBe('http://localhost:4173');expect(url.pathname).toBe('/editor/');await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','ready');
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
 await page.goto('/split-image-for-printing/');let ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.locator('.paper-map button')).toHaveCount(4);await ed.getByRole('button',{name:'R2 C2'}).click();await expect(ed.getByTestId('poster-sheet-status')).toContainText('4/4');
 await page.goto('/crop-image/');ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px',{exact:true})).toBeVisible();await ed.getByLabel('Width (0 = all)',{exact:true}).fill('600');await ed.getByLabel('Height (0 = all)',{exact:true}).fill('300');await expect(ed.getByText('600 × 300 px',{exact:true})).toBeVisible();await ed.getByRole('button',{name:'Apply & continue to splitter'}).click();await expect(ed.getByText('600 × 300 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible();const ev=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sample_01_001.png'}).click();const png=readFileSync(await (await ev).path());expect(png.readUInt32BE(16)).toBe(200);expect(png.readUInt32BE(20)).toBe(100);
});

test('actual animated GIF upload, frame extraction and split preserve dimensions and timing',async({page})=>{
 const enc=GIFEncoder();const palette=[[0,0,0],[255,0,0],[0,255,0],[0,0,255]];
 for(let f=0;f<3;f++){const a=new Uint8Array(12*8);for(let y=2;y<6;y++)for(let x=1+f;x<8+f;x++)a[y*12+x]=f+1;enc.writeFrame(a,12,8,{palette,delay:[100,200,150][f],repeat:3,transparent:true,transparentIndex:0,dispose:2})}enc.finish();
 await page.goto('/gif-splitter/');const ed=page.frameLocator('iframe');await ed.locator('input[type=file][accept="image/gif"]').setInputFiles({name:'animated.gif',mimeType:'image/gif',buffer:Buffer.from(enc.bytes())});await expect(ed.getByText('3 frames · 450 ms')).toBeVisible({timeout:20000});
 await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download frame_001.png'})).toBeVisible();
 const ev1=page.waitForEvent('download');await ed.getByRole('button',{name:'Download frame_001.png'}).click();const png=readFileSync(await (await ev1).path());expect(png.readUInt32BE(16)).toBe(12);expect(png.readUInt32BE(20)).toBe(8);
 await ed.getByLabel('Output',{exact:true}).selectOption('tiles');await ed.getByLabel('Columns',{exact:true}).fill('2');await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download animation_01.gif'})).toBeVisible({timeout:20000});
 const ev2=page.waitForEvent('download');await ed.getByRole('button',{name:'Download animation_01.gif'}).click();const out=readFileSync(await (await ev2).path());const raw=out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength);const parsed=parseGIF(raw);const frames=decompressFrames(parsed,true);expect(parsed.lsd.width).toBe(6);expect(parsed.lsd.height).toBe(8);expect(frames.map(f=>f.delay)).toEqual([100,200,150]);expect(gifLoop(out)).toBe(3);expect(frames[0].patch[3]).toBe(0);
});
test('sprite output trims transparency and records actual offsets',async({page})=>{
 await page.goto('/');const ed=page.frameLocator('iframe');const bytes=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=16;c.height=8;const g=c.getContext('2d');g.fillStyle='#f00';g.fillRect(2,1,3,4);return c.toDataURL().split(',')[1]});
 await ed.locator('input[type=file][accept*="image/png"]').setInputFiles({name:'sprite.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')});await expect(ed.getByText('16 × 8 px · 9 pieces')).toBeVisible();await ed.getByLabel('Mode',{exact:true}).selectOption('sprite');await ed.getByLabel('Tile width',{exact:true}).fill('8');await ed.getByLabel('Tile height',{exact:true}).fill('8');await ed.getByLabel('Skip empty transparent cells').check();await ed.getByLabel('Trim transparent borders').check();await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download sprite_01_001.png'})).toBeVisible();const ev=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sprite_01_001.png'}).click();const png=readFileSync(await (await ev).path());expect(png.readUInt32BE(16)).toBe(3);expect(png.readUInt32BE(20)).toBe(4);const ev2=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sprite-coordinates.json'}).click();const data=JSON.parse(readFileSync(await (await ev2).path(),'utf8'));expect(data.frames).toHaveLength(1);expect(data.frames[0].trim).toEqual({x:2,y:1,w:3,h:4});
});

test('editor handshake prevents recursive embedding when URL is misconfigured',async({page})=>{await page.route('http://localhost:4173/',async route=>{const res=await route.fetch();const body=(await res.text()).replace(/data-editor-src="\/editor\/[^"\n]*"/,'data-editor-src="/"');await route.fulfill({response:res,body})});await page.goto('/');await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','error');await expect(page.getByText('Image editor unavailable')).toBeVisible();expect(await page.locator('iframe').getAttribute('src')).toBeNull()});

test('standalone editor is in the same static build and does not embed the main site',async({page,request})=>{const r=await request.get('/editor/');expect(r.ok()).toBeTruthy();expect(await r.text()).toContain('noindex,nofollow');await page.goto('/editor/?mode=split');await expect(page.getByRole('button',{name:'Try an original sample'})).toBeVisible();await expect(page.locator('iframe')).toHaveCount(0)});

test('desktop workspace has no outer editor scrollbar and settings remain reachable',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','ready');const f=page.frameLocator('iframe');await expect(f.getByRole('button',{name:'Try an original sample'})).toBeVisible();
 const dimensions=await f.locator('.app').evaluate(el=>({height:el.clientHeight,viewport:innerHeight,scroll:document.documentElement.scrollHeight}));expect(dimensions.height).toBeLessThanOrEqual(dimensions.viewport+2);expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport+2);
 await f.getByLabel('Vertical guides (px)').fill('400, 800');await f.getByRole('button',{name:'Try an original sample'}).click();await expect(f.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await page.screenshot({path:'test-results/workspace-refresh-desktop.png',fullPage:true});
});

test('crop selection can be dragged and exported at the resulting exact dimensions',async({page})=>{
 await page.goto('/crop-image/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px',{exact:true})).toBeVisible();
 const c=ed.locator('canvas.selection-canvas');await c.scrollIntoViewIfNeeded();await c.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));await page.locator('iframe').evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));let box=await c.boundingBox();expect(box).toBeTruthy();const pos={x:Math.round(box.width*.25),y:Math.round(box.height*.25)};await c.hover({position:pos});box=await c.boundingBox();const start={x:box.x+pos.x,y:box.y+pos.y},end={x:box.x+box.width*.65,y:box.y+box.height*.65};const viewport=page.viewportSize();expect(start.y).toBeGreaterThanOrEqual(0);expect(end.y).toBeLessThan(viewport.height);await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:8});await page.mouse.up();await expect.poll(async()=>Number(await ed.getByLabel('Width (0 = all)',{exact:true}).inputValue())).toBeGreaterThan(0);const w=Number(await ed.getByLabel('Width (0 = all)',{exact:true}).inputValue()),h=Number(await ed.getByLabel('Height (0 = all)',{exact:true}).inputValue());expect(w).toBeGreaterThan(0);expect(w).toBeLessThan(1200);expect(h).toBeGreaterThan(0);expect(h).toBeLessThan(900);await ed.getByRole('button',{name:'Preview result'}).click();await expect(ed.getByText(w+' × '+h+' px',{exact:true})).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download sample_01.png'})).toBeVisible();const ev=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sample_01.png'}).click();const png=readFileSync(await (await ev).path());expect(png.readUInt32BE(16)).toBe(w);expect(png.readUInt32BE(20)).toBe(h);
});

test('studio shows real tile previews, selection state and reduced-motion preferences',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByTestId('tile-list').locator('.tile-thumb')).toHaveCount(9);
 const first=ed.getByTestId('tile-list').locator('.tile').first();await expect(first).toHaveClass(/tile-selected/);await first.locator('input').uncheck();await expect(first).not.toHaveClass(/tile-selected/);
 expect(await ed.locator('.image-arrived').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 await ed.getByTestId('generate').click();await expect(ed.getByText('8 files ready to save')).toBeVisible({timeout:20000});await expect(ed.locator('.status-check')).toBeVisible();
 const download=page.waitForEvent('download');await ed.getByRole('button',{name:'Download sample_01_002.png'}).click();await download;await expect(ed.locator('.workspace-toast')).toContainText('Download requested:');
 await ed.getByRole('button',{name:'Toggle theme'}).click();await expect(ed.locator('.app')).toHaveClass(/dark/);await page.reload();await expect(page.frameLocator('iframe').locator('.app')).toHaveClass(/dark/);await page.frameLocator('iframe').getByRole('button',{name:'Toggle theme'}).click();
 await page.screenshot({path:'test-results/studio-motion-reduced.png',fullPage:true});
});

test('searchable tool library preserves files and mobile panel switch reaches output',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();
 await ed.getByRole('button',{name:'Find a tool'}).click();await expect(ed.getByRole('dialog')).toBeVisible();await ed.getByRole('textbox',{name:'Search tools'}).fill('half');await ed.getByRole('button',{name:'Split in half',exact:false}).click();await expect(ed.getByRole('dialog')).not.toBeVisible();await expect(ed.getByText('1200 × 900 px · 2 pieces')).toBeVisible();
 await ed.locator('.mobile-panels').getByRole('button',{name:/Output/}).click();await expect(ed.locator('.left')).not.toBeVisible();await expect(ed.locator('.right')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('2 files ready to save')).toBeVisible({timeout:20000});await page.screenshot({path:'test-results/mobile-output-panel.png',fullPage:true});
});

test('independent layers change exported composition and lock controls',async({page})=>{
 await page.goto('/overlay-images/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.locator('.layer-row')).toHaveCount(2);await expect(ed.getByLabel('Opacity · 1')).toBeVisible();await ed.getByLabel('Opacity · 1').fill('100');await ed.getByRole('button',{name:'Lock layer 1'}).click();await expect(ed.getByLabel('Opacity · 1')).toBeDisabled();await ed.getByRole('button',{name:'Lock layer 1'}).click();await ed.getByRole('button',{name:'Toggle layer visibility 1'}).click();await expect(ed.getByRole('button',{name:'Toggle layer visibility 1'})).toHaveAttribute('aria-pressed','false');await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download composition.png'})).toBeVisible();
 const ev=page.waitForEvent('download');await ed.getByRole('button',{name:'Download composition.png'}).click();const png=readFileSync(await (await ev).path());expect(png.readUInt32BE(16)).toBe(1200);expect(png.readUInt32BE(20)).toBe(900);const hidden=png.toString('base64');await ed.getByRole('button',{name:'Toggle layer visibility 1'}).click();await ed.getByTestId('generate').click();await expect(ed.getByRole('button',{name:'Download composition.png'})).toBeVisible();const ev2=page.waitForEvent('download');await ed.getByRole('button',{name:'Download composition.png'}).click();const shown=readFileSync(await (await ev2).path()).toString('base64');const different=await page.evaluate(async ([a,b])=>{async function pixels(v){const bytes=Uint8Array.from(atob(v),c=>c.charCodeAt(0)),im=await createImageBitmap(new Blob([bytes],{type:'image/png'})),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);im.close();return g.getImageData(0,0,c.width,c.height).data}const aa=await pixels(a),bb=await pixels(b);return aa.some((v,i)=>v!==bb[i])},[hidden,shown]);expect(different).toBe(true);
});
test('viewport zoom is independent of output and fit resets it',async({page})=>{
 await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible();const c=ed.locator('canvas').first();const before=await c.evaluate(e=>e.clientWidth);await ed.getByRole('button',{name:'Zoom in'}).click();await expect.poll(()=>c.evaluate(e=>e.clientWidth)).toBeGreaterThan(before);await expect(ed.getByText('9 files ready to save')).toBeVisible();await ed.getByRole('button',{name:'Pan canvas'}).click();await expect(ed.getByRole('button',{name:'Pan canvas'})).toHaveAttribute('aria-pressed','true');await ed.getByRole('button',{name:'Fit canvas'}).click();await expect(ed.getByRole('button',{name:'Fit canvas'})).toHaveText('100%');await ed.getByRole('button',{name:'Toggle theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await ed.getByRole('button',{name:'Toggle theme'}).click();
});

test('direct layer movement uses source coordinates and keyboard undo',async({page})=>{
 await page.goto('/overlay-images/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.locator('.layer-glyph img')).toHaveCount(2);await expect(ed.locator('.layer-bounds')).toBeVisible();const c=ed.locator('canvas').first();await c.scrollIntoViewIfNeeded();await c.hover({position:{x:Math.round((await c.boundingBox()).width/2),y:Math.round((await c.boundingBox()).height/2)}});const box=await c.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width*.65,box.y+box.height*.6,{steps:6});await page.mouse.up();await expect.poll(async()=>Number(await ed.getByLabel('X % · 1').inputValue())).toBeGreaterThan(50);await ed.getByRole('button',{name:'Undo',exact:true}).click();await expect(ed.getByLabel('X % · 1')).toHaveValue('50');
});
test('site theme syncs across workspace and localized routes without horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'Toggle site theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.frameLocator('iframe').locator('.app')).toHaveClass(/dark/);for(const route of ['/crop-image/','/es/','/es/split-image-for-printing/']){await page.goto(route);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','ready');expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),route+' main page overflow').toBeLessThanOrEqual(2)}await page.getByRole('button',{name:'Cambiar tema del sitio'}).click();await expect(page.frameLocator('iframe').locator('.app')).not.toHaveClass(/dark/);
});

test('all 32 product pages fit the four required viewport widths',async({page})=>{
 test.setTimeout(240000);
 await page.addInitScript(()=>{if(window.top===window)localStorage.setItem('slice-theme',innerWidth===390?'dark':'light')});
 const failures=[];for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});for(const r of routes){
   await page.goto(r.route);await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','ready');
   const main=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const a=e.getBoundingClientRect();return a.width&&a.right>innerWidth+2&&getComputedStyle(e).position!=='fixed'}).slice(0,5).map(e=>e.tagName+'.'+String(e.className).slice(0,70))}));
   const editor=await page.frameLocator('iframe').locator('.app').evaluate(e=>({overflow:document.documentElement.scrollWidth-innerWidth,appWidth:e.scrollWidth,viewport:innerWidth}));
   if(main.overflow>2||editor.overflow>2||editor.appWidth>editor.viewport+2)failures.push({route:r.route,width,main,editor});
   await expect(page.locator('.page-jump a')).toHaveCount(5);await expect(page.locator('html')).toHaveAttribute('data-theme',width===390?'dark':'light');
   if(width===390){const importButton=page.frameLocator('iframe').getByRole('button',{name:r.lang==='es'?'Abrir imágenes':'Open images',exact:false});await expect(importButton).toBeVisible();const bounds=await importButton.boundingBox();expect(bounds.y+bounds.height,r.route+' upload must be inside an 844px mobile first screen').toBeLessThanOrEqual(844)}
   if(width===390||width===1440){const slug=r.route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home';await page.screenshot({path:'test-results/route-visuals/'+slug+'-'+width+'.png',animations:'disabled'})}
  }
 }expect(failures,JSON.stringify(failures,null,2)).toEqual([]);
});
test('normal image tools do not load GIF or PDF codec chunks before use',async({page})=>{
 const js=[];page.on('request',r=>{if(r.url().includes('/editor/assets/')&&r.url().endsWith('.js'))js.push(r.url())});await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible();expect(js.some(u=>/\/gif-[^/]+\.js$/.test(u))).toBe(false);expect(js.some(u=>/\/index-[^/]+\.js$/.test(u)&&u!==js[0])).toBe(false);
});

test('large image color preview stays bounded and exports original dimensions',async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width:1440,height:900});await page.goto('/invert-image-colors/');
 const ed=page.frameLocator('iframe');const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=5000;c.height=4000;const g=c.getContext('2d');g.fillStyle='rgb(10,100,240)';g.fillRect(0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1]});
 await ed.locator('input[type=file][accept*="image/png"]').setInputFiles({name:'large.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});
 await expect(ed.getByText(/5000 × 4000 px · Preview highlights clipped/)).toBeVisible({timeout:30000});expect(await ed.locator('canvas').first().evaluate(c=>Math.max(c.width,c.height))).toBeLessThanOrEqual(1200);
 await ed.getByTestId('generate').click();const btn=ed.getByRole('button',{name:'Download large_01.png'});await expect(btn).toBeVisible({timeout:45000});const event=page.waitForEvent('download');await btn.click();const png=readFileSync(await (await event).path());expect(png.readUInt32BE(16)).toBe(5000);expect(png.readUInt32BE(20)).toBe(4000);
 const pixel=await page.evaluate(async b=>{const im=await createImageBitmap(new Blob([Uint8Array.from(atob(b),v=>v.charCodeAt(0))],{type:'image/png'}),0,0,1,1);const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(im,0,0);im.close();return [...g.getImageData(0,0,1,1).data]},png.toString('base64'));expect(pixel).toEqual([245,155,15,255]);
});
test('native image decoder fallback works without createImageBitmap',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'createImageBitmap',{value:undefined,configurable:true})});await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible({timeout:20000});
});

test('output groups stay readable and ZIP action is reachable',async({page})=>{
 await page.setViewportSize({width:1280,height:900});await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible();
 const list=ed.getByTestId('tile-list');expect(await list.evaluate(e=>e.clientHeight)).toBeGreaterThanOrEqual(120);const dl=ed.locator('.download-section');await expect(dl).toBeVisible();await dl.getByRole('button',{name:'Prepare ZIP'}).click();await expect(ed.getByRole('button',{name:'Download images.zip'})).toBeVisible();
 await page.screenshot({path:'test-results/output-panel-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});await ed.locator('.mobile-panels').getByRole('button',{name:/Output/}).click();await expect(dl).toBeVisible();await page.screenshot({path:'test-results/output-panel-mobile.png',fullPage:true});
});

test('undo and redo restore applied edit chain and tool',async({page})=>{await page.goto('/crop-image/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px',{exact:true})).toBeVisible();await ed.getByLabel('Width (0 = all)',{exact:true}).fill('600');await ed.getByLabel('Height (0 = all)',{exact:true}).fill('300');await ed.getByRole('button',{name:'Apply & continue to splitter'}).click();await expect(ed.getByText('600 × 300 px · 9 pieces')).toBeVisible();await ed.getByRole('button',{name:'Undo',exact:true}).click();await expect(ed.getByLabel('Width (0 = all)',{exact:true})).toHaveValue('600');await expect(ed.getByText('600 × 300 px',{exact:true})).toBeVisible();await ed.getByRole('button',{name:'Redo',exact:true}).click();await expect(ed.getByText('600 × 300 px · 9 pieces')).toBeVisible()});

test('poster export runs in worker and fallback preserves real page geometry',async({browser})=>{const run=async fallback=>{const page=await browser.newPage();try{await page.addInitScript(f=>{window.__posterWorker=0;if(f){Object.defineProperty(window,'Worker',{value:undefined,configurable:true});return}const original=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){if(m.operation==='poster')window.__posterWorker++;return original.call(this,m,...args)}},fallback);await page.goto('/split-image-for-printing/');const ed=page.frameLocator('iframe');await ed.getByTestId('worked-example').click();await expect(ed.getByText(/3 × 2 = 6 pages/)).toBeVisible();await ed.getByTestId('generate').click();const b=ed.getByRole('button',{name:'Download poster.pdf'});await expect(b).toBeVisible({timeout:30000});const event=page.waitForEvent('download');await b.click();const pdf=await PDFDocument.load(readFileSync(await(await event).path()));if(!fallback)expect(await ed.locator('html').evaluate(()=>window.__posterWorker)).toBe(1);return pdf.getPages().map(p=>[p.getWidth(),p.getHeight()])}finally{await page.close()}};const a=await run(false),b=await run(true);expect(a).toHaveLength(6);expect(a).toEqual(b)});

test('poster independent margins and target DPI keep exact sheet count and media boxes',async({page})=>{await page.goto('/split-image-for-printing/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText(/2 × 2 = 4 pages/)).toBeVisible();await ed.getByLabel('Independent margins',{exact:true}).check();await ed.getByLabel('Left mm',{exact:true}).fill('12');await ed.getByLabel('Right mm',{exact:true}).fill('8');await ed.getByLabel('Top mm',{exact:true}).fill('15');await ed.getByLabel('Bottom mm',{exact:true}).fill('5');await ed.getByLabel('Independent overlap',{exact:true}).check();await ed.getByLabel('Target DPI (0 = original)',{exact:true}).fill('150');await expect(ed.getByText(/150 target DPI/)).toBeVisible();await expect(ed.getByText(/2 × 2 = 4 pages/)).toBeVisible();await ed.getByTestId('generate').click();const b=ed.getByRole('button',{name:'Download poster.pdf'});await expect(b).toBeVisible({timeout:30000});const event=page.waitForEvent('download');await b.click();const pdf=await PDFDocument.load(readFileSync(await(await event).path()));expect(pdf.getPageCount()).toBe(4);expect(pdf.getPage(0).getWidth()).toBeCloseTo(595.28,1);expect(pdf.getPage(0).getHeight()).toBeCloseTo(841.89,1)});

test('canvas box selection produces only the selected tiles and reassembled preview',async({page})=>{await page.goto('/');const ed=page.frameLocator('iframe');await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByRole('button',{name:'Select on canvas',exact:true}).click();const c=ed.locator('canvas').first();await c.scrollIntoViewIfNeeded();await c.hover({position:{x:20,y:20}});const b=await c.boundingBox();await page.mouse.move(b.x+b.width*.05,b.y+b.height*.05);await page.mouse.down();await page.mouse.move(b.x+b.width*.60,b.y+b.height*.60,{steps:6});await page.mouse.up();await expect(ed.getByTestId('tile-list').getByRole('checkbox',{checked:true})).toHaveCount(4);await ed.getByRole('button',{name:'Reassembled',exact:true}).click();await expect(ed.getByText('Selected source pieces, before file encoding')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.locator('.output-item')).toHaveCount(4)});
