import assert from 'node:assert/strict';
import {alternates,sitemap,exampleImage} from './seo-policy.mjs';
const noindex=v=>/\bnoindex\b/i.test(v||'');
export function checkPageSEO(html,headers,routes,route,policy){
 const approved=policy.release&&policy.approved.includes(route),label=route+' SEO';
 const robot=html.match(/<meta\s+name="robots"\s+content="([^"]+)"/g)||[];
 assert.equal(robot.length,1,label+' robots count');
 assert.equal(robot[0].includes(approved?'content="index,follow"':'content="noindex,follow"'),true,label+' robots state');
 assert.equal(noindex(headers.get('x-robots-tag')),!approved,label+' X-Robots-Tag');
 const canonicals=[...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(canonicals,approved?[policy.origin+route]:[],label+' canonical');
 const actual=[...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/g)].map(m=>[m[1],m[2]]).sort((a,b)=>a[0].localeCompare(b[0]));
 const expected=alternates(routes,policy.approved,route).map(([lang,path])=>[lang,policy.origin+path]).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.deepEqual(actual,expected,label+' reciprocal alternates');
 const ld=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
 if(approved){assert.equal(ld.length,1,label+' JSON-LD count');const graph=JSON.parse(ld[0][1])['@graph'];assert(graph?.some(n=>n['@type']==='WebApplication'&&n.url===policy.origin+route),label+' application URL');if(route==='/')assert(graph.some(n=>n['@type']==='WebSite'&&n.url===policy.origin+'/'&&n.name==='Image Splitter Lab'),label+' WebSite name and URL');const image=exampleImage(route);if(image){assert.equal(graph.find(n=>n['@type']==='WebApplication').image?.contentUrl,policy.origin+image,label+' actual output image');if(policy.origin==='https://imagesplitterlab.com')assert(html.includes('property="og:image" content="'+policy.origin+image+'"'),label+' actual share image')}assert(!html.includes('data-preview-only'),label+' preview copy')}else assert.equal(ld.length,0,label+' held structured data');
}
export function checkRobotsAndSitemap(robots,map,policy,routes){
 const entries=robots.split(/\r?\n/).filter(s=>/^\s*Sitemap:/i.test(s)).map(s=>s.replace(/^\s*Sitemap:\s*/i,'').trim());
 assert.deepEqual(entries,policy.release?[policy.origin+'/sitemap.xml']:[],'robots sitemap directive');
 assert(!/^\s*Disallow:\s*\/\s*$/im.test(robots),'robots blocks all paths');
 if(policy.release){assert(typeof map==='string','sitemap missing');assert.equal(map.trim(),sitemap(routes,policy).trim(),'Sitemap differs from approved route set and hreflang')}
 else assert.equal(map,null,'Preview exposes a sitemap');
}
