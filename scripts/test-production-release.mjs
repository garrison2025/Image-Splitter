import fs from 'node:fs';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
const reviewPath='src/data/seo-review.json',reviewOriginal=fs.readFileSync(reviewPath),routes=JSON.parse(fs.readFileSync('src/data/routes.json','utf8')),review=JSON.parse(reviewOriginal),reportPath='test-results/seo-build.json',report=fs.readFileSync(reportPath),approved=['/','/es/','/split-image-in-3/'],held=routes.filter(r=>!approved.includes(r.route)).map(r=>r.route),origin='https://fixture.example';
const paths=[...routes.map(r=>'dist'+r.route+'index.html'),'dist/_headers','dist/robots.txt','dist/sitemap.xml',reportPath];
const originals=new Map(paths.map(p=>[p,fs.existsSync(p)?fs.readFileSync(p):null]));
const env={...process.env,SEO_RELEASE:'1',SITE_ORIGIN:origin};
function run(script,e){return spawnSync(process.execPath,[script],{env:e,encoding:'utf8'})}
function restore(){fs.writeFileSync(reviewPath,reviewOriginal);for(const [p,b] of originals){if(b===null)fs.rmSync(p,{force:true});else fs.writeFileSync(p,b)}}
try{
 const fail=run('scripts/apply-seo.mjs',env);assert.notEqual(fail.status,0,'Actual release without approvals must fail closed');
 fs.writeFileSync(reviewPath,JSON.stringify(review.map(r=>approved.includes(r.route)?{...r,status:'approved',reviewedAt:'2026-12-06',reason:'ISOLATED TEST FIXTURE, NOT PRODUCTION APPROVAL',evidence:['TEST FIXTURE']}: {...r,status:'pending'}),null,2));
 const result=run('scripts/apply-seo.mjs',env);assert.equal(result.status,0,result.stderr);
 const actual=JSON.parse(fs.readFileSync(reportPath));assert.deepEqual(actual.approved,approved.slice().sort((a,b)=>routes.findIndex(r=>r.route===a)-routes.findIndex(r=>r.route===b)));
 const seo=run('scripts/check-seo.mjs',env);assert.equal(seo.status,0,seo.stderr);
 for(const r of routes){const html=fs.readFileSync('dist'+r.route+'index.html','utf8');if(approved.includes(r.route)){assert(html.includes('content="index,follow"'));assert(!html.includes('data-preview-only'));assert(html.includes('href="'+origin+r.route+'"'));if(r.route==='/es/'||r.route==='/'){assert(html.includes('hreflang="en" href="'+origin+'/"'));assert(html.includes('hreflang="es" href="'+origin+'/es/"'))}else assert(!html.includes('hreflang='))}else{assert(html.includes('content="noindex,follow"'));assert(!html.includes('rel="canonical"'))}}
 const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');for(const r of held)assert(!sitemap.includes('<loc>'+origin+r+'</loc>'));
 const headers=fs.readFileSync('dist/_headers','utf8');assert(!headers.startsWith('/*\n  X-Robots-Tag: noindex'));for(const r of held)assert(headers.includes(r+'\n  X-Robots-Tag: noindex'));
 assert(headers.includes('/editor/*\n  X-Robots-Tag: noindex'));
 fs.writeFileSync('test-results/production-dry-run.json',JSON.stringify({status:'PASS',scope:'Fixture only. No real approval or deploy.',origin,approvedFixture:approved,heldCount:held.length,blockedWithoutApproval:true,realHtmlChecks:true},null,2)+'\n');
 console.log('Production dry-run PASS: 3 fixture-approved, 29 held; actual zero-approval release blocked');
}finally{restore()}
assert.deepEqual(fs.readFileSync(reviewPath),reviewOriginal);assert.deepEqual(fs.readFileSync(reportPath),report);assert(!fs.existsSync('dist/sitemap.xml'),'Preview sitemap must remain absent');console.log('Original review and preview build restored byte-for-byte');
