import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {buildPolicy} from './seo-policy.mjs';
import {checkPageSEO,checkRobotsAndSitemap} from './deployed-seo-policy.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const routes=read('src/data/routes.json'),site=read('src/data/site.json'),reviewPath='src/data/seo-review.json',review=read(reviewPath),reportPath='test-results/seo-build.json';
const originalReview=fs.readFileSync(reviewPath),originalReport=fs.readFileSync(reportPath);
const files=[...routes.map(r=>'dist'+r.route+'index.html'),'dist/contact/index.html','dist/_headers','dist/robots.txt','dist/sitemap.xml',reportPath];
const originals=new Map(files.map(p=>[p,fs.existsSync(p)?fs.readFileSync(p):null]));
function restore(){fs.writeFileSync(reviewPath,originalReview);for(const [p,b] of originals){if(b===null)fs.rmSync(p,{force:true});else fs.writeFileSync(p,b)}}
function verify(policy){
 const report=read(reportPath);assert.deepEqual(report.approved,policy.approved);assert.equal(report.release,policy.release);
 for(const r of routes){const html=fs.readFileSync('dist'+r.route+'index.html','utf8'),headers=new Headers(policy.approved.includes(r.route)?{}:{'x-robots-tag':'noindex, follow'});checkPageSEO(html,headers,routes,r.route,policy)}
 const robots=fs.readFileSync('dist/robots.txt','utf8'),map=fs.existsSync('dist/sitemap.xml')?fs.readFileSync('dist/sitemap.xml','utf8'):null;
 checkRobotsAndSitemap(robots,map,policy,routes);
 const headers=fs.readFileSync('dist/_headers','utf8');assert(headers.includes('Content-Security-Policy:'));assert(!headers.includes("script-src 'self' 'unsafe-inline'"));
 if(policy.release){assert(headers.includes('/editor/*\n  X-Robots-Tag: noindex'));assert(!map.includes('pages.dev'));assert(!map.includes('/editor/'))}else assert(headers.startsWith('/*\n  X-Robots-Tag: noindex'));
}
const policy=buildPolicy(routes,review);verify(policy);
assert.equal(policy.origin,site.origin);assert(policy.approved.length>0);
console.log('Default build verified:',policy.approved.length,'approved pages, no manual variables');
try{
 for(const r of routes){const key=r.route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home';fs.copyFileSync('test-results/raw-seo/'+key+'.html','dist'+r.route+'index.html')}
 const env={...process.env,CF_PAGES_BRANCH:'qa-preview'};
 const result=spawnSync(process.execPath,['scripts/apply-seo.mjs'],{env,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
 verify(buildPolicy(routes,review,{preview:true}));
 console.log('Non-main Pages preview: all routes noindex, no sitemap');
}finally{restore()}
assert.deepEqual(fs.readFileSync(reviewPath),originalReview);assert.deepEqual(fs.readFileSync(reportPath),originalReport);
verify(policy);
fs.rmSync('test-results/raw-seo',{recursive:true,force:true});
fs.writeFileSync('test-results/production-dry-run.json',JSON.stringify({status:'PASS',scope:'Default canonical production and automatic branch preview',origin:site.origin,approved:policy.approved},null,2)+'\n');
