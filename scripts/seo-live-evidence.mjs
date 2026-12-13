import {createHash} from 'node:crypto';
// Extract evidence from already validated deployed HTML.
export function pageEvidence(route,response,html){
 const matches=re=>[...html.matchAll(re)].map(m=>m[1]);
 const schema=matches(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
 return {route,http_status:response.status,final_url:response.url,
 title:html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'',
 description:html.match(/<meta name="description" content="([^"]*)"/i)?.[1]||'',
 h1:matches(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi).map(x=>x.trim()),
 canonical:matches(/<link rel="canonical" href="([^"]*)"/gi),
 robots_meta:[...matches(/<meta name="(?:robots|googlebot)" content="([^"]*)"/gi),response.headers.get('x-robots-tag')||''].filter(Boolean),
 html_lang:html.match(/<html\b[^>]*lang="([^"]+)"/i)?.[1]||'',
 hreflang:[...html.matchAll(/<link\b[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/gi)].map(m=>({code:m[1],href:m[2]})),
 schema_count:schema.length,schema_sha256:createHash('sha256').update(JSON.stringify(schema)).digest('hex')};
}
export function liveEvidence(origin,approved,rows,xml,expected,actual){
 const urls=new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
 const pages=rows.map(p=>({...p,sitemap_listed:urls.has(origin+p.route)}));
 const complete=approved.length>0&&pages.length===approved.length&&new Set(pages.map(p=>p.route)).size===approved.length&&urls.size===approved.length&&pages.every(p=>approved.includes(p.route)&&p.http_status===200&&p.final_url===origin+p.route&&p.canonical.length===1&&p.canonical[0]===origin+p.route&&p.robots_meta.length&&!p.robots_meta.some(v=>/\bnoindex\b/i.test(v))&&p.sitemap_listed);
 return {kind:'seo-live',production:origin,status:complete&&expected&&expected===actual?'PASS':'PARTIAL',pages,scope:'Completed existing approved-route live diagnostic; exact commit; not actual indexing'};
}
