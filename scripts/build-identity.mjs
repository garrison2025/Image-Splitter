import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const html=[];function scan(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const p=path.join(dir,f.name);if(f.isDirectory())scan(p);else if(p.endsWith('.html'))html.push(p)}}scan('dist');
const declared=process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||'';
if(declared)assert(/^[0-9a-f]{40}$/i.test(declared),'Invalid build commit SHA');
const hash=createHash('sha256');for(const f of html){hash.update(f);hash.update(fs.readFileSync(f))}
const contentHash=hash.digest('hex'),id=declared?declared.toLowerCase():contentHash;
for(const f of html){const s=fs.readFileSync(f,'utf8');assert(s.includes('</head>'),f+' missing head');fs.writeFileSync(f,s.replace('</head>','<meta name="slice-build" content="'+id+'"/></head>'))}
fs.writeFileSync('dist/build-info.json',JSON.stringify({version:1,id,commit:declared?declared.toLowerCase():null,contentHash,htmlCount:html.length},null,2)+'\n');
console.log('Build identity:',id,'HTML pages:',html.length);
