import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const examples=JSON.parse(fs.readFileSync('src/data/verified-examples.json','utf8'));
let count=0;
for(const [id,v] of Object.entries(examples)){
 if(v.kind!=='png')continue;
 assert.match(id,/^[a-z0-9-]+$/);assert.match(v.sha256,/^[a-f0-9]{64}$/);
 const target='/verified-examples/'+id+'/preview-'+v.sha256.slice(0,12)+'.png';
 assert.equal(v.file,target,id+' fingerprinted URL must match verified SHA-256');
 const original='dist/verified-examples/'+id+'/preview.png',bytes=fs.readFileSync(original);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),v.sha256,id+' original PNG hash mismatch');
 fs.writeFileSync('dist'+target,bytes);count++;
}
console.log('Published '+count+' verified fingerprinted PNGs; original paths preserved');
