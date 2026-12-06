import fs from 'node:fs';
const site=JSON.parse(fs.readFileSync('src/data/site.json','utf8'));
const names=['Googlebot','Bingbot','OAI-SearchBot','GPTBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','PerplexityBot','Google-Extended'];
// UA probes only; genuine provider IP verification and actual index/AI citations cannot be inferred.
async function probe(agent,path){try{const r=await fetch(new URL(path,site.origin),{headers:{'User-Agent':agent},redirect:'manual',signal:AbortSignal.timeout(12000)});const body=await r.text();return {path,status:r.status,challenge:r.headers.get('cf-mitigated')||null,robots:r.headers.get('x-robots-tag'),...(path==='/robots.txt'?{body:body.slice(0,10000)}:{canonical:body.includes('rel="canonical" href="'+site.origin+'/"'),htmlNoindex:/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(body)})}}catch(e){return{path,error:e.cause?.code||e.message}}}
const results=await Promise.all(names.map(async agent=>({agent,robots:await probe(agent,'/robots.txt'),homepage:await probe(agent,'/')})));
console.log(JSON.stringify({scope:'HTTP requests with declared bot user agents only, not verified crawler IPs or real search indexing',results},null,2));
