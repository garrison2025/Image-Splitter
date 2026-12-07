import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildPolicy} from './seo-policy.mjs';
import {assertScriptPolicy} from './script-policy.mjs';
import {checkRenderedContent,checkPageSEO,checkRobotsAndSitemap} from './deployed-seo-policy.mjs';
const site=JSON.parse(fs.readFileSync('src/data/site.json','utf8'));
const base=new URL(process.argv[2]||site.origin);assert(base.protocol==='https:'&&base.pathname==='/'&&!base.search&&!base.hash&&!base.username&&!base.password,'Use an HTTPS origin only');
const origin=base.origin,results=[];const expected=process.argv[3]||'';if(expected)assert(/^[0-9a-f]{40}$/i.test(expected),'Expected full commit SHA');
const routes=JSON.parse(fs.readFileSync('src/data/routes.json','utf8'));
const production=!process.argv.includes('--preview');const review=JSON.parse(fs.readFileSync('src/data/seo-review.json','utf8'));
const policy=buildPolicy(routes,review,{preview:!production});
if(production)assert.equal(origin,site.origin,'Production verification must use the canonical domain');
function checkHeaders(h,path){assert.match(h.get('content-security-policy')||'',/default-src 'self'/,path+' missing CSP');assert.match(h.get('content-security-policy')||'',/frame-ancestors 'self'/);assert.equal(h.get('x-content-type-options'),'nosniff');assert.equal(h.get('referrer-policy'),'no-referrer')}
async function get(path){const res=await fetch(new URL(path,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(res.status,200,path+' HTTP '+res.status);return res}
let build=null;try{const res=await fetch(new URL('/build-info.json',origin),{cache:'no-store',signal:AbortSignal.timeout(15000)});if(res.ok&&res.headers.get('content-type')?.includes('json'))build=await res.json()}catch(e){if(expected)throw e}
if(build){assert.match(build.id,/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/);console.log('Deployed build ID:',build.id,'commit:',build.commit);if(expected)assert.equal(build.commit,expected,'Deployment commit differs')}else{assert(!expected,'Build identity missing; cannot verify requested commit');console.log('Legacy deployment: commit identity unavailable')}
function checkIdentity(html,path){if(build)assert(html.includes('name="slice-build" content="'+build.id+'"'),path+' build identity mismatch')}
for(const path of ['/', '/es/', '/split-image-for-printing/', '/editor/']){
 const res=await get(path),h=res.headers,html=await res.text();checkIdentity(html,path);
 assert.match(h.get('content-security-policy')||'',/default-src 'self'/,path+' missing CSP');assert.match(h.get('content-security-policy')||'',/frame-ancestors 'self'/);
 assert.equal(h.get('x-content-type-options'),'nosniff');assert.equal(h.get('referrer-policy'),'no-referrer');assertScriptPolicy(h.get('content-security-policy'),html,path);
 if(path==='/editor/'||!production){assert.match(h.get('x-robots-tag')||'',/noindex/);assert.match(html,/noindex/)}
 if(path==='/editor/')assert.match(html,/http-equiv="Content-Security-Policy"/);else assert.match(html,/data-editor-src="\/editor\//);
 results.push({path,status:res.status,robots:h.get('x-robots-tag'),csp:true});
}
for(const path of ['/brand/slice-v2.svg','/brand/favicon-32-v2.png','/favicon.ico','/site.webmanifest']){const res=await get(path);assert((await res.arrayBuffer()).byteLength>0,path+' empty');results.push({path,status:res.status})}
const robots=await (await get('/robots.txt')).text();const sitemapResponse=await fetch(new URL('/sitemap.xml',origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});let map=null;if(production){assert.equal(sitemapResponse.status,200,'Production sitemap status');map=await sitemapResponse.text()}else assert.equal(sitemapResponse.status,404,'Preview sitemap must return 404');
checkRobotsAndSitemap(robots,map,policy,routes);
const verifiedExamples=JSON.parse(fs.readFileSync('src/data/verified-examples.json','utf8'));for(const r of routes){const page=await get(r.route),html=await page.text();checkIdentity(html,r.route);checkHeaders(page.headers,r.route);assertScriptPolicy(page.headers.get('content-security-policy'),html,r.route);checkPageSEO(html,page.headers,routes,r.route,policy);checkRenderedContent(html,r);assert(html.includes('id="choose-tool"'),r.route+' missing intent navigation');const id=r.route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home',v=verifiedExamples[id];if(v){assert(html.includes(v.file),r.route+' example missing');if(r.route==='/discord-banner-size/'||r.route==='/instagram-grid-maker/'||r.route==='/instagram-carousel-splitter/')assert(html.includes('id="platform-reference"'),r.route+' official reference missing');if(r.route.endsWith('/split-image-for-printing/'))assert(html.includes('id="poster-calculation"'),r.route+' print calculation missing');const res=await get(v.file);assert.equal(createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex'),v.sha256,r.route+' deployed example hash mismatch')}}
for(const path of ['/about/','/contact/','/privacy/','/terms/','/cookies/']){const res=await get(path);checkHeaders(res.headers,path);assert.match(res.headers.get('x-robots-tag')||'',/noindex/);const html=await res.text();assert.match(html,/noindex/);assertScriptPolicy(res.headers.get('content-security-policy'),html,path);if(path==='/contact/'){const info={rawMailto:html.includes('mailto:'+site.contact),visibleAddress:html.includes(site.contact),obfuscationMarker:/data-cfemail|\/cdn-cgi\/l\/email-protection|email-decode\.min\.js/i.test(html),cacheControl:res.headers.get('cache-control')};console.log('Public contact delivery:',JSON.stringify(info));assert(info.rawMailto,path+' configured support address missing');assert(info.visibleAddress,path+' configured visible address missing');assert(!info.obfuscationMarker,path+' unexpected email transform');assert.match(info.cacheControl||'',/\bno-transform\b/,path+' missing no-transform')}}
{
 for(const [from,to] of [['/image-splitter/','/'],['/split-image/','/'],['/split-image-to-pdf/','/split-image-for-printing/'],['/es/split-image-to-pdf/','/es/split-image-for-printing/'],['/tiktok-banner-splitter/','/tiktok-banner-maker/']]){const res=await fetch(new URL(from,origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(res.status,301,from+' alias status');assert.equal(new URL(res.headers.get('location'),origin).href,new URL(to,origin).href,from+' alias target')}
 const missing=await fetch(new URL('/__slice_nonexistent_release_probe__/',origin),{redirect:'manual',signal:AbortSignal.timeout(15000)});assert.equal(missing.status,404,'Unknown route must return real 404');const html=await missing.text();assert.match(html,/noindex/);assertScriptPolicy(missing.headers.get('content-security-policy'),html,'404');
}
console.table(results);console.log('Remote HTTP, 32 route SEO states, robots, sitemap, legal noindex, redirect, 404 and asset checks passed; not visual, real Google index, hostname redirect or ad-isolation verification');
