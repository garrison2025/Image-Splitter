import {test,expect} from '@playwright/test';

test('clearing the workspace restores idle status and removes previous output',async({page})=>{
 await page.goto('/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 const generate=ed.getByTestId('generate');
 await expect(generate).toBeEnabled({timeout:20000});
 await generate.click();
 await expect(ed.locator('.output-item')).toHaveCount(9,{timeout:25000});
 await ed.getByRole('button',{name:'Clear',exact:true}).click();
 await expect(ed.locator('.status')).toContainText('Ready to import');
 await expect(ed.locator('.output-item')).toHaveCount(0);
 await expect(generate).toBeDisabled();
 await ed.getByTestId('worked-example').click();
 await expect(generate).toBeEnabled({timeout:20000});
});

test('malformed settings cannot destroy or block an existing workspace',async({page})=>{
 await page.goto('/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 const generate=ed.getByTestId('generate');
 await expect(generate).toBeEnabled({timeout:20000});
 await generate.click();
 await expect(ed.locator('.output-item')).toHaveCount(9,{timeout:25000});
 await ed.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{broken')});
 await expect(ed.locator('.workspace-toast')).toContainText('Settings not loaded');
 await expect(ed.locator('.output-item')).toHaveCount(9);
 await expect(generate).toBeEnabled();
});

test('Spanish invalid settings preserve an existing editable image',async({page})=>{
 await page.goto('/es/');
 const ed=page.frameLocator('iframe');
 await ed.getByTestId('worked-example').click();
 const generate=ed.getByTestId('generate');
 await expect(generate).toBeEnabled({timeout:20000});
 await ed.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"schemaVersion":999}')});
 await expect(ed.locator('.workspace-toast')).toContainText('Ajustes no cargados');
 await expect(generate).toBeEnabled();
});
