import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
const routes=JSON.parse(readFileSync(new URL('../../src/data/routes.json',import.meta.url),'utf8'));
const out='qa-evidence/visual-pages';
const variants=[{name:'desktop-light',width:1440,height:900,theme:'light'},{name:'mobile-dark',width:390,height:844,theme:'dark'}] as const;

for(const r of routes)test('visual evidence '+r.route,async({page})=>{
 const id=r.route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home';
 const dir=out+'/'+id;mkdirSync(dir,{recursive:true});
 for(const v of variants){
  await page.setViewportSize({width:v.width,height:v.height});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(theme=>{try{localStorage.setItem('slice-theme',theme)}catch{}},v.theme);
  await page.goto(r.route);
  // Set the intended variant explicitly, since init scripts from earlier variants can also run.
  const theme=page.locator('.theme-switch');
  if(await page.locator('html').getAttribute('data-theme')!==v.theme)await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',v.theme);
  await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','ready',{timeout:20000});
  const ed=page.frameLocator('iframe');
  await expect(ed.locator('html')).toHaveAttribute('data-theme',v.theme);
  await expect(ed.getByTestId('worked-example')).toBeVisible();
  await expect(ed.locator('.top .brand')).toBeHidden();
  await expect(ed.locator('.top .mode')).toBeVisible();
  const editorWidth=await ed.locator('html').evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth}));
  expect(editorWidth.scroll,r.route+' '+v.name+' editor width').toBeLessThanOrEqual(editorWidth.client+1);
  if(v.name==='mobile-dark'){
   for(const b of await ed.locator('.top .tools button').all()){
    const rect=await b.boundingBox();expect(rect?.width).toBeGreaterThanOrEqual(44);expect(rect?.height).toBeGreaterThanOrEqual(44);
   }
  }
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:dir+'/'+v.name+'.png',animations:'disabled'});
  const overflow=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  expect(overflow.scroll, r.route+' '+v.name+' document width').toBeLessThanOrEqual(overflow.width+1);
  await expect(page.locator('header .brand-mark')).toBeVisible();
  const icon=await page.locator('header .brand-mark').evaluate((el:HTMLImageElement)=>({src:el.getAttribute('src'),loaded:el.complete&&el.naturalWidth>0}));
  expect(icon).toEqual({src:'/brand/slice-v2.svg',loaded:true});
  if(['/', '/overlay-images/','/crop-image/','/split-image-for-printing/','/gif-splitter/','/es/'].includes(r.route)){
   await ed.getByTestId('worked-example').click();
   await expect(ed.getByTestId('generate')).toBeEnabled({timeout:20000});
   // Decode readiness is not paint readiness: the editor debounces canvas rendering.
   await expect(ed.getByTestId('canvas-status')).toContainText(/(?:px|DPI|ms)/,{timeout:20000});
   const canvas=ed.locator('.canvas-content > canvas');
   await expect(canvas).toBeVisible();
   await expect.poll(()=>canvas.evaluate((el:HTMLCanvasElement)=>{
    const ctx=el.getContext('2d');if(!ctx||!el.width||!el.height)return false;
    // These built-in example files have visible pixels; sample several interior positions.
    let visible=0;
    for(let y=1;y<=5;y++)for(let x=1;x<=5;x++){
     const pixel=ctx.getImageData(Math.min(el.width-1,Math.floor(el.width*x/6)),Math.min(el.height-1,Math.floor(el.height*y/6)),1,1).data;
     if(pixel[3]>0)visible++;
    }
    return visible>0;
   }),{timeout:20000,message:r.route+' example canvas must contain rendered pixels'}).toBe(true);
   await page.evaluate(()=>document.fonts.ready);
   await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.screenshot({path:dir+'/'+v.name+'-loaded.png',animations:'disabled'});
   await ed.getByRole('button',{name:/^(Clear|Limpiar)$/}).click();
   await expect(ed.getByTestId('worked-example')).toBeVisible();
  }
  // Inspect the content below the editor, not only the first viewport.
  const guide=page.locator('#settings-guide');
  await expect(guide.locator('.guide-topic').first()).toBeVisible();
  const navCard=page.locator('#choose-tool .choice-link').first();
  await expect(navCard).toBeVisible();
  await expect(navCard.locator('img')).toHaveAttribute('src',/^\/tools-icons\//);
  await expect(navCard.locator('.choice-description')).not.toBeEmpty();
  const card=navCard.locator('..');const linkBox=await navCard.boundingBox(),cardBox=await card.boundingBox();
  expect(linkBox?.width).toBeCloseTo(cardBox?.width??0,0);
  // Every complete grid row should fill the available width instead of leaving orphan columns.
  for(const grid of await page.locator('#choose-tool ul[data-count],#tools .tiles[data-count]').all()){
   const gaps=await grid.evaluate(el=>{
    const outer=el.getBoundingClientRect();const rows=new Map<number,{left:number,right:number}>();
    for(const child of Array.from(el.children)){
     const b=child.getBoundingClientRect();const key=Math.round(b.top);const r=rows.get(key);
     rows.set(key,r?{left:Math.min(r.left,b.left),right:Math.max(r.right,b.right)}:{left:b.left,right:b.right});
    }
    return [...rows.values()].map(r=>Math.max(Math.abs(r.left-outer.left),Math.abs(r.right-outer.right)));
   });
   for(const gap of gaps)expect(gap,r.route+' '+v.name+' balanced card row').toBeLessThanOrEqual(2);
  }
  const faq=page.locator('#faq details').first();
  await faq.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(faq).toHaveAttribute('open','');
  await expect(faq.locator('p')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(faq).not.toHaveAttribute('open','');
  if(['/', '/overlay-images/','/crop-image/','/split-image-for-printing/','/instagram-grid-maker/','/es/'].includes(r.route)){
   for(const [section,name] of [['#settings-guide','guide'],['#choose-tool','choices'],['#faq','faq'],['#tools','collection']]){
    await page.locator(section).evaluate(el=>el.scrollIntoView({block:'start'}));
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:dir+'/'+v.name+'-'+name+'.png',animations:'disabled'});
   }
  }
  if(r.route==='/'||r.route==='/es/'){
   await page.locator('#tools').scrollIntoViewIfNeeded();
   await page.screenshot({path:dir+'/'+v.name+'-tools.png',animations:'disabled'});
  }
 }
});
