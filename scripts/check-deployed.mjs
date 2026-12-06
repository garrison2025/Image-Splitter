import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL(process.argv[2]||'https://image-splitter-a39.pages.dev/');assert(base.protocol==='https:'&&base.pathname==='/'&&!base.search&&!base.hash&&!base.username&&!base.password,'Use an HTTPS origin only');
const origin=base.origin,results=[];
const routes=JSON.parse(fs.readFileSync('src/data/routes.json','utf8'));
async function get(path){const res=await fetch(new URL(path,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(res.status,200,path+' HTTP '+res.status);return res}
for(const path of ['/', '/es/', '/split-image-for-printing/', '/editor/']){
 const res=await get(path),h=res.headers,html=await res.text();
 assert.match(h.get('content-security-policy')||'',/default-src 'self'/,path+' missing CSP');assert.match(h.get('content-security-policy')||'',/frame-ancestors 'self'/);
 assert.equal(h.get('x-content-type-options'),'nosniff');assert.equal(h.get('referrer-policy'),'no-referrer');
 if(path==='/editor/'||base.hostname.endsWith('.pages.dev')){assert.match(h.get('x-robots-tag')||'',/noindex/);assert.match(html,/noindex/)}
 if(path==='/editor/')assert.match(html,/http-equiv="Content-Security-Policy"/);else assert.match(html,/data-editor-src="\/editor\//);
 results.push({path,status:res.status,robots:h.get('x-robots-tag'),csp:true});
}
for(const path of ['/brand/slice-v2.svg','/brand/favicon-32-v2.png','/favicon.ico','/site.webmanifest']){const res=await get(path);assert((await res.arrayBuffer()).byteLength>0,path+' empty');results.push({path,status:res.status})}
if(base.hostname.endsWith('.pages.dev')){const res=await fetch(new URL('/robots.txt',origin),{signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);assert(!(await res.text()).includes('Sitemap:'));for(const r of routes){const page=await get(r.route);assert.match(page.headers.get('x-robots-tag')||'',/noindex/);assert.match(await page.text(),/content="noindex,follow"/)}}
console.table(results);console.log('Remote HTTP and asset checks passed; not visual or ad-isolation verification');
