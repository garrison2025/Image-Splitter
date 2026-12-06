import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {headerCsp} from '../../scripts/script-policy.mjs';
test('built first-party CSP allows workspace but rejects injected unapproved scripts',async({page})=>{
 const csp=headerCsp(readFileSync('dist/_headers','utf8'));
 // Astro's local preview does not apply Cloudflare _headers. Apply the built header to actual documents for this test.
 await page.route('**/*',async route=>{if(route.request().resourceType()!=='document')return route.continue();const response=await route.fetch();await route.fulfill({response,headers:{...response.headers(),'content-security-policy':csp}})});
 await page.goto('/');const ed=page.frameLocator('iframe');
 await expect(ed.getByRole('button',{name:'Try an original sample'})).toBeVisible({timeout:20000});
 await page.evaluate(()=>{window.__unapprovedExecuted=false;window.__blockedScript=false;document.addEventListener('securitypolicyviolation',e=>{if(e.effectiveDirective.startsWith('script-src'))window.__blockedScript=true});const s=document.createElement('script');s.textContent='window.__unapprovedExecuted=true';document.head.appendChild(s)});
 await expect.poll(()=>page.evaluate(()=>window.__blockedScript)).toBe(true);expect(await page.evaluate(()=>window.__unapprovedExecuted)).toBe(false);
 await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.locator('.output-item')).toHaveCount(9);
});
