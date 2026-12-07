import test from 'node:test';import assert from 'node:assert/strict';import {checkRenderedContent,checkPageSEO,checkRobotsAndSitemap} from '../scripts/deployed-seo-policy.mjs';import {metadata,sitemap} from '../scripts/seo-policy.mjs';
const routes=[{route:'/',lang:'en',title:'Split',h1:'Split',description:'Split locally'},{route:'/es/',lang:'es',title:'Dividir',h1:'Dividir',description:'Dividir localmente'}],policy={release:true,origin:'https://example.com',approved:['/','/es/']},held={release:false,origin:null,approved:[]};
const page=(r,p)=>'<meta name="robots" content="'+(p.approved.includes(r.route)?'index,follow':'noindex,follow')+'"/>'+metadata(routes,r,p),noindex=new Headers({'X-Robots-Tag':'noindex, follow'}),index=new Headers();
test('remote SEO checks exact canonical, alternate pairs, robots and JSON-LD',()=>{checkPageSEO(page(routes[0],policy),index,routes,'/',policy);assert.throws(()=>checkPageSEO(page(routes[0],policy),noindex,routes,'/',policy),/X-Robots-Tag/);assert.throws(()=>checkPageSEO(page(routes[0],policy).replace('href="https://example.com/"','href="https://wrong.example/"'),index,routes,'/',policy),/canonical/);assert.throws(()=>checkPageSEO(page(routes[0],policy).replace('hreflang="es"','hreflang="fr"'),index,routes,'/',policy),/alternates/);checkPageSEO(page(routes[1],held),noindex,routes,'/es/',held);assert.throws(()=>checkPageSEO(page(routes[1],held),index,routes,'/es/',held),/X-Robots-Tag/)});
test('remote robots and sitemap must match approved routes exactly',()=>{checkRobotsAndSitemap('User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n',sitemap(routes,policy),policy,routes);assert.throws(()=>checkRobotsAndSitemap('User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n','<urlset/>',policy,routes),/Sitemap differs/);checkRobotsAndSitemap('User-agent: *\nAllow: /\n',null,held,routes);assert.throws(()=>checkRobotsAndSitemap('User-agent: *\nDisallow: /\n',null,held,routes),/blocks/);assert.throws(()=>checkRobotsAndSitemap('User-agent: *\nAllow: /\n','<urlset/>',held,routes),/Preview exposes/)});

test('rendered SEO rejects wrong route content, duplicate tags and language drift',()=>{
 const r={route:'/es/',lang:'es',title:'Dividir & editar',description:'Imágenes “locales”',h1:'Dividir imágenes'};
 const html='<html lang="es"><head><title>Dividir &amp; editar</title><meta content="Imágenes “locales”" name="description"></head><body><h1>Dividir <span>imágenes</span></h1><svg><title>Icon</title></svg></body></html>';
 checkRenderedContent(html,r);
 assert.throws(()=>checkRenderedContent(html.replace('lang="es"','lang="en"'),r),/language value/);
 assert.throws(()=>checkRenderedContent(html.replace('Dividir &amp; editar','Wrong tool'),r),/title value/);
 assert.throws(()=>checkRenderedContent(html.replace('</head>','<meta name="description" content="Other"></head>'),r),/description count/);
 assert.throws(()=>checkRenderedContent(html.replace('</body>','<h1>Another</h1></body>'),r),/H1 count/);
 assert.throws(()=>checkRenderedContent(html.replace('Imágenes “locales”','Wrong description'),r),/description value/);
});
