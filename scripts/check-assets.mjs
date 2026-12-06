import {assertScriptPolicy,htmlEntries,headerCsp} from './script-policy.mjs';
import fs from 'node:fs';import path from 'node:path';for(const folder of ['dist']){let files=0,max=0;function walk(p){for(const x of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,x.name);if(x.isDirectory())walk(f);else{files++;max=Math.max(max,fs.statSync(f).size)}}}walk(folder);if(files>16000||max>20*1024*1024)throw Error('Build exceeds safety threshold '+folder);console.log(folder,files,'files, max',max,'bytes')}
if(!fs.existsSync('dist/third-party-notices.txt')||!fs.existsSync('test-results/license-inventory.json'))throw Error('Missing third-party notice or inventory');

const csp=headerCsp(fs.readFileSync('dist/_headers','utf8'));for(const [label,html] of htmlEntries())assertScriptPolicy(csp,html,label);console.log('First-party script CSP and inline hashes checked on every generated HTML document');
