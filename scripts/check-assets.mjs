import {assertScriptPolicy,htmlEntries,headerCsp} from './script-policy.mjs';
import fs from 'node:fs';import path from 'node:path';for(const folder of ['dist']){let files=0,max=0;function walk(p){for(const x of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,x.name);if(x.isDirectory())walk(f);else{files++;max=Math.max(max,fs.statSync(f).size)}}}walk(folder);if(files>16000||max>20*1024*1024)throw Error('Build exceeds safety threshold '+folder);console.log(folder,files,'files, max',max,'bytes')}
if(!fs.existsSync('dist/third-party-notices.txt')||!fs.existsSync('test-results/license-inventory.json'))throw Error('Missing third-party notice or inventory');

const csp=headerCsp(fs.readFileSync('dist/_headers','utf8'));for(const [label,html] of htmlEntries())assertScriptPolicy(csp,html,label);console.log('First-party script CSP and inline hashes checked on every generated HTML document');

const site=JSON.parse(fs.readFileSync('src/data/site.json','utf8'));const contact=fs.readFileSync('dist/contact/index.html','utf8');if(!contact.includes('mailto:'+site.contact)||!contact.includes(site.name))throw Error('Missing configured contact or site name');const manifest=JSON.parse(fs.readFileSync('dist/site.webmanifest','utf8'));if(manifest.name!==site.name)throw Error('Manifest name mismatch');console.log('Domain-aligned brand and public contact verified in build');

if((contact.match(/<!--email_off-->/g)||[]).length!==2||!fs.readFileSync('dist/_headers','utf8').includes('/contact/\n  Cache-Control: no-cache, no-transform'))throw Error('Missing explicit public contact edge-transform protection');
