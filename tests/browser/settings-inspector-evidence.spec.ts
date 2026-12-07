import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
const examples=['/','/split-image-for-printing/','/overlay-images/','/gif-splitter/','/brighten-image/','/es/crop-image/'];
const variants=[{name:'desktop-light',width:1440,height:900,theme:'light'},{name:'mobile-dark',width:390,height:844,theme:'dark'}];
for(const route of examples)test('settings inspector evidence '+route,async({page})=>{
 const dir='qa-evidence/settings-inspector/'+(route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home');mkdirSync(dir,{recursive:true});
 for(const v of variants){
  await page.setViewportSize({width:v.width,height:v.height});await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(theme=>{try{localStorage.setItem('slice-theme',theme)}catch{}},v.theme);
  await page.goto(route);
  if(await page.locator('html').getAttribute('data-theme')!==v.theme)await page.locator('.theme-switch').click();
  const ed=page.frameLocator('iframe');await expect(ed.locator('html')).toHaveAttribute('data-theme',v.theme);
  await ed.getByTestId('worked-example').click();await expect(ed.getByTestId('canvas-status')).toContainText(/(?:px|DPI|ms)/,{timeout:20000});
  const left=ed.locator('.left');const files=left.locator('[data-settings-kind=files]');const primary=left.locator('[data-settings-kind=primary]');
  await expect(files.locator('h3')).toBeVisible();await expect(primary.locator('h3.setting-heading')).toBeVisible();
  await primary.locator('h3.setting-heading').scrollIntoViewIfNeeded();await page.screenshot({path:dir+'/'+v.name+'-settings.png',animations:'disabled'});
  const width=await ed.locator('html').evaluate(el=>({w:el.clientWidth,s:el.scrollWidth}));expect(width.s).toBeLessThanOrEqual(width.w+1);
  if(v.name==='mobile-dark')await ed.locator('.mobile-panels button').nth(1).click();
  const output=ed.locator('.right .export-section');await expect(output.locator('h3')).toBeVisible();await expect(ed.getByTestId('generate')).toBeEnabled();
  await output.locator('h3').scrollIntoViewIfNeeded();await page.screenshot({path:dir+'/'+v.name+'-export.png',animations:'disabled'});
  if(v.name==='mobile-dark')await ed.locator('.mobile-panels button').first().click();
  await ed.getByRole('button',{name:/^(Clear|Limpiar)$/}).click();await expect(ed.getByTestId('worked-example')).toBeVisible();
 }
});
