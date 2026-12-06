import {test,expect} from '@playwright/test';

const imageFiles=(count:number)=>Array.from({length:count},(_,i)=>({name:'extra-'+i+'.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR9sAAAAASUVORK5CYII=','base64')}));

for(const [route,limit,count,spanish] of [['/',20,21,false],['/merge-images/',8,9,false],['/split-screen-photo/',2,3,false],['/es/split-image-for-printing/',1,2,true]] as const){
 test('reject excessive import without changing workspace '+route,async({page})=>{
  await page.goto(route);
  const ed=page.frameLocator('iframe');
  await expect(ed.getByTestId('source-capacity')).toContainText(String(limit));
  await ed.getByTestId('worked-example').click();
  await expect(ed.getByTestId('generate')).toBeEnabled({timeout:20000});
  const names=ed.locator('.file-group .file-list .file > span');
  const before=await names.allTextContents();
  expect(before.length).toBeGreaterThan(0);
  await ed.locator('input[type="file"][multiple]').setInputFiles(imageFiles(count));
  const warning=ed.getByTestId('import-capacity-warning');
  await expect(warning).toContainText(spanish?'no se importó ningún archivo':'no files imported');
  await expect(names).toHaveText(before);
  await expect(ed.getByTestId('generate')).toBeEnabled();
  await warning.getByRole('button',{name:spanish?'Cerrar':'Dismiss'}).click();
  await expect(warning).toHaveCount(0);
 });
}

test('clipboard over-capacity does not silently truncate',async({page})=>{
 await page.goto('/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 await expect(ed.getByTestId('generate')).toBeEnabled({timeout:20000});
 const names=ed.locator('.file-group .file-list .file > span');
 const before=await names.allTextContents();
 const frame=page.frames().find(f=>f.url().includes('/editor/'));
 expect(frame).toBeTruthy();
 await frame!.evaluate(()=>{
  const data=new DataTransfer();
  for(let i=0;i<21;i++)data.items.add(new File(['unused'],i+'.png',{type:'image/png'}));
  window.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
 });
 await expect(ed.getByTestId('import-capacity-warning')).toContainText('21 selected in total');
 await expect(names).toHaveText(before);
});
