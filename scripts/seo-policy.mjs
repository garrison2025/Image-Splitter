// Fail-closed SEO publication policy.
import site from '../src/data/site.json' with {type:'json'};
import verifiedExamples from '../src/data/verified-examples.json' with {type:'json'};
export function exampleImage(route){const v=verifiedExamples[route.replace(/^\/|\/$/g,'').replaceAll('/','-')||'home'];return v?.kind==='png'?v.file:null}
export function productionOrigin(value){
 const u=new URL(value||'');if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||/\.(pages\.dev|invalid|test|localhost)$/.test(u.hostname)||u.hostname==='localhost'||!u.hostname.includes('.')||u.hostname.startsWith('www.')||/^[\d.]+$/.test(u.hostname))throw Error('SEO release requires the final HTTPS custom domain, without a path');return u.origin;
}
// Cloudflare supplies CF_PAGES_BRANCH automatically; no custom environment variables.
export function isPreviewBuild(env=process.env){return !!env.CF_PAGES_BRANCH&&env.CF_PAGES_BRANCH!=='main'}
export function buildPolicy(routes,review,{preview=false,origin:canonicalOrigin=site.origin}={}){
 const release=!preview,seen=new Set(),byRoute=new Map();
 if(review.length!==routes.length)throw Error('Every product route needs a review record');
 for(const item of review){
  if(!routes.some(r=>r.route===item.route)||seen.has(item.route)||!['pending','hold','approved'].includes(item.status))throw Error('Invalid SEO review record '+item.route);
  seen.add(item.route);if(item.status!=='pending'&&(!/^\d{4}-\d{2}-\d{2}$/.test(item.reviewedAt||'')||!item.reason?.trim()||!Array.isArray(item.evidence)||!item.evidence.length))throw Error('Review evidence required: '+item.route);byRoute.set(item.route,item);
 }
 if(!release)return {release:false,origin:null,approved:[]};
 const origin=productionOrigin(canonicalOrigin);const approved=routes.filter(r=>byRoute.get(r.route).status==='approved').map(r=>r.route);
 if(!approved.length)throw Error('SEO release blocked: zero reviewed and approved routes');
 return {release,origin,approved};
}
export function alternates(routes,approved,route){
 const r=routes.find(x=>x.route===route);if(!r||!approved.includes(route))return [];
 const other=r.lang==='es'?route.replace(/^\/es/,''):'/es'+route;const counterpart=routes.find(x=>x.route===other&&x.lang!==r.lang);
 if(!counterpart||!approved.includes(other))return [];
 const en=r.lang==='en'?route:other,es=r.lang==='es'?route:other;return [['en',en],['es',es],['x-default',en]];
}
function assertImageRule(url,origin){if(!url.startsWith(origin+'/verified-examples/')||!/^\/verified-examples\/[a-z0-9-]+\/preview(?:-[a-f0-9]{12})?\.png$/.test(new URL(url).pathname))throw Error('Unexpected public preview path '+url)}
export function robotsHeaders(template,routes,policy){
 if(!policy.release)return template;
 const h=template.replace(/^  X-Robots-Tag: noindex, follow[ \t]*\r?\n/m,'');
 const blocked=[...routes.filter(r=>!policy.approved.includes(r.route)).map(r=>r.route),'/about/','/contact/','/privacy/','/terms/','/cookies/','/404','/404.html','/editor/','/editor/*'];
 // Pages expects one rule per path. Merge additional headers into existing blocks.
 const blocks=new Map();for(const block of h.trim().split(/\r?\n\s*\r?\n/)){const [path,...lines]=block.split(/\r?\n/);if(blocks.has(path))throw Error('Duplicate header path: '+path);blocks.set(path,lines)}
 for(const p of [...blocked,site.previewOrigin+'/*','https://www.'+new URL(site.origin).hostname+'/*']){const lines=blocks.get(p)||[];if(!lines.some(s=>/^\s+X-Robots-Tag:/i.test(s)))lines.push('  X-Robots-Tag: noindex, follow');blocks.set(p,lines)}
 // Detach an inherited/default noindex only for verified public PNGs of approved routes on the apex.
 // Exact absolute URLs keep editor, held assets and duplicate/preview hosts untouched.
 for(const image of new Set(policy.approved.map(exampleImage).filter(Boolean))){const p=policy.origin+image;assertImageRule(p,policy.origin);blocks.set(p,['  ! X-Robots-Tag']);}
 if(blocks.size>100)throw Error('Cloudflare Pages header rule budget exceeded');
 return [...blocks].map(([p,lines])=>[p,...lines].join('\n')).join('\n\n')+'\n';
}
export const xml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
export function sitemap(routes,policy){
 if(!policy.release)return null;
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+routes.filter(r=>policy.approved.includes(r.route)).map(r=>'  <url><loc>'+xml(policy.origin+r.route)+'</loc>'+alternates(routes,policy.approved,r.route).map(([lang,p])=>'<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+xml(policy.origin+p)+'"/>').join('')+(exampleImage(r.route)?'<image:image><image:loc>'+xml(policy.origin+exampleImage(r.route))+'</image:loc></image:image>':'')+'</url>').join('\n')+'\n</urlset>\n';
}
export function metadata(routes,r,policy){
 if(!policy.release||!policy.approved.includes(r.route))return '';
 const url=policy.origin+r.route,home=r.lang==='es'?'/es/':'/';
 const graph=[{'@type':'WebApplication','@id':url+'#app',name:r.h1,url,description:r.description,inLanguage:r.lang,applicationCategory:'MultimediaApplication',operatingSystem:'Any',browserRequirements:'JavaScript and a supported modern browser',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}}];
 graph[0].isPartOf={'@id':policy.origin+'/#website'};
 const image=exampleImage(r.route);if(image)graph[0].image={'@type':'ImageObject',contentUrl:policy.origin+image,width:600,height:320,caption:r.lang==='es'?'Vista reducida del resultado real de '+r.h1:'Scaled preview of actual '+r.h1+' output'};
 if(r.route==='/')graph.push({'@type':'WebSite','@id':policy.origin+'/#website',url:policy.origin+'/',name:site.name,alternateName:['ImageSplitterLab','Splitter Lab'],inLanguage:['en','es']});
 if(r.route!==home)graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:r.lang==='es'?'Herramientas':'All tools',item:policy.origin+home},{'@type':'ListItem',position:2,name:r.h1,item:url}]});
 return '<link rel="canonical" href="'+xml(url)+'"/><meta property="og:url" content="'+xml(url)+'"/><meta name="twitter:title" content="'+xml(r.title)+'"/><meta name="twitter:description" content="'+xml(r.description)+'"/>'+alternates(routes,policy.approved,r.route).map(([lang,p])=>'<link rel="alternate" hreflang="'+lang+'" href="'+xml(policy.origin+p)+'"/>').join('')+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+'</script>';
}
