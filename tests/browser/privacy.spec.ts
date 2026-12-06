import {test,expect} from '@playwright/test';
test('editor policy blocks inline script execution and external connections',async({page})=>{
 await page.goto('/');const ed=page.frameLocator('iframe');await expect(ed.getByRole('button',{name:'Try an original sample'})).toBeVisible();
 const checks=await ed.locator('html').evaluate(async()=>{const violations=[];const listener=e=>violations.push(e.violatedDirective);document.addEventListener('securitypolicyviolation',listener);
 try{const script=document.createElement('script');script.textContent='window.__sliceInlineExecuted=true';document.head.append(script);script.remove();let connectionBlocked=false;
 try{await fetch('https://slice-security-probe.invalid/',{mode:'no-cors'})}catch{connectionBlocked=true}
 await new Promise(r=>setTimeout(r,100));return {inlineRan:window.__sliceInlineExecuted===true,connectionBlocked,violations}}finally{document.removeEventListener('securitypolicyviolation',listener)}});expect(checks.inlineRan).toBe(false);expect(checks.connectionBlocked).toBe(true);expect(checks.violations.some(v=>v.startsWith('script-src'))).toBe(true);expect(checks.violations).toContain('connect-src');
 await ed.getByRole('button',{name:'Try an original sample'}).click();await expect(ed.getByText('1200 × 900 px · 9 pieces')).toBeVisible();await ed.getByTestId('generate').click();await expect(ed.getByText('9 files ready to save')).toBeVisible();
});
