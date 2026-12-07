import {test,expect} from '@playwright/test';

test('site and editor dark theme stay synchronized with storage disabled',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage disabled','SecurityError')}})});
 await page.goto('/');
 const ed=page.frameLocator('iframe'),siteTheme=page.getByRole('button',{name:'Toggle site theme',exact:true}),editorTheme=ed.getByRole('button',{name:'Toggle theme',exact:true});
 await expect(page.locator('.editor-shell')).toHaveAttribute('data-editor-state','ready',{timeout:20000});
 await siteTheme.click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(ed.locator('.app')).toHaveClass(/\bdark\b/);
 await expect(editorTheme).toHaveAttribute('aria-pressed','true');
 await editorTheme.click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect(siteTheme).toHaveAttribute('aria-pressed','false');
 await expect(ed.locator('.app')).not.toHaveClass(/\bdark\b/);
});
