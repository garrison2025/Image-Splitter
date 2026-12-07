import assert from 'node:assert/strict';
import {alternates,sitemap,exampleImage} from './seo-policy.mjs';

 // Normalize the small set of HTML entities used by the static renderer.
const decodeText=value=>String(value).replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(m,k)=>{
 const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
 if(k[0]!=='#')return named[k.toLowerCase()]??m;
 const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);
 return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;
}).replace(/\s+/g,' ').trim();
function attr(tag,name){return tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')','i'))?.slice(1).find(v=>v!==undefined)}
export function checkRenderedContent(html,r){
 const label=r.route+' rendered content';
 const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];assert(head,label+' missing head');
 const exact=(values,expected,field)=>{assert.equal(values.length,1,label+' '+field+' count');assert.equal(decodeText(values[0]),decodeText(expected),label+' '+field+' value')};
 const htmlTags=[...html.matchAll(/<html\b[^>]*>/gi)].map(m=>m[0]);
 exact(htmlTags.map(t=>attr(t,'lang')||''),r.lang,'language');
 exact([...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(m=>m[1]),r.title,'title');
 const descriptions=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).filter(t=>attr(t,'name')?.toLowerCase()==='description');
 exact(descriptions.map(t=>attr(t,'content')||''),r.description,'description');
 exact([...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>m[1].replace(/<[^>]*>/g,'')),r.h1,'H1');
}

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
