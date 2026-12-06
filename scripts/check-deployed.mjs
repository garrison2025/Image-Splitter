import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=new URL(process.argv[2]||'https://image-splitter-a39.pages.dev/');assert(base.protocol==='https:'&&base.pathname==='/'&&!base.search&&!base.hash&&!base.username&&!base.password,'Use an HTTPS origin only');
const origin=base.origin,results=[];const expected=process.argv[3]||'';if(expected)assert(/^[0-9a-f]{40}$/i.test(expected),'Expected full commit SHA');
const routes=JSON.parse(fs.readFileSync('src/data/routes.json','utf8'));
async function get(path){const res=await fetch(new URL(path,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(res.status,200,path+' HTTP '+res.status);return res}
let build=null;try{const res=await fetch(new URL('/build-info.json',origin),{cache:'no-store',signal:AbortSignal.timeout(15000)});if(res.ok&&res.headers.get('content-type')?.includes('json'))build=await res.json()}catch(e){if(expected)throw e}
if(build){assert.match(build.id,/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/);console.log('Deployed build ID:',build.id,'commit:',build.commit);if(expected)assert.equal(build.commit,expected,'Deployment commit differs')}else{assert(!expected,'Build identity missing; cannot verify requested commit');console.log('Legacy deployment: commit identity unavailable')}
function checkIdentity(html,path){if(build)assert(html.includes('name="slice-build" content="'+build.id+'"'),path+' build identity mismatch')}
for(const path of ['/', '/es/', '/split-image-for-printing/', '/editor/']){
 const res=await get(path),h=res.headers,html=await res.text();checkIdentity(html,path);
 assert.match(h.get('content-security-policy')||'',/default-src 'self'/,path+' missing CSP');assert.match(h.get('content-security-policy')||'',/frame-ancestors 'self'/);
 assert.equal(h.get('x-content-type-options'),'nosniff');assert.equal(h.get('referrer-policy'),'no-referrer');
 if(path==='/editor/'||base.hostname.endsWith('.pages.dev')){assert.match(h.get('x-robots-tag')||'',/noindex/);assert.match(html,/noindex/)}
 if(path==='/editor/')assert.match(html,/http-equiv="Content-Security-Policy"/);else assert.match(html,/data-editor-src="\/editor\//);
 results.push({path,status:res.status,robots:h.get('x-robots-tag'),csp:true});
}
for(const path of ['/brand/slice-v2.svg','/brand/favicon-32-v2.png','/favicon.ico','/site.webmanifest']){const res=await get(path);assert((await res.arrayBuffer()).byteLength>0,path+' empty');results.push({path,status:res.status})}
if(base.hostname.endsWith('.pages.dev')){const res=await fetch(new URL('/robots.txt',origin),{signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);assert(!(await res.text()).includes('Sitemap:'));for(const r of routes){const page=await get(r.route);assert.match(page.headers.get('x-robots-tag')||'',/noindex/);const html=await page.text();assert.match(html,/content="noindex,follow"/);checkIdentity(html,r.route)}}
if(base.hostname.endsWith('.pages.dev')){
 for(const [from,to] of [['/image-splitter/','/'],['/split-image/','/'],['/split-image-to-pdf/','/split-image-for-printing/'],['/es/split-image-to-pdf/','/es/split-image-for-printing/'],['/tiktok-banner-splitter/','/tiktok-banner-maker/']]){const res=await fetch(new URL(from,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(res.status,301,from+' alias status');assert.equal(new URL(res.headers.get('location'),origin).href,new URL(to,origin).href,from+' alias target')}
 const missing=await fetch(new URL('/__slice_nonexistent_release_probe__/',origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(missing.status,404,'Unknown route must return real 404');assert.match(await missing.text(),/noindex/);
}
console.table(results);console.log('Remote HTTP, redirect, 404 and asset checks passed; not visual or ad-isolation verification');
