import {resolve4,resolve6} from 'node:dns/promises';
import fs from 'node:fs';
const site=JSON.parse(fs.readFileSync('src/data/site.json','utf8')),canonical=new URL(site.origin),strict=process.argv.includes('--require-redirects');
const results=[];
async function probe(label,url,expected){try{const res=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(10000)}),location=res.headers.get('location');const target=location?new URL(location,url).href:null;const robots=res.headers.get('x-robots-tag');await res.body?.cancel();return {label,url,status:res.status,target,robots,expected,pass:[301,308].includes(res.status)&&target===expected,duplicateNoindex:res.status===200&&/\bnoindex\b/i.test(robots||'')}}catch(e){return {label,url,error:e.cause?.code||e.code||e.message,expected,pass:false}}}
for(const path of ['/','/split-image-in-3/?ref=hostname-check']){
 const expected=new URL(path,canonical).href;
 results.push(...await Promise.all([probe('www HTTPS','https://www.'+canonical.hostname+path,expected),probe('pages.dev HTTPS',site.previewOrigin+path,expected),probe('apex HTTP','http://'+canonical.hostname+path,expected)]));
}
const dns={};for(const [name,fn] of [['apex IPv4',()=>resolve4(canonical.hostname)],['www IPv4',()=>resolve4('www.'+canonical.hostname)],['apex IPv6',()=>resolve6(canonical.hostname)]]){try{dns[name]=await fn()}catch(e){dns[name]={error:e.code||e.message}}}
console.log(JSON.stringify({scope:'Actual DNS and first-hop HTTP; owner already confirmed mail receipt',dns,results},null,2));
if(!results.every(x=>x.pass)){console.warn('WARNING: Hostname redirect configuration remains incomplete.');if(strict)process.exitCode=1;}
