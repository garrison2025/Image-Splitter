import {test,expect} from '@playwright/test';

test('layer stack exposes selected, hidden and locked states',async({page})=>{
 await page.goto('/overlay-images/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 await expect(ed.getByTestId('generate')).toBeEnabled({timeout:20000});
 const row=ed.locator('[data-stack-layer="i1"]');
 await expect(row.locator('.layer-select')).toHaveAttribute('aria-pressed','true');
 const lock=row.getByRole('button',{name:'Lock layer 1',exact:true});
 await lock.click();
 await expect(row).toHaveAttribute('data-locked','true');
 await expect(ed.locator('.layer-status')).toContainText('Locked layer');
 await expect(ed.getByRole('slider',{name:'Opacity · 1',exact:true})).toBeDisabled();
 await row.getByRole('button',{name:'Toggle layer visibility 1',exact:true}).click();
 await expect(row).toHaveAttribute('data-visible','false');
 await expect(row.locator('.layer-select')).toContainText('Hidden');
 await lock.click();
 await expect(row).toHaveAttribute('data-locked','false');
});

test('new text layer becomes the selected layer',async({page})=>{
 await page.goto('/overlay-images/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 await expect(ed.getByTestId('generate')).toBeEnabled({timeout:20000});
 await ed.getByRole('button',{name:'Add text layer',exact:false}).click();
 await expect(ed.locator('.unified-stack .layer-select[aria-pressed="true"]')).toHaveCount(1);
 await expect(ed.locator('.unified-stack .layer-select[aria-pressed="true"]')).toContainText('New text');
});
