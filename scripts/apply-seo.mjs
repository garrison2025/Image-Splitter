import fs from 'node:fs';import assert from 'node:assert/strict';
import {buildPolicy,isPreviewBuild,robotsHeaders,sitemap,metadata} from './seo-policy.mjs';
import {buildScriptHeader,htmlEntries} from './script-policy.mjs';
import {protectContact} from './contact-html.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),routes=read('src/data/routes.json'),review=read('src/data/seo-review.json'),policy=buildPolicy(routes,review,{preview:isPreviewBuild()});
if(process.env.GITHUB_ACTIONS==='true'&&!isPreviewBuild()){
 fs.mkdirSync('test-results/raw-seo',{recursive:true});
 for(const r of routes){const key=r.route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home';fs.copyFileSync('dist'+r.route+'index.html','test-results/raw-seo/'+key+'.html')}
}
for(const r of routes){
 const file='dist'+r.route+'index.html',html=fs.readFileSync(file,'utf8');
 assert(html.includes('<meta name="robots" content="noindex,follow"'),r.route+' must start noindex');
 if(!policy.approved.includes(r.route))continue;
 const updated=html.replace(/<link rel="canonical"[^>]*>/g,'').replace(/(<meta name="robots" content=")noindex,follow/,'$1index,follow').replace(/<span\b[^>]*data-preview-only(?:=""|="true")?[^>]*>[\s\S]*?<\/span>/g,'').replace(/<p\b[^>]*data-preview-only(?:=""|="true")?[^>]*>[\s\S]*?<\/p>/g,'').replace('</head>',metadata(routes,r,policy)+'</head>');
 assert(updated!==html);fs.writeFileSync(file,updated);
}
const contactFile='dist/contact/index.html';
fs.writeFileSync(contactFile,protectContact(fs.readFileSync(contactFile,'utf8'),read('src/data/site.json').contact));
const map=sitemap(routes,policy),robots='User-agent: *\nAllow: /\n';
fs.writeFileSync('dist/_headers',buildScriptHeader(robotsHeaders(fs.readFileSync('public/_headers','utf8'),routes,policy),htmlEntries()));
fs.writeFileSync('dist/robots.txt',robots+(map?'Sitemap: '+policy.origin+'/sitemap.xml\n':''));
if(map)fs.writeFileSync('dist/sitemap.xml',map);else fs.rmSync('dist/sitemap.xml',{force:true});
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/seo-build.json',JSON.stringify({release:policy.release,origin:policy.origin,approved:policy.approved,held:routes.filter(r=>!policy.approved.includes(r.route)).map(r=>r.route)},null,2));
console.log(policy.release?'SEO release: '+policy.approved.length+' reviewed product routes':'SEO preview: all product routes remain noindex; sitemap omitted');
