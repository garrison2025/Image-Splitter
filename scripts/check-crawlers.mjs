import fs from 'node:fs';
const site=JSON.parse(fs.readFileSync('src/data/site.json','utf8'));
const examples=JSON.parse(fs.readFileSync('src/data/verified-examples.json','utf8'));
const agents=[
 {name:'Googlebot',purpose:'search'},
 {name:'Bingbot',purpose:'search'},
 {name:'OAI-SearchBot',purpose:'AI search'},
 {name:'GPTBot',purpose:'model development'},
 {name:'ChatGPT-User',purpose:'user-triggered retrieval'},
 {name:'ClaudeBot',purpose:'model development'},
 {name:'Claude-SearchBot',purpose:'AI search'},
 {name:'PerplexityBot',purpose:'AI search'},
 {name:'Googlebot-Image',purpose:'image search'}
];
// These are synthetic User-Agent requests, not verified provider IPs.
async function probe(agent,path,kind='html'){
 try{
  const r=await fetch(new URL(path,site.origin),{headers:{'User-Agent':agent},redirect:'manual',signal:AbortSignal.timeout(12000)}),type=r.headers.get('content-type')||'',challenge=r.headers.get('cf-mitigated')||null,robots=r.headers.get('x-robots-tag'),ok=r.status===200&&!challenge;
  if(kind==='image'){const data=new Uint8Array(await r.arrayBuffer());return{path,status:r.status,challenge,robots,contentType:type,pass:ok&&type.startsWith('image/png')&&data.length>8&&data[0]===137&&data[1]===80&&!/\bnoindex\b/i.test(robots||'')}}
  const body=await r.text();
  if(kind==='robots')return{path,status:r.status,challenge,robots,body:body.slice(0,10000),pass:ok&&body.trim()==='User-agent: *\nAllow: /\nSitemap: '+site.origin+'/sitemap.xml'};
  const canonical=body.includes('rel="canonical" href="'+site.origin+path+'"'),htmlNoindex=/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(body);
  return{path,status:r.status,challenge,robots,canonical,htmlNoindex,pass:ok&&canonical&&!htmlNoindex&&!/\bnoindex\b/i.test(robots||'')};
 }catch(e){return{path,error:e.cause?.code||e.message,pass:false}}
}
const pages=['/','/split-image-in-3/','/split-image-for-printing/','/es/'];
const results=await Promise.all(agents.map(async({name,purpose})=>{
 const robots=await probe(name,'/robots.txt','robots');
 const checks=await Promise.all(name==='Googlebot-Image'?[probe(name,examples.home.file,'image'),probe(name,examples['split-image-in-3'].file,'image')]:pages.map(p=>probe(name,p)));
 return{agent:name,purpose,robots,checks,pass:robots.pass&&checks.every(c=>c.pass)};
}));
const control=results.find(r=>r.agent==='Googlebot')?.robots;
const report={scope:'Synthetic User-Agent requests only; actual provider IP access, indexing, rankings and AI citations are not verified.',results,googleExtended:{kind:'robots.txt product token, no independent HTTP crawler',policy:control?.pass?'Allowed by the exact wildcard robots policy':'Review live robots policy',source:'https://developers.google.com/crawling/docs/google-extended'}};
console.log(JSON.stringify(report,null,2));
if(results.some(x=>!x.pass))console.warn('WARNING: one or more synthetic crawler access or robots policy checks need review.');
