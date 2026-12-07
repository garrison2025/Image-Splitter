import {test,expect} from '@playwright/test';

test('fit canvas preserves active piece selection mode',async({page})=>{
 await page.goto('/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 await expect(ed.getByTestId('generate')).toBeEnabled({timeout:20000});
 const selection=ed.getByRole('button',{name:'Select on canvas'});
 await selection.click();
 await expect(selection).toHaveAttribute('aria-pressed','true');
 await ed.getByRole('button',{name:'Zoom in',exact:true}).click();
 await expect(ed.getByRole('button',{name:'Fit canvas'})).toHaveText('125%');
 await ed.getByRole('button',{name:'Fit canvas'}).click();
 await expect(ed.getByRole('button',{name:'Fit canvas'})).toHaveText('100%');
 await expect(selection).toHaveAttribute('aria-pressed','true');
});

test('mobile canvas controls fit the viewport and have usable targets',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 await expect(ed.getByTestId('generate')).toBeAttached({timeout:20000});
 const zoom=ed.getByRole('button',{name:'Zoom in',exact:true});
 await expect(zoom).toBeEnabled({timeout:20000});
 const box=await zoom.boundingBox();
 expect(box).not.toBeNull();
 expect(box!.width).toBeGreaterThanOrEqual(44);
 expect(box!.height).toBeGreaterThanOrEqual(44);
 await zoom.click();
 await expect(ed.getByRole('button',{name:'Fit canvas'})).toHaveText('125%');
 await ed.getByRole('button',{name:'Fit canvas'}).click();
 await expect(ed.getByRole('button',{name:'Fit canvas'})).toHaveText('100%');
});
