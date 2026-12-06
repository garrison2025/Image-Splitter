import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const hash=body=>"'sha256-"+createHash('sha256').update(body.replace(/\r\n?/g,'\n')).digest('base64')+"'";
function attr(attrs,key){const m=attrs.match(new RegExp('(?:^|\\s)'+key+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s"\'<>]+))','i'));return m?(m[1]??m[2]??m[3]):null}
export function scriptHashes(html,label='document'){
 const hashes=new Set(),base=new URL('https://local.invalid/');
 const rest=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,(_,attrs,body)=>{
  const src=attr(attrs,'src'),type=(attr(attrs,'type')||'').toLowerCase();
  if(src!==null){const url=new URL(src,base);assert(src.trim()&&!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src.trim())&&url.origin===base.origin,label+' external script: '+src);assert(!body.trim(),label+' mixed inline/external script');}
  else if(type==='application/ld+json'){JSON.parse(body)}
  else if(body.trim())hashes.add(hash(body));
  return '';
 });
 assert(!/<[a-z][^>]*\s(?:on[a-z]+)\s*=/i.test(rest),label+' inline event handler');
 assert(!/<[a-z][^>]*\s(?:href|src|action)\s*=\s*["']?\s*javascript:/i.test(rest),label+' javascript URL');
 return [...hashes].sort();
}
export function buildScriptHeader(template,htmlEntries){
 const hashes=[...new Set(htmlEntries.flatMap(([label,html])=>scriptHashes(html,label)))].sort();
 assert(template.includes("script-src 'self' 'unsafe-inline';"),'Expected original CSP template');
 const out=template.replace("script-src 'self' 'unsafe-inline';","script-src 'self'"+(hashes.length?' '+hashes.join(' '):'')+';');
 assert(out.split('\n').every(line=>line.length<1900),'CSP header exceeds conservative Pages line budget');
 return out;
}
export function assertScriptPolicy(csp,html,label='document'){
 const get=name=>{const rows=String(csp||'').split(';').map(s=>s.trim()).filter(s=>s.split(/\s+/)[0]===name);assert.equal(rows.length,1,label+' missing/duplicate '+name);return rows[0].split(/\s+/).slice(1)};
 const allowed=get('script-src');assert(allowed.includes("'self'"),label+' missing self scripts');
 assert(allowed.every(v=>v==="'self'"||/^'sha256-[A-Za-z0-9+/]{43}='$/.test(v)),label+' permissive script policy');
 for(const h of scriptHashes(html,label))assert(allowed.includes(h),label+' missing inline script hash');
 for(const [name,expected] of [['connect-src',["'self'"]],['frame-src',["'self'"]],['frame-ancestors',["'self'"]],['object-src',["'none'"]],['form-action',["'none'"]]])assert.deepEqual(get(name),expected,label+' unexpected '+name);
 return true;
}
export function htmlEntries(root='dist'){const out=[];function scan(dir){for(const d of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,d.name);if(d.isDirectory())scan(file);else if(file.endsWith('.html'))out.push([file,fs.readFileSync(file,'utf8')])}}scan(root);return out}
export function headerCsp(headers){const line=headers.split(/\r?\n/).find(s=>/^\s+Content-Security-Policy:/i.test(s));assert(line,'Missing CSP header');return line.trim().slice('Content-Security-Policy:'.length).trim()}
