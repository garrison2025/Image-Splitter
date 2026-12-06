import fs from 'node:fs';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
const reviewPath='src/data/seo-review.json',reviewOriginal=fs.readFileSync(reviewPath),routes=JSON.parse(fs.readFileSync('src/data/routes.json','utf8')),review=JSON.parse(reviewOriginal),reportPath='test-results/seo-build.json',report=fs.readFileSync(reportPath),approved=['/','/es/','/split-image-in-3/'],held=routes.filter(r=>!approved.includes(r.route)).map(r=>r.route),origin='https://fixture.example';
const paths=[...routes.map(r=>'dist'+r.route+'index.html'),'dist/_headers','dist/robots.txt','dist/sitemap.xml',reportPath];
const originals=new Map(paths.map(p=>[p,fs.existsSync(p)?fs.readFileSync(p):null]));
const env={...process.env,SEO_RELEASE:'1',SITE_ORIGIN:origin};
function run(script,e){return spawnSync(process.execPath,[script],{env:e,encoding:'utf8'})}
function restore(){fs.writeFileSync(reviewPath,reviewOriginal);for(const [p,b] of originals){if(b===null)fs.rmSync(p,{force:true});else fs.writeFileSync(p,b)}}
try{
 fs.writeFileSync(reviewPath,JSON.stringify(review.map(r=>({...r,status:'pending'})),null,2));
 const fail=run('scripts/apply-seo.mjs',env);assert.notEqual(fail.status,0,'Release with zero fixture approvals must fail closed');
 fs.writeFileSync(reviewPath,JSON.stringify(review.map(r=>approved.includes(r.route)?{...r,status:'approved',reviewedAt:'2026-12-06',reason:'ISOLATED TEST FIXTURE, NOT PRODUCTION APPROVAL',evidence:['TEST FIXTURE']}: {...r,status:'pending'}),null,2));
 const result=run('scripts/apply-seo.mjs',env);assert.equal(result.status,0,result.stderr);
 const actual=JSON.parse(fs.readFileSync(reportPath));assert.deepEqual(actual.approved,approved.slice().sort((a,b)=>routes.findIndex(r=>r.route===a)-routes.findIndex(r=>r.route===b)));
 const seo=run('scripts/check-seo.mjs',env);assert.equal(seo.status,0,seo.stderr);
 for(const r of routes){const html=fs.readFileSync('dist'+r.route+'index.html','utf8');if(approved.includes(r.route)){assert(html.includes('content="index,follow"'));assert(!html.includes('data-preview-only'));assert(html.includes('href="'+origin+r.route+'"'));if(r.route==='/es/'||r.route==='/'){assert(html.includes('hreflang="en" href="'+origin+'/"'));assert(html.includes('hreflang="es" href="'+origin+'/es/"'))}else assert(!html.includes('hreflang='))}else{assert(html.includes('content="noindex,follow"'));assert(!html.includes('rel="canonical"'))}}
 const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');for(const r of held)assert(!sitemap.includes('<loc>'+origin+r+'</loc>'));
 const headers=fs.readFileSync('dist/_headers','utf8');assert(!headers.startsWith('/*\n  X-Robots-Tag: noindex'));for(const r of held)assert(headers.includes(r+'\n  X-Robots-Tag: noindex'));
 assert(headers.includes('/editor/*\n  X-Robots-Tag: noindex'));
 fs.writeFileSync('test-results/production-dry-run.json',JSON.stringify({status:'PASS',scope:'Fixture only. No real approval or deploy.',origin,approvedFixture:approved,heldCount:held.length,blockedWithoutApproval:true,realHtmlChecks:true},null,2)+'\n');
 console.log('Production dry-run PASS: 3 fixture-approved, 29 held; zero-approval fixture blocked');
}finally{restore()}
assert.deepEqual(fs.readFileSync(reviewPath),reviewOriginal);assert.deepEqual(fs.readFileSync(reportPath),report);assert(!fs.existsSync('dist/sitemap.xml'),'Preview sitemap must remain absent');console.log('Original review and preview build restored byte-for-byte');
// Exercise the real approved route set against the confirmed domain, without deploying or mutating the original preview.
const site=JSON.parse(fs.readFileSync('src/data/site.json','utf8'));
try{
 const actualApproved=review.filter(r=>r.status==='approved').map(r=>r.route);
 if(actualApproved.length){
 const actualEnv={...process.env,SEO_RELEASE:'1',SITE_ORIGIN:site.origin};
 const result=run('scripts/apply-seo.mjs',actualEnv);assert.equal(result.status,0,result.stderr);
 const actual=JSON.parse(fs.readFileSync(reportPath));assert.deepEqual(actual.approved,routes.filter(r=>actualApproved.includes(r.route)).map(r=>r.route));
 const seo=run('scripts/check-seo.mjs',actualEnv);assert.equal(seo.status,0,seo.stderr);
 const map=fs.readFileSync('dist/sitemap.xml','utf8');assert.equal((map.match(/<loc>/g)||[]).length,actualApproved.length);
 assert(!map.includes('pages.dev'));assert(!map.includes('/editor/'));
 const {checkPageSEO,checkRobotsAndSitemap}=await import('./deployed-seo-policy.mjs');
 const {buildPolicy}=await import('./seo-policy.mjs');const policy=buildPolicy(routes,review,actualEnv);
 for(const r of routes){const html=fs.readFileSync('dist'+r.route+'index.html','utf8');checkPageSEO(html,new Headers(actualApproved.includes(r.route)?{}:{'x-robots-tag':'noindex, follow'}),routes,r.route,policy);}
 checkRobotsAndSitemap(fs.readFileSync('dist/robots.txt','utf8'),map,policy,routes);
 fs.writeFileSync('test-results/actual-production-dry-run.json',JSON.stringify({status:'PASS',scope:'Actual reviewed route set; local build only, NOT deployed',origin:site.origin,approved:actualApproved},null,2)+'\n');
 console.log('Actual domain production dry-run PASS:',actualApproved.length,'reviewed pages; not deployed');
 }
}finally{restore()}
assert.deepEqual(fs.readFileSync(reviewPath),reviewOriginal);assert.deepEqual(fs.readFileSync(reportPath),report);assert(!fs.existsSync('dist/sitemap.xml'),'Preview sitemap must remain absent');
